"""Extract effective Stellaris definitions from vanilla and the playset mods."""

from __future__ import annotations

from collections import defaultdict
from pathlib import Path
from typing import Iterable

from .clausewitz import Block, parse_file
from .gamefiles import GameFile, GameFiles
from .model import Definition, ExtractionResult, JobVariant, SourceRef


def _read_top_level(files: Iterable[GameFile], *, kind: str, errors: list[str]) -> list[Definition]:
    definitions: list[Definition] = []
    for file in files:
        try:
            document = parse_file(file.path, file.display)
        except (OSError, ValueError) as exc:
            errors.append(f"{file.display}: {exc}")
            continue
        for entry in document.entries:
            if entry.key is None or not isinstance(entry.value, Block):
                continue
            source = SourceRef(file.display, entry.line, entry.end_line, file.layer.kind)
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


def extract_definitions(files: GameFiles) -> ExtractionResult:
    """Effective definitions of the whole playset; jobs, civics and origins keep the ones a mod wins."""
    result = ExtractionResult()

    def read(source: GameFiles, folder: str, kind: str) -> tuple[dict[str, Definition], dict[str, list[SourceRef]]]:
        return _last_wins(_read_top_level(source.files(folder), kind=kind, errors=result.parse_errors))

    def within_mods(duplicates: dict[str, list[SourceRef]]) -> dict[str, list[SourceRef]]:
        return {
            identifier: sources
            for identifier, sources in duplicates.items()
            if sum(source.layer == "mod" for source in sources) > 1
        }

    # Vanilla read alone tells an override from a new definition, even where a mod replaced the file.
    vanilla = GameFiles(files.game)
    result.vanilla_jobs, _ = read(vanilla, "common/pop_jobs", "job")
    vanilla_civics_all, _ = read(vanilla, "common/governments/civics", "civic")
    result.vanilla_civics = {
        identifier: definition
        for identifier, definition in vanilla_civics_all.items()
        if _looks_like_civic(definition) and not _is_origin(definition)
    }

    jobs, job_duplicates = read(files, "common/pop_jobs", "job")
    result.jobs = {identifier: job for identifier, job in jobs.items() if job.source.layer == "mod"}
    for definition in result.jobs.values():
        definition.source_type = (
            "vanilla-override" if definition.id in result.vanilla_jobs else "mod-new"
        )

    civics, civic_duplicates = read(files, "common/governments/civics", "civic")
    for identifier, definition in civics.items():
        if definition.source.layer != "mod":
            continue
        if _is_origin(definition):
            definition.kind = "origin"
            result.origins[identifier] = definition
        elif _looks_like_civic(definition):
            definition.source_type = (
                "vanilla-override" if identifier in result.vanilla_civics else "mod-new"
            )
            result.civics[identifier] = definition

    result.councilors, councilor_duplicates = read(files, "common/governments/councilors", "councilor")
    result.scripted_triggers, trigger_duplicates = read(files, "common/scripted_triggers", "scripted_trigger")
    result.variants = _variants(result.jobs)
    result.duplicates = {
        "jobs": within_mods(job_duplicates),
        "civics": within_mods(civic_duplicates),
        "councilors": within_mods(councilor_duplicates),
        "scripted_triggers": within_mods(trigger_duplicates),
    }
    return result


def read_support_definitions(
    files: GameFiles,
    relative_folders: Iterable[str],
    errors: list[str],
) -> list[Definition]:
    """Read mod structures that can mediate civic-to-job relationships."""

    found: list[Definition] = []
    for folder in relative_folders:
        support_kind = Path(folder).name.rstrip("s")
        for file in files.files(folder):
            if file.layer.kind != "mod":
                continue
            try:
                document = parse_file(file.path, file.display)
            except (OSError, ValueError) as exc:
                errors.append(f"{file.display}: {exc}")
                continue
            for entry in document.entries:
                if entry.key and isinstance(entry.value, Block):
                    source = SourceRef(file.display, entry.line, entry.end_line, "mod")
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
