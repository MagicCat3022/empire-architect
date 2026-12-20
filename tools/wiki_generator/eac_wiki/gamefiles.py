"""Vanilla and the playset mods as one file tree, read with the game's override rules.

The rules come from the Stellaris wiki:
https://stellaris.paradoxwikis.com/Modding#Overwriting_specific_elements
https://stellaris.paradoxwikis.com/Localisation_modding#Overwriting_Vanilla_Text
"""

from __future__ import annotations

from dataclasses import dataclass
from pathlib import Path
from typing import Iterable

from .playset import Mod


# common/ folders where the game keeps the first definition of a key and drops the later ones
# (first in, only served). Every other folder keeps the last definition (last in, only served).
FIRST_IN_ONLY_SERVED = frozenset({
    "ambient_objects", "component_sets", "component_templates", "event_chains", "global_ship_designs",
    "governments/authorities", "random_names", "scripted_loc", "scripted_variables", "section_templates",
    "ship_behaviors", "solar_system_initializers", "special_projects", "start_screen_messages",
})


@dataclass(frozen=True, slots=True)
class Layer:
    # "vanilla" or the mod's name.
    label: str
    root: Path
    # "vanilla" or "mod".
    kind: str


@dataclass(frozen=True, slots=True)
class GameFile:
    path: Path
    relative: str
    layer: Layer

    @property
    def display(self) -> str:
        return f"{self.layer.label}:{self.relative}"


class GameFiles:
    def __init__(self, game: Path | None, mods: Iterable[Mod] = ()) -> None:
        self.game = game
        self.layers = tuple(
            ([Layer("vanilla", game, "vanilla")] if game else [])
            + [Layer(mod.name, mod.path, "mod") for mod in mods]
        )

    def find(self, relative: str) -> GameFile | None:
        """The file at a relative path from the last layer that has one."""
        for layer in reversed(self.layers):
            path = layer.root / relative
            if path.is_file():
                return GameFile(path, relative, layer)
        return None

    def files(self, folder: str, pattern: str = "*.txt", *, recursive: bool = False) -> list[GameFile]:
        """The files the game reads from a folder, in the order it reads them.

        A file replaces the file at the same relative path in an earlier layer, even when it is
        empty. The game reads the remaining files in code-point order of their paths, whichever
        layer they come from, so a key conflict between layers follows file names, not load order.
        """
        found: dict[str, GameFile] = {}
        for layer in self.layers:
            base = layer.root / folder
            if not base.is_dir():
                continue
            for path in base.rglob(pattern) if recursive else base.glob(pattern):
                if path.is_file():
                    relative = path.relative_to(layer.root).as_posix()
                    found[relative.casefold()] = GameFile(path, relative, layer)
        return sorted(found.values(), key=lambda file: file.relative)
