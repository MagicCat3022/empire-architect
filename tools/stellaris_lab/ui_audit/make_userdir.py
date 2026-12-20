#!/usr/bin/env python3
"""Build a --user-dir snapshot whose mod list runs this repo's EaC content at HEAD.

The snapshot copies the user's settings.txt, dlc_load.json and enabled mod descriptors. The
enabled EaC entry (the local eac_magiccat copy or the workshop item) is replaced by a descriptor
that points at a `git archive` export of the repo's mod folders at HEAD. The other enabled mods
keep their slot in the load order. The real user folder is only read.
"""

import argparse
import io
import json
from pathlib import Path
import re
import shutil
import subprocess
import sys
import tarfile

HERE = Path(__file__).resolve().parent
REPO = HERE.parents[2]
LAB_BASE = Path(r"C:\Users\Magic\AppData\Local\eac-stellaris-lab")
DEFAULT_USER_DIR = Path(r"C:\Users\Magic\Documents\Paradox Interactive\Stellaris")
MOD_ENTRIES = ("common", "events", "gfx", "interface", "localisation", "map", "prescripted_countries", "sound", "music", "flags", "fonts", "thumbnail.png")
EAC_NAME = "Ethics and Civics Classic"
DESCRIPTOR_NAME = "eac_repo.mod"


def parse_args():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--user-dir", type=Path, default=DEFAULT_USER_DIR, help="real Stellaris user folder (read only)")
    ap.add_argument("--out", type=Path, default=LAB_BASE / "ui-audit-userdir", help="snapshot folder to (re)create")
    ap.add_argument("--export-root", type=Path, default=LAB_BASE / "ui-audit-mod", help="folder that holds the mod exports, one per commit")
    ap.add_argument("--rev", default="HEAD", help="git revision to export (default HEAD)")
    return ap.parse_args()


def git(*args):
    return subprocess.run(["git", "-C", str(REPO), *args], check=True, capture_output=True).stdout


def export_mod(rev, export_root):
    sha = git("rev-parse", rev).decode().strip()
    tracked = set(git("ls-tree", "--name-only", sha).decode().split())
    entries = [name for name in MOD_ENTRIES if name in tracked]
    target = export_root / f"eac_{sha[:12]}"
    if (target / ".complete").is_file():
        return sha, target, entries
    if target.exists():
        shutil.rmtree(target)
    target.mkdir(parents=True)
    with tarfile.open(fileobj=io.BytesIO(git("archive", "--format=tar", sha, *entries))) as tar:
        tar.extractall(target, filter="data")
    (target / ".complete").write_text(sha + "\n", encoding="utf-8")
    return sha, target, entries


def is_eac(text):
    name = re.search(r'(?m)^\s*name\s*=\s*"([^"]*)"', text)
    return bool(name and name.group(1).strip() == EAC_NAME)


def main():
    args = parse_args()
    user_dir = args.user_dir
    dlc = json.loads((user_dir / "dlc_load.json").read_text(encoding="utf-8"))
    sha, export, entries = export_mod(args.rev, args.export_root)

    if args.out.exists():
        shutil.rmtree(args.out)
    (args.out / "mod").mkdir(parents=True)
    shutil.copy2(user_dir / "settings.txt", args.out / "settings.txt")

    enabled = []
    replaced = []
    for ref in dlc.get("enabled_mods") or []:
        name = Path(ref.replace("\\", "/")).name
        text = (user_dir / "mod" / name).read_text(encoding="utf-8-sig")
        if is_eac(text):
            replaced.append(ref)
            if f"mod/{DESCRIPTOR_NAME}" not in enabled:
                enabled.append(f"mod/{DESCRIPTOR_NAME}")
            continue
        (args.out / "mod" / name).write_text(text, encoding="utf-8")
        enabled.append(ref)
    if not replaced:
        raise SystemExit(f"no enabled mod named {EAC_NAME!r} in {user_dir / 'dlc_load.json'}")

    descriptor = (
        f'version="repo {sha[:12]}"\n'
        f'name="{EAC_NAME}"\n'
        'tags={\n\t"Overhaul"\n}\n'
        'picture="thumbnail.png"\n'
        'supported_version="v4.6.*"\n'
        f'path="{export.as_posix()}"\n'
    )
    (args.out / "mod" / DESCRIPTOR_NAME).write_text(descriptor, encoding="utf-8")
    dlc_out = {"enabled_mods": enabled, "disabled_dlcs": list(dlc.get("disabled_dlcs") or [])}
    (args.out / "dlc_load.json").write_text(json.dumps(dlc_out, indent=2), encoding="utf-8")
    summary = {
        "commit": sha,
        "export": str(export),
        "export_entries": entries,
        "user_dir": str(args.out),
        "replaced": replaced,
        "enabled_mods": enabled,
    }
    (args.out / "snapshot.json").write_text(json.dumps(summary, indent=2), encoding="utf-8")
    print(json.dumps(summary, indent=2))
    return 0


if __name__ == "__main__":
    sys.exit(main())
