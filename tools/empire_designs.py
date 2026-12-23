"""The game's saved empire designs, for tools/empire.js.

list prints every design, newest first. read NAME prints one design as a planner build. append
reads {"build", "name", "government"} on stdin and adds the build to the designs file, after a
backup of that file. The output is JSON."""

import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "planner"))

import designs  # noqa: E402


def saved() -> list[designs.Design]:
    path = designs.DESIGNS_FILE
    return designs.read_designs(path.read_text(encoding="utf-8-sig", errors="replace")) if path.exists() else []


def main(command: str, *args: str) -> None:
    if command == "list":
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
