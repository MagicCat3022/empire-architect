#!/usr/bin/env python3
"""Build a --user-dir snapshot that runs the active mod playset.

The snapshot copies the user's settings.txt, dlc_load.json and enabled mod descriptors. The
mods and their load order come from dlc_load.json. --mod-path NAME=FOLDER points one playset
mod at another folder, such as a checkout at HEAD, by rewriting its descriptor path. The real
user folder is only read.

--overlay adds a capture-only mod that loads last and shows the entries the empire designer
never shows (capture.overlay_plan): copies of the files that define those civics, each civic
with `playable = { always = yes }` and its overlay potential, and a copy of the designer GUI
with a button for each absolute ethic under the ethics wheel.
"""

import argparse
import codecs
import json
from pathlib import Path
import re
import shutil
import sys

HERE = Path(__file__).resolve().parent
REPO = HERE.parents[2]
sys.path.insert(0, str(REPO / "tools" / "wiki_generator"))

from eac_wiki.playset import PlaysetError, read_playset  # noqa: E402

LAB_BASE = Path(r"C:\Users\Magic\AppData\Local\eac-stellaris-lab")
DEFAULT_USER_DIR = Path(r"C:\Users\Magic\Documents\Paradox Interactive\Stellaris")
VANILLA = Path(r"C:\Program Files (x86)\Steam\steamapps\common\Stellaris")
OVERLAY_NAME = "EaC UI audit capture overlay"
OVERLAY_FOLDER = "eac_capture_overlay"


def parse_args():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--user-dir", type=Path, default=DEFAULT_USER_DIR, help="real Stellaris user folder (read only)")
    ap.add_argument("--dlc-load", type=Path, help="playset file to read instead of <user-dir>/dlc_load.json")
    ap.add_argument("--mod-path", action="append", default=[], metavar="MOD=FOLDER",
                    help="load the playset mod with this name or Workshop id from FOLDER, in its load-order place; repeatable")
    ap.add_argument("--out", type=Path, help="snapshot folder to (re)create (default ui-audit-userdir, "
                                             "ui-audit-userdir-overlay with --overlay)")
    ap.add_argument("--overlay", action="store_true", help="add the capture overlay mod, loading last")
    ap.add_argument("--dry-run", action="store_true", help="print the snapshot plan without writing files")
    args = ap.parse_args()
    if args.out is None:
        args.out = LAB_BASE / ("ui-audit-userdir-overlay" if args.overlay else "ui-audit-userdir")
    return args


_TOKEN = re.compile(r'(\s+|#[^\n]*)|("(?:[^"\\]|\\.)*")|([{}])|([<>!?=]=|[<>=])|([^\s{}#=<>!?"]+|.)', re.S)


def script_items(text, start=0, end=None):
    """The `key op value` items at the top level of text[start:end] in Paradox script:
    [(key, item start, item end, value start, value end)]; a block value spans its braces."""
    end = len(text) if end is None else end
    tokens = []
    pos = start
    while pos < end:
        match = _TOKEN.match(text, pos)
        pos = match.end()
        if not match.group(1):
            kind = "str" if match.group(2) else "brace" if match.group(3) else "op" if match.group(4) else "word"
            tokens.append((kind, match.start(), match.end()))

    def close(i):
        depth = 0
        for j in range(i, len(tokens)):
            kind, s, _ = tokens[j]
            if kind == "brace":
                depth += 1 if text[s] == "{" else -1
                if depth == 0:
                    return j
        raise ValueError(f"unbalanced braces after offset {tokens[i][1]}")

    items = []
    i = 0
    while i < len(tokens):
        kind, s, e = tokens[i]
        if kind in ("word", "str") and i + 2 < len(tokens) and tokens[i + 1][0] == "op":
            vkind, vs, ve = tokens[i + 2]
            if vkind == "brace" and text[vs] == "{":
                j = close(i + 2)
                items.append((text[s:e].strip('"'), s, tokens[j][2], vs, tokens[j][2]))
                i = j + 1
            else:
                items.append((text[s:e].strip('"'), s, ve, vs, ve))
                i += 3
        elif kind == "brace" and text[s] == "{":
            i = close(i) + 1
        else:
            i += 1
    return items


def script_text(items):
    """Paradox script text for parsed [key, op, value] items."""
    return " ".join(f"{k} {op} {{ {script_text(v)} }}" if isinstance(v, list) else f"{k} {op} {v}"
                    for k, op, v in items)


def effective_file(roots, rel):
    """The copy of rel the game loads: the one in the last root (vanilla first, then the mods in
    load order) that has it."""
    for root in reversed(roots):
        if (root / rel).is_file():
            return root / rel
    raise SystemExit(f"no mod and not the game has {rel}")


def read_script(path):
    raw = path.read_bytes()
    return raw.decode("utf-8-sig"), raw.startswith(codecs.BOM_UTF8)


def write_script(path, text, bom):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_bytes((codecs.BOM_UTF8 if bom else b"") + text.encode("utf-8"))


def overlay_civics(folder, roots, entries, plan):
    """Copy each file that defines an overlay civic, with `playable = { always = yes }` and the
    overlay potential in each such civic; returns {file: civics}."""
    by_file = {}
    for key, item in plan.items():
        if item and entries[key]["kind"] == "civic":
            rel, _, line = entries[key]["source"].rpartition(":")
            if not line.isdigit():
                rel, line = entries[key]["source"], ""
            prefix, _, rest = rel.partition(":")
            if rest and "/" not in prefix and "\\" not in prefix:
                rel = rest
            by_file.setdefault(rel, []).append((key, int(line) if line.isdigit() else None))
    written = {}
    for rel, civics in sorted(by_file.items()):
        text, bom = read_script(effective_file(roots, rel))
        blocks = {}
        for item in script_items(text):
            blocks.setdefault(item[0], []).append(item)
        edits = []
        for key, line in civics:
            found = blocks.get(key)
            if not found:
                raise SystemExit(f"{key} is not defined in {rel}")
            block = next((b for b in found if text.count("\n", 0, b[1]) + 1 == line), found[-1])
            potential = plan[key]["potential"]
            for field, s, e, _, _ in script_items(text, block[3] + 1, block[4] - 1):
                if field == "potential":
                    edits.append((s, e, f"potential = {{ {script_text(potential) or 'always = yes'} }}"))
                elif field == "playable":
                    edits.append((s, e, "playable = { always = yes }"))
        for s, e, new in sorted(edits, reverse=True):
            text = text[:s] + new + text[e:]
        write_script(folder / rel, text, bom)
        written[rel] = [key for key, _ in civics]
    return written


def wheel_buttons(text, block):
    """{name: (x, y, orientation)} for the buttons directly inside a GUI block, with @variables
    of the block and of the file resolved; buttons without a numeric position are left out."""
    number = r"-?\d+(?:\.\d+)?"
    variables = dict(re.findall(rf"(?m)^\s*(@\w+)\s*=\s*({number})", text))
    variables.update(re.findall(rf"(?m)^\s*(@\w+)\s*=\s*({number})", text[block[0]:block[1]]))
    found = {}
    for key, _, _, vs, ve in script_items(text, block[0] + 1, block[1] - 1):
        if key != "buttonType" or text[vs] != "{":
            continue
        inner = {k: text[a:b].strip('"') for k, _, _, a, b in script_items(text, vs + 1, ve - 1)}
        spans = {k: (a, b) for k, _, _, a, b in script_items(text, vs + 1, ve - 1)}
        if "name" not in inner or "position" not in spans:
            continue
        pos = {k: variables.get(text[a:b], text[a:b]) for k, _, _, a, b in script_items(text, spans["position"][0] + 1, spans["position"][1] - 1)}
        if all(re.fullmatch(number, pos.get(k, "")) for k in ("x", "y")):
            found[inner["name"]] = (float(pos["x"]), float(pos["y"]), inner.get("orientation"))
    return found


def find_wheel(text, wheel, start=0, end=None):
    """The GUI block holding the most of the wheel's ethic buttons: ((start, end), buttons)."""
    best = (None, {})
    for key, _, _, vs, ve in script_items(text, start, end):
        if text[vs] != "{":
            continue
        if key == "containerWindowType":
            found = {k: v for k, v in wheel_buttons(text, (vs, ve)).items() if k in wheel}
            if len(found) > len(best[1]):
                best = ((vs, ve), found)
        inner = find_wheel(text, wheel, vs + 1, ve - 1)
        if len(inner[1]) > len(best[1]):
            best = inner
    return best


def overlay_ethics_gui(folder, roots, icons, wheel):
    """Copy the designer GUI file whose container holds all the wheel's ethic buttons, with a
    button for each absolute ethic placed so that its centre lands on its screen position in
    icons; returns the file and the GUI positions."""
    rels = sorted({p.relative_to(root).as_posix() for root in roots if (root / "interface").is_dir()
                   for p in (root / "interface").rglob("*.gui")})
    best = (None, None, None, None, {})
    for rel in rels:
        text, bom = read_script(effective_file(roots, rel))
        if not any(f'"{name}"' in text for name in wheel):
            continue
        block, known = find_wheel(text, wheel)
        if len(known) > len(best[4]):
            best = (rel, text, bom, block, known)
    rel, text, bom, block, known = best
    if rel is None or len(known) < len(wheel):
        raise SystemExit("no GUI container holds every ethic button of the designer wheel")
    orientations = {o for _, _, o in known.values()}
    if len(orientations) != 1:
        raise SystemExit(f"the ethics wheel buttons in {rel} mix orientations {orientations}")
    orientation = orientations.pop()
    shifts = sorted((wheel[name][0] - x, wheel[name][1] - y) for name, (x, y, _) in known.items()
                    if name != "ethic_gestalt_consciousness")
    dx = sorted(s[0] for s in shifts)[len(shifts) // 2]
    dy = sorted(s[1] for s in shifts)[len(shifts) // 2]
    if max(abs(s[0] - dx) for s in shifts) > 6 or max(abs(s[1] - dy) for s in shifts) > 6:
        raise SystemExit(f"the ethics wheel buttons in {rel} do not share one offset to their screen positions")
    gfx = "\n".join(p.read_text(encoding="utf-8-sig", errors="replace")
                    for root in roots for p in (root / "interface").rglob("*.gfx"))
    added = {}
    lines = []
    for ethic, (sx, sy) in icons.items():
        axis = ethic.removeprefix("ethic_absolute_")
        sprite = f"GFX_ethics_absolute_{axis}"
        if f'"{sprite}"' not in gfx:
            sprite = f"GFX_ethics_fanatic_{axis}"
        added[ethic] = (round(sx - dx), round(sy - dy))
        lines.append(f'\t\t\tbuttonType = {{\n\t\t\t\tname = "{ethic}"\n\t\t\t\tspriteType = "{sprite}"\n'
                     f'\t\t\t\tposition = {{ x = {added[ethic][0]} y = {added[ethic][1]} }}\n'
                     + (f'\t\t\t\torientation = {orientation}\n' if orientation else '')
                     + '\t\t\t\tclicksound = "interface"\n\t\t\t}\n')
    insert = block[1] - 1
    text = text[:insert] + "\n\t\t\t### UI audit capture overlay: absolute ethics ###\n" + "".join(lines) + "\t\t" + text[insert:]
    write_script(folder / rel, text, bom)
    return {"file": rel, "buttons": added}


def build_overlay(folder, roots):
    sys.path.insert(0, str(HERE))
    import capture

    entries, origins = capture.load_entries(REPO)
    plan = capture.overlay_plan(entries, origins)
    if folder.exists():
        shutil.rmtree(folder)
    folder.mkdir(parents=True)
    civics = overlay_civics(folder, roots, entries, plan)
    ethics = overlay_ethics_gui(folder, roots, capture.ABSOLUTE_ETHIC_ICONS, capture.ETHIC_ICONS)
    return {
        "folder": str(folder),
        "civic_files": civics,
        "ethic_buttons": ethics,
        "cannot_show": sorted(key for key, item in plan.items() if item is None),
    }


def mod_root(text):
    path = re.search(r'(?m)^\s*path\s*=\s*"([^"]*)"', text)
    return Path(path.group(1)) if path else None


def main():
    args = parse_args()
    user_dir = args.user_dir
    dlc_path = args.dlc_load or user_dir / "dlc_load.json"
    dlc = json.loads(dlc_path.read_text(encoding="utf-8-sig"))
    try:
        mods = read_playset(user_dir, dlc_path, args.mod_path)
    except PlaysetError as exc:
        raise SystemExit(str(exc)) from exc
    mod_by_descriptor = {mod.descriptor.resolve(): mod for mod in mods}

    if not args.dry_run:
        if args.out.exists():
            shutil.rmtree(args.out)
        (args.out / "mod").mkdir(parents=True)
        shutil.copy2(user_dir / "settings.txt", args.out / "settings.txt")

    enabled = []
    roots = [VANILLA]
    summary_mods = []
    for ref in dlc.get("enabled_mods") or []:
        rel = str(ref).replace("\\", "/")
        name = Path(rel).name
        src = user_dir / rel
        if not src.is_file():
            src = user_dir / "mod" / name
        mod = mod_by_descriptor.get(src.resolve())
        if mod is None:
            raise SystemExit(f"enabled mod descriptor is not in the playset: {src}")
        text = src.read_text(encoding="utf-8-sig")
        original = mod_root(text)
        original_path = Path(original).expanduser() if original is not None else None
        if original_path is not None and not original_path.is_absolute():
            original_path = user_dir / original_path
        overridden = original_path is None or original_path.resolve() != mod.path
        if overridden:
            text = re.sub(r'(?m)^(\s*path\s*=\s*")[^"]*(")',
                          lambda m: m.group(1) + mod.path.as_posix() + m.group(2), text, count=1)
        if not args.dry_run:
            (args.out / "mod" / name).write_text(text, encoding="utf-8")
        enabled.append(ref)
        roots.append(mod.path)
        summary_mods.append({
            "ref": ref,
            "name": mod.name,
            "path": str(mod.path),
            "overridden": overridden,
        })

    overlay = None
    if args.overlay:
        if args.dry_run:
            overlay = "skipped in dry-run"
        else:
            overlay = build_overlay(args.out / "mod" / OVERLAY_FOLDER, roots)
            (args.out / "mod" / f"{OVERLAY_FOLDER}.mod").write_text(
                f'version="capture overlay"\nname="{OVERLAY_NAME}"\ntags={{\n\t"Utilities"\n}}\n'
                f'supported_version="v4.6.*"\npath="{(args.out / "mod" / OVERLAY_FOLDER).as_posix()}"\n',
                encoding="utf-8")
        enabled.append(f"mod/{OVERLAY_FOLDER}.mod")

    if not args.dry_run:
        dlc_out = {"enabled_mods": enabled, "disabled_dlcs": list(dlc.get("disabled_dlcs") or [])}
        (args.out / "dlc_load.json").write_text(json.dumps(dlc_out, indent=2), encoding="utf-8")

    summary = {
        "user_dir": str(args.out),
        "enabled_mods": enabled,
        "mods": summary_mods,
    }
    if overlay is not None:
        summary["overlay"] = overlay
    if not args.dry_run:
        (args.out / "snapshot.json").write_text(json.dumps(summary, indent=2), encoding="utf-8")
    print(json.dumps(summary, indent=2))
    return 0


if __name__ == "__main__":
    sys.exit(main())
