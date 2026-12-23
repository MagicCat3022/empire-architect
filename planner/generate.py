"""Export the installed Stellaris game and the active mod playset for the offline planner."""

from __future__ import annotations

import argparse
from collections import Counter
from concurrent.futures import Future, ThreadPoolExecutor
from dataclasses import replace
from functools import cache
import json
from pathlib import Path
import re
import struct
import sys
from typing import Sequence

from PIL import Image


PLANNER = Path(__file__).resolve().parent
sys.path.insert(0, str(PLANNER.parent / "tools/wiki_generator"))

from eac_wiki.clausewitz import Block, Entry, Scalar, as_number, format_block, parse_text
from eac_wiki.gamefiles import FIRST_IN_ONLY_SERVED, GameFiles
from eac_wiki.generator import WikiGenerator, _game_version
from eac_wiki.localization import _CONCEPT_RE, _CONCEPT_WITH_LABEL_RE, _REFERENCE_RE, LocalizationCatalog, humanize_identifier
from eac_wiki.metascript import evaluate_expression, format_number, protect_expressions, resolve_template, token_text
from eac_wiki.model import Definition, ExtractionResult, JobVariant, Relation, SourceRef
from eac_wiki.playset import Mod, PlaysetError, add_playset_arguments, playset_from_args
from eac_wiki.relationships import infer_relationships
import art
import designs
from eac_wiki import render
from eac_wiki.render import EntityLinker, _relation_effect_summaries, is_percentage, render_condition
from traits import trait_data


# Top-level script keys that only the "Game script" drawer reads in full. In data.js these rows keep
# only their entry-id values, which the link walk in connections.js and the search index read.
# scripts.js holds every full script and loads when a player opens that drawer.
SCRIPT_ONLY_KEYS = frozenset({
    "weight_modifier", "ai_weight", "swappable_data", "destroy_trigger", "on_queued", "icon",
    "pop_attraction_tag", "country_attraction", "auto_trait_prio", "prereqfor_desc", "building_sets",
    "convert_to", "triggered_desc", "pop_attraction", "show_tech_unlock_if", "random_weight", "tags",
    "ai_resource_production", "area", "modification", "base_buildtime", "desc",
    "on_enabled", "tier", "possible_precalc", "triggered_planet_pop_group_modifier_for_species",
    "on_unqueued", "upgrades", "ai_playable", "on_built", "ruler_title_female", "ruler_title",
    "building_icon", "on_destroy", "is_capped_by_modifier", "can_build", "negative_description",
    "is_rare", "should_force_rename", "custom_tooltip_with_modifiers", "can_demolish",
    "owned_planets_only", "condition_string", "picture",
})

def split_scripts(entries: dict) -> dict:
    """Trims each entry's script in place and returns every full script by entry id."""
    scripts = {}
    for id, entry in entries.items():
        scripts[id] = entry["script"]
        entry["script"] = [
            kept for row in entry["script"]
            for kept in ([row] if row[0] not in SCRIPT_ONLY_KEYS else entry_references([row], entries))
        ]
    return scripts


def entry_references(block: list, ids) -> list:
    rows = []
    for key, op, value in block:
        if isinstance(value, list):
            if value := entry_references(value, ids):
                rows.append([key, op, value])
        elif value in ids:
            rows.append([key, op, value])
    return rows


FOLDERS = {
    "civic": "governments/civics",
    "authority": "governments/authorities",
    "ethic": "ethics",
    "job": "pop_jobs",
    "building": "buildings",
    "technology": "technology",
    "tradition": "traditions",
    "policy": "policies",
    "decision": "decisions",
    "edict": "edicts",
    "government": "governments",
}
DEFINES = {
    "ETHOS_MAX_POINTS": "ethics",
    "MIN_ETHIC_POINTS": "minEthics",
    "GOVERNMENT_CIVIC_POINTS_BASE": "civics",
    "POP_BULK_UNIT_SIZE": "popUnit",
    "MIN_ECONOMIC_MODIFIER_MULT": "minEconomicMult",
}
LOC_PREFIX = {"job": "job_", "variant": "job_", "policy": "policy_", "edict": "edict_",
              "starbase_building": "sm_", "starbase_module": "sm_"}
OBJECT = re.compile(
    r"\b(?:(?:ascension_perk|authority|building|civic|district|edict|ethic|job|leader_trait|modifier|policy|"
    r"scripted_action|starbase_building|starbase_module|tech|technology|tradition|tradition_category|trait)"
    r":\w+(?::\w*)?|(?:concept|pop_cat|r)_\w+)\b"
)
# Text tokens for the places the game itself marks: ⟦key|label⟧ is a concept or reference the game
# links, resolved to a planner id after all entries exist; ⟦?label⟧ is a highlighted name.
LINK_TOKEN = re.compile(r"⟦([^|⟦⟧]*)\|([^⟦⟧]*)⟧")
HIGHLIGHT = re.compile(r"§[YH]((?:(?!§).)+?)§!", re.S)
LOC_VARIABLE = re.compile(r"\$(@\w+)(?:\|([^$]*))?\$")
SCRIPTED_TEXT = re.compile(r"\[(?:\w+\.)*(Get\w+)\]")
DYNAMIC_BRACKET = re.compile(r"\[(?!\s*['\"\[])([^\]\n]+)\]")
DYNAMIC_STATUS = {
    "GetSpeciesMouthName": "mouth",
    "GetHandNamePlural": "hands",
    "GetBrainName": "collective mind",
    "GetNetworkName": "network",
    "GetResearchers": "researchers",
    "GetCrew": "crew",
    "GetParadeStudy": "parade",
    "CrimeOrDeviancy": "Crime or Deviancy",
    "EnergyProducerWithIcon": "energy producers",
    "MineralsProducerWithIcon": "mineral producers",
    "AlloysProducerWithIcon": "alloy producers",
    "AlloysProducerResources": "alloy producers'",
    "FoodProducerWithIcon": "food producers",
    "ConsumerGoodsProducerWithIcon": "consumer goods producers",
    "ResearchProducerWithIcon": "researchers",
    "SubjectResearcherUpkeep": "upkeep",
    "OverlordConsumes": "resources",
    "WildernessGladeProvides": "local resources",
    "GetTotalIdentities": "X",
}
PATRON_COLORS = {
    "GetEaterColor": "the_eater_of_worlds",
    "GetCradleColor": "the_cradle_of_souls",
    "GetInstrumentColor": "the_instrument_of_desire",
    "GetComposerColor": "the_composer_of_strands",
    "GetWhisperersColor": "whisperers_in_the_void",
}
MODIFIER_SCOPES = ("PLANET", "COUNTRY", "SHIP", "LEADER", "SPECIES", "POP",
                   "SYSTEM", "STARBASE", "FLEET", "ARMY")
PERCENT_VALUE = re.compile(r"\$(?:VALUE|VAL)\|[^$]*%[^$]*\$")
PERCENT_STAT = re.compile(r"(?:^|_)automated_workforce$|^country_storm_(?:attraction|repulsion)_influence_add$")
BARE_ICON = re.compile(
    r"£(\w+)£(?=(?:§.|\s)*(?:\$(?:produced_|upkeep_|@)|Collection Efficiency|due to\b|"
    r"(?i:produced|upkeep)\b|[0-9+,:;.)]|$))"
)
ASCENSION_FLAGS = {
    "cyber_individualist": {
        "path": "Cybernetic", "choice": "Individualist",
        "source": "Cybernetic Traditions (tr_cybernetics_finish) → event cyber.1505 "
                  "(events/machine_age_situation_events_1.txt:5663)",
    },
    "cyber_collectivist": {
        "path": "Cybernetic", "choice": "Collectivist",
        "source": "Cybernetic Traditions (tr_cybernetics_finish) → event cyber.1505 "
                  "(events/machine_age_situation_events_1.txt:5687)",
    },
    "cyber_hive_volitional": {
        "path": "Cybernetic", "choice": "Volitional",
        "source": "Cybernetic Traditions (tr_cybernetics_finish) → hive cyberization → event cyber.2004 "
                  "(events/machine_age_situation_events_1.txt:7101)",
    },
    "cyber_hive_integrated": {
        "path": "Cybernetic", "choice": "Integrated",
        "source": "Cybernetic Traditions (tr_cybernetics_finish) → hive cyberization → event cyber.2004 "
                  "(events/machine_age_situation_events_1.txt:7121)",
    },
    "cyber_creed_advanced_government": {
        "path": "Cybernetic", "choice": "Cybernetic Creed",
        "source": "Cybernetic Creed origin situation (situation_cybernetic_creed_cyberization, "
                  "common/situations/08_machine_age_situations.txt:32)",
    },
    "driven_memory_aggregator": {
        "path": "Cybernetic", "choice": "Memory Aggregator",
        "source": "Cybernetic Traditions (tr_cybernetics_assimilator_finish) → event cyber.2015 "
                  "(events/machine_age_situation_events_1.txt:7203)",
    },
    "driven_neural_chorus": {
        "path": "Cybernetic", "choice": "Neural Chorus",
        "source": "Cybernetic Traditions (tr_cybernetics_assimilator_finish) → event cyber.2015 "
                  "(events/machine_age_situation_events_1.txt:7214)",
    },
    "synth_physical": {
        "path": "Synthetic", "choice": "Physical",
        "source": "Synthetic Traditions (tr_synthetics_finish) → event synth.1505 "
                  "(events/machine_age_situation_events_2.txt:2502)",
    },
    "synth_virtual": {
        "path": "Synthetic", "choice": "Virtual",
        "source": "Synthetic Traditions (tr_synthetics_finish) → event synth.1505 "
                  "(events/machine_age_situation_events_2.txt:2520)",
    },
    "bio_purity": {
        "path": "Genetic", "choice": "Purity",
        "source": "Purity Traditions (tr_purity_finish) → event bio.170 "
                  "(events/biogenesis_events.txt:3156)",
    },
    "bio_cloning": {
        "path": "Genetic", "choice": "Cloning",
        "source": "Cloning Traditions (tr_cloning_finish) → event bio.175 "
                  "(events/biogenesis_events.txt:3351)",
    },
    "bio_mutation": {
        "path": "Genetic", "choice": "Mutation",
        "source": "Mutation Traditions (tr_mutation_finish) → event bio.180 "
                  "(events/biogenesis_events.txt:3394)",
    },
    "transcendent_government": {
        "path": "Psionic", "choice": "Transcendent",
        "source": "Psionic Traditions → Shroud song chain (shroud.20 → shroud.7099) → event shroud.7120 "
                  "(events/shroud_events.txt:16110)",
    },
    "corporeal_government": {
        "path": "Psionic", "choice": "Corporeal",
        "source": "Psionic Traditions → Shroud song chain (shroud.20 → shroud.7099) → event shroud.7121 "
                  "(events/shroud_events.txt:16150)",
    },
}
# The ascension perk, origin or civic that opens each path. A perk's `potential` block decides
# whether the empire can take it; an origin or civic grants the path without the perk.
ASCENSION_GATES = {
    "cyber_individualist": {"perks": ["ap_the_flesh_is_weak"]},
    "cyber_collectivist": {"perks": ["ap_the_flesh_is_weak"]},
    "cyber_hive_volitional": {"perks": ["ap_organo_machine_interfacing"]},
    "cyber_hive_integrated": {"perks": ["ap_organo_machine_interfacing"]},
    "cyber_creed_advanced_government": {"origins": ["origin_cybernetic_creed"]},
    "driven_memory_aggregator": {"perks": ["ap_organo_machine_interfacing_assimilator"]},
    "driven_neural_chorus": {"perks": ["ap_organo_machine_interfacing_assimilator"]},
    "synth_physical": {"perks": ["ap_synthetic_evolution", "ap_synthetic_age"],
                       "origins": ["origin_synthetic_fertility"]},
    "synth_virtual": {"perks": ["ap_synthetic_evolution", "ap_synthetic_age"],
                      "origins": ["origin_synthetic_fertility"]},
    "bio_purity": {"perks": ["ap_engineered_evolution"], "origins": ["origin_evolutionary_predators"]},
    "bio_cloning": {"perks": ["ap_engineered_evolution"], "origins": ["origin_evolutionary_predators"]},
    "bio_mutation": {"perks": ["ap_engineered_evolution"], "origins": ["origin_evolutionary_predators"]},
    "transcendent_government": {
        "perks": ["ap_mind_over_matter"],
        "origins": ["origin_shroudwalker_apprentice", "origin_endbringers", "origin_shroud_forged"],
        "civics": ["civic_chosen", "civic_hive_chosen", "civic_machine_chosen", "civic_corporate_chosen"],
    },
    "corporeal_government": {
        "perks": ["ap_mind_over_matter"],
        "origins": ["origin_shroudwalker_apprentice", "origin_endbringers", "origin_shroud_forged"],
        "civics": ["civic_chosen", "civic_hive_chosen", "civic_machine_chosen", "civic_corporate_chosen"],
    },
}


def ascension_gates(scripts: Scripts) -> dict:
    perks = scripts.definitions("ascension_perks", "perk")
    gates = {}
    for flag, gate in ASCENSION_GATES.items():
        perk_rows = []
        for perk in gate.get("perks", []):
            definition = perks.get(perk)
            potential = definition.block.first_block("potential") if definition else None
            if potential is not None:
                perk_rows.append({"id": perk, "potential": triples(potential)})
        gates[flag] = {
            "perks": perk_rows,
            "origins": gate.get("origins", []),
            "civics": gate.get("civics", []),
        }
    return gates


EMPIRE_TYPES = {
    "hive": {"is_gestalt": "yes", "is_hive_empire": "yes", "is_machine_empire": "no", "is_regular_empire": "no"},
    "machine": {"is_gestalt": "yes", "is_hive_empire": "no", "is_machine_empire": "yes", "is_regular_empire": "no"},
    "regular": {"is_gestalt": "no", "is_hive_empire": "no", "is_machine_empire": "no", "is_regular_empire": "yes"},
}
OTHER_EMPIRE_TRIGGERS = ("is_fallen_empire", "is_fallen_empire_spiritualist", "is_tankbound_empire", "is_wilderness_empire")


def trigger_state(block: Block, flags: dict[str, str]) -> bool | None:
    """True, False or None (depends on something else) for an empire-type trigger block."""
    states: list[bool | None] = []
    for entry in block.entries:
        key = (entry.key or "").lower()
        value = entry.value
        if key in ("owner", "and") and isinstance(value, Block):
            states.append(trigger_state(value, flags))
        elif key in ("or", "nor") and isinstance(value, Block):
            union = [trigger_state(e.value, flags) for e in value.entries if isinstance(e.value, Block)]
            state = True if True in union else (False if union and all(s is False for s in union) else None)
            states.append(state if key == "or" else (None if state is None else not state))
        elif key == "not" and isinstance(value, Block):
            state = trigger_state(value, flags)
            states.append(None if state is None else not state)
        elif isinstance(value, Scalar):
            if key in flags:
                states.append(flags[key] == value.value)
            elif value.value == "yes" and key in OTHER_EMPIRE_TRIGGERS:
                states.append(False)
            elif key == "has_country_flag" and value.value.startswith("fallen_empire"):
                states.append(False)
    if False in states:
        return False
    return True if states and all(state is True for state in states) else None


def job_adds(block: Block) -> list[str]:
    """The job keys an inline script's triggered block adds, in script order."""
    found: list[str] = []
    def walk(node: Block) -> None:
        for e in node.entries:
            if e.key in ("triggered_desc", "desc"):
                continue
            if isinstance(e.value, Block):
                walk(e.value)
            elif e.key and e.key.startswith("job_") and e.key.endswith("_add"):
                job = e.key[4:-4]
                if job not in found:
                    found.append(job)
    walk(block)
    return found


def job_swaps(scripts: Scripts) -> dict[str, dict[str, str]]:
    """Regular job -> drone job per empire type, read from the playset's inline job scripts."""
    swaps: dict[str, dict[str, str]] = {kind: {} for kind in EMPIRE_TYPES}
    for file in scripts.files.files("common/inline_scripts/jobs"):
        if not file.relative.endswith("_add.txt"):
            continue
        try:
            doc = parse_text(file.path.read_text(encoding="utf-8-sig"), file.display)
        except (OSError, ValueError) as exc:
            scripts.warnings.append(f"Could not read {file.display}: {exc}")
            continue
        regular: list[str] = []
        targets: dict[str, list[str]] = {"hive": [], "machine": []}
        for entry in doc.entries:
            if entry.key not in ("triggered_planet_modifier", "triggered_planet_pop_group_modifier"):
                continue
            block = entry.value
            if not isinstance(block, Block):
                continue
            potential = block.first("potential") or block.first("trigger")
            if potential is None or not isinstance(potential.value, Block):
                continue
            allowed = {kind: trigger_state(potential.value, flags) is not False
                       for kind, flags in EMPIRE_TYPES.items()}
            jobs = job_adds(block)
            if not jobs:
                continue
            if allowed["regular"] and not allowed["hive"] and not allowed["machine"]:
                for job in jobs:
                    if job not in regular:
                        regular.append(job)
            elif not allowed["regular"]:
                for kind in ("hive", "machine"):
                    if allowed[kind]:
                        for job in jobs:
                            if job not in targets[kind]:
                                targets[kind].append(job)
        if not regular:
            continue
        for kind, target in targets.items():
            if not target:
                continue
            if len(target) == 1:
                pairs = [(job, target[0]) for job in regular]
            elif len(target) == len(regular):
                pairs = list(zip(regular, target))
            else:
                scripts.warnings.append(
                    f"{file.display}: {len(regular)} regular jobs do not pair with {len(target)} {kind} jobs")
                continue
            for job, drone in pairs:
                swaps[kind][job] = drone
    return swaps


def triples(block: Block, stat_keys: set[str] | None = None) -> list:
    result = []
    for e in block.entries:
        if isinstance(e.value, Block):
            value = triples(e.value, stat_keys)
        else:
            value = e.value.value
            if stat_keys is not None and e.key and value and value[0] in "0123456789.-+@":
                stat_keys.add(e.key)
        result.append((e.key or "", e.operator or "", value))
    return result


def civic_lock_key(block: Block) -> str | None:
    """The game's localisation key that states a civic cannot be added or removed after game start."""
    if block.first_scalar("modification") == "no":
        return "CIVIC_NOT_MODDABLE"
    modification = block.first_block("modification")
    if not modification:
        return None
    if tooltip := modification.first_scalar("moddable_conditions_custom_tooltip"):
        return tooltip
    remove = modification.first_block("remove")
    if not remove:
        return None
    if [(e.key, e.value.value) for e in remove.entries if isinstance(e.value, Scalar)] == [("always", "no")]:
        # An add trigger that only asks for the civic's twin holds only during the engine's
        # corporate swap, so a player cannot pick the civic either.
        add = modification.first_block("add")
        hidden = add and add.first_block("hidden_trigger")
        trigger = hidden if hidden and len(add.entries) == 1 else add
        if trigger and trigger.entries and all(e.key == "has_civic" for e in trigger.entries):
            return "CIVIC_NOT_MODDABLE"
        return "CIVIC_NOT_MODDABLE_ONLY_REMOVE"
    # CIVIC_NOT_MODDABLE_UNTIL_INACTIVE states a standing rule; other fail texts describe a passing state.
    return next((e.value.value for _, e in remove.walk()
                 if e.key == "fail_text" and isinstance(e.value, Scalar)
                 and e.value.value.startswith("CIVIC_NOT_MODDABLE")), None)


def source(entry: Entry) -> SourceRef:
    path = entry.value.source
    return SourceRef(path, entry.line, entry.end_line, "vanilla" if path.startswith("vanilla:") else "mod")


def variables(doc: Block) -> dict[str, str]:
    return {e.key: e.value.value for e in doc.assignments() if e.key.startswith("@") and isinstance(e.value, Scalar)}


def trigger_flags(rows: list, triggers: dict[str, list], seen: tuple[str, ...] = ()):
    # Follow scripted triggers so a government gated through is_purity_authority still records bio_purity.
    # A flag under NOT or NOR excludes that path, so it is not a requirement.
    for key, _, value in rows:
        if key in ("NOT", "NOR"):
            continue
        if key == "has_country_flag" and isinstance(value, str):
            yield value
        if isinstance(value, list):
            yield from trigger_flags(value, triggers, seen)
        if key in triggers and key not in seen:
            yield from trigger_flags(triggers[key], triggers, (*seen, key))


class Scripts:
    def __init__(self, game: Path, mods: Sequence[Mod] = ()):
        self.files = GameFiles(game, mods)
        self.warnings = []
        self.missing_hooks = set()
        self.globals = {}
        for doc in self.documents("scripted_variables"):
            for name, value in variables(doc).items():
                self.globals.setdefault(name, value)

    def variable(self, match: re.Match[str]) -> str:
        """Formats a localisation `$@name|spec$` token from the scripted variables."""
        raw = self.globals.get(match[1])
        value = as_number(raw)
        if value is None:
            return match[0]
        spec = match[2] or ""
        if not spec:
            return raw
        decimals = next((c for c in spec if c.isdigit()), "0")
        return format(value, ("+" if "=" in spec else "") + "." + decimals + ("%" if "%" in spec else "f"))

    def documents(self, folder: str, *, template: bool = False):
        for file in self.files.files(f"common/{folder}"):
            display = file.display
            try:
                text = file.path.read_text(encoding="utf-8-sig", errors="replace")
                if "\ufffd" in text:
                    self.warnings.append(f"{display}: Some characters are not valid UTF-8.")
                if template:
                    text = resolve_template(text)
                if "@[" in text or "@\\[" in text:
                    text = protect_expressions(text)
                yield parse_text(text, display)
            except (OSError, ValueError) as exc:
                self.warnings.append(f"Could not read {display}: {exc}")

    @cache
    def template(self, name: str) -> tuple[str, str] | None:
        if not re.fullmatch(r"[\w /.-]+", name) or name.startswith("/") or ".." in name.split("/"):
            raise ValueError(f"Invalid inline script path: {name!r}")
        file = self.files.find(f"common/inline_scripts/{name}.txt")
        return (file.path.read_text(encoding="utf-8-sig"), file.display) if file else None

    def variable_text(self, key: str, local: dict[str, str], seen: tuple[str, ...] = ()) -> str | None:
        if key in seen:
            return None
        raw = local[key] if key in local else self.globals.get(key)
        if raw is None:
            return None
        if raw.startswith(("@[", "@\\[")):
            value = evaluate_expression(raw, lambda name: self.variable_text("@" + name, local, (*seen, key)))
            return format_number(value) if value is not None else None
        if raw.startswith(("@", "-@")):
            return self.resolve_scalar(raw, local, (*seen, key))
        return token_text(raw)

    def resolve_scalar(self, raw: str, local: dict[str, str], seen: tuple[str, ...] = ()) -> str | None:
        if raw.startswith(("@[", "@\\[")):
            value = evaluate_expression(raw, lambda name: self.variable_text("@" + name, local, seen))
            return format_number(value) if value is not None else None
        if raw.startswith("-@"):
            value = self.variable_text(raw[1:], local, seen)
            number = as_number(value)
            return str(-number) if number is not None else None
        if raw.startswith("@"):
            return self.variable_text(raw, local, seen)
        return raw

    def param_text(self, value: Scalar | Block, local: dict[str, str]) -> str:
        if isinstance(value, Block):
            return format_block(value)
        raw = value.value
        if raw.startswith(("@[", "@\\[")) or (not value.quoted and raw.startswith(("@", "-@"))):
            resolved = self.resolve_scalar(raw, local)
            if resolved is not None:
                return resolved
        return token_text(raw) if value.quoted else raw

    def inline(self, call: Entry, local: dict, stack: tuple) -> Block | None:
        if isinstance(call.value, Block):
            name = ""
            params: list[tuple[str, str]] = []
            for entry in call.value.assignments():
                if entry.key.lower() == "script":
                    name = self.param_text(entry.value, local)
                else:
                    params.append((entry.key, self.param_text(entry.value, local)))
        else:
            name = self.param_text(call.value, local)
            params = []
        if name in stack:
            raise ValueError(f"Circular inline script: {name}")
        template = self.template(name)
        if not template:
            if name.startswith("overwrites/"):
                self.missing_hooks.add(name)
                return None
            raise ValueError(f"Missing inline script: {name}")
        text, path = template
        for key, value in params:
            text = text.replace(f"${key}$", value)
        doc = parse_text(protect_expressions(text), path)
        self.expand(doc, local, (*stack, name))
        return doc

    def expand(self, block: Block, local: dict, stack: tuple = ()) -> None:
        # Splice from the end so each include keeps its position among repeated keys.
        for i in range(len(block.entries) - 1, -1, -1):
            e = block.entries[i]
            if e.key == "inline_script":
                try:
                    included = self.inline(e, local, stack)
                    if included is not None:
                        block.entries[i:i + 1] = included.entries
                except (OSError, ValueError) as exc:
                    self.warnings.append(f"{block.source}:{e.line}: {exc}")
            elif isinstance(e.value, Block):
                self.expand(e.value, local, stack)
            elif e.value.value.startswith(("@", "-@")):
                raw = e.value.value
                resolved = self.resolve_scalar(raw, local)
                if resolved is None:
                    self.warnings.append(f"{block.source}:{e.line}: Cannot resolve {raw}")
                else:
                    e.value.value = resolved
            elif e.value.value.startswith("[["):
                self.warnings.append(f"{block.source}:{e.line}: Conditional script parameters require game state.")

    def definitions(self, folder: str, kind: str) -> dict[str, Definition]:
        first_wins = folder in FIRST_IN_ONLY_SERVED
        result = {}
        for doc in self.documents(folder, template=folder == "scripted_triggers"):
            self.expand(doc, variables(doc))
            for e in doc.assignments():
                if not isinstance(e.value, Block) or e.key == "inline_script" or (first_wins and e.key in result):
                    continue
                actual_kind = kind
                if kind == "civic" and (e.key.startswith("origin_") or e.value.first_scalar("is_origin") == "yes"):
                    actual_kind = "origin"
                result[e.key] = Definition(e.key, actual_kind, e.value, source(e))
        return result

    def limits(self) -> dict:
        limits = {}
        for doc in self.documents("defines"):
            for _, entry in doc.walk():
                if entry.key in DEFINES and isinstance(entry.value, Scalar):
                    value = float(entry.value.value)
                    limits[DEFINES[entry.key]] = int(value) if value.is_integer() else value
        missing = set(DEFINES.values()) - limits.keys()
        if missing:
            raise ValueError(f"Game defines are missing: {', '.join(sorted(missing))}")
        return limits


def variants(jobs: dict[str, Definition]):
    # An icon-only or description-only swap inherits its name from the job.
    for job in jobs.values():
        counts = Counter()
        for data in job.block.all("swappable_data"):
            if not isinstance(data.value, Block):
                continue
            for swap in data.value.all("swap_type"):
                if not isinstance(swap.value, Block):
                    continue
                name = swap.value.first_scalar("name") or job.id
                key = name.removeprefix("job_")
                counts[key] += 1
                yield JobVariant(key, job.id, name, swap.value, source(swap), counts[key])


ORIGIN_FALLBACK_SPRITE = "GFX_origin_fallback"


def origin_texture(block: Block, sprites: dict[str, str]) -> tuple[str, bool]:
    """The texture of an origin's `picture` sprite, and whether the origin's own sprite resolved.

    The designer draws the game's fallback sprite for an origin with no picture.
    """
    texture = sprites.get(block.first_scalar("picture") or "")
    if texture:
        return texture, True
    return sprites.get(ORIGIN_FALLBACK_SPRITE, ""), False


ICON_FOLDERS = {
    "civic": "governments/civics", "authority": "governments/authorities",
    "origin": "origins", "ethic": "ethics", "job": "jobs", "variant": "jobs",
    "building": "buildings", "technology": "technologies", "tradition": "traditions",
    "decision": "decisions", "policy": "", "edict": "", "resource": "resources",
}
# The art the game shows when an entry has no icon of its own.
ICON_DEFAULTS = {
    "authority": "governments/authorities/unknown.dds",
    "authority_variant": "governments/authorities/unknown.dds",
    "building": "buildings/default.dds",
    "civic": "governments/civics/unknown.dds",
    "decision": "decisions/default.dds",
    "job": "jobs/default.dds",
    "origin": "origins/origins_default.dds",
    "resource": "resources/default.dds",
    "technology": "technologies/unknown.dds",
    "tradition": "traditions/tradition_unknown.dds",
    "tradition_variant": "traditions/tradition_unknown.dds",
    "variant": "jobs/default.dds",
}
GOVERNMENT_AUTHORITY_TRIGGERS = {
    "is_ecc_direct_democracy": "auth_direct_democratic",
    "is_democratic_authority": "auth_democratic",
    "is_democratic": "auth_democratic",
    "is_oligarchic_authority": "auth_oligarchic",
    "is_dictatorial_authority": "auth_dictatorial",
    "is_imperial_authority": "auth_imperial",
}
AUTHORITY_ICON_ALIASES = {"auth_ancient_machine_intelligence": "auth_hive_mind"}


def government_authority(key: str, block: Block) -> str:
    """The authority whose icon represents a government, when its rules name one."""
    possible = block.first_block("possible")
    if not possible:
        return ""
    values: dict[str, set[str]] = {}
    for _, entry in possible.walk():
        if entry.key is not None and isinstance(entry.value, Scalar):
            values.setdefault(entry.key.lower(), set()).add(entry.value.value.lower())
    for value in values.get("has_authority", ()):
        if value.startswith("auth_"):
            return value
    if (key == "gov_ancient_machine_intelligence"
            or "civic_ancient_machine_intelligence" in values.get("has_civic", ())):
        return "auth_ancient_machine_intelligence"
    if "yes" in values.get("is_hive_empire", ()) or "yes" in values.get("is_wilderness_empire", ()):
        return "auth_hive_mind"
    if "yes" in values.get("is_machine_empire", ()):
        return "auth_machine_intelligence"
    if "yes" in values.get("is_megacorp", ()) and any(part in key for part in ("megacorp", "corp")):
        return "auth_corporate"
    for trigger, authority in GOVERNMENT_AUTHORITY_TRIGGERS.items():
        if "yes" in values.get(trigger, ()):
            return authority
    if "yes" in values.get("is_megacorp", ()):
        return "auth_corporate"
    return ""


class Icons:
    def __init__(self, files: GameFiles, warnings: list[str]):
        self.files = files
        self.warnings = warnings
        self.missing = []
        self.sprites = {}
        # Pillow's encoders release the GIL, so icon files encode on every core while the generator reads on.
        self.pool = ThreadPoolExecutor()
        self.saves: dict[Path, tuple[str, Future]] = {}
        self.unresolved_pictures: list[str] = []
        self.icon_directories: dict[str, dict[str, Path]] = {}
        for file in files.files("interface", "*.gfx", recursive=True):
            text = file.path.read_text(encoding="utf-8-sig", errors="replace")
            self.sprites.update(re.findall(
                r'\bname\s*=\s*"(GFX_\w+)"\s*texturefile\s*=\s*"([^"]+)"', text, re.I
            ))
        self.sprites_lower = {name.lower(): texture for name, texture in self.sprites.items()}
        (PLANNER / "icons").mkdir(exist_ok=True)
        # The empire header shows the Ethics and Civics Classic capital art, or a vanilla city without that mod.
        capital = files.find("gfx/event_pictures/new_babylon.dds") or files.find("gfx/event_pictures/city_planet.dds")
        with Image.open(capital.path) as image:
            image.convert("RGB").save(PLANNER / "icons/capital.webp", quality=92)
        for icon in ("trigger_yes", "trigger_no"):
            self.convert(f"gfx/interface/icons/text_icons/{icon}.dds", png=True)

    def icon_path(self, relative: str) -> Path | None:
        file = self.files.find(relative)
        if file:
            return file.path
        directory, _, name = relative.rpartition("/")
        if not directory or not name:
            return None
        entries = self.icon_directories.get(directory.lower())
        if entries is None:
            entries = {}
            for layer in reversed(self.files.layers):
                folder = layer.root / directory
                if folder.is_dir():
                    for path in folder.iterdir():
                        if path.is_file():
                            entries.setdefault(path.name.lower(), path)
            self.icon_directories[directory.lower()] = entries
        return entries.get(name.lower())

    # Interface marks stay lossless PNG; catalog icons use lossy WebP to cut downloads.
    @cache
    def convert(self, relative: str, *, png: bool = False) -> str:
        if not relative.startswith("gfx/interface/") or not relative.endswith(".dds"):
            return ""
        source = Path(relative.removeprefix("gfx/interface/"))
        if source.anchor or ".." in source.parts:
            return ""
        path = self.icon_path(relative)
        if not path:
            return ""
        output = (source if source.parts[0] == "icons" else Path("icons") / source).with_suffix(".png" if png else ".webp")
        options = {} if png else {"quality": 90, "method": 4}
        destination = PLANNER / output
        destination.parent.mkdir(parents=True, exist_ok=True)
        try:
            try:
                image = Image.open(path)
            except NotImplementedError:
                image = WikiGenerator._decode_uncompressed_dx10_dds(path, Image)
            # load() reads the pixels and closes the file, so the encoder thread owns the image.
            image.load()
            self.save(relative, image, destination, options)
        except (OSError, ValueError, NotImplementedError) as exc:
            self.warnings.append(f"Cannot convert {relative}: {exc}")
            return ""
        return output.as_posix()

    def leader_class(self, name: str, frame: int) -> str:
        """Cuts a leader class badge from the game's strip of square frames, counted from 1."""
        relative = "gfx/interface/icons/leaders/leaders_large.dds"
        path = self.icon_path(relative)
        if not path:
            return ""
        output = Path("icons/leaders") / f"{name}.webp"
        (PLANNER / output).parent.mkdir(parents=True, exist_ok=True)
        try:
            with Image.open(path) as strip:
                width = strip.width // 4
                if not 1 <= frame <= 4:
                    return ""
                badge = strip.crop(((frame - 1) * width, 0, frame * width, strip.height))
        except (OSError, ValueError, NotImplementedError) as exc:
            self.warnings.append(f"Cannot convert {relative}: {exc}")
            return ""
        self.save(relative, badge, PLANNER / output, {"quality": 90, "method": 4})
        return output.as_posix()

    def picture(self, key: str, block: Block) -> dict:
        """Exports an origin's designer picture and returns the entry fields that name it.

        A picture is a 220x115 event picture in most cases. Origins sharing a texture share the file.
        """
        texture, resolved = origin_texture(block, self.sprites)
        path = self.picture_file(texture)
        if not resolved:
            self.unresolved_pictures.append(key)
        return {"picture": path, **({} if resolved else {"pictureFallback": True})} if path else {}

    @cache
    def picture_file(self, relative: str) -> str:
        file = self.files.find(relative)
        if not file:
            return ""
        output = Path("icons/origin_pictures") / f"{Path(relative).stem}.webp"
        (PLANNER / output).parent.mkdir(parents=True, exist_ok=True)
        try:
            try:
                image = Image.open(file.path)
            except NotImplementedError:
                image = WikiGenerator._decode_uncompressed_dx10_dds(file.path, Image)
            image.load()
        except (OSError, ValueError, NotImplementedError) as exc:
            self.warnings.append(f"Cannot convert {relative}: {exc}")
            return ""
        self.save(relative, image.convert("RGB"), PLANNER / output, {"quality": 90, "method": 4})
        return output.as_posix()

    def save(self, relative: str, image: Image.Image, destination: Path, options: dict) -> None:
        # A second conversion to the same file waits for the first, so the later one wins as in a serial run.
        earlier = self.saves.get(destination)
        if earlier:
            earlier[1].exception()
        self.saves[destination] = (relative, self.pool.submit(image.save, destination, **options))

    def portraits(self, keys) -> None:
        """Draws icons/portraits/<key>.webp. The app shows a picture it lacks as missing."""
        renderer = art.Art(self.files)
        destination = PLANNER / "icons/portraits"
        destination.mkdir(parents=True, exist_ok=True)
        for key in dict.fromkeys(keys):
            try:
                image = renderer.portrait(key)
            except (OSError, ValueError, KeyError, IndexError, struct.error) as exc:
                self.warnings.append(f"Cannot draw the portrait {key}: {exc}")
                continue
            if image:
                self.save(f"portrait {key}", image, destination / f"{key}.webp", {"quality": 90, "method": 4})

    def homeworlds(self, classes: list[dict]) -> list[str]:
        """Draws the room of each species class on a homeworld of each climate (icons/rooms/<class>_<planet
        class>.webp) and the globe of each planet class a homeworld can be (icons/planets/<planet class>.webp),
        and returns those planet classes."""
        playset = designs.Playset(self.files)
        renderer = art.Art(self.files)
        room = playset.default.first_scalar("room", "") or "default_room"
        planets = dict.fromkeys((*playset.home_planets, "pc_ark"))
        for pick in playset.picks.values():
            planets.update(dict.fromkeys(name for name in (pick.preference, pick.colony) if name))
        rooms = [("rooms", f"{c['id']}_{planet}", renderer.room, (room, playset.classes[c["id"]].culture, planet))
                 for c in classes for planet in ("pc_continental", "pc_desert", "pc_arctic")]
        globes = [("planets", planet, renderer.globe, (planet,)) for planet in planets]
        drawn = []
        for folder, name, draw, inputs in rooms + globes:
            destination = PLANNER / "icons" / folder
            destination.mkdir(parents=True, exist_ok=True)
            try:
                image = draw(*inputs)
            except (OSError, ValueError, KeyError, IndexError, struct.error) as exc:
                self.warnings.append(f"Cannot draw {folder} {name}: {exc}")
                continue
            if image:
                self.save(f"{folder} {name}", image, destination / f"{name}.webp", {"quality": 85, "method": 4})
                if folder == "planets":
                    drawn.append(name)
        return drawn

    def finish(self) -> None:
        """Waits for every icon file and warns about the files the encoder could not write."""
        self.pool.shutdown()
        for relative, future in self.saves.values():
            if future.exception():
                self.warnings.append(f"Cannot convert {relative}: {future.exception()}")

    def sprite_texture(self, name: str) -> str:
        if not name:
            return ""
        return self.sprites.get(name) or self.sprites_lower.get(name.lower(), "")

    def concept(self, key: str, block: Block | None = None) -> str:
        if block:
            bank = block.first_block("databank")
            sprite = block.first_scalar("icon") or block.first_scalar("texture") or ""
            if not sprite and bank:
                sprite = bank.first_scalar("icon", "")
            icon = self.convert(self.sprite_texture(sprite) or sprite)
            if icon:
                return icon
        stem = key.removeprefix("concept_")
        slug = stem.lower()
        folder = {"pop": "pop_categories", "trait": "traits", "leader": "traits",
                  "auth": ICON_FOLDERS["authority"], "civic": ICON_FOLDERS["civic"],
                  "district": "districts", "sm": "modules"}.get(slug.partition("_")[0], "concepts")
        candidates = (
            f"gfx/interface/icons/{folder}/{key}.dds",
            f"gfx/interface/icons/{folder}/{slug}.dds",
            f"gfx/interface/icons/{folder}/concept_{slug}.dds",
            f"gfx/interface/icons/resources/{slug}.dds",
        )
        for relative in dict.fromkeys(candidates):
            if icon := self.convert(relative):
                return icon
        for sprite in (f"GFX_{slug}_icon", f"GFX_{slug}", f"GFX_text_{slug}"):
            if icon := self.convert(self.sprite_texture(sprite)):
                return icon
        return ""

    def tradition_category(self, category: str) -> str:
        """The art of a tradition tree: its category sprite, or the tree icon named after it."""
        stem = category.removeprefix("tradition_")
        return (self.convert(self.sprites.get(f"GFX_tradition_category_icon_{category}", ""))
                or self.convert(f"gfx/interface/icons/traditions/tree_icons/tradition_icon_{stem}.dds"))

    def get(self, kind: str, key: str, block: Block, inherited: str = "") -> str:
        explicit = (block.first_scalar("icon") or "").replace("\\", "/").lstrip("/")
        folder = ICON_FOLDERS[kind]
        candidates = []
        if explicit in self.sprites:
            candidates.append(self.sprites[explicit])
        elif explicit.endswith(".dds"):
            candidates.append(explicit)
        elif explicit:
            candidates.append(f"{folder}/{explicit}.dds")
        if kind in ("job", "variant"):
            if not explicit and inherited:
                return inherited
            if explicit and not explicit.endswith(".dds"):
                candidates.insert(0, f"jobs/job_{explicit}.dds")
            candidates.extend((f"jobs/job_{key}.dds", f"jobs/{key}.dds"))
        elif kind == "tradition":
            if sprite := self.sprites.get(f"GFX_{key}"):
                candidates.append(sprite)
            name = key.removeprefix("tr_")
            candidates.extend((f"traditions/{key}.dds", f"traditions/tradition_{name}.dds"))
            if name.endswith(("_adopt", "_finish")):
                tree = name.rsplit("_", 1)[0]
                if sprite := self.sprites.get(f"GFX_tradition_category_icon_tradition_{tree}"):
                    candidates.append(sprite)
                candidates.append(f"traditions/tree_icons/tradition_icon_{tree}.dds")
        elif kind == "edict" or explicit.startswith("GFX_edict_type_"):
            candidates.append("resources/time.dds" if explicit == "GFX_edict_type_time" else "menu_icon_edicts.dds")
        elif kind == "policy":
            candidates.append("menu_icon_policies.dds")
        else:
            candidates.append(f"{folder}/{key}.dds")
        for candidate in candidates:
            relative = candidate if candidate.startswith("gfx/") else "gfx/interface/icons/" + candidate
            icon = self.convert(relative)
            if icon:
                return icon
        if not inherited:
            default = ICON_DEFAULTS.get(kind, "")
            if default and (icon := self.convert("gfx/interface/icons/" + default)):
                return icon
            if kind != "job":
                self.missing.append(key)
        return inherited

    def government(self, key: str, block: Block) -> str:
        authority = government_authority(key, block)
        name = AUTHORITY_ICON_ALIASES.get(authority, authority) if authority else ""
        if name and (icon := self.convert(f"gfx/interface/icons/governments/authorities/{name}.dds")):
            return icon
        return self.convert("gfx/interface/icons/governments/authorities/unknown.dds")


class PlannerCatalog(LocalizationCatalog):
    def __init__(self, scripts: Scripts):
        super().__init__()
        # The offline planner has no live empire scope. Use the game's default branch.
        defined = {}
        for doc in scripts.documents("scripted_loc"):
            for e in doc.all("defined_text"):
                if isinstance(e.value, Block):
                    defined.setdefault(e.value.first_scalar("name"), e.value)
        self.defaults = {name: default for name, block in defined.items() if (default := block.first_scalar("default"))}
        self.defined = {name.lower(): block.first_scalar("default", "")
                        for name, block in defined.items() if name}
        self.bracket_targets: set[str] = set()

    def _render_key(self, key: str, *, link_for, stack: tuple[str, ...], fallback: str | None) -> str:
        if key.startswith("job_pop_cat_"):
            key = key.removeprefix("job_")
        if key.endswith("_with_icon") and key not in self.values:
            key = key.removesuffix("_with_icon")
        return super()._render_key(key, link_for=link_for, stack=stack, fallback=fallback)

    def scripted_text(self, match: re.Match[str], stack: tuple[str, ...] = ()) -> str:
        key = self.defaults.get(match[1])
        patron = PATRON_COLORS.get(match[1])
        if patron and any(stem in loc_key for loc_key in stack for stem in (patron, patron.removeprefix("the_"))):
            color = f"{patron}_color_article_cap"
            if color in self.values:
                key = color
        if key not in self.values:
            return match[0]
        space = " " if match.start() and match.string[match.start() - 1].isalnum() else ""
        return f"{space}${key}$"

    def defined_text(self, match: re.Match[str]) -> str:
        name = match[1].lower()
        if name not in self.defined:
            return match[0]
        key = self.defined[name]
        return f"${key}$" if key and key in self.values else ""

    def bare_icon(self, match: re.Match[str]) -> str:
        # Some strings use the icon itself as the resource or stat name.
        key = match[1]
        if key.startswith("job_"):
            return match[0]
        if key in ("physics", "society", "engineering"):
            key += "_research"
        resource = key.removeprefix("sr_").removesuffix("_research")
        for candidate in (key, f"r_{resource}", key.upper()):
            if candidate in self.values:
                return f"${candidate}$\x01 "
        return match[0]

    @staticmethod
    def lower_after_icon(text: str) -> str:
        def lower_word(match: re.Match[str]) -> str:
            word = match[2]
            following = re.match(r"\s+([A-Za-z][A-Za-z'-]*)", match.string[match.end():])
            if word[0].isupper() and following and following[1][0].isupper():
                return match[1] + word
            return match[1] + word[0].lower() + word[1:]
        text = re.sub(r"\x01(\s+)([A-Za-z][A-Za-z'-]*)", lower_word, text)
        return text.replace("\x01", "")

    def _render_text(self, text: str, *, link_for, stack: tuple[str, ...]) -> str:
        if link_for:
            for match in _CONCEPT_WITH_LABEL_RE.finditer(text):
                self.bracket_targets.add(match.group(1))
            for match in _CONCEPT_RE.finditer(text):
                self.bracket_targets.add(match.group(1))
        if link_for and "§" in text:
            # Sentinels survive the colour stripping; highlight_tokens turns them into tokens.
            text = HIGHLIGHT.sub(lambda m: f"\x0e{m[1]}\x0f", text)
        if "$" in text and "[" in text:
            # Game text sometimes wraps a dynamic name in a loc reference: $[scope.GetName]$.
            text = re.sub(r"\$(\[[^\]\n]+\])\$", r"\1", text)
            text = re.sub(r"\bthe\s+\[solar_system\.GetName\]\s+system\b",
                          "[solar_system.GetName]", text, flags=re.I)
        if "[" in text:
            text = text.replace("[Ruler.GetTitle]", "$RULER$")
            text = re.sub(r"\[\s*(?:[\w]+\s*\.\s*)*ideology\s*\.\s*Get(?:Name|EthicNoun)\s*\]",
                          "$IDEOLOGY$", text, flags=re.I)
            text = SCRIPTED_TEXT.sub(lambda m: self.scripted_text(m, stack), text)
            text = re.sub(r"\[([A-Za-z_][A-Za-z0-9_]*)\]", self.defined_text, text)
            text = DYNAMIC_BRACKET.sub(self.dynamic_text, text)
            text = re.sub(r"\bthe (our|your species)\b", self.drop_article, text, flags=re.I)
            text = re.sub(r"\bevery (our|your species) (\w+)", self.rephrase_every, text, flags=re.I)
        if "£" in text:
            text = BARE_ICON.sub(self.bare_icon, text)
        if link_for and "$" in text:
            # The base catalog renders every reference as a plain label. A reference to a whole
            # tooltip keeps the links and highlights its own text marks.
            def carries_marks(key: str, seen: frozenset[str]) -> bool:
                raw = self.get(key)
                if raw is None or key in seen:
                    return False
                if len(raw) > 60 or "\\n" in raw or "\n" in raw or "['" in raw:
                    return True
                return any(carries_marks(ref, seen | {key}) for ref in _REFERENCE_RE.findall(raw))

            def nested(match: re.Match[str]) -> str:
                if match[1] in stack or not carries_marks(match[1], frozenset()):
                    return match[0]
                return self._render_key(match[1], link_for=link_for, stack=stack, fallback=None)
            text = _REFERENCE_RE.sub(nested, text)
        # The wiki strips whitespace from every fragment. A nested tooltip can
        # supply the line breaks between two paragraphs of its parent.
        if len(stack) > 1:
            rendered = super()._render_text(f"\0{text}\0", link_for=link_for, stack=stack)[1:-1]
        else:
            rendered = super()._render_text(text, link_for=link_for, stack=stack)
        rendered = self.lower_after_icon(rendered) if "\x01" in rendered else rendered
        # Some strings name a resource and then repeat it as its icon: "Unity (£unity£)".
        rendered = re.sub(r"\b((?:[A-Z][\w'-]*)(?: [A-Z][\w'-]*)*) \(\s*\1\s*\)", r"\1", rendered)
        if "DLC Requirement:" in rendered:
            rendered = re.sub(r"(?m)^[ \t]*DLC Requirement:[^\n]*(?:\n|$)", "", rendered)
            rendered = re.sub(r"\n{3,}", "\n\n", rendered).strip()
        return rendered

    def dynamic_text(self, match: re.Match[str]) -> str:
        raw = re.sub(r"\s*\.\s*", ".", match[1].strip())
        last = raw.rsplit(".", 1)[-1]
        before = match.string[:match.start()]
        replacement = ""
        if last in ("GetAdj", "GetSpeciesAdj", "GetAdjective", "GetSpeciesAdjective"):
            replacement = "our"
        elif last in ("GetSpeciesNamePlural", "GetSpeciesName"):
            if last == "GetSpeciesNamePlural" and re.search(r"\bother\s+$", before, re.I):
                replacement = "species"
            else:
                replacement = "your species"
        elif last in ("GetName", "GetNamePlural", "GetRealName", "GetHomeWorldName"):
            simple = re.fullmatch(r"([A-Za-z0-9_]+)\.(GetName(?:Plural)?)", raw)
            preserve = False
            if simple:
                object_id, getter = simple.groups()
                if object_id.lower() == "solar_system":
                    replacement = "the system"
                else:
                    loc_key = f"job_{object_id}{'_plural' if getter == 'GetNamePlural' else ''}"
                    if self.get(loc_key) or (
                            loc_key.startswith("job_pop_cat_") and self.get(loc_key.removeprefix("job_"))):
                        preserve = True
            if preserve:
                return match[0]
            if not replacement:
                replacement = "this planet"
        elif last == "GetIcon":
            return match[0]
        elif last.endswith("_timer") or last.endswith("Timer"):
            replacement = "a later date"
        elif re.fullmatch(r"Get(?:Miner|Forger)Var\d+", last):
            replacement = "X"
        elif last in DYNAMIC_STATUS:
            replacement = DYNAMIC_STATUS[last]
        elif last.startswith("Get"):
            replacement = re.sub(r"(?<=[a-z0-9])(?=[A-Z])", " ", last[3:]).strip() or "X"
        elif "_" in last:
            replacement = "X"
        else:
            replacement = re.sub(r"(?<=[a-z0-9])(?=[A-Z])", " ", last).strip() or "X"
        prefix = before.rstrip(" \t\u00a0\x0e")
        if replacement and (not prefix or prefix[-1] in ".!?\n"):
            replacement = replacement[0].upper() + replacement[1:]
        return replacement

    @staticmethod
    def drop_article(match: re.Match[str]) -> str:
        word = match[1]
        if match[0][0].isupper():
            word = word[0].upper() + word[1:]
        return word

    @staticmethod
    def rephrase_every(match: re.Match[str]) -> str:
        owner = "ours" if match[1].lower() == "our" else match[1]
        return f"every {match[2]} of {owner}"


def modifier_loc_keys(key: str):
    upper = key.upper()
    old = [f"mod_{key}", f"MOD_{upper}", f"MOD_COUNTRY_{upper}",
           key if key.endswith(("_mult", "_add")) else ""]
    seen = set()
    for loc in old:
        if loc and loc not in seen:
            seen.add(loc)
            yield loc
    bases = [key]
    for suffix in ("_mult", "_add"):
        if key.endswith(suffix):
            base = key[:-len(suffix)]
            if base not in bases:
                bases.append(base)
    new = [key, upper]
    for base in bases[1:]:
        base_upper = base.upper()
        new += [f"mod_{base}", f"MOD_{base_upper}", f"MOD_COUNTRY_{base_upper}",
                base, base_upper]
        new += [f"MOD_{scope}_{base_upper}" for scope in MODIFIER_SCOPES]
    new += [f"MOD_{scope}_{upper}" for scope in MODIFIER_SCOPES]
    for loc in new:
        if loc and loc not in seen:
            seen.add(loc)
            yield loc


def _tokens_match(left: tuple[str, ...], right: tuple[str, ...]) -> bool:
    if len(left) != len(right):
        return False
    if sorted(left) == sorted(right):
        return True
    used = [False] * len(right)
    order = sorted(left, key=len)
    def fit(index: int) -> bool:
        if index == len(order):
            return True
        a = order[index]
        for j, b in enumerate(right):
            if used[j]:
                continue
            if a == b or (len(a) >= 4 and len(b) >= 4 and (a.startswith(b) or b.startswith(a))):
                used[j] = True
                if fit(index + 1):
                    return True
                used[j] = False
        return False
    return fit(0)


def _fuzzy_modifier_candidates(catalog: LocalizationCatalog) -> dict[int, list[tuple[str, tuple[str, ...]]]]:
    by_length: dict[int, list[tuple[str, tuple[str, ...]]]] = {}
    for loc_key in sorted(catalog.values):
        if not loc_key.upper().startswith("MOD_") or loc_key.upper().endswith("_DESC"):
            continue
        tokens = tuple(part for part in loc_key[4:].lower().split("_") if part)
        by_length.setdefault(len(tokens), []).append((loc_key, tokens))
    return by_length


def _has_value_placeholder(catalog: LocalizationCatalog, loc: str) -> bool:
    seen: set[str] = set()
    pending = [loc]
    while pending:
        key = pending.pop()
        if key in seen:
            continue
        seen.add(key)
        raw = catalog.get(key)
        if not raw:
            continue
        if re.search(r"\$(?:VALUE|VAL)(?![A-Za-z0-9_])", raw):
            return True
        pending.extend(_REFERENCE_RE.findall(raw))
    return False


def _fuzzy_modifier_label(catalog: LocalizationCatalog, key: str, text,
                          candidates: dict[int, list[tuple[str, tuple[str, ...]]]]) -> str:
    base = key
    for suffix in ("_mult", "_add"):
        base = base.removesuffix(suffix)
    key_tokens = tuple(part for part in base.lower().split("_") if part)
    if len(key_tokens) < 2:
        return ""
    scope_tokens = {scope.lower() for scope in MODIFIER_SCOPES}
    for token_count in (len(key_tokens), len(key_tokens) + 1):
        for loc_key, tokens in candidates.get(token_count, ()):
            if token_count == len(key_tokens) + 1:
                if not tokens or tokens[0] not in scope_tokens:
                    continue
                tokens = tokens[1:]
            if not _tokens_match(key_tokens, tokens):
                continue
            raw = catalog.get(loc_key)
            if not raw or _has_value_placeholder(catalog, loc_key):
                continue
            label = text(loc_key)
            if label and not re.search(r"[\n£§$\[\]]", label):
                return label
    return ""


def _folded_loc_keys(catalog: LocalizationCatalog) -> dict[str, str]:
    folded = {}
    for key in sorted(catalog.values):
        folded.setdefault(key.lower(), key)
    return folded


def _pattern_modifier_label(key: str, label_for) -> str:
    if match := re.fullmatch(r"pop_ethic_(.+)_attraction_(?:add|mult)", key):
        ethic = label_for(f"ethic_{match[1]}")
        attraction = label_for("ETHICS_ATTRACTION")
        if ethic and attraction:
            return f"{ethic} {attraction}"
    if match := re.fullmatch(r"pop_category_([a-z0-9_]+)_upkeep_mult", key):
        category = label_for(f"pop_cat_{match[1]}")
        if category:
            return f"{category} Pop Resource Upkeep"
    return ""


def modifier_names(catalog: LocalizationCatalog, stat_keys: set[str], text=None) -> dict[str, str]:
    render_label = text or (lambda loc: catalog.resolve_plain(loc))
    names = {}
    fuzzy_candidates = None
    folded = None

    def label_for(loc: str) -> str:
        raw = catalog.get(loc)
        if not raw or _has_value_placeholder(catalog, loc):
            return ""
        rendered = render_label(loc)
        if rendered and not re.search(r"[\n£§$\[\]]", rendered):
            return rendered
        return ""

    for key in sorted(stat_keys):
        label = next((found for loc in modifier_loc_keys(key) if (found := label_for(loc))), "")
        if not label:
            if folded is None:
                folded = _folded_loc_keys(catalog)
            label = next((found for loc in modifier_loc_keys(key)
                          if (actual := folded.get(loc.lower())) and (found := label_for(actual))), "")
        if not label:
            if fuzzy_candidates is None:
                fuzzy_candidates = _fuzzy_modifier_candidates(catalog)
            label = _fuzzy_modifier_label(catalog, key, render_label, fuzzy_candidates)
        if not label:
            label = _pattern_modifier_label(key, label_for)
        if label:
            names[key] = label
    return names


SCALE_ABBREVIATION_LOCS = {
    "dsc": "dsc_name",
    "evopred": "origin_evolutionary_predators",
    "shroud_forged": "origin_shroud_forged",
}
SCALE_NAME_LOCS = {
    "paragon_memory_vault": "paragon_leader_trait",
    "value:num_chip_slave": "job_neural_chip_plural",
    "value:num_chip_slave_halved": "job_neural_chip_plural",
    "value:num_chip_slave_raw": "job_neural_chip_plural",
    "value:storm_building_production_multiplier": "output_from_storm_protection_buildings",
}


def _scale_loc_text(catalog: LocalizationCatalog, key: str) -> str:
    if not catalog.get(key):
        return ""
    text = re.sub(r"\s+", " ", catalog.resolve_plain(key)).strip()
    return "" if re.search(r"[$\[\]£§]", text) else text


def _scale_concept_label(catalog: LocalizationCatalog, base: str) -> str:
    key = SCALE_NAME_LOCS.get(base)
    if not key:
        return ""
    text = _scale_loc_text(catalog, key)
    if key == "output_from_storm_protection_buildings":
        match = re.search(r"Output from (.+?):?$", text)
        if match:
            text = match.group(1).removesuffix(" Buildings")
    return text


def _readable_scale_name(base: str, catalog: LocalizationCatalog | None = None) -> str:
    if catalog and (concept := _scale_concept_label(catalog, base)):
        return concept
    text = re.sub(r"^(?:value|modifier|trigger):", "", base)
    if base.startswith("trigger:"):
        text = text.removeprefix("has_")
    if base.startswith("value:"):
        text = re.sub(r"^percent_", "", text)
    if text.endswith("_index"):
        text = text[: -len("_index")] + ("_tier" if "tenet" in text else "")
    text = re.sub(r"\bnon_gestalt\b", "non-gestalt", text)
    text = re.sub(r"_(?:as_)?(?:value|mult|multiplier|modifier|percentage|count|factor|add|raw|halved|mod)$", "", text)
    text = re.sub(r"^scripted_", "", text)
    text = re.sub(r"^(?:count|num)_", "", text)
    words = text.split("_") if text else []
    chunks: list[tuple[str, bool]] = []
    index = 0
    while index < len(words):
        for token, loc_key in SCALE_ABBREVIATION_LOCS.items():
            parts = token.split("_")
            if words[index:index + len(parts)] == parts:
                label = _scale_loc_text(catalog, loc_key) if catalog else ""
                if label:
                    chunks.append((label, True))
                    index += len(parts)
                    break
        else:
            chunks.append((words[index], False))
            index += 1
    small = {"a", "an", "and", "for", "from", "in", "of", "on", "or", "the", "to"}
    rendered = []
    for position, (chunk, literal) in enumerate(chunks):
        if literal:
            rendered.append(f"({chunk})")
        else:
            rendered.append(chunk.lower() if position and chunk.lower() in small else chunk[:1].upper() + chunk[1:])
    return " ".join(rendered) or base


def _scale_params(raw: str) -> dict[str, str]:
    parts = raw.split("|")
    return {parts[i]: parts[i + 1] for i in range(1, len(parts) - 1, 2)}


def _scale_modifier_param_label(catalog: LocalizationCatalog, raw: str) -> str:
    modifier = _scale_params(raw).get("MODIFIER")
    if not modifier:
        return ""
    return _modifier_scale_name(catalog, modifier) or _readable_scale_name(f"modifier:{modifier}", catalog)


def _modifier_scale_name(catalog: LocalizationCatalog, key: str) -> str:
    for loc in modifier_loc_keys(key):
        if not catalog.get(loc):
            continue
        label = catalog.resolve_plain(loc)
        if not label or re.search(r"[\n£§$\[\]]", label) or re.search(r"\w+:\w*_\w+", label):
            continue
        return re.sub(r"\s+", " ", label).strip()
    return ""


def _scale_value_loc(catalog: LocalizationCatalog, scripts: Scripts, loc: str) -> dict | None:
    raw = catalog.get(loc)
    if not raw or "$NAME$" not in raw or "$VALUE$" not in raw:
        return None
    text = LOC_VARIABLE.sub(scripts.variable, raw.replace("$NAME$", "\x02").replace("$VALUE$", "\x03"))
    rendered = catalog._render_text(text, link_for=None, stack=())
    rendered = re.sub(r"\$@[^$]*\$", lambda match: "X%" if "%" in match[0] else "X", rendered)
    rendered = re.sub(r"\s+", " ", rendered).strip()
    match = re.match(r"^\x02\s*(.*?)\s*:\s*\x03\s*(.*)$", rendered)
    if not match:
        return None
    phrase, suffix = (re.sub(r"\s+", " ", part).strip() for part in match.groups())
    if any(char in phrase + suffix for char in "$[]£§"):
        return None
    if not phrase.lower().startswith("per "):
        return {"name": phrase} if phrase else None
    result = {"phrase": phrase}
    if suffix:
        result["suffix"] = suffix
    return result


def scale_labels(entries: dict, catalog: LocalizationCatalog, scripts: Scripts) -> dict[str, dict]:
    bases, fixes, values = set(), {}, {}

    def visit(block) -> None:
        if not isinstance(block, (list, tuple)):
            return
        fix = next((value for key, _, value in block
                    if isinstance(value, str) and key == "fix_key"), None) if all(
            isinstance(item, (list, tuple)) and len(item) == 3 for item in block) else None
        for item in block:
            if not (isinstance(item, (list, tuple)) and len(item) == 3):
                continue
            key, _, value = item
            if key == "mult" and isinstance(value, str) and not re.fullmatch(r"[+-]?(?:\d+(?:\.\d*)?|\.\d+)", value):
                raw = re.sub(r"^(?:\w+\.)*", "", value)
                base = raw.split("|")[0]
                if base:
                    bases.add(base)
                    values.setdefault(base, set()).add(re.sub(r"\|+$", "", raw))
                    if fix:
                        fixes.setdefault(base, []).append(fix)
            if isinstance(value, (list, tuple)):
                visit(value)

    for entry in entries.values():
        visit(entry.get("script", []))

    labels = {}
    for base in sorted(bases):
        if base.startswith("modifier:"):
            name = _modifier_scale_name(catalog, base[len("modifier:"):])
            labels[base] = {"name": name} if name else {"name": _readable_scale_name(base, catalog)}
            continue
        if base.startswith("value:scripted_modifier_"):
            specific = {}
            for raw in sorted(values.get(base, [])):
                if name := _scale_modifier_param_label(catalog, raw):
                    specific[raw] = {"name": name}
            if specific:
                if len({tuple(sorted(label.items())) for label in specific.values()}) == 1:
                    labels[base] = next(iter(specific.values()))
                else:
                    labels.update(specific)
                continue
        candidates = []
        if base.startswith("value:"):
            name = base[len("value:"):]
            fixes_for = list(dict.fromkeys(fixes.get(base, [])))
            roots = [name]
            for root in list(roots):
                stripped = re.sub(r"^(?:count|num)_", "", root)
                if stripped != root:
                    roots.append(stripped)
                without_any = re.sub(r"^any_", "", stripped)
                if without_any != stripped:
                    roots.append(without_any)
            stems = []
            for root in dict.fromkeys(roots):
                stems.append(root)
                for suffix in ("_value", "_mult", "_multiplier", "_modifier", "_percentage", "_count", "_factor"):
                    if root.endswith(suffix) and root[:-len(suffix)]:
                        stems.append(root[:-len(suffix)])
            stems = list(dict.fromkeys(stems))
            candidates = [*fixes_for]
            for stem in stems:
                candidates += [stem, f"per_{stem}"]
            for stem in stems:
                if stem.endswith("s") and not stem.endswith("ss"):
                    candidates.append(f"per_{stem[:-1]}")
        else:
            candidates = [*fixes.get(base, []), base, f"per_{base}"]
        info = next((found for loc in dict.fromkeys(candidates)
                     if (found := _scale_value_loc(catalog, scripts, loc))), None)
        labels[base] = info or {"name": _readable_scale_name(base, catalog)}
    return labels


def modifier_percentages(scripts: Scripts, catalog: LocalizationCatalog, stat_keys: set[str],
                         static_modifiers: dict | None = None,
                         scripted_modifiers: dict | None = None) -> dict[str, bool]:
    if scripted_modifiers is None:
        scripted_modifiers = scripts.definitions("scripted_modifiers", "modifier")
    if static_modifiers is None:
        static_modifiers = scripts.definitions("static_modifiers", "modifier")
    flags = {}
    for key, definition in scripted_modifiers.items():
        value = definition.block.first_scalar("percentage")
        if value in ("yes", "no"):
            flags[key] = value == "yes"
    def basic_percent(key: str) -> bool:
        if key in flags:
            return flags[key]
        return is_percentage(key) or bool(PERCENT_STAT.search(key))
    def formatted_percent(key: str) -> bool:
        for loc in modifier_loc_keys(key):
            raw = catalog.get(loc)
            if raw and PERCENT_VALUE.search(raw):
                return True
        return False
    result = dict(flags)
    for key in sorted(stat_keys):
        if key in flags:
            continue
        if basic_percent(key) or formatted_percent(key):
            result[key] = True
            continue
        definition = static_modifiers.get(key)
        if definition:
            inner = [e.key for e in definition.block.assignments()
                     if e.key and isinstance(e.value, Scalar) and as_number(e.value.value) is not None]
            if any(basic_percent(inner_key) or formatted_percent(inner_key) for inner_key in inner):
                result[key] = True
    return result


def link_token(key: str, label: str) -> str | None:
    """A token for a game link whose label is a short name."""
    if not label or "\n" in label or "⟦" in label:
        return None
    # A coloured span inside the link label is body styling, not part of its text.
    label = label.replace("\x0e", "").replace("\x0f", "")
    if not label.strip() or len(label) > 60:
        return None
    space = " " if label[0] == " " else ""
    return f"{space}⟦{key}|{label.strip()}⟧"


def highlight_tokens(text: str) -> str:
    """Highlighted spans become ⟦?label⟧ unless they hold a number or a link already."""
    def span(match: re.Match[str]) -> str:
        label = match[1].strip()
        if ("⟦" in label or not re.search(r"[A-Za-z]{3}", label) or re.search(r"\d", label)
                or len(label) > 60 or label.endswith(":") or label.startswith("Unlocks")
                or (label[:1].islower() and " " in label)):
            return match[1]
        return f"⟦?{label}⟧" if label == match[1] else match[1].replace(label, f"⟦?{label}⟧")
    text = re.sub(r"\x0e([^\x0e\x0f]*)\x0f", span, text)
    return text.replace("\x0e", "").replace("\x0f", "")


def database_label(token: str) -> str:
    # A database concept can specify a particular swap, e.g. authority:base:swap.
    kind, sep, value = token.partition(":")
    if not sep:
        return token
    key, _, swap = value.partition(":")
    prefix = LOC_PREFIX.get(kind, "")
    return swap or (key if key.startswith(prefix) else prefix + key)


def label_reference(raw: str) -> str:
    if match := re.fullmatch(r"\$([\w.-]+)\$", raw):
        return match[1].removesuffix("_with_icon").removesuffix("_plural")
    if match := re.fullmatch(r"\[(\w+)\.GetName(?:Plural)?\]", raw):
        return "job_" + match[1]
    return ""


class Entries:
    MODIFIER_METADATA = frozenset({
        "icon", "icon_frame", "custom_tooltip", "show_only_custom_tooltip",
        "apply_modifier_to_other_planets", "important", "hide_from_country_list",
        "trigger", "potential", "limit", "mult", "multiplier",
    })
    DEPOSIT_METADATA = frozenset({"mult", "multiplier", "trigger", "potential", "limit", "modifier"})
    REGULATION_MODIFIERS = {
        "add_default_planet_regulation_modifier": ("add", "planet_population_control"),
        "remove_default_planet_regulation_modifier": ("remove", "planet_population_control"),
        "add_gestalt_planet_regulation_modifier": ("add", "planet_population_control_gestalt"),
        "remove_gestalt_planet_regulation_modifier": ("remove", "planet_population_control_gestalt"),
        "add_robot_planet_regulation_modifier": ("add", "planet_robot_assembly_control"),
        "remove_robot_planet_regulation_modifier": ("remove", "planet_robot_assembly_control"),
    }
    SCOPE_WRAPPERS = frozenset({"owner", "owner?", "from", "root", "this", "prev", "controller", "solar_system"})

    def __init__(self, catalog: LocalizationCatalog, icons: Icons, scripts: Scripts, triggers: dict[str, list]):
        self.catalog = catalog
        self.icons = icons
        self.scripts = scripts
        self.triggers = triggers
        self.origin_count = 0
        self.missing = []
        self.entries = {}
        self.loc_ids = {}
        self.link_targets = {}
        self.objects = set()
        self.stat_keys = set()
        self.requirement_texts: dict[str, str] = {}
        self.modifier_links: dict[str, str] = {}
        self._texts_prepared = False

    REQUIREMENT_SECTIONS = ("potential", "playable", "possible", "allow", "trigger", "prerequisites")

    def prepare_texts(self) -> None:
        """Render condition text keys and linked modifier labels before link targets are built."""
        if self._texts_prepared:
            return
        self._texts_prepared = True
        keys = set()

        def walk(rows) -> None:
            if not isinstance(rows, (list, tuple)):
                return
            for row in rows:
                if not isinstance(row, (list, tuple)) or len(row) < 3:
                    continue
                key, _, value = row
                if not isinstance(value, (list, tuple)):
                    continue
                if isinstance(key, str) and key.lower() in ("custom_tooltip", "custom_tooltip_fail", "triggered_desc"):
                    continue
                for sub in value:
                    if (isinstance(sub, (list, tuple)) and len(sub) >= 3
                            and sub[0] == "text" and isinstance(sub[2], str)):
                        keys.add(sub[2])
                walk(value)

        for entry in self.entries.values():
            for key, _, value in entry.get("script", []):
                if key in self.REQUIREMENT_SECTIONS and isinstance(value, (list, tuple)):
                    walk(value)
        for rows in self.triggers.values():
            walk(rows)
        for key in sorted(keys):
            if text := self.linked(key):
                self.requirement_texts[key] = text
        linked = modifier_names(self.catalog, self.stat_keys, self.linked)
        self.modifier_links = {key: text for key, text in linked.items() if LINK_TOKEN.search(text)}

    def object_name(self, match: re.Match[str]) -> str:
        key = database_label(match[0])
        if ":" in match[0]:
            self.objects.add(key.removesuffix("_plural"))
        return self.catalog.resolve_plain(key, fallback=humanize_identifier(key.removeprefix("r_")))

    def plain(self, text: str) -> str:
        # Token keys hold underscores and colons; keep them out of the object-name rewrite.
        keys = []
        def hide(match: re.Match[str]) -> str:
            keys.append(match[1])
            return f"⟦{len(keys) - 1}|{match[2]}⟧"
        text = LINK_TOKEN.sub(hide, text)
        text = self.plain_text(text)
        return re.sub(r"⟦(\d+)\|", lambda m: f"⟦{keys[int(m[1])]}|", text)

    def plain_text(self, text: str) -> str:
        if "[" in text:
            text = re.sub(r"\[\[[^|\]]+\|([^\]]+)\]\]", r"\1", text)
            text = re.sub(r"\[\s*'([^']+)'\s*(?:,\s*([^\]]+))?\]", lambda m: m[2] or m[1], text)
        if "$" in text:
            text = LOC_VARIABLE.sub(self.scripts.variable, text)
            text = re.sub(r"\$(r_\w+)\s+\$\s*", lambda m: self.catalog.resolve_plain(m[1], fallback=""), text)
            if match := re.fullmatch(r"(\w+)\$", text):
                text = self.catalog.resolve_plain(match[1])
            text = re.sub(r"(?<![$\w])([a-z][a-z0-9_]*)\$(?![\w$])",
                          lambda m: self.catalog.resolve_plain(m[1], fallback=""), text)
        if "_" in text or ":" in text:
            text = OBJECT.sub(self.object_name, text)
        text = re.sub(r"(?<=[a-z]{2})\.(?=[A-Z][a-z]+\b)", ". ", text)
        text = re.sub(r" +([.,;:)])|\( +", lambda m: m[1] or "(", text)
        text = re.sub(r"(?m)^[ \t]*\(Current Value:[^\n]*\)[ \t]*(?:\n|$)", "", text)
        return text.replace("**", "").replace("`", "").replace('\\"', '"').strip()

    def text(self, *keys: str) -> str:
        for key in keys:
            if key and self.catalog.get(key) and (text := self.plain(self.catalog.resolve_plain(key))):
                return text
        return ""

    def linked(self, *keys: str) -> str:
        """Like text, with tokens where the game links or highlights a name."""
        for key in keys:
            if key and self.catalog.get(key):
                text = self.plain(highlight_tokens(self.catalog.render_markdown(key, link_for=link_token)))
                if text:
                    return text
        return ""

    def missing_tooltip_warnings(self) -> list[str]:
        warnings: list[str] = []
        seen: set[tuple[str, str]] = set()

        def walk(entry_id: str, source: str, rows) -> None:
            if not isinstance(rows, (list, tuple)):
                return
            for row in rows:
                if not isinstance(row, (list, tuple)) or len(row) < 3:
                    continue
                key, _, value = row[0], row[1], row[2]
                if isinstance(value, (list, tuple)):
                    walk(entry_id, source, value)
                elif (key in ("custom_tooltip", "custom_tooltip_with_modifiers",
                              "custom_tooltip_fail")
                      and isinstance(value, str) and value not in ("", "yes", "no")
                      and not self.catalog.get(value)):
                    identity = (entry_id, value)
                    if identity not in seen:
                        seen.add(identity)
                        warnings.append(
                            f"Missing tooltip text for `{value}` in {entry_id} at {source}")
        for entry_id, entry in self.entries.items():
            walk(entry_id, entry.get("source", ""), entry.get("script", []))
        return warnings

    def resolve_links(self, terms: dict) -> None:
        """Turns each ⟦key|label⟧ into ⟦id|label⟧ for a known entry or glossary term, or into its plain label."""
        def target(key: str) -> str | None:
            variants = [key]
            for suffix in ("_plural_with_icon", "_plural", "_with_icon"):
                if key.endswith(suffix):
                    variants.append(key[:-len(suffix)])
                    break
            for variant in variants:
                if variant in self.link_targets:
                    return self.link_targets[variant]
                _, _, stem = variant.partition(":")
                database = database_label(variant) if stem else None
                resources = []
                if variant.startswith(("r_", "i_")):
                    resource = variant[2:]
                    resources = [f"resource:{resource}", f"resource:{resource}_research",
                                 f"resource:sr_{resource}", f"concept:{resource}"]
                elif not variant.startswith(("resource:", "concept:")):
                    resources = [f"resource:{variant}"]
                for candidate in (self.loc_ids.get(variant), variant,
                                  f"concept:{variant.removeprefix('concept_')}",
                                  f"concept:{variant.removeprefix('concept_').lower()}" if variant.startswith("concept_") else None,
                                  *(resource for resource in resources
                                    if resource in self.entries or resource in terms),
                                  self.loc_ids.get(database) if database else None,
                                  f"concept:{database}" if database else None,
                                  stem.partition(":")[0] or None):
                    if candidate and (candidate in self.entries or candidate in terms):
                        return candidate
            return None

        def resolve(text: str) -> str:
            return LINK_TOKEN.sub(lambda m: f"⟦{t}|{m[2]}⟧" if (t := target(m[1])) else m[2], text)

        def resolve_ops(ops: list) -> None:
            for op in ops:
                for field in ("text", "heading", "tooltip", "prefix"):
                    if isinstance(op.get(field), str) and "⟦" in op[field]:
                        op[field] = resolve(op[field])
                for option in op.get("options", []):
                    resolve_ops(option.get("ops", []))

        for key, text in self.requirement_texts.items():
            if "⟦" in text:
                self.requirement_texts[key] = resolve(text)
        for key, text in self.modifier_links.items():
            if "⟦" in text:
                self.modifier_links[key] = resolve(text)
        for entry in self.entries.values():
            for field in ("desc", "effects", "drawbacks"):
                if "⟦" in entry.get(field, ""):
                    entry[field] = resolve(entry[field])
            for item in entry.get("triggeredDescs", []):
                item["text"] = resolve(item["text"])
            for key, text in entry.get("modifierTips", {}).items():
                entry["modifierTips"][key] = resolve(text)
            if entry.get("effectOps"):
                resolve_ops(entry["effectOps"])
            for councilor in entry.get("councilors", []):
                for field in ("customTooltip", "conditionalTooltip"):
                    if "⟦" in councilor.get(field, ""):
                        councilor[field] = resolve(councilor[field])

    def modifier_names(self) -> dict[str, str]:
        return modifier_names(self.catalog, self.stat_keys, self.text)

    def _effect_heading(self, key: str, fallback: str, values: dict[str, str]) -> str:
        raw = self.catalog.get(key) or fallback
        for name, value in values.items():
            raw = re.sub(r"\$" + re.escape(name) + r"(?:\|[^$]*)?\$", lambda _match, text=value: text, raw)
        raw = re.sub(r"\$EFFECT(?:\|[^$]*)?\$", "", raw)
        raw = raw.replace("\\n", " ").replace("$TABBED_NEW_LINE$", " ").replace("$NEW_LINE$", " ")
        raw = re.sub(r"§.", "", raw)
        return re.sub(r"\s+", " ", raw).strip()

    def _effect_text(self, key: str, fallback: str, values: dict[str, str] | None = None) -> str:
        raw = self.catalog.get(key) or fallback
        for name, value in (values or {}).items():
            raw = re.sub(r"\$" + re.escape(name) + r"(?:\|[^$]*)?\$", lambda _match, text=value: text, raw)
        raw = (raw.replace("\\n", "\n").replace("$TABBED_NEW_LINE$", "\n")
               .replace("$NEW_LINE$", "\n").replace("$t$", ""))
        raw = re.sub(r"§.", "", raw)
        return "\n".join(" ".join(line.split()) for line in raw.splitlines() if line.strip())

    def _scripted_effects(self) -> dict[str, Block]:
        effects = getattr(self, "_scripted_effect_blocks", None)
        if effects is None:
            effects = {}
            for doc in self.scripts.documents("scripted_effects"):
                for entry in doc.assignments():
                    if entry.key and isinstance(entry.value, Block):
                        effects[entry.key] = entry.value
            self._scripted_effect_blocks = effects
        return effects

    @staticmethod
    def _script_has_parameters(block: Block) -> bool:
        for entry in block.entries:
            value = entry.value
            if isinstance(value, Scalar):
                if "$" in value.value:
                    return True
            elif isinstance(value, Block) and Entries._script_has_parameters(value):
                return True
        return False

    def _situations(self) -> dict[str, Block]:
        situations = getattr(self, "_situation_blocks", None)
        if situations is None:
            situations = {}
            for doc in self.scripts.documents("situations"):
                for entry in doc.assignments():
                    if entry.key and isinstance(entry.value, Block):
                        situations[entry.key] = entry.value
            self._situation_blocks = situations
        return situations

    def _situation_for_block(self, block: Block) -> str | None:
        limit = block.first_block("limit")
        if not limit:
            return None
        situations = self._situations()
        for entry in limit.assignments():
            if not isinstance(entry.value, Scalar):
                continue
            if entry.key == "current_situation_approach":
                for situation_id, situation in situations.items():
                    for approach in situation.all("approach"):
                        if isinstance(approach.value, Block) and approach.value.first_scalar("name") == entry.value.value:
                            return situation_id
            elif entry.key == "is_situation_type":
                for candidate in (entry.value.value, f"situation_{entry.value.value}",
                                  entry.value.value.removeprefix("situation_")):
                    if candidate in situations:
                        return candidate
        return None

    def _situation_name(self, situation: str | None) -> str:
        if not situation:
            return "Active Situation"
        name = self.text(f"{situation}_type") or self.text(situation)
        if not name or "[" in name:
            return humanize_identifier(situation)
        return name

    def _approach_block(self, approach_id: str, situation: str | None = None) -> Block | None:
        situations = self._situations()
        order = [situation] if situation in situations else []
        order += [key for key in situations if key not in order]
        for situation_id in order:
            for approach in situations[situation_id].all("approach"):
                if isinstance(approach.value, Block) and approach.value.first_scalar("name") == approach_id:
                    return approach.value
        return None

    def _approach_effect_text(self, approach: Block | None, situation: str | None) -> str:
        if approach is None:
            return ""
        on_select = approach.first_block("on_select")
        if on_select is None:
            return ""
        texts = [op["text"] for op in self._effect_ops(on_select, situation=situation)
                 if op.get("kind") == "tooltip" and op.get("text")]
        return "\n".join(texts)

    def _stat_triples(self, block: Block, metadata: frozenset[str]) -> list[list[str]]:
        stats = []
        for entry in block.entries:
            if not entry.key or entry.key in metadata or not isinstance(entry.value, Scalar):
                continue
            if as_number(entry.value.value) is None:
                continue
            self.stat_keys.add(entry.key)
            stats.append([entry.key, entry.value.value])
        return stats

    def _modifier_loc_label(self, key: str, number: float) -> tuple[str, bool]:
        loc_keys = (f"mod_{key}", f"MOD_{key.upper()}")
        raw = next((self.catalog.get(loc) or "" for loc in loc_keys if self.catalog.get(loc)), "")
        if not raw:
            return "", False
        text = self.text(*loc_keys)
        if not text:
            return "", False
        complete = "$VALUE" in raw
        if complete:
            if not number:
                return "", False
            text = re.sub(r"\bvalue\b", str(round(1 / abs(number))), text, flags=re.IGNORECASE)
        return re.sub(r"\$[^$]*\$", "", text).strip(), complete

    def _stat_lines(self, stats: list[list[str]]) -> list[str]:
        names = modifier_names(self.catalog, {key for key, _ in stats})
        lines = []
        for key, raw in stats:
            number = as_number(raw)
            if number is None:
                continue
            label = names.get(key)
            complete = False
            if not label:
                label, complete = self._modifier_loc_label(key, float(number))
            if not label:
                label = humanize_identifier(key)
            if complete:
                lines.append(label)
                continue
            percentage = is_percentage(key)
            value = round(float(number) * 100 if percentage else float(number), 3)
            digits = str(int(value)) if value.is_integer() else f"{value:.3f}".rstrip("0").rstrip(".")
            sign = "+" if value > 0 else ""
            lines.append(f"{label}: {sign}{digits}{'%' if percentage else ''}")
        return lines

    def _traits(self) -> dict[str, Definition]:
        definitions = getattr(self, "_trait_definitions", None)
        if definitions is None:
            # Trait icon inline scripts reference parameters the game tolerates without expanding.
            definitions = {}
            for doc in self.scripts.documents("traits"):
                for e in doc.assignments():
                    if isinstance(e.value, Block) and e.key != "inline_script":
                        definitions[e.key] = Definition(e.key, "trait", e.value, source(e))
            self._trait_definitions = definitions
        return definitions

    def _trait_modifier_lines(self, trait_id: str) -> list[str]:
        definition = self._traits().get(trait_id)
        if not definition:
            return []
        lines: list[str] = []
        for modifier in definition.block.all("modifier"):
            if isinstance(modifier.value, Block):
                lines.extend(self._stat_lines(self._stat_triples(modifier.value, self.MODIFIER_METADATA)))
        for field in ("custom_tooltip", "custom_tooltip_with_modifiers"):
            for entry in definition.block.all(field):
                if isinstance(entry.value, Scalar) and (text := self.linked(entry.value.value)):
                    lines.append(text)
        councilor = definition.block.first_block("councilor_modifier")
        if councilor is not None:
            stats = self._stat_lines(self._stat_triples(councilor, self.MODIFIER_METADATA))
            if stats:
                labels = [label for label in (self.text("concept_leader_trait"),
                                              self.text("EMPIRE_EFFECTS_TXT")) if label]
                if labels:
                    lines.append(": ".join(labels))
                lines.extend(stats)
        tags = definition.block.first_block("localized_tags")
        if tags is not None:
            if header := self.linked("SPECIES_TRAIT_CATEGORY_HEADER"):
                lines.append(header)
            for item in tags.bare_values():
                if isinstance(item, str) and (text := self.linked(item)):
                    lines.append(text)
        return lines

    def _static_modifiers(self) -> dict[str, Definition]:
        definitions = getattr(self, "_static_modifier_definitions", None)
        if definitions is None:
            definitions = self.scripts.definitions("static_modifiers", "modifier")
            self._static_modifier_definitions = definitions
        return definitions

    def _static_modifier(self, modifier_id: str) -> dict:
        definition = self._static_modifiers().get(modifier_id)
        if not definition:
            return {}
        block = definition.block
        return {
            "stats": self._stat_triples(block, self.MODIFIER_METADATA),
            "tooltip": self.linked(block.first_scalar("custom_tooltip", "") or ""),
            "showOnly": block.first_scalar("show_only_custom_tooltip") == "yes",
        }

    def _static_modifier_lines(self, modifier_id: str) -> list[str]:
        details = self._static_modifier(modifier_id)
        if not details:
            return []
        lines = []
        if not (details.get("showOnly") and details.get("tooltip")):
            lines.extend(self._stat_lines(details.get("stats", [])))
        if details.get("tooltip"):
            lines.append(details["tooltip"])
        return lines

    def _latest_script_blocks(self, folder: str) -> dict[str, Block]:
        cache = getattr(self, "_latest_script_cache", None)
        if cache is None:
            cache = {}
            self._latest_script_cache = cache
        if folder in cache:
            return cache[folder]
        blocks: dict[str, Block] = {}
        warnings = self.scripts.warnings
        self.scripts.warnings = []
        try:
            for doc in self.scripts.documents(folder):
                self.scripts.expand(doc, variables(doc))
                for entry in doc.assignments():
                    if entry.key and isinstance(entry.value, Block):
                        blocks[entry.key] = entry.value
        finally:
            self.scripts.warnings = warnings
        cache[folder] = blocks
        return blocks

    def _starbase_components(self) -> dict[str, tuple[str, Block]]:
        components = getattr(self, "_starbase_component_blocks", None)
        if components is None:
            components = {}
            for folder, kind in (("starbase_buildings", "starbase_building"),
                                 ("starbase_modules", "starbase_module")):
                for key, block in self._latest_script_blocks(folder).items():
                    components[f"sm_{key}"] = (kind, block)
            self._starbase_component_blocks = components
        return components

    @staticmethod
    def _component_resource_rows(block: Block) -> dict[str, list[tuple[str, str]]]:
        rows: dict[str, list[tuple[str, str]]] = {"cost": [], "produces": [], "upkeep": []}
        for resources in block.all("resources"):
            if not isinstance(resources.value, Block):
                continue
            for side in rows:
                for field in resources.value.all(side):
                    if not isinstance(field.value, Block) or field.value.first_block("trigger"):
                        continue
                    for item in field.value.entries:
                        if (not item.key or item.key in ("trigger", "potential", "mult", "multiplier")
                                or not isinstance(item.value, Scalar)
                                or as_number(item.value.value) is None):
                            continue
                        pair = (item.key, item.value.value)
                        if pair not in rows[side]:
                            rows[side].append(pair)
        return rows

    def _starbase_component_desc(self, database: str, description: str) -> str:
        component = self._starbase_components().get(database)
        if not component:
            return description
        kind, block = component
        head: list[str] = []
        if kind == "starbase_building":
            value = (block.first_scalar("planet_limit", "") or block.first_scalar("station_limit", "")
                     or "1")
            if limit := self._effect_text("STARBASE_COMPONENT_MAX_CAPACITY",
                                          "Station Limit: $VALUE$", {"VALUE": value}):
                head.append(limit)
        tail: list[str] = []
        rows = self._component_resource_rows(block)
        labels = {
            "cost": (self.text("COST_COLON") or "Cost").rstrip(":") + ":",
            "produces": (self.text("PRODUCES_RESOURCES") or "Produces").rstrip(":") + ":",
            "upkeep": (self.text("UPKEEP") or "Upkeep").rstrip(":") + ":",
        }
        for side in ("cost", "produces", "upkeep"):
            if side == "cost":
                continue
            if values := rows[side]:
                parts = []
                for key, raw in values:
                    number = float(as_number(raw))
                    amount = f"{number:.2f}"
                    name = self.text(f"r_{key}", key) or humanize_identifier(key)
                    parts.append(f"{name} {amount}")
                tail.append(f"{labels[side]} {', '.join(parts)}")
        if rows["cost"]:
            parts = []
            for key, raw in rows["cost"]:
                number = float(as_number(raw))
                amount = str(int(number)) if number.is_integer() else f"{number:.2f}".rstrip("0").rstrip(".")
                name = self.text(f"r_{key}", key) or humanize_identifier(key)
                parts.append(f"{name} {amount}")
            tail.insert(0, f"{labels['cost']} {', '.join(parts)}")
        if time := (block.first_scalar("construction_days", "")
                    or block.first_scalar("base_buildtime", "")):
            label = self._effect_text("BASE_TIME_VALUE", "Base Time: $VALUE|Y$",
                                      {"VALUE": ""}).rstrip(":").strip() or "Base Time"
            tail.insert(1 if rows["cost"] else 0, f"{label}: {time}")
        system_modifier = block.first_block("system_modifier")
        if system_modifier is not None:
            stats = self._stat_lines(self._stat_triples(system_modifier, self.MODIFIER_METADATA))
            if stats:
                tail.append(self.text("SYSTEM_MODIFIER_TITLE") or "System Modifiers:")
                tail.extend(stats)
        if custom := block.first_scalar("custom_tooltip", ""):
            if text := self.linked(custom):
                tail.extend(line.strip() for line in text.splitlines() if line.strip())
        parts = []
        if head:
            parts.append("\n".join(head))
        if description.strip():
            parts.append(description.strip())
        if tail:
            parts.append("\n".join(tail))
        return "\n\n".join(parts)

    def _policy_option_blocks(self) -> dict[str, Block]:
        options = getattr(self, "_policy_option_cache", None)
        if options is None:
            options = {}
            for policy in self._latest_script_blocks("policies").values():
                for option in policy.all("option"):
                    if isinstance(option.value, Block):
                        name = option.value.first_scalar("name", "")
                        if name:
                            options[name] = option.value
            self._policy_option_cache = options
        return options

    def _policy_option_lines(self, block: Block) -> list[str]:
        lines: list[str] = []
        for modifier in block.all("modifier"):
            if isinstance(modifier.value, Block):
                lines.extend(self._stat_lines(self._stat_triples(modifier.value, self.MODIFIER_METADATA)))
        for entry in block.all("custom_tooltip"):
            if isinstance(entry.value, Scalar) and (text := self.linked(entry.value.value)):
                lines.append(text)
        return lines

    def _modifier_parts(self, action: str, modifier_id: str, values: dict[str, str], when=None) -> dict:
        name = (self.text(modifier_id) or self.text(f"mod_{modifier_id}")
                or humanize_identifier(modifier_id))
        op = {"kind": "modifier", "action": action, "id": modifier_id, "name": name}
        if action == "add":
            days = values.get("days")
            if days not in (None, "-1"):
                field, period = days, self.text("DAYS") or "days"
            elif (years := values.get("years")) is not None:
                field, period = years, self.text("YEARS") or "Years"
            elif (months := values.get("months")) is not None:
                field, period = months, self.text("MONTHS") or "months"
            else:
                field = period = None
            if field is not None:
                op["heading"] = self._effect_heading(
                    "ADD_MODIFIER_DAYS", "$MODNAME|Y$ modifier added for $TIME|Y$ $PERIOD$:",
                    {"MODNAME": name, "TIME": field, "PERIOD": period})
            else:
                op["heading"] = self._effect_heading(
                    "ADD_MODIFIER", "$MODNAME|Y$ modifier added:", {"MODNAME": name})
            details = self._static_modifier(modifier_id)
            if details.get("stats"):
                op["stats"] = details["stats"]
            if details.get("tooltip"):
                op["tooltip"] = details["tooltip"]
            if details.get("showOnly"):
                op["showOnlyTooltip"] = True
        else:
            op["heading"] = self._effect_heading(
                "REMOVE_MODIFIER", "$MODNAME|Y$ modifier removed", {"MODNAME": name})
        if when:
            op["when"] = when
        return op

    def _deposit_parts(self, action: str, deposit_id: str, when=None) -> dict:
        definitions = getattr(self, "_deposit_definitions", None)
        if definitions is None:
            definitions = self.scripts.definitions("deposits", "deposit")
            self._deposit_definitions = definitions
        name = (self.text(deposit_id) or self.text(f"{deposit_id}_name")
                or humanize_identifier(deposit_id.removeprefix("d_")))
        key, fallback = (("ADD_DEPOSIT_EFFECT", "Add $DEPOSIT|Y$ to $PLANET|Y$") if action == "add"
                         else ("REMOVE_DEPOSIT_EFFECT", "Remove $DEPOSIT|Y$ from $PLANET|Y$"))
        op = {"kind": "deposit", "action": action, "id": deposit_id, "name": name,
              "heading": self._effect_heading(key, fallback, {"DEPOSIT": name, "PLANET": "this planet"})}
        if action == "add" and (definition := definitions.get(deposit_id)):
            stats = []
            for modifier in definition.block.all("planet_modifier"):
                if isinstance(modifier.value, Block):
                    stats.extend(self._stat_triples(modifier.value, self.DEPOSIT_METADATA))
            if stats:
                op["stats"] = stats
        if when:
            op["when"] = when
        return op

    @staticmethod
    def _effect_block(entries: list[Entry]) -> Block:
        return Block([entry for entry in entries if (entry.key or "").lower() != "limit"])

    def _random_effect(self, block: Block, when=None, situation=None) -> dict | None:
        branches = []
        for entry in block.entries:
            if not entry.key or not isinstance(entry.value, Block):
                continue
            weight = as_number(entry.key)
            if weight is None:
                continue
            branches.append((weight, self._effect_ops(entry.value, None, (), situation)))
        if not branches:
            return None
        total = sum(weight for weight, _ in branches) or 1
        heading = self._effect_heading("RANDOM_LIST_EFFECT", "One of $SIZE$ options will happen:",
                                       {"SIZE": str(len(branches))})
        options = []
        for weight, ops in branches:
            chance = weight / total * 100
            chance_text = str(int(chance)) if chance.is_integer() else f"{chance:.1f}"
            options.append({
                "ops": ops,
                "prefix": self._effect_heading(
                    "RANDOM_EFFECT", "$CHANCE$% chance of ", {"CHANCE": chance_text}),
            })
        op = {"kind": "random", "heading": heading, "options": options}
        if when:
            op["when"] = when
        return op

    def _switch_effects(self, block: Block, when=None, situation=None) -> list[dict]:
        trigger = block.first_scalar("trigger", "")
        if not trigger:
            return []
        ops = []
        for entry in block.entries:
            if entry.key in (None, "trigger") or not isinstance(entry.value, Block):
                continue
            ops.extend(self._effect_ops(entry.value, [*(when or []), [trigger, "=", entry.key]], (), situation))
        return ops

    def _effect_ops(self, block: Block, when: list | None = None, stack: tuple[str, ...] = (),
                    situation: str | None = None) -> list[dict]:
        ops = []
        entries = block.entries
        i = 0
        while i < len(entries):
            entry = entries[i]
            i += 1
            key = (entry.key or "").lower()
            if key in ("hidden_effect", "hidden_trigger"):
                continue
            if key == "custom_tooltip" and isinstance(entry.value, Scalar):
                text = self.linked(entry.value.value)
                if text:
                    op = {"kind": "tooltip", "text": text}
                    if when:
                        op["when"] = when
                    ops.append(op)
                continue
            if key == "add_modifier" and isinstance(entry.value, Block):
                values = {field: entry.value.first_scalar(field) for field in ("days", "years", "months")}
                modifier_id = entry.value.first_scalar("modifier", "")
                if modifier_id:
                    ops.append(self._modifier_parts("add", modifier_id, values, when))
                continue
            if key == "remove_modifier":
                modifier_id = (entry.value.first_scalar("modifier", "") if isinstance(entry.value, Block)
                               else entry.value.value if isinstance(entry.value, Scalar) else "")
                if modifier_id:
                    ops.append(self._modifier_parts("remove", modifier_id, {}, when))
                continue
            if key == "add_deposit" and isinstance(entry.value, Scalar):
                ops.append(self._deposit_parts("add", entry.value.value, when))
                continue
            if key == "remove_deposit" and isinstance(entry.value, Scalar) and entry.value.value != "yes":
                ops.append(self._deposit_parts("remove", entry.value.value, when))
                continue
            if key in self.REGULATION_MODIFIERS:
                action, modifier_id = self.REGULATION_MODIFIERS[key]
                ops.append(self._modifier_parts(action, modifier_id, {}, when))
                continue
            if key == "change_pc":
                class_id = (entry.value.first_scalar("class", "") if isinstance(entry.value, Block)
                            else entry.value.value if isinstance(entry.value, Scalar) else "")
                if class_id:
                    class_name = (self.text(class_id, f"pc_{class_id}")
                                  or humanize_identifier(class_id.removeprefix("pc_")))
                    op = {"kind": "tooltip", "text": self._effect_text(
                        "CHANGE_PC_EFFECT", "Change planet class to $CLASS$", {"CLASS": class_name})}
                    if when:
                        op["when"] = when
                    ops.append(op)
                continue
            if key == "change_planet_size" and isinstance(entry.value, Scalar):
                size = entry.value.value
                if as_number(size) is not None:
                    op = {"kind": "tooltip", "text": self._effect_text(
                        "CHANGE_PLANET_SIZE", "Planet Size of $PLANET$: $VALUE$",
                        {"PLANET": "this planet", "VALUE": size})}
                    if when:
                        op["when"] = when
                    ops.append(op)
                continue
            if key == "destroy_colony" and isinstance(entry.value, Scalar) and entry.value.value != "no":
                op = {"kind": "tooltip", "text": self._effect_text(
                    "DESTROY_COLONY_EFFECT", "Colony is destroyed")}
                if when:
                    op["when"] = when
                ops.append(op)
                continue
            if key == "random_situation" and isinstance(entry.value, Block):
                owner_situation = self._situation_for_block(entry.value)
                inner = self._effect_ops(entry.value, when, stack, owner_situation)
                if inner:
                    header = {"kind": "tooltip", "text": self._effect_text(
                        "effect_random_situation", "Random Active Situation")}
                    if when:
                        header["when"] = when
                    ops.append(header)
                    ops.extend(inner)
                continue
            if key == "change_situation_target" and isinstance(entry.value, Scalar):
                name = self._situation_name(situation)
                target = entry.value.value
                if target == "none":
                    text = self._effect_text(
                        "CHANGE_SITUATION_TARGET_EFFECT_NONE", "Clears the target of $NAME$.",
                        {"NAME": name})
                else:
                    target_name = "this planet" if target in ("root", "this") else humanize_identifier(target)
                    text = self._effect_text(
                        "CHANGE_SITUATION_TARGET_EFFECT",
                        "Changes the target of $NAME$ to $TARGET_NAME$.",
                        {"NAME": name, "TARGET_NAME": target_name})
                op = {"kind": "tooltip", "text": text}
                if when:
                    op["when"] = when
                ops.append(op)
                continue
            if key == "set_situation_approach" and isinstance(entry.value, Scalar):
                approach_id = entry.value.value
                approach_name = self.text(approach_id) or humanize_identifier(approach_id)
                approach = self._approach_block(approach_id, situation)
                effects = self._approach_effect_text(approach, situation)
                if effects:
                    text = self._effect_text(
                        "SET_SITUATION_APPROACH_EFFECT",
                        "Situation Approach is set to '$APPROACH$'.\n"
                        "This will have the following effects:\n$EFFECTS$",
                        {"APPROACH": approach_name, "EFFECTS": effects})
                else:
                    text = f"Situation Approach is set to '{approach_name}'."
                op = {"kind": "tooltip", "text": text}
                if when:
                    op["when"] = when
                ops.append(op)
                continue
            if key == "add_situation_progress" and isinstance(entry.value, Scalar):
                amount = entry.value.value
                number = as_number(amount)
                if number is not None:
                    name = self._situation_name(situation)
                    magnitude = amount.lstrip("+-")
                    if number < 0:
                        text = self._effect_text(
                            "ADD_SITUATION_PROGRESS_NEGATIVE",
                            "The $SITUATION$ Situation recedes by $AMOUNT$",
                            {"SITUATION": name, "AMOUNT": magnitude})
                    else:
                        text = self._effect_text(
                            "ADD_SITUATION_PROGRESS",
                            "The $SITUATION$ Situation advances by $AMOUNT$",
                            {"SITUATION": name, "AMOUNT": magnitude})
                    op = {"kind": "tooltip", "text": text}
                    if when:
                        op["when"] = when
                    ops.append(op)
                continue
            if key == "random_list" and isinstance(entry.value, Block):
                if op := self._random_effect(entry.value, when, situation):
                    ops.append(op)
                continue
            if key == "switch" and isinstance(entry.value, Block):
                ops.extend(self._switch_effects(entry.value, when, situation))
                continue
            if key in ("if", "else_if"):
                chain = []
                else_body = None
                current = entry
                while True:
                    body = current.value if isinstance(current.value, Block) else None
                    if body is None:
                        break
                    limit = body.first_block("limit")
                    limit_rows = triples(limit) if limit else []
                    chain.append((limit_rows, self._effect_block(body.entries)))
                    if i < len(entries) and (entries[i].key or "").lower() == "else_if":
                        current = entries[i]
                        i += 1
                        continue
                    if i < len(entries) and (entries[i].key or "").lower() == "else":
                        value = entries[i].value
                        i += 1
                        if isinstance(value, Block):
                            else_body = self._effect_block(value.entries)
                    break
                negations = []
                for rows, body in chain:
                    effective = [*(when or []), *negations, *rows]
                    ops.extend(self._effect_ops(body, effective or None, stack, situation))
                    if rows:
                        negations.append(["NOT", "=", rows])
                if else_body is not None:
                    effective = [*(when or []), *negations]
                    ops.extend(self._effect_ops(else_body, effective or None, stack, situation))
                continue
            if key in self.SCOPE_WRAPPERS and isinstance(entry.value, Block):
                ops.extend(self._effect_ops(entry.value, when, stack, situation))
                continue
            name = entry.key or ""
            scripted = self._scripted_effects()
            body = scripted.get(name) or scripted.get(key)
            if body is not None and name not in stack and not self._script_has_parameters(body):
                ops.extend(self._effect_ops(body, when, (*stack, name), situation))
        return ops

    def effect_ops(self, block: Block) -> list[dict]:
        ops = []
        for effect in block.all("effect"):
            if isinstance(effect.value, Block):
                ops.extend(self._effect_ops(effect.value))
        return ops

    def add(self, item: Definition | JobVariant):
        kind = "variant" if isinstance(item, JobVariant) else item.kind
        key, block = item.id, item.block
        display = block
        identifier = key
        inherited = ""
        extra = {}
        if kind == "job":
            swaps = block.first_block("swappable_data")
            if swaps:
                display = swaps.first_block("default") or block
            extra["variants"] = []
        elif kind == "variant":
            identifier = item.uid
            base = self.entries[item.base_job]
            base["variants"].append(identifier)
            extra["base"] = item.base_job
            inherited = base["icon"]
        elif kind == "policy":
            # Jobs and policies share keys such as healthcare and purge.
            identifier = f"policy_{key}"
            extra["key"] = key
        elif kind == "civic" and (lock := civic_lock_key(block)):
            extra["lock"] = self.text(lock)
        if identifier in self.entries:
            raise ValueError(f"Two kinds use the planner ID {identifier}")

        loc = LOC_PREFIX.get(kind, "") + key
        self.loc_ids.setdefault(loc, identifier)
        name = self.text(display.first_scalar("name", "") if kind not in ("job", "variant") else "",
                         loc, f"{loc}_name", key)
        if not name:
            self.missing.append(identifier)
            name = humanize_identifier(key)
        if kind in ("job", "variant"):
            plural = self.text(f"{loc}_plural", f"{loc}_with_icon")
            if plural:
                extra["plural"] = plural
        if kind == "building" and (build_time := display.first_scalar("base_buildtime")):
            extra["buildTime"] = build_time
        if kind == "technology" and (tier := display.first_scalar("tier", "")):
            extra["tier"] = tier
        custom = display.first_scalar("desc", "")
        if custom and kind in ("job", "variant"):
            stem = custom.removeprefix("job_").removesuffix("_desc")
            custom = f"job_{stem}_desc"
        if kind == "government":
            possible = block.first_block("possible")
            weight = block.first_block("weight")
            possible_rows = triples(possible) if possible else []
            weight_rows = triples(weight) if weight else []
            flags = dict.fromkeys(flag for flag in trigger_flags(possible_rows, self.triggers)
                                  if flag in ASCENSION_FLAGS)
            extra["possible"] = possible_rows
            extra["weight"] = weight_rows
            extra["titles"] = {
                "ruler": self.text(block.first_scalar("ruler_title", "") or ""),
                "rulerFemale": self.text(block.first_scalar("ruler_title_female", "") or ""),
                "heir": self.text(block.first_scalar("heir_title", "") or ""),
                "heirFemale": self.text(block.first_scalar("heir_title_female", "") or ""),
            }
            if flags:
                flag = next(iter(flags))
                meta = ASCENSION_FLAGS[flag]
                extra["ascension"] = {
                    "path": meta["path"], "choice": meta["choice"], "flag": flag, "source": meta["source"],
                }
        effects = [self.linked(e.value.value) for e in block.entries
                   if e.key in ("description", "custom_tooltip_with_modifiers", "custom_tooltip")
                   and isinstance(e.value, Scalar)]
        effects += self.nested_tooltips(block)
        drawbacks = [self.linked(e.value.value) for e in block.all("negative_description")
                     if isinstance(e.value, Scalar)]
        # A triggered_desc with a trigger applies only to some owners; the planner tests it per build.
        conditional = [{"text": text, "trigger": triples(trigger)}
                       for e in block.all("triggered_desc") if isinstance(e.value, Block)
                       and (trigger := e.value.first_block("trigger"))
                       and (text := self.linked(e.value.first_scalar("text", "")))]
        # Buildings and other entries can replace their localization description with a
        # conditional desc block.
        conditional += [{"text": text, "trigger": triples(trigger)}
                        for e in block.all("desc") if isinstance(e.value, Block)
                        and (trigger := e.value.first_block("trigger"))
                        and (text := self.linked(e.value.first_scalar("text", "")))]
        # A civic or origin swap with its own description shows that text when its trigger holds.
        if kind in ("civic", "origin"):
            for e in block.all("swap_type"):
                if not isinstance(e.value, Block):
                    continue
                trigger = e.value.first_block("trigger")
                if not trigger:
                    continue
                rows = triples(trigger)
                for field in ("description", "negative_description", "custom_tooltip_with_modifiers"):
                    text = self.linked(e.value.first_scalar(field, ""))
                    if text and text not in effects and text not in drawbacks:
                        conditional.append({"text": text, "trigger": rows}
                                           | ({"drawback": True} if field == "negative_description" else {}))
        if conditional:
            extra["triggeredDescs"] = conditional
        # A triggered modifier can name its effects in a custom tooltip, which can hold
        # effects its modifier block lacks, such as Social Concord's Ideological Strength.
        tips = {tip: text for e in block.entries
                if re.fullmatch(r"triggered_(?:planet_|country_)?modifier", e.key or "") and isinstance(e.value, Block)
                and (tip := e.value.first_scalar("custom_tooltip", "")) and (text := self.linked(tip))}
        if tips:
            extra["modifierTips"] = tips
        if kind == "tradition":
            if any(self.linked(t.value.value) for t in block.all("custom_tooltip") if isinstance(t.value, Scalar)):
                extra["tooltipOnly"] = True
            tree = key.removeprefix("tr_").rsplit("_", 1)[0]
            desc = self.linked(f"{loc}_delayed", f"tradition_{tree}_desc" if key.endswith(("_adopt", "_finish")) else "")
            effects.append(self.linked(f"{loc}_desc"))
            if agenda := block.first_scalar("unlocks_agenda"):
                label = self.text("UNLOCKS_AGENDA") or "Unlocks Agenda:"
                agenda_name = (self.text(f"council_agenda_{agenda}_name")
                               or humanize_identifier(agenda.removeprefix("agenda_")))
                effects.append(f"{label} {agenda_name}")
        else:
            desc = self.linked(custom, f"{loc}_desc", f"{key}_desc")
            if not desc and kind == "variant":
                desc = base["desc"]
        effects.append(self.linked(f"{loc}_effect_desc", f"{loc}_effects"))
        if not any(effects):
            effects.append(self.linked(f"{loc}_effect"))
        if kind == "ethic":
            desc, _, extra_effects = desc.partition("\n\n")
            effects.insert(0, extra_effects)
            if tags := block.first_block("tags"):
                effects += [self.linked(tag) for tag in tags.bare_values()]
        elif kind == "civic" and "\n\n- " in desc:
            desc, _, bullets = desc.partition("\n\n- ")
            heading, colon, _ = bullets.partition(":")
            if not colon or not any(t.startswith(heading + ":") for t in effects):
                effects.insert(0, "- " + bullets)
        if kind == "policy":
            for option in block.all("option"):
                if isinstance(option.value, Block) and (option_key := option.value.first_scalar("name")):
                    title = self.text(option_key) or humanize_identifier(option_key)
                    effects.append(": ".join(filter(None, [title, self.linked(f"{option_key}_desc")])))
        icon = (self.icons.government(key, block) if kind == "government"
                else self.icons.get(kind, key, display, inherited))
        if kind == "origin":
            # The designer lists origins in definition order, game files first, then each mod in load order.
            extra["order"] = self.origin_count
            self.origin_count += 1
            extra.update(self.icons.picture(key, block))
        if kind == "job" and not icon:
            # Some specializations share the base job's art or name it in their tooltip.
            if match := re.match(r"£job_(\w+)£", self.catalog.get(f"{loc}_effect_desc", "")):
                icon = self.icons.convert(f"gfx/interface/icons/jobs/job_{match[1]}.dds")
            prefix, _, suffix = key.rpartition("_")
            for related in (prefix, suffix):
                if not icon and (job := self.entries.get(related)) and job["kind"] == "job":
                    icon = job["icon"]
            if not icon:
                self.icons.missing.append(key)
        # A scripted tooltip can include a whole second tooltip by reference.
        parts = dict.fromkeys(t for t in effects if t and t != name and t not in desc)
        effect_text = "\n".join(t for t in parts if not any(t != other and t in other for other in parts))
        # The game lists drawbacks as their own block: a blank line keeps them out of the lists above.
        drawback_text = "\n".join(dict.fromkeys(
            t for t in drawbacks if t and t != name and t not in desc and t not in effect_text))
        if drawback_text:
            extra["drawbacks"] = drawback_text
            effect_text = "\n\n".join(filter(None, [effect_text, drawback_text]))
        if kind in ("decision", "edict"):
            ops = self.effect_ops(block)
            ops = [op for op in ops
                   if not (op.get("kind") == "tooltip" and op.get("text") and op["text"] in effect_text)]
            if ops:
                extra["effectOps"] = ops
        if kind == "edict" and block.first_scalar("length", "") in ("-1", ""):
            lasts = self._effect_text("EDICT_LASTS", "Lasts $VALUE$",
                                      {"VALUE": self.text("UNTIL_CANCELLED") or "Until Cancelled"})
            if lasts:
                extra["lasts"] = lasts
        entry = {
            "id": identifier, "kind": kind, "name": name, "desc": desc,
            "effects": effect_text,
            "icon": icon,
            "source": f"{item.source.path}:{item.source.line}", "script": triples(block, self.stat_keys), **extra,
        }
        # Kept for condition names and links, but left out of the catalog and pickers.
        if (re.search(r"\bplaceholder\b", name, re.I) or name == identifier
                or self.never_available(block)):
            entry["glossaryOnly"] = True
        self.entries[identifier] = entry

    @staticmethod
    def never_available(block: Block) -> bool:
        for gate in ("potential", "playable", "possible", "allow"):
            blocks = [e.value for e in block.all(gate) if isinstance(e.value, Block)]
            if blocks and all(b.first_scalar("always") == "no" for b in blocks):
                return True
        return False

    def nested_tooltips(self, block: Block) -> list[str]:
        """Tooltip text inside a modifier block, and the text of an unconditional triggered_desc."""
        texts = []
        for e in block.entries:
            if not isinstance(e.value, Block):
                continue
            if e.key in ("modifier", "country_modifier", "planet_modifier"):
                texts += [self.linked(t.value.value) for t in e.value.all("custom_tooltip") if isinstance(t.value, Scalar)]
                if all(k.key in ("description", "description_parameters") for k in e.value.entries):
                    texts += [self.linked(k.value.value) for k in e.value.entries
                              if k.key == "description" and isinstance(k.value, Scalar)]
            elif e.key == "triggered_desc" and not e.value.first_block("trigger"):
                texts.append(self.linked(e.value.first_scalar("text", "")))
        return texts

    def add_authority_variant(self, base: str, block: Block, where: SourceRef):
        """An advanced_authority_swap: an authority that replaces its base when the trigger holds."""
        key = block.first_scalar("name", "")
        identifier = f"{base}--{key}"
        if not key or identifier in self.entries:
            return
        base_entry = self.entries[base]
        base_entry.setdefault("variants", []).append(identifier)
        name = self.text(key, f"{key}_name") or humanize_identifier(key)
        desc = self.linked(block.first_scalar("description", ""), f"{key}_desc")
        icon = (self.icons.get("authority", key, block) if block.first_scalar("inherit_icon") == "no" else "") or base_entry["icon"]
        trigger = block.first_block("trigger")
        flags = [flag for flag in trigger_flags(triples(trigger) if trigger else [], self.triggers) if flag in ASCENSION_FLAGS]
        extra = {}
        if flags:
            meta = ASCENSION_FLAGS[flags[0]]
            extra["ascension"] = {"path": meta["path"], "choice": meta["choice"], "flag": flags[0], "source": meta["source"]}
        effects = "\n".join(dict.fromkeys(t for t in self.nested_tooltips(block) if t))
        self.entries[identifier] = {
            "id": identifier, "kind": "authority_variant", "name": name, "desc": desc, "effects": effects,
            "icon": icon, "source": f"{where.path}:{where.line}", "script": triples(block, self.stat_keys),
            "base": base, **extra,
        }

    # What a tradition_swap with inherit_effects keeps from its base tradition.
    TRADITION_EFFECT_KEYS = frozenset({
        "modifier", "triggered_modifier", "custom_tooltip", "custom_tooltip_with_modifiers", "unlocks_agenda",
        "possible",
    })

    def add_tradition_swap(self, base: str, block: Block, where: SourceRef, index: int) -> None:
        """A tradition_swap: a variant that replaces its base tradition for the owners its trigger names."""
        key = block.first_scalar("name", "") or base
        identifier = f"{base}--{key}" if key != base else f"{base}--swap{index}"
        if identifier in self.entries:
            identifier = f"{identifier}-{index}"
        base_entry = self.entries[base]
        base_entry.setdefault("swaps", []).append(identifier)
        inherits = {field: block.first_scalar(f"inherit_{field}", "") == "yes" for field in ("name", "icon", "effects")}
        name = base_entry["name"] if inherits["name"] else self.text(key, f"{key}_name") or base_entry["name"]
        desc = self.linked(f"{key}_delayed") or base_entry["desc"]
        icon = base_entry["icon"] if inherits["icon"] else self.icons.get("tradition", key, block, base_entry["icon"])
        rows = triples(block, self.stat_keys)
        extra = {}
        if inherits["effects"]:
            effects = base_entry["effects"]
            rows += [row for row in base_entry["script"] if row[0] in self.TRADITION_EFFECT_KEYS]
            extra.update({k: base_entry[k] for k in ("modifierTips", "tooltipOnly") if k in base_entry})
        else:
            lines = [self.linked(e.value.value) for e in block.entries
                     if e.key in ("custom_tooltip_with_modifiers", "custom_tooltip") and isinstance(e.value, Scalar)]
            lines += self.nested_tooltips(block)
            lines.append(self.linked(f"{key}_desc"))
            if agenda := block.first_scalar("unlocks_agenda"):
                lines.append(f"{self.text('UNLOCKS_AGENDA') or 'Unlocks Agenda:'} "
                             f"{self.text(f'council_agenda_{agenda}_name') or humanize_identifier(agenda.removeprefix('agenda_'))}")
            lines.append(self.linked(f"{key}_effect_desc", f"{key}_effects"))
            effects = "\n".join(dict.fromkeys(line for line in lines if line and line != name and line not in desc))
            rows += [row for row in base_entry["script"] if row[0] == "possible"]
            tips = {tip: text for e in block.entries
                    if e.key == "triggered_modifier" and isinstance(e.value, Block)
                    and (tip := e.value.first_scalar("custom_tooltip", "")) and (text := self.linked(tip))}
            if tips:
                extra["modifierTips"] = tips
            if any(self.linked(t.value.value) for t in block.all("custom_tooltip") if isinstance(t.value, Scalar)):
                extra["tooltipOnly"] = True
        self.entries[identifier] = {
            "id": identifier, "kind": "tradition_variant", "name": name, "desc": desc, "effects": effects,
            "icon": icon, "source": f"{where.path}:{where.line}", "script": rows, "base": base, **extra,
        }

    def add_councilors(self, councilors: dict[str, Definition]) -> None:
        """Attaches each council position to the civic in its `civic` key."""
        for councilor in sorted(councilors.values(), key=lambda item: item.id):
            civic = councilor.block.first_scalar("civic")
            if not civic or civic not in self.entries:
                continue
            block = councilor.block
            script = [
                [key, entry.operator or "=", triples(entry.value, self.stat_keys)]
                for key in ("modifier", "triggered_country_modifier", "triggered_planet_modifier")
                for entry in block.all(key) if isinstance(entry.value, Block)
            ]
            classes = block.first_block("leader_class")
            item = {
                "id": councilor.id,
                "name": self.text(councilor.id, f"{councilor.id}_name") or humanize_identifier(councilor.id),
                "classes": [self.text(name) or humanize_identifier(name)
                            for name in (classes.bare_values() if classes else [])],
            }
            if script:
                item["script"] = script
            if custom := block.first_scalar("custom_tooltip"):
                if text := self.linked(custom):
                    item["customTooltip"] = text
            if condition := block.first_scalar("conditional_tooltip"):
                if text := self.linked(condition):
                    item["conditionalTooltip"] = text
            self.entries[civic].setdefault("councilors", []).append(item)

    def token_references(self) -> dict[str, str]:
        """Maps each rendered link target key to the first label it shows with."""
        labels: dict[str, str] = {}

        def scan(value):
            if isinstance(value, str):
                if "⟦" in value:
                    for match in LINK_TOKEN.finditer(value):
                        labels.setdefault(match[1], match[2])
            elif isinstance(value, dict):
                for item in value.values():
                    scan(item)
            elif isinstance(value, (list, tuple)):
                for item in value:
                    scan(item)

        scan(self.requirement_texts)
        scan(self.modifier_links)

        for entry in self.entries.values():
            if isinstance(entry.get("desc"), str):
                scan(entry["desc"])
            if isinstance(entry.get("effects"), str):
                scan(entry["effects"])
            scan(entry.get("drawbacks"))
            scan(entry.get("triggeredDescs"))
            scan(entry.get("modifierTips"))
            scan(entry.get("councilors"))
            scan(entry.get("effectOps"))
        return labels

    def glossary(self) -> dict:
        terms = {}
        aliases = {}
        self.prepare_texts()
        token_refs = self.token_references()
        token_targets = set(token_refs)

        def alias(identifier: str, label: str):
            if not label or label.casefold() == (self.entries.get(identifier) or terms[identifier])["name"].casefold():
                return
            labels = aliases.setdefault(identifier, [])
            if label not in labels:
                labels.append(label)

        def term(identifier: str, name: str, desc: str, icon: str, glossary_only: bool = False):
            if identifier in self.entries or identifier in terms:
                raise ValueError(f"Two kinds use the planner ID {identifier}")
            terms[identifier] = {"name": name, "desc": desc, "icon": icon, "kind": identifier.partition(":")[0]}
            if glossary_only:
                terms[identifier]["glossaryOnly"] = True

        for loc, identifier in self.loc_ids.items():
            plural = f"{loc}_plural"
            owner = label_reference(self.catalog.get(plural, ""))
            alias(self.loc_ids.get(owner, identifier), self.text(plural, f"{plural}_with_icon"))

        for key, resource in self.scripts.definitions("strategic_resources", "resource").items():
            visibility = resource.block.first_block("visibility_prerequisite")
            if visibility and visibility.first_scalar("always") == "no":
                continue
            token = key.removeprefix("sr_").removesuffix("_research")
            name = self.text(key, f"r_{token}")
            if not name:
                continue
            identifier = f"resource:{key}"
            self.loc_ids[f"concept_{key}"] = identifier
            self.link_targets[f"concept_{key}"] = identifier
            desc = self.text(f"concept_{key}_desc_regular", f"concept_{key}_desc", f"{key}_desc")
            term(identifier, name, desc, self.icons.get("resource", key, resource.block))
            alias(identifier, humanize_identifier(key))
            alias(identifier, self.text(f"r_{token}"))
            alias(identifier, self.text(f"i_{token}"))

        concepts = self.scripts.definitions("game_concepts", "concept")
        # Some mod tooltips define a concept entirely in localization.
        for key in self.catalog.values:
            if key.startswith(("concept_", "pop_cat_")) and key.endswith("_desc"):
                self.objects.add(key[:-5])
        for key, concept in concepts.items():
            block = concept.block
            labels = [v for a in block.all("alias") if isinstance(a.value, Block) for v in a.value.bare_values()]
            self.objects.discard(key)
            self.objects.difference_update(labels)
            tooltip = block.first_scalar("tooltip_override", "")
            override = database_label(tooltip)
            ref = label_reference(self.catalog.get(key, ""))
            # Game concepts often point to an existing job, building, civic or resource.
            base = self.loc_ids.get(key) or self.loc_ids.get(override) or self.loc_ids.get(ref)
            name = self.text(key, *labels, override)
            desc = self.text(tooltip if ":" not in tooltip else "", f"{key}_desc_regular",
                             f"{key}_desc_settled", f"{key}_desc", f"{override}_desc", f"{ref}_desc")
            identifier = base
            if base:
                alias(base, name)
                for label in labels:
                    alias(base, self.text(label))
                alias(base, self.text(f"{key}_plural"))
                alias(base, self.text("i_" + key.removeprefix("concept_")))
            referenced = any(target in token_targets for target in (key, *labels))
            created_base = False
            if referenced and name and desc and (base is None or base in self.entries):
                popup = f"concept:{key.removeprefix('concept_')}"
                if popup not in self.entries:
                    if popup not in terms:
                        term(popup, name, desc, self.icons.concept(key, block), glossary_only=base is not None)
                    identifier = popup
                    created_base = base is None
            if identifier is None:
                if not name or not desc:
                    continue
                identifier = f"concept:{key.removeprefix('concept_')}"
                if identifier not in self.entries and identifier not in terms:
                    term(identifier, name, desc, self.icons.concept(key, block))
                created_base = True
            if created_base:
                # Effect text can name a district by its script name: Farming for the Agriculture District.
                if identifier.endswith("_district"):
                    alias(identifier, humanize_identifier(identifier.partition(":")[2]))
                for label in labels:
                    alias(identifier, self.text(label))
                alias(identifier, self.text(f"{key}_plural"))
                alias(identifier, self.text("i_" + key.removeprefix("concept_")))
            self.link_targets[key] = identifier
            for label in labels:
                self.link_targets.setdefault(label, identifier)

        # Database links in descriptions can name objects outside the planner catalog.
        self.objects.update(("defense_army", "PLANET_CRIME_NO_HAPPINESS", "POP_ASSEMBLY"))
        for key in sorted(self.objects - self.loc_ids.keys()):
            name = self.text(f"{key}_TITLE", key)
            desc = self.text(f"{key}_desc", f"{key}_DESC")
            if not name or not desc:
                continue
            stem = key.removeprefix("concept_").lower()
            identifier = f"concept:{stem}"
            if identifier in terms:
                continue
            term(identifier, name, desc, self.icons.concept(key))
            alias(identifier, self.text(f"{key}_plural"))
            if key == "POP_ASSEMBLY":
                alias(identifier, humanize_identifier(stem))
        # Effect text names a policy by one of its options: "Public Healthcare policy".
        options = {}
        for identifier, entry in self.entries.items():
            if entry["kind"] != "policy":
                continue
            for key, _, block in entry["script"]:
                if key == "option" and isinstance(block, list):
                    for name in (v for k, _, v in block if k == "name" and isinstance(v, str)):
                        if label := self.text(f"{name}_name", name):
                            options.setdefault(label.casefold(), set()).add((identifier, label))
            # Effect text can name a policy by its script name: Border Policy for Initial Border Status.
            label = humanize_identifier(identifier.removeprefix("policy_"))
            options.setdefault(label.casefold(), set()).add((identifier, label))
        names = {e["name"].casefold() for e in [*self.entries.values(), *terms.values()]}
        for folded, owners in options.items():
            if len({owner for owner, _ in owners}) == 1 and folded not in names and " " in folded:
                identifier, label = next(iter(owners))
                alias(identifier, label)

        # Living standards and factions are named in civic effects but have no planner entry.
        for key in self.scripts.definitions("species_rights/living_standards", "living_standard"):
            name = self.text(key)
            desc = self.text(f"{key}_tooltip", f"{key}_desc", f"{key}_tooltip_delayed")
            if name and desc and f"concept:{key}" not in terms:
                term(f"concept:{key}", name, desc, "")
        for key in self.scripts.definitions("pop_faction_types", "faction"):
            name = self.text(f"pft_{key}")
            desc = self.text(f"pft_{key}_desc")
            if name and desc and f"concept:faction_{key}" not in terms:
                term(f"concept:faction_{key}", name, desc, "")
        # Database links and localisation-key links outside the concept and entity tables.
        for key, label in token_refs.items():
            if key in self.link_targets:
                continue
            if ":" in key:
                database = database_label(key)
                existing = self.loc_ids.get(database)
                if existing and (existing in self.entries or existing in terms):
                    self.link_targets[key] = existing
                    continue
                candidate = f"concept:{database}"
                if candidate in self.entries or candidate in terms:
                    self.link_targets[key] = candidate
                    continue
                name = self.text(database, f"{database}_TITLE") or humanize_identifier(database)
                desc = self.text(f"{database}_desc", f"{database}_DESC")
                term(candidate, name, desc, self.icons.concept(database), glossary_only=True)
                self.link_targets[key] = candidate
                continue
            if not key.startswith(("concept_", "pop_cat_")) and key not in self.catalog.bracket_targets:
                continue
            slug = key.removeprefix("concept_")
            for candidate in (self.loc_ids.get(key),
                              key if key in self.entries or key in terms else None,
                              f"concept:{slug}", f"concept:{slug.lower()}"):
                if candidate and (candidate in self.entries or candidate in terms):
                    self.link_targets[key] = candidate
                    break
            if key in self.link_targets:
                continue
            name = label or self.text(key)
            desc = self.text(f"{key}_desc") or self.text(key)
            if not name and not desc:
                continue
            identifier = f"concept:{slug.lower()}" if key.startswith("concept_") else f"concept:{key}"
            if identifier not in self.entries and identifier not in terms:
                term(identifier, name, desc or name, self.icons.concept(key), glossary_only=True)
            self.link_targets[key] = identifier
        # Trait, starbase and modifier links open the game's database tooltip, whose effect lines
        # come from the script block and its custom tooltip rather than the description key.
        traits = self._traits()
        modifiers = self._static_modifiers()
        components = self._starbase_components()
        policy_options = self._policy_option_blocks()
        for identifier, detail in terms.items():
            if not identifier.startswith("concept:"):
                continue
            database = identifier.removeprefix("concept:")
            if database in components:
                detail["desc"] = self._starbase_component_desc(database, detail.get("desc", ""))
                continue
            if database in policy_options:
                lines = self._policy_option_lines(policy_options[database])
                if lines:
                    effects = "\n".join(lines)
                    detail["desc"] = (f"{detail['desc']}\n\n{effects}" if detail.get("desc")
                                      else effects)
                continue
            if database in traits:
                lines = self._trait_modifier_lines(database)
            elif database in modifiers:
                lines = self._static_modifier_lines(database)
            else:
                continue
            bullets = deduplicated_modifier_lines(detail.get("desc", ""), lines)
            if bullets:
                effects = "\n".join(bullets)
                detail["desc"] = effects + (f"\n\n{detail['desc']}" if detail.get("desc") else "")
        return {"terms": terms, "aliases": aliases}


def deduplicated_modifier_lines(desc: str, lines: list[str]) -> list[str]:
    """Modifier bullets that the description does not already state."""
    def plain_line(value: str) -> str:
        value = re.sub(r"⟦[^|⟧]*\|([^⟧]*)⟧", r"\1", value)
        value = re.sub(r"§.", "", value).replace("%", "")
        return value.strip().removeprefix("- ").strip()

    existing = {plain_line(line) for line in desc.splitlines()}
    existing.discard("")
    bullets = []
    seen = set()
    for line in lines:
        for part in line.splitlines():
            part = part.strip().removeprefix("- ").strip()
            normalized = plain_line(part)
            if not part or not normalized or normalized in existing or normalized in seen:
                continue
            seen.add(normalized)
            bullets.append(f"- {part}")
    return bullets


def support_branches(item: Definition):
    # Keep each conditional modifier or policy option with its own requirements.
    # A civic in one branch must not inherit the jobs from another branch.
    gates = {"potential", "possible", "allow", "can_build", "potential_country", "show_tech_unlock_if", "validity"}
    direct = []
    branches = []
    for e in item.block.entries:
        if isinstance(e.value, Block) and (e.key == "option" or (e.key or "").startswith("triggered_")):
            branches.append(e.value)
        else:
            direct.append(e)
    if not branches:
        yield item
        return
    yield replace(item, block=replace(item.block, entries=direct))
    requirements = [e for e in direct if e.key in gates]
    for branch in branches:
        entries = [replace(e, key="potential") if e.key in ("valid", "trigger") else e for e in branch.entries]
        yield replace(item, block=replace(branch, entries=requirements + entries))


def relationship(r: Relation, extraction: ExtractionResult, linker: EntityLinker, entries: Entries) -> dict:
    variant = extraction.variants.get(r.target_id) if r.target_kind == "job_variant" else None
    job = variant.base_job if variant else r.target_id
    condition = render_condition(r.condition, linker.catalog, linker) or ""
    if r.relation in ("adds", "removes") and r.effects:
        basis = r.effects[0].key.replace("_", " ")
        detail = f"{r.value} workforce capacity" + (f" {basis}" if basis != "add" else "")
    elif r.relation == "provides-via":
        prefix = {"policy": "policy_", "edict": "edict_"}.get(r.via_kind, "")
        via = linker.catalog.resolve_plain(prefix + r.via_id) if r.via_id else ""
        detail = f"{via}: {r.value}" if r.value else via
    else:
        detail = "; ".join(_relation_effect_summaries(r, linker.catalog, linker))
        if not detail:
            detail = {
                "converts": "Changes the job’s name, icon or description.",
                "mentions": "The description mentions this job.",
                "gates": "Affects eligibility for this job.",
                "changes-weight": "Changes which pops take this job.",
            }.get(r.relation, "; ".join(e.detail for e in r.evidence))
    return {
        "civic": r.civic_id, "job": job, "variant": variant.uid if variant else "",
        "relation": r.relation, "condition": entries.plain(condition),
        "triggers": [triples(block) for block in r.triggers],
        "detail": entries.plain(detail),
        "via": r.via_id or "", "confidence": r.confidence,
        "effects": [[e.kind, e.key, e.value] for e in r.effects],
    }


SPECIES_ARCHETYPES = {"BIOLOGICAL", "LITHOID", "MACHINE"}


START_BUILDING = re.compile(r"add_building(?:_if_not_present|_to_starting_\w+_zone)?")
# Start scripts that hold no limit for their origin: the game reaches them from an effect that
# only that origin's homeworld runs.
START_SCRIPT_ORIGINS = {"species_hive_void_dwellers": "origin_void_dwellers"}


def start_buildings(scripts: Scripts) -> list[dict]:
    """Buildings the game-start scripts place, each with the if limits that guard it.

    An else or else_if branch carries the negated limits of the earlier branches in its chain.
    A limit inside a scope iterator describes that scope, not the empire, so only if limits count.
    """
    names = [Path(file.relative).stem for file in scripts.files.files("common/inline_scripts/game_start")]
    found = {}

    def visit(block: Block, limits: list, path: str):
        earlier = []  # Negated limits of the if and else_if branches before this one in the chain.
        for e in block.entries:
            if e.key not in ("else", "else_if"):
                earlier = []
            if not isinstance(e.value, Block):
                if e.key and START_BUILDING.fullmatch(e.key):
                    found.setdefault((e.value.value, json.dumps(limits)), {"building": e.value.value, "trigger": limits, "source": path})
            elif e.key in ("if", "else_if", "else"):
                limit = e.value.first_block("limit")
                own = triples(limit) if limit and e.key != "else" else []
                visit(e.value, limits + earlier + own, path)
                # NOT over several conditions reads as NOR in the game, so a limit negates as one AND.
                earlier = earlier + [["NOT", "=", [["AND", "=", own]]]] if own else earlier
            elif e.key and START_BUILDING.fullmatch(e.key):
                building = e.value.first_scalar("BUILDING") or e.value.first_scalar("building")
                if building:
                    found.setdefault((building, json.dumps(limits)), {"building": building, "trigger": limits, "source": path})
            elif e.key != "limit":
                visit(e.value, limits, path)

    for name in names:
        try:
            text, path = scripts.template(f"game_start/{name}")
            doc = parse_text(text, path)
            scripts.expand(doc, {})
        except (OSError, ValueError) as exc:
            scripts.warnings.append(f"Could not read game start script {name}: {exc}")
            continue
        origin = START_SCRIPT_ORIGINS.get(name)
        visit(doc, [["owner?", "=", [["has_origin", "=", origin]]]] if origin else [], path)
    return list(found.values())


def species_classes(scripts: Scripts, entries: Entries) -> list[dict]:
    """Founder species classes the empire creator offers, in game order.

    "portrait" names the class's default portrait.
    """
    playset = designs.Playset(scripts.files)
    result = []
    for definition in scripts.definitions("species_classes", "species_class").values():
        block = definition.block
        archetype = block.first_scalar("archetype")
        playable = block.first_block("playable")
        never = playable is not None and [(e.key, e.value.value) for e in playable.entries
                                          if hasattr(e.value, "value")] == [("always", "no")]
        if archetype not in SPECIES_ARCHETYPES or never:
            continue
        possible = block.first_block("possible")
        portrait = playset.default_portrait(definition.id)
        result.append({
            "id": definition.id,
            "name": entries.text(definition.id) or humanize_identifier(definition.id),
            "archetype": archetype,
            "possible": triples(possible) if possible else [],
            **({"portrait": portrait} if portrait else {}),
            **{key: list(planets) for key, planets in (("removedPlanets", playset.classes[definition.id].removed_planets),
                                                        ("addedPlanets", playset.classes[definition.id].added_planets)) if planets},
        })
    return sorted(result, key=lambda c: c["archetype"] == "MACHINE")


UNLOCK_HEADINGS = (
    ("component", "TECH_UNLOCK_COMPONENT", "Unlocks Component:"),
    ("ship", "TECH_UNLOCK_SHIP", "Unlocks Ship Type:"),
    ("starbase_building", "TECH_UNLOCK_STARBASE_BUILDING", "Unlocks Starbase Building:"),
    ("arkship_module", "TECH_UNLOCK_ARKSHIP_MODULE", "Unlocks Arkship Module:"),
    ("orbital_module", "TECH_UNLOCK_ORBITAL_MODULE", "Unlocks Orbital Ring Module:"),
    ("starbase_module", "TECH_UNLOCK_STARBASE_MODULE", "Unlocks Starbase Module:"),
    ("waystation_module", "TECH_UNLOCK_WAYSTATION_MODULE", "Unlocks Waystation Module:"),
    ("zone", "TECH_UNLOCK_ZONE", "Unlocks Specialization:"),
    ("army", "TECH_UNLOCK_ARMY", "Unlocks Army:"),
    ("building", "TECH_UNLOCK_BUILDING", "Unlocks Building:"),
    ("feature", "TECH_UNLOCK_FEATURE", "Unlocks Feature:"),
    ("edict", "TECH_UNLOCK_EDICT", "Unlocks Edict:"),
    ("decision", "TECH_UNLOCK_DECISION", "Unlocks Decision:"),
    ("policy_option", "TECH_UNLOCK_POLICY_OPTION", "Unlocks Policy:"),
    ("policy_group", "TECH_UNLOCK_POLICY_GROUP", "Unlocks Policy:"),
    ("megastructure", "TECH_UNLOCK_MEGASTRUCTURE", "Unlocks Megastructure:"),
)


def _unlock_heading(catalog: LocalizationCatalog, key: str, fallback: str) -> str:
    raw = catalog.get(key) or fallback

    def expand(text: str, depth: int = 0) -> str:
        def replace(match: re.Match[str]) -> str:
            token = match.group(1)
            if token in ("NAME", "LIST", "POLICY"):
                return ""
            value = catalog.get(token)
            return expand(value, depth + 1) if value and depth < 4 else ""

        return re.sub(r"\$(\w+)\$", replace, text)

    raw = re.sub(r"§.", "", expand(raw))
    return re.sub(r"[\s\-–—]+$", "", re.sub(r"\s+", " ", raw).strip())


def technology_unlocks(scripts: Scripts, entries: Entries, technologies: dict[str, Definition]) -> None:
    """Attach the game's unlock rows to each technology."""
    headings = {kind: _unlock_heading(entries.catalog, key, fallback)
                for kind, key, fallback in UNLOCK_HEADINGS}
    order = [kind for kind, _, _ in UNLOCK_HEADINGS]
    found = {kind: {} for kind in order}
    prereq_rows: dict[str, list[dict]] = {}
    overridden: dict[str, set[str]] = {}

    def add(kind: str, tech: str, name: str, target: str = "", trigger: list | None = None) -> None:
        entry = entries.entries.get(tech)
        if not name or not entry or entry.get("kind") != "technology":
            return
        effects = entry.get("effects") or ""
        if effects:
            plain = re.sub(r"⟦[^|⟧]*\|([^⟧]*)⟧", r"\1", effects)
            if f"{headings[kind]} {name}" in plain:
                return
        row = {"heading": headings[kind], "name": name}
        if target and target in entries.entries:
            row["id"] = target
        if trigger:
            row["trigger"] = trigger
        rows = found[kind].setdefault(tech, [])
        if row not in rows:
            rows.append(row)

    def techs_in(block: Block) -> list[str]:
        techs = []

        def collect(current: Block) -> None:
            for item in current.entries:
                if isinstance(item.value, Scalar):
                    if item.value.value.startswith("tech_"):
                        techs.append(item.value.value)
                elif isinstance(item.value, Block):
                    collect(item.value)

        collect(block)
        return techs

    def unlock_trigger(block: Block) -> list | None:
        trigger = block.first_block("show_tech_unlock_if")
        return triples(trigger) if trigger else None

    def expanded(folder: str):
        # These files are read only for unlocks; their variable noise is not a generation warning.
        warnings = scripts.warnings
        scripts.warnings = []
        try:
            for doc in scripts.documents(folder):
                scripts.expand(doc, variables(doc))
                yield doc
        finally:
            scripts.warnings = warnings

    def latest(folder: str) -> dict[str, Block]:
        blocks = {}
        for doc in expanded(folder):
            for e in doc.assignments():
                if e.key and isinstance(e.value, Block):
                    blocks[e.key] = e.value
        return blocks

    for doc in expanded("component_templates"):
        for e in doc.assignments():
            if not isinstance(e.value, Block):
                continue
            prerequisites = e.value.first_block("prerequisites")
            if not prerequisites:
                continue
            key = e.value.first_scalar("key", "")
            name = entries.text(key) or humanize_identifier(key)
            trigger = unlock_trigger(e.value)
            for item in prerequisites.entries:
                if isinstance(item.value, Scalar):
                    add("component", item.value.value, name, trigger=trigger)

    for folder, kind in (("starbase_buildings", "starbase_building"), ("starbase_modules", "starbase_module")):
        for key, block in latest(folder).items():
            techs = [item.value.value for item in block.all("show_in_tech")
                     if isinstance(item.value, Scalar)]
            if not techs:
                continue
            name = entries.text(f"sm_{key}", key) or humanize_identifier(key)
            trigger = unlock_trigger(block)
            module_kind = kind
            if kind == "starbase_module":
                starbase_type = block.first_scalar("starbase_type", "")
                module_kind = {
                    "arkship": "arkship_module",
                    "orbital_ring": "orbital_module",
                    "waystation": "waystation_module",
                }.get(starbase_type, kind)
            for tech in techs:
                add(module_kind, tech, name, trigger=trigger)

    for key, block in latest("zones").items():
        techs = [item.value.value for item in block.all("show_in_tech")
                 if isinstance(item.value, Scalar)]
        if not techs:
            continue
        name = entries.text(key) or humanize_identifier(key.removeprefix("zone_"))
        trigger = unlock_trigger(block)
        for tech in techs:
            add("zone", tech, name, trigger=trigger)

    for key, block in latest("buildings").items():
        shown = [item.value.value for item in block.all("show_in_tech")
                 if isinstance(item.value, Scalar)]
        prerequisites = block.first_block("prerequisites")
        if not shown and not prerequisites:
            continue
        techs = techs_in(prerequisites) if prerequisites else []
        name = (entries.entries[key]["name"] if key in entries.entries
                else entries.text(key) or humanize_identifier(key.removeprefix("building_")))
        trigger = unlock_trigger(block)
        for tech in shown + techs:
            add("building", tech, name, key, trigger=trigger)

    for folder, kind in (("ship_sizes", "ship"), ("megastructures", "megastructure"),
                         ("armies", "army"), ("edicts", "edict"), ("decisions", "decision")):
        for key, block in latest(folder).items():
            prerequisites = block.first_block("prerequisites")
            if not prerequisites:
                continue
            techs = techs_in(prerequisites)
            if not techs:
                continue
            entry = entries.entries.get(key) if kind in ("edict", "decision") else None
            if entry:
                name = entry["name"]
            elif kind == "edict":
                name = entries.text(f"edict_{key}", key) or humanize_identifier(key)
            else:
                name = entries.text(key) or humanize_identifier(key)
            trigger = unlock_trigger(block)
            for tech in techs:
                add(kind, tech, name, key, trigger=trigger)

    for key, block in latest("policies").items():
        policy_id = f"policy_{key}"
        policy_name = (entries.entries[policy_id]["name"] if policy_id in entries.entries
                       else entries.text(policy_id, key) or humanize_identifier(key))
        prerequisites = block.first_block("prerequisites")
        if prerequisites:
            for tech in techs_in(prerequisites):
                add("policy_group", tech, policy_name, policy_id)
        for option in block.all("option"):
            if not isinstance(option.value, Block):
                continue
            prerequisites = option.value.first_block("prerequisites")
            if not prerequisites:
                continue
            option_key = option.value.first_scalar("name", "")
            if not option_key:
                continue
            option_name = entries.text(option_key) or humanize_identifier(option_key)
            for tech in techs_in(prerequisites):
                add("policy_option", tech, f"{policy_name} - {option_name}")

    for definition in technologies.values():
        flags = definition.block.first_block("feature_flags")
        if flags:
            for item in flags.entries:
                if isinstance(item.value, Scalar) and not item.key:
                    flag = item.value.value
                    add("feature", definition.id,
                        entries.text(f"feature_{flag}") or humanize_identifier(flag))

    for definition in technologies.values():
        blocks = [entry.value for entry in definition.block.all("prereqfor_desc")
                  if isinstance(entry.value, Block)]
        if not blocks:
            continue
        hidden = {item.value.value.lower() for block in blocks for item in block.entries
                  if item.key == "hide_prereq_for_desc" and isinstance(item.value, Scalar)}
        rows = []
        replaced = set()
        for block in blocks:
            for item in block.entries:
                if not item.key or item.key == "hide_prereq_for_desc":
                    continue
                if not isinstance(item.value, Block):
                    continue
                kind = item.key.lower()
                if kind in hidden:
                    continue
                title_key = item.value.first_scalar("title", "")
                if not title_key:
                    continue
                row = {"heading": entries.text(title_key) or humanize_identifier(title_key)}
                desc_key = item.value.first_scalar("desc", "")
                if desc := (entries.text(desc_key) if desc_key else ""):
                    row["desc"] = desc
                rows.append(row)
                if kind != "custom":
                    replaced.add(kind)
        if rows:
            prereq_rows[definition.id] = rows
        overridden[definition.id] = hidden | replaced

    for tech in dict.fromkeys([*prereq_rows, *(tech for kind in order for tech in found[kind])]):
        if tech not in entries.entries:
            continue
        skipped = overridden.get(tech, set())
        rows = prereq_rows.get(tech, []) + [
            row for kind in order if kind not in skipped for row in found[kind].get(tech, [])
        ]
        if rows:
            entries.entries[tech]["unlocks"] = rows


COUNTRY_TYPE_NAMES = {
    "default": "a regular empire",
    "fallen_empire": "a Fallen Empire",
    "awakened_fallen_empire": "an Awakened Fallen Empire",
    "awakened_marauders": "the Awakened Marauders",
    "exiled": "an exiled empire",
    "primitive": "a primitive nation",
    "PrimPlayer_ethic_fanatic_nation": "a Primitive Nation",
    "PrimPlayer_ethic_fanatic_nation_nomadic": "a Nomadic Primitive Nation",
    "swarm": "the Prethoryn Scourge",
    "ai_empire": "an AI empire",
    "ratlings": "the Ratlings",
    "caravaneer_home": "the Caravaneer home",
    "dormant_marauders": "the Dormant Marauders",
    "marauder_raiders": "Marauder Raiders",
    "ruined_marauders": "Ruined Marauders",
    "rebel": "Rebels",
    "nomad": "Nomads",
    "enclave": "an Enclave",
    "enclave_mercenary": "a Mercenary Enclave",
    "debt_collectors": "Debt Collectors",
    "sentinels": "Sentinels",
    "gdf": "the Galactic Defense Force",
    "mirrored_country": "a mirrored empire",
    "amoeba_borderless": "Borderless Space Amoebas",
    "amoeba_faction": "a Space Amoeba faction",
    "amoeba_garrison": "a Space Amoeba garrison",
    "awakened_synth_queen": "Cetana, the Synthetic Queen",
    "synth_queen": "Cetana",
    "synth_queen_storm": "Cetana's storm",
    "guardian": "a Guardian",
    "guardian_fortress": "a Guardian fortress",
    "guardian_opus_sentinel": "the Opus Sentinel",
    "guardian_toxic_god": "the Toxic God",
    "guardian_wraith": "the Wraith",
    "mindwarden_enclave": "a Mindwarden Enclave",
    "mechanocalibrator": "the Mechanocalibrator",
}


def _planner_loc_name(catalog: LocalizationCatalog, key: str) -> str:
    raw = catalog.get(key)
    if not raw or any(char in raw for char in "[]\n"):
        return ""
    text = catalog.resolve_plain(key)
    if not text or re.search(r"[\n£§$\[\]]", text):
        return ""
    return re.sub(r" {2,}", " ", text).strip()


def _planner_trigger_label(catalog: LocalizationCatalog, key: str) -> str:
    if not catalog.get(key):
        return ""
    text = catalog.resolve_plain(key)
    line = next((part.strip() for part in text.splitlines() if part.strip()), "")
    line = re.sub(r"^(?:[-*•]\s*)+", "", line).strip()
    line = re.sub(r":\s*$", "", line).strip()
    if not line or not line[0].isupper() or re.search(r"[$\[\]]", line):
        return ""
    return re.sub(r" {2,}", " ", line)


def _script_values(rows, key: str):
    if not isinstance(rows, (list, tuple)):
        return
    for row in rows:
        if not isinstance(row, (list, tuple)) or len(row) < 3:
            continue
        if row[0] == key and isinstance(row[2], str):
            yield row[2]
        elif isinstance(row[2], (list, tuple)):
            yield from _script_values(row[2], key)


def _block_field(value, field: str):
    if not isinstance(value, (list, tuple)):
        return None
    for row in value:
        if isinstance(row, (list, tuple)) and len(row) >= 3 and row[0] == field and isinstance(row[2], str):
            return row[2]
    return None


# Condition keys whose value is an id that rules.js shows by its localised name.
GAME_NAME_KEYS = frozenset((
    "is_planet_class", "ideal_planet_class", "is_preferred_planet_class", "preferred_planet_class", "has_climate",
    "has_relic", "has_megastructure", "is_megastructure_type", "has_covenant", "has_menace_perk", "has_crisis_level",
    "is_active_resolution", "has_ascension_perk", "has_active_tenet", "has_designation", "has_edict",
    "is_pop_category", "has_forbidden_jobs", "has_available_jobs", "is_ship_size", "has_deficit",
    "can_research_technology", "colony_type", "has_country_type", "has_communications", "is_at_war_with",
    "has_overlord_agreement", "has_leader_trait", "is_councilor_type",
))


# Game objects the planner holds no entry for, by folder and icon folder.
NAMED_OBJECTS = (("zones", "zone", "districts"), ("districts", "district", "districts"),
                 ("traits", "trait", "traits"), ("deposits", "deposit", "deposits"),
                 ("static_modifiers", "modifier", "planet_modifiers"),
                 ("starbase_buildings", "starbase_building", "modules"),
                 ("starbase_modules", "starbase_module", "modules"))


# The game's picture for each topic the Civics filter offers.
TOPIC_ICONS = {
    "slaves": "text_icons/slavery", "robots": "text_icons/auth_machine_intelligence_text",
    "stability": "text_icons/tooltip_stability", "amenities": "text_icons/tooltip_amenities",
    "housing": "text_icons/tooltip_housing", "growth": "text_icons/icon_text_pop",
    "crime": "text_icons/tooltip_crime", "naval": "fleet_capacity_icon",
    "armies": "text_icons/text_icon_defense_army", "politics": "concepts/concept_factions",
    "diplomacy": "resources/diplomatic_weight", "leaders": "icon_leader",
    "ships": "text_icons/text_icon_military_ship", "espionage": "resources/intel_encryption",
    "empire_size": "text_icons/text_icon_empire_sprawl", "traditions": "text_icons/icon_text_traditions",
    "districts": "text_icons/tooltip_district",
}


def leader_class_icons(entries: Entries, scripts: Scripts, icons: Icons) -> dict[str, str]:
    """Maps the name of each leader class to its badge."""
    result = {}
    for item in scripts.definitions("leader_classes", "leader_class").values():
        if badge := icons.leader_class(item.id, int(item.block.first_scalar("icon") or 1)):
            result[entries.text(item.id) or humanize_identifier(item.id)] = badge
    return result


def name_icons(entries: Entries, scripts: Scripts, catalog: LocalizationCatalog, icons: Icons) -> dict[str, str]:
    """The icon of each game object without a planner entry that a civic's or origin's effect text
    highlights by name, or names as a district specialization."""
    picks = [entry for entry in entries.entries.values() if entry.get("kind") in ("civic", "origin")]
    text = "\n".join(json.dumps([entry.get(key) for key in ("effects", "councilors", "triggeredDescs", "modifierTips")],
                                ensure_ascii=False) for entry in picks)
    highlighted = {guess or label for guess, label in
                   re.findall(r"⟦\?([^|⟦⟧]*)⟧|⟦[^?|⟦⟧][^|⟦⟧]*\|([^⟦⟧]*)⟧", text)}
    taken = {entry["name"] for entry in entries.entries.values()}
    found: dict[str, str] = {}
    for folder, kind, icon_folder in NAMED_OBJECTS:
        for key, definition in scripts.definitions(folder, kind).items():
            name = _planner_loc_name(catalog, key)
            if not name or name in found or name in taken:
                continue
            # A name of several words is safe to find in plain text too; one word needs a highlight.
            # The substring test spares most names the slow pattern search.
            if not (highlighted & {name, f"{name}s"} or " " in name and name in text and re.search(rf"(?<!\w){re.escape(name)}(?!\w)", text)
                    or kind == "zone" and f"{name} Specialization" in text):
                continue
            explicit = definition.block.first_scalar("icon", "").replace("\\", "/")
            if not explicit:
                continue
            path = icons.sprite_texture(explicit) or explicit
            if not path.endswith(".dds"):
                path = f"gfx/interface/icons/{icon_folder}/{explicit}.dds"
            if icon := icons.convert(path):
                found[name] = icon
    return dict(sorted(found.items()))


def planner_name_maps(entries: Entries, triggers: dict, policies: dict, modifier_names: dict,
                      catalog: LocalizationCatalog) -> dict:
    """Resolve game names for ids that rules.js displays directly."""
    refs = {kind: set() for kind in (
        "traits", "staticModifiers", "countryTypes", "citizenshipTypes", "slaveryTypes", "holdings",
        "federationPerks", "leaderClasses", "graphicalCultures", "starbaseBuildings", "policyFlags",
        "failTexts", "modifiers", "purgeTypes", "militaryServiceTypes", "livingStandards", "situationTypes",
        "agreementPresets", "situationApproaches", "shipCategories", "zones", "districts", "deposits",
        "gameNames",
    )}
    block_keys = set()

    def collect(rows):
        if not isinstance(rows, (list, tuple)):
            return
        for row in rows:
            if not isinstance(row, (list, tuple)) or len(row) < 3:
                continue
            key, value = row[0], row[2]
            if isinstance(key, str):
                if key in GAME_NAME_KEYS and isinstance(value, str):
                    refs["gameNames"].add(value)
                if isinstance(value, (list, tuple)):
                    block_keys.add(key.lower())
                if key == "has_trait" and isinstance(value, str):
                    refs["traits"].add(value)
                elif key == "has_modifier" and isinstance(value, str):
                    refs["staticModifiers"].add(value)
                elif key == "is_country_type" and isinstance(value, str):
                    refs["countryTypes"].add(value)
                elif key == "country_type" and isinstance(value, str):
                    refs["countryTypes"].add(value)
                elif key == "country_type" and isinstance(value, (list, tuple)):
                    refs["countryTypes"].update(_script_values(value, "value"))
                elif key == "has_citizenship_type" and isinstance(value, (list, tuple)):
                    field = _block_field(value, "type")
                    if field:
                        refs["citizenshipTypes"].add(field)
                elif key == "has_slavery_type" and isinstance(value, (list, tuple)):
                    field = _block_field(value, "type")
                    if field:
                        refs["slaveryTypes"].add(field)
                elif key == "has_holding" and isinstance(value, (list, tuple)):
                    field = _block_field(value, "holding")
                    if field:
                        refs["holdings"].add(field)
                elif key == "has_federation_perk" and isinstance(value, str):
                    refs["federationPerks"].add(value)
                elif key == "leader_class" and isinstance(value, str):
                    refs["leaderClasses"].add(value)
                elif key == "graphical_culture":
                    if isinstance(value, str):
                        refs["graphicalCultures"].add(value)
                    elif isinstance(value, (list, tuple)):
                        refs["graphicalCultures"].update(_script_values(value, "value"))
                elif key in ("has_starbase_building", "is_starbase_building_building") and isinstance(value, str):
                    refs["starbaseBuildings"].add(value)
                elif key in ("ARKSHIP", "RING") and isinstance(value, str):
                    refs["starbaseBuildings"].add(value)
                elif key == "has_policy_flag" and isinstance(value, str):
                    refs["policyFlags"].add(value)
                elif key == "fail_text" and isinstance(value, str):
                    refs["failTexts"].add(value)
                elif key == "custom_tooltip_fail" and isinstance(value, (list, tuple)):
                    field = _block_field(value, "text")
                    if field:
                        refs["failTexts"].add(field)
                elif key == "agreement_preset" and isinstance(value, str):
                    refs["agreementPresets"].add(value)
                elif key == "current_situation_approach" and isinstance(value, str):
                    refs["situationApproaches"].add(value)
                elif key == "uses_ship_category" and isinstance(value, str):
                    refs["shipCategories"].add(value)
                elif key in ("zone", "has_district", "district", "has_deposit", "deposit") and isinstance(value, str):
                    kind = {"zone": "zones", "has_district": "districts", "district": "districts",
                            "has_deposit": "deposits", "deposit": "deposits"}[key]
                    refs[kind].add(value)
                elif key in ("num_zones", "num_districts", "num_free_districts", "count_deposits") and isinstance(value, (list, tuple)):
                    field = _block_field(value, "type")
                    if field:
                        kind = {"num_zones": "zones", "num_districts": "districts",
                                "num_free_districts": "districts", "count_deposits": "deposits"}[key]
                        if field != "any":
                            refs[kind].add(field)
                elif key == "check_modifier_value" and isinstance(value, (list, tuple)):
                    field = _block_field(value, "modifier")
                    if field:
                        refs["modifiers"].add(field)
                elif key in ("has_purge_type", "has_military_service_type", "has_living_standard") and isinstance(value, (list, tuple)):
                    field = _block_field(value, "type")
                    kind = {"has_purge_type": "purgeTypes", "has_military_service_type": "militaryServiceTypes",
                            "has_living_standard": "livingStandards"}[key]
                    if field:
                        refs[kind].add(field)
                elif key == "is_situation_type" and isinstance(value, str):
                    refs["situationTypes"].add(value)
            if isinstance(value, (list, tuple)):
                collect(value)

    for entry in entries.entries.values():
        collect(entry.get("script", []))
    for script in triggers.values():
        collect(script)

    names = {kind: {} for kind in (
        "traits", "staticModifiers", "countryTypes", "citizenshipTypes", "slaveryTypes", "holdings",
        "federationPerks", "leaderClasses", "graphicalCultures", "starbaseBuildings", "policyFlags",
        "failTexts", "modifiers", "purgeTypes", "militaryServiceTypes", "livingStandards", "situationTypes",
        "agreementPresets", "situationApproaches", "shipCategories", "zones", "districts", "deposits",
        "triggerTooltips", "scriptedTriggers", "gameNames", "policyOptions",
    )}
    for key in sorted(refs["traits"]):
        if not any(char in key for char in "$[]"):
            text = _planner_loc_name(catalog, key)
            if text:
                names["traits"][key] = text
    for key in sorted(refs["staticModifiers"]):
        if not any(char in key for char in "$[]"):
            text = _planner_loc_name(catalog, key)
            if text:
                names["staticModifiers"][key] = text
    for key in sorted(refs["countryTypes"]):
        if key in COUNTRY_TYPE_NAMES:
            names["countryTypes"][key] = COUNTRY_TYPE_NAMES[key]
            continue
        text = _planner_loc_name(catalog, key) or _planner_loc_name(catalog, f"personality_{key}")
        if not text:
            damage = _planner_loc_name(catalog, f"mod_damage_vs_country_type_{key}_mult")
            if damage:
                text = re.sub(r"^Damage (?:to|vs) ", "", damage)
        names["countryTypes"][key] = text or humanize_identifier(key)
    for kind, field in (("citizenshipTypes", "citizenshipTypes"), ("slaveryTypes", "slaveryTypes"),
                        ("holdings", "holdings"), ("federationPerks", "federationPerks"),
                        ("leaderClasses", "leaderClasses")):
        for key in sorted(refs[field]):
            if any(char in key for char in "$[]"):
                continue
            text = _planner_loc_name(catalog, key)
            if text:
                names[kind][key] = text
    for key in sorted(refs["graphicalCultures"]):
        if '$' in key or '.' in key or key.lower() in ("owner", "root", "this", "prev", "from"):
            continue
        text = next((found for candidate in (key.upper(), key, f"graphical_culture_{key}")
                     if (found := _planner_loc_name(catalog, candidate))), "")
        if text:
            names["graphicalCultures"][key] = text
    for key in sorted(refs["starbaseBuildings"]):
        if '$' in key:
            continue
        text = next((found for candidate in (f"sm_{key}", key)
                     if (found := _planner_loc_name(catalog, candidate))), "")
        if text:
            names["starbaseBuildings"][key] = text
    policy_names = {}
    for policy in policies.values():
        entry = entries.entries.get(f"policy_{policy.id}") or entries.entries.get(policy.id) or {}
        policy_names[policy.id] = (entry.get("name") or _planner_loc_name(catalog, f"policy_{policy.id}")
                                   or _planner_loc_name(catalog, policy.id) or humanize_identifier(policy.id))
    for policy in policies.values():
        for option in policy.block.all("option"):
            if not isinstance(option.value, Block):
                continue
            option_key = option.value.first_scalar("name")
            if not option_key:
                continue
            option_name = _planner_loc_name(catalog, option_key) or humanize_identifier(option_key)
            names["policyOptions"][option_key] = option_name
            flags = []
            for block in option.value.all("policy_flags"):
                if isinstance(block.value, Block):
                    flags.extend(e.value.value for e in block.value.entries if isinstance(e.value, Scalar))
                elif isinstance(block.value, Scalar):
                    flags.append(block.value.value)
            for flag in flags:
                if flag in refs["policyFlags"]:
                    names["policyFlags"][flag] = f"{policy_names[policy.id]} ({option_name})"
    for key in sorted(refs["modifiers"]):
        if any(char in key for char in "$[]"):
            continue
        text = modifier_names.get(key) or _planner_loc_name(catalog, key) or _planner_loc_name(catalog, f"mod_{key}")
        if not text:
            base = key.removesuffix("_add").removesuffix("_mult")
            text = (_planner_loc_name(catalog, f"mod_{base}") or _planner_loc_name(catalog, f"mod_{base}_add")
                    or _planner_loc_name(catalog, f"mod_{base}_mult"))
        if text:
            names["modifiers"][key] = text
    for key in sorted(refs["failTexts"]):
        if any(char in key for char in "$[]"):
            continue
        text = _planner_loc_name(catalog, key)
        if text:
            names["failTexts"][key] = text
    for kind in ("agreementPresets", "situationApproaches", "shipCategories", "zones", "districts", "deposits"):
        for key in sorted(refs[kind]):
            if any(char in key for char in "$[]"):
                continue
            text = _planner_loc_name(catalog, key)
            if text:
                names[kind][key] = text
    for key in sorted(refs["gameNames"]):
        if any(char in key for char in "$[]@:"):
            continue
        text = _planner_loc_name(catalog, key)
        if text:
            names["gameNames"][key] = text
    for kind in ("purgeTypes", "militaryServiceTypes", "livingStandards", "situationTypes"):
        for key in sorted(refs[kind]):
            if any(char in key for char in "$[]"):
                continue
            text = _planner_loc_name(catalog, key)
            if not text and kind == "situationTypes":
                text = _planner_loc_name(catalog, f"{key}_type")
            if text:
                names[kind][key] = text
    for key in sorted(block_keys):
        if not key:
            continue
        effective = _planner_loc_name(catalog, f"{key}_trigger")
        if effective:
            names["triggerTooltips"][key] = effective
    trigger_labels = {}
    for tid in sorted(triggers):
        for suffix in ("_tt", "_tooltip"):
            text = _planner_trigger_label(catalog, tid + suffix)
            if text:
                trigger_labels.setdefault(tid, {})["yes"] = text
                break
    for entry in entries.entries.values():
        for key, _, block in entry.get("script", []):
            if not isinstance(key, str) or not key.startswith(("triggered_country_modifier", "triggered_planet_modifier")) or not isinstance(block, (list, tuple)):
                continue
            get = lambda name: next((row[2] for row in block if isinstance(row, (list, tuple)) and len(row) >= 3 and row[0] == name), None)
            potential = get("potential") or get("trigger")
            if not (isinstance(potential, (list, tuple)) and len(potential) == 1):
                continue
            row = potential[0]
            if not (isinstance(row, (list, tuple)) and len(row) >= 3 and isinstance(row[0], str) and row[0] in triggers):
                continue
            value = row[2]
            if value not in ("yes", "no"):
                continue
            override = get("trigger_false_key_override") if value == "no" else get("trigger_true_key_override")
            if not isinstance(override, str):
                override = get("trigger_true_key_override") or get("trigger_false_key_override")
            for loc_key in (override, get("custom_tooltip")):
                text = _planner_trigger_label(catalog, loc_key) if isinstance(loc_key, str) else ""
                if text:
                    trigger_labels.setdefault(row[0], {})[value] = text
                    break
    if trigger_labels:
        names["scriptedTriggers"] = trigger_labels
    names["requirementTexts"] = entries.requirement_texts
    names["modifierLinks"] = entries.modifier_links
    return names


# The traditions screen places a category's five traditions in a template of pixel slots.
TREE_SLOT = re.compile(r'name\s*=\s*"(tree_\w+?)_tradition_(\d+)"\s*position\s*=\s*\{\s*x\s*=\s*(-?\d+)\s+y\s*=\s*(-?\d+)\s*\}')
TREE_COLUMN_PIXELS, TREE_ROW_PIXELS = 35, 70


def tree_templates(scripts: Scripts) -> dict[str, list[tuple[int, int]]]:
    """Each tree template of the traditions screen as (column, row) slots in tradition order.

    A column is half a tradition wide, so the slots of a two-tradition row sit on columns 1 and 3.
    """
    file = scripts.files.find("interface/topbar_traditions_view.gui")
    if not file:
        return {}
    text = file.path.read_text(encoding="utf-8-sig", errors="replace")
    found: dict[str, dict[int, tuple[int, int]]] = {}
    for match in TREE_SLOT.finditer(text):
        found.setdefault(match[1], {})[int(match[2])] = (int(match[3]), int(match[4]))
    if not found:
        return {}
    left = min(x for slots in found.values() for x, _ in slots.values())
    top = min(y for slots in found.values() for _, y in slots.values())
    return {name: [((x - left) // TREE_COLUMN_PIXELS, (y - top) // TREE_ROW_PIXELS)
                   for _, (x, y) in sorted(slots.items())]
            for name, slots in found.items()}


def layered_slots(requires: list[list[int]]) -> list[tuple[int, int]]:
    """Slots for a tree without a template: one row per prerequisite depth, each row centred."""
    depth: list[int] = []
    for index, parents in enumerate(requires):
        depth.append(1 + max((depth[p] for p in parents if p < index), default=-1))
    rows: dict[int, list[int]] = {}
    for index, level in enumerate(depth):
        rows.setdefault(level, []).append(index)
    slots = [(0, 0)] * len(requires)
    for level, indexes in rows.items():
        step = 2 if len(indexes) < 4 else 4 / (len(indexes) - 1)
        for place, index in enumerate(indexes):
            slots[index] = (round(2 + (place - (len(indexes) - 1) / 2) * step), level)
    return slots


def tradition_categories(scripts: Scripts, entries: Entries, icons) -> list[dict]:
    """Every tradition category with its adoption and finish traditions, members and tree layout."""
    templates = tree_templates(scripts)
    result = []
    for category in scripts.definitions("tradition_categories", "tradition_category").values():
        block = category.block
        adopt, finish = block.first_scalar("adoption_bonus", ""), block.first_scalar("finish_bonus", "")
        listed = block.first_block("traditions")
        ids = list(dict.fromkeys(listed.bare_values() if listed else []))
        missing = [i for i in (adopt, finish, *ids) if i not in entries.entries]
        if missing:
            scripts.warnings.append(f"{category.id}: unknown traditions {', '.join(missing)}")
            continue
        parents = []
        for tradition in ids:
            possible = next((rows for key, _, rows in entries.entries[tradition]["script"] if key == "possible"), [])
            required = [value for key, _, value in possible if key == "has_tradition" and isinstance(value, str)]
            parents.append([ids.index(r) for r in required if r in ids])
        template = block.first_scalar("tree_template", "")
        slots = templates.get(template)
        if not slots or len(slots) != len(ids):
            slots = layered_slots(parents)
        name = entries.text(category.id) or humanize_identifier(category.id.removeprefix("tradition_"))
        descs = []
        for desc in block.all("desc"):
            if isinstance(desc.value, Block) and (text := entries.text(desc.value.first_scalar("text", ""))):
                trigger = desc.value.first_block("trigger")
                descs.append({"text": text, "trigger": triples(trigger) if trigger else []})
        if fallback := entries.text(f"{category.id}_desc"):
            descs.append({"text": fallback, "trigger": []})
        potential = block.first_block("potential")
        potential_rows = triples(potential) if potential else []
        item = {
            "id": category.id, "name": name,
            "icon": icons.tradition_category(category.id) or entries.entries[adopt]["icon"],
            "descs": descs, "template": template,
            "adopt": adopt, "finish": finish,
            "members": [{"id": tradition, "requires": [ids[p] for p in parents[i]],
                         "column": slots[i][0], "row": slots[i][1]} for i, tradition in enumerate(ids)],
            "potential": potential_rows, "source": f"{category.source.path}:{category.source.line}",
        }
        if potential_rows == [("always", "=", "no")]:
            item["hidden"] = True
        result.append(item)
    # The game names some trees alike, such as the two Cybernetics trees; the later id says what sets one apart.
    names = Counter(item["name"] for item in result)
    for item in result:
        if names[item["name"]] > 1:
            shortest = min((o["id"] for o in result if o["name"] == item["name"]), key=len)
            if item["id"] != shortest:
                item["name"] += f" ({humanize_identifier(item['id'].removeprefix(shortest).strip('_'))})"
    return result


WIKI_CATEGORIES = (
    ("civic", "Civics", "empire", "icons/governments/civics/civic_technocracy.webp"),
    ("origin", "Origins", "empire", "icons/origins/origins_default.webp"),
    ("ethic", "Ethics", "empire", "icons/ethics/ethic_materialist.webp"),
    ("authority", "Authorities", "empire", "icons/governments/authorities/auth_democratic.webp"),
    ("government", "Governments", "empire", "icons/governments/authorities/auth_hive_mind.webp"),
    ("tradition", "Traditions", "empire", "icons/traditions/tree_icons/tradition_icon_adaptability.webp"),
    ("job", "Jobs", "world", "icons/jobs/job_biologist.webp"),
    ("building", "Buildings", "world", "icons/buildings/building_institute.webp"),
    ("technology", "Technologies", "world", "icons/concepts/concept_technology.webp"),
    ("policy", "Policies", "world", "icons/menu_icon_policies.webp"),
    ("decision", "Decisions", "world", "icons/decisions/decision_resources.webp"),
    ("edict", "Edicts", "world", "icons/menu_icon_edicts.webp"),
    ("trait", "Species traits", "reference", "icons/traits/trait_intelligent.webp"),
    ("resource", "Resources", "reference", "icons/resources/unity.webp"),
    ("concept", "Concepts", "reference", "icons/concepts/concept.webp"),
)
WIKI_KINDS = {
    "civic": {"columns": ["effects", "requires", "type", "source"], "facets": ["type", "source"]},
    "origin": {"columns": ["effects", "requires", "type", "source"], "facets": ["type", "source"]},
    "ethic": {"columns": ["effects", "requires", "axis", "opposite", "source"], "facets": ["axis", "cost"]},
    "authority": {"columns": ["effects", "requires", "type", "source"], "facets": ["type"]},
    "government": {"columns": ["authority", "civics", "effects", "variants", "source"], "facets": ["type"]},
    "tradition": {"columns": ["tree", "tier", "effects", "requires", "source"], "facets": ["tree", "tier"]},
    "job": {"columns": ["stratum", "produces", "upkeep", "requires", "source"], "facets": ["stratum", "source"]},
    "building": {"columns": ["category", "cost", "time", "upkeep", "effects", "requires", "source"],
                 "facets": ["category", "source"]},
    "technology": {"columns": ["area", "tier", "cost", "prerequisites", "unlocks", "weight", "source"],
                   "facets": ["area", "tier", "source"]},
    "policy": {"columns": ["group", "options", "effects", "requires", "source"], "facets": ["group"]},
    "decision": {"columns": ["category", "cost", "time", "requires", "effects", "source"],
                 "facets": ["category", "source"]},
    "edict": {"columns": ["group", "cost", "time", "effects", "requires", "source"],
              "facets": ["group", "source"]},
    "trait": {"columns": ["category", "points", "effects", "source"], "facets": ["category", "points", "source"]},
    "resource": {"columns": ["category", "summary", "related", "source"], "facets": ["category"]},
    "concept": {"columns": ["summary", "related", "source"], "facets": ["group"]},
}
WIKI_BASE_KINDS = frozenset(kind for kind, *_ in WIKI_CATEGORIES[:12])
WIKI_TYPE_ORDER = ("standard", "corporate", "hive", "machine")
WIKI_PICK_KINDS = frozenset(("civic", "origin", "ethic"))
AUTHORITY_TYPES = {
    "auth_corporate": "corporate",
    "auth_hive_mind": "hive",
    "auth_machine_intelligence": "machine",
    "auth_ancient_machine_intelligence": "machine",
}
SOURCE_SLUGS = {
    "Base game": "base",
    "Ethics and Civics Classic": "eac",
    "Gigastructural Engineering & More (4.6)": "giga",
}


def wiki_number(value):
    if isinstance(value, (int, float)):
        number = float(value)
    elif isinstance(value, str):
        number = as_number(value)
    else:
        return None
    if number is None:
        return None
    return int(number) if float(number).is_integer() else number


def wiki_mod(source_path: str) -> str:
    prefix = source_path.partition(":")[0] if ":" in source_path else "vanilla"
    return "Base game" if prefix == "vanilla" else prefix


def wiki_source_slug(mod: str) -> str:
    if mod in SOURCE_SLUGS:
        return SOURCE_SLUGS[mod]
    return re.sub(r"[^a-z0-9]+", "_", mod.lower()).strip("_") or "mod"


def wiki_sentence(text: str) -> str:
    text = (text or "").strip()
    if not text:
        return ""
    match = re.match(r"(.+?[.!?])(?:\s|$)", text, re.S)
    return (match.group(1) if match else text.splitlines()[0]).strip()


def _humanize_wiki(value: str) -> str:
    value = value.replace("_", " ").strip()
    if not value:
        return ""
    return " ".join(word.capitalize() if word.islower() else word for word in value.split())


def wiki_dlc_checker(triggers: dict):
    cache: dict[str, bool] = {}

    def rows_dlc(rows, seen: tuple[str, ...]) -> bool:
        meaningful = [row for row in rows or [] if isinstance(row, (list, tuple)) and len(row) >= 3
                      and row[0] not in ("", "optimize_memory", None)]
        if not meaningful:
            return False
        for key, _, value in meaningful:
            if not isinstance(key, str):
                return False
            if key in ("host_has_dlc", "has_dlc"):
                continue
            if key in ("NOT", "AND", "OR", "NOR", "NAND"):
                if isinstance(value, list) and rows_dlc(value, seen):
                    continue
                return False
            if key in triggers and key not in seen and trigger_dlc(key):
                continue
            return False
        return True

    def trigger_dlc(key: str) -> bool:
        if key in cache:
            return cache[key]
        if key in ("host_has_dlc", "has_dlc"):
            return True
        if key not in triggers:
            return False
        cache[key] = False
        cache[key] = rows_dlc(triggers[key], (key,))
        return cache[key]

    return trigger_dlc


def wiki_script_allows_type(script: list, target: str, triggers: dict, is_dlc_trigger,
                            sections=("potential", "possible", "playable", "allow"),
                            types_by_id: dict | None = None,
                            limits: dict | None = None,
                            ethic_costs: dict | None = None) -> bool:
    """Whether authority, Gestalt and ethic conditions allow an empire of the target type."""

    def referenced_result(entry_id: str) -> bool | None:
        if not types_by_id or entry_id not in types_by_id:
            return None
        return None if target in (types_by_id.get(entry_id) or []) else False

    def authority_result(value: str) -> bool | None:
        if value == "auth_corporate":
            return target == "corporate"
        if value == "auth_hive_mind":
            return target == "hive"
        if value == "auth_machine_intelligence":
            return target == "machine"
        if value == "auth_ancient_machine_intelligence":
            return False
        if value.startswith("auth_"):
            return None if target == "standard" else False
        return None

    def authority_value(value: str, neg: bool) -> bool | None:
        result = authority_result(value)
        if result is None:
            return None
        return not result if neg else result

    max_ethic_points = limits.get("ethics") if isinstance(limits, dict) else None
    gestalt_cost = (ethic_costs or {}).get("ethic_gestalt_consciousness")
    remaining_ethic_points = (
        max_ethic_points - gestalt_cost
        if max_ethic_points is not None and gestalt_cost is not None else None
    )

    def ethic_result(value: str) -> bool | None:
        if value == "ethic_gestalt_consciousness":
            return target in ("hive", "machine")
        if not value.startswith("ethic_"):
            return None
        cost = (ethic_costs or {}).get(value)
        if target in ("hive", "machine"):
            if remaining_ethic_points is None or cost is None:
                return None
            return False if cost > remaining_ethic_points else None
        if target in ("standard", "corporate"):
            if max_ethic_points is None or cost is None:
                return None
            return False if cost > max_ethic_points else None
        return None

    def eval_rows(rows, neg: bool = False, field: str | None = None, seen: tuple[str, ...] = ()) -> bool | None:
        if not isinstance(rows, (list, tuple)):
            return None
        if len(rows) == 3 and isinstance(rows[0], str) and not isinstance(rows[1], (list, tuple)):
            key, _, value = rows
            if key in ("text", "fail_text", "custom_tooltip", "hidden_trigger"):
                return None
            if key == "NOT":
                result = eval_rows(value, neg, field, seen)
                return None if result is None else not result
            if key in ("NOR", "OR", "AND"):
                if not isinstance(value, (list, tuple)):
                    return None
                values = [eval_rows(child, neg, field, seen) for child in value
                          if isinstance(child, (list, tuple)) and child[0] not in ("text", "fail_text", "custom_tooltip")]
                if key == "OR":
                    if any(result is True for result in values):
                        return True
                    return False if values and all(result is False for result in values) else None
                if key == "NOR":
                    if any(result is True for result in values):
                        return False
                    return True if values and all(result is False for result in values) else None
                if any(result is False for result in values):
                    return False
                return True if values and all(result is True for result in values) else None
            if key in ("authority", "has_authority"):
                if isinstance(value, str):
                    return authority_value(value, neg)
                return eval_rows(value, neg, "authority", seen)
            if key == "value" and field == "authority" and isinstance(value, str):
                return authority_value(value, neg)
            if key in ("civics", "has_civic", "has_valid_civic", "has_corporate_civic"):
                if isinstance(value, str):
                    result = referenced_result(value)
                    return None if result is None else (not result if neg else result)
                return eval_rows(value, neg, "civic", seen)
            if key == "value" and field == "civic" and isinstance(value, str):
                result = referenced_result(value)
                return None if result is None else (not result if neg else result)
            if key in ("origin", "has_origin"):
                if isinstance(value, str):
                    result = referenced_result(value)
                    return None if result is None else (not result if neg else result)
                return eval_rows(value, neg, "origin", seen)
            if key == "value" and field == "origin" and isinstance(value, str):
                result = referenced_result(value)
                return None if result is None else (not result if neg else result)
            if key in ("ethics", "has_ethic"):
                if isinstance(value, str):
                    result = ethic_result(value)
                    return None if result is None else (not result if neg else result)
                return eval_rows(value, neg, "ethics", seen)
            if key == "value" and field == "ethics" and isinstance(value, str):
                result = ethic_result(value)
                return None if result is None else (not result if neg else result)
            if key == "species_archetype":
                if isinstance(value, str):
                    if target == "machine":
                        ok = value.upper() == "MACHINE"
                    elif target == "hive" and value.upper() == "MACHINE":
                        ok = False
                    else:
                        return None
                    return ok if not neg else not ok
                return eval_rows(value, neg, "species_archetype", seen)
            if key == "value" and field == "species_archetype" and isinstance(value, str):
                if target == "machine":
                    ok = value.upper() == "MACHINE"
                elif target == "hive" and value.upper() == "MACHINE":
                    ok = False
                else:
                    return None
                return ok if not neg else not ok
            if key in ("country_type", "is_country_type"):
                if isinstance(value, str):
                    ok = value == "default"
                    return ok if not neg else not ok
                return eval_rows(value, neg, "country_type", seen)
            if key == "value" and field == "country_type" and isinstance(value, str):
                ok = value == "default"
                return ok if not neg else not ok
            if key in triggers and key not in seen:
                if is_dlc_trigger(key):
                    return None
                if isinstance(value, str):
                    return eval_rows(triggers[key], neg ^ (value in ("no", "false")), field, (*seen, key))
                if isinstance(value, (list, tuple)):
                    return eval_rows(triggers[key], neg, field, (*seen, key))
            return None
        values = [eval_rows(child, neg, field, seen) for child in rows
                  if isinstance(child, (list, tuple)) and child[0] not in ("text", "fail_text", "custom_tooltip")]
        if any(result is False for result in values):
            return False
        return True if values and all(result is True for result in values) else None

    for row in script or []:
        if row[0] in sections and isinstance(row[2], (list, tuple)):
            if eval_rows(row[2]) is False:
                return False
    return True


def wiki_entry_types(kind: str, script: list, entry_id: str, desc: str, groups: dict,
                     triggers: dict, is_dlc_trigger, definitions: dict,
                     types_by_id: dict | None = None,
                     limits: dict | None = None,
                     ethic_costs: dict | None = None) -> list[str]:
    def ethic_fits(candidate: str) -> bool:
        if entry_id == "ethic_gestalt_consciousness":
            return True
        max_points = limits.get("ethics") if isinstance(limits, dict) else None
        cost = (ethic_costs or {}).get(entry_id)
        if candidate in ("hive", "machine"):
            gestalt_cost = (ethic_costs or {}).get("ethic_gestalt_consciousness")
            if max_points is None or gestalt_cost is None or cost is None:
                return True
            return cost <= max_points - gestalt_cost
        if max_points is None or cost is None:
            return True
        return cost <= max_points

    if kind == "government":
        definition = (groups.get("government") or {}).get(entry_id)
        authority = government_authority(entry_id, definition.block) if definition else ""
        if authority:
            return [AUTHORITY_TYPES.get(authority, "standard")]
    authorities: set[str] = set()
    machine_archetype = False

    def branch_values(rows) -> list[str]:
        found: list[str] = []
        if not isinstance(rows, (list, tuple)):
            return found
        for row in rows:
            if not isinstance(row, (list, tuple)) or len(row) < 3:
                continue
            key, _, value = row[0], row[1], row[2]
            if key in ("NOT", "NOR", "NAND"):
                continue
            if key in ("value", "country_type", "is_country_type") and isinstance(value, str):
                found.append(value)
            elif isinstance(value, (list, tuple)):
                found.extend(branch_values(value))
        return found

    def nondefault_row(row, neg: bool = False) -> bool:
        if not isinstance(row, (list, tuple)) or len(row) < 3:
            return False
        key, _, value = row[0], row[1], row[2]
        if not isinstance(key, str):
            return False
        if key in ("NOT", "NOR", "NAND"):
            return False
        if key in ("OR", "AND"):
            if not isinstance(value, (list, tuple)) or not value:
                return False
            checks = [nondefault_row(child, neg) for child in value
                      if isinstance(child, (list, tuple))]
            if not checks:
                return False
            return all(checks) if key == "OR" else any(checks)
        if key in ("country_type", "is_country_type"):
            values = branch_values([row])
            return not neg and bool(values) and all(v != "default" for v in values)
        return False

    def nondefault_required(rows, neg: bool = False) -> bool:
        if not isinstance(rows, (list, tuple)) or neg:
            return False
        for row in rows:
            if isinstance(row, (list, tuple)) and nondefault_row(row):
                return True
        return False

    def walk(rows, neg: bool = False, field: str | None = None, seen: tuple[str, ...] = ()) -> None:
        nonlocal machine_archetype
        if not isinstance(rows, (list, tuple)):
            return
        for row in rows:
            if not isinstance(row, (list, tuple)) or len(row) < 3:
                continue
            key, _, value = row[0], row[1], row[2]
            if not isinstance(key, str):
                continue
            if key in ("text", "fail_text", "custom_tooltip", "hidden_trigger"):
                continue
            if key in ("NOT", "NOR"):
                walk(value, not neg, field, seen)
            elif key in ("OR", "AND"):
                walk(value, neg, field, seen)
            elif key in ("NAND",):
                continue
            elif key in ("authority", "has_authority"):
                if isinstance(value, str):
                    if not neg and value.startswith("auth_"):
                        authorities.add(value)
                else:
                    walk(value, neg, "authority", seen)
            elif key == "species_archetype":
                if isinstance(value, str):
                    if not neg and value.upper() == "MACHINE":
                        machine_archetype = True
                else:
                    walk(value, neg, "species_archetype", seen)
            elif key in ("country_type", "is_country_type"):
                if not isinstance(value, str):
                    walk(value, neg, "country_type", seen)
            elif key == "value":
                if not isinstance(value, str):
                    walk(value, neg, field, seen)
                elif field == "authority" and not neg and value.startswith("auth_"):
                    authorities.add(value)
                elif field == "species_archetype" and not neg and value.upper() == "MACHINE":
                    machine_archetype = True
            elif key in triggers and key not in seen:
                if is_dlc_trigger(key):
                    continue
                if isinstance(value, str):
                    walk(triggers[key], neg ^ (value in ("no", "false")), field, (*seen, key))
                elif isinstance(value, (list, tuple)):
                    walk(triggers[key], neg, field, (*seen, key))
            elif isinstance(value, (list, tuple)):
                walk(value, neg, field, seen)

    nondefault_country = False
    for section in ("potential", "possible", "playable", "allow"):
        for row in script or []:
            if row[0] == section and isinstance(row[2], (list, tuple)):
                walk(row[2])
                if not nondefault_country and nondefault_required(row[2]):
                    nondefault_country = True
    if nondefault_country:
        return []
    if kind == "authority":
        own = AUTHORITY_TYPES.get(entry_id, "standard")
        return [own] if wiki_script_allows_type(
            script, own, triggers, is_dlc_trigger, ("potential", "possible"),
            types_by_id, limits, ethic_costs) else []
    if kind == "ethic":
        candidates = ("hive", "machine") if entry_id == "ethic_gestalt_consciousness" else WIKI_TYPE_ORDER
        return [candidate for candidate in WIKI_TYPE_ORDER
                if candidate in candidates and ethic_fits(candidate)
                and wiki_script_allows_type(
                    script, candidate, triggers, is_dlc_trigger, ("potential", "possible"),
                    types_by_id, limits, ethic_costs)]
    if kind == "civic" and (entry_id == "civic_galactic_sovereign_megacorp"
                            or (("megacorp" in entry_id and (desc or "").startswith("This Megacorporation")))):
        return ["corporate"]
    if kind in ("civic", "origin"):
        return [candidate for candidate in WIKI_TYPE_ORDER
                if wiki_script_allows_type(script, candidate, triggers, is_dlc_trigger,
                                           ("potential", "possible"), types_by_id, limits, ethic_costs)]
    mapped = {AUTHORITY_TYPES.get(authority, "standard") for authority in authorities}
    if mapped:
        allowed = {kind for kind in mapped if wiki_script_allows_type(
            script, kind, triggers, is_dlc_trigger, types_by_id=types_by_id,
            limits=limits, ethic_costs=ethic_costs)}
        if allowed:
            return [kind for kind in WIKI_TYPE_ORDER if kind in allowed]
    if machine_archetype and wiki_script_allows_type(
            script, "machine", triggers, is_dlc_trigger,
            types_by_id=types_by_id, limits=limits, ethic_costs=ethic_costs):
        return ["machine"]
    return ["standard"]


def wiki_collect_conflicts(visible: dict, triggers: dict, is_dlc_trigger) -> dict[str, list[str]]:
    conflicts: dict[str, set[str]] = {entry_id: set() for entry_id in visible}

    def negate(values: set[bool]) -> set[bool]:
        return {not value for value in values}

    def combine_and(parts: list[set[bool]]) -> set[bool]:
        can_true = all(True in values for values in parts)
        can_false = any(False in values for values in parts)
        return ({True} if can_true else set()) | ({False} if can_false else set())

    def combine_or(parts: list[set[bool]]) -> set[bool]:
        if not parts:
            return {False}
        can_true = any(True in values for values in parts)
        can_false = all(False in values for values in parts)
        return ({True} if can_true else set()) | ({False} if can_false else set())

    def atom(value, scope: str | None, candidate: str) -> set[bool]:
        if not isinstance(value, str):
            return {True, False}
        if scope == "civic" or value.startswith("civic_"):
            return {True} if value == candidate else {True, False}
        if scope == "origin" or value.startswith("origin_"):
            return {True} if value == candidate else {True, False}
        if scope == "ethic" or value.startswith("ethic_"):
            return {True} if value == candidate else {True, False}
        return {True, False}

    META = {"text", "fail_text", "triggered_desc", "optimize_memory"}

    def meta(row) -> bool:
        if not isinstance(row, (list, tuple)) or len(row) < 3:
            return False
        key, _, value = row[0], row[1], row[2]
        key = key.lower() if isinstance(key, str) else key
        return key in META or (key in ("", None) and value == "optimize_memory")

    def keyword(row) -> str:
        return row[0].lower() if isinstance(row, (list, tuple)) and row and isinstance(row[0], str) else ""

    def meaningful(rows) -> list:
        return [item for item in rows if not meta(item)] if isinstance(rows, list) else []

    def branch_parts(block: list) -> tuple[list, list]:
        limit_rows, body_rows = [], []
        for item in block:
            if (isinstance(item, (list, tuple)) and len(item) >= 3 and keyword(item) == "limit"
                    and isinstance(item[2], list) and not body_rows and not limit_rows):
                limit_rows = item[2]
            else:
                body_rows.append(item)
        return limit_rows, body_rows

    def group_values(rows, candidate: str, scope: str | None, seen: tuple[str, ...]) -> list[set[bool]]:
        values = []
        if not isinstance(rows, list):
            return values
        i = 0
        while i < len(rows):
            row = rows[i]
            if (isinstance(row, (list, tuple)) and len(row) >= 3
                    and keyword(row) == "if" and isinstance(row[2], list)):
                branches = []
                limit_rows, body_rows = branch_parts(row[2])
                branches.append((limit_rows, body_rows))
                i += 1
                while (i < len(rows) and isinstance(rows[i], (list, tuple)) and len(rows[i]) >= 3
                       and keyword(rows[i]) == "else_if" and isinstance(rows[i][2], list)):
                    limit_rows, body_rows = branch_parts(rows[i][2])
                    branches.append((limit_rows, body_rows))
                    i += 1
                has_else = False
                else_rows = []
                if (i < len(rows) and isinstance(rows[i], (list, tuple)) and len(rows[i]) >= 3
                        and keyword(rows[i]) == "else" and isinstance(rows[i][2], list)):
                    has_else = True
                    else_rows = rows[i][2]
                    i += 1
                previous_false = {True}
                alternatives = []
                for limit_rows, body_rows in branches:
                    limit_value = rows_values(limit_rows, candidate, scope, seen) if limit_rows else {True}
                    body_value = rows_values(body_rows, candidate, scope, seen) if body_rows else {True}
                    alternatives.append(combine_and([previous_false, limit_value, body_value]))
                    previous_false = combine_and([previous_false, negate(limit_value)])
                if has_else:
                    else_value = rows_values(else_rows, candidate, scope, seen) if else_rows else {True}
                    alternatives.append(combine_and([previous_false, else_value]))
                else:
                    alternatives.append(previous_false)
                values.append(combine_or(alternatives))
                continue
            values.append(row_values(row, candidate, scope, seen))
            i += 1
        return values

    def rows_values(rows, candidate: str, scope: str | None, seen: tuple[str, ...]) -> set[bool]:
        return combine_and(group_values(rows, candidate, scope, seen))

    def row_values(row, candidate: str, scope: str | None, seen: tuple[str, ...]) -> set[bool]:
        if not isinstance(row, (list, tuple)) or len(row) < 3:
            return {True}
        key, op, value = row[0], row[1], row[2]
        if not isinstance(key, str) or meta(row):
            return {True}
        lower = key.lower()
        if lower in ("if", "else_if", "else"):
            return {True, False}
        if lower == "limit":
            return rows_values(value, candidate, scope, seen) if isinstance(value, list) else {True}
        if lower in ("not", "nor"):
            return negate(combine_or(group_values(meaningful(value), candidate, scope, seen))) if isinstance(value, list) else {True}
        if lower == "and":
            return rows_values(meaningful(value), candidate, scope, seen) if isinstance(value, list) else {True}
        if lower == "or":
            return combine_or(group_values(meaningful(value), candidate, scope, seen)) if isinstance(value, list) else {True}
        if lower == "nand":
            return negate(rows_values(meaningful(value), candidate, scope, seen)) if isinstance(value, list) else {True}
        if lower in ("pop_ethic_amount", "pop_change_ethic"):
            return {True, False}
        if lower in ("civics", "civic"):
            if isinstance(value, str):
                result = atom(value, "civic", candidate)
                return negate(result) if op == "!=" else result
            if isinstance(value, list):
                return rows_values(value, candidate, "civic", seen)
        if lower in ("has_civic", "has_valid_civic", "has_corporate_civic"):
            if isinstance(value, str):
                result = atom(value, "civic", candidate)
                return negate(result) if op == "!=" else result
            if isinstance(value, list):
                return rows_values(value, candidate, "civic", seen)
        if lower == "origin":
            if isinstance(value, str):
                result = atom(value, "origin", candidate)
                return negate(result) if op == "!=" else result
            if isinstance(value, list):
                return rows_values(value, candidate, "origin", seen)
        if lower == "has_origin":
            if isinstance(value, str):
                result = atom(value, "origin", candidate)
                return negate(result) if op == "!=" else result
            if isinstance(value, list):
                return rows_values(value, candidate, "origin", seen)
        if lower in ("ethics", "ethic"):
            if isinstance(value, str):
                result = atom(value, "ethic", candidate)
                return negate(result) if op == "!=" else result
            if isinstance(value, list):
                return rows_values(value, candidate, "ethic", seen)
        if lower == "has_ethic":
            if isinstance(value, str):
                result = atom(value, "ethic", candidate)
                return negate(result) if op == "!=" else result
            if isinstance(value, list):
                return rows_values(value, candidate, "ethic", seen)
        if scope and lower in ("", "value"):
            return atom(value, scope, candidate)
        if key in triggers and key not in seen and not is_dlc_trigger(key):
            if isinstance(value, str) and value in ("yes", "no", "true", "false"):
                result = rows_values(triggers[key], candidate, scope, (*seen, key))
                return negate(result) if value in ("no", "false") else result
            if isinstance(value, list):
                return rows_values(value, candidate, scope, (*seen, key))
        if isinstance(value, list):
            return rows_values(value, candidate, None, seen)
        if lower == "always":
            return {True} if value == "yes" else {False} if value == "no" else {True, False}
        return {True, False}

    def collect(rows, scope: str | None, seen: tuple[str, ...], found: set[str]) -> None:
        if not isinstance(rows, list):
            return
        for row in rows:
            if not isinstance(row, (list, tuple)) or len(row) < 3:
                continue
            key, _, value = row[0], row[1], row[2]
            if not isinstance(key, str) or meta(row):
                continue
            lower = key.lower()
            if lower in ("pop_ethic_amount", "pop_change_ethic"):
                continue
            if lower in ("civics", "civic", "has_civic", "has_valid_civic", "has_corporate_civic"):
                if isinstance(value, str):
                    found.add(value)
                else:
                    collect(value, "civic", seen, found)
            elif lower in ("origin", "has_origin"):
                if isinstance(value, str):
                    found.add(value)
                else:
                    collect(value, "origin", seen, found)
            elif lower in ("ethics", "ethic", "has_ethic"):
                if isinstance(value, str):
                    found.add(value)
                else:
                    collect(value, "ethic", seen, found)
            elif scope and lower in ("", "value"):
                if isinstance(value, str):
                    found.add(value)
            elif key in triggers and key not in seen and not is_dlc_trigger(key):
                if isinstance(value, str) and value in ("yes", "no", "true", "false"):
                    collect(triggers[key], scope, (*seen, key), found)
                elif isinstance(value, list):
                    collect(value, scope, (*seen, key), found)
            elif isinstance(value, list):
                inner_scope = scope if lower in ("not", "nor", "and", "or", "nand") else None
                collect(value, inner_scope, seen, found)

    for entry_id, entry in visible.items():
        script = entry.get("script", [])
        conditions = []
        candidates: set[str] = set()
        for section in ("potential", "possible", "playable", "allow", "trigger", "prerequisites"):
            for row in script:
                if row[0] != section or not isinstance(row[2], list):
                    continue
                conditions.append(row[2])
                collect(row[2], None, (), candidates)
        if not conditions or not candidates:
            continue
        for target in candidates:
            if target == entry_id or target not in visible:
                continue
            for rows in conditions:
                if True not in rows_values(rows, target, None, ()):
                    conflicts[entry_id].add(target)
                    conflicts.setdefault(target, set()).add(entry_id)
                    break
    return {entry_id: sorted(values) for entry_id, values in conflicts.items()}


def wiki_exclusive_conflicts(conflicts: dict, visible: dict, types_by_id: dict) -> dict[str, set[str]]:
    """Pick-to-pick exclusions for the Encyclopedia's Can't be taken with lists."""
    picks = {
        entry_id for entry_id, entry in visible.items()
        if entry.get("kind") in WIKI_PICK_KINDS
        and (not entry.get("lock") or bool(types_by_id.get(entry_id)))
    }

    def types_can_meet(first: str, second: str) -> bool:
        first_types = types_by_id.get(first) or []
        second_types = types_by_id.get(second) or []
        return not first_types or not second_types or bool(set(first_types) & set(second_types))

    result: dict[str, set[str]] = {entry_id: set() for entry_id in picks}
    for entry_id in picks:
        for target in conflicts.get(entry_id, ()):
            if target not in picks or target == entry_id or not types_can_meet(entry_id, target):
                continue
            result[entry_id].add(target)
    return result


def _wiki_script_value(script: list, key: str):
    for row in script or []:
        if row[0] == key:
            return row[2]
    return None


def _wiki_resource_amounts(script: list, section: str) -> list[tuple[str, int | float]]:
    resources = _wiki_script_value(script, "resources")
    if not isinstance(resources, list):
        return []
    for key, _, block in resources:
        if key != section or not isinstance(block, list):
            continue
        amounts = []
        for item in block:
            if not isinstance(item, (list, tuple)) or len(item) < 3:
                continue
            key_name, _, value = item[0], item[1], item[2]
            if not isinstance(key_name, str) or key_name in (
                    "trigger", "multiplier", "mult", "category", "potential", "limit"):
                continue
            if isinstance(value, str):
                number = wiki_number(value)
                if number is not None:
                    amounts.append((key_name, number))
        if amounts:
            return amounts
    return []


def _wiki_cost(script: list) -> int | float | None:
    amounts = _wiki_resource_amounts(script, "cost")
    return sum(value for _, value in amounts) if amounts else None


def _wiki_prerequisites(script: list, valid_ids: set[str]) -> list[str]:
    value = _wiki_script_value(script, "prerequisites")
    if value is None:
        return []
    found: list[str] = []

    def walk(node) -> None:
        if isinstance(node, str):
            if node in valid_ids and node not in found:
                found.append(node)
            return
        if isinstance(node, (list, tuple)):
            if len(node) >= 3 and isinstance(node[0], str) and node[0] in ("prerequisites", "trigger"):
                walk(node[2])
                return
            if len(node) == 3:
                key, _, inner = node
                if isinstance(inner, str):
                    if inner in valid_ids and inner not in found:
                        found.append(inner)
                else:
                    walk(inner)
                if isinstance(key, str) and key in valid_ids and key not in found:
                    found.append(key)
                return
            for item in node:
                walk(item)

    walk(value)
    return found


def _wiki_summary(entry: dict) -> list[dict]:
    lines: list[str] = []

    def add(text) -> bool:
        if not isinstance(text, str):
            return False
        for raw in text.splitlines():
            line = raw.strip()
            if line.startswith("- "):
                line = line[2:].strip()
            if not line or "$" in line or "Value:" in line:
                continue
            if line not in lines:
                lines.append(line)
            if len(lines) >= 3:
                return True
        return False

    if add(entry.get("effects", "")):
        return [{"text": line} for line in lines[:3]]
    for item in entry.get("triggeredDescs", []) or []:
        if add(item.get("text", "")):
            return [{"text": line} for line in lines[:3]]
    for text in (entry.get("modifierTips") or {}).values():
        if add(text):
            return [{"text": line} for line in lines[:3]]
    if len(lines) < 3 and (sentence := wiki_sentence(entry.get("desc", ""))):
        if sentence not in lines:
            lines.append(sentence)
    return [{"text": line} for line in lines[:3]]


TRAIT_CATEGORY_NAMES = {
    "normal": "Biological",
    "robotic": "Machine",
    "cyborg": "Cybernetic",
    "psionic": "Psionic",
    "advanced_genetic": "Advanced Genetic",
    "overtuned": "Overtuned",
    "malleable": "Malleable",
    "mutation": "Mutation",
    "planet_pops_traits": "Planet Pop Traits",
    "maintenance_drone": "Maintenance Drone",
    "civilian": "Civilian",
}
RESOURCE_CATEGORY_NAMES = {
    "basic": "Basic",
    "advanced": "Advanced",
    "strategic": "Strategic",
    "rare": "Rare",
    "other": "Other",
}
CONCEPT_GROUP_NAMES = {
    "db_empire": "Empire",
    "db_conquest": "Conquest",
    "db_colony": "Colony",
    "db_development": "Development",
    "db_interface": "Interface",
    "db_exploration": "Exploration",
    "db_resource": "Resources",
}
WIKI_UNLOCK_KEYS = ("jobs", "buildings", "technologies", "policies", "edicts",
                    "traditions", "concepts", "resources")

WIKI_CONDITION_KEYS = frozenset(("NOT", "OR", "AND", "NOR", "NAND"))
WIKI_TRIGGER_WORDS = frozenset(("trigger", "potential", "limit", "mult", "multiplier", "factor",
                                "base", "category", "exists", "owner", "colony?"))


def _wiki_scalar_pairs(rows, pairs: set[tuple[str, str]] | None = None) -> set[tuple[str, str]]:
    pairs = set() if pairs is None else pairs
    if not isinstance(rows, list):
        return pairs
    for row in rows:
        if not isinstance(row, (list, tuple)) or len(row) < 3:
            continue
        key, _, value = row[0], row[1], row[2]
        if not isinstance(key, str):
            continue
        if key in WIKI_CONDITION_KEYS or key in WIKI_TRIGGER_WORDS:
            if isinstance(value, list):
                _wiki_scalar_pairs(value, pairs)
        elif isinstance(value, str):
            pairs.add((key, value))
        elif isinstance(value, list):
            _wiki_scalar_pairs(value, pairs)
    return pairs


def _wiki_glossary_jobs(scripts: Scripts, all_entries: dict) -> set[str]:
    """Glossary-only jobs a player can meet: swap targets and shared job stubs."""
    candidates = {entry_id for entry_id, entry in all_entries.items()
                  if entry.get("kind") == "job" and entry.get("glossaryOnly")}
    extra: set[str] = set()
    for entry_id, entry in all_entries.items():
        if entry.get("kind") != "variant" or not entry.get("base"):
            continue
        target = entry_id.rsplit("--", 1)[-1]
        if target in candidates and target != entry["base"]:
            extra.add(target)
    for doc in scripts.documents("pop_jobs"):
        for job in doc.assignments():
            if (job.key not in all_entries or not isinstance(job.value, Block)
                    or all_entries[job.key].get("kind") != "job"
                    or all_entries[job.key].get("glossaryOnly")):
                continue
            refs: list[str] = []
            stack = [job.value]
            while stack:
                block = stack.pop()
                for item in block.entries:
                    if item.key == "inline_script":
                        if isinstance(item.value, Scalar):
                            refs.append(item.value.value)
                        elif isinstance(item.value, Block):
                            for name in ("script", "name"):
                                scalar = item.value.first_scalar(name, "")
                                if scalar:
                                    refs.append(scalar)
                    elif isinstance(item.value, Block):
                        stack.append(item.value)
            for ref in refs:
                match = re.search(r"([A-Za-z0-9_]+)_output$", ref)
                if match and match.group(1) in candidates:
                    extra.add(match.group(1))
    return extra


def wiki_swap_summary(entry_id: str, all_entries: dict, terms: dict) -> list[dict]:
    """Replaces and conditional output lines for a job listed through its swap variant."""
    variants = []
    for variant_id, variant_entry in all_entries.items():
        if (variant_entry.get("kind") == "variant"
                and variant_id.rsplit("--", 1)[-1] == entry_id
                and variant_entry.get("base") in all_entries):
            variants.append(variant_entry)
    if not variants:
        return []
    bases: dict[str, str] = {}
    representative_variants = []
    for variant in variants:
        base = variant["base"]
        name = all_entries[base].get("name") or _humanize_wiki(base)
        if name in bases:
            continue
        bases[name] = base
        representative_variants.append(variant)
    tokens = [f"⟦{base}|{name}⟧" for name, base in bases.items()]
    lines = [f"Replaces {' or '.join(tokens)}"]
    produced: dict[str, int | float] = {}
    kept: dict[str, int | float] = {}

    def add_amounts(target, rows, trigger_scalars):
        if not isinstance(rows, list) or not trigger_scalars:
            return
        for block in rows:
            if not isinstance(block, (list, tuple)) or len(block) < 3:
                continue
            section, _, entries = block
            if section not in ("produces", "upkeep") or not isinstance(entries, list):
                continue
            trigger_rows = [row[2] for row in entries
                            if isinstance(row, (list, tuple)) and len(row) >= 3 and row[0] == "trigger"]
            if not trigger_rows:
                continue
            candidate = _wiki_scalar_pairs(trigger_rows[0])
            if candidate != trigger_scalars:
                continue
            for item in entries:
                if not isinstance(item, (list, tuple)) or len(item) < 3:
                    continue
                key, _, value = item[0], item[1], item[2]
                if not isinstance(key, str) or key in WIKI_TRIGGER_WORDS or key in WIKI_CONDITION_KEYS:
                    continue
                number = wiki_number(value) if isinstance(value, str) else None
                if number is None:
                    continue
                bucket = target if section == "produces" else kept
                bucket[key] = bucket.get(key, 0) + number

    for variant in representative_variants:
        base = all_entries[variant["base"]]
        trigger = _wiki_script_value(variant.get("script", []), "trigger")
        if not isinstance(trigger, list):
            continue
        trigger_scalars = _wiki_scalar_pairs(trigger)
        resources = _wiki_script_value(base.get("script", []), "resources")
        add_amounts(produced, resources, trigger_scalars)

    def amount_text(key: str, number: int | float) -> str:
        label = terms.get(f"resource:{key}", {}).get("name") or _humanize_wiki(key)
        target = f"resource:{key}" if f"resource:{key}" in terms else None
        text = f"{number:+g}" if number > 0 else f"{number:g}"
        if target:
            return f"{text} ⟦{target}|{label}⟧"
        return f"{text} {label}"

    if produced:
        lines.append("Produces " + ", ".join(amount_text(key, produced[key]) for key in produced))
    if kept:
        lines.append("Costs " + ", ".join(amount_text(key, kept[key]) for key in kept))
    return [{"text": line} for line in lines[:3]]
WIKI_UNLOCK_KIND = {
    "job": "jobs", "variant": "jobs",
    "building": "buildings",
    "technology": "technologies",
    "policy": "policies",
    "edict": "edicts",
    "tradition": "traditions", "tradition_variant": "traditions",
    "concept": "concepts", "resource": "resources",
}


# Kinds the Encyclopedia leaves out when no player can ever meet their conditions.
WIKI_PLAYER_ONLY_KINDS = frozenset(("building", "decision", "technology", "edict", "government"))


def player_can_meet(rows: list, triggers: dict, unset: frozenset = frozenset(),
                    seen: frozenset = frozenset(), tenets: frozenset | None = None) -> bool | None:
    """Whether a player who owns every DLC can meet a condition block: True, False or None (it depends)."""
    states = []
    for key, _, value in rows:
        name = key.lower().rstrip("?")
        if not name or name in ("text", "fail_text", "limit"):
            continue
        if isinstance(value, list):
            if name in ("or", "nor", "not"):
                each = [player_can_meet([row], triggers, unset, seen, tenets)
                        for row in value if row[0] not in ("text", "fail_text")]
                state = True if True in each else None if None in each else False
                states.append(state if name == "or" or state is None else not state)
                continue
            if name in ("if", "else_if", "else"):
                states.append(None)
                continue
            state = player_can_meet(value, triggers, unset, seen, tenets)
            if name == "nand":
                state = None if state is None else not state
            elif name not in ("and", "owner", "hidden_trigger", "custom_tooltip") and state is not False:
                # Another scope may not exist at all.
                state = None
            states.append(state)
        elif name in ("has_dlc", "host_has_dlc"):
            states.append(True)
        elif name == "has_active_tenet":
            states.append(None if tenets is None or value in tenets else False)
        elif value in unset and re.fullmatch(r"has_\w*flag", name):
            states.append(False)
        elif value in ("yes", "no") and (name in ("is_ai", "always") or key in triggers and key not in seen):
            state = (False if name == "is_ai" else True if name == "always"
                     else player_can_meet(triggers[key], triggers, unset, seen | {key}, tenets))
            states.append(state if state is None or value == "yes" else not state)
        else:
            states.append(None)
    return False if False in states else None if None in states else True


def never_for_players(entry: dict, triggers: dict, unset: frozenset = frozenset(),
                      tenets: frozenset | None = None) -> bool:
    return entry.get("kind") in WIKI_PLAYER_ONLY_KINDS and any(
        key in ("potential", "possible", "playable", "allow") and isinstance(value, list)
        and player_can_meet(value, triggers, unset, tenets=tenets) is False
        for key, _, value in entry.get("script", []))


FLAG_CHECK = re.compile(r"has_\w*flag\s*=\s*[\w$@.|]+")
# A flag name built from a script parameter, such as $BUILDING$_can_build.
COMPOSED_FLAG = re.compile(r"set_\w*flag\s*=\s*(?:\{[^{}]*?\bflag\s*=\s*)?(\w*\$\w+\$[\w$]*)")


def unset_flags(scripts: Scripts, blocks: list) -> list[str]:
    """Flags that conditions check and no file of the playset ever sets."""
    checked = set()

    def collect(rows):
        for key, _, value in rows:
            if isinstance(value, list):
                collect(value)
            elif re.fullmatch(r"has_\w*flag", key) and re.fullmatch(r"\w+", value):
                checked.add(value)

    for rows in blocks:
        collect(rows)
    words, composed = set(), []
    for folder in ("common", "events"):
        for file in scripts.files.files(folder, recursive=True):
            text = re.sub(r"#[^\n]*", "", file.path.read_text(encoding="utf-8-sig", errors="replace"))
            for name in COMPOSED_FLAG.findall(text):
                parts = re.split(r"\$\w+\$", name)
                # A name that is nearly all parameters, such as $TYPE$_$CLASS$, would match anything.
                if len("".join(parts).replace("_", "")) >= 4:
                    composed.append(r"\w+".join(map(re.escape, parts)))
            words.update(re.findall(r"\w+", FLAG_CHECK.sub("", text)))
    built = re.compile("|".join(sorted(set(composed))) or r"(?!)")
    return sorted(name for name in checked - words if not built.fullmatch(name))


def build_wiki(entries: Entries, glossary: dict, scripts: Scripts, groups: dict,
               links: list[dict], tradition_trees: list[dict], unset: frozenset = frozenset(),
               limits: dict | None = None) -> dict:
    terms = glossary["terms"]
    all_entries = entries.entries
    all_entry_ids = set(all_entries)
    tenets = frozenset(scripts.definitions("ideologies/tenets", "tenet"))
    extra_jobs = _wiki_glossary_jobs(scripts, all_entries)
    visible = {
        entry_id: entry for entry_id, entry in all_entries.items()
        if entry.get("kind") in WIKI_BASE_KINDS
        and (not entry.get("glossaryOnly") or entry_id in extra_jobs)
        and not never_for_players(entry, entries.triggers, unset, tenets)
    }
    trait_defs = entries._traits()

    def trait_key(term_id: str) -> str | None:
        key = term_id.removeprefix("concept:")
        return key if key in trait_defs else None

    def is_species_trait(term_id: str) -> bool:
        key = trait_key(term_id)
        if not key:
            return False
        block = trait_defs[key].block
        keys = {entry.key for entry in block.entries}
        if keys & {"leader_class", "leader_potential_add", "leader_trait_type",
                   "councilor_modifier", "triggered_councilor_modifier"}:
            return False
        if keys & {"species_possible_add", "species_possible_remove",
                   "species_possible_merge_add", "species_possible_merge_remove",
                   "allowed_archetypes", "species_class", "allowed_planet_classes"}:
            return True
        tags = block.first_block("tags")
        return bool(tags and "species" in tags.bare_values())

    trait_terms = [term_id for term_id, term in terms.items()
                   if (term.get("icon") or "").startswith("icons/traits/")
                   and is_species_trait(term_id)]
    resource_terms = [term_id for term_id, term in terms.items()
                      if term.get("kind") == "resource"]
    species_trait_set = set(trait_terms)
    concept_terms = [term_id for term_id, term in terms.items()
                     if term.get("kind") == "concept" and term_id not in species_trait_set]
    term_ids = [*trait_terms, *resource_terms, *concept_terms]
    reference_ids = set(term_ids)
    visible_ids = set(visible)
    all_ids = visible_ids | reference_ids

    is_dlc_trigger = wiki_dlc_checker(entries.triggers)
    ethic_costs: dict[str, int | float] = {}
    for entry_id, entry in all_entries.items():
        if entry.get("kind") != "ethic":
            continue
        cost = wiki_number(_wiki_script_value(entry.get("script", []), "cost"))
        if cost is not None:
            ethic_costs[entry_id] = cost
    types_by_id: dict[str, list[str]] = {}
    for _ in range(8):
        updated_types: dict[str, list[str]] = {}
        for entry_id, entry in visible.items():
            updated_types[entry_id] = wiki_entry_types(
                entry.get("kind", ""), entry.get("script", []), entry_id, entry.get("desc", ""),
                groups, entries.triggers, is_dlc_trigger, groups, types_by_id, limits, ethic_costs)
        for term_id in term_ids:
            updated_types[term_id] = ["standard"]
        if updated_types == types_by_id:
            break
        types_by_id = updated_types

    conflicts = wiki_collect_conflicts(visible, entries.triggers, is_dlc_trigger)
    low = wiki_exclusive_conflicts(conflicts, visible, types_by_id)

    def trait_points(definition) -> int | float | None:
        cost = definition.block.first("cost")
        if not cost:
            return None
        if isinstance(cost.value, Scalar):
            return wiki_number(cost.value.value)
        if isinstance(cost.value, Block):
            base = cost.value.first_scalar("base", "")
            if base:
                return wiki_number(base)
            for item in cost.value.entries:
                if isinstance(item.value, Scalar) and wiki_number(item.value.value) is not None:
                    return wiki_number(item.value.value)
        return None

    trait_term_by_key = {term_id.removeprefix("concept:"): term_id for term_id in trait_terms}
    for term_id in trait_terms:
        key = trait_key(term_id)
        if not key:
            continue
        block = trait_defs[key].block.first_block("opposites")
        if not block:
            continue
        for opposite in block.bare_values():
            target = trait_term_by_key.get(opposite)
            if target:
                low.setdefault(term_id, set()).add(target)
                low.setdefault(target, set()).add(term_id)

    resource_defs = scripts.definitions("strategic_resources", "resource")
    concept_defs = scripts.definitions("game_concepts", "concept")

    def term_source(term_id: str) -> str:
        if term_id.startswith("resource:"):
            definition = resource_defs.get(term_id.partition(":")[2])
            if definition:
                return wiki_mod(definition.source.path)
        key = trait_key(term_id)
        if key:
            return wiki_mod(trait_defs[key].source.path)
        slug = term_id.removeprefix("concept:")
        for candidate in (f"concept_{slug}", slug):
            definition = concept_defs.get(candidate)
            if definition:
                return wiki_mod(definition.source.path)
        return "Base game"

    def source_for(entry_id: str) -> str:
        if entry_id in visible:
            return wiki_mod(visible[entry_id].get("source", ""))
        return term_source(entry_id)

    def resource_category(term_id: str) -> str:
        key = term_id.partition(":")[2]
        if key == "unity":
            return "Unity"
        if key == "influence":
            return "Influence"
        if key in ("physics_research", "society_research", "engineering_research"):
            return "Research"
        definition = resource_defs.get(key)
        category = definition.block.first_scalar("category", "") if definition else ""
        return RESOURCE_CATEGORY_NAMES.get(category, _humanize_wiki(category) or "Other")

    def concept_group(term_id: str) -> str:
        slug = term_id.removeprefix("concept:")
        for candidate in (f"concept_{slug}", slug):
            definition = concept_defs.get(candidate)
            if not definition:
                continue
            databank = definition.block.first_block("databank")
            category = databank.first_scalar("category", "") if databank else ""
            if category in CONCEPT_GROUP_NAMES:
                return CONCEPT_GROUP_NAMES[category]
        icon = terms[term_id].get("icon") or ""
        parts = icon.split("/")
        if len(parts) >= 3 and parts[0] == "icons":
            folder = parts[1]
            return {
                "concepts": "Concepts", "jobs": "Jobs", "buildings": "Buildings",
                "governments": "Governments", "pop_categories": "Pop Categories",
                "resources": "Resources", "menu_ui": "Interface", "diplomacy": "Diplomacy",
                "traditions": "Traditions", "origins": "Origins", "ethics": "Ethics",
                "technologies": "Technologies", "decisions": "Decisions", "system": "Systems",
                "planetview": "Concepts",
            }.get(folder, _humanize_wiki(folder))
        return "Concepts"

    unlock_lists: dict[str, dict[str, list[str]]] = {
        entry_id: {key: [] for key in WIKI_UNLOCK_KEYS} for entry_id in all_ids
    }

    def add_unlock(entry_id: str, key: str, target: str) -> None:
        if entry_id not in unlock_lists or not target:
            return
        if target not in terms and (target not in all_entries
                                    or all_entries[target].get("kind") == "variant"):
            return
        values = unlock_lists[entry_id][key]
        if target not in values:
            values.append(target)

    for row in links:
        civic = row.get("civic")
        if not civic or civic not in unlock_lists:
            continue
        for target in (row.get("job"), row.get("variant")):
            if target:
                add_unlock(civic, "jobs", target)

    names_by_kind: dict[str, dict[str, list[str]]] = {}
    for entry_id, entry in visible.items():
        names_by_kind.setdefault(entry.get("kind", ""), {}).setdefault(
            entry.get("name", ""), []).append(entry_id)

    heading_kinds = (
        ("building", "building"), ("technology", "technology"), ("tech", "technology"),
        ("policy", "policy"), ("edict", "edict"), ("decision", "decision"),
        ("tradition", "tradition"),
    )
    for entry_id, entry in visible.items():
        if entry.get("kind") != "technology":
            continue
        for row in entry.get("unlocks", []) or []:
            if not isinstance(row, dict):
                continue
            target = row.get("id")
            if target and (target in all_entries or target in terms or target in visible):
                target_kind = all_entries[target].get("kind") if target in all_entries else "technology"
                key = WIKI_UNLOCK_KIND.get(target_kind)
                if key:
                    add_unlock(entry_id, key, target)
                continue
            heading = (row.get("heading") or "").lower()
            name = row.get("name") or ""
            for word, kind in heading_kinds:
                if word in heading:
                    matches = names_by_kind.get(kind, {}).get(name, [])
                    if len(matches) == 1:
                        add_unlock(entry_id, WIKI_UNLOCK_KIND.get(kind, ""), matches[0])
                    break

    token_re = re.compile(r"⟦([^|⟦⟧]+)\|")
    for entry_id, entry in visible.items():
        for field in ("desc", "effects"):
            value = entry.get(field)
            if not isinstance(value, str):
                continue
            for match in token_re.finditer(value):
                target = match.group(1)
                if target in terms:
                    kind = terms[target].get("kind")
                    if kind == "concept":
                        add_unlock(entry_id, "concepts", target)
                    elif kind == "resource":
                        add_unlock(entry_id, "resources", target)

    tree_by_entry: dict[str, dict] = {}
    tradition_children: dict[str, list[str]] = {}
    for tree in tradition_trees:
        tree_id = tree.get("id", "")
        for member in tree.get("members", []) or []:
            member_id = member.get("id")
            if not member_id:
                continue
            tree_by_entry[member_id] = {
                "tree": tree_id, "tier": (member.get("row") or 0) + 1,
                "tierLabel": f"Tier {(member.get('row') or 0) + 1}",
            }
            requires = member.get("requires", []) or []
            for parent in requires:
                tradition_children.setdefault(parent, []).append(member_id)
                if len(requires) == 1:
                    add_unlock(parent, "traditions", member_id)
            if not member.get("requires") and tree.get("adopt"):
                add_unlock(tree["adopt"], "traditions", member_id)
        for field, label in (("adopt", "Adoption"), ("finish", "Finisher")):
            entry_id = tree.get(field)
            if entry_id:
                tree_by_entry[entry_id] = {"tree": tree_id, "tier": 0, "tierLabel": label}

    variants_by_entry: dict[str, list[str]] = {}
    for entry_id, entry in all_entries.items():
        base = entry.get("base")
        if base:
            variants_by_entry.setdefault(base, []).append(entry_id)

    ethic_items: dict[str, dict] = {}
    for entry_id, entry in visible.items():
        if entry.get("kind") != "ethic":
            continue
        script = entry.get("script", [])
        category = _wiki_script_value(script, "category")
        if not isinstance(category, str):
            category = ""
        axis = entries.text(f"{category.upper()}_LABEL") if category else ""
        if not axis:
            axis = {"hive": "Gestalt Consciousness"}.get(category, _humanize_wiki(category))
        cost = wiki_number(_wiki_script_value(script, "cost"))
        optic = _wiki_script_value(script, "category_opposite") == "yes"
        ethic_items[entry_id] = {"category": category, "axis": axis, "cost": cost, "opposite_pole": optic}

    ethic_opposites: dict[str, str] = {}
    by_category: dict[str, list[str]] = {}
    for entry_id, info in ethic_items.items():
        by_category.setdefault(info["category"], []).append(entry_id)
    for ids in by_category.values():
        if len(ids) < 2:
            continue
        poles = [
            [entry_id for entry_id in ids if ethic_items[entry_id]["opposite_pole"]],
            [entry_id for entry_id in ids if not ethic_items[entry_id]["opposite_pole"]],
        ]
        for entry_id in ids:
            other = poles[0] if not ethic_items[entry_id]["opposite_pole"] else poles[1]
            if not other:
                continue
            cost = ethic_items[entry_id]["cost"]
            best = min(other, key=lambda candidate: (
                abs((ethic_items[candidate]["cost"] or 0) - (cost or 0)),
                candidate,
            ))
            ethic_opposites[entry_id] = best

    wiki_entries: dict[str, dict] = {}
    category_entries: dict[str, list[str]] = {kind: [] for kind, *_ in WIKI_CATEGORIES}

    for entry_id, entry in visible.items():
        kind = entry.get("kind", "")
        types = types_by_id.get(entry_id, ["standard"])
        source_mod = source_for(entry_id)
        wiki = {
            "kind": kind,
            "category": kind,
            "types": types,
            "tags": [*(types or ["none"]), wiki_source_slug(source_mod)],
            "source": {"mod": source_mod},
            "summary": _wiki_summary(entry),
            "exclusive": sorted(low.get(entry_id, ())),
            "variants": list(dict.fromkeys([*entry.get("variants", []), *variants_by_entry.get(entry_id, [])])),
            "unlocks": unlock_lists[entry_id],
        }
        script = entry.get("script", [])
        if kind == "ethic":
            info = ethic_items.get(entry_id, {})
            if info.get("axis"):
                wiki["axis"] = info["axis"]
            if info.get("cost") is not None:
                wiki["cost"] = info["cost"]
            if entry_id in ethic_opposites:
                wiki["opposite"] = ethic_opposites[entry_id]
        elif kind == "government":
            definition = (groups.get("government") or {}).get(entry_id)
            authority = government_authority(entry_id, definition.block) if definition else ""
            if authority:
                wiki["authority"] = authority
            civics = []
            for section in ("potential", "possible", "playable", "allow"):
                for row in script:
                    if row[0] != section or not isinstance(row[2], list):
                        continue
                    stack = [(row[2], False)]
                    while stack:
                        rows, neg = stack.pop()
                        for item in rows:
                            if not isinstance(item, (list, tuple)) or len(item) < 3:
                                continue
                            key, _, value = item[0], item[1], item[2]
                            if not isinstance(key, str):
                                continue
                            if key == "NOT" or key == "NOR":
                                if isinstance(value, list):
                                    stack.append((value, not neg))
                            elif key in ("OR", "AND"):
                                if isinstance(value, list):
                                    stack.append((value, neg))
                            elif key in ("civics", "has_civic", "has_valid_civic"):
                                if isinstance(value, str) and not neg and value not in civics:
                                    civics.append(value)
                                elif isinstance(value, list):
                                    stack.append((value, neg))
                            elif isinstance(value, list):
                                stack.append((value, neg))
            if civics:
                wiki["civics"] = civics
        elif kind == "tradition":
            info = tree_by_entry.get(entry_id)
            if info:
                wiki.update(info)
            prerequisites = _wiki_prerequisites(script, all_entry_ids)
            if prerequisites:
                wiki["prerequisites"] = prerequisites
        elif kind == "job":
            category = _wiki_script_value(script, "category")
            if isinstance(category, str):
                wiki["stratum"] = _humanize_wiki(category)
        elif kind == "building":
            category = _wiki_script_value(script, "category")
            if isinstance(category, str):
                wiki["category"] = _humanize_wiki(category)
            cost = _wiki_cost(script)
            if cost is not None:
                wiki["cost"] = cost
            time = wiki_number(_wiki_script_value(script, "base_buildtime"))
            if time is not None:
                wiki["time"] = time
            prerequisites = _wiki_prerequisites(script, all_entry_ids)
            if prerequisites:
                wiki["prerequisites"] = prerequisites
        elif kind == "technology":
            area = _wiki_script_value(script, "area")
            if isinstance(area, str):
                wiki["area"] = _humanize_wiki(area)
            tier = wiki_number(_wiki_script_value(script, "tier"))
            if tier is not None:
                wiki["tier"] = tier
            cost = wiki_number(_wiki_script_value(script, "cost"))
            if cost is not None:
                wiki["cost"] = cost
            weight = _wiki_script_value(script, "weight")
            if isinstance(weight, str):
                weight = wiki_number(weight)
            elif isinstance(weight, list):
                base = next((value for key, _, value in weight if key in ("base", "weight")), None)
                weight = wiki_number(base) if isinstance(base, str) else None
            else:
                weight = None
            if weight is not None:
                wiki["weight"] = weight
            prerequisites = _wiki_prerequisites(script, all_entry_ids)
            if prerequisites:
                wiki["prerequisites"] = prerequisites
        elif kind == "policy":
            group = _wiki_script_value(script, "category")
            if isinstance(group, str):
                wiki["group"] = _humanize_wiki(group)
            options = []
            for row in script:
                if row[0] != "option" or not isinstance(row[2], list):
                    continue
                name = _wiki_script_value(row[2], "name")
                if isinstance(name, str):
                    label = entries.text(name, f"{name}_name") or _humanize_wiki(name)
                    if label and label not in options:
                        options.append(label)
            if options:
                wiki["options"] = options
            prerequisites = _wiki_prerequisites(script, all_entry_ids)
            if prerequisites:
                wiki["prerequisites"] = prerequisites
        elif kind == "decision":
            category = _wiki_script_value(script, "category")
            if isinstance(category, str):
                wiki["category"] = _humanize_wiki(category)
            else:
                resources = _wiki_script_value(script, "resources")
                res_category = ""
                if isinstance(resources, list):
                    res_category = next((value for key, _, value in resources
                                         if key == "category" and isinstance(value, str)), "")
                wiki["category"] = _humanize_wiki(res_category) or "Decisions"
            cost = _wiki_cost(script)
            if cost is not None:
                wiki["cost"] = cost
            time = wiki_number(_wiki_script_value(script, "enactment_time"))
            if time is not None:
                wiki["time"] = time
            prerequisites = _wiki_prerequisites(script, all_entry_ids)
            if prerequisites:
                wiki["prerequisites"] = prerequisites
        elif kind == "edict":
            group = _wiki_script_value(script, "category")
            if not isinstance(group, str):
                ambition = _wiki_script_value(script, "is_ambition") == "yes"
                group = "Ambitions" if ambition else "Edicts"
            wiki["group"] = _humanize_wiki(group)
            cost = _wiki_cost(script)
            if cost is not None:
                wiki["cost"] = cost
            time = wiki_number(_wiki_script_value(script, "length"))
            if time is not None:
                wiki["time"] = time
            prerequisites = _wiki_prerequisites(script, all_entry_ids)
            if prerequisites:
                wiki["prerequisites"] = prerequisites
        if entry_id in extra_jobs:
            swap_summary = wiki_swap_summary(entry_id, all_entries, terms)
            if swap_summary:
                wiki["summary"] = swap_summary
        wiki_entries[entry_id] = wiki
        category_entries[kind].append(entry_id)

    for term_id in trait_terms:
        term = terms[term_id]
        types = ["standard"]
        source_mod = source_for(term_id)
        wiki = {
            "kind": "trait",
            "category": "trait",
            "types": types,
            "tags": [*types, wiki_source_slug(source_mod)],
            "source": {"mod": source_mod},
            "summary": [{"text": wiki_sentence(term.get("desc", ""))}] if wiki_sentence(term.get("desc", "")) else [],
            "exclusive": sorted(low.get(term_id, ())),
            "variants": [],
            "unlocks": unlock_lists[term_id],
        }
        definition = trait_defs.get(trait_key(term_id) or "")
        if definition:
            category = definition.block.first_scalar("category", "")
            if category:
                wiki["category"] = TRAIT_CATEGORY_NAMES.get(category, _humanize_wiki(category))
            points = trait_points(definition)
            if points is not None:
                wiki["points"] = points
        if term_id in low:
            wiki["excludes"] = sorted(low[term_id])
        wiki_entries[term_id] = wiki
        category_entries["trait"].append(term_id)

    for term_id in resource_terms:
        term = terms[term_id]
        types = ["standard"]
        source_mod = source_for(term_id)
        category = resource_category(term_id)
        sentence = wiki_sentence(term.get("desc", ""))
        wiki = {
            "kind": "resource",
            "category": category,
            "types": types,
            "tags": [*types, wiki_source_slug(source_mod)],
            "source": {"mod": source_mod},
            "summary": [{"text": sentence}] if sentence else [],
            "exclusive": [],
            "variants": [],
            "unlocks": unlock_lists[term_id],
        }
        wiki_entries[term_id] = wiki
        category_entries["resource"].append(term_id)

    for term_id in concept_terms:
        term = terms[term_id]
        types = ["standard"]
        source_mod = source_for(term_id)
        sentence = wiki_sentence(term.get("desc", ""))
        wiki = {
            "kind": "concept",
            "category": "concept",
            "group": concept_group(term_id),
            "types": types,
            "tags": [*types, wiki_source_slug(source_mod)],
            "source": {"mod": source_mod},
            "summary": [{"text": sentence}] if sentence else [],
            "exclusive": [],
            "variants": [],
            "unlocks": unlock_lists[term_id],
        }
        wiki_entries[term_id] = wiki
        category_entries["concept"].append(term_id)

    categories = []
    for order, (kind, name, group, icon) in enumerate(WIKI_CATEGORIES):
        categories.append({
            "id": kind, "kind": kind, "name": name, "group": group, "order": order,
            "icon": icon, "count": len(category_entries[kind]),
        })
    return {
        "categories": categories,
        "kinds": WIKI_KINDS,
        "entries": wiki_entries,
    }


def generate(wiki: WikiGenerator) -> tuple[dict, dict]:
    scripts = Scripts(wiki.game_root, wiki.mods)
    limits = scripts.limits()
    groups = {kind: scripts.definitions(folder, kind) for kind, folder in FOLDERS.items()}
    triggers = scripts.definitions("scripted_triggers", "trigger")
    trigger_rows = {k: triples(d.block) for k, d in triggers.items()}
    scripted_modifiers = scripts.definitions("scripted_modifiers", "modifier")
    render.percentage_flags.update({k: d.block.first_scalar("percentage") == "yes"
                                    for k, d in scripted_modifiers.items()
                                    if d.block.first_scalar("percentage") in ("yes", "no")})
    extraction = ExtractionResult(
        jobs=groups["job"], civics={k: v for k, v in groups["civic"].items() if v.kind == "civic"},
        scripted_triggers=triggers, variants={v.uid: v for v in variants(groups["job"])},
    )
    catalog = PlannerCatalog(scripts)
    catalog.add_game_files(scripts.files, wiki.language)
    icons = Icons(scripts.files, scripts.warnings)
    entries = Entries(catalog, icons, scripts, trigger_rows)
    for group in groups.values():
        for item in group.values():
            entries.add(item)
    for variant in extraction.variants.values():
        entries.add(variant)
    for authority in groups["authority"].values():
        for swap in authority.block.all("advanced_authority_swap"):
            if isinstance(swap.value, Block):
                entries.add_authority_variant(authority.id, swap.value, source(swap))
        # The game names some variants alike, such as four Dictatorial Alignments that differ by ruler class.
        swaps = [entries.entries[v] for v in entries.entries[authority.id].get("variants", [])]
        names = Counter(v["name"] for v in swaps)
        for variant in swaps:
            if names[variant["name"]] > 1:
                variant["name"] += f" ({humanize_identifier(variant['id'].rsplit('_', 1)[1])})"

    for tradition in groups["tradition"].values():
        for index, swap in enumerate(tradition.block.all("tradition_swap"), 1):
            if isinstance(swap.value, Block):
                entries.add_tradition_swap(tradition.id, swap.value, source(swap), index)
    tradition_trees = tradition_categories(scripts, entries, icons)
    entries.add_councilors(scripts.definitions("governments/councilors", "councilor"))
    technology_unlocks(scripts, entries, groups["technology"])

    support = (branch for kind in ("building", "technology", "tradition", "policy", "decision", "edict")
               for item in groups[kind].values() for branch in support_branches(item))
    relations, warnings = infer_relationships(extraction, catalog, support, wiki.manual_path)
    linker = EntityLinker(catalog, extraction.civics, extraction.jobs, extraction.variants.values())
    links = []
    for relation in relations:
        if relation.civic_id not in extraction.civics or relation.target_id not in entries.entries:
            warnings.append(f"Unknown relationship: {relation.civic_id} → {relation.target_id}")
            continue
        link = relationship(relation, extraction, linker, entries)
        if relation.via_kind == "policy":
            link["via"] = f"policy_{relation.via_id}"
        links.append(link)

    starts = [s for s in start_buildings(scripts) if s["building"] in entries.entries]
    categories = {k: triples(d.block) for k, d in scripts.definitions("economic_categories", "category").items()}
    static_modifiers = scripts.definitions("static_modifiers", "modifier")
    modifiers = {k: triples(d.block, entries.stat_keys) for k, d in static_modifiers.items()
                 if k.endswith(("_add", "_mult"))}
    trait_rows = trait_data(entries, icons, scripts, {**groups["civic"], **groups["authority"]}, triples)
    render.percentage_flags.update(modifier_percentages(
        scripts, catalog, entries.stat_keys, static_modifiers, scripted_modifiers))
    modifier_names = entries.modifier_names()
    glossary = entries.glossary()
    render.percentage_flags.update(modifier_percentages(
        scripts, catalog, entries.stat_keys, static_modifiers, scripted_modifiers))
    entries.resolve_links(glossary["terms"])
    classes = species_classes(scripts, entries)
    icons.portraits(c["portrait"] for c in classes if "portrait" in c)
    homeworlds = {planet: entries.text(planet) or humanize_identifier(planet) for planet in icons.homeworlds(classes)}
    name_art = name_icons(entries, scripts, catalog, icons)
    # The game has no icon for a climate, so a planet of that climate stands for it.
    for climate, planet in (("Wet", "pc_continental"), ("Dry", "pc_desert"), ("Cold", "pc_arctic")):
        if planet in homeworlds:
            name_art.setdefault(climate, f"icons/planets/{planet}.webp")
    topic_icons = {topic: icons.convert(f"gfx/interface/icons/{art}.dds") for topic, art in TOPIC_ICONS.items()}
    council_art = {"icon": icons.convert("gfx/interface/icons/icon_council.dds"),
                   "classes": leader_class_icons(entries, scripts, icons)}
    icons.finish()
    warnings.extend(scripts.warnings)
    warnings.extend(catalog.warnings)
    if scripts.missing_hooks:
        warnings.append(f"{len(scripts.missing_hooks)} optional compatibility scripts under inline_scripts/overwrites are absent.")
    if icons.missing:
        warnings.append("Missing icons: " + ", ".join(sorted(set(icons.missing))))
    if icons.unresolved_pictures:
        warnings.append("Origins with no picture sprite, shown with the fallback picture: "
                        + ", ".join(sorted(icons.unresolved_pictures)))
    if entries.missing:
        warnings.append("Missing names: " + ", ".join(sorted(entries.missing)))
    warnings.extend(entries.missing_tooltip_warnings())
    planner_names = planner_name_maps(entries, trigger_rows, groups["policy"], modifier_names, catalog)
    planner_names["planetClasses"] = {key: entries.text(key) or humanize_identifier(key)
                                      for key in scripts.definitions("planet_classes", "planet_class")}
    labels = {
        "planetModifier": entries.text("PLANET_MODIFIER_HEADER"),
        "approxJobsProduction": entries.text("APPROX_JOBS_PRODUCTION"),
        "approxJobsUpkeep": entries.text("APPROX_JOBS_UPKEEP"),
        "produces": entries.text("PRODUCES_RESOURCES").rstrip(":").strip(),
        "upkeep": entries.text("UPKEEP").rstrip(":").strip(),
        "cost": entries.text("COST_COLON").rstrip(":").strip(),
        "baseTime": entries._effect_text("BASE_TIME_VALUE", "Base Time: $VALUE|Y$", {"VALUE": ""}).rstrip(":").strip(),
        "stationModifier": entries.text("STATION_MODIFIER_HEADER"),
        "systemModifier": entries.text("SYSTEM_MODIFIER_TITLE"),
        "stationLimit": entries._effect_text("STARBASE_COMPONENT_MAX_CAPACITY", "Station Limit: $VALUE$", {"VALUE": ""}).strip(),
        "effects": entries.text("EFFECTS_CLEAN"),
        "edictHint": entries.text("EDICT_DESC"),
    }
    planner_names["unsetFlags"] = unset_flags(
        scripts, [entry["script"] for entry in entries.entries.values()] + list(trigger_rows.values()))
    wiki_export = build_wiki(entries, glossary, scripts, groups, links, tradition_trees,
                             frozenset(planner_names["unsetFlags"]), limits)
    return {
        "version": _game_version(wiki.game_root),
        "playset": [{"name": mod.name, "id": mod.remote_id} for mod in wiki.mods],
        "limits": limits, "entries": entries.entries, "wiki": wiki_export,
        "triggers": trigger_rows, "relations": links, "startBuildings": starts,
        "ascensionGates": ascension_gates(scripts), "jobSwaps": job_swaps(scripts),
        "traditionCategories": tradition_trees,
        "speciesClasses": classes,
        "homeworlds": homeworlds,
        **trait_rows,
        "categories": categories, "modifierGroups": modifiers, "modifierNames": modifier_names,
        "scaleLabels": scale_labels(entries.entries, catalog, scripts),
        "names": planner_names, "labels": labels, "nameIcons": name_art, "topicIcons": topic_icons, "councilArt": council_art,
        "percentStats": sorted(key for key in entries.stat_keys | render.percentage_flags.keys() if is_percentage(key)),
        "warnings": sorted(set(warnings)),
    }, glossary


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--game-root", type=Path, help="Stellaris installation directory")
    add_playset_arguments(parser)
    args = parser.parse_args()
    try:
        mods = playset_from_args(args)
    except PlaysetError as exc:
        parser.error(str(exc))
    wiki = WikiGenerator(PLANNER.parent, mods=mods, game_root=args.game_root)
    if not wiki.game_root or not (wiki.game_root / "common/pop_jobs").is_dir():
        parser.error("Set STELLARIS_GAME_ROOT or pass --game-root with your Stellaris installation directory.")
    data, glossary = generate(wiki)
    scripts = split_scripts(data["entries"])
    for variable, payload in (("GLOSSARY", glossary), ("DATA", data), ("SCRIPTS", scripts)):
        destination = PLANNER / f"{variable.lower()}.js"
        temporary = destination.with_suffix(".js.tmp")
        with temporary.open("w", encoding="utf-8", newline="\n") as output:
            output.write(f"globalThis.{variable}=")
            json.dump(payload, output, ensure_ascii=False, separators=(",", ":"))
            output.write(";\n")
        temporary.replace(destination)
    print(f"Stellaris {data['version']} with {len(mods)} mods: {len(data['entries'])} entries, "
          f"{len(data['relations'])} relationships, {len(glossary['terms'])} glossary terms.")
    for warning in data["warnings"]:
        print(warning, file=sys.stderr)


if __name__ == "__main__":
    main()
