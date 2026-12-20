"""Read the game's active mod playset: dlc_load.json and the mod descriptors it lists."""

from __future__ import annotations

import argparse
from dataclasses import dataclass, replace
import json
from pathlib import Path
from typing import Iterable

from .clausewitz import ClausewitzSyntaxError, parse_file


DEFAULT_USER_DIR = Path.home() / "Documents" / "Paradox Interactive" / "Stellaris"


class PlaysetError(ValueError):
    """The playset names a mod that cannot be loaded from a folder."""


@dataclass(frozen=True, slots=True)
class Mod:
    name: str
    # The Steam Workshop id, or "" for a local mod.
    remote_id: str
    descriptor: Path
    path: Path


def read_descriptor(descriptor: Path, user_dir: Path) -> Mod:
    if not descriptor.is_file():
        raise PlaysetError(f"The playset lists a missing mod descriptor: {descriptor}")
    try:
        block = parse_file(descriptor)
    except (OSError, ClausewitzSyntaxError) as exc:
        raise PlaysetError(f"Cannot read mod descriptor {descriptor}: {exc}") from exc
    name = block.first_scalar("name") or descriptor.stem
    folder = block.first_scalar("path")
    if folder is None:
        if block.first_scalar("archive"):
            raise PlaysetError(f"{name} ({descriptor}) is a zipped archive= mod; extract it and point path= at the folder.")
        raise PlaysetError(f"{name} ({descriptor}) has no path=.")
    # The launcher writes absolute folders; older descriptors give them relative to the user folder.
    path = Path(folder)
    if not path.is_absolute():
        path = user_dir / path
    if not path.is_dir():
        raise PlaysetError(f"{name} ({descriptor}) points at a missing folder: {path}")
    return Mod(name, block.first_scalar("remote_file_id", ""), descriptor, path.resolve())


def read_playset(
    user_dir: Path | None = None,
    dlc_load: Path | None = None,
    mod_paths: Iterable[str] = (),
) -> list[Mod]:
    """Returns the enabled mods in load order, after the `NAME=FOLDER` overrides in mod_paths."""
    user_dir = user_dir or DEFAULT_USER_DIR
    dlc_load = dlc_load or user_dir / "dlc_load.json"
    try:
        enabled = json.loads(dlc_load.read_text(encoding="utf-8-sig")).get("enabled_mods", [])
    except (OSError, json.JSONDecodeError) as exc:
        raise PlaysetError(f"Cannot read the playset {dlc_load}: {exc}") from exc
    mods = [read_descriptor(user_dir / entry, user_dir) for entry in enabled]
    for value in mod_paths:
        key, _, folder = (part.strip() for part in value.partition("="))
        if not key or not folder:
            raise PlaysetError(f"--mod-path needs MOD=FOLDER, got {value!r}")
        matches = [i for i, mod in enumerate(mods) if mod.name.casefold() == key.casefold() or mod.remote_id == key]
        if len(matches) != 1:
            listed = "; ".join(f"{mod.name} ({mod.remote_id or 'local'})" for mod in mods)
            found = "no playset mod" if not matches else f"{len(matches)} playset mods"
            raise PlaysetError(f"--mod-path {key!r} matches {found}. The playset holds: {listed or 'no mods'}")
        path = Path(folder).expanduser().resolve()
        if not path.is_dir():
            raise PlaysetError(f"--mod-path {key!r} points at a missing folder: {path}")
        mods[matches[0]] = replace(mods[matches[0]], path=path)
    return mods


def add_playset_arguments(parser: argparse.ArgumentParser) -> None:
    parser.add_argument(
        "--user-dir", type=Path, default=DEFAULT_USER_DIR,
        help="Stellaris user folder that holds dlc_load.json and mod/ (default: %(default)s).",
    )
    parser.add_argument("--dlc-load", type=Path, help="Playset file to read instead of <user-dir>/dlc_load.json.")
    parser.add_argument(
        "--mod-path", action="append", default=[], metavar="MOD=FOLDER",
        help="Load the playset mod with this name or Workshop id from FOLDER, in its load-order place. Repeatable.",
    )


def playset_from_args(args: argparse.Namespace) -> list[Mod]:
    return read_playset(args.user_dir, args.dlc_load, args.mod_path)
