"""Stellaris localization loading and Markdown-oriented rendering."""

from __future__ import annotations

from dataclasses import dataclass
from pathlib import Path
import re
from typing import Callable, Iterable


_ENTRY_RE = re.compile(r'^\s*([^\s:#][^:]*)\s*:\s*(\d*)\s*"(.*)"\s*$')
_REFERENCE_RE = re.compile(r"\$([A-Za-z0-9_.-]+)\$")
_MISSING_OPEN_REFERENCE_RE = re.compile(r"(?<![$A-Za-z0-9_])(r_[A-Za-z0-9_.-]+)\$")
_MISMATCHED_RESOURCE_REFERENCE_RE = re.compile(r"\$(r_[A-Za-z0-9_.-]+)£")
_ICON_RE = re.compile(r"£([A-Za-z0-9_.-]+)£")
_COLOR_RE = re.compile(r"§.")
_CONCEPT_WITH_LABEL_RE = re.compile(
    r"\['([^']+)'\s*,\s*(?:\$([A-Za-z0-9_.-]+)\$|'([^']*)'|\"([^\"]*)\"|([^\]\n$£\[]+))\]"
)
_CONCEPT_RE = re.compile(r"\['([^']+)'\]")
_DYNAMIC_NAME_RE = re.compile(r"\[([A-Za-z0-9_]+)\.GetName(Plural)?\]")
_DYNAMIC_ICON_RE = re.compile(r"\[[A-Za-z0-9_]+\.GetIcon\]")
_GENERIC_DYNAMIC_RE = re.compile(r"\[Get([A-Za-z0-9_]+)\]")


@dataclass(frozen=True, slots=True)
class LocOccurrence:
    key: str
    value: str
    source: str
    line: int
    layer: str


class LocalizationCatalog:
    def __init__(self) -> None:
        self.occurrences: list[LocOccurrence] = []
        self.values: dict[str, LocOccurrence] = {}
        self.by_key: dict[str, list[LocOccurrence]] = {}
        self.warnings: list[str] = []

    def add_file(self, path: Path, source: str, layer: str) -> None:
        try:
            lines = path.read_text(encoding="utf-8-sig", errors="replace").splitlines()
        except OSError as exc:
            self.warnings.append(f"Could not read localization {source}: {exc}")
            return
        for line_number, line in enumerate(lines, 1):
            match = _ENTRY_RE.match(line)
            if not match:
                continue
            key = match.group(1).strip()
            value = match.group(3)
            occurrence = LocOccurrence(key, value, source, line_number, layer)
            self.occurrences.append(occurrence)
            self.by_key.setdefault(key, []).append(occurrence)
            self.values[key] = occurrence

    def add_tree(self, root: Path, language: str, layer: str, source_prefix: str) -> None:
        language_folder = root / "localisation" / language
        if language_folder.exists():
            for path in sorted(language_folder.rglob(f"*_l_{language}.yml")):
                relative = path.relative_to(root).as_posix()
                self.add_file(path, f"{source_prefix}:{relative}", layer)

    def add_mod_tree(self, root: Path, language: str = "english") -> None:
        regular: list[Path] = []
        replacement: list[Path] = []
        loc_root = root / "localisation"
        if not loc_root.exists():
            return
        for path in sorted(loc_root.rglob(f"*_l_{language}.yml")):
            if "replace" in path.relative_to(loc_root).parts:
                replacement.append(path)
            else:
                regular.append(path)
        for layer, paths in (("mod", regular), ("mod-replace", replacement)):
            for path in paths:
                self.add_file(path, path.relative_to(root).as_posix(), layer)

    def get(self, key: str, default: str | None = None) -> str | None:
        occurrence = self.values.get(key)
        return occurrence.value if occurrence else default

    def occurrence(self, key: str) -> LocOccurrence | None:
        return self.values.get(key)

    def duplicates(self, *, mod_only: bool = True) -> dict[str, list[LocOccurrence]]:
        duplicate_map: dict[str, list[LocOccurrence]] = {}
        for key, items in self.by_key.items():
            relevant = [item for item in items if item.layer.startswith("mod")] if mod_only else items
            if len(relevant) > 1:
                duplicate_map[key] = relevant
        return duplicate_map

    def references(self, key: str, recursive: bool = True) -> set[str]:
        found: set[str] = set()
        visited: set[str] = set()

        def visit(current: str) -> None:
            if current in visited:
                return
            visited.add(current)
            raw = self.get(current, "") or ""
            for referenced in _REFERENCE_RE.findall(raw):
                found.add(referenced)
                if recursive and referenced in self.values:
                    visit(referenced)
            for icon in _ICON_RE.findall(raw):
                found.add(icon)

        visit(key)
        return found

    def resolve_plain(self, key: str, fallback: str | None = None) -> str:
        return self._render_key(key, link_for=None, stack=(), fallback=fallback)

    def render_markdown(
        self,
        key: str,
        link_for: Callable[[str, str], str | None] | None = None,
        fallback: str | None = None,
    ) -> str:
        return self._render_key(key, link_for=link_for, stack=(), fallback=fallback)

    def _render_key(
        self,
        key: str,
        *,
        link_for: Callable[[str, str], str | None] | None,
        stack: tuple[str, ...],
        fallback: str | None,
    ) -> str:
        if key in stack:
            return f"`{key}`"
        raw = self.get(key)
        if raw is None:
            return fallback if fallback is not None else humanize_identifier(key)
        return self._render_text(raw, link_for=link_for, stack=stack + (key,))

    def _render_text(
        self,
        text: str,
        *,
        link_for: Callable[[str, str], str | None] | None,
        stack: tuple[str, ...],
    ) -> str:
        # Common Stellaris indentation macros are more legible as ordinary
        # Markdown line breaks.  Resolve them before generic $key$ expansion.
        text = text.replace("$TABBED_NEW_LINE$", "\n").replace("$NEW_LINE$", "\n")
        text = text.replace("$t$", "").replace("\\n", "\n")

        def concept_with_label(match: re.Match[str]) -> str:
            concept = match.group(1)
            label_key = match.group(2)
            label = match.group(3) or match.group(4)
            if label is None and match.group(5) is not None:
                label = match.group(5).strip()
            if label_key:
                label = self._render_key(label_key, link_for=None, stack=stack, fallback=label_key)
            if label is None:
                label = self._render_key(concept, link_for=None, stack=stack, fallback=concept)
            linked = link_for(concept, label) if link_for else None
            return linked or label

        text = _CONCEPT_WITH_LABEL_RE.sub(concept_with_label, text)

        def concept(match: re.Match[str]) -> str:
            concept_key = match.group(1)
            label = self._render_key(concept_key, link_for=None, stack=stack, fallback=concept_key)
            linked = link_for(concept_key, label) if link_for else None
            return linked or label

        text = _CONCEPT_RE.sub(concept, text)

        def reference(match: re.Match[str]) -> str:
            referenced = match.group(1)
            if referenced in {"t", "TABBED_NEW_LINE", "NEW_LINE"}:
                return "\n" if referenced != "t" else ""
            label = self._render_key(
                referenced,
                link_for=None,
                stack=stack,
                fallback=humanize_identifier(referenced),
            )
            linked = link_for(referenced, label) if link_for else None
            return linked or label

        # A few localization entries in the wild omit the opening '$' from a
        # resource reference (for example, ``r_energy$``).  Recover those
        # without changing correctly delimited ``$r_energy$`` references.
        text = _MISSING_OPEN_REFERENCE_RE.sub(reference, text)
        text = _MISMATCHED_RESOURCE_REFERENCE_RE.sub(reference, text)

        # Expand a few rounds because replacement values may contain further
        # localization references.  Cycle detection in _render_key prevents
        # infinite recursion.
        for _ in range(8):
            rendered = _REFERENCE_RE.sub(reference, text)
            if rendered == text:
                break
            text = rendered

        def dynamic_name(match: re.Match[str]) -> str:
            object_id = match.group(1)
            plural = bool(match.group(2))
            loc_key = f"job_{object_id}{'_plural' if plural else ''}"
            return self._render_key(loc_key, link_for=link_for, stack=stack, fallback=object_id)

        text = _DYNAMIC_NAME_RE.sub(dynamic_name, text)
        text = _DYNAMIC_ICON_RE.sub("", text)

        def generic_dynamic(match: re.Match[str]) -> str:
            token = match.group(1)
            known = {
                "AlloyProducer": "Alloy Producers",
                "CatalyticMineralsOrFood": "Minerals or Food",
                "PriestPlural": "Priests",
                "Researcher": "Researcher",
            }
            if token in known:
                return known[token]
            if token.endswith("Icon"):
                return ""
            plural = token.endswith("Plural")
            if plural:
                token = token.removesuffix("Plural")
            label = re.sub(r"(?<=[a-z0-9])(?=[A-Z])", " ", token).strip()
            if plural and label and not label.endswith("s"):
                label += "s"
            return label

        text = _GENERIC_DYNAMIC_RE.sub(generic_dynamic, text)
        text = _ICON_RE.sub("", text)
        text = _COLOR_RE.sub("", text)
        text = text.replace("\u00a0", " ")
        text = re.sub(r"[ \t]+\n", "\n", text)
        text = re.sub(r"\n[ \t]+", "\n", text)
        text = re.sub(r"[ \t]{2,}", " ", text)
        text = re.sub(r"\n{3,}", "\n\n", text)
        return text.strip().strip('"')


def humanize_identifier(identifier: str) -> str:
    value = identifier
    for prefix in (
        "civic_tooltip_",
        "civic_",
        "job_",
        "origin_",
        "building_",
        "district_",
        "zone_",
        "tech_",
        "concept_",
    ):
        if value.startswith(prefix):
            value = value[len(prefix) :]
            break
    for suffix in ("_effect_desc", "_effects", "_desc", "_plural", "_with_icon"):
        if value.endswith(suffix):
            value = value[: -len(suffix)]
            break
    return " ".join(piece.capitalize() for piece in value.replace("-", "_").split("_") if piece)


def extract_entity_tokens(text: str) -> set[str]:
    """Return job/civic/origin identifiers mentioned by raw localization."""

    tokens: set[str] = set()
    for value in _REFERENCE_RE.findall(text):
        tokens.add(value)
    for value in _ICON_RE.findall(text):
        tokens.add(value)
    for value in re.findall(r"\b(?:civic|job|origin)_[A-Za-z0-9_]+\b", text):
        tokens.add(value)
    return tokens


def load_catalog(
    mod_root: Path,
    game_root: Path | None,
    language: str = "english",
) -> LocalizationCatalog:
    catalog = LocalizationCatalog()
    if game_root:
        catalog.add_tree(game_root, language, "vanilla", "vanilla")
    catalog.add_mod_tree(mod_root, language)
    return catalog
