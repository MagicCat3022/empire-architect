"""Infer civic-to-job relationships from Stellaris script and localization."""

from __future__ import annotations

from collections import defaultdict
import json
from pathlib import Path
from typing import Iterable

from .clausewitz import Block, Entry, Scalar, as_number
from .localization import LocalizationCatalog, extract_entity_tokens
from .model import (
    Definition,
    Evidence,
    ExtractionResult,
    Relation,
    RelationEffect,
    SourceRef,
)


_CIVIC_TESTS = {"has_civic", "has_valid_civic", "has_corporate_civic"}
_NEGATIONS = {"NOT", "NOR", "NAND"}
_JOB_COUNT_SUFFIXES = {
    "add",
    "per_pop",
    "per_crime",
    "per_nexus",
    "per_100_pop",
    "per_1000_pop",
}


def describe_condition(
    block: Block,
    scripted_triggers: dict[str, Definition],
    *,
    max_trigger_expansions: int = 1,
) -> str | None:
    """Build a compact Boolean expression without flattening AND/OR logic.

    Entity and trigger markers are intentionally left machine-readable so the
    renderer can localize and link them later.
    """

    active: set[str] = set()

    def combine(expressions: list[str], operator: str) -> str | None:
        unique = list(dict.fromkeys(item for item in expressions if item))
        if not unique:
            return None
        if len(unique) == 1:
            return unique[0]
        return "(" + f" {operator} ".join(unique) + ")"

    def scalar_expression(entry: Entry, trigger_depth: int) -> str | None:
        assert isinstance(entry.value, Scalar)
        key = entry.key or ""
        value = entry.value.value
        if key in {"text", "exists", "weight", "factor", "base", "always", "mult"}:
            return None
        if as_number(value) is not None or value.startswith("@") or value.startswith("value:"):
            return None
        if key in _CIVIC_TESTS and value.startswith("civic_"):
            return f"{{{{civic:{value}}}}}"
        if key in scripted_triggers and value == "yes":
            if trigger_depth < max_trigger_expansions and key not in active:
                active.add(key)
                expanded = block_expression(scripted_triggers[key].block, trigger_depth + 1)
                active.remove(key)
                return expanded or f"{{{{trigger:{key}}}}}"
            return f"{{{{trigger:{key}}}}}"
        if key in {
            "has_origin",
            "has_ethic",
            "has_authority",
            "has_building",
            "has_active_building",
            "has_technology",
            "has_trait",
        }:
            return f"{{{{entity:{value}}}}}"
        if key == "value" and value not in {"yes", "no"}:
            return f"{{{{entity:{value}}}}}"
        if value == "yes":
            return f"{{{{test:{key}}}}}"
        if value == "no":
            return f"NOT {{{{test:{key}}}}}"
        if not key:
            return None
        return f"{{{{test:{key}={value}}}}}"

    def entry_expression(entry: Entry, trigger_depth: int) -> str | None:
        key = entry.key or ""
        if isinstance(entry.value, Scalar):
            expression = scalar_expression(entry, trigger_depth)
            return f"NOT {expression}" if entry.operator == "!=" and expression else expression
        if key in {"OR", "NOR"}:
            expression = block_expression(entry.value, trigger_depth, "OR")
            return f"NOT {expression}" if key == "NOR" and expression else expression
        if key in {"AND", "NAND"}:
            expression = block_expression(entry.value, trigger_depth, "AND")
            return f"NOT {expression}" if key == "NAND" and expression else expression
        if key == "NOT":
            expression = block_expression(entry.value, trigger_depth, "AND")
            return f"NOT {expression}" if expression else None
        if key == "habitability":
            who = entry.value.first_scalar("who", "species") or "species"
            value_entry = next(
                (
                    item
                    for item in entry.value.entries
                    if item.key == "value" and isinstance(item.value, Scalar)
                ),
                None,
            )
            if value_entry is not None:
                number = as_number(value_entry.value.value)
                if number is not None:
                    amount = number * 100
                    amount_text = str(int(amount)) if amount.is_integer() else str(amount)
                    comparator = {
                        "<=": "at_most",
                        "<": "below",
                        ">=": "at_least",
                        ">": "above",
                        "=": "equal_to",
                    }.get(value_entry.operator, "equal_to")
                    return f"{{{{test:{who}_habitability_{comparator}_{amount_text}_percent}}}}"
        # Scope changes such as owner/planet do not change Boolean meaning for
        # the wiki; retain the tests inside them.
        return block_expression(entry.value, trigger_depth, "AND")

    def block_expression(
        current: Block,
        trigger_depth: int,
        operator: str = "AND",
    ) -> str | None:
        return combine(
            [
                expression
                for entry in current.entries
                if (expression := entry_expression(entry, trigger_depth))
            ],
            operator,
        )

    return block_expression(block, 0)


def _source_for(definition: Definition, entry: Entry, detail: str) -> Evidence:
    return Evidence(
        SourceRef(
            definition.source.path,
            entry.line,
            entry.end_line,
            definition.source.layer,
        ),
        detail,
    )


def _find_job_modifier(key: str, known_jobs: Iterable[str]) -> tuple[str, str] | None:
    if not key.startswith("job_"):
        return None
    for job_id in sorted(known_jobs, key=lambda item: (-len(item), item)):
        prefix = f"job_{job_id}_"
        if key.startswith(prefix):
            return job_id, key[len(prefix) :]
    return None


_MODIFIER_EFFECT_SCOPES = {
    "planet_modifier": "planet",
    "triggered_planet_modifier": "planet",
    "country_modifier": "empire",
    "triggered_country_modifier": "empire",
}
_EFFECT_CONTROL_KEYS = {
    "always",
    "base",
    "category",
    "desc",
    "factor",
    "inline_script",
    "potential",
    "text",
    "trigger",
    "value",
    "weight",
}


def _condition_effects(entry: Entry) -> tuple[RelationEffect, ...]:
    if not isinstance(entry.value, Block):
        return ()
    block = entry.value

    if entry.key in {"produces", "upkeep"}:
        return tuple(
            RelationEffect(entry.key, amount.key, amount.value.value, block.first_scalar("mult"))
            for amount in block.entries
            if amount.key
            and amount.key not in _EFFECT_CONTROL_KEYS | {"mult"}
            and isinstance(amount.value, Scalar)
        )

    scope = _MODIFIER_EFFECT_SCOPES.get(entry.key or "")
    if scope:
        candidates = [
            amount
            for amount in block.entries
            if amount.key
            and amount.key not in _EFFECT_CONTROL_KEYS | {"mult"}
            and isinstance(amount.value, Scalar)
        ]
        for modifier in block.all("modifier"):
            if not isinstance(modifier.value, Block):
                continue
            candidates.extend(
                amount
                for amount in modifier.value.entries
                if amount.key
                and amount.key not in _EFFECT_CONTROL_KEYS | {"mult"}
                and isinstance(amount.value, Scalar)
            )
        scaling = block.first_scalar("mult")
        return tuple(
            RelationEffect(scope, amount.key or "effect", amount.value.value, scaling)
            for amount in candidates
        )

    if entry.key == "modifier":
        return tuple(
            RelationEffect("priority", amount.key, amount.value.value)
            for amount in block.entries
            if amount.key in {"add", "factor", "mult", "weight"}
            and isinstance(amount.value, Scalar)
        )

    return ()


def collect_positive_civics(
    block: Block,
    scripted_triggers: dict[str, Definition],
) -> tuple[set[str], set[str]]:
    """Collect positive civic tests, following scripted-trigger calls.

    Returns ``(civics, trigger_names)``. Civic tests below NOT/NOR/NAND are
    deliberately excluded: those are incompatibilities, not relationships.
    """

    civics: set[str] = set()
    calls: set[str] = set()
    active_triggers: set[str] = set()

    def visit(current: Block, negated: bool = False) -> None:
        for entry in current.entries:
            child_negated = negated or (entry.key or "").upper() in _NEGATIONS or entry.operator == "!="
            if (
                entry.key in _CIVIC_TESTS
                and isinstance(entry.value, Scalar)
                and not child_negated
                and entry.value.value.startswith("civic_")
            ):
                civics.add(entry.value.value)
            if (
                entry.key in scripted_triggers
                and isinstance(entry.value, Scalar)
                and entry.value.value == "yes"
                and not child_negated
                and entry.key not in active_triggers
            ):
                calls.add(entry.key)
                active_triggers.add(entry.key)
                visit(scripted_triggers[entry.key].block, False)
                active_triggers.remove(entry.key)
            if isinstance(entry.value, Block):
                visit(entry.value, child_negated)

    visit(block)
    return civics, calls


def _merge_relations(relations: Iterable[Relation]) -> list[Relation]:
    merged: dict[tuple[str, ...], Relation] = {}
    for relation in relations:
        existing = merged.get(relation.key)
        if not existing:
            merged[relation.key] = relation
            continue
        seen = {(item.source.location, item.detail) for item in existing.evidence}
        for evidence in relation.evidence:
            identity = (evidence.source.location, evidence.detail)
            if identity not in seen:
                existing.evidence.append(evidence)
                seen.add(identity)
        existing.effects = tuple(dict.fromkeys((*existing.effects, *relation.effects)))
        # Different numeric gates can have the same shortened wiki label.
        if existing.triggers and relation.triggers:
            existing.triggers += relation.triggers
        else:
            existing.triggers = ()
        if existing.confidence != "exact" and relation.confidence == "exact":
            existing.confidence = "exact"
    return sorted(
        merged.values(),
        key=lambda item: (
            item.civic_id,
            item.target_kind,
            item.target_id,
            item.relation,
            item.via_kind or "",
            item.via_id or "",
            item.value or "",
            item.condition or "",
            item.confidence,
        ),
    )


def _direct_civic_relations(
    extraction: ExtractionResult,
    known_jobs: set[str],
) -> list[Relation]:
    relations: list[Relation] = []
    for civic_id, civic in extraction.civics.items():
        for modifier_entry in civic.block.all("modifier"):
            if not isinstance(modifier_entry.value, Block):
                continue
            for _path, entry in modifier_entry.value.walk():
                if not entry.key or not isinstance(entry.value, Scalar):
                    continue
                match = _find_job_modifier(entry.key, known_jobs)
                if not match:
                    continue
                job_id, suffix = match
                number = as_number(entry.value.value)
                if suffix in _JOB_COUNT_SUFFIXES:
                    relation_kind = "removes" if number is not None and number < 0 else "adds"
                else:
                    relation_kind = "modifies"
                relations.append(
                    Relation(
                        civic_id,
                        "job",
                        job_id,
                        relation_kind,
                        [_source_for(civic, entry, f"modifier `{entry.key}`")],
                        value=entry.value.value,
                        effects=(
                            RelationEffect("job_modifier", suffix, entry.value.value),
                        ),
                    )
                )
    return relations


def _variant_relations(extraction: ExtractionResult) -> list[Relation]:
    relations: list[Relation] = []
    for variant in extraction.variants.values():
        trigger = variant.block.first_block("trigger")
        if trigger is None:
            continue
        civics, calls = collect_positive_civics(trigger, extraction.scripted_triggers)
        direct_scripted_calls = {
            entry.key
            for _path, entry in trigger.walk()
            if entry.key in extraction.scripted_triggers
            and isinstance(entry.value, Scalar)
            and entry.value.value == "yes"
        }
        # Expand a single wrapper trigger to reveal its useful requirement.
        # Keep composite swaps expressed as named conditions so their summaries
        # stay readable instead of expanding several large trigger trees inline.
        condition = describe_condition(
            trigger,
            extraction.scripted_triggers,
            max_trigger_expansions=1 if len(direct_scripted_calls) == 1 else 0,
        )
        if condition is None and not trigger.entries:
            condition = "{{test:always_eligible}}"
        variant.condition = condition
        detail = "swap trigger"
        if calls:
            detail += " via " + ", ".join(f"`{call}`" for call in sorted(calls))
        for civic_id in civics:
            relations.append(
                Relation(
                    civic_id,
                    "job_variant",
                    variant.uid,
                    "converts",
                    [Evidence(variant.source, detail)],
                    value=variant.base_job,
                    condition=condition,
                    triggers=(trigger,),
                )
            )
    return relations


def _job_condition_relations(extraction: ExtractionResult) -> list[Relation]:
    relations: list[Relation] = []
    for job_id, job in extraction.jobs.items():
        for path, entry in job.block.walk():
            if not isinstance(entry.value, Block):
                continue
            # Inspect the semantic condition container, not every nested scope
            # below it. This keeps evidence precise and prevents the same
            # relationship from being repeated for trigger/owner/OR ancestors.
            if entry.key in {"produces", "upkeep"}:
                relation_kind = "modifies-output"
            elif entry.key in {"possible", "possible_pre_triggers"}:
                relation_kind = "gates"
            elif entry.key == "modifier" and "weight" in path:
                relation_kind = "changes-weight"
            elif entry.key in {
                "triggered_planet_modifier",
                "triggered_country_modifier",
                "planet_modifier",
                "country_modifier",
            }:
                relation_kind = "modifies-output"
            else:
                continue
            civics, calls = collect_positive_civics(entry.value, extraction.scripted_triggers)
            if not civics:
                continue
            detail = f"conditional job block `{'.'.join(path)}`"
            if calls:
                detail += " via " + ", ".join(f"`{call}`" for call in sorted(calls))
            for civic_id in civics:
                condition_block = (
                    entry.value.first_block("trigger")
                    or entry.value.first_block("potential")
                    or entry.value
                )
                relations.append(
                    Relation(
                        civic_id,
                        "job",
                        job_id,
                        relation_kind,
                        [_source_for(job, entry, detail)],
                        condition=describe_condition(
                            condition_block,
                            extraction.scripted_triggers,
                            max_trigger_expansions=0,
                        ),
                        effects=_condition_effects(entry),
                        triggers=(condition_block,),
                    )
                )
    return relations


def _support_relations(
    support: Iterable[Definition],
    extraction: ExtractionResult,
    known_jobs: set[str],
) -> list[Relation]:
    relations: list[Relation] = []

    def job_effects(block: Block) -> list[tuple[str, Entry, str]]:
        effects: list[tuple[str, Entry, str]] = []
        for _path, entry in block.walk():
            if not entry.key or not isinstance(entry.value, Scalar):
                continue
            match = _find_job_modifier(entry.key, known_jobs)
            if match:
                effects.append((match[0], entry, entry.value.value))
        return effects

    gating_keys = {
        "potential",
        "possible",
        "allow",
        "can_build",
        "potential_country",
        "show_tech_unlock_if",
        "validity",
    }

    for entity in support:
        candidates: list[
            tuple[set[str], set[str], list[tuple[str, Entry, str]], str, Block]
        ] = []

        # A civic in a structure's top-level availability gates every job
        # modifier that structure supplies.
        root_civics: set[str] = set()
        root_calls: set[str] = set()
        required: list[set[str]] = []
        for entry in entity.block.entries:
            if entry.key in gating_keys and isinstance(entry.value, Block):
                civics, calls = collect_positive_civics(
                    entry.value, extraction.scripted_triggers
                )
                root_civics.update(civics)
                root_calls.update(calls)
                if entry.key == "potential" and civics:
                    required.append(civics)
        # Every `potential` block holds at once: a pirate building's job for non-hierarchical
        # empires is no job of a civic that is only one of the two.
        for civics in required:
            root_civics &= civics
        if root_civics:
            candidates.append(
                (
                    root_civics,
                    root_calls,
                    job_effects(entity.block),
                    "structure availability",
                    Block(
                        [child for gate in entity.block.entries
                         if gate.key in gating_keys and isinstance(gate.value, Block)
                         for child in gate.value.entries],
                        entity.block.line,
                        entity.block.end_line,
                        entity.block.source,
                    ),
                )
            )

        # A trigger nested beside a modifier only gates that local branch. This
        # avoids pairing unrelated OR branches from a large definition.
        for path, entry in entity.block.walk():
            if not isinstance(entry.value, Block):
                continue
            trigger = entry.value.first_block("trigger")
            if trigger is None:
                continue
            civics, calls = collect_positive_civics(trigger, extraction.scripted_triggers)
            if civics:
                candidates.append(
                    (
                        civics,
                        calls,
                        job_effects(entry.value),
                        f"conditional `{'.'.join(path)}`",
                        trigger,
                    )
                )

        for civics, calls, effects, route, trigger in candidates:
            condition = describe_condition(trigger, extraction.scripted_triggers, max_trigger_expansions=0)
            for civic_id in civics:
                for job_id, entry, value in effects:
                    detail = f"{route} in `{entity.id}`"
                    if calls:
                        detail += " (scripted triggers followed)"
                    relations.append(
                        Relation(
                            civic_id,
                            "job",
                            job_id,
                            "provides-via",
                            [_source_for(entity, entry, detail)],
                            via_kind=entity.kind,
                            via_id=entity.id,
                            value=value,
                            condition=condition,
                            confidence="derived",
                            triggers=(trigger,),
                        )
                    )
    return relations


def _localization_relations(
    extraction: ExtractionResult,
    localization: LocalizationCatalog,
    known_jobs: set[str],
) -> list[Relation]:
    relations: list[Relation] = []
    for civic_id, civic in extraction.civics.items():
        keys = [civic_id, f"{civic_id}_desc", f"{civic_id}_effects"]
        description = civic.block.first_scalar("description")
        if description:
            keys.append(description)
        for loc_key in dict.fromkeys(keys):
            occurrence = localization.occurrence(loc_key)
            if not occurrence:
                continue
            for token in extract_entity_tokens(occurrence.value):
                raw_job = token.removeprefix("job_")
                for suffix in ("_effect_desc", "_desc", "_plural", "_with_icon"):
                    raw_job = raw_job.removesuffix(suffix)
                if raw_job not in known_jobs:
                    continue
                source = SourceRef(occurrence.source, occurrence.line, occurrence.line, occurrence.layer)
                relations.append(
                    Relation(
                        civic_id,
                        "job",
                        raw_job,
                        "mentions",
                        [Evidence(source, f"localization `{loc_key}`")],
                        confidence="textual",
                    )
                )
    return relations


def _manual_relations(path: Path) -> tuple[list[Relation], list[str]]:
    if not path.exists():
        return [], []
    warnings: list[str] = []
    relations: list[Relation] = []
    try:
        document = json.loads(path.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError) as exc:
        return [], [f"Could not read manual relationships {path}: {exc}"]
    for index, item in enumerate(document.get("relationships", []), 1):
        try:
            source = SourceRef(
                item.get("source", "tools/wiki_generator/manual_relationships.json"),
                int(item.get("line", 1)),
                int(item.get("line", 1)),
                "manual",
            )
            relations.append(
                Relation(
                    item["civic"],
                    item.get("target_kind", "job"),
                    item["target"],
                    item.get("relation", "modifies"),
                    [Evidence(source, item.get("detail", "manual relationship"))],
                    via_kind=item.get("via_kind"),
                    via_id=item.get("via_id"),
                    value=item.get("value"),
                    condition=item.get("condition"),
                    confidence="manual",
                )
            )
        except (KeyError, TypeError, ValueError) as exc:
            warnings.append(f"Invalid manual relationship #{index}: {exc}")
    return relations, warnings


def infer_relationships(
    extraction: ExtractionResult,
    localization: LocalizationCatalog,
    support: Iterable[Definition],
    manual_path: Path,
) -> tuple[list[Relation], list[str]]:
    known_jobs = set(extraction.jobs) | set(extraction.vanilla_jobs)
    manual, warnings = _manual_relations(manual_path)
    mechanical = [
        *_direct_civic_relations(extraction, known_jobs),
        *_variant_relations(extraction),
        *_job_condition_relations(extraction),
        *_support_relations(support, extraction, known_jobs),
        *manual,
    ]
    mechanical_pairs = {
        (relation.civic_id, relation.target_kind, relation.target_id)
        for relation in mechanical
    }
    textual = [
        relation
        for relation in _localization_relations(extraction, localization, known_jobs)
        if (relation.civic_id, relation.target_kind, relation.target_id)
        not in mechanical_pairs
    ]
    relations = [*mechanical, *textual]
    return _merge_relations(relations), warnings


def relationships_by_civic(relations: Iterable[Relation]) -> dict[str, list[Relation]]:
    grouped: dict[str, list[Relation]] = defaultdict(list)
    for relation in relations:
        grouped[relation.civic_id].append(relation)
    return dict(grouped)


def relationships_by_target(relations: Iterable[Relation]) -> dict[tuple[str, str], list[Relation]]:
    grouped: dict[tuple[str, str], list[Relation]] = defaultdict(list)
    for relation in relations:
        grouped[(relation.target_kind, relation.target_id)].append(relation)
    return dict(grouped)
