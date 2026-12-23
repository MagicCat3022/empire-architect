"""The game's saved empire designs as planner builds.

The game keeps the designs in user_empire_designs_v3.4.txt in the Stellaris user folder: one
top-level entry per design, written with tab indents, key=value pairs, quoted strings and CRLF
line ends. read_designs splits the file into designs, to_build reads a design as the fields of a
planner build, and to_design writes a build as a design. append adds a design to the end of the
file and leaves the bytes of the designs already in it as they are.

A build keeps the design it came from in its "design" field. The fields the planner does not
model, such as names, portraits, the flag and the ruler, export from that design. A build without
one exports the game's defaults from prescripted_countries/default.txt and the species class.
Every exported value is checked against the playset, and a value the playset lacks is replaced.
"""

from __future__ import annotations

from dataclasses import dataclass
from datetime import datetime
from functools import cached_property
import os
from pathlib import Path
import re
import shutil
import sys
import tempfile
import threading
from typing import Collection, Iterable

PLANNER = Path(__file__).resolve().parent
sys.path.insert(0, str(PLANNER.parent / "tools/wiki_generator"))

from eac_wiki.clausewitz import Block, ClausewitzSyntaxError, Entry, Scalar, parse_text, tokenize
from eac_wiki.gamefiles import GameFiles
from eac_wiki.generator import _default_game_root
from eac_wiki.playset import DEFAULT_USER_DIR, PlaysetError, read_playset


DESIGNS_FILE = DEFAULT_USER_DIR / "user_empire_designs_v3.4.txt"
# The builds of each planner page, as {"saved", "build"}: app.json from the desktop app, and one
# file for each address of the browser version.
PLANNER_BUILDS = Path(os.environ.get("LOCALAPPDATA") or Path.home() / ".local/share") / "local.empire-architect/planner-builds"
CLIMATES = ("wet", "dry", "cold")

# Keys in the order the game writes them. A key a design lacks goes after the last key that
# comes before it here.
DESIGN_ORDER = (
    "key", "ship_prefix", "species", "secondary_species", "name", "adjective", "authority",
    "government", "is_nomadic", "advisor_voice_type", "planet_name", "planet_class", "ship_size",
    "system_name", "initializer", "graphical_culture", "city_graphical_culture", "empire_flag",
    "ruler", "spawn_as_fallen", "ignore_portrait_duplication", "room", "spawn_enabled", "ethic",
    "civics", "origin",
)
SPECIES_ORDER = (
    "class", "portrait", "species_name", "species_plural", "species_adjective", "name_list",
    "gender", "trait",
)
RULER_ORDER = (
    "gender", "name", "portrait", "texture", "evolution_mask", "attachment", "clothes",
    "ruler_title", "ruler_title_female", "trait", "leader_class",
)


class DesignError(ValueError):
    """A build, a design or a designs file that cannot be read or written."""


# --- The designs file ---------------------------------------------------------------------------

@dataclass(frozen=True, slots=True)
class Design:
    # The top-level key as the file writes it, escapes included.
    key: str
    block: Block
    # The whole entry with "\n" line ends.
    text: str

    @property
    def name(self) -> str:
        return unescape(self.key)


def unescape(value: str) -> str:
    return re.sub(r"\\(.)", r"\1", value)


def read_designs(text: str) -> list[Design]:
    """Splits the text of a designs file into its designs, in file order."""
    try:
        tokens = tokenize(text)
    except ClausewitzSyntaxError as exc:
        raise DesignError(f"The designs file cannot be read: {exc}") from exc
    designs = []
    i = 0
    while tokens[i].kind != "EOF":
        key = tokens[i]
        if key.kind != "ATOM" or tokens[i + 1].kind != "OP" or tokens[i + 2].kind != "LBRACE":
            raise DesignError(f"The designs file has no design at line {key.line}.")
        depth, i = 1, i + 3
        while depth:
            kind = tokens[i].kind
            if kind == "EOF":
                raise DesignError(f"The design at line {key.line} has no closing brace.")
            depth += (kind == "LBRACE") - (kind == "RBRACE")
            i += 1
        source = text[key.offset:tokens[i - 1].offset + 1]
        entry = parse_text(source).entries[0]
        designs.append(Design(key.value, entry.value, source.replace("\r\n", "\n")))
    return designs


def to_build(design: Design, climates: dict[str, str]) -> dict:
    """The planner build fields of a design, with the design text in "design"."""
    block = design.block
    species = block.first_block("species") or Block()
    name = block.first_block("name")
    literal = name is not None and name.first_scalar("literal") == "yes"
    build = {
        "name": unescape(name.first_scalar("key", "")) if literal else design.name,
        "species": species.first_scalar("class", ""),
        "origin": block.first_scalar("origin", ""),
        "ethics": [entry.value.value for entry in block.all("ethic") if isinstance(entry.value, Scalar)],
        "authority": block.first_scalar("authority", ""),
        "civics": (block.first_block("civics") or Block()).bare_values(),
        "traits": _traits(species),
        "design": design.text,
    }
    build["planet"] = block.first_scalar("planet_class", "")
    climate = climates.get(build["planet"])
    if climate in CLIMATES:
        build["climate"] = climate
    return build


def _traits(species: Block) -> list[str]:
    """A species' trait ids in the file's order, each once."""
    return list(dict.fromkeys(entry.value.value for entry in species.all("trait") if isinstance(entry.value, Scalar)))


def _shown_name(block: Block, key: str) -> str:
    """A name the file writes out. A generated name is a localisation key or a template of them and gives none."""
    name = block.first_block(key)
    if not name or name.first_scalar("literal", "") != "yes":
        return ""
    return unescape(name.first_scalar("key", ""))


def _species_summary(species: Block) -> dict:
    return {
        "species": species.first_scalar("class", ""),
        "speciesName": _shown_name(species, "species_name"),
        "traits": _traits(species),
    }


def summary(design: Design) -> dict:
    """What an overview of a design shows. "government" is "" when the file states none."""
    block = design.block
    secondary = block.first_block("secondary_species")
    return {
        "name": design.name,
        **_species_summary(block.first_block("species") or Block()),
        "secondary": _species_summary(secondary) if secondary and secondary.first_scalar("class") else None,
        "origin": block.first_scalar("origin", ""),
        "authority": block.first_scalar("authority", ""),
        "government": block.first_scalar("government", ""),
        "ethics": [entry.value.value for entry in block.all("ethic") if isinstance(entry.value, Scalar)],
        "civics": (block.first_block("civics") or Block()).bare_values(),
        "planet": {"name": _shown_name(block, "planet_name"), "class": block.first_scalar("planet_class", "")},
    }


def _index(block: Block, key: str) -> int:
    return _number(block.first_scalar(key, "0")) or 0


def appearance(design: Design) -> dict[str, tuple]:
    """What each picture of a design is drawn from: the arguments of the `art.Art` method of its name.

    The game shows an empire by its ruler, so the portrait has the ruler's colour, clothes and hair.
    """
    block = design.block
    species = block.first_block("species") or Block()
    ruler = block.first_block("ruler") or Block()
    person = ruler if ruler.first_scalar("portrait") else species
    flag = block.first_block("empire_flag") or Block()
    images = [flag.first_block(key) or Block() for key in ("icon", "background")]
    colours = (flag.first_block("colors") or Block()).bare_values()
    return {
        "portrait": (person.first_scalar("portrait", ""), person.first_scalar("gender", ""),
                     _index(person, "texture"), _index(person, "clothes"), _index(person, "attachment")),
        "flag": (*((image.first_scalar("category", ""), image.first_scalar("file", "")) for image in images),
                 tuple(colours)),
        "room": (block.first_scalar("room", ""), block.first_scalar("city_graphical_culture", ""),
                 block.first_scalar("planet_class", "")),
        "globe": (block.first_scalar("planet_class", ""),),
    }


def format_design(key: str, block: Block) -> str:
    """The design entry as the game writes it, with "\n" line ends and none after the last brace."""
    lines = [f'"{key}"=', "{"]
    _format_block(block, 1, lines)
    lines.append("}")
    return "\n".join(lines)


def _format_block(block: Block, depth: int, lines: list[str]) -> None:
    tab = "\t" * depth
    listed = False
    for entry in block.entries:
        value = entry.value
        if isinstance(value, Block):
            if entry.key is None:
                # The game writes a line with only the indent before the first anonymous block of
                # a block, and a line with one space after each of them.
                if not listed:
                    lines.append(tab)
                    listed = True
                lines.append(tab + "{")
                _format_block(value, depth + 1, lines)
                lines.extend((tab + "}", " "))
            else:
                lines.extend((f"{tab}{entry.key}{entry.operator}", tab + "{"))
                _format_block(value, depth + 1, lines)
                lines.append(tab + "}")
        else:
            text = f'"{value.value}"' if value.quoted else value.value
            lines.append(tab + text if entry.key is None else f"{tab}{entry.key}{entry.operator}{text}")


def clean_name(name: str) -> str:
    """A design name the file can hold without escapes."""
    return re.sub(r"[\\\x00-\x1f]", "", name.replace('"', "'")).strip()[:80]


def unique_name(name: str, taken: Iterable[str]) -> str:
    taken = set(taken)
    if name not in taken:
        return name
    n = 2
    while f"{name} ({n})" in taken:
        n += 1
    return f"{name} ({n})"


# --- The playset --------------------------------------------------------------------------------

@dataclass(frozen=True, slots=True)
class SpeciesClass:
    archetype: str
    traits: tuple[str, ...]
    culture: str
    removed_planets: tuple[str, ...] = ()
    added_planets: tuple[str, ...] = ()


@dataclass(frozen=True, slots=True)
class Archetype:
    """The trait points and trait picks of a species archetype. Modifiers that add to them name
    the archetype the points come from."""
    points: int
    picks: int
    points_from: str


@dataclass(frozen=True, slots=True)
class Pick:
    """What an origin, a civic or an authority sets in a design."""
    traits: tuple[str, ...] = ()
    # The forced traits of the secondary species, or None for a pick without one.
    secondary: tuple[str, ...] | None = None
    initializers: tuple[str, ...] = ()
    room: str = ""
    city: str = ""
    portrait: str = ""
    nomadic: bool | None = None
    removed_planets: tuple[str, ...] = ()
    added_planets: tuple[str, ...] = ()
    # The planet class of the starting colony, from homeworld or starting_colony.
    colony: str = ""
    # The founder species' planet class preference, from homeworld or habitability_preference.
    preference: str = ""
    # The top-level potential and possible triggers on the REQUIREMENT_FIELDS, as (field, trigger).
    requirements: tuple[tuple[str, Block], ...] = ()
    # The trait points and trait picks the pick adds, as (archetype in lower case, amount).
    trait_points: tuple[tuple[str, int], ...] = ()
    trait_picks: tuple[tuple[str, int], ...] = ()
    # The budget of each swap_type that has one, with its trigger.
    trait_swaps: tuple[tuple[Block | None, tuple, tuple], ...] = ()


@dataclass(frozen=True, slots=True)
class TraitRules:
    """The empire designer's rules for a species trait: its cost, its opposites, and its allowed_
    and forbidden_ lists, None where the trait has no list."""
    cost: int = 0
    opposites: frozenset[str] = frozenset()
    archetypes: frozenset[str] | None = None
    # The species classes that can take the trait.
    classes: frozenset[str] | None = None
    # The portraits that take the trait whatever their class and archetype.
    portraits: frozenset[str] = frozenset()
    origins: frozenset[str] | None = None
    forbidden_origins: frozenset[str] = frozenset()
    civics: frozenset[str] | None = None
    forbidden_civics: frozenset[str] = frozenset()
    ethics: frozenset[str] | None = None
    forbidden_ethics: frozenset[str] = frozenset()
    planets: frozenset[str] | None = None


@dataclass(frozen=True, slots=True)
class SpeciesName:
    name: str
    plural: str
    planet: str
    system: str
    name_list: str


_TOKENS = re.compile(r'"(?:[^"\\\n]|\\.)*"|#[^\n]*|[{}]|[^\s{}#"=<>!]+|[=<>!]+')


def top_keys(text: str) -> list[str]:
    """The keys of the top-level entries of a script file."""
    keys, depth, last = [], 0, None
    for match in _TOKENS.finditer(text):
        token = match.group()
        first = token[0]
        if first == "#":
            continue
        if first == "{":
            depth += 1
        elif first == "}":
            depth -= 1
        elif token == "=" and depth == 0 and last:
            keys.append(last)
        last = token.strip('"') if first not in "{}=<>!" else None
    return keys


def _read(path: Path) -> str:
    return path.read_text(encoding="utf-8-sig", errors="replace")


def _items(block: Block | None, key: str = "") -> tuple[str, ...]:
    """The bare values of a block, or the values of its `key` entries when a key is given."""
    if block is None:
        return ()
    if not key:
        return tuple(block.bare_values())
    return tuple(entry.value.value for entry in block.all(key) if isinstance(entry.value, Scalar))


class Playset:
    """The game and playset facts an exported design has to agree with, read on first use."""

    def __init__(self, files: GameFiles) -> None:
        self.files = files

    @classmethod
    def active(cls, user_dir: Path = DEFAULT_USER_DIR) -> "Playset":
        game = _default_game_root()
        if game is None:
            raise PlaysetError("Set STELLARIS_GAME_ROOT to the Stellaris installation folder.")
        return cls(GameFiles(game, read_playset(user_dir)))

    def _definitions(self, folder: str, *, first_wins: bool = False) -> dict[str, Block]:
        found: dict[str, Block] = {}
        for file in self.files.files(folder):
            try:
                root = parse_text(_read(file.path), file.display)
            except ClausewitzSyntaxError:
                continue
            for entry in root.entries:
                if entry.key and isinstance(entry.value, Block) and not (first_wins and entry.key in found):
                    found[entry.key] = entry.value
        return found

    def _keys(self, folder: str) -> set[str]:
        return {key for file in self.files.files(folder) for key in top_keys(_read(file.path)) if not key.startswith("@")}

    def _file(self, relative: str) -> Block:
        file = self.files.find(relative)
        if file is None:
            return Block()
        try:
            return parse_text(_read(file.path), file.display)
        except ClausewitzSyntaxError:
            return Block()

    @cached_property
    def climates(self) -> dict[str, str]:
        return {key: block.first_scalar("climate", "") for key, block in self._definitions("common/planet_classes").items()}

    @cached_property
    def classes(self) -> dict[str, SpeciesClass]:
        return {
            key: SpeciesClass(
                block.first_scalar("archetype", ""), _items(block, "trait"), block.first_scalar("graphical_culture", ""),
                _items(block.first_block("removed_planet_types")), _items(block.first_block("added_planet_types")),
            )
            for key, block in self._definitions("common/species_classes").items()
        }

    @cached_property
    def archetypes(self) -> dict[str, Archetype]:
        """The trait budget of each species archetype, with inherit_trait_points_from followed."""
        blocks: dict[str, tuple[Block, dict[str, str]]] = {}
        for file in self.files.files("common/species_archetypes"):
            try:
                root = parse_text(_read(file.path), file.display)
            except ClausewitzSyntaxError:
                continue
            # The archetype file sets its numbers through variables it defines itself.
            variables = {e.key: e.value.value for e in root.entries if e.key and e.key.startswith("@") and isinstance(e.value, Scalar)}
            blocks.update({e.key: (e.value, variables) for e in root.entries if e.key and isinstance(e.value, Block)})

        def number(key: str, field: str) -> int:
            block, variables = blocks[key]
            raw = block.first_scalar(field, "0")
            return _number(variables.get(raw, raw)) or 0

        archetypes = {}
        for key in blocks:
            source = key
            while (parent := blocks[source][0].first_scalar("inherit_trait_points_from", "")) in blocks and parent != source:
                source = parent
            archetypes[key] = Archetype(number(source, "species_trait_points"), number(source, "species_max_traits"), source)
        return archetypes

    @cached_property
    def portrait_sets(self) -> list[tuple[str, tuple[str, ...], tuple[str, ...]]]:
        """Each portrait set as (species class, unconditional portraits, conditional portraits)."""
        sets = []
        for block in self._definitions("common/portrait_sets").values():
            conditional = tuple(item for entry in block.all("conditional_portraits") if isinstance(entry.value, Block)
                                for item in _items(entry.value.first_block("portraits")))
            sets.append((block.first_scalar("species_class", ""), _items(block.first_block("portraits")), conditional))
        return sets

    def portraits(self, species_class: str) -> frozenset[str]:
        return frozenset(p for cls, plain, conditional in self.portrait_sets if cls == species_class for p in plain + conditional)

    @cached_property
    def portrait_group_members(self) -> dict[str, frozenset[str]]:
        """Each portrait group of gfx/portraits/portraits with the portraits its default and portraits lists name."""
        def collect(block: Block, into: set[str]) -> None:
            for entry in block.entries:
                if entry.key == "default" and isinstance(entry.value, Scalar):
                    into.add(entry.value.value)
                elif entry.key == "portraits" and isinstance(entry.value, Block):
                    into.update(entry.value.bare_values())
                elif isinstance(entry.value, Block):
                    collect(entry.value, into)

        groups: dict[str, frozenset[str]] = {}
        for file in self.files.files("gfx/portraits/portraits"):
            try:
                root = parse_text(_read(file.path), file.display)
            except ClausewitzSyntaxError:
                continue
            for section in root.entries:
                if section.key != "portrait_groups" or not isinstance(section.value, Block):
                    continue
                for group in section.value.entries:
                    if group.key and isinstance(group.value, Block):
                        members: set[str] = set()
                        collect(group.value, members)
                        groups[group.key] = frozenset(members)
        return groups

    def default_portrait(self, species_class: str) -> str:
        """The first unconditional portrait of the class, else its first DLC portrait."""
        sets = [(plain, conditional) for cls, plain, conditional in self.portrait_sets if cls == species_class]
        return next((p for plain, _ in sets for p in plain), next((p for _, conditional in sets for p in conditional), ""))

    @cached_property
    def species_names(self) -> dict[str, list[SpeciesName]]:
        """The game's names for generated species of each class, the game's own before the mods'."""
        names: dict[str, list[SpeciesName]] = {}
        files = sorted(self.files.files("common/species_names"), key=lambda file: file.layer.kind != "vanilla")
        for file in files:
            try:
                root = parse_text(_read(file.path), file.display)
            except ClausewitzSyntaxError:
                continue
            for group in root.entries:
                if not (group.key and isinstance(group.value, Block)):
                    continue
                for entry in group.value.entries:
                    value = entry.value
                    if isinstance(value, Block) and value.first_scalar("name"):
                        names.setdefault(group.key, []).append(SpeciesName(
                            value.first_scalar("name", ""), value.first_scalar("plural", ""),
                            value.first_scalar("home_planet", ""), value.first_scalar("home_system", ""),
                            value.first_scalar("name_list", ""),
                        ))
        return names

    @cached_property
    def picks(self) -> dict[str, Pick]:
        blocks = self._definitions("common/governments/civics")
        blocks.update(self._definitions("common/governments/authorities", first_wins=True))
        return {key: _pick(block) for key, block in blocks.items()}

    @cached_property
    def traits(self) -> dict[str, TraitRules]:
        return {key: _trait_rules(block) for key, block in self._definitions("common/traits").items()}

    @cached_property
    def cultures(self) -> list[str]:
        """The graphical cultures the empire designer can offer, in game order."""
        return [
            key for key, block in self._definitions("common/graphical_culture").items()
            if [(e.key, getattr(e.value, "value", None)) for e in (block.first_block("selectable") or Block()).entries] != [("always", "no")]
        ]

    @cached_property
    def rooms(self) -> tuple[str, set[str]]:
        """The default room and the rooms the empire designer offers."""
        selector = self._file("gfx/portraits/asset_selectors/room_textures.txt").first_block("room_selector") or Block()
        setup = selector.first_block("game_setup") or Block()
        return selector.first_scalar("default", ""), {entry.key for entry in setup.entries if entry.key}

    @cached_property
    def colors(self) -> set[str]:
        return {entry.key for entry in (self._file("flags/colors.txt").first_block("colors") or Block()).entries if entry.key}

    @cached_property
    def flags(self) -> set[str]:
        """Each flag image as its path below flags/, such as "ideologies/ethic_green/plantoid_08.dds", lower case."""
        found = set()
        for layer in self.files.layers:
            base = layer.root / "flags"
            if base.is_dir():
                found.update(path.relative_to(base).as_posix().casefold() for path in base.rglob("*") if path.is_file())
        return found

    @cached_property
    def home_planets(self) -> list[str]:
        """The homeworld classes of define NGameplay.DEFAULT_HOME_PLANETS."""
        planets: list[str] = []
        for file in self.files.files("common/defines"):
            for match in re.finditer(r"DEFAULT_HOME_PLANETS\s*=\s*\{([^}]*)\}", _read(file.path)):
                planets = [quoted or bare for quoted, bare in re.findall(r'"([^"]+)"|(\S+)', match.group(1))]
        return planets

    @cached_property
    def default(self) -> Block:
        """The default design in prescripted_countries/default.txt."""
        root = self._file("prescripted_countries/default.txt")
        return next((entry.value for entry in root.entries if isinstance(entry.value, Block)), Block())

    @cached_property
    def name_lists(self) -> dict[str, Path]:
        """Each name list and the file that defines it."""
        return {key: file.path for file in self.files.files("common/name_lists") for key in top_keys(_read(file.path))}

    @cached_property
    def initializers(self) -> set[str]:
        return self._keys("common/solar_system_initializers")

    @cached_property
    def ship_sizes(self) -> set[str]:
        return self._keys("common/ship_sizes")

    @cached_property
    def governments(self) -> set[str]:
        return self._keys("common/governments")

    @cached_property
    def ethics(self) -> set[str]:
        return self._keys("common/ethics")

    @cached_property
    def leader_classes(self) -> set[str]:
        return self._keys("common/leader_classes")

    @cached_property
    def voices(self) -> set[str]:
        return self._keys("sound/advisor_voice_types")

    def ruler_name(self, name_list: str) -> tuple[Block | None, str]:
        """A ruler name from the first character name set of a name list, as the full_names
        block a design holds and the gender it fits, or (None, "") when the list has no names."""
        path = self.name_lists.get(name_list)
        if path is None:
            return None, ""
        try:
            root = parse_text(_read(path), str(path))
        except ClausewitzSyntaxError:
            return None, ""
        characters = (root.first_block(name_list) or Block()).first_block("character_names") or Block()
        names = next((entry.value for entry in characters.entries if isinstance(entry.value, Block)), Block())
        for key, gender in (("full_names_female", "female"), ("full_names", ""), ("full_names_male", "male")):
            found = _items(names.first_block(key))
            if found:
                return _text(found[0], literal=False), gender
        seconds = _items(names.first_block("second_names"))
        for key, gender in (("first_names_female", "female"), ("first_names", ""), ("first_names_male", "male")):
            found = _items(names.first_block(key))
            if found and seconds:
                # A first and a second name join through the game's %LEADER_2% text.
                parts = [Block([_assign("key", str(n)), _assign("value", _text(part, literal=False))])
                         for n, part in ((1, found[0]), (2, seconds[0]))]
                variables = Block([Entry(None, None, part, 0, 0, 0) for part in parts])
                return Block([_assign("key", "%LEADER_2%"), _assign("variables", variables)]), gender
        return None, ""


# Design fields the planner does not model that origins, civics and authorities set triggers on.
REQUIREMENT_FIELDS = frozenset({"graphical_culture", "species_class", "species_archetype", "preferred_planet_class", "traits"})
_TRAIT_BUDGET = re.compile(r"(\w+)_species_trait_(points|picks)_add", re.IGNORECASE)
_LOGIC = frozenset({"AND", "OR", "NOT", "NOR", "NAND"})


def _number(raw: str) -> int | None:
    try:
        return int(float(raw))
    except ValueError:
        return None


def _condition(entry: Entry, values: Collection[str]) -> bool | None:
    """One entry of a design field trigger, for a field with these values. None for an entry that
    says nothing, such as the tooltip `text`."""
    if entry.key == "value" and isinstance(entry.value, Scalar):
        return entry.value.value in values
    if entry.key in _LOGIC and isinstance(entry.value, Block):
        parts = [part for child in entry.value.entries if (part := _condition(child, values)) is not None]
        if not parts:
            return None
        if entry.key == "AND":
            return all(parts)
        if entry.key == "OR":
            return any(parts)
        if entry.key == "NAND":
            return not all(parts)
        return not any(parts)
    return None


def _holds(trigger: Block, values: Collection[str]) -> bool:
    """Whether a design field trigger holds for the field's values, as in
    graphical_culture = { OR = { value = biogenesis_01 value = biogenesis_02 } }."""
    return all(part for entry in trigger.entries if (part := _condition(entry, values)) is not None)


def _budget(modifier: Block | None) -> tuple[tuple[tuple[str, int], ...], tuple[tuple[str, int], ...]]:
    """The trait points and trait picks a modifier block adds, each with the archetype it names."""
    budget: dict[str, list[tuple[str, int]]] = {"points": [], "picks": []}
    for entry in (modifier or Block()).entries:
        match = _TRAIT_BUDGET.fullmatch(entry.key or "")
        if match and isinstance(entry.value, Scalar) and (amount := _number(entry.value.value)) is not None:
            budget[match.group(2).lower()].append((match.group(1).casefold(), amount))
    return tuple(budget["points"]), tuple(budget["picks"])


def _pick(block: Block) -> Pick:
    secondary = block.first_block("has_secondary_species")
    nomadic = None
    requirements = []
    swaps = []
    for entry in block.entries:
        if entry.key == "swap_type" and isinstance(entry.value, Block):
            points, picks = _budget(entry.value.first_block("modifier"))
            if points or picks:
                swaps.append((entry.value.first_block("trigger"), points, picks))
    for requirement in ("potential", "possible"):
        rules = block.first_block(requirement) or Block()
        rule = rules.first_scalar("is_nomadic")
        if rule in ("yes", "no"):
            nomadic = rule == "yes"
        requirements += [(entry.key, entry.value) for entry in rules.entries if entry.key in REQUIREMENT_FIELDS and isinstance(entry.value, Block)]
    points, picks = _budget(block.first_block("modifier"))
    colony = preference = ""
    for entry in block.entries:
        if not isinstance(entry.value, Scalar):
            continue
        if entry.key in ("homeworld", "starting_colony"):
            colony = entry.value.value
        if entry.key in ("homeworld", "habitability_preference"):
            preference = entry.value.value
    return Pick(
        colony=colony,
        preference=preference,
        requirements=tuple(requirements),
        trait_points=points,
        trait_picks=picks,
        trait_swaps=tuple(swaps),
        traits=_items(block.first_block("traits"), "trait") + _items(block.first_block("soft_traits"), "trait"),
        secondary=None if secondary is None else _items(secondary.first_block("traits"), "trait"),
        initializers=_items(block.first_block("initializers")),
        room=block.first_scalar("room", ""),
        city=block.first_scalar("city_graphical_culture", ""),
        portrait=block.first_scalar("portrait", ""),
        nomadic=nomadic,
        removed_planets=_items(block.first_block("removed_planet_types")),
        added_planets=_items(block.first_block("added_planet_types")),
    )


def _trait_rules(block: Block) -> TraitRules:
    def listed(key: str) -> frozenset[str] | None:
        found = block.first_block(key)
        return None if found is None else frozenset(_items(found))
    # The designer has no owner for the modifiers of a cost block, so its base applies.
    cost = block.first("cost")
    raw = cost.value.first_scalar("base", "0") if cost is not None and isinstance(cost.value, Block) else block.first_scalar("cost", "0")
    return TraitRules(
        cost=_number(raw) or 0,
        opposites=frozenset(_items(block.first_block("opposites"))),
        archetypes=listed("allowed_archetypes"),
        classes=listed("species_class"),
        portraits=listed("portrait_override") or frozenset(),
        origins=listed("allowed_origins"),
        forbidden_origins=listed("forbidden_origins") or frozenset(),
        civics=listed("allowed_civics"),
        forbidden_civics=listed("forbidden_civics") or frozenset(),
        ethics=listed("allowed_ethics"),
        forbidden_ethics=listed("forbidden_ethics") or frozenset(),
        planets=listed("allowed_planet_classes"),
    )


# --- Builds to designs --------------------------------------------------------------------------

BUILD_FIELDS = {"name": str, "species": str, "origin": str, "authority": str, "ethics": list, "civics": list, "traits": list, "climate": str, "planet": str, "design": str}


def check_build(build: object) -> dict:
    """The build fields a design holds, or DesignError when the build does not fit."""
    if not isinstance(build, dict):
        raise DesignError("The build is not an object.")
    checked = {}
    for key, kind in BUILD_FIELDS.items():
        value = build.get(key, [] if kind is list else "")
        if not isinstance(value, kind) or (kind is list and not all(isinstance(item, str) for item in value)):
            raise DesignError(f"The build field {key} has the wrong type.")
        checked[key] = value
    return checked


def _scalar(value: str, quoted: bool = True) -> Scalar:
    return Scalar(value, 0, 0, quoted)


def _word(value: str) -> Scalar:
    return _scalar(value, quoted=False)


def _assign(key: str, value: str | Scalar | Block) -> Entry:
    return Entry(key, "=", _scalar(value) if isinstance(value, str) else value, 0, 0, 0)


def _item(value: str) -> Entry:
    return Entry(None, None, _scalar(value), 0, 0, 0)


def _text(value: str, literal: bool) -> Block:
    """A text field as the game writes it: a localisation key, or a literal string."""
    return Block([_assign("key", value)] + ([_assign("literal", _word("yes"))] if literal else []))


def _slot(block: Block, key: str, order: tuple[str, ...]) -> int:
    before = set(order[:order.index(key)])
    return max((i + 1 for i, entry in enumerate(block.entries) if entry.key in before), default=0)


def _put(block: Block, key: str, value: str | Scalar | Block, order: tuple[str, ...]) -> None:
    """Sets the first `key` entry of the block, or adds one where the order puts it."""
    entry = _assign(key, value)
    for i, existing in enumerate(block.entries):
        if existing.key == key:
            block.entries[i] = entry
            return
    block.entries.insert(_slot(block, key, order), entry)


def _put_all(block: Block, key: str, values: Iterable[str], order: tuple[str, ...]) -> None:
    """Replaces the `key` entries with one entry per value, where the first of them stood."""
    at = next((i for i, entry in enumerate(block.entries) if entry.key == key), None)
    if at is None:
        at = _slot(block, key, order)
    block.entries[:] = [entry for entry in block.entries if entry.key != key]
    block.entries[at:at] = [_assign(key, value) for value in values]


def _drop(block: Block, key: str) -> None:
    block.entries[:] = [entry for entry in block.entries if entry.key != key]


def _source(text: str, notes: list[str]) -> Block | None:
    """The design block a build came from, or None for a build without one."""
    if not text:
        return None
    try:
        designs = read_designs(text)
    except DesignError:
        designs = []
    if len(designs) != 1:
        notes.append("The build's game design could not be read, so the design uses game defaults.")
        return None
    return designs[0].block


class _Export:
    """One build written as a design: the steps of to_design and the state they share."""

    def __init__(self, build: dict, name: str, playset: Playset, government: str) -> None:
        self.build = build
        self.name = name
        self.playset = playset
        self.government = government
        self.notes: list[str] = []
        self.source = _source(build["design"], self.notes)
        self.design = self.source or Block()
        self.pick_keys = [key for key in self._keys(build) if key in playset.picks]
        self.picks = [playset.picks[key] for key in self.pick_keys]
        candidates = (build["species"], self._source_value("species", "class"))
        self.cls = next((c for c in candidates if c in playset.classes), "") or self._automatic_class()
        self.old_picks = [playset.picks[key] for key in self._keys(self._source_build()) if key in playset.picks] if self.source else []
        self.origin_changed = self.source is None or self.source.first_scalar("origin", "") != build["origin"]
        self.was_nomadic = self.source is not None and self.source.first_scalar("is_nomadic") == "yes"
        self.nomadic = False

    def _source_value(self, block: str, key: str) -> str:
        found = self.source.first_block(block) if self.source else None
        return found.first_scalar(key, "") if found else ""

    def _source_build(self) -> dict:
        return to_build(Design("", self.source, ""), {})

    @staticmethod
    def _keys(build: dict) -> list[str]:
        return [key for key in (build["origin"], build["authority"], *build["civics"]) if key]

    def _automatic_class(self) -> str:
        """The species class of a build without a species type: the first class with portraits that
        the picks allow. A machine intelligence tries the machine classes first, and other empires
        the game's default class."""
        playset = self.playset
        default = (playset.default.first_block("species") or Block()).first_scalar("class", "")
        machine = self.build["authority"] == "auth_machine_intelligence"
        order = sorted(playset.classes, key=lambda key: ((playset.classes[key].archetype == "MACHINE") != machine, key != default))
        allowed = (
            key for key in order
            if playset.portraits(key) and not self.blocker("species_class", {key}) and not self.blocker("species_archetype", {playset.classes[key].archetype})
        )
        return next(allowed, order[0] if order else "HUM")

    def blocker(self, field: str, values: Collection[str]) -> str:
        """The first pick whose trigger on the design field fails for the values, or ""."""
        return next(
            (key for key, pick in zip(self.pick_keys, self.picks) for found, trigger in pick.requirements if found == field and not _holds(trigger, values)),
            "",
        )

    def note(self, text: str, always: bool = False) -> None:
        """Record a change to the design. A build without a source design gets the game's defaults,
        so it hears only about the parts the planner models."""
        if always or self.source is not None:
            self.notes.append(text)

    def run(self) -> str:
        self.check_picks()
        self.identity()
        self.government_fields()
        self.homeworld()
        self.founder()
        self.secondary()
        self.looks()
        self.ruler()
        self.flags()
        return format_design(self.name, self.design)

    def check_picks(self) -> None:
        playset, build = self.playset, self.build
        unknown = [key for key in self._keys(build) if key not in playset.picks]
        unknown += [key for key in build["ethics"] if key not in playset.ethics]
        if build["species"] and build["species"] not in playset.classes:
            unknown.append(build["species"])
        if unknown:
            raise DesignError(f"The playset has no {', '.join(unknown)}. Remove them from the build first.")

    def identity(self) -> None:
        design, name = self.design, self.name
        _put(design, "key", name, DESIGN_ORDER)
        _put(design, "name", _text(name, literal=True), DESIGN_ORDER)
        if design.first("ship_prefix") is None:
            _put(design, "ship_prefix", _text("", literal=False), DESIGN_ORDER)
        if design.first("adjective") is None:
            variable = Block([_assign("key", "adjective"), _assign("value", _text(name, literal=True))])
            adjective = Block([_assign("key", "%ADJ%"), _assign("variables", Block([Entry(None, None, variable, 0, 0, 0)]))])
            _put(design, "adjective", adjective, DESIGN_ORDER)
        for key, value in (("spawn_as_fallen", "no"), ("ignore_portrait_duplication", "no"), ("spawn_enabled", "no")):
            if design.first(key) is None:
                _put(design, key, _word(value), DESIGN_ORDER)

    def founder(self) -> None:
        species = self.design.first_block("species")
        forced = {trait for pick in self.picks for trait in pick.traits}
        old_forced = {trait for pick in self.old_picks for trait in pick.traits}
        species = self._species(species, self.cls, forced, old_forced, 0)
        _put(self.design, "species", species, DESIGN_ORDER)

    def secondary(self) -> None:
        wanted = [pick.secondary for pick in self.picks if pick.secondary is not None]
        current = self.design.first_block("secondary_species")
        if not wanted:
            if current is not None:
                _drop(self.design, "secondary_species")
                self.note("Removed the secondary species: no origin or civic of the build has one.")
            return
        old_forced = {trait for pick in self.old_picks if pick.secondary for trait in pick.secondary}
        cls = current.first_scalar("class", "") if current is not None else ""
        species = self._species(current, cls if cls in self.playset.classes else self.cls, set().union(*wanted), old_forced, 1)
        _put(self.design, "secondary_species", species, DESIGN_ORDER)

    def _species(self, block: Block | None, cls: str, forced: set[str], old_forced: set[str], index: int) -> Block:
        """A species block for the class, from the design's block where it has one."""
        playset = self.playset
        kept = block is not None and block.first_scalar("class", "") == cls
        if block is None:
            block = Block()
            names = self._species_names(cls, index)
            literal = not names.name
            name = names.name or self.name
            # The game writes the adjective of a species name through its %ADJECTIVE% text.
            variable = Block([_assign("key", "adjective"), _assign("value", _text(name, literal))])
            adjective = Block([_assign("key", "%ADJECTIVE%"), _assign("variables", Block([Entry(None, None, variable, 0, 0, 0)]))])
            _put(block, "species_name", _text(name, literal), SPECIES_ORDER)
            _put(block, "species_plural", _text(names.plural or name, literal), SPECIES_ORDER)
            _put(block, "species_adjective", adjective, SPECIES_ORDER)
            _put(block, "name_list", names.name_list, SPECIES_ORDER)
            _put(block, "gender", _word("not_set"), SPECIES_ORDER)
        elif not kept:
            defaulted = "portrait" if not index and self.build["traits"] else "portrait and traits"
            self.note(f"Set the species {defaulted} to the {cls} defaults: the build changed the species type.")
        _put(block, "class", cls, SPECIES_ORDER)
        portrait = block.first_scalar("portrait", "")
        if not kept or portrait not in playset.portraits(cls):
            if kept:
                self.note(f"Replaced the portrait {portrait}: the playset has no such {cls} portrait.")
            _put(block, "portrait", playset.default_portrait(cls), SPECIES_ORDER)
        name_list = block.first_scalar("name_list", "")
        if name_list not in playset.name_lists:
            fallback = self._species_names(cls, 0).name_list
            self.note(f"Replaced the name list {name_list}: the playset has no such name list.")
            _put(block, "name_list", fallback, SPECIES_ORDER)
        current = list(_items(block, "trait"))
        # The build holds the founder species' traits. An empty list, as in a build saved before
        # the planner held traits, keeps the design's own.
        chosen = list(self.build["traits"]) if not index else []
        lacking = [t for t in current if t not in playset.traits] if chosen else []
        if chosen:
            traits = list(dict.fromkeys(chosen))
            # A trait the playset lacks stays where the design has it.
            for trait in lacking:
                traits.insert(min(current.index(trait), len(traits)), trait)
                self.note(f"Kept the trait {trait}, which the playset lacks.")
        else:
            traits = current if kept else []
        archetype = playset.classes[cls].archetype
        self.portrait = block.first_scalar("portrait", "")
        needed = {*playset.classes[cls].traits, *forced}
        kept_traits = []
        for trait in traits:
            if trait in needed or trait in lacking:
                kept_traits.append(trait)
            elif trait in old_forced:
                self.note(f"Removed the trait {trait}: the build has no pick that adds it.", always=True)
            elif (problem := self._trait_problem(trait, archetype, needed)):
                self.note(f"Removed the trait {trait}: {problem}.", always=True)
            else:
                kept_traits.append(trait)
        for trait in (*playset.classes[cls].traits, *sorted(forced)):
            if trait not in kept_traits:
                kept_traits.append(trait)
        for trait in [t for t in kept_traits if t not in needed]:
            if (key := self._ruled_out_by(trait, set(kept_traits))):
                kept_traits.remove(trait)
                self.note(f"Removed the trait {trait}: {key} does not allow it.", always=True)
        self._fit_budget(kept_traits, needed, archetype)
        _put_all(block, "trait", kept_traits, SPECIES_ORDER)
        return block

    def _ruled_out_by(self, trait: str, traits: set[str]) -> str:
        """The first pick whose trigger on the species traits fails with the trait and holds without it."""
        return next(
            (
                key for key, pick in zip(self.pick_keys, self.picks) for field, trigger in pick.requirements
                if field == "traits" and not _holds(trigger, traits) and _holds(trigger, traits - {trait})
            ),
            "",
        )

    def _fit_budget(self, traits: list[str], needed: set[str], archetype: str) -> None:
        """Drop the chosen traits that cost points, last first, until the traits fit the trait points
        and trait picks of the archetype and the picks. A budget that the needed traits alone break
        gets a note."""
        playset = self.playset
        budget = playset.archetypes.get(archetype)
        if budget is None:
            return
        source = budget.points_from.casefold()
        # A pick's swaps state the same budget under different triggers, and the game uses one of them.
        added = [(pick.trait_points, pick.trait_picks) for pick in self.picks]
        added += [pick.trait_swaps[0][1:] for pick in self.picks if pick.trait_swaps]
        points = budget.points + sum(amount for extra, _ in added for key, amount in extra if key == source)
        picks = budget.picks + sum(amount for _, extra in added for key, amount in extra if key == source)

        def cost(trait: str) -> int:
            rules = playset.traits.get(trait)
            return rules.cost if rules else 0

        def spent() -> tuple[int, int]:
            return sum(map(cost, traits)), sum(1 for trait in traits if cost(trait))

        for trait in reversed([t for t in traits if t not in needed and cost(t) > 0]):
            total, count = spent()
            if total <= points and count <= picks:
                break
            traits.remove(trait)
            self.note(f"Removed the trait {trait}: the species traits cost more than its {points} trait points and {picks} trait picks.")
        total, count = spent()
        problems = []
        if total > points:
            problems.append(f"The species traits cost {total} trait points, and the species has {points}.")
        if count > picks:
            problems.append(f"The species has {count} traits that take a trait pick, and it can take {picks}.")
        if problems:
            self.note(" ".join(problems) + " Change the traits in the game's empire designer before you play this design.", always=True)

    def _species_names(self, cls: str, index: int) -> SpeciesName:
        """Game names for a new species of the class: its own, else its archetype's, else any."""
        names = self.playset.species_names
        archetype = self.playset.classes[cls].archetype
        same = [key for key in names if self.playset.classes.get(key, SpeciesClass("", (), "")).archetype == archetype]
        for key in (cls, *same, *names):
            if names.get(key):
                found = names[key][min(index, len(names[key]) - 1)]
                if found.name_list in self.playset.name_lists:
                    return found
                return SpeciesName(found.name, found.plural, found.planet, found.system, self._name_list())
        return SpeciesName("", "", "", "", self._name_list())

    def _name_list(self) -> str:
        default = (self.playset.default.first_block("species") or Block()).first_scalar("name_list", "")
        return default if default in self.playset.name_lists else min(self.playset.name_lists, default="")

    def _trait_problem(self, trait: str, archetype: str, needed: set[str]) -> str:
        traits = self.playset.traits
        rules = traits.get(trait)
        build = self.build
        ethics = set(build["ethics"])
        if rules is None:
            return "the playset has no such trait"
        if self.portrait not in rules.portraits:
            if rules.archetypes is not None and archetype not in rules.archetypes:
                return f"it does not allow the {archetype} archetype"
            if rules.classes is not None and self.cls not in rules.classes:
                return f"it does not allow the {self.cls} species class"
        opposite = next((other for other in sorted(needed) if other in rules.opposites or trait in traits.get(other, TraitRules()).opposites), "")
        if opposite:
            return f"it is the opposite of {opposite}, which the build needs"
        if (rules.origins is not None and build["origin"] not in rules.origins) or build["origin"] in rules.forbidden_origins:
            return f"it does not allow the origin {build['origin']}"
        if rules.civics is not None and not rules.civics & set(build["civics"]):
            return "it needs a civic the build does not have"
        if rules.forbidden_civics & set(build["civics"]):
            return "it does not allow the build's civics"
        if (rules.ethics is not None and not rules.ethics & ethics) or rules.forbidden_ethics & ethics:
            return "it does not allow the build's ethics"
        if rules.planets is not None and self._colony() not in rules.planets:
            return "it does not allow the homeworld class"
        return ""

    def _colony(self) -> str:
        """The planet class of the starting colony: the origin's, else the first civic's, else the design's."""
        chosen = self.design.first_scalar("planet_class", "")
        if self.nomadic:
            return chosen
        return next((pick.colony for pick in self.picks if pick.colony), chosen)

    def government_fields(self) -> None:
        design, build, playset = self.design, self.build, self.playset
        _put(design, "authority", build["authority"], DESIGN_ORDER)
        # The game works out the government from the authority, the ethics and the civics, and
        # writes an empty one for some designs itself.
        kept = design.first_scalar("government", "")
        government = self.government if self.government in playset.governments else kept if kept in playset.governments else ""
        _put(design, "government", government, DESIGN_ORDER)
        _put_all(design, "ethic", build["ethics"], DESIGN_ORDER)
        _put(design, "civics", Block([_item(civic) for civic in build["civics"]]), DESIGN_ORDER)
        _put(design, "origin", build["origin"], DESIGN_ORDER)
        needs = {pick.nomadic for pick in self.picks if pick.nomadic is not None}
        nomadic = True if True in needs else False if False in needs else design.first_scalar("is_nomadic") == "yes"
        _put(design, "is_nomadic", _word("yes" if nomadic else "no"), DESIGN_ORDER)
        self.nomadic = nomadic

    def homeworld(self) -> None:
        design, build, playset = self.design, self.build, self.playset
        climates = playset.climates
        current = design.first_scalar("planet_class", "")
        default_planet = playset.default.first_scalar("planet_class", "")
        climate = climates.get(current)
        if self.nomadic:
            # A nomadic empire starts on an arkship, a class without a climate.
            planet = current if self.was_nomadic and current in climates else "pc_ark"
        else:
            sources = [playset.classes[self.cls], *self.picks]
            removed = {p for source in sources for p in source.removed_planets}
            added = [p for source in sources for p in source.added_planets]
            # The designer fixes the homeworld choice to a planet preference it offers, read from the
            # origin, then from the first civic that sets one.
            setter = next((key for key, pick in zip(self.pick_keys, self.picks) if pick.preference), "")
            preferred = playset.picks[setter].preference if setter else ""

            def possible(planet: str) -> bool:
                # Without a pick's preference, the homeworld class is the species' preference.
                return planet not in removed and bool(preferred or not self.blocker("preferred_planet_class", {planet}))

            allowed = [p for p in playset.home_planets if possible(p)] + [p for p in added if p not in playset.home_planets and possible(p)]
            # A class without a climate, such as an origin's, stays while the origin does.
            fits = current in climates and possible(current) and (climate == build["climate"] or climate not in CLIMATES)
            # The chosen class counts while the build keeps its climate.
            chosen = build["planet"]
            if climates.get(chosen) in CLIMATES and climates[chosen] != build["climate"]:
                chosen = ""
            if preferred in allowed:
                planet = preferred
                if current and current != planet:
                    self.note(f"Set the homeworld class to {planet}, the planet preference of {setter}.")
            elif chosen in allowed:
                planet = chosen
                if current and current != planet:
                    self.note(f"Set the homeworld class to {planet}, the chosen homeworld.")
            elif fits and (current in allowed or not (self.origin_changed or self.was_nomadic)):
                planet = current
            else:
                fitting = [p for p in allowed if climates.get(p) == build["climate"]]
                planet = default_planet if default_planet in (fitting or allowed) else next(iter(fitting or allowed), default_planet)
                if chosen and chosen != planet:
                    self.note(f"Set the homeworld class to {planet}: the species type and the picks do not allow {chosen}.", always=True)
                elif not fitting:
                    self.note(f"Set the homeworld class to {planet}: the species type and the picks allow no {build['climate']} homeworld.", always=True)
                elif current:
                    self.note(f"Set the homeworld class to {planet} for the {build['climate']} climate.")
        _put(design, "planet_class", planet, DESIGN_ORDER)

        initializer = design.first_scalar("initializer", "") if self.source is not None else ""
        origin = playset.picks.get(build["origin"], Pick())
        # Galaxy generation skips nomad initializers for a settled empire.
        offered = [key for key in origin.initializers if key in playset.initializers and (self.nomadic or "nomad" not in key)]
        if self.origin_changed or self.nomadic != self.was_nomadic or (initializer and initializer not in playset.initializers):
            initializer = offered[0] if offered else ""
        _put(design, "initializer", initializer, DESIGN_ORDER)
        names = self._species_names(self.cls, 0)
        for key, value in (("planet_name", names.planet), ("system_name", names.system)):
            if design.first(key) is None:
                _put(design, key, _text(value or self.name, literal=not value), DESIGN_ORDER)
        ship_size = design.first_scalar("ship_size", "")
        if ship_size not in playset.ship_sizes:
            fallback = playset.default.first_scalar("ship_size", "")
            if ship_size:
                self.note(f"Replaced the ship size {ship_size}: the playset has no such ship size.")
            _put(design, "ship_size", fallback, DESIGN_ORDER)

    def looks(self) -> None:
        design, playset = self.design, self.playset
        origin = playset.picks.get(self.build["origin"], Pick())
        cultures = playset.cultures
        class_culture = playset.classes[self.cls].culture
        default_culture = next((c for c in (class_culture, playset.default.first_scalar("graphical_culture", "")) if c in cultures), cultures[0] if cultures else "")
        # Picks can ask for a ship set, such as a biological one.
        ships = [c for c in cultures if not self.blocker("graphical_culture", {c})]
        default_ships = default_culture if default_culture in ships else next(iter(ships), default_culture)
        for key in ("graphical_culture", "city_graphical_culture"):
            value = design.first_scalar(key, "")
            if key == "city_graphical_culture" and self.origin_changed and origin.city in cultures:
                value = origin.city
            fallback = default_ships if key == "graphical_culture" else default_culture
            if value not in cultures:
                if value:
                    self.note(f"Replaced the {key.replace('_', ' ')} {value}: the playset has no such culture.")
                value = fallback
            elif key == "graphical_culture" and (blocker := self.blocker(key, {value})):
                self.note(f"Set the graphical culture to {fallback}: {blocker} does not allow the ship set {value}.")
                value = fallback
            _put(design, key, value, DESIGN_ORDER)

        default_room, rooms = playset.rooms
        room = design.first_scalar("room", "")
        if self.origin_changed and origin.room in rooms:
            room = origin.room
        if room not in rooms:
            if room:
                self.note(f"Replaced the room {room}: the playset has no such room.")
            room = default_room if default_room in rooms else (playset.default.first_scalar("room", "") or default_room)
        _put(design, "room", room, DESIGN_ORDER)

        if self.origin_changed and origin.portrait in playset.portraits(self.cls):
            species = design.first_block("species")
            _put(species, "portrait", origin.portrait, SPECIES_ORDER)

        voice = design.first_scalar("advisor_voice_type")
        if voice is not None and voice not in playset.voices:
            self.note(f"Removed the advisor voice {voice}: the playset has no such voice.")
            _drop(design, "advisor_voice_type")

    def ruler(self) -> None:
        design, playset = self.design, self.playset
        portrait = design.first_block("species").first_scalar("portrait", "")
        ruler = design.first_block("ruler")
        default = playset.default.first_block("ruler") or Block()
        if ruler is None:
            ruler = Block()
            lists = (design.first_block("species").first_scalar("name_list", ""), self._name_list())
            name, gender = next((found for found in map(playset.ruler_name, lists) if found[0] is not None), (None, ""))
            _put(ruler, "gender", _word(gender or default.first_scalar("gender", "female")), RULER_ORDER)
            _put(ruler, "name", Block([_assign("full_names", name or _text(self.name, literal=True))]), RULER_ORDER)
            for field in ("texture", "evolution_mask", "attachment", "clothes"):
                _put(ruler, field, _word("0"), RULER_ORDER)
            _put(design, "ruler", ruler, DESIGN_ORDER)
        # The ruler belongs to the founder species: it shows the species portrait or one of that group's portraits.
        if ruler.first_scalar("portrait", "") not in playset.portrait_group_members.get(portrait, ()):
            _put(ruler, "portrait", portrait, RULER_ORDER)
        traits = []
        for trait in _items(ruler, "trait"):
            if trait in playset.traits:
                traits.append(trait)
            else:
                self.note(f"Removed the ruler trait {trait}: the playset has no such trait.")
        _put_all(ruler, "trait", traits, RULER_ORDER)
        leader_class = ruler.first_scalar("leader_class", "")
        if leader_class not in playset.leader_classes:
            fallback = default.first_scalar("leader_class", "official")
            if leader_class:
                self.note(f"Replaced the ruler class {leader_class}: the playset has no such leader class.")
            _put(ruler, "leader_class", fallback, RULER_ORDER)

    def flags(self) -> None:
        design, playset = self.design, self.playset
        default = playset.default.first_block("empire_flag") or Block()
        flag = design.first_block("empire_flag")
        if flag is None:
            flag = Block()
            for part in ("icon", "background"):
                source = default.first_block(part) or Block()
                flag.entries.append(_assign(part, Block([
                    _assign("category", source.first_scalar("category", "")),
                    _assign("file", source.first_scalar("file", "")),
                    _assign("scenario", _word("no")),
                ])))
            colors = list(_items(default.first_block("colors")))
            flag.entries.append(_assign("colors", Block([_item(c) for c in colors + ["null"] * (6 - len(colors))])))
            _put(design, "empire_flag", flag, DESIGN_ORDER)
        for part in ("icon", "background"):
            image = flag.first_block(part)
            if image is None:
                continue
            path = f"{image.first_scalar('category', '')}/{image.first_scalar('file', '')}"
            if path.casefold() not in playset.flags:
                fallback = default.first_block(part) or Block()
                self.note(f"Replaced the flag {part} {path}: the playset has no such image.")
                _put(image, "category", fallback.first_scalar("category", ""), ("category", "file", "scenario"))
                _put(image, "file", fallback.first_scalar("file", ""), ("category", "file", "scenario"))
        colors = flag.first_block("colors")
        if colors is not None:
            for entry in colors.entries:
                if isinstance(entry.value, Scalar) and entry.value.value not in playset.colors and entry.value.value != "null":
                    self.note(f"Replaced the flag color {entry.value.value}: the playset has no such color.")
                    entry.value = _scalar("null")


def to_design(build: dict, name: str, playset: Playset, government: str = "") -> tuple[str, list[str]]:
    """The design text of a build, with "\n" line ends, and notes on the values the export changed.

    `build` holds the fields check_build returns. `government` is the government the planner
    computed for the build, or "" to keep the design's own."""
    export = _Export(build, name, playset, government)
    return export.run(), export.notes


# --- Writing the designs file -------------------------------------------------------------------

_write_lock = threading.Lock()


def backup_path(path: Path, now: datetime) -> Path:
    stamp = now.strftime("%Y%m%d-%H%M%S")
    candidate = path.with_name(f"{path.name}.planner-{stamp}.bak")
    n = 2
    while candidate.exists():
        candidate = path.with_name(f"{path.name}.planner-{stamp}-{n}.bak")
        n += 1
    return candidate


def append(path: Path, build: dict, name: str, playset: Playset, government: str = "") -> dict:
    """Adds the build as a new design at the end of the designs file.

    The file is copied to a timestamped backup next to it first. The new file is written to a
    temporary file and renamed over the old one, so a reader sees the old file or the new one."""
    name = clean_name(name)
    if not name:
        raise DesignError("The design needs a name.")
    with _write_lock:
        original = path.read_bytes() if path.exists() else b""
        designs = read_designs(original.decode("utf-8-sig", errors="replace"))
        final = unique_name(name, (design.name for design in designs))
        body, notes = to_design(check_build(build), final, playset, government)
        newline = "\n" if original and b"\r\n" not in original else "\r\n"
        addition = (body + "\n").replace("\n", newline).encode("utf-8")
        if original and not original.endswith(b"\n"):
            addition = newline.encode() + addition
        backup = None
        try:
            if path.exists():
                backup = backup_path(path, datetime.now())
                shutil.copy2(path, backup)
            descriptor, temporary = tempfile.mkstemp(dir=path.parent, prefix=f"{path.name}.", suffix=".tmp")
            try:
                with os.fdopen(descriptor, "wb") as output:
                    output.write(original + addition)
                    output.flush()
                    os.fsync(output.fileno())
                os.replace(temporary, path)
            except BaseException:
                Path(temporary).unlink(missing_ok=True)
                raise
        except OSError as exc:
            raise DesignError(f"Could not write {path}: {exc.strerror or exc}") from exc
    return {"name": final, "file": str(path), "backup": str(backup) if backup else None, "notes": notes}
