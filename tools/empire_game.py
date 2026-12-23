"""The active playset, the saved empire designs of the game and the builds of the planner, for
tools/empire.js.

playset prints the game version and each active mod in load order, with the time of its newest
file. list prints every design, newest first. read NAME prints one design as a planner build. append
reads {"build", "name", "government"} on stdin and adds the build to the designs file, after a
backup of that file. The output is JSON."""

import json
import os
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "planner"))

import designs  # noqa: E402
from eac_wiki.generator import _default_game_root, _game_version  # noqa: E402
from eac_wiki.playset import read_playset  # noqa: E402


def newest(folder: Path) -> float:
    """The latest change below a mod folder, in seconds since 1970.

    A copied file keeps its modified time and gets a new creation time. A folder's own time
    changes when a file in it is added or removed."""
    times = [0.0]
    for parent, _, files in os.walk(folder):
        for path in (parent, *(os.path.join(parent, name) for name in files)):
            info = os.stat(path)
            times += (info.st_mtime, info.st_ctime)
    return max(times)


def planner_builds() -> list[dict]:
    """The builds of each planner page, the last changed page first."""
    files = sorted(designs.PLANNER_BUILDS.glob("*.json"), key=lambda file: file.stat().st_mtime, reverse=True)
    return [{"source": file.stem, "changed": file.stat().st_mtime * 1000, **json.loads(file.read_bytes())} for file in files]


def playset() -> dict:
    mods = [{"name": mod.name, "id": mod.remote_id, "changed": newest(mod.path) * 1000} for mod in read_playset()]
    return {"version": _game_version(_default_game_root()), "mods": mods}


def saved() -> list[designs.Design]:
    path = designs.DESIGNS_FILE
    return designs.read_designs(path.read_text(encoding="utf-8-sig", errors="replace")) if path.exists() else []


def main(command: str, *args: str) -> None:
    if command == "playset":
        result = playset()
    elif command == "builds":
        result = planner_builds()
    elif command == "list":
        result = [designs.summary(design) for design in reversed(saved())]
    elif command == "read":
        found = next((design for design in saved() if design.name.lower() == args[0].lower()), None)
        if found is None:
            sys.exit(f'The game has no saved empire named "{args[0]}".')
        result = designs.to_build(found, designs.Playset.active().climates)
    else:
        data = json.load(sys.stdin)
        try:
            result = designs.append(designs.DESIGNS_FILE, data["build"], data["name"], designs.Playset.active(), data["government"])
        except designs.DesignError as exc:
            sys.exit(str(exc))
    json.dump(result, sys.stdout, ensure_ascii=False)


if __name__ == "__main__":
    main(*sys.argv[1:])
