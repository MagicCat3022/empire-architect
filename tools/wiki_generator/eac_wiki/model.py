"""Data structures shared by extraction, inference, and rendering."""

from __future__ import annotations

from dataclasses import dataclass, field

from .clausewitz import Block


@dataclass(frozen=True, slots=True)
class SourceRef:
    path: str
    line: int
    end_line: int
    layer: str

    @property
    def location(self) -> str:
        suffix = f"-{self.end_line}" if self.end_line != self.line else ""
        return f"{self.path}:{self.line}{suffix}"


@dataclass(slots=True)
class Definition:
    id: str
    kind: str
    block: Block
    source: SourceRef
    source_type: str = "mod-new"
    occurrences: list[SourceRef] = field(default_factory=list)


@dataclass(slots=True)
class JobVariant:
    id: str
    base_job: str
    name_key: str
    block: Block
    source: SourceRef
    index: int = 1
    condition: str | None = None

    @property
    def uid(self) -> str:
        suffix = f"--{self.index}" if self.index > 1 else ""
        return f"{self.base_job}--{self.id}{suffix}"


@dataclass(frozen=True, slots=True)
class Evidence:
    source: SourceRef
    detail: str


@dataclass(frozen=True, slots=True)
class RelationEffect:
    kind: str
    key: str
    value: str
    scaling: str | None = None


@dataclass(slots=True)
class Relation:
    civic_id: str
    target_kind: str
    target_id: str
    relation: str
    evidence: list[Evidence] = field(default_factory=list)
    via_kind: str | None = None
    via_id: str | None = None
    value: str | None = None
    condition: str | None = None
    confidence: str = "exact"
    effects: tuple[RelationEffect, ...] = ()
    triggers: tuple[Block, ...] = ()

    @property
    def key(self) -> tuple[str, ...]:
        return (
            self.civic_id,
            self.target_kind,
            self.target_id,
            self.relation,
            self.via_kind or "",
            self.via_id or "",
            self.value or "",
            self.condition or "",
        )


@dataclass(slots=True)
class ExtractionResult:
    jobs: dict[str, Definition] = field(default_factory=dict)
    civics: dict[str, Definition] = field(default_factory=dict)
    origins: dict[str, Definition] = field(default_factory=dict)
    councilors: dict[str, Definition] = field(default_factory=dict)
    scripted_triggers: dict[str, Definition] = field(default_factory=dict)
    variants: dict[str, JobVariant] = field(default_factory=dict)
    vanilla_jobs: dict[str, Definition] = field(default_factory=dict)
    vanilla_civics: dict[str, Definition] = field(default_factory=dict)
    duplicates: dict[str, dict[str, list[SourceRef]]] = field(default_factory=dict)
    parse_errors: list[str] = field(default_factory=list)


@dataclass(slots=True)
class BuildReport:
    warnings: list[str] = field(default_factory=list)
    missing_localization: list[str] = field(default_factory=list)
    missing_icons: list[str] = field(default_factory=list)
    unresolved_links: list[str] = field(default_factory=list)
    protected_files: list[str] = field(default_factory=list)
    stale_files: list[str] = field(default_factory=list)
    generated_files: list[str] = field(default_factory=list)
