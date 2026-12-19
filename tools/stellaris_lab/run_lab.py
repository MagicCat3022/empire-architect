#!/usr/bin/env python3
"""Run the EaC Stellaris log lab in an isolated user folder.

The lab never writes to the user's Stellaris folder or the game folder.
It refuses to start when any stellaris.exe process is already running.
"""

import argparse
import ctypes
from ctypes import wintypes
import json
import os
from pathlib import Path
import re
import shutil
import subprocess
import sys
import time
import zipfile

REPO = Path(__file__).resolve().parents[2]
HERE = Path(__file__).resolve().parent
DEFAULT_USER_DIR = Path(r"C:\Users\Magic\Documents\Paradox Interactive\Stellaris")
DEFAULT_GAME_DIR = Path(r"C:\Program Files (x86)\Steam\steamapps\common\Stellaris")
DEFAULT_LAB_USERDIR = Path(r"C:\Users\Magic\AppData\Local\eac-stellaris-lab\userdir")
LAB_MOD_SRC = HERE / "mod"
LAB_MOD_ID = "eac_stellaris_lab"
OUT_DIR = HERE / "out"
# Files the game writes in whichever user folder it uses; a change in the real folder means --userdir was ignored.
USER_WATCH = ["settings.txt", "dlc_load.json", "continue_game.json", "logs/game.log", "logs/error.log", "logs/system.log"]

REFERENCE_ETHICS = ["ethic_fanatic_spiritualist", "ethic_authoritarian", "ethic_socialism"]
REFERENCE_CIVICS = [
    "civic_superstitious_beliefs",
    "civic_divine_council",
    "civic_harmonious_hierarchy",
    "civic_machine_cult_machine",
]


def parse_args():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--dry-run", action="store_true", help="print every step and the command line, do not change files or launch")
    ap.add_argument("--lab-userdir", type=Path, default=DEFAULT_LAB_USERDIR, help="isolated Stellaris user folder for the lab")
    ap.add_argument("--user-dir", type=Path, default=DEFAULT_USER_DIR, help="the real Stellaris user folder (read only)")
    ap.add_argument("--game-dir", type=Path, default=DEFAULT_GAME_DIR, help="Stellaris install folder")
    ap.add_argument("--save", type=Path, default=None, help="save to copy (default: newest single-player save with a MACHINE player portrait)")
    ap.add_argument("--isolation-timeout", type=int, default=60, help="seconds to wait for the lab logs folder to prove --userdir works")
    ap.add_argument("--timeout", type=int, default=420, help="seconds to wait for LAB_DONE in the lab game.log")
    return ap.parse_args()


def running_stellaris_pids():
    """Return PIDs of running stellaris.exe processes without using taskkill."""
    TH32CS_SNAPPROCESS = 0x00000002
    INVALID_HANDLE_VALUE = ctypes.c_void_p(-1).value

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

    kernel32 = ctypes.windll.kernel32
    kernel32.CreateToolhelp32Snapshot.restype = wintypes.HANDLE
    kernel32.CreateToolhelp32Snapshot.argtypes = [wintypes.DWORD, wintypes.DWORD]
    kernel32.Process32FirstW.argtypes = [wintypes.HANDLE, ctypes.POINTER(PROCESSENTRY32W)]
    kernel32.Process32NextW.argtypes = [wintypes.HANDLE, ctypes.POINTER(PROCESSENTRY32W)]
    kernel32.CloseHandle.argtypes = [wintypes.HANDLE]

    snap = kernel32.CreateToolhelp32Snapshot(TH32CS_SNAPPROCESS, 0)
    if snap == INVALID_HANDLE_VALUE:
        raise OSError("CreateToolhelp32Snapshot failed")
    pids = []
    try:
        entry = PROCESSENTRY32W()
        entry.dwSize = ctypes.sizeof(PROCESSENTRY32W)
        ok = kernel32.Process32FirstW(snap, ctypes.byref(entry))
        while ok:
            if entry.szExeFile.lower() == "stellaris.exe":
                pids.append(int(entry.th32ProcessID))
            ok = kernel32.Process32NextW(snap, ctypes.byref(entry))
    finally:
        kernel32.CloseHandle(snap)
    return sorted(pids)


def load_planner_data(path):
    text = path.read_text(encoding="utf-8")
    prefix = "globalThis.DATA="
    if not text.startswith(prefix):
        raise ValueError(f"unexpected planner data format in {path}")
    body = text[len(prefix):].strip()
    if body.endswith(";"):
        body = body[:-1]
    return json.loads(body)


def inspect_save(path):
    """Read name, date, portrait and whether a MACHINE species uses that portrait."""
    with zipfile.ZipFile(path) as z:
        names = z.namelist()
        if "meta" not in names or "gamestate" not in names:
            raise ValueError(f"{path} is not a Stellaris rename save (files: {names})")
        meta = z.read("meta").decode("utf-8", "replace")
        gamestate = z.read("gamestate").decode("utf-8", "replace")
    def field(pattern):
        m = re.search(pattern, meta, re.M)
        return m.group(1) if m else ""
    name = field(r'^name="([^"]*)"')
    date = field(r'^date="([^"]*)"')
    portrait = field(r'player_portrait="([^"]*)"')
    machine = False
    if portrait:
        start = gamestate.find("species_db=")
        sub = gamestate[start:start + 4_000_000] if start >= 0 else gamestate[:4_000_000]
        parts = re.split(r"\n\s+(?=\d+=\s*\n\s*\{)", sub)
        for part in parts:
            if f'portrait="{portrait}"' not in part:
                continue
            if re.search(r'class="MACHINE"', part):
                machine = True
                break
    return {"path": Path(path), "name": name, "date": date, "portrait": portrait, "machine": machine}


def find_save(user_dir, explicit, include_multiplayer=False):
    save_root = user_dir / "save games"
    if explicit is not None:
        candidates = [explicit, save_root / explicit]
        for candidate in candidates:
            if candidate.is_file():
                info = inspect_save(candidate)
                if not info["machine"]:
                    print(f"WARNING: {candidate} does not show a MACHINE species with the player portrait; continuing because --save was explicit")
                return info
        raise SystemExit(f"save not found: {explicit}")
    found = []
    if save_root.is_dir():
        for folder in sorted(save_root.iterdir()):
            if not folder.is_dir():
                continue
            if not include_multiplayer and folder.name.lower().startswith("mp"):
                continue
            saves = sorted(folder.glob("*.sav"), key=lambda p: p.stat().st_mtime, reverse=True)
            if not saves:
                continue
            try:
                info = inspect_save(saves[0])
            except Exception as exc:  # a corrupt or non-save file must not stop the scan
                print(f"skipping {saves[0]}: {exc}")
                continue
            if info["machine"]:
                found.append((saves[0].stat().st_mtime, info))
    if not found:
        scope = "save" if include_multiplayer else "single-player save"
        raise SystemExit(
            f"No {scope} with a MACHINE player species was found under "
            f"{save_root}. Make a new game with the machine reference build, save it, "
            "then run again. See tools/stellaris_lab/README.md."
        )
    found.sort(key=lambda item: item[0], reverse=True)
    return found[0][1]


def render_trigger(rows, indent="\t\t\t"):
    """Render the simple planner trigger AST into Stellaris script, or None if unsupported."""
    if not isinstance(rows, list):
        return None
    out = []
    for row in rows:
        if not (isinstance(row, list) and len(row) >= 3 and row[1] == "="):
            return None
        key, value = row[0], row[2]
        if key in ("AND", "OR", "NOT"):
            children = value if isinstance(value, list) and value and isinstance(value[0], list) and value[0] and isinstance(value[0][0], list) else [value]
            if key == "AND":
                rendered = []
                for child in children:
                    lines = render_trigger(child if isinstance(child, list) and child and isinstance(child[0], list) else [child], indent)
                    if lines is None:
                        return None
                    rendered.extend(lines)
                out.extend(rendered)
            else:
                lines = []
                for child in children:
                    got = render_trigger(child if isinstance(child, list) and child and isinstance(child[0], list) else [child], indent + "\t")
                    if got is None:
                        return None
                    lines.extend(got)
                out.append(f"{indent}{key} = {{")
                out.extend(lines)
                out.append(f"{indent}}}")
        else:
            if not re.fullmatch(r"[a-zA-Z_][a-zA-Z0-9_]*", str(key)):
                return None
            if value not in ("yes", "no"):
                return None
            out.append(f"{indent}{key} = {value}")
    return out


def collect_ascension_perks(data, game_dir):
    perks = set()
    for gate in (data.get("ascensionGates") or {}).values():
        for perk in gate.get("perks") or []:
            if perk.get("id"):
                perks.add(perk["id"])
    folder = game_dir / "common" / "ascension_perks"
    if folder.is_dir():
        for file in sorted(folder.glob("*.txt")):
            text = file.read_text(encoding="utf-8", errors="replace")
            for match in re.finditer(r"^\s*(ap_[a-zA-Z0-9_]+)\s*=\s*\{", text, re.M):
                perks.add(match.group(1))
    return sorted(perks)


def collect_dlc_names(game_dir):
    """Read every exact DLC display name from the game's dlc/*/*.dlc files."""
    names = set()
    folder = game_dir / "dlc"
    if folder.is_dir():
        for file in sorted(folder.glob("*/*.dlc")):
            text = file.read_text(encoding="utf-8", errors="replace")
            match = re.search(r'^\s*name\s*=\s*"([^"]+)"', text, re.M)
            if match:
                names.add(match.group(1))
    return sorted(names)


def planner_job_ids(data):
    entries = data.get("entries") or {}
    return sorted(eid for eid, entry in entries.items() if entry.get("kind") == "job" and re.fullmatch(r"[a-zA-Z_][a-zA-Z0-9_]*", eid))


def generated_script(data, game_dir):
    entries = data.get("entries") or {}
    job_ids = planner_job_ids(data)
    flags = list((data.get("ascensionGates") or {}).keys())
    perks = collect_ascension_perks(data, game_dir)
    dlc_names = collect_dlc_names(game_dir)

    lines = [
        "# Generated by tools/stellaris_lab/run_lab.py. Do not edit by hand.",
        "",
        "eac_lab_log_swap_probes = {",
    ]
    variant_count = 0
    for eid, entry in entries.items():
        if entry.get("kind") != "variant" or entry.get("base") not in ("bureaucrat", "politician"):
            continue
        trigger = next((row[2] for row in entry.get("script") or [] if row and row[0] == "trigger"), None)
        rendered = render_trigger(trigger) if trigger is not None else None
        if rendered is None:
            continue
        lines.append("\tif = {")
        lines.append("\t\tlimit = {")
        lines.extend(rendered)
        lines.append("\t\t}")
        lines.append(f'\t\tlog = "LAB_SWAP|\\\\[This.GetName]|{entry["base"]}|{eid}"')
        lines.append("\t}")
        variant_count += 1
    lines.append("}")
    lines.append("")

    lines.append("eac_lab_log_dlc_checks = {")
    for name in dlc_names:
        quoted = name.replace("\\", "\\\\").replace('"', '\\"')
        lines.append(f'\tif = {{ limit = {{ host_has_dlc = "{quoted}" }} log = "LAB_DLC|{name}|yes" }}')
        lines.append(f'\tif = {{ limit = {{ NOT = {{ host_has_dlc = "{quoted}" }} }} log = "LAB_DLC|{name}|no" }}')
    lines.append(f'\tlog = "LAB_DLC_QUERIED|{len(dlc_names)}"')
    lines.append("}")
    lines.append("")

    lines.append("eac_lab_log_ascension_checks = {")
    for flag in flags:
        lines.append(f'\tif = {{ limit = {{ has_country_flag = {flag} }} log = "LAB_ASCENSION_FLAG|{flag}|yes" }}')
        lines.append(f'\tif = {{ limit = {{ NOT = {{ has_country_flag = {flag} }} }} log = "LAB_ASCENSION_FLAG|{flag}|no" }}')
    for perk in perks:
        lines.append(f'\tif = {{ limit = {{ has_ascension_perk = {perk} }} log = "LAB_ASCENSION_PERK|{perk}" }}')
    lines.append(f'\tlog = "LAB_ASCENSION_PERKS_QUERIED|{len(perks)}"')
    lines.append("}")
    lines.append("")

    lines.append("eac_lab_log_planet_jobs = {")
    for jid in job_ids:
        lines.extend([
            "\tif = {",
            f"\t\tlimit = {{ num_assigned_jobs = {{ job = {jid} value > 0 }} }}",
            f'\t\tlog = "LAB_JOB_PRESENT|\\\\[This.GetName]|{jid}"',
            "\t}",
        ])
    lines.append("}")
    lines.append("")
    lines.append("eac_lab_log_country_jobs = {")
    for jid in job_ids:
        lines.extend([
            "\tif = {",
            f"\t\tlimit = {{ num_assigned_jobs = {{ job = {jid} value > 0 }} }}",
            "\t\texport_trigger_value_to_variable = {",
            "\t\t\ttrigger = num_assigned_jobs",
            f"\t\t\tparameters = {{ job = {jid} }}",
            "\t\t\tvariable = lab_country_job_count",
            "\t\t}",
            f'\t\tlog = "LAB_COUNTRY_JOB|{jid}|\\\\[This.lab_country_job_count]"',
            "\t}",
        ])
    lines.append("}")
    lines.append("")
    return "\n".join(lines), {"jobs": len(job_ids), "flags": len(flags), "perks": len(perks), "swap_variants": variant_count, "dlc": len(dlc_names)}


def make_settings(source_text, width=960, height=540):
    text = source_text
    for key, value in (("fullScreen", "no"), ("borderless", "no"), ("display_index", "1")):
        pattern = rf"(?m)^(\s*){key}=.*$"
        if re.search(pattern, text):
            text = re.sub(pattern, lambda m, k=key, v=value: f"{m.group(1)}{k}={v}", text, count=1)
        else:
            # fall back to a top-level key; the generated fallback file has it inside graphics
            text += f"\n{key}={value}\n"
    text = re.sub(r"(?m)^(\s*x=)\d+", rf"\g<1>{width}", text, count=1)
    text = re.sub(r"(?m)^(\s*y=)\d+", rf"\g<1>{height}", text, count=1)
    return text


def check_lab_dir(lab, user_dir, game_dir):
    """Refuse any lab user folder that overlaps the real user folder or game folder."""
    lab_r = lab.resolve()
    for label, root in (("user dir", user_dir.resolve()), ("game dir", game_dir.resolve())):
        if lab_r == root or root in lab_r.parents or lab_r in root.parents:
            raise SystemExit(f"Refusing lab user folder {lab}: it overlaps the {label} {root}")


class WindowMover:
    """Move and minimize only the game window owned by the launched PID."""

    def __init__(self, pid):
        self.pid = pid
        self.moved = set()
        self.user32 = ctypes.windll.user32
        self.SWP_NOACTIVATE = 0x0010
        self.SWP_NOZORDER = 0x0004
        self.SW_SHOWMINNOACTIVE = 7

    def tick(self):
        WNDENUMPROC = ctypes.WINFUNCTYPE(wintypes.BOOL, wintypes.HWND, wintypes.LPARAM)
        user32 = self.user32

        def callback(hwnd, _lparam):
            pid = wintypes.DWORD()
            user32.GetWindowThreadProcessId(hwnd, ctypes.byref(pid))
            if pid.value != self.pid:
                return True
            if hwnd in self.moved:
                return True
            if user32.GetWindow(hwnd, 4):  # GW_OWNER: skip owned helper windows
                return True
            title = ctypes.create_unicode_buffer(256)
            user32.GetWindowTextW(hwnd, title, 256)
            if not title.value and not user32.IsWindowVisible(hwnd):
                return True
            user32.SetWindowPos(hwnd, 0, 1960, 40, 960, 540, self.SWP_NOACTIVATE | self.SWP_NOZORDER)
            user32.ShowWindow(hwnd, self.SW_SHOWMINNOACTIVE)
            self.moved.add(hwnd)
            return True

        user32.EnumWindows(WNDENUMPROC(callback), 0)


def prepare_lab(args, save_info, planner_data, game_dir):
    lab = args.lab_userdir
    mod_dir = lab / "mod"
    lab_mod = mod_dir / LAB_MOD_ID
    user_dir = args.user_dir

    print(f"1. lab user folder: {lab}")
    if mod_dir.exists():
        shutil.rmtree(mod_dir)
    mod_dir.mkdir(parents=True, exist_ok=True)
    (lab / "logs").mkdir(parents=True, exist_ok=True)
    (lab / "save games").mkdir(parents=True, exist_ok=True)

    user_mod_dir = user_dir / "mod"
    dlc_path = user_dir / "dlc_load.json"
    user_dlc = json.loads(dlc_path.read_text(encoding="utf-8"))
    enabled = list(user_dlc.get("enabled_mods") or [])
    print(f"2. copy user mod descriptors and enabled list: {enabled}")
    for mod_ref in enabled:
        rel = mod_ref.replace("\\", "/")
        if not rel.startswith("mod/"):
            raise SystemExit(f"unexpected enabled mod path in dlc_load.json: {mod_ref}")
        src = user_dir / rel
        if not src.is_file():
            src = user_mod_dir / Path(rel).name
        if not src.is_file():
            raise SystemExit(f"enabled mod descriptor not found: {src}")
        shutil.copy2(src, mod_dir / Path(rel).name)

    shutil.copytree(LAB_MOD_SRC, lab_mod, dirs_exist_ok=True)
    effects_dir = lab_mod / "common" / "scripted_effects"
    effects_dir.mkdir(parents=True, exist_ok=True)
    script, counts = generated_script(planner_data, game_dir)
    (effects_dir / "eac_lab_generated.txt").write_text(script, encoding="utf-8")
    print(f"   generated lab script: {counts}")

    descriptor = (
        'version="0.1"\ntags={\n\t"Utilities"\n}\nname="EaC Stellaris Lab"\n'
        f'supported_version="v4.6.2"\npath="{lab_mod.as_posix()}"\n'
    )
    (mod_dir / f"{LAB_MOD_ID}.mod").write_text(descriptor, encoding="utf-8")
    enabled_out = enabled + [f"mod/{LAB_MOD_ID}.mod"]
    dlc_out = {"enabled_mods": enabled_out, "disabled_dlcs": list(user_dlc.get("disabled_dlcs") or [])}
    (lab / "dlc_load.json").write_text(json.dumps(dlc_out, indent=2), encoding="utf-8")

    settings_src = user_dir / "settings.txt"
    settings_text = make_settings(settings_src.read_text(encoding="utf-8")) if settings_src.is_file() else (
        'language="l_english"\nforce_pow2_textures=no\nfullScreen=no\nborderless=no\ndisplay_index=1\n'
        'graphics={\n\tsize={\n\t\tx=960\n\t\ty=540\n\t}\n}\n'
    )
    (lab / "settings.txt").write_text(settings_text, encoding="utf-8")
    print("3. wrote lab settings.txt (windowed 960x540, borderless=no, display_index=1)")

    dest_dir = lab / "save games" / "lab_ref"
    if dest_dir.exists():
        shutil.rmtree(dest_dir)
    dest_dir.mkdir(parents=True)
    dest_name = save_info["path"].name
    shutil.copy2(save_info["path"], dest_dir / dest_name)
    stem = Path(dest_name).stem
    continue_game = {
        "title": f"save games/lab_ref/{stem}",
        "desc": f"Lab reference: {save_info['name']}",
        "date": save_info["date"],
    }
    (lab / "continue_game.json").write_text(json.dumps(continue_game, indent=1), encoding="utf-8")
    print(f"4. copied save {save_info['path']} -> {dest_dir / dest_name}; wrote continue_game.json")

    game_log = lab / "logs" / "game.log"
    for stale in (game_log, lab / "logs" / "error.log"):
        if stale.exists():
            stale.unlink()
    return lab, game_log


def main():
    args = parse_args()
    exe = args.game_dir / "stellaris.exe"
    if not exe.is_file():
        raise SystemExit(f"stellaris.exe not found: {exe}")
    check_lab_dir(args.lab_userdir, args.user_dir, args.game_dir)
    running = running_stellaris_pids()
    print("Safety check: running stellaris.exe PIDs:", running or "none")
    save_info = find_save(args.user_dir, args.save)
    print(f"Selected save: {save_info['path']} (name={save_info['name']!r}, date={save_info['date']!r}, portrait={save_info['portrait']!r}, machine={save_info['machine']})")
    planner_data = load_planner_data(REPO / "planner" / "data.js")
    cmd = [str(exe), f"--userdir={args.lab_userdir}", "-continuelastsave"]
    if args.dry_run:
        print("DRY RUN: no files written, no game launched")
        print(f"1. lab user folder: {args.lab_userdir}")
        print("2. clear and copy user's enabled mod descriptors from dlc_load.json; copy tools/stellaris_lab/mod; generate eac_lab_generated.txt")
        print("3. write lab settings.txt (windowed 960x540, borderless=no, display_index=1)")
        print(f"4. copy {save_info['path']} -> {args.lab_userdir / 'save games' / 'lab_ref' / save_info['path'].name}; write continue_game.json")
        print("5. remove stale lab logs/game.log and logs/error.log")
        print("Command line:", subprocess.list2cmdline(cmd))
        print("Launch: cwd=" + str(args.game_dir) + ", STARTUPINFO wShowWindow=SW_SHOWMINNOACTIVE (7)")
        print("Window: SetWindowPos(own PID only, x=1960, y=40, 960x540, SWP_NOACTIVATE|SWP_NOZORDER); ShowWindow(SW_SHOWMINNOACTIVE); no SetForegroundWindow")
        print(f"Guard: back up the user's settings.txt, dlc_load.json, continue_game.json to {args.lab_userdir.parent / 'backups'}; "
              f"kill own PID if any of {', '.join(USER_WATCH)} changes in the user's folder before a fresh lab log appears, "
              f"or if no fresh lab log appears within {args.isolation_timeout}s")
        print(f"Wait: poll {args.lab_userdir / 'logs' / 'game.log'} for LAB_DONE up to {args.timeout}s; terminate only own PID")
        print(f"Output: copy log to {OUT_DIR / 'game.log'}")
        if running:
            print("A real run would refuse because stellaris.exe is already running: PIDs", running)
        return 0
    if running:
        raise SystemExit(
            "Refusing to launch: another stellaris.exe is already running (PIDs: "
            + ", ".join(str(pid) for pid in running)
            + "). Close it yourself before running the lab."
        )
    lab, game_log = prepare_lab(args, save_info, planner_data, args.game_dir)
    # Copies of the user's config, in case the game ignores --userdir and writes to the real folder.
    backup = lab.parent / "backups" / time.strftime("%Y%m%d-%H%M%S")
    backup.mkdir(parents=True, exist_ok=True)
    for name in ("settings.txt", "dlc_load.json", "continue_game.json"):
        if (args.user_dir / name).is_file():
            shutil.copy2(args.user_dir / name, backup / name)
    print(f"Backed up the user's settings.txt, dlc_load.json and continue_game.json to {backup}")
    mtime = lambda p: p.stat().st_mtime if p.is_file() else None
    user_before = {rel: mtime(args.user_dir / rel) for rel in USER_WATCH}
    cmd = [str(exe), f"--userdir={lab}", "-continuelastsave"]
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    print("Command line:", subprocess.list2cmdline(cmd))
    si = subprocess.STARTUPINFO()
    si.dwFlags |= subprocess.STARTF_USESHOWWINDOW
    si.wShowWindow = 7  # SW_SHOWMINNOACTIVE
    proc = subprocess.Popen(cmd, cwd=str(args.game_dir), startupinfo=si)
    print(f"Launched stellaris.exe PID {proc.pid}")
    mover = WindowMover(proc.pid)
    status = "timeout"
    started = time.time()
    isolated = False
    try:
        while True:
            mover.tick()
            if not isolated:
                changed = [rel for rel in USER_WATCH if mtime(args.user_dir / rel) != user_before[rel]]
                if changed:
                    status = "userdir ignored: the game wrote " + ", ".join(changed) + " in the user's folder"
                    break
                isolated = any(f.is_file() and f.stat().st_mtime >= started for f in (lab / "logs").iterdir())
                if not isolated and time.time() - started > args.isolation_timeout:
                    status = "isolation unconfirmed: no fresh file in the lab logs folder"
                    break
            if game_log.is_file():
                try:
                    if "LAB_DONE" in game_log.read_text(encoding="utf-8", errors="replace"):
                        status = "done"
                        break
                except OSError:
                    pass
            if proc.poll() is not None:
                status = "exited"
                break
            if time.time() - started > args.timeout:
                status = "timeout"
                break
            time.sleep(1.0)
    finally:
        mover.tick()
        if proc.poll() is None:
            print(f"Terminating own PID {proc.pid}")
            proc.terminate()
            try:
                proc.wait(timeout=10)
            except subprocess.TimeoutExpired:
                print(f"Own PID {proc.pid} did not exit after terminate; killing own PID")
                proc.kill()
                proc.wait(timeout=5)
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    lab_game_log = lab / "logs" / "game.log"
    if lab_game_log.is_file():
        shutil.copy2(lab_game_log, OUT_DIR / "game.log")
    lab_error_log = lab / "logs" / "error.log"
    if lab_error_log.is_file():
        shutil.copy2(lab_error_log, OUT_DIR / "error.log")
    info = {
        "status": status,
        "lab_done": status == "done",
        "pid": proc.pid,
        "command": cmd,
        "save": str(save_info["path"]),
        "lab_userdir": str(lab),
        "seconds": round(time.time() - started, 2),
    }
    (OUT_DIR / "run_info.json").write_text(json.dumps(info, indent=2), encoding="utf-8")
    print("Run result:", json.dumps(info))
    return 0 if status == "done" else 1


if __name__ == "__main__":
    sys.exit(main())
