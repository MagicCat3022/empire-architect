"""The species traits of the planner data.

designs.py reads the rules of a trait, the trait budgets and the traits a pick forces, both for
this export and for writing a design. This module adds what the planner shows: names, icons,
texts and modifiers.
"""

from __future__ import annotations

import designs
from eac_wiki.clausewitz import Block, Scalar, as_number

ARCHETYPES = {"BIOLOGICAL", "LITHOID", "MACHINE"}
# The fields of a trait that act on its pops. The others act on leaders or weigh AI choices.
MODIFIER_FIELDS = (
    "modifier", "triggered_pop_group_modifier", "triggered_planet_pop_group_modifier_for_species",
    "triggered_species_modifier", "triggered_planet_growth_habitability_modifier", "country_modifier",
)


def _icon(icons, key: str, block: Block) -> str:
    explicit = (block.first_scalar("icon") or "").replace("\\", "/").lstrip("/")
    explicit = icons.sprite_texture(explicit) or explicit
    for relative in (explicit, f"gfx/interface/icons/traits/{key}.dds"):
        if icon := icons.convert(relative):
            return icon
    return ""


def _modifiers(block: Block, entries, triples) -> list:
    """The trait's modifier blocks as script rows, shaped like the script of a civic."""
    rows = []
    for entry in block.entries:
        if entry.key in MODIFIER_FIELDS and isinstance(entry.value, Block):
            for line in entry.value.entries:
                if line.key and isinstance(line.value, Scalar) and as_number(line.value.value) is not None:
                    entries.stat_keys.add(line.key)
            rows.append((entry.key, "=", triples(entry.value)))
    return rows


def _rules(rules: designs.TraitRules) -> dict:
    found = {
        "cost": rules.cost, "archetypes": sorted(rules.archetypes or ()), "opposites": sorted(rules.opposites),
        "classes": rules.classes, "origins": rules.origins, "forbiddenOrigins": rules.forbidden_origins,
        "civics": rules.civics, "ethics": rules.ethics, "forbiddenEthics": rules.forbidden_ethics, "planets": rules.planets, "portraits": rules.portraits,
    }
    return {key: sorted(value) if isinstance(value, frozenset) else value
            for key, value in found.items() if key == "cost" or value}


def trait_data(entries, icons, scripts, picks: dict, triples) -> dict:
    """The traits of DATA: each species trait, the trait budgets, and what the classes, origins,
    civics and authorities (`picks`, their definitions) add to them."""
    playset = designs.Playset(scripts.files)
    definitions = entries._latest_script_blocks("traits")
    forced = {trait for cls in playset.classes.values() for trait in cls.traits}
    extras = {}
    for key, definition in picks.items():
        pick = designs._pick(definition.block)
        extra = {"traits": list(pick.traits), "points": list(pick.trait_points), "picks": list(pick.trait_picks),
                 "swaps": [{"trigger": triples(trigger) if trigger else [], "points": list(points), "picks": list(counts)}
                           for trigger, points, counts in pick.trait_swaps]}
        if any(extra.values()):
            extras[key] = extra
            forced.update(pick.traits)

    traits = {}
    for key, block in definitions.items():
        rules = designs._trait_rules(block)
        species = key.startswith("trait_") and block.first_block("leader_class") is None
        if not (species and (ARCHETYPES & (rules.archetypes or set()) or key in forced)):
            continue
        texts = [entries.linked(entry.value.value) for field in ("custom_tooltip", "custom_tooltip_with_modifiers")
                 for entry in block.all(field) if isinstance(entry.value, Scalar)]
        potential = block.first_block("species_potential_add")
        resources = block.first_block("resources")
        trait = {
            "name": entries.text(key) or key,
            "icon": _icon(icons, key, block),
            "desc": entries.linked(f"{key}_desc"),
            **_rules(rules),
            "tooltip": [text for text in texts if text],
            "script": _modifiers(block, entries, triples),
        }
        if block.first_scalar("initial") != "no" and block.first_scalar("hidden") != "yes":
            trait["pick"] = True
        # Pops with such a trait make resources outside their jobs, which the planner does not count.
        if resources is not None and resources.first_block("produces") is not None:
            trait["produces"] = True
        if potential is not None:
            trait["potential"] = triples(potential)
        traits[key] = {name: value for name, value in trait.items() if name == "cost" or value}

    return {
        "traits": traits,
        "traitBudgets": {key: {"points": a.points, "picks": a.picks, "source": a.points_from} for key, a in playset.archetypes.items()},
        "traitPicks": extras,
        "classTraits": {key: list(cls.traits) for key, cls in playset.classes.items() if cls.traits},
    }
