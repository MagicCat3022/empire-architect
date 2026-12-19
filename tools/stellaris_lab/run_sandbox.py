#!/usr/bin/env python3
"""Run the EaC Stellaris log lab inside Windows Sandbox on a hidden desktop.

Nothing writes to the user's Stellaris folder, the game folder or the workshop folder.
The sandbox gets a read-only game folder and workshop folder, plus a writable lab folder
that holds the generated payload and receives the outputs.
"""

import argparse
from datetime import datetime, timezone
import ctypes
from ctypes import wintypes
import json
import os
from pathlib import Path
import re
import shutil
import stat
import sys
import time
import uuid
import zipfile
import xml.sax.saxutils

import run_lab

HERE = Path(__file__).resolve().parent
REPO = HERE.parents[1]
DEFAULT_LAB_ROOT = Path(r"C:\Users\Magic\AppData\Local\eac-stellaris-lab\sandbox")
DEFAULT_USER_DIR = Path(r"C:\Users\Magic\Documents\Paradox Interactive\Stellaris")
DEFAULT_GAME_DIR = Path(r"C:\Program Files (x86)\Steam\steamapps\common\Stellaris")
DEFAULT_WORKSHOP_DIR = Path(r"C:\Program Files (x86)\Steam\steamapps\workshop\content\281990")
SYSTEM32 = Path(r"C:\Windows\System32")
WINDOWS_SANDBOX = Path(r"C:\Windows\System32\WindowsSandbox.exe")
DESKTOP = "eac-stellaris-lab"
LAB_SANDBOX_ROOT = r"C:\lab"
SANDBOX_USER_DIR = r"C:\Users\WDAGUtilityAccount\Documents\Paradox Interactive\Stellaris"
LAB_MOD_ID = "eac_stellaris_lab"
BOOT_TEMPLATE = HERE / "boot_sandbox.ps1"
SANDBOX_PROCS = {
    "windowssandbox.exe",
    "windowssandboxclient.exe",
    "windowssandboxremotesession.exe",
    "windowssandboxserver.exe",
}
SERVICE_PROCS = {"windowssandboxremotesession.exe", "windowssandboxserver.exe"}
VOLUME_KEYS = [
    "master_volume",
    "music_volume",
    "sound_fx_volume",
    "ambient_volume",
    "voice_volume",
    "tts_volume",
    "dev_master_volume",
]
AUDIO_THRESHOLD = 0.0005


def parse_args():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--dry-run", action="store_true", help="print every step and command line; write nothing and launch nothing")
    ap.add_argument("--save", type=Path, default=None, help="save to copy (default: newest single-player MACHINE save, then newest MACHINE save including mp* folders)")
    ap.add_argument("--user-dir", type=Path, default=DEFAULT_USER_DIR, help="the real Stellaris user folder (read only)")
    ap.add_argument("--game-dir", type=Path, default=DEFAULT_GAME_DIR, help="Stellaris install folder (mounted read-only)")
    ap.add_argument("--workshop-dir", type=Path, default=DEFAULT_WORKSHOP_DIR, help="Steam workshop content/281990 folder (mounted read-only)")
    ap.add_argument("--lab-root", type=Path, default=DEFAULT_LAB_ROOT, help="host folder mapped to C:\\lab and kept between runs")
    ap.add_argument("--game-timeout", type=int, default=480, help="seconds boot.ps1 waits for LAB_DONE (default 480)")
    ap.add_argument("--keep-required-dlcs", action="store_true", help="do not clear required_dlcs in the lab save copy (default clears it because the sandbox has no Steam DLC)")
    ap.add_argument("--timeout", type=int, default=660, help="seconds the host waits for sandbox completion (default 660)")
    return ap.parse_args()


# --- Win32 process and window helpers -------------------------------------------------

kernel32 = ctypes.WinDLL("kernel32", use_last_error=True)
user32 = ctypes.WinDLL("user32", use_last_error=True)
ole32 = ctypes.WinDLL("ole32", use_last_error=True)

kernel32.OpenProcess.argtypes = [wintypes.DWORD, wintypes.BOOL, wintypes.DWORD]
kernel32.OpenProcess.restype = wintypes.HANDLE
kernel32.CloseHandle.argtypes = [wintypes.HANDLE]
kernel32.CloseHandle.restype = wintypes.BOOL
kernel32.QueryFullProcessImageNameW.argtypes = [wintypes.HANDLE, wintypes.DWORD, wintypes.LPWSTR, ctypes.POINTER(wintypes.DWORD)]
kernel32.QueryFullProcessImageNameW.restype = wintypes.BOOL
kernel32.TerminateProcess.argtypes = [wintypes.HANDLE, wintypes.UINT]
kernel32.TerminateProcess.restype = wintypes.BOOL


class PROCESSENTRY32W(ctypes.Structure):
    _fields_ = [
        ("dwSize", wintypes.DWORD),
        ("cntUsage", wintypes.DWORD),
        ("th32ProcessID", wintypes.DWORD),
        ("th32DefaultHeapID", ctypes.c_size_t),
        ("th32ModuleID", wintypes.DWORD),
        ("cntThreads", wintypes.DWORD),
        ("th32ParentProcessID", wintypes.DWORD),
        ("pcPriClassBase", ctypes.c_long),
        ("dwFlags", wintypes.DWORD),
        ("szExeFile", wintypes.WCHAR * 260),
    ]


kernel32.CreateToolhelp32Snapshot.argtypes = [wintypes.DWORD, wintypes.DWORD]
kernel32.CreateToolhelp32Snapshot.restype = wintypes.HANDLE
kernel32.Process32FirstW.argtypes = [wintypes.HANDLE, ctypes.POINTER(PROCESSENTRY32W)]
kernel32.Process32FirstW.restype = wintypes.BOOL
kernel32.Process32NextW.argtypes = [wintypes.HANDLE, ctypes.POINTER(PROCESSENTRY32W)]
kernel32.Process32NextW.restype = wintypes.BOOL


def process_snapshot():
    """Return [(image_name_lower, pid)] for every process, using a toolhelp snapshot."""
    snap = kernel32.CreateToolhelp32Snapshot(0x00000002, 0)  # TH32CS_SNAPPROCESS
    if not snap or snap == ctypes.c_void_p(-1).value:
        raise OSError(f"CreateToolhelp32Snapshot failed: {ctypes.get_last_error()}")
    rows = []
    try:
        entry = PROCESSENTRY32W()
        entry.dwSize = ctypes.sizeof(PROCESSENTRY32W)
        ok = kernel32.Process32FirstW(snap, ctypes.byref(entry))
        while ok:
            rows.append((entry.szExeFile.lower(), int(entry.th32ProcessID)))
            ok = kernel32.Process32NextW(snap, ctypes.byref(entry))
    finally:
        kernel32.CloseHandle(snap)
    return rows


def image_of_pid(pid):
    if not pid:
        return ""
    handle = kernel32.OpenProcess(0x1000, False, int(pid))  # PROCESS_QUERY_LIMITED_INFORMATION
    if not handle:
        return ""
    try:
        buf = ctypes.create_unicode_buffer(512)
        size = wintypes.DWORD(512)
        if kernel32.QueryFullProcessImageNameW(handle, 0, buf, ctypes.byref(size)):
            return Path(buf.value).name.lower()
    finally:
        kernel32.CloseHandle(handle)
    return ""


def running_sandbox_processes():
    return [(name, pid) for name, pid in process_snapshot() if name in SANDBOX_PROCS]


user32.GetForegroundWindow.argtypes = []
user32.GetForegroundWindow.restype = wintypes.HWND
user32.GetWindowTextW.argtypes = [wintypes.HWND, wintypes.LPWSTR, ctypes.c_int]
user32.GetWindowTextW.restype = ctypes.c_int
user32.GetWindowThreadProcessId.argtypes = [wintypes.HWND, ctypes.POINTER(wintypes.DWORD)]
user32.GetWindowThreadProcessId.restype = wintypes.DWORD
user32.IsWindowVisible.argtypes = [wintypes.HWND]
user32.IsWindowVisible.restype = wintypes.BOOL
user32.ShowWindow.argtypes = [wintypes.HWND, ctypes.c_int]
user32.ShowWindow.restype = wintypes.BOOL
WNDENUMPROC = ctypes.WINFUNCTYPE(wintypes.BOOL, wintypes.HWND, wintypes.LPARAM)
user32.EnumWindows.argtypes = [WNDENUMPROC, wintypes.LPARAM]
user32.EnumWindows.restype = wintypes.BOOL


def window_title(hwnd):
    if not hwnd:
        return ""
    buf = ctypes.create_unicode_buffer(512)
    user32.GetWindowTextW(hwnd, buf, 512)
    return buf.value


class STARTUPINFOW(ctypes.Structure):
    _fields_ = [
        ("cb", wintypes.DWORD),
        ("lpReserved", wintypes.LPWSTR),
        ("lpDesktop", wintypes.LPWSTR),
        ("lpTitle", wintypes.LPWSTR),
        ("dwX", wintypes.DWORD),
        ("dwY", wintypes.DWORD),
        ("dwXSize", wintypes.DWORD),
        ("dwYSize", wintypes.DWORD),
        ("dwXCountChars", wintypes.DWORD),
        ("dwYCountChars", wintypes.DWORD),
        ("dwFillAttribute", wintypes.DWORD),
        ("dwFlags", wintypes.DWORD),
        ("wShowWindow", wintypes.WORD),
        ("cbReserved2", wintypes.WORD),
        ("lpReserved2", ctypes.c_void_p),
        ("hStdInput", wintypes.HANDLE),
        ("hStdOutput", wintypes.HANDLE),
        ("hStdError", wintypes.HANDLE),
    ]


class PROCESS_INFORMATION(ctypes.Structure):
    _fields_ = [
        ("hProcess", wintypes.HANDLE),
        ("hThread", wintypes.HANDLE),
        ("dwProcessId", wintypes.DWORD),
        ("dwThreadId", wintypes.DWORD),
    ]


user32.CreateDesktopW.argtypes = [wintypes.LPCWSTR, wintypes.LPCWSTR, ctypes.c_void_p, wintypes.DWORD, wintypes.DWORD, ctypes.c_void_p]
user32.CreateDesktopW.restype = wintypes.HANDLE
user32.OpenDesktopW.argtypes = [wintypes.LPCWSTR, wintypes.DWORD, wintypes.BOOL, wintypes.DWORD]
user32.OpenDesktopW.restype = wintypes.HANDLE
user32.CloseDesktop.argtypes = [wintypes.HANDLE]
user32.CloseDesktop.restype = wintypes.BOOL
kernel32.CreateProcessW.argtypes = [
    wintypes.LPCWSTR,
    wintypes.LPWSTR,
    ctypes.c_void_p,
    ctypes.c_void_p,
    wintypes.BOOL,
    wintypes.DWORD,
    ctypes.c_void_p,
    wintypes.LPCWSTR,
    ctypes.POINTER(STARTUPINFOW),
    ctypes.POINTER(PROCESS_INFORMATION),
]
kernel32.CreateProcessW.restype = wintypes.BOOL


def launch_on_hidden_desktop(wsb_path):
    """Start WindowsSandbox.exe on a separate desktop so its windows cannot reach the user's desktop."""
    desktop = user32.CreateDesktopW(DESKTOP, None, None, 0, 0x10000000, None)
    if not desktop:
        err = ctypes.get_last_error()
        if err == 183:  # ERROR_ALREADY_EXISTS
            desktop = user32.OpenDesktopW(DESKTOP, 0, False, 0x10000000)
            err = ctypes.get_last_error()
        if not desktop:
            raise RuntimeError(f"CreateDesktopW({DESKTOP!r}) failed: {err}")
    cmd = f'"{WINDOWS_SANDBOX}" "{wsb_path}"'
    si = STARTUPINFOW()
    si.cb = ctypes.sizeof(si)
    si.lpDesktop = DESKTOP
    pi = PROCESS_INFORMATION()
    buf = ctypes.create_unicode_buffer(cmd)
    if not kernel32.CreateProcessW(None, buf, None, None, False, 0, None, None, ctypes.byref(si), ctypes.byref(pi)):
        err = ctypes.get_last_error()
        user32.CloseDesktop(desktop)
        raise RuntimeError(f"CreateProcessW failed: {err}")
    kernel32.CloseHandle(pi.hThread)
    kernel32.CloseHandle(pi.hProcess)
    return desktop, int(pi.dwProcessId), cmd


class HostMonitor:
    """Leak and focus watcher plus the human-readable host_events log."""

    def __init__(self):
        self.started = time.monotonic()
        self.events = []
        fg_pid = 0
        fg_hwnd = user32.GetForegroundWindow()
        if fg_hwnd:
            pid = wintypes.DWORD()
            user32.GetWindowThreadProcessId(fg_hwnd, ctypes.byref(pid))
            fg_pid = int(pid.value)
        self.events.append(f"foreground before: {window_title(fg_hwnd)!r} (pid {fg_pid})")
        self.seen_leak_windows = set()
        self.leak_count = 0
        self.focus_samples = 0

    def add_event(self, text):
        self.events.append(text)

    def elapsed(self):
        return time.monotonic() - self.started

    def sandbox_windows(self, image_map):
        found = []

        def callback(hwnd, _lparam):
            if user32.IsWindowVisible(hwnd):
                pid = wintypes.DWORD()
                user32.GetWindowThreadProcessId(hwnd, ctypes.byref(pid))
                cpid = int(pid.value)
                image = image_map.get(cpid) or image_of_pid(cpid)
                if image in SANDBOX_PROCS:
                    found.append((int(hwnd), image))
            return True

        user32.EnumWindows(WNDENUMPROC(callback), 0)
        return found

    def tick(self, procs):
        image_map = {pid: name for name, pid in procs}
        fg_hwnd = user32.GetForegroundWindow()
        fg_pid = 0
        if fg_hwnd:
            pid = wintypes.DWORD()
            user32.GetWindowThreadProcessId(fg_hwnd, ctypes.byref(pid))
            fg_pid = int(pid.value)
        for hwnd, image in self.sandbox_windows(image_map):
            if hwnd in self.seen_leak_windows:
                continue
            self.seen_leak_windows.add(hwnd)
            self.leak_count += 1
            active = hwnd == fg_hwnd
            wpid = wintypes.DWORD()
            user32.GetWindowThreadProcessId(hwnd, ctypes.byref(wpid))
            leak_pid = int(wpid.value)
            user32.ShowWindow(hwnd, 6 if active else 7)  # SW_MINIMIZE / SW_SHOWMINNOACTIVE, once
            self.events.append(
                f"{self.elapsed():6.1f}s LEAK: sandbox window on the user's desktop: {window_title(hwnd)!r} "
                f"(pid {leak_pid}, {image}); minimized once "
                f"({'it held the foreground' if active else 'not active'})"
            )
        if fg_pid:
            image = image_map.get(fg_pid) or image_of_pid(fg_pid)
            if image in SANDBOX_PROCS:
                self.focus_samples += 1
                if self.focus_samples == 1 or self.focus_samples % 25 == 0:
                    self.events.append(
                        f"{self.elapsed():6.1f}s foreground held by sandbox ({self.focus_samples} samples, {image}, "
                        f"title {window_title(fg_hwnd)!r})"
                    )

    def finish(self):
        fg_hwnd = user32.GetForegroundWindow()
        self.events.append(
            f"foreground after: {window_title(fg_hwnd)!r}; sandbox held foreground in {self.focus_samples} samples; "
            f"sandbox windows on the user's desktop: {len(self.seen_leak_windows)}"
        )

    def summary(self):
        return {
            "leak_windows_on_user_desktop": len(self.seen_leak_windows),
            "leak_windows_minimized": self.leak_count,
            "foreground_samples_held_by_sandbox": self.focus_samples,
            "events": list(self.events),
        }


# --- Host audio measurement (Windows Core Audio) -------------------------------------


class GUID(ctypes.Structure):
    _fields_ = [
        ("Data1", wintypes.DWORD),
        ("Data2", wintypes.WORD),
        ("Data3", wintypes.WORD),
        ("Data4", ctypes.c_ubyte * 8),
    ]


def _guid(text):
    u = uuid.UUID(text)
    g = GUID()
    g.Data1, g.Data2, g.Data3 = u.fields[0], u.fields[1], u.fields[2]
    for i, b in enumerate(u.bytes[8:]):
        g.Data4[i] = b
    return g


CLSID_MMDEVICE_ENUMERATOR = _guid("{BCDE0395-E52F-467C-8E3D-C4579291692E}")
IID_IMMDEVICE_ENUMERATOR = _guid("{A95664D2-9614-4F35-A746-DE8DB63617E6}")
IID_IAUDIO_METER_INFORMATION = _guid("{C02216F6-8C67-4B5B-9D00-D008E73E0064}")
IID_IAUDIO_SESSION_MANAGER2 = _guid("{77AA99A0-1BD6-484F-8BC7-2C654C9A9B6F}")
IID_IAUDIO_SESSION_CONTROL2 = _guid("{BFB7FF88-7239-4FC9-8FA2-07C950BE9C6D}")

ole32.CoInitializeEx.argtypes = [ctypes.c_void_p, wintypes.DWORD]
ole32.CoInitializeEx.restype = ctypes.c_long
ole32.CoUninitialize.argtypes = []
ole32.CoUninitialize.restype = None
ole32.CoCreateInstance.argtypes = [ctypes.POINTER(GUID), ctypes.c_void_p, wintypes.DWORD, ctypes.POINTER(GUID), ctypes.POINTER(ctypes.c_void_p)]
ole32.CoCreateInstance.restype = ctypes.c_long


def _vcall(ptr, index, restype, *argtypes):
    vtable_ptr = ctypes.cast(ptr, ctypes.POINTER(ctypes.c_void_p))[0]
    vtable = ctypes.cast(vtable_ptr, ctypes.POINTER(ctypes.c_void_p))
    return ctypes.WINFUNCTYPE(restype, ctypes.c_void_p, *argtypes)(vtable[index])


def _release(ptr):
    if ptr:
        try:
            _vcall(ptr, 2, wintypes.ULONG)(ptr)
        except Exception:
            pass


class AudioMonitor:
    """Sample active render endpoints and audio sessions with IAudioMeterInformation."""

    def __init__(self, baseline_pids):
        self.baseline_pids = set(baseline_pids)
        self.error = None
        self.baseline_samples = 0
        self.run_samples = 0
        self.baseline_default_peak = 0.0
        self.default_peak_max = 0.0
        self.baseline_global_peak = 0.0
        self.global_peak_max = 0.0
        self.endpoints = {}
        self.sessions = {}
        self._pid_images = {}
        self._enum = None
        self._available = False
        self._com_initialized = False
        self._init_com()

    def _init_com(self):
        try:
            hr = ole32.CoInitializeEx(None, 0)  # COINIT_MULTITHREADED
            if hr < 0:
                raise OSError(f"CoInitializeEx HRESULT 0x{hr & 0xffffffff:08x}")
            self._com_initialized = True
            enum = ctypes.c_void_p()
            hr = ole32.CoCreateInstance(
                ctypes.byref(CLSID_MMDEVICE_ENUMERATOR), None, 23,
                ctypes.byref(IID_IMMDEVICE_ENUMERATOR), ctypes.byref(enum),
            )
            if hr != 0 or not enum.value:
                raise OSError(f"CoCreateInstance(IMMDeviceEnumerator) HRESULT 0x{hr & 0xffffffff:08x}")
            self._enum = enum.value
            self._available = True
        except Exception as exc:
            self.error = f"{type(exc).__name__}: {exc}"

    def close(self):
        if self._enum:
            _release(self._enum)
            self._enum = None
        if self._com_initialized:
            try:
                ole32.CoUninitialize()
            except Exception:
                pass
            self._com_initialized = False

    def _image(self, pid):
        if not pid:
            return ""
        if pid not in self._pid_images:
            self._pid_images[pid] = image_of_pid(pid)
        return self._pid_images[pid]

    def _activate(self, device_ptr, iid):
        out = ctypes.c_void_p()
        fn = _vcall(device_ptr, 3, ctypes.c_long, ctypes.POINTER(GUID), wintypes.DWORD, ctypes.c_void_p, ctypes.POINTER(ctypes.c_void_p))
        hr = fn(device_ptr, ctypes.byref(iid), 23, None, ctypes.byref(out))
        return hr, out.value

    @staticmethod
    def _peak(meter_ptr):
        val = ctypes.c_float()
        fn = _vcall(meter_ptr, 3, ctypes.c_long, ctypes.POINTER(ctypes.c_float))
        hr = fn(meter_ptr, ctypes.byref(val))
        return float(val.value) if hr == 0 else None

    def _default_peak(self):
        dev = ctypes.c_void_p()
        fn = _vcall(self._enum, 4, ctypes.c_long, ctypes.c_int, ctypes.c_int, ctypes.POINTER(ctypes.c_void_p))
        hr = fn(self._enum, 0, 0, ctypes.byref(dev))  # eRender, eConsole
        if hr != 0 or not dev.value:
            return None
        try:
            hr, meter = self._activate(dev.value, IID_IAUDIO_METER_INFORMATION)
            if hr != 0 or not meter:
                return None
            try:
                return self._peak(meter)
            finally:
                _release(meter)
        finally:
            _release(dev.value)

    def _devices(self):
        coll = ctypes.c_void_p()
        fn = _vcall(self._enum, 3, ctypes.c_long, ctypes.c_int, wintypes.DWORD, ctypes.POINTER(ctypes.c_void_p))
        hr = fn(self._enum, 0, 1, ctypes.byref(coll))  # eRender, DEVICE_STATE_ACTIVE
        if hr != 0 or not coll.value:
            return []
        devices = []
        try:
            count = ctypes.c_uint()
            fn_count = _vcall(coll.value, 3, ctypes.c_long, ctypes.POINTER(ctypes.c_uint))
            if fn_count(coll.value, ctypes.byref(count)) != 0:
                return []
            fn_item = _vcall(coll.value, 4, ctypes.c_long, ctypes.c_uint, ctypes.POINTER(ctypes.c_void_p))
            for i in range(count.value):
                dev = ctypes.c_void_p()
                if fn_item(coll.value, i, ctypes.byref(dev)) == 0 and dev.value:
                    devices.append(dev.value)
        finally:
            _release(coll.value)
        return devices

    def _update_endpoint(self, idx, peak, phase):
        entry = self.endpoints.get(idx)
        if not entry:
            entry = {"index": idx, "baseline_peak": 0.0, "max_peak": 0.0}
            self.endpoints[idx] = entry
        if phase == "baseline":
            entry["baseline_peak"] = max(entry["baseline_peak"], peak)
        else:
            entry["max_peak"] = max(entry["max_peak"], peak)

    def _update_session(self, pid, image, peak, phase, endpoint_idx, baseline_pids):
        key = (pid, image)
        entry = self.sessions.get(key)
        new_in_run = entry is None and phase == "run"
        if entry is None:
            entry = {
                "pid": pid,
                "image": image,
                "first_seen": phase,
                "baseline_peak": 0.0,
                "max_peak": 0.0,
                "samples": 0,
                "sandbox_process": image in SANDBOX_PROCS,
                "new_pid": bool(phase == "run" and pid and pid not in baseline_pids),
                "endpoints": [],
            }
            self.sessions[key] = entry
        if image:
            entry["image"] = image
            if image in SANDBOX_PROCS:
                entry["sandbox_process"] = True
        if pid and phase == "run" and pid not in baseline_pids:
            entry["new_pid"] = True
        if endpoint_idx not in entry["endpoints"]:
            entry["endpoints"].append(endpoint_idx)
        if phase == "baseline":
            entry["baseline_peak"] = max(entry["baseline_peak"], peak)
        else:
            entry["max_peak"] = max(entry["max_peak"], peak)
            entry["samples"] += 1
        return new_in_run

    def sample(self, phase):
        if not self._enum:
            return
        try:
            default_peak = self._default_peak()
            if default_peak is None:
                default_peak = 0.0
            if phase == "baseline":
                self.baseline_default_peak = max(self.baseline_default_peak, default_peak)
            else:
                self.default_peak_max = max(self.default_peak_max, default_peak)
            peak_this_sample = default_peak

            for idx, dev in enumerate(self._devices()):
                try:
                    hr, meter = self._activate(dev, IID_IAUDIO_METER_INFORMATION)
                    ep_peak = None
                    if hr == 0 and meter:
                        try:
                            ep_peak = self._peak(meter)
                        finally:
                            _release(meter)
                    if ep_peak is not None:
                        peak_this_sample = max(peak_this_sample, ep_peak)
                        self._update_endpoint(idx, ep_peak, phase)

                    hr, mgr = self._activate(dev, IID_IAUDIO_SESSION_MANAGER2)
                    if hr != 0 or not mgr:
                        continue
                    try:
                        senum = ctypes.c_void_p()
                        fn_enum = _vcall(mgr, 5, ctypes.c_long, ctypes.POINTER(ctypes.c_void_p))
                        if fn_enum(mgr, ctypes.byref(senum)) != 0 or not senum.value:
                            continue
                        try:
                            scount = ctypes.c_int()
                            fn_count = _vcall(senum.value, 3, ctypes.c_long, ctypes.POINTER(ctypes.c_int))
                            if fn_count(senum.value, ctypes.byref(scount)) != 0:
                                continue
                            fn_get = _vcall(senum.value, 4, ctypes.c_long, ctypes.c_int, ctypes.POINTER(ctypes.c_void_p))
                            for j in range(scount.value):
                                ctl = ctypes.c_void_p()
                                if fn_get(senum.value, j, ctypes.byref(ctl)) != 0 or not ctl.value:
                                    continue
                                ctl2 = ctypes.c_void_p()
                                met = ctypes.c_void_p()
                                try:
                                    qi = _vcall(ctl.value, 0, ctypes.c_long, ctypes.POINTER(GUID), ctypes.POINTER(ctypes.c_void_p))
                                    pid = 0
                                    if qi(ctl.value, ctypes.byref(IID_IAUDIO_SESSION_CONTROL2), ctypes.byref(ctl2)) == 0 and ctl2.value:
                                        p = ctypes.c_uint()
                                        fn_pid = _vcall(ctl2.value, 14, ctypes.c_long, ctypes.POINTER(ctypes.c_uint))
                                        if fn_pid(ctl2.value, ctypes.byref(p)) == 0:
                                            pid = int(p.value)
                                    session_peak = 0.0
                                    if qi(ctl.value, ctypes.byref(IID_IAUDIO_METER_INFORMATION), ctypes.byref(met)) == 0 and met.value:
                                        got = self._peak(met.value)
                                        if got is not None:
                                            session_peak = got
                                    image = self._image(pid) if pid else ""
                                    self._update_session(pid, image, session_peak, phase, idx, self.baseline_pids)
                                finally:
                                    _release(met.value if met else None)
                                    _release(ctl2.value if ctl2 else None)
                                    _release(ctl.value)
                        finally:
                            _release(senum.value)
                    finally:
                        _release(mgr)
                finally:
                    _release(dev)
            if phase == "baseline":
                self.baseline_global_peak = max(self.baseline_global_peak, peak_this_sample)
                self.baseline_samples += 1
            else:
                self.global_peak_max = max(self.global_peak_max, peak_this_sample)
                self.run_samples += 1
        except Exception as exc:
            self.error = f"{type(exc).__name__}: {exc}"

    def summary(self):
        entries = []
        for entry in self.sessions.values():
            if entry["max_peak"] > 0.0 or entry["sandbox_process"] or entry["first_seen"] == "run":
                item = dict(entry)
                item["endpoints"] = sorted(item["endpoints"])
                item["baseline_peak"] = round(item["baseline_peak"], 6)
                item["max_peak"] = round(item["max_peak"], 6)
                entries.append(item)
        entries.sort(key=lambda item: (-item["max_peak"], item["pid"]))
        sandbox_entries = [e for e in entries if e["sandbox_process"]]
        new_pid_entries = [e for e in entries if e["new_pid"]]
        new_session_entries = [e for e in entries if e["first_seen"] == "run"]
        sandbox_peak = max((e["max_peak"] for e in sandbox_entries), default=0.0)
        new_pid_peak = max((e["max_peak"] for e in new_pid_entries), default=0.0)
        new_session_peak = max((e["max_peak"] for e in new_session_entries), default=0.0)
        return {
            "available": self._available,
            "error": self.error,
            "threshold": AUDIO_THRESHOLD,
            "baseline_samples": self.baseline_samples,
            "run_samples": self.run_samples,
            "baseline_default_peak": round(self.baseline_default_peak, 6),
            "default_peak_max_during_run": round(self.default_peak_max, 6),
            "baseline_global_peak_max": round(self.baseline_global_peak, 6),
            "global_peak_max_during_run": round(self.global_peak_max, 6),
            "sandbox_process_peak_max": round(sandbox_peak, 6),
            "new_pid_peak_max": round(new_pid_peak, 6),
            "new_session_peak_max": round(new_session_peak, 6),
            "sandbox_audio_detected": sandbox_peak > AUDIO_THRESHOLD,
            "new_session_audio_detected": new_session_peak > AUDIO_THRESHOLD,
            "new_pid_audio_detected": new_pid_peak > AUDIO_THRESHOLD,
            "sandbox_process_sessions": sandbox_entries,
            "sessions_observed": entries,
            "endpoints": sorted(self.endpoints.values(), key=lambda item: item["index"]),
        }


# --- Lab preparation ------------------------------------------------------------------


def check_lab_root(lab, user_dir, game_dir, workshop_dir):
    lab_r = lab.resolve()
    for label, root in (
        ("user dir", user_dir.resolve()),
        ("game dir", game_dir.resolve()),
        ("workshop dir", workshop_dir.resolve()),
    ):
        if lab_r == root or root in lab_r.parents or lab_r in root.parents:
            raise SystemExit(f"Refusing lab root {lab}: it overlaps the {label} {root}")


def select_runtime_dlls(system32=SYSTEM32):
    system32 = Path(system32)
    selected = {}
    for entry in system32.iterdir():
        if not entry.is_file():
            continue
        low = entry.name.lower()
        if (low.startswith("msvcp140") or low.startswith("vcruntime140")) and low.endswith(".dll"):
            prefix = "msvcp140" if low.startswith("msvcp140") else "vcruntime140"
            stem = low[:-4]
            rest = stem[len(prefix):].strip("_")
            if "clr0400" in low:
                continue
            segments = [seg for seg in rest.split("_") if seg]
            if any(seg.endswith("d") for seg in segments):
                continue
            selected[low] = entry
        elif low in {"concrt140.dll", "d3dx9_43.dll", "d3dcompiler_43.dll", "xinput1_3.dll"}:
            selected[low] = entry
    return [selected[key] for key in sorted(selected)]


def build_runtime(lab, system32=SYSTEM32):
    sources = select_runtime_dlls(system32)
    runtime = lab / "runtime"
    if runtime.exists():
        shutil.rmtree(runtime)
    runtime.mkdir(parents=True, exist_ok=True)
    info = []
    for src in sources:
        dest = runtime / src.name
        shutil.copy2(src, dest)
        info.append({"name": src.name.lower(), "bytes": dest.stat().st_size})
    names = {item["name"] for item in info}
    required = {"msvcp140.dll", "vcruntime140.dll", "concrt140.dll", "d3dx9_43.dll", "d3dcompiler_43.dll", "xinput1_3.dll"}
    if not required <= names:
        raise SystemExit(f"runtime DLLs missing from {system32}: {sorted(required - names)}")
    return info


def rewrite_mod_descriptor(text, workshop_dir):
    pattern = re.compile(r'(?m)^(\s*path\s*=\s*")([^"]*)(")')
    match = pattern.search(text)
    if not match:
        raise SystemExit("mod descriptor has no path= entry")
    raw = match.group(2)
    source = Path(raw)
    if not source.exists():
        raise SystemExit(f"mod path does not exist: {raw}")
    resolved = source.resolve()
    workshop_root = workshop_dir.resolve()
    try:
        rel = resolved.relative_to(workshop_root)
    except ValueError:
        raise SystemExit(f"mod path is not under the workshop folder {workshop_root}: {raw}")
    if rel == Path("."):
        raise SystemExit(f"mod path is the workshop root: {raw}")
    new_path = "C:/workshop/" + rel.as_posix()
    rewritten = text[:match.start(2)] + new_path + text[match.end(2):]
    return rewritten, raw, new_path


def collect_user_mods(user_dir, workshop_dir):
    dlc_path = user_dir / "dlc_load.json"
    if not dlc_path.is_file():
        raise SystemExit(f"user dlc_load.json not found: {dlc_path}")
    user_dlc = json.loads(dlc_path.read_text(encoding="utf-8"))
    enabled = list(user_dlc.get("enabled_mods") or [])
    descriptors = []
    for mod_ref in enabled:
        rel = mod_ref.replace("\\", "/")
        if not rel.startswith("mod/"):
            raise SystemExit(f"unexpected enabled mod path in dlc_load.json: {mod_ref}")
        name = Path(rel).name
        src = user_dir / rel
        if not src.is_file():
            src = user_dir / "mod" / name
        if not src.is_file():
            raise SystemExit(f"enabled mod descriptor not found: {src}")
        text = src.read_text(encoding="utf-8-sig")
        rewritten, old_path, new_path = rewrite_mod_descriptor(text, workshop_dir)
        descriptors.append({
            "ref": mod_ref,
            "name": name,
            "source": str(src),
            "text": rewritten,
            "old_path": old_path,
            "new_path": new_path,
        })
    return user_dlc, descriptors


SANDBOX_WIDTH = 1280
SANDBOX_HEIGHT = 720


def make_sandbox_settings(user_dir):
    settings_src = user_dir / "settings.txt"
    if settings_src.is_file():
        text = run_lab.make_settings(
            settings_src.read_text(encoding="utf-8", errors="replace"),
            SANDBOX_WIDTH,
            SANDBOX_HEIGHT,
        )
    else:
        text = run_lab.make_settings(
            'language="l_english"\nforce_pow2_textures=no\nfullScreen=no\nborderless=no\ndisplay_index=1\n'
            f'graphics={{\n\tsize={{\n\t\tx={SANDBOX_WIDTH}\n\t\ty={SANDBOX_HEIGHT}\n\t}}\n}}\n',
            SANDBOX_WIDTH,
            SANDBOX_HEIGHT,
        )
    text, muted = re.subn(
        r"(?m)^([ \t]*[A-Za-z0-9_]*volume[ \t]*=[ \t]*)[-0-9.]+([ \t]*)$",
        lambda m: f"{m.group(1)}0.000000{m.group(2)}",
        text,
    )
    for key in VOLUME_KEYS:
        if not re.search(rf"(?m)^\s*{re.escape(key)}\s*=", text):
            text += f"\n{key}=0.000000\n"
    text, display_count = re.subn(r"(?m)^([ \t]*display_index[ \t]*=[ \t]*)\d+([ \t]*)$", r"\g<1>0\g<2>", text, count=1)
    if display_count != 1:
        text += "\ndisplay_index=0\n"
    if not text.endswith("\n"):
        text += "\n"
    return text, {"volumes_zeroed": muted, "volume_keys": VOLUME_KEYS, "display_index": 0}


def make_wsb(args, lab, game_timeout):
    esc = xml.sax.saxutils.escape
    game = esc(str(args.game_dir))
    workshop = esc(str(args.workshop_dir))
    labp = esc(str(lab))
    logon = f"powershell -NoProfile -ExecutionPolicy Bypass -File C:\\lab\\boot.ps1 -GameTimeout {int(game_timeout)}"
    return f"""<Configuration>
  <vGPU>Enable</vGPU>
  <Networking>Enable</Networking>
  <AudioInput>Disable</AudioInput>
  <VideoInput>Disable</VideoInput>
  <ClipboardRedirection>Disable</ClipboardRedirection>
  <PrinterRedirection>Disable</PrinterRedirection>
  <MappedFolders>
    <MappedFolder><HostFolder>{game}</HostFolder><SandboxFolder>C:\\Stellaris</SandboxFolder><ReadOnly>true</ReadOnly></MappedFolder>
    <MappedFolder><HostFolder>{workshop}</HostFolder><SandboxFolder>C:\\workshop</SandboxFolder><ReadOnly>true</ReadOnly></MappedFolder>
    <MappedFolder><HostFolder>{labp}</HostFolder><SandboxFolder>C:\\lab</SandboxFolder><ReadOnly>false</ReadOnly></MappedFolder>
  </MappedFolders>
  <LogonCommand><Command>{logon}</Command></LogonCommand>
</Configuration>
"""


def choose_save(user_dir, explicit):
    if explicit is not None:
        return run_lab.find_save(user_dir, explicit), "explicit --save"
    try:
        return run_lab.find_save(user_dir, None), "single-player MACHINE save picker"
    except SystemExit as first_error:
        try:
            info = run_lab.find_save(user_dir, None, include_multiplayer=True)
        except SystemExit:
            raise first_error
        print(
            "NOTE: no single-player MACHINE save was found; falling back to the newest MACHINE save "
            "including mp* folders. The save is copied into the lab; the user's save folder is not modified."
        )
        return info, "newest MACHINE save including mp* folders (single-player picker fallback)"


def find_lab_script_docs(lab_root):
    candidates = [lab_root / "out" / "logs" / "script_documentation"]
    history = lab_root / "history"
    if history.is_dir():
        candidates.extend(
            item / "out" / "logs" / "script_documentation"
            for item in sorted(history.iterdir(), key=lambda path: path.name, reverse=True)
            if item.is_dir()
        )
    return run_lab.find_script_docs(*candidates)


def collect_plan(args, save_info, save_source):
    if not WINDOWS_SANDBOX.is_file():
        raise SystemExit(f"WindowsSandbox.exe not found: {WINDOWS_SANDBOX}")
    if not (args.game_dir / "stellaris.exe").is_file():
        raise SystemExit(f"stellaris.exe not found in {args.game_dir}")
    if not args.workshop_dir.is_dir():
        raise SystemExit(f"workshop folder not found: {args.workshop_dir}")
    if not BOOT_TEMPLATE.is_file():
        raise SystemExit(f"boot template not found: {BOOT_TEMPLATE}")
    check_lab_root(args.lab_root, args.user_dir, args.game_dir, args.workshop_dir)

    user_dlc, user_mods = collect_user_mods(args.user_dir, args.workshop_dir)
    planner_data = run_lab.load_planner_data(REPO / "planner" / "data.js")
    mod_roots = [Path(mod["old_path"]) for mod in user_mods]
    script_docs = find_lab_script_docs(args.lab_root)
    script, counts = run_lab.generated_script(planner_data, args.game_dir, mod_roots, script_docs)
    settings_text, settings_info = make_sandbox_settings(args.user_dir)
    runtime_sources = select_runtime_dlls(SYSTEM32)
    wsb = make_wsb(args, args.lab_root, args.game_timeout)
    return {
        "user_dlc": user_dlc,
        "user_mods": user_mods,
        "planner_data": planner_data,
        "generated_script": script,
        "generated_counts": counts,
        "settings_text": settings_text,
        "settings_info": settings_info,
        "runtime_sources": runtime_sources,
        "wsb": wsb,
        "save_source": save_source,
    }


def archive_previous_out(lab):
    out = lab / "out"
    if not out.exists():
        return None
    stamp = time.strftime("%Y%m%d-%H%M%S")
    target = lab / "history" / stamp
    suffix = 1
    while target.exists():
        target = lab / "history" / f"{stamp}-{suffix}"
        suffix += 1
    target.mkdir(parents=True, exist_ok=True)
    shutil.move(str(out), str(target / "out"))
    return str(target / "out")


def copy_lab_save(src, dst):
    """Copy the save into the lab; clear required_dlcs in the copy so a no-Steam game can load it."""
    removed = {}
    with zipfile.ZipFile(src) as zin, zipfile.ZipFile(dst, "w", zipfile.ZIP_DEFLATED) as zout:
        for item in zin.infolist():
            data = zin.read(item.filename)
            if item.filename in ("meta", "gamestate"):
                text = data.decode("utf-8")
                match = re.search(r"(?ms)^required_dlcs=\s*\{.*?^\}", text)
                if match:
                    removed[item.filename] = re.findall(r'"([^"]+)"', match.group(0))
                    text = text[:match.start()] + "required_dlcs=\n{\n}\n" + text[match.end():]
                    data = text.encode("utf-8")
            zout.writestr(item, data)
    names = removed.get("meta") or removed.get("gamestate") or []
    return {"stripped": bool(removed), "removed_required_dlcs": names, "rewritten_entries": sorted(removed)}


def prepare_lab(args, save_info, plan, previous_out):
    lab = args.lab_root
    lab.mkdir(parents=True, exist_ok=True)
    mod_dir = lab / "mod"
    if mod_dir.exists():
        shutil.rmtree(mod_dir)
    for sub in (mod_dir, lab / "save games", lab / "out"):
        if sub.exists() and sub.is_dir():
            shutil.rmtree(sub)
    mod_dir.mkdir(parents=True, exist_ok=True)
    (lab / "out").mkdir(parents=True, exist_ok=True)

    runtime_info = build_runtime(lab)
    shutil.copy2(BOOT_TEMPLATE, lab / "boot.ps1")

    for mod in plan["user_mods"]:
        (mod_dir / mod["name"]).write_text(mod["text"], encoding="utf-8")
    lab_mod = mod_dir / LAB_MOD_ID
    shutil.copytree(run_lab.LAB_MOD_SRC, lab_mod, dirs_exist_ok=True)
    effects_dir = lab_mod / "common" / "scripted_effects"
    effects_dir.mkdir(parents=True, exist_ok=True)
    (effects_dir / "eac_lab_generated.txt").write_text(plan["generated_script"], encoding="utf-8")
    lab_user_posix = SANDBOX_USER_DIR.replace("\\", "/")
    descriptor = (
        'version="0.1"\ntags={\n\t"Utilities"\n}\nname="EaC Stellaris Lab"\n'
        f'supported_version="v4.6.2"\npath="{lab_user_posix}/mod/{LAB_MOD_ID}"\n'
    )
    (mod_dir / f"{LAB_MOD_ID}.mod").write_text(descriptor, encoding="utf-8")

    enabled = list(plan["user_dlc"].get("enabled_mods") or []) + [f"mod/{LAB_MOD_ID}.mod"]
    dlc_out = {
        "enabled_mods": enabled,
        "disabled_dlcs": list(plan["user_dlc"].get("disabled_dlcs") or []),
    }
    (lab / "dlc_load.json").write_text(json.dumps(dlc_out, indent=2), encoding="utf-8")
    (lab / "settings.txt").write_text(plan["settings_text"], encoding="utf-8")

    dest_dir = lab / "save games" / "lab_ref"
    dest_dir.mkdir(parents=True, exist_ok=True)
    dest_name = save_info["path"].name
    if args.keep_required_dlcs:
        shutil.copy2(save_info["path"], dest_dir / dest_name)
        plan["save_prep"] = {"stripped": False, "removed_required_dlcs": [], "rewritten_entries": []}
    else:
        plan["save_prep"] = copy_lab_save(save_info["path"], dest_dir / dest_name)
        if plan["save_prep"]["stripped"]:
            print(f"Lab save copy: cleared required_dlcs ({len(plan['save_prep']['removed_required_dlcs'])} DLC names) in "
                  f"{', '.join(plan['save_prep']['rewritten_entries'])}; original save not modified")
    stem = Path(dest_name).stem
    continue_game = {
        "title": f"save games/lab_ref/{stem}",
        "desc": f"Lab reference: {save_info['name']}",
        "date": save_info["date"],
    }
    (lab / "continue_game.json").write_text(json.dumps(continue_game, indent=1), encoding="utf-8")
    (lab / "sandbox.wsb").write_text(plan["wsb"], encoding="utf-8")
    return runtime_info


def print_dry_run(args, save_info, save_source, plan, running):
    print(f"Lab root (host, mapped to C:\\lab): {args.lab_root}")
    print(f"Lab root persistence: runtime DLLs, mod/, save games/lab_ref/, settings.txt, dlc_load.json, continue_game.json, boot.ps1, sandbox.wsb, out/, history/")
    print(f"Read-only mounts: {args.game_dir} -> C:\\Stellaris, {args.workshop_dir} -> C:\\workshop")
    print(f"Selected save ({save_source}): {save_info['path']} (name={save_info['name']!r}, date={save_info['date']!r}, portrait={save_info['portrait']!r}, machine={save_info['machine']})")
    if args.keep_required_dlcs:
        print("Lab save copy: keeps required_dlcs unchanged (--keep-required-dlcs)")
    else:
        print("Lab save copy: clears required_dlcs in meta and gamestate (the sandbox has no Steam DLC; original save untouched)")
    print(f"Planner generated script counts: {plan['generated_counts']}")
    print(f"Runtime DLLs copied from {SYSTEM32} into {args.lab_root / 'runtime'} ({len(plan['runtime_sources'])}): " + ", ".join(p.name for p in plan["runtime_sources"]))
    print(f"Settings: {plan['settings_info']['volumes_zeroed']} volume keys muted, display_index=0, fullScreen=no, borderless=no, {SANDBOX_WIDTH}x{SANDBOX_HEIGHT}")
    print("Mod descriptors mapped read-only into C:\\workshop:")
    for mod in plan["user_mods"]:
        print(f"  {mod['name']}: {mod['old_path']} -> {mod['new_path']}")
    print(f"  lab mod: C:\\Users\\WDAGUtilityAccount\\...\\mod\\{LAB_MOD_ID} (added last to dlc_load.json)")
    print("Files written on real run: boot.ps1, settings.txt, dlc_load.json, continue_game.json, mod/<descriptors + lab mod + generated effects>, save games/lab_ref/<save>, runtime/*.dll, sandbox.wsb")
    print("Previous out/ is moved to history/<timestamp>/out before each real run.")
    print(f"LogonCommand: powershell -NoProfile -ExecutionPolicy Bypass -File C:\\lab\\boot.ps1 -GameTimeout {args.game_timeout}")
    print(f"Sandbox launch: \"{WINDOWS_SANDBOX}\" \"{args.lab_root / 'sandbox.wsb'}\" on hidden desktop {DESKTOP} via CreateDesktopW + CreateProcessW")
    print("Window handling: check for sandbox windows on the user's desktop; minimize each once on first sighting; never call SetForegroundWindow")
    print(f"Waiting: boot.ps1 waits for LAB_DONE in C:\\Users\\WDAGUtilityAccount\\...\\logs\\game.log up to {args.game_timeout}s, stops on stall at 60s; host waits for out/DONE and sandbox exit up to {args.timeout}s")
    print("Host audio: Core Audio peak meter samples baseline and during run (default render endpoint + active render endpoints + sessions by PID); written to out/audio.json")
    print("Stuck cleanup: terminate only WindowsSandboxRemoteSession/WindowsSandboxServer PIDs that appear after launch; never touch pre-existing processes")
    print("Outputs: <lab-root>/out/{logs/game.log, logs/error.log, boot.log, boot_status.json, host_events.txt, audio.json, run_info.json, screenshots, DONE}")
    if running:
        print(f"DRY RUN note: a real run would refuse because Windows Sandbox is already running: {running}")
    else:
        print("Dry-run safety check: no Windows Sandbox process is running")
    print("DRY RUN: no files written, no sandbox or game launched")


def parse_lab_log(text):
    counts = {}
    dlc = {}
    dlc_queried = None
    countries = []
    for raw in text.splitlines():
        at = raw.find("LAB_")
        if at < 0:
            continue
        parts = [p.strip() for p in raw[at:].strip().split("|")]
        marker = parts[0]
        counts[marker] = counts.get(marker, 0) + 1
        if marker == "LAB_DLC" and len(parts) >= 3:
            dlc[parts[1]] = parts[2] == "yes"
        elif marker == "LAB_DLC_QUERIED" and len(parts) >= 2:
            try:
                dlc_queried = int(parts[1])
            except ValueError:
                pass
        elif marker == "LAB_COUNTRY" and len(parts) >= 6:
            countries.append({"name": parts[1], "species": parts[2], "class": parts[3], "government": parts[4], "origin": parts[5]})
    return {"counts": counts, "dlc": dlc, "dlc_queried": dlc_queried, "countries": countries}


def terminate_new_sandbox_services(baseline_pids, monitor):
    """Stop a stuck sandbox by terminating only newly appeared sandbox service PIDs."""
    snap = process_snapshot()
    targets = [(name, pid) for name, pid in snap if name in SERVICE_PROCS and pid not in baseline_pids]
    terminated = []
    for name, pid in targets:
        handle = kernel32.OpenProcess(0x0001, False, int(pid))  # PROCESS_TERMINATE
        if not handle:
            monitor.add_event(f"{monitor.elapsed():6.1f}s cleanup: OpenProcess failed for {name} pid {pid}")
            continue
        try:
            ok = bool(kernel32.TerminateProcess(handle, 1))
            monitor.add_event(f"{monitor.elapsed():6.1f}s cleanup: terminate {name} pid {pid}: {'ok' if ok else 'failed'}")
            if ok:
                terminated.append({"name": name, "pid": pid})
        finally:
            kernel32.CloseHandle(handle)
    return terminated


def read_json(path):
    try:
        return json.loads(Path(path).read_text(encoding="utf-8-sig"))
    except Exception:
        return None


def main():
    args = parse_args()
    running = running_sandbox_processes()
    try:
        save_info, save_source = choose_save(args.user_dir, args.save)
        plan = collect_plan(args, save_info, save_source)
    except SystemExit as exc:
        if args.dry_run:
            print(f"DRY RUN error: {exc}")
            return 2
        raise
    if args.dry_run:
        print_dry_run(args, save_info, save_source, plan, running)
        return 0
    if running:
        print("Refusing to launch: Windows Sandbox is already running (PIDs: "
              + ", ".join(f"{name} {pid}" for name, pid in running) + ").", file=sys.stderr)
        return 1

    lab = args.lab_root
    out = lab / "out"
    baseline_procs = process_snapshot()
    baseline_pids = {pid for _name, pid in baseline_procs}
    if any(name in SANDBOX_PROCS for name, _pid in baseline_procs):
        raise SystemExit("Refusing to launch: a Windows Sandbox process appeared before launch.")

    previous_out = archive_previous_out(lab)
    if previous_out:
        print(f"Archived previous outputs to {previous_out}")
    try:
        runtime_info = prepare_lab(args, save_info, plan, previous_out)
    except Exception as exc:
        print(f"Lab preparation failed: {exc}", file=sys.stderr)
        return 1
    out = lab / "out"
    (lab / "out").mkdir(parents=True, exist_ok=True)

    # Re-check after preparation, immediately before launching.
    pre_launch = running_sandbox_processes()
    if pre_launch:
        print("Refusing to launch: Windows Sandbox started while preparing (PIDs: "
              + ", ".join(f"{name} {pid}" for name, pid in pre_launch) + ").", file=sys.stderr)
        return 1

    monitor = HostMonitor()
    audio = AudioMonitor(baseline_pids)
    if audio._enum:
        for _ in range(5):
            audio.sample("baseline")
            time.sleep(0.1)

    wsb_path = lab / "sandbox.wsb"
    desktop = None
    sandbox_pid = None
    launch_cmd = f'"{WINDOWS_SANDBOX}" "{wsb_path}"'
    status = "launch_failed"
    launch_time = time.monotonic()
    done_seen_at = None
    sandbox_exited_at = None
    cleanup_terminated = []
    exit_deadline = None
    try:
        desktop, sandbox_pid, launch_cmd = launch_on_hidden_desktop(wsb_path)
        launch_time = time.monotonic()
        monitor.started = launch_time
        monitor.add_event(f"started WindowsSandbox.exe pid {sandbox_pid} on desktop {DESKTOP}: {launch_cmd}")
        print(f"Launched WindowsSandbox.exe PID {sandbox_pid} on hidden desktop {DESKTOP}: {launch_cmd}")
        audio.sample("run")
        last_snapshot = 0.0
        procs = []
        last_report = 0.0
        while True:
            now = time.monotonic()
            elapsed = now - launch_time
            if now - last_snapshot >= 0.2:
                procs = process_snapshot()
                last_snapshot = now
                monitor.tick(procs)
                audio.sample("run")
            if (out / "DONE").is_file() and done_seen_at is None:
                done_seen_at = elapsed
                monitor.add_event(f"{elapsed:6.1f}s out/DONE seen")
                print(f"{elapsed:6.1f}s out/DONE seen")
                exit_deadline = now + 60
            sandbox_now = [(name, pid) for name, pid in procs if name in SANDBOX_PROCS]
            if done_seen_at is not None and not sandbox_now:
                sandbox_exited_at = elapsed
                status = "done"
                monitor.add_event(f"{elapsed:6.1f}s sandbox processes exited")
                break
            if done_seen_at is None and not sandbox_now and elapsed > 3.0:
                status = "sandbox_exited_without_done"
                monitor.add_event(f"{elapsed:6.1f}s sandbox processes exited without out/DONE")
                break
            if done_seen_at is not None and exit_deadline and now > exit_deadline:
                status = "done_exit_timeout"
                monitor.add_event(f"{elapsed:6.1f}s sandbox still running after DONE; stopping new service PIDs")
                cleanup_terminated = terminate_new_sandbox_services(baseline_pids, monitor)
                break
            if done_seen_at is None and elapsed > args.timeout:
                status = "timeout"
                monitor.add_event(f"{elapsed:6.1f}s host timeout without out/DONE; stopping new service PIDs")
                cleanup_terminated = terminate_new_sandbox_services(baseline_pids, monitor)
                break
            if elapsed - last_report >= 15:
                monitor.add_event(f"{elapsed:6.1f}s running; sandbox PIDs: {sandbox_now or 'none'}")
                last_report = elapsed
            time.sleep(0.05)
        if status in ("timeout", "done_exit_timeout"):
            wait_until = time.monotonic() + 15
            while time.monotonic() < wait_until:
                procs = process_snapshot()
                if not any(name in SANDBOX_PROCS for name, _pid in procs):
                    break
                time.sleep(0.2)
    except Exception as exc:
        status = f"launch_error: {exc}"
        monitor.add_event(f"launch/monitor error: {exc}")
        print(f"Sandbox run error: {exc}", file=sys.stderr)
    finally:
        final_procs = []
        try:
            final_procs = process_snapshot()
        except Exception:
            pass
        remaining = [(name, pid) for name, pid in final_procs if name in SANDBOX_PROCS]
        if remaining and status.startswith("launch"):
            cleanup_terminated.extend(terminate_new_sandbox_services(baseline_pids, monitor))
        monitor.add_event(
            f"run status {status}; remaining sandbox PIDs: {remaining or 'none'}; "
            f"host elapsed {time.monotonic() - launch_time:.1f}s"
        )
        monitor.finish()
        if desktop:
            user32.CloseDesktop(desktop)
        audio.close()

    (out / "host_events.txt").write_text("\n".join(monitor.events), encoding="utf-8")
    audio_summary = audio.summary()
    (out / "audio.json").write_text(json.dumps(audio_summary, indent=2), encoding="utf-8")
    boot_status = read_json(out / "boot_status.json")
    if boot_status is None:
        boot_status = read_json(lab / "boot_status.json")
    game_log_path = out / "logs" / "game.log"
    game_log_text = game_log_path.read_text(encoding="utf-8", errors="replace") if game_log_path.is_file() else ""
    lab_log = parse_lab_log(game_log_text)
    error_log_path = out / "logs" / "error.log"
    error_text = error_log_path.read_text(encoding="utf-8", errors="replace") if error_log_path.is_file() else ""
    error_lines = [line for line in error_text.splitlines() if line.strip()]
    lab_done = "LAB_DONE" in lab_log["counts"]
    done_marker = (out / "DONE").is_file()
    final_remaining = [(name, pid) for name, pid in process_snapshot() if name in SANDBOX_PROCS]
    success = lab_done and done_marker and status in ("done", "done_after_cleanup") and not final_remaining
    if status == "done_exit_timeout" and not final_remaining:
        status = "done_after_cleanup"
        success = lab_done and done_marker

    run_info = {
        "status": status,
        "success": bool(success),
        "lab_done": lab_done,
        "done_marker": done_marker,
        "sandbox_remaining_pids": final_remaining,
        "windows_sandbox_pid": sandbox_pid,
        "hidden_desktop": DESKTOP,
        "launch_command": launch_cmd,
        "boot_command": f"powershell -NoProfile -ExecutionPolicy Bypass -File C:\\lab\\boot.ps1 -GameTimeout {args.game_timeout}",
        "wsb": str(lab / "sandbox.wsb"),
        "lab_root": str(lab),
        "save": {
            "path": str(save_info["path"]),
            "name": save_info["name"],
            "date": save_info["date"],
            "portrait": save_info["portrait"],
            "machine": save_info["machine"],
            "source": save_source,
            "copied_to": str(lab / "save games" / "lab_ref" / save_info["path"].name),
            **plan.get("save_prep", {}),
        },
        "generated": plan["generated_counts"],
        "runtime": runtime_info,
        "mod_mappings": [
            {"name": m["name"], "old_path": m["old_path"], "new_path": m["new_path"]}
            for m in plan["user_mods"]
        ],
        "settings": plan["settings_info"],
        "previous_out": previous_out,
        "host_timings": {
            "launch_to_done_marker_seconds": round(done_seen_at, 2) if done_seen_at is not None else None,
            "launch_to_sandbox_exit_seconds": round(sandbox_exited_at, 2) if sandbox_exited_at is not None else None,
            "overall_timeout_seconds": args.timeout,
            "game_timeout_seconds": args.game_timeout,
        },
        "boot_status": boot_status,
        "lab_markers": lab_log,
        "error_log": {
            "path": str(error_log_path),
            "line_count": len(error_lines),
            "lines": error_lines[:200],
        },
        "focus_and_leaks": monitor.summary(),
        "host_audio": audio_summary,
        "audio_file": str(out / "audio.json"),
        "host_events_file": str(out / "host_events.txt"),
        "cleanup_terminated": cleanup_terminated,
        "finished_at": datetime.now(timezone.utc).isoformat(),
    }
    (out / "run_info.json").write_text(json.dumps(run_info, indent=2), encoding="utf-8")
    brief = {
        "status": status,
        "success": bool(success),
        "lab_done": lab_done,
        "save": run_info["save"],
        "host_timings": run_info["host_timings"],
        "boot_timings": (boot_status or {}).get("timings"),
        "lab_marker_counts": lab_log["counts"],
        "dlc_queried": lab_log["dlc_queried"],
        "dlc_enabled": sorted(k for k, v in lab_log["dlc"].items() if v),
        "dlc_disabled_count": sum(1 for v in lab_log["dlc"].values() if not v),
        "error_log_lines": len(error_lines),
        "focus": {k: v for k, v in monitor.summary().items() if k != "events"},
        "audio": {
            "available": audio_summary["available"],
            "error": audio_summary["error"],
            "global_peak_max_during_run": audio_summary["global_peak_max_during_run"],
            "sandbox_process_peak_max": audio_summary["sandbox_process_peak_max"],
            "new_pid_peak_max": audio_summary["new_pid_peak_max"],
            "new_session_peak_max": audio_summary["new_session_peak_max"],
            "sandbox_audio_detected": audio_summary["sandbox_audio_detected"],
        },
        "outputs": str(out),
        "run_info": str(out / "run_info.json"),
    }
    print("Run summary:")
    print(json.dumps(brief, indent=2))
    return 0 if success else 1


if __name__ == "__main__":
    sys.exit(main())
