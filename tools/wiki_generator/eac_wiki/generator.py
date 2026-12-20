"""High-level orchestration for the playset wiki build."""

from __future__ import annotations

from collections import Counter, defaultdict
import json
import os
from pathlib import Path
import struct
from typing import Any, Sequence

from .clausewitz import Block
from .extract import extract_definitions, read_support_definitions
from .gamefiles import GameFiles
from .localization import LocalizationCatalog, humanize_identifier, load_catalog
from .model import BuildReport, Definition, ExtractionResult, Relation, SourceRef
from .playset import Mod
from .relationships import (
    infer_relationships,
    relationships_by_civic,
    relationships_by_target,
)
from .render import (
    BEGIN_MARKER,
    END_MARKER,
    EntityLinker,
    civic_link,
    civic_name,
    generated_document,
    job_link,
    job_name,
    render_base,
    render_css,
    render_civic_page,
    render_home,
    render_index,
    render_job_page,
    render_variant_index,
    render_variant_page,
    variant_link,
    variant_name,
    wikilink_targets,
)


GENERATOR_VERSION = "0.2.3"
DEFAULT_SUPPORT_FOLDERS = [
    "common/buildings",
    "common/districts",
    "common/zones",
    "common/technology",
    "common/technologies",
    "common/deposits",
    "common/planetary_features",
]


def _default_game_root() -> Path | None:
    configured = os.environ.get("STELLARIS_GAME_ROOT")
    candidates = [
        Path(configured) if configured else None,
        Path(r"C:\Program Files (x86)\Steam\steamapps\common\Stellaris"),
        Path(r"C:\Program Files\Steam\steamapps\common\Stellaris"),
    ]
    for candidate in candidates:
        if candidate and (candidate / "common" / "pop_jobs").exists():
            return candidate.resolve()
    return None


def _load_config(repo_root: Path, config_path: Path | None) -> dict[str, Any]:
    path = config_path or repo_root / "tools" / "wiki_generator" / "config.json"
    if not path.exists():
        return {}
    data = json.loads(path.read_text(encoding="utf-8"))
    if not isinstance(data, dict):
        raise ValueError(f"Generator config must be a JSON object: {path}")
    return data


def _game_version(game_root: Path | None) -> str:
    if not game_root:
        return "unavailable"
    launcher = game_root / "launcher-settings.json"
    if launcher.exists():
        try:
            data = json.loads(launcher.read_text(encoding="utf-8-sig"))
            for key in ("rawVersion", "version"):
                if data.get(key):
                    return str(data[key])
        except (OSError, json.JSONDecodeError):
            pass
    return "unknown"


def _clone_reference(definition: Definition, source_type: str = "vanilla-reference") -> Definition:
    return Definition(
        id=definition.id,
        kind=definition.kind,
        block=definition.block,
        source=definition.source,
        source_type=source_type,
        occurrences=list(definition.occurrences),
    )


def _placeholder(identifier: str, kind: str) -> Definition:
    source = SourceRef(f"unresolved:{identifier}", 1, 1, "reference")
    return Definition(
        identifier,
        kind,
        Block([], 1, 1, source.path),
        source,
        source_type="unresolved-reference",
        occurrences=[source],
    )


class WikiGenerator:
    """Generate a deterministic, regenerable Obsidian vault."""

    def __init__(
        self,
        repo_root: Path,
        *,
        mods: Sequence[Mod] = (),
        config_path: Path | None = None,
        game_root: Path | None = None,
        output_root: Path | None = None,
        language: str | None = None,
    ) -> None:
        self.repo_root = repo_root.resolve()
        config = _load_config(self.repo_root, config_path)
        configured_game = config.get("game_root")
        self.game_root = (
            game_root.resolve()
            if game_root
            else Path(configured_game).resolve()
            if configured_game
            else _default_game_root()
        )
        configured_output = config.get("output_root", "wiki")
        self.output_root = (
            output_root.resolve()
            if output_root
            else (self.repo_root / configured_output).resolve()
        )
        self.language = language or config.get("language", "english")
        self.include_indirect = bool(config.get("include_indirect_relationships", True))
        self.manual_path = self.repo_root / config.get(
            "manual_relationships", "tools/wiki_generator/manual_relationships.json"
        )
        self.mods = list(mods)
        self.files = GameFiles(self.game_root, self.mods)
        self.report = BuildReport()
        self.icon_files: set[str] = set()

    def _prepare_entities(
        self,
        extraction: ExtractionResult,
        relations: list[Relation],
    ) -> tuple[dict[str, Definition], dict[str, Definition]]:
        civics = dict(extraction.civics)
        jobs = dict(extraction.jobs)
        for relation in relations:
            if relation.civic_id not in civics:
                vanilla = extraction.vanilla_civics.get(relation.civic_id)
                civics[relation.civic_id] = (
                    _clone_reference(vanilla) if vanilla else _placeholder(relation.civic_id, "civic")
                )
            if relation.target_kind == "job" and relation.target_id not in jobs:
                vanilla = extraction.vanilla_jobs.get(relation.target_id)
                jobs[relation.target_id] = (
                    _clone_reference(vanilla) if vanilla else _placeholder(relation.target_id, "job")
                )
        return civics, jobs

    def _loc_missing(
        self,
        catalog: LocalizationCatalog,
        civics: dict[str, Definition],
        jobs: dict[str, Definition],
        extraction: ExtractionResult,
    ) -> None:
        for identifier in sorted(civics):
            if catalog.get(identifier) is None:
                self.report.missing_localization.append(f"civic name: {identifier}")
        for identifier in sorted(jobs):
            if catalog.get(f"job_{identifier}") is None and catalog.get(identifier) is None:
                self.report.missing_localization.append(f"job name: {identifier}")
        for variant in extraction.variants.values():
            key = variant.name_key if variant.name_key.startswith("job_") else f"job_{variant.name_key}"
            if catalog.get(key) is None and catalog.get(variant.name_key) is None:
                self.report.missing_localization.append(f"job variant name: {variant.uid}")

    def _icon_source(
        self,
        kind: str,
        identifier: str,
        definition: Definition | None = None,
        variant: object | None = None,
    ) -> Path | None:
        relative_candidates: list[str] = []
        if kind == "civic" and definition:
            explicit = definition.block.first_scalar("icon")
            if explicit and explicit.lower().endswith(".dds"):
                relative_candidates.append(explicit.lstrip("/\\"))
            relative_candidates.append(f"gfx/interface/icons/governments/civics/{identifier}.dds")
        elif kind in {"job", "job_variant"}:
            icon_id = identifier
            if kind == "job" and definition:
                swap_data = definition.block.first_block("swappable_data")
                default = swap_data.first_block("default") if swap_data else None
                if default and default.first_scalar("icon"):
                    icon_id = default.first_scalar("icon") or identifier
            elif kind == "job_variant" and variant is not None:
                icon_id = getattr(variant, "block").first_scalar("icon", identifier) or identifier
            icon_ids = [icon_id]
            if kind == "job_variant" and variant is not None:
                if icon_id.endswith("_pirate"):
                    icon_ids.append(icon_id.removesuffix("_pirate"))
                icon_ids.append(getattr(variant, "base_job"))
            for candidate_id in dict.fromkeys(icon_ids):
                if (
                    candidate_id.lower().endswith(".dds")
                    or "/" in candidate_id
                    or "\\" in candidate_id
                ):
                    relative_candidates.append(candidate_id.lstrip("/\\"))
                    continue
                relative_candidates.extend(
                    [
                        f"gfx/interface/icons/jobs/job_{candidate_id}.dds",
                        f"gfx/interface/icons/jobs/{candidate_id}.dds",
                    ]
                )
            relative_candidates.append("gfx/interface/icons/jobs/default.dds")

        for relative in relative_candidates:
            if found := self.files.find(relative):
                return found.path
        return None

    def _convert_icon(
        self,
        kind: str,
        identifier: str,
        *,
        definition: Definition | None = None,
        variant: object | None = None,
    ) -> str | None:
        source = self._icon_source(kind, identifier, definition, variant)
        if source is None:
            self.report.missing_icons.append(f"{kind}: {identifier}")
            return None
        folder = {
            "civic": "Civics",
            "job": "Jobs",
            "job_variant": "Job Variants",
        }[kind]
        # Keep every attachment in a normal vault folder. Dot-prefixed cache
        # folders are implementation details in Obsidian and make otherwise
        # valid embeds difficult to browse or resolve from the UI.
        relative = f"Assets/Icons/{folder}/{identifier}.png"
        destination = self.output_root / relative
        destination.parent.mkdir(parents=True, exist_ok=True)
        try:
            from PIL import Image

            try:
                with Image.open(source) as image:
                    converted = image.convert("RGBA")
            except NotImplementedError:
                converted = self._decode_uncompressed_dx10_dds(source, Image)
            converted.save(destination, format="PNG", optimize=False)
        except (ImportError, NotImplementedError, OSError, ValueError) as exc:
            self.report.warnings.append(f"Could not convert icon {source}: {exc}")
            return None
        self.icon_files.add(relative)
        return relative

    @staticmethod
    def _decode_uncompressed_dx10_dds(source: Path, image_module: object) -> object:
        """Decode the BGRA8 sRGB DDS variant used by two civic icons.

        Pillow intentionally rejects DXGI format 91 even though its payload is
        ordinary uncompressed BGRA pixels. Only that exact format is handled
        here; compressed or unfamiliar DDS variants remain explicit warnings.
        """

        data = source.read_bytes()
        if len(data) < 148 or data[:4] != b"DDS " or data[84:88] != b"DX10":
            raise NotImplementedError("unsupported DDS layout")
        height = struct.unpack_from("<I", data, 12)[0]
        width = struct.unpack_from("<I", data, 16)[0]
        pitch = struct.unpack_from("<I", data, 20)[0]
        dxgi_format = struct.unpack_from("<I", data, 128)[0]
        if dxgi_format != 91:
            raise NotImplementedError(f"unsupported DXGI format {dxgi_format}")
        row_size = width * 4
        pitch = max(pitch, row_size)
        payload = data[148:]
        if len(payload) < pitch * height:
            raise ValueError("truncated BGRA8 DDS payload")
        tightly_packed = b"".join(
            payload[row * pitch : row * pitch + row_size] for row in range(height)
        )
        return image_module.frombytes("RGBA", (width, height), tightly_packed, "raw", "BGRA")

    def _icon_map(
        self,
        civics: dict[str, Definition],
        jobs: dict[str, Definition],
        extraction: ExtractionResult,
    ) -> dict[tuple[str, str], str]:
        icons: dict[tuple[str, str], str] = {}
        for identifier, definition in sorted(civics.items()):
            icon = self._convert_icon("civic", identifier, definition=definition)
            if icon:
                icons[("civic", identifier)] = icon
        for identifier, definition in sorted(jobs.items()):
            icon = self._convert_icon("job", identifier, definition=definition)
            if icon:
                icons[("job", identifier)] = icon
        for uid, variant in sorted(extraction.variants.items()):
            icon = self._convert_icon("job_variant", uid, variant=variant)
            if icon:
                icons[("job_variant", uid)] = icon
        return icons

    def _existing_suffix(self, path: Path) -> str | None:
        if not path.exists():
            return None
        existing = path.read_text(encoding="utf-8", errors="replace")
        if BEGIN_MARKER not in existing or END_MARKER not in existing:
            return "__PROTECTED__"
        return existing.split(END_MARKER, 1)[1]

    def _write_markdown(self, relative: str, content: str) -> bool:
        path = self.output_root / relative
        suffix = self._existing_suffix(path)
        if suffix == "__PROTECTED__":
            self.report.protected_files.append(relative)
            return False
        if suffix is not None:
            prefix = content.split(END_MARKER, 1)[0] + END_MARKER
            content = prefix + suffix
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(content.replace("\r\n", "\n"), encoding="utf-8", newline="\n")
        self.report.generated_files.append(relative)
        return True

    def _write_raw(self, relative: str, content: str) -> None:
        path = self.output_root / relative
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(content.replace("\r\n", "\n"), encoding="utf-8", newline="\n")
        self.report.generated_files.append(relative)

    def _old_manifest_files(self) -> set[str]:
        path = self.output_root / ".eac-wiki-manifest.json"
        if not path.exists():
            return set()
        try:
            data = json.loads(path.read_text(encoding="utf-8"))
            return set(data.get("files", []))
        except (OSError, json.JSONDecodeError, TypeError):
            self.report.warnings.append("Existing manifest could not be read; stale-file audit skipped.")
            return set()

    def _predict_protected(self, markdown: dict[str, str]) -> None:
        for relative in markdown:
            path = self.output_root / relative
            if not path.exists():
                continue
            existing = path.read_text(encoding="utf-8", errors="replace")
            if BEGIN_MARKER not in existing or END_MARKER not in existing:
                self.report.protected_files.append(relative)

    def _audit_links(
        self,
        markdown: dict[str, str],
        raw_files: dict[str, str],
    ) -> None:
        expected: set[str] = set()
        for relative in markdown:
            expected.add(relative.removesuffix(".md"))
            expected.add(relative)
        expected.update(raw_files)
        expected.update(self.icon_files)
        expected.update({"Reports/Generation Report", "Reports/Generation Report.md"})
        for source, content in markdown.items():
            for target in wikilink_targets(content):
                normalized = target.strip().lstrip("/")
                if normalized not in expected and f"{normalized}.md" not in expected:
                    self.report.unresolved_links.append(f"{source} -> {target}")
        self.report.unresolved_links = sorted(set(self.report.unresolved_links))

    def _report_markdown(
        self,
        extraction: ExtractionResult,
        catalog: LocalizationCatalog,
        relations: list[Relation],
        civics: dict[str, Definition],
        jobs: dict[str, Definition],
    ) -> str:
        confidence = Counter(relation.confidence for relation in relations)
        kinds = Counter(relation.relation for relation in relations)
        missing_jobs = {
            r.target_id for r in relations if r.target_kind == "job" and r.target_id not in jobs
        }
        missing_variants = {
            r.target_id for r in relations
            if r.target_kind == "job_variant" and r.target_id not in extraction.variants
        }
        duplicate_definition_count = sum(
            len(items) for items in extraction.duplicates.values()
        )
        loc_duplicates = catalog.duplicates(mod_only=True)
        properties = {
            "entity_type": "report",
            "name": "Generation Report",
            "game_version": _game_version(self.game_root),
            "generator_version": GENERATOR_VERSION,
            "tags": ["stellaris", "eac-wiki", "report"],
        }
        parts = [
            "# Generation Report",
            "This report is deterministic and contains no build timestamp.",
            "## Summary",
            "\n".join(
                [
                    f"- Game version: `{_game_version(self.game_root)}`",
                    f"- Playset: {', '.join(f'`{mod.name}`' for mod in self.mods) or 'vanilla only'}",
                    f"- Civics: **{len(civics)}** ({len(extraction.civics)} mod definitions)",
                    f"- Jobs: **{len(jobs)}** ({len(extraction.jobs)} mod definitions)",
                    f"- Job variants: **{len(extraction.variants)}**",
                    f"- Origins excluded from the civic catalog: **{len(extraction.origins)}**",
                    f"- Relationships: **{len(relations)}**",
                    f"- Definition IDs duplicated within the playset mods: **{duplicate_definition_count}**",
                    f"- Localization keys duplicated within the playset mods: **{len(loc_duplicates)}**",
                ]
            ),
            "## Relationship evidence",
            "\n".join(
                [
                    "### By confidence",
                    *[f"- `{key}`: {value}" for key, value in sorted(confidence.items())],
                    "### By relationship",
                    *[f"- `{key}`: {value}" for key, value in sorted(kinds.items())],
                ]
            ),
            "## Acceptance checks",
            "\n".join(
                [
                    f"- Missing job targets: {', '.join(sorted(missing_jobs)) or 'none'}.",
                    f"- Missing variant targets: {', '.join(sorted(missing_variants)) or 'none'}.",
                    f"- {'✅' if not self.report.unresolved_links else '❌'} All generated wikilinks resolve ({len(self.report.unresolved_links)} unresolved).",
                ]
            ),
        ]

        parts.append("## Duplicate definitions")
        if duplicate_definition_count:
            for kind, duplicate_map in extraction.duplicates.items():
                if not duplicate_map:
                    continue
                parts.append(f"### {humanize_identifier(kind)}")
                for identifier, sources in sorted(duplicate_map.items()):
                    locations = ", ".join(f"`{source.location}`" for source in sources)
                    parts.append(f"- `{identifier}` — {locations}; last occurrence wins.")
        else:
            parts.append("_None._")

        parts.append("## Duplicate localization keys")
        if loc_duplicates:
            for key, occurrences in sorted(loc_duplicates.items()):
                locations = ", ".join(
                    f"`{occurrence.source}:{occurrence.line}`" for occurrence in occurrences
                )
                winner = catalog.occurrence(key)
                parts.append(f"- `{key}` — {locations}; `{winner.source}:{winner.line}` wins.")
        else:
            parts.append("_None._")

        for heading, values in (
            ("Parser errors", extraction.parse_errors),
            ("Missing name localization", self.report.missing_localization),
            ("Missing icons", self.report.missing_icons),
            ("Unresolved wikilinks", self.report.unresolved_links),
            ("Protected files not overwritten", sorted(set(self.report.protected_files))),
            ("Stale files retained", self.report.stale_files),
            ("Warnings", [*catalog.warnings, *self.report.warnings]),
        ):
            parts.append(f"## {heading}")
            if values:
                parts.extend(f"- {value}" for value in values)
            else:
                parts.append("_None._")

        parts.extend(
            [
                "## Interpretation",
                "`exact` relations come directly from civic modifiers, job conditions, or resolved swap triggers. "
                "`derived` relations co-occur in a supporting building, district, zone, technology, deposit, or planetary feature. "
                "`textual` relations appear only in localization and are suppressed when the same civic/job pair has mechanical evidence. "
                "Compound swap conditions retain their AND/OR structure; `manual` relations come from the manual override file.",
                "Stale files are reported but never deleted automatically.",
            ]
        )
        return generated_document(properties, "\n\n".join(parts))

    def _guide_markdown(self) -> str:
        properties = {
            "entity_type": "guide",
            "name": "Generation and Maintenance",
            "tags": ["stellaris", "eac-wiki", "guide"],
        }
        body = """# Generation and maintenance

Run from the repository root:

```powershell
python tools/wiki_generator/generate.py
python planner/generate.py
```

Both commands read the game's active playset from `Documents/Paradox Interactive/Stellaris/dlc_load.json`. `--mod-path "<mod name or Workshop id>=<folder>"` loads one playset mod from another folder in its load-order place.

Open `planner/index.html` in your browser to plan an empire. The planner reads the local game installation during generation and works offline. It needs Pillow to convert icons. Run both commands after a game or mod update. Your browser stores saved builds separately from the catalog.

The generator reads ordered Clausewitz definitions without collapsing repeated keys and layers vanilla and the playset mods with the game's override rules: a later mod's file replaces the file at the same path, and a key defined in two files keeps the definition from the file whose name sorts last. Localisation keeps a `replace` folder entry over any other. It converts DDS icons to PNG and emits reader-facing summaries with reciprocal wikilinks.

## Safe regeneration

Generated Markdown is bounded by `BEGIN GENERATED` and `END GENERATED` comments. Anything after the ending comment—especially each page's **Maintainer notes** section—is preserved. A pre-existing Markdown file without those markers is reported and left untouched. Stale generated files are reported but not removed.

## Relationship inference

- Direct job-count modifiers are classified as additions or removals.
- `swappable_data` triggers are followed through scripted triggers while retaining compound AND/OR activation expressions.
- Conditional production, upkeep, eligibility, and job-weight blocks produce typed relationships that retain their concrete effect values.
- Supporting structures can produce lower-confidence `provides-via` relationships when civic requirements and job effects occur in the same definition.
- Localization-only mentions are labeled `textual`.
- Curated exceptions belong in `tools/wiki_generator/manual_relationships.json`.

## Configuration

Edit `tools/wiki_generator/config.json`, pass command-line overrides, or set `STELLARIS_GAME_ROOT`. Vanilla data classifies overrides, resolves scripted triggers and localization, generates lightweight reference pages, and supplies fallback icons.

The generated `.base` catalogs use Obsidian's native Bases format and open with an icon gallery plus alternate table views. Open `wiki` as an Obsidian vault and begin at [[Home]].

An optional stylesheet is generated at `.obsidian/snippets/eac-wiki.css`. Enable **eac-wiki** under **Settings → Appearance → CSS snippets** for the intended page width, headings, and callout styling."""
        return generated_document(properties, body)

    def generate(self) -> dict[str, Any]:
        self.output_root.mkdir(parents=True, exist_ok=True)
        old_manifest = self._old_manifest_files()
        extraction = extract_definitions(self.files)
        catalog = load_catalog(self.files, self.language)
        support = (
            read_support_definitions(
                self.files,
                DEFAULT_SUPPORT_FOLDERS,
                extraction.parse_errors,
            )
            if self.include_indirect
            else []
        )
        relations, relationship_warnings = infer_relationships(
            extraction,
            catalog,
            support,
            self.manual_path,
        )
        self.report.warnings.extend(relationship_warnings)
        civics, jobs = self._prepare_entities(extraction, relations)
        self._loc_missing(catalog, civics, jobs, extraction)
        icons = self._icon_map(civics, jobs, extraction)

        by_civic = relationships_by_civic(relations)
        by_target = relationships_by_target(relations)
        councilors_by_civic: dict[str, list[Definition]] = defaultdict(list)
        for councilor in extraction.councilors.values():
            civic_id = councilor.block.first_scalar("civic")
            if civic_id:
                councilors_by_civic[civic_id].append(councilor)
        variants_by_job: dict[str, list[object]] = defaultdict(list)
        for variant in extraction.variants.values():
            variants_by_job[variant.base_job].append(variant)

        linker = EntityLinker(catalog, civics, jobs, extraction.variants.values())
        markdown: dict[str, str] = {}
        for identifier, definition in sorted(civics.items()):
            markdown[f"Civics/{identifier}.md"] = render_civic_page(
                definition,
                catalog=catalog,
                linker=linker,
                relations=by_civic.get(identifier, []),
                variants=extraction.variants,
                councilors=sorted(councilors_by_civic.get(identifier, []), key=lambda item: item.id),
                known_civics=set(civics),
                icon_path=icons.get(("civic", identifier)),
            )
        for identifier, definition in sorted(jobs.items()):
            markdown[f"Jobs/{identifier}.md"] = render_job_page(
                definition,
                catalog=catalog,
                linker=linker,
                relations=by_target.get(("job", identifier), []),
                variants=sorted(variants_by_job.get(identifier, []), key=lambda item: item.uid),
                variant_relations={
                    variant.uid: by_target.get(("job_variant", variant.uid), [])
                    for variant in variants_by_job.get(identifier, [])
                },
                all_variants=extraction.variants,
                icon_path=icons.get(("job", identifier)),
            )
        for uid, variant in sorted(extraction.variants.items()):
            markdown[f"Jobs/Variants/{uid}.md"] = render_variant_page(
                variant,
                catalog=catalog,
                linker=linker,
                relations=by_target.get(("job_variant", uid), []),
                icon_path=icons.get(("job_variant", uid)),
            )

        civic_items = [
            (identifier, civic_link(catalog, identifier), definition.source_type)
            for identifier, definition in sorted(
                civics.items(), key=lambda item: (civic_name(catalog, item[0]).casefold(), item[0])
            )
        ]
        job_items = [
            (identifier, job_link(catalog, identifier), definition.source_type)
            for identifier, definition in sorted(
                jobs.items(), key=lambda item: (job_name(catalog, item[0]).casefold(), item[0])
            )
        ]
        markdown.update(
            {
                "Home.md": render_home(len(civics), len(jobs), len(extraction.variants)),
                "Civics/Index.md": render_index("civics", civic_items, "Catalogs/Civics.base"),
                "Jobs/Index.md": render_index("jobs", job_items, "Catalogs/Jobs.base"),
                "Jobs/Variants/Index.md": render_variant_index(
                    catalog,
                    sorted(
                        extraction.variants.values(),
                        key=lambda item: (variant_name(catalog, item).casefold(), item.uid),
                    ),
                ),
                "Guides/Automation.md": self._guide_markdown(),
            }
        )
        raw_files = {
            "Catalogs/Civics.base": render_base(
                "civic",
                [
                    "file.name",
                    "name",
                    "source_type",
                    "job_count",
                    "job_variant_count",
                    "council_position_count",
                ],
            ),
            "Catalogs/Jobs.base": render_base(
                "job",
                [
                    "file.name",
                    "name",
                    "category",
                    "source_type",
                    "related_civic_count",
                    "variant_count",
                ],
            ),
            "Catalogs/Job Variants.base": render_base(
                "job-variant",
                ["file.name", "name", "base_job", "related_civic_count"],
            ),
            ".obsidian/snippets/eac-wiki.css": render_css(),
        }

        self._predict_protected(markdown)
        expected_before_report = (
            set(markdown)
            | set(raw_files)
            | self.icon_files
            | {"Reports/Generation Report.md"}
        )
        self.report.stale_files = sorted(
            relative
            for relative in old_manifest - expected_before_report
            if (self.output_root / relative).exists()
        )
        self._audit_links(markdown, raw_files)
        markdown["Reports/Generation Report.md"] = self._report_markdown(
            extraction, catalog, relations, civics, jobs
        )
        # Include the report itself in the link audit, then render its final
        # status from the complete result.
        self.report.unresolved_links.clear()
        self._audit_links(markdown, raw_files)
        markdown["Reports/Generation Report.md"] = self._report_markdown(
            extraction, catalog, relations, civics, jobs
        )

        # Write entity pages only after every relationship and link has been
        # audited, so partially inferred graphs never leak into the vault.
        for relative, content in sorted(markdown.items()):
            self._write_markdown(relative, content)
        for relative, content in sorted(raw_files.items()):
            self._write_raw(relative, content)

        managed_files = sorted(
            set(self.report.generated_files)
            | self.icon_files
        )
        manifest = {
            "schema_version": 1,
            "generator_version": GENERATOR_VERSION,
            "game_version": _game_version(self.game_root),
            "language": self.language,
            "counts": {
                "civics": len(civics),
                "jobs": len(jobs),
                "job_variants": len(extraction.variants),
                "relationships": len(relations),
            },
            "files": managed_files,
        }
        manifest_path = self.output_root / ".eac-wiki-manifest.json"
        manifest_path.write_text(
            json.dumps(manifest, indent=2, ensure_ascii=False, sort_keys=True) + "\n",
            encoding="utf-8",
            newline="\n",
        )
        return {
            **manifest["counts"],
            "game_version": manifest["game_version"],
            "generated_files": len(managed_files),
            "warnings": len(self.report.warnings) + len(catalog.warnings),
            "unresolved_links": len(self.report.unresolved_links),
            "protected_files": len(set(self.report.protected_files)),
            "output_root": str(self.output_root),
        }
