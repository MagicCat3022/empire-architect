"""Extract effective Stellaris definitions from vanilla and mod script trees."""

from __future__ import annotations

from collections import defaultdict
from pathlib import Path
from typing import Iterable

from .clausewitz import Block, parse_file
from .model import Definition, ExtractionResult, JobVariant, SourceRef


def _script_files(root: Path, relative_folder: str) -> list[Path]:
    folder = root / relative_folder
    if not folder.exists():
        return []
    return sorted(path for path in folder.rglob("*.txt") if path.is_file())


def _read_top_level(
    root: Path,
    relative_folder: str,
    *,
    kind: str,
    layer: str,
    errors: list[str],
) -> list[Definition]:
    definitions: list[Definition] = []
    for path in _script_files(root, relative_folder):
        relative = path.relative_to(root).as_posix()
        display = relative if layer == "mod" else f"vanilla:{relative}"
        try:
            document = parse_file(path, display)
        except (OSError, ValueError) as exc:
            errors.append(f"{display}: {exc}")
            continue
        for entry in document.entries:
            if entry.key is None or not isinstance(entry.value, Block):
                continue
            source = SourceRef(display, entry.line, entry.end_line, layer)
            definitions.append(
                Definition(
                    id=entry.key,
                    kind=kind,
                    block=entry.value,
                    source=source,
                    occurrences=[source],
                )
            )
    return definitions


def _last_wins(
    definitions: Iterable[Definition],
) -> tuple[dict[str, Definition], dict[str, list[SourceRef]]]:
    effective: dict[str, Definition] = {}
    occurrences: dict[str, list[SourceRef]] = defaultdict(list)
    for definition in definitions:
        occurrences[definition.id].append(definition.source)
        effective[definition.id] = definition
    for identifier, definition in effective.items():
        definition.occurrences = list(occurrences[identifier])
    duplicates = {
        identifier: sources
        for identifier, sources in occurrences.items()
        if len(sources) > 1
    }
    return effective, duplicates


def _is_origin(definition: Definition) -> bool:
    if definition.id.startswith("origin_"):
        return True
    return definition.block.first_scalar("is_origin") == "yes"


def _looks_like_civic(definition: Definition) -> bool:
    if definition.id.startswith(("civic_", "corporate_", "PrimPlayer_civic_")):
        return True
    return any(
        definition.block.first(key) is not None
        for key in ("playable", "potential", "possible", "alternate_civic_version")
    )


def _variants(jobs: dict[str, Definition]) -> dict[str, JobVariant]:
    variants: dict[str, JobVariant] = {}
    counts: dict[tuple[str, str], int] = defaultdict(int)
    for job_id, job in sorted(jobs.items()):
        for _path, entry in job.block.walk():
            if entry.key != "swap_type" or not isinstance(entry.value, Block):
                continue
            raw_name = entry.value.first_scalar("name")
            if not raw_name:
                continue
            variant_id = raw_name.removeprefix("job_")
            identity = (job_id, variant_id)
            counts[identity] += 1
            source = SourceRef(
                job.source.path,
                entry.line,
                entry.end_line,
                job.source.layer,
            )
            variant = JobVariant(
                id=variant_id,
                base_job=job_id,
                name_key=raw_name,
                block=entry.value,
                source=source,
                index=counts[identity],
            )
            variants[variant.uid] = variant
    return variants


def extract_definitions(mod_root: Path, game_root: Path | None) -> ExtractionResult:
    result = ExtractionResult()

    vanilla_job_defs: list[Definition] = []
    vanilla_civic_defs: list[Definition] = []
    vanilla_trigger_defs: list[Definition] = []
    if game_root:
        vanilla_job_defs = _read_top_level(
            game_root,
            "common/pop_jobs",
            kind="job",
            layer="vanilla",
            errors=result.parse_errors,
        )
        vanilla_civic_defs = _read_top_level(
            game_root,
            "common/governments/civics",
            kind="civic",
            layer="vanilla",
            errors=result.parse_errors,
        )
        vanilla_trigger_defs = _read_top_level(
            game_root,
            "common/scripted_triggers",
            kind="scripted_trigger",
            layer="vanilla",
            errors=result.parse_errors,
        )

    result.vanilla_jobs, _ = _last_wins(vanilla_job_defs)
    vanilla_civics_all, _ = _last_wins(vanilla_civic_defs)
    result.vanilla_civics = {
        identifier: definition
        for identifier, definition in vanilla_civics_all.items()
        if _looks_like_civic(definition) and not _is_origin(definition)
    }

    mod_job_defs = _read_top_level(
        mod_root,
        "common/pop_jobs",
        kind="job",
        layer="mod",
        errors=result.parse_errors,
    )
    result.jobs, job_duplicates = _last_wins(mod_job_defs)
    for definition in result.jobs.values():
        definition.source_type = (
            "vanilla-override" if definition.id in result.vanilla_jobs else "mod-new"
        )

    mod_civic_defs = _read_top_level(
        mod_root,
        "common/governments/civics",
        kind="civic",
        layer="mod",
        errors=result.parse_errors,
    )
    mod_civics_all, civic_duplicates = _last_wins(mod_civic_defs)
    for identifier, definition in mod_civics_all.items():
        if _is_origin(definition):
            definition.kind = "origin"
            result.origins[identifier] = definition
        elif _looks_like_civic(definition):
            definition.source_type = (
                "vanilla-override" if identifier in result.vanilla_civics else "mod-new"
            )
            result.civics[identifier] = definition

    councilor_defs = _read_top_level(
        mod_root,
        "common/governments/councilors",
        kind="councilor",
        layer="mod",
        errors=result.parse_errors,
    )
    result.councilors, councilor_duplicates = _last_wins(councilor_defs)

    mod_trigger_defs = _read_top_level(
        mod_root,
        "common/scripted_triggers",
        kind="scripted_trigger",
        layer="mod",
        errors=result.parse_errors,
    )
    triggers, trigger_duplicates = _last_wins([*vanilla_trigger_defs, *mod_trigger_defs])
    result.scripted_triggers = triggers
    result.variants = _variants(result.jobs)
    result.duplicates = {
        "jobs": job_duplicates,
        "civics": civic_duplicates,
        "councilors": councilor_duplicates,
        "scripted_triggers": {
            identifier: sources
            for identifier, sources in trigger_duplicates.items()
            if sum(source.layer == "mod" for source in sources) > 1
        },
    }
    return result


def read_support_definitions(
    mod_root: Path,
    relative_folders: Iterable[str],
    errors: list[str],
) -> list[Definition]:
    """Read structures that can mediate civic-to-job relationships."""

    found: list[Definition] = []
    seen_paths: set[Path] = set()
    for folder in relative_folders:
        for path in _script_files(mod_root, folder):
            if path in seen_paths:
                continue
            seen_paths.add(path)
            relative = path.relative_to(mod_root).as_posix()
            try:
                document = parse_file(path, relative)
            except (OSError, ValueError) as exc:
                errors.append(f"{relative}: {exc}")
                continue
            support_kind = Path(folder).name.rstrip("s")
            for entry in document.entries:
                if entry.key and isinstance(entry.value, Block):
                    source = SourceRef(relative, entry.line, entry.end_line, "mod")
                    found.append(
                        Definition(
                            entry.key,
                            support_kind,
                            entry.value,
                            source,
                            occurrences=[source],
                        )
                    )
    return found
