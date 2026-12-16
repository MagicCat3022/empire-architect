"""Render extracted entities as a reader-first Obsidian vault."""

from __future__ import annotations

from collections import defaultdict
from dataclasses import dataclass, field
import json
import math
import os
from pathlib import Path
import re
from typing import Iterable

from .clausewitz import Block, Entry, Scalar, as_number, format_block
from .localization import LocalizationCatalog, humanize_identifier
from .model import Definition, Evidence, JobVariant, Relation, RelationEffect, SourceRef


BEGIN_MARKER = "<!-- BEGIN GENERATED: eac-wiki -->"
END_MARKER = "<!-- END GENERATED: eac-wiki -->"


def yaml_string(value: str) -> str:
    return json.dumps(value, ensure_ascii=False)


def yaml_frontmatter(properties: dict[str, object]) -> str:
    lines = ["---"]
    for key, value in properties.items():
        if value is None:
            continue
        if isinstance(value, bool):
            lines.append(f"{key}: {'true' if value else 'false'}")
        elif isinstance(value, (int, float)):
            lines.append(f"{key}: {value}")
        elif isinstance(value, list):
            if not value:
                lines.append(f"{key}: []")
            else:
                lines.append(f"{key}:")
                lines.extend(f"  - {yaml_string(str(item))}" for item in value)
        else:
            lines.append(f"{key}: {yaml_string(str(value))}")
    lines.append("---")
    return "\n".join(lines)


def generated_document(properties: dict[str, object], body: str) -> str:
    generated = (
        f"{yaml_frontmatter(properties)}\n\n{BEGIN_MARKER}\n\n"
        f"{body.rstrip()}\n\n{END_MARKER}"
    )
    notes = (
        "\n\n## Maintainer notes\n\n"
        "<!-- This section is preserved when the wiki is regenerated. -->\n"
    )
    return generated + notes


def _loc_key(catalog: LocalizationCatalog, candidates: Iterable[str]) -> tuple[str | None, str]:
    for candidate in candidates:
        if candidate and catalog.get(candidate) is not None:
            return candidate, catalog.resolve_plain(candidate, humanize_identifier(candidate))
    candidate_list = [candidate for candidate in candidates if candidate]
    fallback_key = candidate_list[0] if candidate_list else "unknown"
    return None, humanize_identifier(fallback_key)


def civic_name(catalog: LocalizationCatalog, civic_id: str) -> str:
    return _loc_key(catalog, (civic_id, f"{civic_id}_name"))[1]


def job_name(catalog: LocalizationCatalog, job_id: str) -> str:
    return _loc_key(catalog, (f"job_{job_id}", job_id))[1]


def variant_name(catalog: LocalizationCatalog, variant: JobVariant) -> str:
    key = variant.name_key if variant.name_key.startswith("job_") else f"job_{variant.name_key}"
    return _loc_key(catalog, (key, variant.name_key))[1]


def councilor_name(catalog: LocalizationCatalog, councilor_id: str) -> str:
    return _loc_key(catalog, (councilor_id, f"{councilor_id}_name"))[1]


def civic_link(catalog: LocalizationCatalog, civic_id: str) -> str:
    return f"[[Civics/{civic_id}|{civic_name(catalog, civic_id)}]]"


def job_link(catalog: LocalizationCatalog, job_id: str) -> str:
    return f"[[Jobs/{job_id}|{job_name(catalog, job_id)}]]"


def variant_link(catalog: LocalizationCatalog, variant: JobVariant) -> str:
    return f"[[Jobs/Variants/{variant.uid}|{variant_name(catalog, variant)}]]"


class EntityLinker:
    def __init__(
        self,
        catalog: LocalizationCatalog,
        civic_ids: Iterable[str],
        job_ids: Iterable[str],
        variants: Iterable[JobVariant],
    ) -> None:
        self.catalog = catalog
        self.civic_ids = set(civic_ids)
        self.job_ids = set(job_ids)
        self.variant_by_loc: dict[str, JobVariant] = {}
        for variant in variants:
            self.variant_by_loc.setdefault(variant.name_key, variant)
            self.variant_by_loc.setdefault(f"job_{variant.id}", variant)

    def __call__(self, loc_key: str, label: str) -> str | None:
        if loc_key in self.civic_ids:
            return f"[[Civics/{loc_key}|{label}]]"
        if loc_key in self.variant_by_loc:
            variant = self.variant_by_loc[loc_key]
            return f"[[Jobs/Variants/{variant.uid}|{label}]]"
        candidate = loc_key.removeprefix("job_")
        for suffix in ("_effect_desc", "_desc", "_plural", "_with_icon"):
            candidate = candidate.removesuffix(suffix)
        if candidate in self.job_ids:
            return f"[[Jobs/{candidate}|{label}]]"
        return None


def _source_markdown(
    source: SourceRef,
    *,
    page_path: str,
    mod_root: Path,
    output_root: Path,
) -> str:
    label = f"`{source.location}`"
    if (
        source.path.startswith(("vanilla:", "unresolved:"))
        or source.layer in {"manual", "reference"}
    ):
        return label
    target = mod_root / source.path
    page_parent = (output_root / page_path).parent
    relative = os.path.relpath(target, page_parent).replace("\\", "/")
    return f"[{label}]({relative})"


def _code(block: Block | None) -> str:
    if block is None:
        return "_None._"
    return f"```stellaris\n{format_block(block)}\n```"


def _callout(
    title: str,
    body: str,
    *,
    kind: str = "info",
    collapsed: bool = False,
) -> str:
    fold = "-" if collapsed else ""
    lines = [f"> [!{kind}]{fold} {title}"]
    lines.extend(">" if not line else f"> {line}" for line in body.splitlines())
    return "\n".join(lines)


def _normalize_localized_markdown(text: str) -> str:
    """Repair the common heading-plus-flat-list pattern in localization."""

    source_lines = [line.rstrip() for line in text.splitlines()]
    lines: list[str] = []
    nest_following = False
    for line in source_lines:
        stripped = line.strip()
        if not stripped:
            nest_following = False
            lines.append("")
            continue
        if nest_following and stripped.startswith("-"):
            lines.append("  " + stripped)
            continue
        lines.append(stripped)
        nest_following = stripped.startswith("-") and stripped.endswith(":")
    return "\n".join(lines).strip()


def _description(
    catalog: LocalizationCatalog,
    keys: Iterable[str],
    linker: EntityLinker,
    *,
    missing: str = "_No English description was found._",
) -> str:
    for key in keys:
        if key and catalog.get(key) is not None:
            rendered = catalog.render_markdown(key, linker)
            if rendered:
                return _normalize_localized_markdown(rendered)
    return missing


def _human_label(identifier: str) -> str:
    value = identifier.removesuffix("_trigger")
    for prefix in (
        "planet_jobs_",
        "planet_pops_",
        "planet_",
        "country_",
        "founder_species_",
        "pop_",
        "leader_",
        "mod_",
    ):
        if value.startswith(prefix):
            value = value[len(prefix) :]
            break
    if value.startswith("num_"):
        return f"Number of {humanize_identifier(value.removeprefix('num_'))}"
    for prefix in ("is_", "has_"):
        if value.startswith(prefix):
            value = value[len(prefix) :]
            break
    value = value.removesuffix("_mult").removesuffix("_add")
    if value.startswith("ethic_") and value.endswith("_attraction"):
        ethic = value.removeprefix("ethic_").removesuffix("_attraction")
        value = f"{ethic}_ethic_attraction"
    replacements = {
        "produces": "production",
        "upkeep": "upkeep",
        "mult": "",
        "add": "",
    }
    pieces = [replacements.get(piece, piece) for piece in value.split("_")]
    return " ".join(piece.capitalize() for piece in pieces if piece)


def _entity_label(
    identifier: str,
    catalog: LocalizationCatalog,
    linker: EntityLinker,
) -> str:
    if identifier in linker.civic_ids:
        return civic_link(catalog, identifier)
    if identifier.startswith("job_"):
        candidate = identifier.removeprefix("job_")
        if candidate in linker.job_ids:
            return job_link(catalog, candidate)
    localized = catalog.get(identifier)
    if localized is not None:
        return catalog.render_markdown(identifier, linker)
    return humanize_identifier(identifier)


_CONDITION_MARKER_RE = re.compile(r"\{\{(civic|entity|trigger|test):([^}]+)}}")


def _trigger_label(identifier: str) -> str:
    value = identifier.removesuffix("_trigger")
    if "_is_" in value:
        value = value.split("_is_", 1)[1]
    elif value.startswith("is_"):
        value = value[3:]
    return f"{humanize_identifier(value)} condition"


def render_condition(
    condition: str | None,
    catalog: LocalizationCatalog,
    linker: EntityLinker,
) -> str | None:
    if not condition:
        return None

    def replace_marker(match: re.Match[str]) -> str:
        kind, value = match.group(1), match.group(2)
        if kind == "civic":
            return civic_link(catalog, value) if value in linker.civic_ids else humanize_identifier(value)
        if kind == "entity":
            return _entity_label(value, catalog, linker)
        if kind == "trigger":
            return _trigger_label(value)
        if "=" in value:
            key, raw_value = value.split("=", 1)
            return f"{_human_label(key)}: {_entity_label(raw_value, catalog, linker)}"
        return _human_label(value)

    rendered = _CONDITION_MARKER_RE.sub(replace_marker, condition)
    rendered = rendered.replace(" AND ", " **and** ")
    rendered = rendered.replace(" OR ", " **or** ")
    rendered = rendered.replace("NOT ", "not ")
    return rendered


def _strip_outer_condition_parentheses(condition: str) -> str:
    value = condition.strip()
    while value.startswith("(") and value.endswith(")"):
        depth = 0
        closes_at_end = False
        for index, character in enumerate(value):
            if character == "(":
                depth += 1
            elif character == ")":
                depth -= 1
                if depth == 0:
                    closes_at_end = index == len(value) - 1
                    break
            if depth < 0:
                break
        if not closes_at_end:
            break
        value = value[1:-1].strip()
    return value


def _split_top_level_condition(condition: str, operator: str) -> tuple[str, ...]:
    value = _strip_outer_condition_parentheses(condition)
    separator = f" {operator} "
    depth = 0
    start = 0
    parts: list[str] = []
    index = 0
    while index < len(value):
        character = value[index]
        if character == "(":
            depth += 1
        elif character == ")":
            depth -= 1
        elif depth == 0 and value.startswith(separator, index):
            parts.append(value[start:index].strip())
            index += len(separator)
            start = index
            continue
        index += 1
    if not parts:
        return ()
    parts.append(value[start:].strip())
    return tuple(part for part in parts if part)


def _condition_list_group(
    condition: str | None,
    catalog: LocalizationCatalog,
    linker: EntityLinker,
) -> tuple[str, tuple[str, ...]] | None:
    if not condition:
        return None
    for operator, label in (
        ("OR", "One of the following must be true"),
        ("AND", "All of the following must be true"),
    ):
        raw_items = _split_top_level_condition(condition, operator)
        if len(raw_items) < 2:
            continue
        rendered_items = tuple(
            rendered
            for item in raw_items
            if (rendered := render_condition(item, catalog, linker))
        )
        if len(rendered_items) > 1:
            return label, rendered_items
    return None


def _block_expression(
    block: Block,
    catalog: LocalizationCatalog,
    linker: EntityLinker,
    operator: str = "and",
) -> str | None:
    comparison = next(
        (
            entry
            for entry in block.entries
            if entry.key == "value"
            and isinstance(entry.value, Scalar)
            and entry.operator in {"!=", ">=", "<=", ">", "<"}
        ),
        None,
    )
    modifier = block.first("modifier")
    if (
        comparison
        and modifier
        and isinstance(modifier.value, Scalar)
        and isinstance(comparison.value, Scalar)
    ):
        subject = _human_label(modifier.value.value)
        value = comparison.value.value
        number = as_number(value)
        rendered_value = _format_number(number, signed=False) if number is not None else value
        return f"{subject} {comparison.operator} {rendered_value}"

    def combine(values: list[str], word: str) -> str | None:
        unique = list(dict.fromkeys(value for value in values if value))
        if not unique:
            return None
        if len(unique) == 1:
            return unique[0]
        return "(" + f" **{word}** ".join(unique) + ")"

    def scalar(entry: Entry) -> str | None:
        assert isinstance(entry.value, Scalar)
        key = entry.key or ""
        value = entry.value.value
        if key in {"text", "exists", "weight", "factor", "base", "always", "mult"}:
            return None
        number = as_number(value)
        if number is not None:
            rendered_value = _format_number(number, signed=False)
            if entry.operator and entry.operator != "=":
                return f"{_human_label(key or 'Value')} {entry.operator} {rendered_value}"
            return f"{_human_label(key or 'Value')}: {rendered_value}"
        if value.startswith("@"):
            rendered_value = _human_label(value.removeprefix("@"))
            if entry.operator and entry.operator != "=":
                return f"{_human_label(key or 'Value')} {entry.operator} {rendered_value}"
            return None
        if key == "value":
            if value.startswith("value:"):
                return None
            expression = _entity_label(value, catalog, linker)
        elif key in {"has_civic", "has_valid_civic", "has_origin", "has_ethic"}:
            expression = _entity_label(value, catalog, linker)
        elif value == "yes":
            expression = _human_label(key)
        elif value == "no":
            expression = f"not {_human_label(key)}"
        else:
            expression = f"{_human_label(key)}: {_entity_label(value, catalog, linker)}"
        return f"not {expression}" if entry.operator == "!=" else expression

    expressions: list[str] = []
    for entry in block.entries:
        if isinstance(entry.value, Scalar):
            expression = scalar(entry)
        elif entry.key in {"OR", "NOR"}:
            nested = _block_expression(entry.value, catalog, linker, "or")
            expression = f"none of {nested}" if entry.key == "NOR" and nested else nested
        elif entry.key in {"AND", "NAND"}:
            nested = _block_expression(entry.value, catalog, linker, "and")
            expression = f"not {nested}" if entry.key == "NAND" and nested else nested
        elif entry.key == "NOT":
            nested = _block_expression(entry.value, catalog, linker, "and")
            expression = f"not {nested}" if nested else None
        else:
            expression = _block_expression(entry.value, catalog, linker, "and")
        if expression:
            expressions.append(expression)
    return combine(expressions, operator)


@dataclass(frozen=True, slots=True)
class RequirementNode:
    mode: str
    text: str | None = None
    children: tuple["RequirementNode", ...] = ()


_ALIASED_WIKILINK_RE = re.compile(r"\[\[([^|\]]+)\|([^\]]+)\]\]")


def _requirement_display_key(node: RequirementNode) -> str:
    if node.mode == "leaf":
        text = node.text or ""
        visible = _ALIASED_WIKILINK_RE.sub(lambda match: match.group(2), text)
        return f"leaf:{' '.join(visible.casefold().split())}"
    children = sorted(_requirement_display_key(child) for child in node.children)
    return f"{node.mode}:({'|'.join(children)})"


def _requirement_link_preference(node: RequirementNode) -> tuple[int, int, str]:
    text = " ".join(
        child.text or ""
        for child in _requirement_leaves(node)
    )
    targets = [match.group(1) for match in _ALIASED_WIKILINK_RE.finditer(text)]
    contextual = sum("PrimPlayer_" in target for target in targets)
    return contextual, sum(len(target) for target in targets), text.casefold()


def _requirement_leaves(node: RequirementNode) -> tuple[RequirementNode, ...]:
    if node.mode == "leaf":
        return (node,)
    return tuple(leaf for child in node.children for leaf in _requirement_leaves(child))


def _requirement_group(
    mode: str,
    children: Iterable[RequirementNode | None],
) -> RequirementNode | None:
    present = [child for child in children if child is not None]
    if mode in {"all", "any"}:
        present = [
            nested
            for child in present
            for nested in (child.children if child.mode == mode else (child,))
        ]
    if mode == "all":
        none_groups = [child for child in present if child.mode == "none"]
        if len(none_groups) > 1:
            first_none = min(present.index(child) for child in none_groups)
            present = [child for child in present if child.mode != "none"]
            merged_none = _requirement_group(
                "none",
                (nested for child in none_groups for nested in child.children),
            )
            if merged_none:
                present.insert(first_none, merged_none)

    unique_by_display: dict[str, RequirementNode] = {}
    for child in present:
        key = _requirement_display_key(child)
        existing = unique_by_display.get(key)
        if existing is None or _requirement_link_preference(child) < _requirement_link_preference(
            existing
        ):
            unique_by_display[key] = child
    unique = tuple(unique_by_display.values())
    if not unique:
        return None
    if len(unique) == 1:
        if mode in {"all", "any"}:
            return unique[0]
        if mode in {"none", "not_all"}:
            return _negate_requirement(unique[0])
    return RequirementNode(mode, children=unique)


def _negate_requirement(node: RequirementNode) -> RequirementNode:
    if node.mode == "leaf":
        text = node.text or "condition"
        return RequirementNode(
            "leaf",
            text=text.removeprefix("not ") if text.startswith("not ") else f"not {text}",
        )
    inverse = {
        "all": "not_all",
        "any": "none",
        "none": "any",
        "not_all": "all",
    }.get(node.mode)
    return RequirementNode(inverse, children=node.children) if inverse else node


def _requirement_node_for_entry(
    entry: Entry,
    catalog: LocalizationCatalog,
    linker: EntityLinker,
) -> RequirementNode | None:
    if isinstance(entry.value, Scalar):
        expression = _block_expression(Block([entry]), catalog, linker)
        return RequirementNode("leaf", text=expression) if expression else None

    mode = {
        "OR": "any",
        "NOR": "none",
        "AND": "all",
        "NAND": "not_all",
    }.get(entry.key or "")
    node = _requirement_node_for_block(entry.value, catalog, linker, mode or "all")
    if entry.key == "NOT" and node:
        return _negate_requirement(node)
    return node


def _requirement_node_for_block(
    block: Block,
    catalog: LocalizationCatalog,
    linker: EntityLinker,
    mode: str = "all",
) -> RequirementNode | None:
    return _requirement_group(
        mode,
        (_requirement_node_for_entry(entry, catalog, linker) for entry in block.entries),
    )


def _render_requirement_node(node: RequirementNode, indent: int = 0) -> list[str]:
    prefix = " " * indent + "- "
    if node.mode == "leaf":
        return [prefix + (node.text or "Condition")]
    labels = {
        "all": "All of the following must be true",
        "any": "One of the following must be true",
        "none": "None of the following may be true",
        "not_all": "At least one of the following must be false",
    }
    lines = [prefix + f"**{labels.get(node.mode, 'Requirement group')}:**"]
    for child in node.children:
        lines.extend(_render_requirement_node(child, indent + 2))
    return lines


def _requirements_summary(
    block: Block,
    catalog: LocalizationCatalog,
    linker: EntityLinker,
) -> list[str]:
    lines: list[str] = []
    for entry in block.entries:
        if isinstance(entry.value, Block) and entry.key not in {"OR", "AND", "NOT", "NOR", "NAND"}:
            node = _requirement_node_for_block(entry.value, catalog, linker)
            if not node:
                continue
            label = _human_label(entry.key or "Requirement")
            if node.mode == "leaf":
                lines.append(f"- **{label}:** {node.text}")
            else:
                lines.append(f"- **{label}**")
                lines.extend(_render_requirement_node(node, 2))
        elif isinstance(entry.value, Block):
            node = _requirement_node_for_entry(entry, catalog, linker)
            if node:
                lines.extend(_render_requirement_node(node))
        elif isinstance(entry.value, Scalar):
            node = _requirement_node_for_entry(entry, catalog, linker)
            if node:
                lines.extend(_render_requirement_node(node))
    return lines


def _format_number(value: float, *, signed: bool = True) -> str:
    if math.isclose(value, round(value)):
        rendered = str(int(round(value)))
    else:
        rendered = f"{value:.3f}".rstrip("0").rstrip(".")
    if signed and value > 0:
        return "+" + rendered
    return rendered


def _find_job_modifier(key: str, known_jobs: Iterable[str]) -> tuple[str, str] | None:
    if not key.startswith("job_"):
        return None
    for job_id in sorted(known_jobs, key=lambda item: (-len(item), item)):
        prefix = f"job_{job_id}_"
        if key.startswith(prefix):
            return job_id, key[len(prefix) :]
    return None


def _modifier_line(
    key: str,
    raw_value: str,
    catalog: LocalizationCatalog,
    linker: EntityLinker,
) -> str:
    number = as_number(raw_value)
    job_modifier = _find_job_modifier(key, linker.job_ids)
    if job_modifier and number is not None:
        job_id, suffix = job_modifier
        target = job_link(catalog, job_id)
        if suffix == "per_pop" and number:
            interval = abs(1 / number)
            interval_text = _format_number(interval, signed=False)
            sign = "+1" if number > 0 else "−1"
            return f"**{target}:** {sign} job per {interval_text} Pops"
        if suffix == "add":
            return f"**{target}:** {_format_number(number)} jobs"
        return f"**{target} — {_human_label(suffix)}:** {_format_number(number)}"

    label_key = key
    percentage = is_percentage(key)
    for suffix in ("_mult", "_add"):
        label_key = label_key.removesuffix(suffix)
    label = _human_label(label_key)
    if number is None:
        rendered_value = f"`{raw_value}`"
    elif percentage:
        rendered_value = _format_number(number * 100) + "%"
    else:
        rendered_value = _format_number(number)
    return f"**{label}:** {rendered_value}"


def _modifier_lines(
    blocks: Iterable[Block],
    catalog: LocalizationCatalog,
    linker: EntityLinker,
    *,
    exclude_jobs: bool = False,
) -> list[str]:
    lines: list[str] = []
    for block in blocks:
        for entry in block.entries:
            if not entry.key or not isinstance(entry.value, Scalar):
                continue
            if exclude_jobs and _find_job_modifier(entry.key, linker.job_ids):
                continue
            lines.append(f"- {_modifier_line(entry.key, entry.value.value, catalog, linker)}")
    return lines


@dataclass(frozen=True, slots=True)
class ModifierGroup:
    scope: str
    condition: str | None
    effects: tuple[str, ...]


_MODIFIER_CONTROL_KEYS = {
    "base",
    "category",
    "desc",
    "factor",
    "inline_script",
    "mult",
    "text",
    "value",
    "weight",
}


def _scaling_subject(identifier: str) -> str:
    label = _human_label(identifier)
    return label.removeprefix("Job ") if identifier.startswith("job_") else label


def _modifier_scaling_note(raw_value: str | None) -> str | None:
    """Turn a scripted modifier multiplier into a short reader-facing note."""

    if not raw_value:
        return None
    number = as_number(raw_value)
    if number is not None:
        if math.isclose(number, 1):
            return None
        return f"multiplied by {_format_number(number, signed=False)}"

    scoped_modifier = re.search(r"(?:^|\.)modifier:([A-Za-z0-9_]+)", raw_value)
    if scoped_modifier:
        return f"scales with {_scaling_subject(scoped_modifier.group(1))}"

    fields = raw_value.split("|")
    keyed: dict[str, str] = {}
    for index in range(1, len(fields) - 1, 2):
        keyed[fields[index].upper()] = fields[index + 1]

    job_id = keyed.get("JOB")
    resource_id = keyed.get("RESOURCE")
    if job_id and resource_id:
        return (
            f"scales with {_human_label(job_id)} {_human_label(resource_id)} "
            "output modifiers"
        )

    subjects: list[str] = []
    modifier_id = keyed.get("MODIFIER")
    if modifier_id:
        subjects.append(f"{_scaling_subject(modifier_id)} modifiers")
    councilor_id = keyed.get("TYPE")
    if councilor_id:
        councilor = _human_label(councilor_id).removeprefix("Councilor ")
        subjects.append(f"{councilor} councilor level")
    if subjects:
        return "scales with " + " and ".join(subjects)

    if raw_value.startswith("value:"):
        identifier = raw_value.removeprefix("value:").split("|", 1)[0]
        return f"scales with {_scaling_subject(identifier)}"
    if raw_value.startswith("@"):
        return f"scales with {_scaling_subject(raw_value.removeprefix('@'))}"
    return "uses scripted scaling"


def _modifier_effects(
    block: Block,
    catalog: LocalizationCatalog,
    linker: EntityLinker,
) -> list[str]:
    entries: list[Entry] = []
    for entry in block.entries:
        if isinstance(entry.value, Scalar):
            entries.append(entry)
        elif entry.key == "modifier":
            entries.extend(
                nested
                for nested in entry.value.entries
                if isinstance(nested.value, Scalar)
            )

    scaling = _modifier_scaling_note(block.first_scalar("mult"))
    effects: list[str] = []
    for entry in entries:
        if not entry.key or entry.key.lower() in _MODIFIER_CONTROL_KEYS:
            continue
        assert isinstance(entry.value, Scalar)
        rendered = _modifier_line(entry.key, entry.value.value, catalog, linker)
        if scaling:
            rendered += f" _({scaling})_"
        effects.append(rendered)
    return effects


def _has_meaningful_condition(block: Block) -> bool:
    for entry in block.entries:
        if isinstance(entry.value, Block):
            if _has_meaningful_condition(entry.value):
                return True
            continue
        key = (entry.key or "").lower()
        if key not in {
            "always",
            "base",
            "exists",
            "factor",
            "mult",
            "text",
            "value",
            "weight",
        }:
            return True
    return False


def _job_modifier_groups(
    block: Block,
    catalog: LocalizationCatalog,
    linker: EntityLinker,
) -> list[ModifierGroup]:
    block_scopes = (
        ("planet_modifier", "Planet"),
        ("triggered_planet_modifier", "Planet"),
        ("country_modifier", "Empire"),
        ("triggered_country_modifier", "Empire"),
        ("triggered_planet_pop_group_modifier_for_all", "All planetary Pop groups"),
        (
            "triggered_planet_pop_group_modifier_for_species",
            "Matching planetary Pop groups",
        ),
    )
    grouped: dict[tuple[str, str | None], list[str]] = {}
    for block_key, scope in block_scopes:
        for entry in block.all(block_key):
            if not isinstance(entry.value, Block):
                continue
            effects = _modifier_effects(entry.value, catalog, linker)
            if not effects:
                continue
            potential = entry.value.first_block("potential") or entry.value.first_block("trigger")
            condition = _block_expression(potential, catalog, linker) if potential else None
            if potential and not condition and _has_meaningful_condition(potential):
                condition = "a scripted condition"
            grouped.setdefault((scope, condition), []).extend(effects)
    return [
        ModifierGroup(scope, condition, tuple(effects))
        for (scope, condition), effects in grouped.items()
    ]


def _render_modifier_groups(groups: Iterable[ModifierGroup]) -> str:
    lines: list[str] = []
    for group in groups:
        qualifier = f"when {group.condition}" if group.condition else "always"
        lines.append(f"- **{group.scope}** — {qualifier}")
        lines.extend(f"  - {effect}" for effect in group.effects)
    return "\n".join(lines)


@dataclass(frozen=True, slots=True)
class ResourceRow:
    kind: str
    resource: str
    amount: str
    condition: str | None


def _resource_rows(
    block: Block,
    catalog: LocalizationCatalog,
    linker: EntityLinker,
) -> list[ResourceRow]:
    rows: list[ResourceRow] = []
    for resource_entry in block.all("resources"):
        if not isinstance(resource_entry.value, Block):
            continue
        for entry in resource_entry.value.entries:
            if entry.key not in {"produces", "upkeep"} or not isinstance(entry.value, Block):
                continue
            trigger = entry.value.first_block("trigger")
            condition = _block_expression(trigger, catalog, linker) if trigger else None
            for amount in entry.value.entries:
                if amount.key in {"trigger", "mult", "category"} or not amount.key:
                    continue
                if isinstance(amount.value, Scalar):
                    number = as_number(amount.value.value)
                    rendered = (
                        _format_number(number, signed=entry.key == "produces")
                        if number is not None
                        else amount.value.value
                    )
                    rows.append(ResourceRow(entry.key, amount.key, rendered, condition))
    return rows


# Scripted modifiers declare `percentage = yes/no`; generate.py fills this map from the game
# and the mod. The engine formats its built-in modifiers itself, so the pattern lists the
# built-in stats it shows as percentages: experience gain, happiness, political power and others.
percentage_flags: dict[str, bool] = {}
_PERCENT_PATTERN = re.compile(
    r"_mult$|_exp_gain$|happiness$|political_power$|_attraction$|research_speed$|weapon_damage$|survey_speed$"
    r"|army_(?:health|morale)$|habitability|_chance(?:_add)?$|_perc$|environment_tolerance$"
    r"|trade_(?:attractiveness|fee)$|purge_speed$|insult_efficiency$|progress_speed$|action_speed$"
    r"|integration_speed_add$|faction_approval$|_(?:hardening|penetration)_add$|trust_growth$|bombardment_damage$"
)


def is_percentage(key: str) -> bool:
    flag = percentage_flags.get(key)
    return flag if flag is not None else bool(_PERCENT_PATTERN.search(key))


def _relationship_label(relation: Relation) -> str:
    return {
        "adds": "grants jobs",
        "removes": "removes jobs",
        "modifies": "modifies the job",
        "converts": "is part of the variant condition",
        "modifies-output": "changes output or upkeep",
        "changes-weight": "changes Pop priority",
        "gates": "changes eligibility",
        "provides-via": "provides jobs through a structure",
        "mentions": "mentions the job",
    }.get(relation.relation, humanize_identifier(relation.relation).lower())


def _plain_modifier_effect(
    effect: RelationEffect,
    catalog: LocalizationCatalog,
    linker: EntityLinker,
) -> str:
    rendered = _modifier_line(effect.key, effect.value, catalog, linker).replace("**", "")
    if effect.scaling:
        scaling = _modifier_scaling_note(effect.scaling)
        if scaling:
            rendered += f" ({scaling})"
    return rendered


def _job_modifier_effect(effect: RelationEffect) -> str:
    suffix = effect.key
    number = as_number(effect.value)
    match = re.fullmatch(r"(.+)_(produces|upkeep)_(add|mult)", suffix)
    if match:
        subject, operation, value_kind = match.groups()
        label = f"{_human_label(subject)} {'production' if operation == 'produces' else 'upkeep'}"
        percentage = value_kind == "mult"
    else:
        percentage = is_percentage(suffix)
        label_key = suffix.removesuffix("_mult").removesuffix("_add")
        label = {
            "output": "Job output",
            "upkeep": "Job upkeep",
        }.get(label_key, _human_label(label_key))
    if number is None:
        value = f"`{effect.value}`"
    elif percentage:
        value = _format_number(number * 100) + "%"
    else:
        value = _format_number(number)
    return f"{label}: {value}"


def _priority_effect(effect: RelationEffect) -> str:
    number = as_number(effect.value)
    if effect.key in {"factor", "mult"}:
        if number is not None:
            if math.isclose(number, 0):
                return "Sets Pop priority to zero"
            return f"Multiplies Pop priority by {_format_number(number, signed=False)}"
        scaling = _modifier_scaling_note(effect.value)
        if scaling:
            return f"Pop priority {scaling}"
    if effect.key == "add" and number is not None:
        return f"Adds {_format_number(number)} to Pop priority"
    if effect.key == "weight":
        value = (
            _format_number(number, signed=False)
            if number is not None
            else _human_label(effect.value.removeprefix("@"))
        )
        return f"Sets Pop priority to {value}"
    return f"Pop priority — {_human_label(effect.key)}: {effect.value}"


def _relation_effect_summaries(
    relation: Relation,
    catalog: LocalizationCatalog,
    linker: EntityLinker,
) -> list[str]:
    summaries: list[str] = []
    scoped: dict[str, list[str]] = defaultdict(list)
    scope_labels = {
        "planet": "Planet effects",
        "empire": "Empire effects",
    }
    for effect in relation.effects:
        if effect.kind in {"produces", "upkeep"}:
            number = as_number(effect.value)
            if number is None:
                value = f"`{effect.value}`"
            else:
                value = _format_number(number, signed=effect.kind == "produces")
            verb = "Produces" if effect.kind == "produces" else "Costs"
            summary = f"{verb} {value} {_human_label(effect.key)}"
            if effect.scaling:
                scaling = _modifier_scaling_note(effect.scaling)
                if scaling:
                    summary += f" ({scaling})"
            summaries.append(summary)
        elif effect.kind in scope_labels:
            scoped[effect.kind].append(_plain_modifier_effect(effect, catalog, linker))
        elif effect.kind == "job_modifier":
            summaries.append(_job_modifier_effect(effect))
        elif effect.kind == "priority":
            summaries.append(_priority_effect(effect))
    for scope in ("planet", "empire"):
        values = list(dict.fromkeys(scoped.get(scope, [])))
        if values:
            summaries.append(f"{scope_labels[scope]} — " + "; ".join(values))
    return list(dict.fromkeys(summaries))


def _relation_condition_note(
    relation: Relation,
    catalog: LocalizationCatalog,
    linker: EntityLinker,
) -> str | None:
    if not relation.condition:
        return None
    actor = f"{{{{civic:{relation.civic_id}}}}}"
    raw = _strip_outer_condition_parentheses(relation.condition)
    if raw == actor:
        return None
    and_parts = _split_top_level_condition(raw, "AND")
    if and_parts and actor in and_parts:
        remaining = tuple(part for part in and_parts if part != actor)
        raw = remaining[0] if len(remaining) == 1 else f"({' AND '.join(remaining)})"
    rendered = render_condition(raw, catalog, linker)
    return rendered if rendered and len(rendered) <= 140 else None


def _compact_interaction_sentences(sentences: Iterable[str]) -> list[str]:
    unique = list(dict.fromkeys(sentences))

    def components(sentence: str) -> tuple[frozenset[str], str]:
        body, separator, condition = sentence.partition(" — when ")
        effects = frozenset(part.strip() for part in body.split("; "))
        return effects, condition if separator else ""

    parsed = [components(sentence) for sentence in unique]
    compact: list[str] = []
    for index, sentence in enumerate(unique):
        effects, condition = parsed[index]
        covered = any(
            effects < other_effects and condition == other_condition
            for other_index, (other_effects, other_condition) in enumerate(parsed)
            if other_index != index
        )
        if not covered:
            compact.append(sentence)
    return compact


def _direct_job_count_text(
    relation: Relation,
    target: str,
) -> str | None:
    if relation.value is None:
        return None
    number = as_number(relation.value)
    if number is None:
        return None
    detail = " ".join(item.detail for item in relation.evidence)
    if "_per_pop`" in detail and number:
        interval = _format_number(abs(1 / number), signed=False)
        sign = "+1" if number > 0 else "−1"
        return f"{sign} {target} job per {interval} Pops"
    if "_add`" in detail:
        return f"{_format_number(number)} {target} jobs"
    return None


def _relation_sentence(
    relation: Relation,
    *,
    target: str,
    catalog: LocalizationCatalog,
    linker: EntityLinker,
) -> str:
    direct = _direct_job_count_text(relation, target)
    if direct:
        return direct
    effects = _relation_effect_summaries(relation, catalog, linker)
    if effects:
        sentence = "; ".join(effects)
        condition = _relation_condition_note(relation, catalog, linker)
        return f"{sentence} — when {condition}" if condition else sentence
    if relation.relation == "provides-via" and relation.via_id:
        via = _entity_label(relation.via_id, catalog, linker)
        number = as_number(relation.value)
        if number is not None:
            value = f" ({_format_number(number)} jobs)"
        elif relation.value:
            value = f" (`{relation.value}`)"
        else:
            value = ""
        return f"Provided through **{via}**{value}"
    if relation.relation == "converts":
        condition = render_condition(relation.condition, catalog, linker)
        return f"Part of the activation condition{f': {condition}' if condition else ''}"
    if relation.relation == "gates":
        return "Can make the job eligible when its other requirements are met"
    if relation.relation == "changes-weight":
        condition = render_condition(relation.condition, catalog, linker)
        return f"Changes Pop priority{f' when {condition}' if condition else ''}"
    label = _relationship_label(relation)
    return label[:1].upper() + label[1:]


def _evidence_callout(
    relations: Iterable[Relation],
    *,
    page_path: str,
    catalog: LocalizationCatalog,
    linker: EntityLinker,
    variants: dict[str, JobVariant],
    mod_root: Path,
    output_root: Path,
) -> str | None:
    grouped: dict[tuple[object, ...], list[Relation]] = defaultdict(list)
    for relation in relations:
        evidence_key = tuple(
            (
                item.source.path,
                item.source.line,
                item.source.end_line,
                item.source.layer,
                item.detail,
            )
            for item in relation.evidence
        )
        key = (
            relation.target_kind,
            relation.target_id,
            relation.relation,
            relation.via_kind,
            relation.via_id,
            relation.value,
            relation.condition,
            relation.confidence,
            evidence_key,
        )
        grouped[key].append(relation)

    lines: list[str] = []
    for related in grouped.values():
        relation = related[0]
        if relation.target_kind == "job_variant" and relation.target_id in variants:
            target = variant_link(catalog, variants[relation.target_id])
        else:
            target = job_link(catalog, relation.target_id)
        sources = "; ".join(
            f"{item.detail} — "
            + _source_markdown(
                item.source,
                page_path=page_path,
                mod_root=mod_root,
                output_root=output_root,
            )
            for item in relation.evidence
        )
        civic_ids = sorted(
            {item.civic_id for item in related},
            key=lambda item: (civic_name(catalog, item).casefold(), item),
        )
        actor_links = [civic_link(catalog, civic_id) for civic_id in civic_ids]
        actor = " / ".join(actor_links) if len(actor_links) <= 3 else f"{len(actor_links)} civics"
        lines.append(
            f"- **{actor} → {target} · {_relationship_label(relation)}** "
            f"(`{relation.confidence}`) — {sources}"
        )
        if len(actor_links) > 3:
            for index in range(0, len(actor_links), 6):
                label = "Civics" if index == 0 else "Civics continued"
                lines.append(f"  - {label}: " + ", ".join(actor_links[index : index + 6]))
        interaction = _relation_sentence(
            relation,
            target=target,
            catalog=catalog,
            linker=linker,
        )
        if interaction:
            lines.append(f"  - Interaction: {interaction}")
        condition = render_condition(relation.condition, catalog, linker)
        if condition:
            lines.append(f"  - Condition: {condition}")
    return _callout("Relationship evidence", "\n".join(lines), collapsed=True) if lines else None


def _technical_callout(
    definition: Definition,
    *,
    page_path: str,
    mod_root: Path,
    output_root: Path,
    additional: Iterable[str] = (),
) -> str:
    lines = [
        f"**Game ID:** `{definition.id}`",
        f"**Classification:** {humanize_identifier(definition.source_type)}",
        "**Effective source:** "
        + _source_markdown(
            definition.source,
            page_path=page_path,
            mod_root=mod_root,
            output_root=output_root,
        ),
    ]
    if len(definition.occurrences) > 1:
        lines.append(f"**Definitions in this layer:** {len(definition.occurrences)} (last wins)")
    lines.extend(additional)
    return _callout("Technical details and source", "\n\n".join(lines), collapsed=True)


@dataclass(slots=True)
class CivicJobInteractionGroup:
    label: str
    base_jobs: list[str] = field(default_factory=list)
    base_relations: list[Relation] = field(default_factory=list)
    variant_relations: list[Relation] = field(default_factory=list)


def _job_display_preference(job_id: str) -> tuple[int, int, str]:
    contextual_markers = (
        "dystopian_",
        "primitive_",
        "_lithoid",
        "_drone",
        "hive_",
    )
    penalty = sum(marker in job_id for marker in contextual_markers)
    return penalty, len(job_id), job_id


def _civic_job_interaction_groups(
    relations: Iterable[Relation],
    variants: dict[str, JobVariant],
    catalog: LocalizationCatalog,
) -> list[CivicJobInteractionGroup]:
    grouped: dict[str, CivicJobInteractionGroup] = {}
    for relation in relations:
        if relation.target_kind == "job_variant":
            variant = variants.get(relation.target_id)
            base_job = variant.base_job if variant else "other"
        else:
            base_job = relation.target_id
        label = job_name(catalog, base_job)
        group = grouped.setdefault(label.casefold(), CivicJobInteractionGroup(label))
        if base_job not in group.base_jobs:
            group.base_jobs.append(base_job)
        if relation.target_kind == "job_variant":
            group.variant_relations.append(relation)
        else:
            group.base_relations.append(relation)
    return sorted(grouped.values(), key=lambda group: group.label.casefold())


def render_civic_page(
    definition: Definition,
    *,
    catalog: LocalizationCatalog,
    linker: EntityLinker,
    relations: list[Relation],
    variants: dict[str, JobVariant],
    councilors: list[Definition],
    known_civics: set[str],
    icon_path: str | None,
    mod_root: Path,
    output_root: Path,
) -> str:
    page_path = f"Civics/{definition.id}.md"
    title = civic_name(catalog, definition.id)
    job_targets = {relation.target_id for relation in relations if relation.target_kind == "job"}
    variant_targets = {
        relation.target_id for relation in relations if relation.target_kind == "job_variant"
    }
    properties = {
        "entity_type": "civic",
        "game_id": definition.id,
        "name": title,
        "aliases": sorted(set([title, humanize_identifier(definition.id)])),
        "source_type": definition.source_type,
        "job_count": len(job_targets),
        "job_variant_count": len(variant_targets),
        "council_position_count": len(councilors),
        "cover": f"[[{icon_path}]]" if icon_path else None,
        "cssclasses": ["eac-entry", "eac-civic"],
        "tags": ["stellaris", "eac-wiki", "civic"],
    }

    parts = ["[[Home|Home]] › [[Civics/Index|Civics]]", f"# {title}"]
    if icon_path:
        parts.append(f"![[{icon_path}|112]]")
    flavor = _description(
        catalog,
        (f"{definition.id}_desc",),
        linker,
        missing="A Stellaris government civic.",
    )
    parts.append(_callout("At a glance", flavor, kind="summary"))

    description_key = definition.block.first_scalar("description")
    effect_text = _description(
        catalog,
        (description_key or "", f"{definition.id}_effects"),
        linker,
        missing="",
    )
    modifier_blocks = [
        entry.value for entry in definition.block.all("modifier") if isinstance(entry.value, Block)
    ]
    modifier_lines = []
    if definition.block.first_scalar("hide_modifiers") != "yes":
        modifier_lines = _modifier_lines(
            modifier_blocks,
            catalog,
            linker,
            exclude_jobs=True,
        )
    if effect_text or modifier_lines:
        parts.append("## Civic effects")
        if effect_text:
            parts.append(effect_text)
        if modifier_lines:
            parts.append("### Scripted modifiers")
            parts.append("\n".join(modifier_lines))

    mechanical = [relation for relation in relations if relation.relation != "mentions"]
    textual = [relation for relation in relations if relation.relation == "mentions"]
    interaction_groups = _civic_job_interaction_groups(mechanical, variants, catalog)

    if mechanical or textual:
        parts.append("## Job interactions")
        displayed_names: set[str] = set()
        for group in interaction_groups:
            job_id = min(group.base_jobs, key=_job_display_preference)
            target_link = job_link(catalog, job_id)
            displayed_names.add(group.label.casefold())
            parts.append(f"### {target_link}")
            sentences = _compact_interaction_sentences(
                _relation_sentence(
                    relation,
                    target=target_link,
                    catalog=catalog,
                    linker=linker,
                )
                for relation in group.base_relations
            )
            if sentences:
                parts.append("\n".join(f"- {sentence}" for sentence in sentences))

            variant_rows: dict[
                tuple[str, str],
                tuple[JobVariant, str | None, tuple[str, tuple[str, ...]] | None],
            ] = {}
            for relation in group.variant_relations:
                variant = variants.get(relation.target_id)
                if not variant:
                    continue
                condition = render_condition(relation.condition, catalog, linker)
                condition_group = _condition_list_group(relation.condition, catalog, linker)
                label = variant_name(catalog, variant)
                displayed_names.add(label.casefold())
                key = (label.casefold(), condition or "")
                existing = variant_rows.get(key)
                if existing and _job_display_preference(existing[0].base_job) <= _job_display_preference(
                    variant.base_job
                ):
                    continue
                variant_rows[key] = (variant, condition, condition_group)
            if variant_rows:
                parts.append("**Job variants**")
                lines: list[str] = []
                for variant, condition, condition_group in sorted(
                    variant_rows.values(),
                    key=lambda item: (
                        variant_name(catalog, item[0]).casefold(),
                        item[1] or "",
                        item[0].uid,
                    ),
                ):
                    if condition_group:
                        label, items = condition_group
                        lines.append(
                            f"- {variant_link(catalog, variant)} — replaces {target_link}"
                        )
                        lines.append(f"  - **{label}:**")
                        lines.extend(f"    - {item}" for item in items)
                    else:
                        lines.append(
                            f"- {variant_link(catalog, variant)} — replaces {target_link}"
                            + (
                                f" when {condition}"
                                if condition
                                else " through a conditional job swap"
                            )
                        )
                parts.append("\n".join(lines))

        if textual:
            mention_groups: dict[str, list[str]] = defaultdict(list)
            for relation in textual:
                label = job_name(catalog, relation.target_id)
                if label.casefold() in displayed_names:
                    continue
                mention_groups[label].append(relation.target_id)
            mentions = [
                job_link(catalog, min(job_ids, key=_job_display_preference))
                for _, job_ids in sorted(mention_groups.items(), key=lambda item: item[0].casefold())
            ]
            if mentions:
                parts.append(
                    _callout(
                        f"Description-only job references ({len(mentions)})",
                        "\n".join(f"- {item}" for item in mentions),
                        collapsed=True,
                    )
                )
    else:
        parts.extend(["## Job interactions", "_No job interaction was inferred._"])

    potential = definition.block.first_block("potential")
    possible_entries = [
        entry for entry in definition.block.all("possible") if isinstance(entry.value, Block)
    ]
    requirement_sections: list[str] = []
    if potential:
        lines = _requirements_summary(potential, catalog, linker)
        if lines:
            requirement_sections.extend(["### Empire availability", "\n".join(lines)])
    for index, entry in enumerate(possible_entries, 1):
        lines = _requirements_summary(entry.value, catalog, linker)
        if lines:
            heading = "### Selection requirements"
            if len(possible_entries) > 1:
                heading += f" {index}"
            requirement_sections.extend([heading, "\n".join(lines)])
    if requirement_sections:
        parts.extend(["## Requirements", *requirement_sections])

    if councilors:
        parts.append("## Council position")
        for councilor in councilors:
            parts.extend([f"### {councilor_name(catalog, councilor.id)}"])
            leader_classes = councilor.block.first_block("leader_class")
            if leader_classes and leader_classes.bare_values():
                classes = ", ".join(
                    humanize_identifier(item) for item in leader_classes.bare_values()
                )
                parts.append(f"**Eligible leaders:** {classes}")
            custom_tooltip = councilor.block.first_scalar("custom_tooltip")
            if custom_tooltip and catalog.get(custom_tooltip):
                parts.append(catalog.render_markdown(custom_tooltip, linker))
            council_modifiers = councilor.block.first_block("modifier")
            lines = _modifier_lines(
                [council_modifiers] if council_modifiers else [], catalog, linker
            )
            if lines:
                parts.append("**Per Councilor level**")
                parts.append("\n".join(lines))
            parts.append(
                "_Source: "
                + _source_markdown(
                    councilor.source,
                    page_path=page_path,
                    mod_root=mod_root,
                    output_root=output_root,
                )
                + "_"
            )

    alternates = [
        entry.value.value
        for entry in definition.block.all("alternate_civic_version")
        if isinstance(entry.value, Scalar)
    ]
    if alternates:
        links = [
            civic_link(catalog, alternate) if alternate in known_civics else f"`{alternate}`"
            for alternate in alternates
        ]
        parts.extend(["## Alternate versions", "\n".join(f"- {link}" for link in links)])

    evidence = _evidence_callout(
        relations,
        page_path=page_path,
        catalog=catalog,
        linker=linker,
        variants=variants,
        mod_root=mod_root,
        output_root=output_root,
    )
    additions = [evidence] if evidence else []
    parts.append(
        _technical_callout(
            definition,
            page_path=page_path,
            mod_root=mod_root,
            output_root=output_root,
            additional=additions,
        )
    )
    return generated_document(properties, "\n\n".join(parts))


def _compact_civic_relations(
    relations: list[Relation],
    catalog: LocalizationCatalog,
    linker: EntityLinker,
    target: str,
) -> list[str]:
    grouped: dict[str, list[str]] = defaultdict(list)
    for relation in relations:
        sentence = _relation_sentence(
            relation,
            target=target,
            catalog=catalog,
            linker=linker,
        )
        if sentence not in grouped[relation.civic_id]:
            grouped[relation.civic_id].append(sentence)
    lines: list[str] = []
    for civic_id, sentences in sorted(
        grouped.items(),
        key=lambda item: (civic_name(catalog, item[0]).casefold(), item[0]),
    ):
        sentences = _compact_interaction_sentences(sentences)
        if len(sentences) == 1:
            lines.append(f"- {civic_link(catalog, civic_id)} — {sentences[0]}")
        else:
            lines.append(f"- {civic_link(catalog, civic_id)}")
            lines.extend(f"  - {sentence}" for sentence in sentences)
    return lines


def render_job_page(
    definition: Definition,
    *,
    catalog: LocalizationCatalog,
    linker: EntityLinker,
    relations: list[Relation],
    variants: list[JobVariant],
    variant_relations: dict[str, list[Relation]],
    all_variants: dict[str, JobVariant],
    icon_path: str | None,
    mod_root: Path,
    output_root: Path,
) -> str:
    page_path = f"Jobs/{definition.id}.md"
    title = job_name(catalog, definition.id)
    related_civics = {relation.civic_id for relation in relations}
    category = definition.block.first_scalar("category", "unknown") or "unknown"
    properties = {
        "entity_type": "job",
        "game_id": definition.id,
        "name": title,
        "aliases": sorted(set([title, humanize_identifier(definition.id)])),
        "source_type": definition.source_type,
        "category": category,
        "related_civic_count": len(related_civics),
        "variant_count": len(variants),
        "cover": f"[[{icon_path}]]" if icon_path else None,
        "cssclasses": ["eac-entry", "eac-job"],
        "tags": ["stellaris", "eac-wiki", "job"],
    }
    parts = ["[[Home|Home]] › [[Jobs/Index|Jobs]]", f"# {title}"]
    if icon_path:
        parts.append(f"![[{icon_path}|112]]")
    flavor_description = _description(
        catalog,
        (f"job_{definition.id}_desc",),
        linker,
        missing="",
    )
    effect_description = _description(
        catalog,
        (f"job_{definition.id}_effect_desc",),
        linker,
        missing="",
    )
    description = (
        flavor_description
        or effect_description
        or "_No English description was found._"
    )
    parts.append(
        _callout(
            f"{humanize_identifier(category)} job",
            description,
            kind="summary",
        )
    )

    rows = _resource_rows(definition.block, catalog, linker)
    modifier_groups = _job_modifier_groups(definition.block, catalog, linker)
    unconditional = [row for row in rows if not row.condition]
    conditional = [row for row in rows if row.condition]
    has_direct_production = any(row.kind == "produces" for row in rows)
    parts.append("## Job effects")
    if (
        effect_description
        and effect_description != description
        and (modifier_groups or not has_direct_production)
    ):
        parts.append(effect_description)

    parts.append("### Resources")
    if unconditional:
        table = ["| | Resource | Amount |", "|---|---|---:|"]
        for row in unconditional:
            table.append(
                f"| {row.kind.title()} | {_human_label(row.resource)} | {row.amount} |"
            )
        parts.append("\n".join(table))
    elif not rows:
        parts.append(
            "_No direct resource entries are defined here; this job works through "
            "indirect or scripted effects._"
        )
    if conditional:
        lines = []
        for row in conditional:
            verb = "Produces" if row.kind == "produces" else "Costs"
            lines.append(
                f"- **{verb} {row.amount} {_human_label(row.resource)}** — when {row.condition}"
            )
        parts.append(
            _callout(
                f"Conditional production and upkeep ({len(conditional)})",
                "\n".join(lines),
                kind="example",
                collapsed=True,
            )
        )

    if modifier_groups:
        parts.append("### Planet and empire effects")
        always_groups = [group for group in modifier_groups if not group.condition]
        conditional_groups = [group for group in modifier_groups if group.condition]
        if always_groups:
            parts.append(_render_modifier_groups(always_groups))
        if conditional_groups:
            rendered = _render_modifier_groups(conditional_groups)
            conditional_effect_count = sum(len(group.effects) for group in conditional_groups)
            if len(conditional_groups) > 5 or conditional_effect_count > 10:
                parts.append(
                    _callout(
                        f"Conditional planet and empire effects ({conditional_effect_count})",
                        rendered,
                        kind="example",
                        collapsed=True,
                    )
                )
            else:
                parts.append(rendered)

    direct = [relation for relation in relations if relation.relation in {"adds", "removes"}]
    conditional_relations = [
        relation
        for relation in relations
        if relation.relation in {"modifies", "modifies-output", "changes-weight", "gates"}
    ]
    derived = [relation for relation in relations if relation.relation == "provides-via"]
    textual = [relation for relation in relations if relation.relation == "mentions"]
    if relations:
        parts.append("## Related civics")
        if direct:
            parts.append("### Civics that grant or remove this job")
            lines = []
            for relation in direct:
                sentence = _relation_sentence(
                    relation,
                    target=title,
                    catalog=catalog,
                    linker=linker,
                )
                lines.append(f"- {civic_link(catalog, relation.civic_id)} — {sentence}")
            parts.append("\n".join(dict.fromkeys(lines)))
        if conditional_relations:
            lines = _compact_civic_relations(
                conditional_relations,
                catalog,
                linker,
                title,
            )
            civic_count = len({relation.civic_id for relation in conditional_relations})
            if civic_count > 6:
                parts.append(
                    _callout(
                        f"Conditional civic interactions ({civic_count})",
                        "\n".join(lines),
                        collapsed=True,
                    )
                )
            else:
                parts.extend(["### Conditional civic interactions", "\n".join(lines)])
        if derived:
            lines = _compact_civic_relations(derived, catalog, linker, title)
            civic_count = len({relation.civic_id for relation in derived})
            parts.append(
                _callout(
                    f"Structure-mediated interactions ({civic_count})",
                    "\n".join(lines),
                    collapsed=True,
                )
            )
        if textual:
            lines = _compact_civic_relations(textual, catalog, linker, title)
            civic_count = len({relation.civic_id for relation in textual})
            parts.append(
                _callout(
                    f"Description-only references ({civic_count})",
                    "\n".join(lines),
                    collapsed=True,
                )
            )

    parts.append("## Job variants")
    if variants:
        lines = []
        for variant in variants:
            relevant = variant_relations.get(variant.uid, [])
            condition = render_condition(variant.condition, catalog, linker)
            if not condition:
                condition = next(
                    (
                        render_condition(relation.condition, catalog, linker)
                        for relation in relevant
                        if relation.condition
                    ),
                    None,
                )
            line = f"- {variant_link(catalog, variant)} — replaces {title}"
            if condition:
                line += f" when {condition}"
            lines.append(line)
        if len(lines) > 10:
            parts.append(
                _callout(
                    f"Available variants ({len(lines)})",
                    "\n".join(lines),
                    kind="example",
                    collapsed=True,
                )
            )
        else:
            parts.append("\n".join(lines))
    else:
        parts.append("_No job swap variants._")

    possible = definition.block.first_block("possible")
    possible_lines = _requirements_summary(possible, catalog, linker) if possible else []
    if possible_lines:
        parts.extend(["## Eligibility", "\n".join(possible_lines)])

    evidence = _evidence_callout(
        relations,
        page_path=page_path,
        catalog=catalog,
        linker=linker,
        variants=all_variants,
        mod_root=mod_root,
        output_root=output_root,
    )
    parts.append(
        _technical_callout(
            definition,
            page_path=page_path,
            mod_root=mod_root,
            output_root=output_root,
            additional=[evidence] if evidence else [],
        )
    )
    return generated_document(properties, "\n\n".join(parts))


def render_variant_page(
    variant: JobVariant,
    *,
    catalog: LocalizationCatalog,
    linker: EntityLinker,
    relations: list[Relation],
    icon_path: str | None,
    mod_root: Path,
    output_root: Path,
) -> str:
    page_path = f"Jobs/Variants/{variant.uid}.md"
    title = variant_name(catalog, variant)
    related_civics = sorted(set(relation.civic_id for relation in relations))
    properties = {
        "entity_type": "job-variant",
        "game_id": variant.id,
        "variant_id": variant.uid,
        "name": title,
        "aliases": sorted(set([title, humanize_identifier(variant.id)])),
        "base_job": job_link(catalog, variant.base_job),
        "related_civic_count": len(related_civics),
        "cover": f"[[{icon_path}]]" if icon_path else None,
        "cssclasses": ["eac-entry", "eac-job-variant"],
        "tags": ["stellaris", "eac-wiki", "job-variant"],
    }
    parts = [
        "[[Home|Home]] › [[Jobs/Index|Jobs]] › [[Jobs/Variants/Index|Variants]]",
        f"# {title}",
    ]
    if icon_path:
        parts.append(f"![[{icon_path}|112]]")
    desc_key = variant.block.first_scalar("desc")
    description = _description(
        catalog,
        (desc_key or "", f"job_{variant.id}_desc"),
        linker,
    )
    parts.append(_callout("At a glance", description, kind="summary"))
    parts.extend(["## Base job", job_link(catalog, variant.base_job)])

    conditions = list(
        dict.fromkeys(
            condition
            for condition in [
                render_condition(variant.condition, catalog, linker),
                *[
                    render_condition(relation.condition, catalog, linker)
                    for relation in relations
                ],
            ]
            if condition
        )
    )
    parts.append("## Activation condition")
    if conditions:
        parts.extend(f"- {condition}" for condition in conditions)
        if len(related_civics) > 1:
            parts.append(
                "_Linked civics are parts of the complete expression above; an individual civic is not necessarily sufficient on its own._"
            )
    else:
        parts.append("_The swap uses a scripted condition that could not be summarized._")

    weight = variant.block.first_scalar("weight")
    if weight:
        parts.extend(["## Swap priority", f"Priority weight: **{weight}**"])

    source = SourceRef(
        variant.source.path,
        variant.source.line,
        variant.source.end_line,
        variant.source.layer,
    )
    technical = [
        f"**Variant ID:** `{variant.uid}`",
        f"**Base job:** `{variant.base_job}`",
        "**Source:** "
        + _source_markdown(
            source,
            page_path=page_path,
            mod_root=mod_root,
            output_root=output_root,
        ),
        "**Parsed swap block**",
        _code(variant.block),
    ]
    if related_civics:
        technical.extend(
            [
                "**Civics referenced anywhere in the resolved condition**",
                "\n".join(f"- {civic_link(catalog, item)}" for item in related_civics),
            ]
        )
    parts.append(_callout("Technical details and source", "\n\n".join(technical), collapsed=True))
    return generated_document(properties, "\n\n".join(parts))


def render_index(
    entity_type: str,
    items: list[tuple[str, str, str]],
    base_path: str,
) -> str:
    title = entity_type.title()
    counts = defaultdict(int)
    for _identifier, _link, source_type in items:
        counts[source_type] += 1
    summary = " · ".join(
        f"**{count}** {humanize_identifier(source_type).lower()}"
        for source_type, count in sorted(counts.items())
    )
    properties = {
        "entity_type": "index",
        "name": title,
        "cssclasses": ["eac-index"],
        "tags": ["stellaris", "eac-wiki", "index"],
    }
    body = "\n\n".join(
        [
            "[[Home|Home]]",
            f"# {title}",
            f"{len(items)} generated {entity_type.lower()} pages. {summary}.",
            "Use the gallery for visual browsing or switch the embedded Base to its table views for filtering and comparison.",
            f"![[{base_path}]]",
        ]
    )
    return generated_document(properties, body)


def render_home(civic_count: int, job_count: int, variant_count: int) -> str:
    properties = {
        "entity_type": "home",
        "name": "Ethics and Civics Classic Wiki",
        "cssclasses": ["eac-home"],
        "tags": ["stellaris", "eac-wiki"],
    }
    body = f"""# Ethics and Civics Classic Wiki

{_callout("Generated mod reference", "Browse player-facing summaries first; expand technical callouts only when you need exact script evidence.", kind="summary")}

## Browse

- [[Civics/Index|Civics]] — **{civic_count}** entries
- [[Jobs/Index|Jobs]] — **{job_count}** entries
- [[Jobs/Variants/Index|Job variants]] — **{variant_count}** entries

## Maintenance

- [[Guides/Automation|Generation and maintenance guide]]
- [[Reports/Generation Report|Latest generation report]]

Links are reciprocal. Civic pages summarize the jobs they affect; job and variant pages link back to the relevant civics while preserving compound activation conditions."""
    return generated_document(properties, body)


def render_variant_index(catalog: LocalizationCatalog, variants: Iterable[JobVariant]) -> str:
    variants = list(variants)
    properties = {
        "entity_type": "index",
        "name": "Job Variants",
        "cssclasses": ["eac-index"],
        "tags": ["stellaris", "eac-wiki", "index"],
    }
    body = "\n\n".join(
        [
            "[[Home|Home]] › [[Jobs/Index|Jobs]]",
            "# Job Variants",
            f"{len(variants)} generated job-swap variants. Activation expressions retain their compound **and/or** requirements.",
            "![[Catalogs/Job Variants.base]]",
        ]
    )
    return generated_document(properties, body)


def render_base(entity_type: str, order: list[str]) -> str:
    folder = {
        "civic": "Civics",
        "job": "Jobs",
        "job-variant": "Jobs/Variants",
    }[entity_type]
    title = {
        "civic": "Civic",
        "job": "Job",
        "job-variant": "Job variant",
    }[entity_type]
    card_order = ["name", *[field for field in order if field not in {"file.name", "name", "cover"}][:2]]
    lines = [
        "filters:",
        "  and:",
        f"    - 'file.inFolder(\"{folder}\")'",
        f"    - 'entity_type == \"{entity_type}\"'",
        "views:",
        "  - type: cards",
        "    name: Gallery",
        "    order:",
        *[f"      - {field}" for field in card_order],
        "    image: note.cover",
        "    imageFit: contain",
        "    imageAspectRatio: 1",
        "    cardSize: 160",
        "  - type: table",
        f"    name: {title} details",
        "    order:",
        *[f"      - {field}" for field in order],
    ]
    if entity_type != "job-variant":
        lines.extend(
            [
                "  - type: table",
                "    name: Mod additions",
                "    filters:",
                "      and:",
                "        - 'source_type == \"mod-new\"'",
                "    order:",
                *[f"      - {field}" for field in order],
            ]
        )
    return "\n".join(lines) + "\n"


def render_css() -> str:
    return """/* Optional styling for generated Ethics and Civics Classic pages. */
.eac-entry,
.eac-index,
.eac-home {
  --file-line-width: 880px;
}

.eac-entry h1 {
  margin-bottom: 0.35rem;
}

.eac-entry h2 {
  border-bottom: 1px solid var(--background-modifier-border);
  padding-bottom: 0.25rem;
  margin-top: 2rem;
}

.eac-entry .callout[data-callout="summary"] {
  --callout-color: 105, 132, 170;
  --callout-icon: lucide-sparkles;
}

.eac-entry .callout[data-callout="info"],
.eac-entry .callout[data-callout="example"] {
  font-size: var(--font-smallest);
}

.eac-entry table {
  width: 100%;
}

.eac-entry .image-embed img {
  border-radius: 10px;
}

.eac-index .bases-embed,
.eac-home .bases-embed {
  margin-top: 1rem;
}
"""


_WIKILINK_RE = re.compile(r"!?(?:\[\[)([^\]|#]+)(?:#[^\]|]+)?(?:\|[^\]]+)?\]\]")


def wikilink_targets(text: str) -> list[str]:
    return _WIKILINK_RE.findall(text)
