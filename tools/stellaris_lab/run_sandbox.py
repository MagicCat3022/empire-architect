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
import hashlib
import json
import os
from pathlib import Path
import re
import shutil
import stat
import subprocess
import sys
import time
import urllib.request
import uuid
import zipfile
import xml.sax.saxutils

import run_lab
from eac_wiki.playset import PlaysetError, read_playset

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
CASE_ID_RE = re.compile(r"^[A-Za-z0-9_.-]+$")
# Session mode: keep the load hook observability only; case effect files run their own build.
SCENARIO_DATE_EFFECT = r'''every_country = {
	limit = { is_ai = no }
	clear_variable = lab_scenario_days
	export_trigger_value_to_variable = {
		trigger = days_passed
		variable = lab_scenario_days
	}
	log = "LAB_SCENARIO_DATE|\\[This.lab_scenario_days]"
}
'''
SESSION_EVENTS = """namespace = eac_lab

# Load hook: no scope. Fires on single-player save load; verified for the user's MP save loaded through single player.
event = {
\tid = eac_lab.1
\thide_window = yes
\tis_triggered_only = yes

\timmediate = {
\t\tlog = "LAB_HOOK|on_single_player_save_game_load"
\t}
}
"""
SESSION_ON_ACTIONS = """on_single_player_save_game_load = {
\tevents = {
\t\teac_lab.1
\t}
}
"""
BOOT_TEMPLATE = HERE / "boot_sandbox.ps1"
DLC_SETUP_TEMPLATE = HERE / "dlc_setup.ps1"
BOOT_STEAM_SETUP_TEMPLATE = HERE / "boot_steam_setup.ps1"
STEAM_SANDBOX_ROOT = r"C:\steamlab"
STEAM_SETUP_URL = "https://cdn.cloudflare.steamstatic.com/client/installer/SteamSetup.exe"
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
    ap.add_argument("--dlc-load", type=Path, default=None, help="playset file to read instead of <user-dir>/dlc_load.json")
    ap.add_argument("--mod-path", action="append", default=[], metavar="MOD=FOLDER", help="load the playset mod with this name or Workshop id from FOLDER, in its load-order place; repeatable")
    ap.add_argument("--game-dir", type=Path, default=DEFAULT_GAME_DIR, help="Stellaris install folder (mounted read-only)")
    ap.add_argument("--workshop-dir", type=Path, default=DEFAULT_WORKSHOP_DIR, help="Steam workshop content/281990 folder (mounted read-only)")
    ap.add_argument("--lab-root", type=Path, default=DEFAULT_LAB_ROOT, help="host folder mapped to C:\\lab and kept between runs")
    ap.add_argument("--keep-required-dlcs", action="store_true", help="do not clear required_dlcs in the lab save copy (default clears the list in the copy only)")
    ap.add_argument("--game-timeout", type=int, default=480, help="seconds boot.ps1 waits for the pilot marker (default 480)")
    ap.add_argument("--timeout", type=int, default=660, help="seconds the host waits for sandbox completion (default 660)")
    ap.add_argument("--session", action="store_true", help="boot one sandbox, load the case file's save once, then run the case effect files through one effect_file command in the in-game console")
    ap.add_argument("--cases", type=Path, default=None, help="case definition JSON for --session ({save, cases:[{id, build, planet?}]})")
    ap.add_argument("--case-files-dir", type=Path, default=None, help="folder with lab_case_<id>.txt effect files (default: search next to --cases)")
    ap.add_argument("--case-timeout", type=int, default=120, help="seconds per case; the batch waits this times the case count for the last LAB_CASE_END|<id> (default 120)")
    ap.add_argument("--debug-mode", action="store_true", help="pass -debug_mode to stellaris.exe (needed for the in-game console)")
    ap.add_argument("--check-second-instance", action="store_true", help="launch one second stellaris.exe inside the sandbox and record its exit")
    ap.add_argument("--second-instance-seconds", type=int, default=300, help="seconds --check-second-instance samples the second game before it stops it (default 300)")
    ap.add_argument("--memory-mb", type=int, default=None, help="sandbox memory in MB, written as MemoryInMB in sandbox.wsb (default: the Windows Sandbox default)")
    ap.add_argument("--diagnostic-shots", action="store_true", help="save console screenshots around the first session case")
    ap.add_argument("--accept-startup-info", action="store_true", help="click the startup patch-notes 'Don't show again' checkbox before Close to measure its persisted setting")
    ap.add_argument("--fixtures-root", type=Path, default=None, help="override fixture output root for --session (default: parse_log.js default tools/stellaris_lab/fixtures)")
    ap.add_argument("--script-docs", type=Path, default=None, help="folder with script_documentation (triggers.log, scopes.log); default: lab out/logs, lab history, repo tools/stellaris_lab/out/logs")
    ap.add_argument("--scenario-days", type=int, default=0, help="optional --session scenario with no build: load the save, advance this many days with fast_forward, save as --save-a, reload it, save as --save-b, copy both saves to out/saves")
    ap.add_argument("--save-a", default="lab_scenario_a", help="first scenario save name (default lab_scenario_a); requires --scenario-days")
    ap.add_argument("--save-b", default="lab_scenario_b", help="second scenario save name (default lab_scenario_b); requires --scenario-days")
    ap.add_argument("--extra-mod", action="append", type=Path, default=[], metavar="PATH", help="local mod folder or .mod descriptor copied into the lab mod list; repeatable")
    ap.add_argument("--capture", action="store_true", help="boot to the main menu with no save and no lab mod, then run the guest command loop that ui_audit/guest.py drives through <lab-root>/ctl")
    ap.add_argument("--capture-idle-seconds", type=int, default=900, help="seconds the --capture command loop waits for a new command before it shuts the sandbox down (default 900)")
    ap.add_argument("--gui-scale", type=float, help="game UI scale for --capture (the game's gui_scale setting; default: the user folder's)")
    ap.add_argument("--capture-size", default="1920x1059", help="guest screen size for --capture as WxH; the game runs borderless at this size (default 1920x1059, the tallest guest a 1080-row host screen allows)")
    ap.add_argument("--steam", action="store_true", help="opt-in Steam mode: mount C:\\steamlab and start the lab Steam client instead of the default guest DLC setup")
    ap.add_argument("--setup-steam", action="store_true", help="one-time visible sandbox run to install Steam and log in once; waits for Remember me and sets offline mode")
    ap.add_argument("--setup-timeout", type=int, default=1800, help="seconds setup mode waits for the user to log in to Steam (default 1800)")
    args = ap.parse_args()
    if args.scenario_days < 0:
        ap.error("--scenario-days must be positive")
    if args.second_instance_seconds < 10:
        ap.error("--second-instance-seconds must be at least 10")
    if getattr(args, "extra_mod", None):
        for extra in args.extra_mod:
            if not Path(extra).expanduser().exists():
                ap.error(f"--extra-mod path not found: {extra}")
    if args.scenario_days:
        if not args.session:
            ap.error("--scenario-days requires --session")
        if args.cases:
            ap.error("--scenario-days is a no-build scenario and cannot be combined with --cases")
        for flag, name in (("--save-a", args.save_a), ("--save-b", args.save_b)):
            if not re.fullmatch(r"[A-Za-z0-9][A-Za-z0-9_.-]{0,60}", name):
                ap.error(f"{flag} name {name!r} must match [A-Za-z0-9][A-Za-z0-9_.-]{{0,60}}")
        if args.save_a.lower() == args.save_b.lower():
            ap.error("--save-a and --save-b must be different names")
    elif args.session and not args.cases:
        ap.error("--session requires --cases <case file JSON> (or --scenario-days N)")
    if args.cases and not args.session:
        ap.error("--cases requires --session")
    if args.capture and (args.session or args.cases or args.scenario_days or args.setup_steam or args.check_second_instance):
        ap.error("--capture cannot be combined with --session, --cases, --scenario-days, --setup-steam or --check-second-instance")
    if args.capture_idle_seconds < 30:
        ap.error("--capture-idle-seconds must be at least 30")
    size = re.fullmatch(r"(\d{3,4})x(\d{3,4})", args.capture_size)
    if not size:
        ap.error("--capture-size must look like 1920x1059")
    args.capture_size = (int(size.group(1)), int(size.group(2)))
    if args.setup_steam and (args.session or args.cases):
        ap.error("--setup-steam cannot be combined with --session/--cases")
    return args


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
user32.EnumDesktopWindows.argtypes = [wintypes.HANDLE, WNDENUMPROC, wintypes.LPARAM]
user32.GetWindowRect.argtypes = [wintypes.HWND, ctypes.POINTER(wintypes.RECT)]
user32.SetWindowPos.argtypes = [wintypes.HWND, wintypes.HWND, ctypes.c_int, ctypes.c_int, ctypes.c_int, ctypes.c_int, wintypes.UINT]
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


SANDBOX_WINDOW_FRAME = (16, 41)


def resize_sandbox_window(desktop, width, height):
    """Size the Windows Sandbox window on the hidden desktop so the guest screen is width x height.

    The guest display follows the window's client area. The window adds 16 x 41 pixels of frame
    and title bar, and Windows clamps its height to the host screen height plus 20 (measured
    2026-12-20 on a 1920x1080 host screen). Returns the window handles that now have the size.
    """
    target = (width + SANDBOX_WINDOW_FRAME[0], height + SANDBOX_WINDOW_FRAME[1])
    found = []

    def callback(hwnd, _lparam):
        if user32.IsWindowVisible(hwnd) and window_title(hwnd) == "Windows Sandbox":
            found.append(hwnd)
        return True

    user32.EnumDesktopWindows(desktop, WNDENUMPROC(callback), 0)
    sized = []
    for hwnd in found:
        rect = wintypes.RECT()
        user32.GetWindowRect(hwnd, ctypes.byref(rect))
        if (rect.right - rect.left, rect.bottom - rect.top) != target:
            user32.SetWindowPos(hwnd, None, -8, -8, target[0], target[1], 0x0004 | 0x0010)  # SWP_NOZORDER | SWP_NOACTIVATE
            user32.GetWindowRect(hwnd, ctypes.byref(rect))
        if (rect.right - rect.left, rect.bottom - rect.top) == target:
            sized.append(int(hwnd))
    return sized


def launch_on_user_desktop(wsb_path):
    """Start WindowsSandbox.exe visibly on the user's desktop for the one-time Steam login."""
    cmd = [str(WINDOWS_SANDBOX), str(wsb_path)]
    proc = subprocess.Popen(cmd, close_fds=True)
    return int(proc.pid), f'"{WINDOWS_SANDBOX}" "{wsb_path}"'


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


def rewrite_mod_descriptor(text, workshop_dir, local_install):
    """Point path= at the read-only workshop mapping, or at C:/lab/mod/<local_install> for a local mod.

    Returns (rewritten text, old path, new path, local content folder or None).
    """
    pattern = re.compile(r'(?m)^(\s*path\s*=\s*")([^"]*)(")')
    match = pattern.search(text)
    if not match:
        raise SystemExit("mod descriptor has no path= entry")
    raw = match.group(2)
    source = Path(raw)
    if not source.is_dir():
        raise SystemExit(f"mod path is not a folder: {raw}")
    resolved = source.resolve()
    workshop_root = workshop_dir.resolve()
    try:
        rel = resolved.relative_to(workshop_root)
    except ValueError:
        rel = None
    if rel == Path("."):
        raise SystemExit(f"mod path is the workshop root: {raw}")
    if rel is None:
        new_path = f"C:/lab/mod/{local_install}"
        content = resolved
    else:
        new_path = "C:/workshop/" + rel.as_posix()
        content = None
    rewritten = text[:match.start(2)] + new_path + text[match.end(2):]
    return rewritten, raw, new_path, content


def resolve_extra_mods(paths, lab_root):
    """Copy local mod folders into the lab mod list; each entry is copied at prepare time."""
    entries = []
    used = set()
    lab_mod_root = (lab_root / "mod").resolve()
    for raw in paths or []:
        path = Path(raw).expanduser().resolve()
        if not path.exists():
            raise SystemExit(f"extra mod not found: {raw}")
        descriptor_text = None
        base_name = None
        if path.is_file():
            if path.suffix.lower() != ".mod":
                raise SystemExit(f"extra mod must be a folder or .mod descriptor: {raw}")
            text = path.read_text(encoding="utf-8-sig")
            match = re.search(r'(?m)^(\s*path\s*=\s*")([^"]*)(")', text)
            if not match:
                raise SystemExit(f"extra mod descriptor has no path= entry: {path}")
            content = Path(match.group(2))
            if not content.is_absolute():
                content = (path.parent / content).resolve()
            if not content.is_dir():
                raise SystemExit(f"extra mod path does not exist: {match.group(2)} ({path})")
            descriptor_text = text
            base_name = path.stem
        elif path.is_dir():
            content = path
            candidate = next((p for p in (
                path.parent / f"{path.name}.mod",
                path.with_suffix(".mod"),
                path / "descriptor.mod",
            ) if p.is_file()), None)
            if candidate is not None:
                text = candidate.read_text(encoding="utf-8-sig")
                if re.search(r'(?m)^\s*path\s*=\s*"', text):
                    descriptor_text = text
                    base_name = path.name if candidate == path / "descriptor.mod" else candidate.stem
            if base_name is None:
                base_name = path.name
        else:
            raise SystemExit(f"extra mod not found: {raw}")
        slug = re.sub(r"[^A-Za-z0-9_]+", "_", base_name).strip("_") or "mod"
        install = f"local_{slug}"[:60]
        suffix = 2
        while install.lower() in used or install == LAB_MOD_ID:
            install = f"local_{slug[:52]}_{suffix}"
            suffix += 1
        used.add(install.lower())
        content_resolved = content.resolve()
        if content_resolved == lab_mod_root or lab_mod_root in content_resolved.parents:
            raise SystemExit(f"extra mod content is inside the lab mod folder: {raw}")
        sandbox_path = f"C:/lab/mod/{install}"
        if descriptor_text is None:
            descriptor_text = (
                'version="0.1"\ntags={\n\t"Utilities"\n}\n'
                f'name="{base_name}"\n'
                'supported_version="v4.6.2"\n'
                'path="PLACEHOLDER"\n'
            )
        if re.search(r'(?m)^\s*path\s*=\s*"[^"]*"', descriptor_text):
            descriptor_text = re.sub(
                r'(?m)^(\s*path\s*=\s*")[^"]*(")',
                lambda m: m.group(1) + sandbox_path + m.group(2),
                descriptor_text,
                count=1,
            )
        else:
            descriptor_text = descriptor_text.rstrip() + f'\npath="{sandbox_path}"\n'
        entries.append({
            "name": base_name,
            "install": install,
            "descriptor_name": f"{install}.mod",
            "source": str(path),
            "content": str(content_resolved),
            "descriptor": descriptor_text,
            "sandbox_path": sandbox_path,
        })
    return entries


def collect_user_mods(user_dir, workshop_dir, dlc_load=None, mod_paths=()):
    dlc_path = dlc_load or user_dir / "dlc_load.json"
    if not dlc_path.is_file():
        raise SystemExit(f"user dlc_load.json not found: {dlc_path}")
    user_dlc = json.loads(dlc_path.read_text(encoding="utf-8"))
    overrides = {}
    if mod_paths:
        try:
            mods = read_playset(user_dir, dlc_path, mod_paths)
        except PlaysetError as exc:
            raise SystemExit(str(exc)) from exc
        overrides = {mod.descriptor.resolve(): mod.path for mod in mods}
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
        override = overrides.get(src.resolve())
        if override is not None:
            match = re.search(r'(?m)^(\s*path\s*=\s*")([^"]*)(")', text)
            if not match:
                raise SystemExit(f"mod descriptor has no path= entry: {src}")
            text = text[:match.start(2)] + override.as_posix() + text[match.end(2):]
        install = "user_" + (re.sub(r"[^A-Za-z0-9_]+", "_", Path(name).stem).strip("_") or "mod")
        rewritten, old_path, new_path, content = rewrite_mod_descriptor(text, workshop_dir, install)
        descriptors.append({
            "ref": mod_ref,
            "name": name,
            "source": str(src),
            "text": rewritten,
            "old_path": old_path,
            "new_path": new_path,
            "content": str(content) if content else None,
            "install": install if content else None,
        })
    return user_dlc, descriptors


SANDBOX_WIDTH = 1280
SANDBOX_HEIGHT = 720


def make_sandbox_settings(user_dir, width=SANDBOX_WIDTH, height=SANDBOX_HEIGHT, borderless=False, gui_scale=None):
    settings_src = user_dir / "settings.txt"
    if settings_src.is_file():
        text = run_lab.make_settings(
            settings_src.read_text(encoding="utf-8", errors="replace"),
            width,
            height,
        )
    else:
        text = run_lab.make_settings(
            'language="l_english"\nforce_pow2_textures=no\nfullScreen=no\nborderless=no\ndisplay_index=1\n'
            f'graphics={{\n\tsize={{\n\t\tx={width}\n\t\ty={height}\n\t}}\n}}\n',
            width,
            height,
        )
    if borderless:
        text = re.sub(r"(?m)^(\s*borderless=)no", r"\g<1>yes", text, count=1)
    if gui_scale is not None:
        text, scaled = re.subn(r"(?m)^(\s*gui_scale=)[-0-9.]+", rf"\g<1>{gui_scale:.6f}", text, count=1)
        if not scaled:
            text = re.sub(r"(?m)^(\s*borderless=\w+)", rf"\g<1>\n\tgui_scale={gui_scale:.6f}", text, count=1)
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
    info = {"volumes_zeroed": muted, "volume_keys": VOLUME_KEYS, "display_index": 0, "size": [width, height], "borderless": borderless}
    if gui_scale is not None:
        info["gui_scale"] = gui_scale
    return text, info


def make_wsb(args, lab, game_timeout=None, setup_timeout=None, session=None):
    esc = xml.sax.saxutils.escape
    game = esc(str(args.game_dir))
    workshop = esc(str(args.workshop_dir))
    labp = esc(str(lab))
    steam = esc(str(lab / "steam"))
    memory = f"\n  <MemoryInMB>{int(args.memory_mb)}</MemoryInMB>" if args.memory_mb else ""
    if setup_timeout is not None:
        logon = f"powershell -NoProfile -ExecutionPolicy Bypass -File C:\\lab\\boot_steam_setup.ps1 -Timeout {int(setup_timeout)}"
        steam_folder = f"\n    <MappedFolder><HostFolder>{steam}</HostFolder><SandboxFolder>C:\\steamlab</SandboxFolder><ReadOnly>false</ReadOnly></MappedFolder>"
    else:
        boot_args = [f"-GameTimeout {int(game_timeout)}"]
        if session is not None:
            scenario = bool(session.get("scenario"))
            boot_args.append("-Session")
            if scenario:
                boot_args.append("-Scenario")
                boot_args.append(f"-ScenarioDays {int(session['scenario_days'])}")
                boot_args.append(f'-SaveA "{session["save_a"]}"')
                boot_args.append(f'-SaveB "{session["save_b"]}"')
            else:
                boot_args.append(f'-Cases "{session["case_ids_csv"]}"')
                boot_args.append(f"-CaseTimeout {int(args.case_timeout)}")
            if args.debug_mode or scenario:
                boot_args.append("-DebugMode")
            if args.check_second_instance:
                boot_args.append("-CheckSecondInstance")
                boot_args.append(f"-SecondInstanceSeconds {int(args.second_instance_seconds)}")
            if args.diagnostic_shots or scenario:
                boot_args.append("-Shots")
            if args.accept_startup_info:
                boot_args.append("-AcceptStartupInfo")
        elif getattr(args, "capture", False):
            boot_args.append("-Capture")
            boot_args.append(f"-CaptureIdleSeconds {int(args.capture_idle_seconds)}")
            boot_args.append(f"-CaptureWidth {args.capture_size[0]} -CaptureHeight {args.capture_size[1]}")
            if args.debug_mode:
                boot_args.append("-DebugMode")
            if args.diagnostic_shots:
                boot_args.append("-Shots")
        if getattr(args, "steam", False):
            boot_args.append("-UseSteam")
        logon = "powershell -NoProfile -ExecutionPolicy Bypass -File C:\\lab\\boot.ps1 " + " ".join(boot_args)
        steam_folder = f"\n    <MappedFolder><HostFolder>{steam}</HostFolder><SandboxFolder>C:\\steamlab</SandboxFolder><ReadOnly>false</ReadOnly></MappedFolder>" if getattr(args, "steam", False) else ""
    return f"""<Configuration>
  <vGPU>Enable</vGPU>{memory}
  <Networking>Enable</Networking>
  <AudioInput>Disable</AudioInput>
  <VideoInput>Disable</VideoInput>
  <ClipboardRedirection>Disable</ClipboardRedirection>
  <PrinterRedirection>Disable</PrinterRedirection>
  <MappedFolders>
    <MappedFolder><HostFolder>{game}</HostFolder><SandboxFolder>C:\\Stellaris</SandboxFolder><ReadOnly>true</ReadOnly></MappedFolder>
    <MappedFolder><HostFolder>{workshop}</HostFolder><SandboxFolder>C:\\workshop</SandboxFolder><ReadOnly>true</ReadOnly></MappedFolder>
    <MappedFolder><HostFolder>{labp}</HostFolder><SandboxFolder>C:\\lab</SandboxFolder><ReadOnly>false</ReadOnly></MappedFolder>{steam_folder}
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


def load_case_document(path):
    path = Path(path)
    if not path.is_file():
        raise SystemExit(f"case file not found: {path}")
    try:
        doc = json.loads(path.read_text(encoding="utf-8-sig"))
    except Exception as exc:
        raise SystemExit(f"case file is not valid JSON: {path}: {exc}")
    if not isinstance(doc, dict) or not doc.get("save"):
        raise SystemExit(f"case file needs a non-empty 'save' key: {path}")
    cases = doc.get("cases")
    if not isinstance(cases, list) or not cases:
        raise SystemExit(f"case file needs a non-empty 'cases' list: {path}")
    seen = set()
    for case in cases:
        if not isinstance(case, dict):
            raise SystemExit(f"case entry must be an object: {path}")
        cid = str(case.get("id") or "").strip()
        if not CASE_ID_RE.match(cid):
            raise SystemExit(f"case id {cid!r} must match [A-Za-z0-9_.-]+: {path}")
        if cid in seen:
            raise SystemExit(f"duplicate case id {cid!r}: {path}")
        seen.add(cid)
    return doc


def resolve_case_save(save_key, args):
    """Resolve the case file's save key under the user's save games folder."""
    key = str(save_key).strip().replace("\\", "/")
    save_root = args.user_dir / "save games"
    candidates = []
    p = Path(key)
    if p.is_absolute() or p.is_file():
        candidates.append(p)
    candidates.extend([save_root / key, save_root / (key + ".sav")])
    for candidate in candidates:
        if candidate.is_file():
            return run_lab.inspect_save(candidate), f"case file save key {key!r}"
    matches = []
    if save_root.is_dir():
        low = key.lower()
        for sav in save_root.rglob("*.sav"):
            rel = sav.relative_to(save_root).with_suffix("").as_posix().lower()
            if rel == low or sav.stem.lower() == low:
                matches.append(sav)
            elif not low.endswith(".sav") and rel.endswith("/" + low):
                matches.append(sav)
    if not matches:
        raise SystemExit(f"case save {save_key!r} not found under {save_root}")
    matches.sort(key=lambda sav: sav.stat().st_mtime, reverse=True)
    if len(matches) > 1:
        print(f"NOTE: {len(matches)} saves match {save_key!r}; using newest: {matches[0]}")
    return run_lab.inspect_save(matches[0]), f"case file save key {save_key!r}"


def find_case_effect_file(cases_path, case, files_dir=None):
    cid = case["id"]
    wanted = f"lab_case_{cid}.txt"
    if case.get("file"):
        candidate = Path(case["file"])
        if not candidate.is_absolute():
            candidate = (cases_path.parent / candidate).resolve()
        if not candidate.is_file():
            raise SystemExit(f"case {cid}: effect file not found: {candidate}")
        return candidate
    roots = []
    if files_dir is not None:
        roots.append(Path(files_dir))
    else:
        roots.extend([
            cases_path.parent / "effects",
            cases_path.parent / "case_files",
            cases_path.parent / "files",
            cases_path.parent,
        ])
    for root in roots:
        candidate = root / wanted
        if candidate.is_file():
            return candidate
    search_root = Path(files_dir) if files_dir is not None else cases_path.parent
    if search_root.is_dir():
        found = sorted(search_root.rglob(wanted), key=lambda item: (len(item.parts), str(item)))
        if found:
            return found[0]
    raise SystemExit(f"case {cid}: {wanted} not found (searched {search_root})")


def build_session_plan(args, case_doc, cases_path):
    cases_path = Path(cases_path).resolve()
    entries = []
    for case in case_doc["cases"]:
        entries.append({
            "id": case["id"],
            "effect_name": f"lab_case_{case['id']}.txt",
            "build": case.get("build") or {},
            "planet": case.get("planet"),
        })
    return {
        "cases_file": str(cases_path),
        "save_key": case_doc.get("save"),
        "cases": entries,
        "case_ids": [entry["id"] for entry in entries],
        "case_ids_csv": ",".join(entry["id"] for entry in entries),
    }


def build_scenario_plan(args):
    """Scenario mode: no build cases; fast-forward, save, reload, save again, copy saves."""
    return {
        "scenario": True,
        "scenario_days": int(args.scenario_days),
        "save_a": args.save_a,
        "save_b": args.save_b,
        "cases_file": None,
        "save_key": None,
        "cases": [],
        "case_ids": [],
        "case_ids_csv": "",
    }


def parse_loginusers(path):
    path = Path(path)
    try:
        text = path.read_text(encoding="utf-8", errors="replace")
    except OSError:
        return {}, {}
    accounts = {}
    depth = 0
    current = None
    for raw in text.splitlines():
        line = raw.strip()
        if not line or line.startswith("//"):
            continue
        if line == "{":
            depth += 1
            continue
        if line == "}":
            if depth == 2:
                current = None
            depth = max(0, depth - 1)
            continue
        if depth == 1:
            account_match = re.match(r'^"(\d{17})"$', line)
            if account_match:
                current = account_match.group(1)
                accounts[current] = {}
                continue
        match = re.match(r'^"((?:[^"\\]|\\.)*)"\s+"((?:[^"\\]|\\.)*)"\s*$', line)
        if not match:
            continue
        key, value = match.groups()
        if depth == 2 and current:
            accounts[current][key] = value
    return text, accounts


def steam_state(lab):
    lab = Path(lab)
    steam_dir = lab / "steam"
    login_path = steam_dir / "config" / "loginusers.vdf"
    _text, accounts = parse_loginusers(login_path)
    remembered = [
        steam_id for steam_id, fields in accounts.items()
        if fields.get("RememberPassword") == "1"
    ]
    offline = [
        steam_id for steam_id in remembered
        if accounts[steam_id].get("WantsOfflineMode") == "1"
        and accounts[steam_id].get("SkipOfflineModeWarning") == "1"
    ]
    return {
        "host_dir": str(steam_dir),
        "sandbox_dir": STEAM_SANDBOX_ROOT,
        "installed": (steam_dir / "steam.exe").is_file(),
        "setup_installer": str(lab / "SteamSetup.exe"),
        "loginusers_present": login_path.is_file(),
        "remembered_accounts": len(remembered),
        "offline_configured": bool(remembered) and len(offline) == len(remembered),
    }


def ensure_steam_setup(lab, dry_run=False):
    setup_path = Path(lab) / "SteamSetup.exe"
    info = {
        "path": str(setup_path),
        "url": STEAM_SETUP_URL,
        "present": setup_path.is_file(),
        "downloaded": False,
        "bytes": None,
        "sha256": None,
    }
    if setup_path.is_file():
        data = setup_path.read_bytes()
        info.update(bytes=len(data), sha256=hashlib.sha256(data).hexdigest())
        return info
    if dry_run:
        return info
    if setup_path.parent.exists() is False:
        setup_path.parent.mkdir(parents=True, exist_ok=True)
    tmp = setup_path.with_name("SteamSetup.exe.download")
    request = urllib.request.Request(STEAM_SETUP_URL, headers={"User-Agent": "Mozilla/5.0"})
    try:
        with urllib.request.urlopen(request, timeout=180) as response, tmp.open("wb") as out_file:
            shutil.copyfileobj(response, out_file)
        if tmp.stat().st_size < 500_000:
            raise RuntimeError(f"download too small: {tmp.stat().st_size} bytes")
        tmp.replace(setup_path)
    finally:
        if tmp.exists():
            tmp.unlink()
    data = setup_path.read_bytes()
    info.update(present=True, downloaded=True, bytes=len(data), sha256=hashlib.sha256(data).hexdigest())
    return info


def find_lab_script_docs(lab_root, explicit=None):
    if explicit is not None:
        path = Path(explicit)
        if not ((path / "triggers.log").is_file() and (path / "scopes.log").is_file()):
            raise SystemExit(f"--script-docs {path} needs triggers.log and scopes.log")
        return path
    candidates = [lab_root / "out" / "logs" / "script_documentation"]
    history = lab_root / "history"
    if history.is_dir():
        candidates.extend(
            item / "out" / "logs" / "script_documentation"
            for item in sorted(history.iterdir(), key=lambda path: path.name, reverse=True)
            if item.is_dir()
        )
    candidates.append(run_lab.OUT_DIR / "logs" / "script_documentation")
    return run_lab.find_script_docs(*candidates)


def collect_plan(args, save_info, save_source, session=None):
    if not WINDOWS_SANDBOX.is_file():
        raise SystemExit(f"WindowsSandbox.exe not found: {WINDOWS_SANDBOX}")
    if not (args.game_dir / "stellaris.exe").is_file():
        raise SystemExit(f"stellaris.exe not found in {args.game_dir}")
    if not args.workshop_dir.is_dir():
        raise SystemExit(f"workshop folder not found: {args.workshop_dir}")
    if not BOOT_TEMPLATE.is_file():
        raise SystemExit(f"boot template not found: {BOOT_TEMPLATE}")
    if not DLC_SETUP_TEMPLATE.is_file():
        raise SystemExit(f"DLC setup template not found: {DLC_SETUP_TEMPLATE}")
    check_lab_root(args.lab_root, args.user_dir, args.game_dir, args.workshop_dir)
    if getattr(args, "steam", False):
        steam = steam_state(args.lab_root)
        if not args.dry_run:
            if not steam["installed"]:
                raise SystemExit("Steam is not installed in the lab; run: python tools/stellaris_lab/run_sandbox.py --setup-steam")
            if not steam["remembered_accounts"]:
                raise SystemExit("No remembered Steam login in the lab; run: python tools/stellaris_lab/run_sandbox.py --setup-steam")
            if not (args.lab_root / "steam").is_dir():
                raise SystemExit(f"lab Steam folder missing: {args.lab_root / 'steam'}")
    else:
        steam = {"enabled": False, "host_dir": str(args.lab_root / "steam"), "sandbox_dir": STEAM_SANDBOX_ROOT, "installed": (args.lab_root / "steam" / "steam.exe").is_file(), "remembered_accounts": 0, "offline_configured": False}

    user_dlc, user_mods = collect_user_mods(
        args.user_dir, args.workshop_dir,
        getattr(args, "dlc_load", None), getattr(args, "mod_path", ()),
    )
    extra_mods = resolve_extra_mods(getattr(args, "extra_mod", []) or [], args.lab_root)
    planner_data = run_lab.load_planner_data(REPO / "planner" / "data.js")
    mod_roots = [Path(mod["old_path"]) for mod in user_mods]
    script_docs = find_lab_script_docs(args.lab_root, getattr(args, "script_docs", None))
    if (
        session and not session.get("scenario") and script_docs is None
        and getattr(args, "case_files_dir", None) is None
        and (HERE / "make_cases.js").is_file()
    ):
        raise SystemExit("script_documentation not found (checked lab out/, lab history/, tools/stellaris_lab/out/); pass --script-docs <dir>")
    capture = bool(getattr(args, "capture", False))
    if capture:
        script, counts = "", {"capture": "lab mod not loaded"}
    else:
        script, counts = run_lab.generated_script(planner_data, args.game_dir, mod_roots, script_docs)
    if capture:
        settings_text, settings_info = make_sandbox_settings(args.user_dir, *args.capture_size, borderless=True,
                                                             gui_scale=args.gui_scale)
    else:
        settings_text, settings_info = make_sandbox_settings(args.user_dir)
    runtime_sources = select_runtime_dlls(SYSTEM32)
    wsb = make_wsb(args, args.lab_root, args.game_timeout, session=session)
    return {
        "user_dlc": user_dlc,
        "user_mods": user_mods,
        "extra_mods": extra_mods,
        "planner_data": planner_data,
        "generated_script": script,
        "generated_counts": counts,
        "script_docs": str(script_docs) if script_docs else None,
        "settings_text": settings_text,
        "settings_info": settings_info,
        "runtime_sources": runtime_sources,
        "wsb": wsb,
        "save_source": save_source,
        "steam": steam,
        "session": session,
        "capture": capture,
        "dlc_setup_enabled": not getattr(args, "steam", False),
    }


def prepare_capture_ctl(lab):
    """Create <lab>/ctl for the --capture command loop before launch.

    The guest sees a host file created after boot up to 17 s late but a rewritten file within
    0.1 s, so cmd.txt exists before launch and the host only rewrites it.
    """
    ctl = lab / "ctl"
    if ctl.exists():
        shutil.rmtree(ctl)
    (ctl / "shots").mkdir(parents=True)
    (ctl / "cmd.txt").write_text("seq 0\nend\n", encoding="utf-8")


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


def read_required_dlcs(src):
    """Read required_dlcs from a save zip without modifying it."""
    with zipfile.ZipFile(src) as zf:
        for entry in ("meta", "gamestate"):
            try:
                text = zf.read(entry).decode("utf-8", errors="replace")
            except KeyError:
                continue
            match = re.search(r"(?ms)^required_dlcs=\s*\{.*?^\}", text)
            if match:
                return re.findall(r'"([^"]+)"', match.group(0))
    return []


def copy_lab_save(src, dst):
    """Copy the save into the lab; clear required_dlcs in the copy so the saved game loads from the copy."""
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
    # The previous out/ was just moved to history/, so a docs path found there moved with it.
    if plan.get("script_docs") and not ((Path(plan["script_docs"]) / "triggers.log").is_file() and (Path(plan["script_docs"]) / "scopes.log").is_file()):
        refreshed = find_lab_script_docs(lab, getattr(args, "script_docs", None))
        if refreshed:
            plan["script_docs"] = str(refreshed)
    if getattr(args, "steam", False):
        (lab / "steam").mkdir(parents=True, exist_ok=True)
    mod_dir = lab / "mod"
    if mod_dir.exists():
        shutil.rmtree(mod_dir)
    for sub in (mod_dir, lab / "save games", lab / "out", lab / "cases"):
        if sub.exists() and sub.is_dir():
            shutil.rmtree(sub)
    mod_dir.mkdir(parents=True, exist_ok=True)
    (lab / "out").mkdir(parents=True, exist_ok=True)

    runtime_info = build_runtime(lab)
    shutil.copy2(BOOT_TEMPLATE, lab / "boot.ps1")
    shutil.copy2(DLC_SETUP_TEMPLATE, lab / "dlc_setup.ps1")

    for mod in plan["user_mods"]:
        (mod_dir / mod["name"]).write_text(mod["text"], encoding="utf-8")
        if mod.get("content"):
            shutil.copytree(mod["content"], mod_dir / mod["install"], dirs_exist_ok=True)
    for mod in plan.get("extra_mods", []):
        shutil.copytree(mod["content"], mod_dir / mod["install"], dirs_exist_ok=True)
        (mod_dir / mod["descriptor_name"]).write_text(mod["descriptor"], encoding="utf-8")
    capture = bool(plan.get("capture"))
    if capture:
        prepare_capture_ctl(lab)
    else:
        lab_mod = mod_dir / LAB_MOD_ID
        shutil.copytree(run_lab.LAB_MOD_SRC, lab_mod, dirs_exist_ok=True)
        effects_dir = lab_mod / "common" / "scripted_effects"
        effects_dir.mkdir(parents=True, exist_ok=True)
        (effects_dir / "eac_lab_generated.txt").write_text(plan["generated_script"], encoding="utf-8")
    session = plan.get("session")
    if session:
        (lab_mod / "events" / "eac_lab_events.txt").write_text(SESSION_EVENTS, encoding="utf-8")
        (lab_mod / "common" / "on_actions" / "eac_lab_on_actions.txt").write_text(SESSION_ON_ACTIONS, encoding="utf-8")
        cases_dir = lab / "cases"
        cases_dir.mkdir(parents=True, exist_ok=True)
        if session.get("scenario"):
            (cases_dir / "lab_scenario_date.txt").write_text(SCENARIO_DATE_EFFECT, encoding="utf-8")
            plan["staged_cases"] = []
            (lab / "out" / "case_plan.json").write_text(json.dumps(session, indent=2), encoding="utf-8")
        else:
            make_cases = HERE / "make_cases.js"
            if args.case_files_dir is None and make_cases.is_file():
                make_cmd = ["node", str(make_cases), "--out", str(cases_dir), "--cases", session["cases_file"]]
                if plan.get("script_docs"):
                    make_cmd += ["--script-docs", plan["script_docs"]]
                proc = subprocess.run(make_cmd, cwd=str(REPO), capture_output=True, text=True)
                if proc.returncode != 0:
                    raise RuntimeError(f"make_cases.js failed: {(proc.stderr or proc.stdout).strip()}")
                plan["make_cases_output"] = proc.stdout.strip()
                (lab / "out" / "make_cases.json").write_text(proc.stdout, encoding="utf-8")
            staged = []
            for case in session["cases"]:
                staged_path = cases_dir / case["effect_name"]
                if not staged_path.is_file():
                    source = find_case_effect_file(Path(session["cases_file"]), case, args.case_files_dir)
                    shutil.copy2(source, staged_path)
                case["sha256"] = hashlib.sha256(staged_path.read_bytes()).hexdigest()
                case["staged_bytes"] = staged_path.stat().st_size
                case["effect_path"] = str(staged_path)
                staged.append(case["effect_name"])
            plan["staged_cases"] = staged
            (lab / "out" / "case_plan.json").write_text(json.dumps(session, indent=2), encoding="utf-8")
    extra_refs = [f"mod/{mod['descriptor_name']}" for mod in plan.get("extra_mods", [])]
    enabled = list(plan["user_dlc"].get("enabled_mods") or []) + extra_refs
    if not capture:
        lab_user_posix = SANDBOX_USER_DIR.replace("\\", "/")
        descriptor = (
            'version="0.1"\ntags={\n\t"Utilities"\n}\nname="EaC Stellaris Lab"\n'
            f'supported_version="v4.6.2"\npath="{lab_user_posix}/mod/{LAB_MOD_ID}"\n'
        )
        (mod_dir / f"{LAB_MOD_ID}.mod").write_text(descriptor, encoding="utf-8")
        enabled.append(f"mod/{LAB_MOD_ID}.mod")
    disabled_dlcs = [] if plan.get("dlc_setup_enabled") else list(plan["user_dlc"].get("disabled_dlcs") or [])
    dlc_out = {
        "enabled_mods": enabled,
        "disabled_dlcs": disabled_dlcs,
    }
    (lab / "dlc_load.json").write_text(json.dumps(dlc_out, indent=2), encoding="utf-8")
    (lab / "settings.txt").write_text(plan["settings_text"], encoding="utf-8")
    designs = args.user_dir / "user_empire_designs_v3.4.txt"
    if designs.is_file():
        shutil.copy2(designs, lab / "user_empire_designs_v3.4.txt")
    else:
        (lab / "user_empire_designs_v3.4.txt").unlink(missing_ok=True)
    if capture:
        (lab / "continue_game.json").unlink(missing_ok=True)
        capture_plan = {"modListHash": mod_list_hash(plan), "enabled_mods": enabled, "mods": [
            {"name": m["name"], "old_path": m["old_path"], "new_path": m["new_path"]} for m in plan["user_mods"]
        ]}
        (lab / "out" / "capture_plan.json").write_text(json.dumps(capture_plan, indent=2), encoding="utf-8")
        (lab / "sandbox.wsb").write_text(plan["wsb"], encoding="utf-8")
        return runtime_info

    dest_dir = lab / "save games" / "lab_ref"
    dest_dir.mkdir(parents=True, exist_ok=True)
    dest_name = save_info["path"].name
    if getattr(args, "keep_required_dlcs", False):
        shutil.copy2(save_info["path"], dest_dir / dest_name)
        plan["save_prep"] = {"stripped": False, "removed_required_dlcs": [], "rewritten_entries": []}
        print("Lab save copy: byte-for-byte copy; required_dlcs preserved (--keep-required-dlcs); original save untouched")
    else:
        plan["save_prep"] = copy_lab_save(save_info["path"], dest_dir / dest_name)
        if plan["save_prep"]["stripped"]:
            print(f"Lab save copy: cleared required_dlcs ({len(plan['save_prep']['removed_required_dlcs'])} DLC names) in the copy only; original save untouched")
        else:
            print("Lab save copy: byte-for-byte copy; no required_dlcs to clear; original save untouched")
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
    required = read_required_dlcs(save_info["path"]) if save_info else []
    steam = plan["steam"]
    session = plan.get("session")
    print(f"Lab root (host, mapped to C:\\lab): {args.lab_root}")
    print(f"Lab root persistence: runtime DLLs, mod/, save games/lab_ref/, settings.txt, dlc_load.json, continue_game.json, boot.ps1, dlc_setup.ps1, sandbox.wsb, out/, history/")
    print(f"Read-only mounts: {args.game_dir} -> C:\\Stellaris, {args.workshop_dir} -> C:\\workshop")
    print(f"Script documentation: {plan.get('script_docs') or 'not found (make_cases.js needs --script-docs <dir>)'}")
    if getattr(args, "steam", False):
        print(f"Writable mount: {steam['host_dir']} -> C:\\steamlab (persistent lab Steam client, opt-in --steam)")
        print(f"Lab Steam: installed={steam['installed']}, remembered_accounts={steam['remembered_accounts']}, offline_configured={steam['offline_configured']}")
        if not steam["installed"] or not steam["remembered_accounts"]:
            print("Steam setup needed: python -X utf8 tools/stellaris_lab/run_sandbox.py --setup-steam (visible sandbox, one Steam login)")
    else:
        print("Steam: OFF (guest DLC setup enabled; the guest builds C:\\game and runs C:\\game\\stellaris.exe without Steam)")
    if save_info is None:
        print("Capture mode: no save, no lab mod; the game stops at the main menu and boot.ps1 runs the command loop on C:\\lab\\ctl")
    else:
        print(f"Selected save ({save_source}): {save_info['path']} (name={save_info['name']!r}, date={save_info['date']!r}, portrait={save_info['portrait']!r}, machine={save_info['machine']})")
        if getattr(args, "keep_required_dlcs", False):
            print(f"Lab save copy: byte-for-byte copy; required_dlcs preserved ({len(required)} DLC names); original save untouched")
        else:
            print(f"Lab save copy: required_dlcs cleared in the copy only ({len(required)} DLC names: {', '.join(required) or 'none'}); original save untouched")
    for mod in plan["user_mods"]:
        if mod.get("content"):
            print(f"Local user mod: {mod['content']} -> C:\\lab\\mod\\{mod['install']} (enabled as {mod['ref']})")
    for mod in plan.get("extra_mods", []):
        print(f"Extra local mod: {mod['source']} -> C:\\lab\\mod\\{mod['install']} (enabled as mod/{mod['descriptor_name']})")
    if session and session.get("scenario"):
        print(f"Scenario flow (no build cases): one sandbox boot with -continuelastsave -debug_mode; load save once; console `fast_forward {session['scenario_days']}`; save as {session['save_a']!r}; reload that save; save as {session['save_b']!r}; copy both saves to out/saves/ (scenario timings in boot_status.json)")
    elif session:
        print(f"Session cases ({len(session['cases'])}) from {session['cases_file']}:")
        for case in session["cases"]:
            source = case.get("effect_path") or (
                f"{case.get('sha256', '')[:12]}... from {case['effect_path']}"
                if case.get("sha256") and case.get("effect_path")
                else "generated by make_cases.js or copied at prepare time"
            )
            print(f"  {case['id']}: {case['effect_name']} ({source})")
        print(f"Session flow: one sandbox boot; game started once with {('-debug_mode ' if args.debug_mode else '')}-continuelastsave; save loaded once; boot.ps1 joins the case files in order into lab_batch.txt and runs one console `effect_file lab_batch.txt`; waits for the last LAB_CASE_END|<id> (timeout {args.case_timeout}s x {len(session['cases'])} cases); per-case marker times in boot_status.json")
        print("Session lab mod: events/on_actions reduced to the load hook log line (LAB_HOOK); cases carry LAB_CASE_BEGIN|<id> ... LAB_CASE_END|<id>")
    print(f"Planner generated script counts: {plan['generated_counts']}")
    print(f"Runtime DLLs copied from {SYSTEM32} into {args.lab_root / 'runtime'} ({len(plan['runtime_sources'])}): " + ", ".join(p.name for p in plan["runtime_sources"]))
    print(f"Settings: {plan['settings_info']['volumes_zeroed']} volume keys muted, display_index=0, fullScreen=no, borderless=no, {SANDBOX_WIDTH}x{SANDBOX_HEIGHT}")
    print("Mod descriptors (workshop mods read-only under C:\\workshop, local mods copied to C:\\lab\\mod):")
    for mod in plan["user_mods"]:
        print(f"  {mod['name']}: {mod['old_path']} -> {mod['new_path']}")
    if not plan.get("capture"):
        print(f"  lab mod: C:\\Users\\WDAGUtilityAccount\\...\\mod\\{LAB_MOD_ID} (added last to dlc_load.json)")
    print("Files written on real run: boot.ps1, dlc_setup.ps1, settings.txt, dlc_load.json, continue_game.json, mod/<descriptors + lab mod + generated effects>, save games/lab_ref/<save>, runtime/*.dll, sandbox.wsb")
    print("Previous out/ is moved to history/<timestamp>/out before each real run.")
    memory = re.search(r"<MemoryInMB>(\d+)</MemoryInMB>", plan["wsb"])
    print(f"Sandbox memory: {memory.group(1) + ' MB (MemoryInMB)' if memory else 'Windows Sandbox default (no MemoryInMB)'}")
    print("LogonCommand: " + xml.sax.saxutils.unescape(re.search(r"<Command>(.*)</Command>", plan["wsb"]).group(1)))
    if getattr(args, "steam", False):
        print("Run boot starts C:\\steamlab\\steam.exe -silent (offline via loginusers.vdf WantsOfflineMode=1), waits for the client, then starts stellaris.exe")
    else:
        print("Run boot builds C:\\game from read-only C:\\Stellaris, prepares guest DLC support, and starts C:\\game\\stellaris.exe without Steam")
    print(f"Sandbox launch: \"{WINDOWS_SANDBOX}\" \"{args.lab_root / 'sandbox.wsb'}\" on hidden desktop {DESKTOP} via CreateDesktopW + CreateProcessW")
    print("Window handling: check for sandbox windows on the user's desktop; minimize each once on first sighting; never call SetForegroundWindow")
    if session and session.get("scenario"):
        print(f"Waiting: boot.ps1 waits for LAB_HOOK|on_single_player_save_game_load up to {args.game_timeout}s, advances {session['scenario_days']} days, saves {session['save_a']!r}, reloads it, saves {session['save_b']!r}, copies both saves to out/saves, then writes out/DONE; host waits up to {args.timeout}s")
    elif session:
        print(f"Waiting: boot.ps1 waits for LAB_HOOK|on_single_player_save_game_load up to {args.game_timeout}s, then runs the case batch via console and waits for the last LAB_CASE_END|<id> up to {args.case_timeout * len(session['cases'])}s; host waits for out/DONE and sandbox exit up to {args.timeout}s")
    else:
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


class EventLog:
    def __init__(self):
        self.started = time.monotonic()
        self.events = []

    def elapsed(self):
        return time.monotonic() - self.started

    def add_event(self, text):
        self.events.append(f"{self.elapsed():6.1f}s {text}")


def print_setup_dry_run(args, running, installer, steam):
    print("Steam setup mode: VISIBLE Windows Sandbox on the user's desktop (no hidden desktop).")
    print(f"Setup timeout: {args.setup_timeout}s for the user to log in to Steam")
    print(f"Installer: {installer['path']} present={installer['present']} sha256={installer['sha256']}")
    if not installer["present"]:
        print(f"Would download {installer['url']} if missing on a real run")
    print(f"Mapped Steam folder: {Path(args.lab_root) / 'steam'} -> C:\\steamlab (writable, persistent)")
    print("Boot: install Steam silently if missing (SteamSetup.exe /S /D=C:\\steamlab), start the Steam GUI, wait for a RememberPassword=1 account, shut Steam down, set WantsOfflineMode=1 and SkipOfflineModeWarning=1 in loginusers.vdf, end sandbox. It does not launch Stellaris.")
    print(f"Current Steam state: installed={steam['installed']}, remembered_accounts={steam['remembered_accounts']}, offline_configured={steam['offline_configured']}")
    print(f"Sandbox launch: \"{WINDOWS_SANDBOX}\" \"{args.lab_root / 'setup_steam.wsb'}\" visibly on the user's desktop")
    if running:
        print(f"DRY RUN note: a real setup run would refuse because Windows Sandbox is already running: {running}")
    else:
        print("Dry-run safety check: no Windows Sandbox process is running")
    print("DRY RUN: no files written, no sandbox launched")


def run_setup_mode(args, running):
    lab = args.lab_root
    if not WINDOWS_SANDBOX.is_file():
        raise SystemExit(f"WindowsSandbox.exe not found: {WINDOWS_SANDBOX}")
    if not BOOT_STEAM_SETUP_TEMPLATE.is_file():
        raise SystemExit(f"setup boot template not found: {BOOT_STEAM_SETUP_TEMPLATE}")
    check_lab_root(lab, args.user_dir, args.game_dir, args.workshop_dir)
    try:
        installer = ensure_steam_setup(lab, args.dry_run)
    except Exception as exc:
        if args.dry_run:
            print(f"DRY RUN error: SteamSetup.exe missing and download unavailable: {exc}")
            return 2
        raise SystemExit(f"SteamSetup.exe download failed: {exc}")
    steam = steam_state(lab)
    if args.dry_run:
        print_setup_dry_run(args, running, installer, steam)
        return 0
    if running:
        print("Refusing to launch: Windows Sandbox is already running (PIDs: "
              + ", ".join(f"{name} {pid}" for name, pid in running) + ").", file=sys.stderr)
        return 1
    baseline_procs = process_snapshot()
    baseline_pids = {pid for _name, pid in baseline_procs}
    if any(name in SANDBOX_PROCS for name, _pid in baseline_procs):
        raise SystemExit("Refusing to launch: a Windows Sandbox process appeared before launch.")
    lab.mkdir(parents=True, exist_ok=True)
    (lab / "steam").mkdir(parents=True, exist_ok=True)
    build_runtime(lab)
    setup_out = lab / "setup_out"
    if setup_out.exists():
        shutil.rmtree(setup_out)
    setup_out.mkdir(parents=True, exist_ok=True)
    shutil.copy2(BOOT_STEAM_SETUP_TEMPLATE, lab / "boot_steam_setup.ps1")
    wsb_path = lab / "setup_steam.wsb"
    wsb_path.write_text(make_wsb(args, lab, setup_timeout=args.setup_timeout), encoding="utf-8")
    pre_launch = running_sandbox_processes()
    if pre_launch:
        print("Refusing to launch: Windows Sandbox started while preparing (PIDs: "
              + ", ".join(f"{name} {pid}" for name, pid in pre_launch) + ").", file=sys.stderr)
        return 1

    log = EventLog()
    launch_time = log.started
    status = "launch_failed"
    sandbox_pid = None
    launch_cmd = f'"{WINDOWS_SANDBOX}" "{wsb_path}"'
    done_seen_at = None
    exit_deadline = None
    cleanup_terminated = []
    try:
        sandbox_pid, launch_cmd = launch_on_user_desktop(wsb_path)
        launch_time = time.monotonic()
        log.started = launch_time
        log.add_event(f"started visible WindowsSandbox.exe pid {sandbox_pid}: {launch_cmd}")
        print(f"Launched WindowsSandbox.exe PID {sandbox_pid} visibly on the user's desktop: {launch_cmd}")
        last_report = 0.0
        while True:
            now = time.monotonic()
            elapsed = now - launch_time
            procs = process_snapshot()
            sandbox_now = [(name, pid) for name, pid in procs if name in SANDBOX_PROCS]
            if (setup_out / "DONE").is_file() and done_seen_at is None:
                done_seen_at = elapsed
                log.add_event(f"{elapsed:6.1f}s setup_out/DONE seen")
                print(f"{elapsed:6.1f}s setup_out/DONE seen")
                exit_deadline = now + 60
            if done_seen_at is not None and not sandbox_now:
                status = "done"
                log.add_event(f"{elapsed:6.1f}s sandbox processes exited")
                break
            if done_seen_at is None and not sandbox_now and elapsed > 3.0:
                status = "sandbox_exited_without_done"
                log.add_event(f"{elapsed:6.1f}s sandbox processes exited without setup_out/DONE")
                break
            if done_seen_at is not None and exit_deadline and now > exit_deadline:
                status = "done_exit_timeout"
                log.add_event(f"{elapsed:6.1f}s sandbox still running after DONE; stopping new service PIDs")
                cleanup_terminated = terminate_new_sandbox_services(baseline_pids, log)
                break
            if done_seen_at is None and elapsed > args.setup_timeout + 120:
                status = "timeout"
                log.add_event(f"{elapsed:6.1f}s host timeout without setup_out/DONE; stopping new service PIDs")
                cleanup_terminated = terminate_new_sandbox_services(baseline_pids, log)
                break
            if elapsed - last_report >= 15:
                mode = "waiting for user login" if not (setup_out / "DONE").is_file() else "finishing"
                print(f"{elapsed:6.1f}s setup {mode}; sandbox PIDs: {sandbox_now or 'none'}", flush=True)
                log.add_event(f"{elapsed:6.1f}s running; sandbox PIDs: {sandbox_now or 'none'}")
                last_report = elapsed
            time.sleep(0.2)
        if status in ("timeout", "done_exit_timeout"):
            wait_until = time.monotonic() + 15
            while time.monotonic() < wait_until:
                if not any(name in SANDBOX_PROCS for name, _pid in process_snapshot()):
                    break
                time.sleep(0.2)
    except Exception as exc:
        status = f"launch_error: {exc}"
        log.add_event(f"launch/monitor error: {exc}")
        print(f"Steam setup launch error: {exc}", file=sys.stderr)
    finally:
        remaining = [(name, pid) for name, pid in process_snapshot() if name in SANDBOX_PROCS]
        if remaining and status.startswith("launch"):
            cleanup_terminated.extend(terminate_new_sandbox_services(baseline_pids, log))
        log.add_event(f"setup status {status}; remaining sandbox PIDs: {remaining or 'none'}; host elapsed {time.monotonic() - launch_time:.1f}s")
        (setup_out / "host_events.txt").write_text("\n".join(log.events), encoding="utf-8")

    setup_status = read_json(setup_out / "setup_status.json")
    final_steam = steam_state(lab)
    setup_ok = (
        status in ("done", "done_after_cleanup")
        and isinstance(setup_status, dict)
        and setup_status.get("status") == "ready"
        and final_steam["installed"]
        and final_steam["remembered_accounts"] > 0
        and final_steam["offline_configured"]
    )
    if status == "done_exit_timeout" and not [(name, pid) for name, pid in process_snapshot() if name in SANDBOX_PROCS]:
        status = "done_after_cleanup"
        setup_ok = (
            isinstance(setup_status, dict)
            and setup_status.get("status") == "ready"
            and final_steam["installed"]
            and final_steam["remembered_accounts"] > 0
            and final_steam["offline_configured"]
        )
    info = {
        "success": bool(setup_ok),
        "status": status,
        "visible_window": True,
        "sandbox_pid": sandbox_pid,
        "launch_command": launch_cmd,
        "wsb": str(wsb_path),
        "setup_timeout_seconds": args.setup_timeout,
        "installer": installer,
        "setup_status": setup_status,
        "steam_after": final_steam,
        "cleanup_terminated": cleanup_terminated,
        "finished_at": datetime.now(timezone.utc).isoformat(),
    }
    (setup_out / "setup_info.json").write_text(json.dumps(info, indent=2), encoding="utf-8")
    print("Steam setup summary:")
    print(json.dumps({
        "success": bool(setup_ok),
        "status": status,
        "steam_after": final_steam,
        "setup_status": setup_status,
        "outputs": str(setup_out),
    }, indent=2))
    return 0 if setup_ok else 1


def game_version_from_log(text):
    match = re.search(r"Game Version:\s*(.+?)\s*$", text, re.M)
    return match.group(1).strip() if match else ""


def mod_list_hash(plan):
    h = hashlib.sha256()
    for mod in sorted(plan["user_mods"], key=lambda item: item["name"]):
        h.update(mod["name"].encode("utf-8"))
        h.update(b"\0")
        h.update(mod["text"].encode("utf-8"))
        h.update(b"\0")
    if plan.get("capture"):
        for mod in sorted(plan.get("extra_mods", []), key=lambda item: item["install"]):
            h.update(mod["install"].encode("utf-8"))
            h.update(b"\0")
            h.update(mod["descriptor"].encode("utf-8"))
            h.update(b"\0")
        return h.hexdigest()
    h.update(b"lab_mod\0")
    h.update(LAB_MOD_ID.encode("utf-8"))
    h.update(b"\0")
    h.update(hashlib.sha256(plan["generated_script"].encode("utf-8")).digest())
    return h.hexdigest()


def write_case_slices(out, game_log_path):
    parse_js = HERE / "parse_log.js"
    if not parse_js.is_file():
        return {"ok": False, "skipped": "parse_log.js missing"}
    script = r"""
const fs = require('node:fs');
const path = require('node:path');
const { splitCases } = require(process.argv[1]);
const text = fs.readFileSync(process.argv[2], 'utf8');
const result = splitCases(text);
const dir = process.argv[3];
fs.mkdirSync(dir, { recursive: true });
  const written = [];
for (const item of result.cases) {
  fs.writeFileSync(path.join(dir, item.id + '.log'), item.text);
  written.push({ id: item.id, lines: item.lines.length, complete: item.complete, startLine: item.startLine, endLine: item.endLine });
}
fs.writeFileSync(path.join(dir, 'split_cases.json'), JSON.stringify({ errors: result.errors, cases: written }, null, 2));
console.log(JSON.stringify({ ok: result.errors.length === 0 && written.every(item => item.complete), cases: written, errors: result.errors }));
"""
    proc = subprocess.run(
        ["node", "-e", script, str(parse_js), str(game_log_path), str(out / "case_logs")],
        cwd=str(REPO), capture_output=True, text=True,
    )
    data = {"returncode": proc.returncode}
    try:
        data.update(json.loads(proc.stdout.strip().splitlines()[-1]))
    except Exception:
        data["stdout"] = proc.stdout.strip()[:2000]
    if proc.stderr.strip():
        data["stderr"] = proc.stderr.strip()[:2000]
    return data


def write_session_fixtures(args, plan, out, game_log_path, game_log_text):
    session = plan.get("session")
    if not session or session.get("scenario"):
        return None
    slices = write_case_slices(out, game_log_path)
    meta = {
        "gameVersion": game_version_from_log(game_log_text),
        "modListHash": mod_list_hash(plan),
        "dlcNote": "Guest DLC enabled" if plan.get("dlc_setup_enabled") else "no-DLC game",
        "save": session["save_key"],
        "steam": bool(getattr(args, "steam", False)),
    }
    meta_path = out / "fixture_meta.json"
    meta_path.write_text(json.dumps(meta, indent=2), encoding="utf-8")
    parse_js = HERE / "parse_log.js"
    cmd = [
        "node", str(parse_js),
        "--log", str(game_log_path),
        "--save", str(session["save_key"]),
        "--meta", str(meta_path),
        "--cases", session["cases_file"],
    ]
    if getattr(args, "fixtures_root", None):
        cmd += ["--fixtures-root", str(args.fixtures_root)]
    proc = subprocess.run(cmd, cwd=str(REPO), capture_output=True, text=True)
    fixtures = {"returncode": proc.returncode, "meta": meta, "command": cmd}
    try:
        fixtures["result"] = json.loads(proc.stdout.strip()) if proc.stdout.strip() else None
    except Exception:
        fixtures["stdout"] = proc.stdout.strip()[:4000]
    if proc.stderr.strip():
        fixtures["stderr"] = proc.stderr.strip()[:4000]
    fixtures["ok"] = proc.returncode == 0 and isinstance(fixtures.get("result"), dict) and bool(fixtures["result"].get("ok"))
    return {"slices": slices, "parse": fixtures, "ok": bool(fixtures["ok"] and slices.get("ok"))}


def main():
    args = parse_args()
    running = running_sandbox_processes()
    if args.setup_steam:
        return run_setup_mode(args, running)
    try:
        session = None
        if args.session:
            if args.scenario_days:
                if args.save is not None:
                    save_path = Path(args.save)
                    if not save_path.is_absolute() and not save_path.is_file():
                        candidate = args.user_dir / "save games" / args.save
                        if candidate.is_file():
                            save_path = candidate
                        elif candidate.with_suffix(candidate.suffix + ".sav").is_file():
                            save_path = candidate.with_suffix(candidate.suffix + ".sav")
                        elif not candidate.suffix and candidate.with_suffix(".sav").is_file():
                            save_path = candidate.with_suffix(".sav")
                    save_info = run_lab.find_save(args.user_dir, save_path)
                    save_source = f"explicit --save (scenario): {args.save}"
                else:
                    save_info, save_source = choose_save(args.user_dir, None)
                session = build_scenario_plan(args)
            else:
                case_doc = load_case_document(args.cases)
                if args.save is not None:
                    save_info = run_lab.find_save(args.user_dir, args.save)
                    save_source = "explicit --save (session override)"
                else:
                    save_info, save_source = resolve_case_save(case_doc["save"], args)
                session = build_session_plan(args, case_doc, args.cases)
        elif args.capture:
            save_info, save_source = None, None
        else:
            save_info, save_source = choose_save(args.user_dir, args.save)
        plan = collect_plan(args, save_info, save_source, session=session)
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
    capture_window_sized_at = None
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
        last_resize = 0.0
        while True:
            now = time.monotonic()
            elapsed = now - launch_time
            if now - last_snapshot >= 0.2:
                procs = process_snapshot()
                last_snapshot = now
                monitor.tick(procs)
                audio.sample("run")
            # The guest display follows the sandbox window; keep the window at the capture size
            # through logon, which can reset it.
            if args.capture and elapsed < 180 and now - last_resize >= 0.5:
                last_resize = now
                if resize_sandbox_window(desktop, *args.capture_size) and capture_window_sized_at is None:
                    capture_window_sized_at = elapsed
                    monitor.add_event(f"{elapsed:6.1f}s sandbox window sized for a {args.capture_size[0]}x{args.capture_size[1]} guest screen")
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
    session_plan = plan.get("session")
    session_info = None
    if session_plan and session_plan.get("scenario"):
        boot_scenario = (boot_status or {}).get("scenario") or {}
        save_root = out / "saves"
        save_files = sorted(str(p.relative_to(out)) for p in save_root.rglob("*.sav")) if save_root.is_dir() else []
        done_a = bool(boot_scenario.get("save_a_file")) and any(p.endswith(boot_scenario["save_a_file"]) for p in save_files)
        done_b = bool(boot_scenario.get("save_b_file")) and any(p.endswith(boot_scenario["save_b_file"]) for p in save_files)
        scenario_ok = bool(
            boot_scenario.get("status") == "done"
            and boot_scenario.get("reload_hook_seen")
            and done_a and done_b
            and len(save_files) >= 2
        )
        save_meta = []
        for rel in save_files:
            record = {"file": rel, "bytes": (out / rel).stat().st_size}
            try:
                info = run_lab.inspect_save(out / rel)
                record.update(date=info["date"], name=info["name"])
            except Exception as exc:
                record["error"] = str(exc)
            save_meta.append(record)
        session_info = {
            "scenario": True,
            "scenario_days": session_plan["scenario_days"],
            "save_a": session_plan["save_a"],
            "save_b": session_plan["save_b"],
            "debug_mode": True,
            "console": (boot_status or {}).get("console"),
            "boot": boot_scenario,
            "save_files": save_files,
            "save_meta": save_meta,
            "save_a_copied": done_a,
            "save_b_copied": done_b,
            "case_ids": [],
            "case_begins": {},
            "case_ends": {},
            "all_case_ends": scenario_ok,
        }
        primary_ok = scenario_ok
    elif plan.get("capture"):
        primary_ok = ((boot_status or {}).get("capture") or {}).get("status") == "quit"
    elif session_plan:
        case_ids = session_plan["case_ids"]
        ends = {cid: f"LAB_CASE_END|{cid}" in game_log_text for cid in case_ids}
        begins = {cid: f"LAB_CASE_BEGIN|{cid}" in game_log_text for cid in case_ids}
        all_ends = all(ends.values())
        boot_cases = (boot_status or {}).get("cases") or []
        session_info = {
            "cases_file": session_plan["cases_file"],
            "save_key": session_plan["save_key"],
            "case_ids": case_ids,
            "case_begins": begins,
            "case_ends": ends,
            "all_case_ends": all_ends,
            "debug_mode": bool(args.debug_mode),
            "console": (boot_status or {}).get("console"),
            "batch": {k: v for k, v in ((boot_status or {}).get("batch") or {}).items() if k != "cases"},
            "case_timings": boot_cases,
            "second_instance": (boot_status or {}).get("second_instance"),
            "staged_cases": plan.get("staged_cases", []),
            "effects": [
                {"id": c["id"], "effect_name": c["effect_name"], "sha256": c["sha256"]}
                for c in session_plan["cases"]
            ],
        }
        primary_ok = all_ends
    else:
        primary_ok = lab_done
    success = primary_ok and done_marker and status in ("done", "done_after_cleanup") and not final_remaining
    if status == "done_exit_timeout" and not final_remaining:
        status = "done_after_cleanup"
        success = primary_ok and done_marker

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
        "steam": plan["steam"],
        "steam_after": steam_state(lab),
        "dlc_setup": {
            "enabled": bool(plan.get("dlc_setup_enabled")),
            "mode": "guest" if plan.get("dlc_setup_enabled") else None,
            "script": str(lab / "dlc_setup.ps1"),
        },
        "session": session_info,
        "capture": (boot_status or {}).get("capture") if plan.get("capture") else None,
        "save": None if save_info is None else {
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
        "extra_mods": [
            {"source": m["source"], "install": m["install"], "descriptor": m["descriptor_name"], "sandbox_path": m["sandbox_path"]}
            for m in plan.get("extra_mods", [])
        ],
        "settings": plan["settings_info"],
        "previous_out": previous_out,
        "host_timings": {
            "launch_to_done_marker_seconds": round(done_seen_at, 2) if done_seen_at is not None else None,
            "launch_to_sandbox_exit_seconds": round(sandbox_exited_at, 2) if sandbox_exited_at is not None else None,
            "overall_timeout_seconds": args.timeout,
            "game_timeout_seconds": args.game_timeout,
            "capture_window_sized_seconds": round(capture_window_sized_at, 2) if capture_window_sized_at is not None else None,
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
    if session_info is not None:
        session_fixtures = write_session_fixtures(args, plan, out, game_log_path, game_log_text)
        run_info["fixtures"] = session_fixtures
        (out / "run_info.json").write_text(json.dumps(run_info, indent=2), encoding="utf-8")
        brief_fixtures = {"ok": bool(session_fixtures and session_fixtures.get("ok")) if session_fixtures else None}
        if session_fixtures:
            brief_fixtures["slices"] = {k: v for k, v in (session_fixtures.get("slices") or {}).items() if k in ("ok", "cases", "errors")}
            brief_fixtures["parse"] = (session_fixtures.get("parse") or {}).get("result")
    else:
        session_fixtures = None
        brief_fixtures = None
    (out / "run_info.json").write_text(json.dumps(run_info, indent=2), encoding="utf-8")
    brief = {
        "status": status,
        "success": bool(success),
        "lab_done": lab_done,
        "session": None if not session_info else (
            {
                "scenario": True,
                "days": session_info["scenario_days"],
                "save_a": session_info["save_a"],
                "save_b": session_info["save_b"],
                "boot": session_info["boot"],
                "save_files": session_info["save_files"],
            }
            if session_info.get("scenario") else {
                "cases": len(session_info["case_ids"]),
                "all_case_ends": session_info["all_case_ends"],
                "case_timings": session_info["case_timings"],
                "second_instance": session_info["second_instance"],
                "console": session_info["console"],
            }
        ),
        "capture": run_info["capture"],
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
        "fixtures": brief_fixtures,
        "outputs": str(out),
        "run_info": str(out / "run_info.json"),
    }
    print("Run summary:")
    print(json.dumps(brief, indent=2))
    return 0 if success else 1


if __name__ == "__main__":
    sys.exit(main())
