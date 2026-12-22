from __future__ import annotations

import json
import os
from pathlib import Path
import re
import tempfile
from types import SimpleNamespace
import unittest
from unittest import mock

from PIL import Image

import generate
from eac_wiki.playset import Mod, PlaysetError, read_playset


CHAIN = """
if = { limit = { has_civic = civic_a } add_building = building_a }
else_if = { limit = { has_civic = civic_b } add_building = building_b }
else = { add_building = building_c }
if = { limit = { has_civic = civic_d } add_building = building_d }
"""

LOCALISATION = """l_english:
 job_hero:0 "Hero"
 r_minerals:0 "£minerals£ §YMinerals§!"
 hero_tooltip:0 "- Adds §Y$job_hero$§! jobs\\n- Costs upkeep"
 civic_tooltip:0 "Effects:$TABBED_NEW_LINE$$hero_tooltip$"
 mining_tooltip:0 "Produces $r_minerals$"
 style_tooltip:0 "§YUnlocks Edict:§! §Ya later date§! §YUnlocks Policy§! §YUnlocks Feature:§!"
 unquoted_link_tooltip:0 "Does NOT have a ['concept_leaders',leaders] Civic"
 colored_link_label_tooltip:0 "Combines with ['concept_ethics_rebuild_theocracy',§YSpiritualist§! themed government civics]."
"""

A = ["has_civic", "=", "civic_a"]
B = ["has_civic", "=", "civic_b"]


def negated(condition: list) -> list:
    return ["NOT", "=", [["AND", "=", [condition]]]]


class EthicsPointLimitTests(unittest.TestCase):
    def test_game_defines_export_the_minimum_ethic_points(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            (root / "common/defines").mkdir(parents=True)
            (root / "common/scripted_variables").mkdir(parents=True)
            (root / "common/defines/00_defines.txt").write_text(
                "NSpecies = {\n MIN_ETHIC_POINTS = 3\n}\n"
                "NGovernance = {\n ETHOS_MAX_POINTS = 5\n GOVERNMENT_CIVIC_POINTS_BASE = 3\n}\n"
                "NPop = {\n POP_BULK_UNIT_SIZE = 100\n}\n"
                "NEconomy = {\n MIN_ECONOMIC_MODIFIER_MULT = -0.9\n}\n",
                encoding="utf-8",
            )
            limits = generate.Scripts(root).limits()
        self.assertEqual(limits["ethics"], 5)
        self.assertEqual(limits["minEthics"], 3)


class ScriptSplitTests(unittest.TestCase):
    def test_a_drawer_only_row_keeps_only_its_entry_links(self) -> None:
        full = [
            ["cost", "=", "2"],
            ["ai_weight", "=", [["base", "=", "5"], ["modifier", "=", [["factor", "=", "2"], ["has_civic", "=", "civic_b"]]]]],
            ["upgrades", "=", [["building", "=", "building_b"]]],
            ["random_weight", "=", [["base", "=", "1"]]],
        ]
        entries = {"civic_a": {"script": full}, "civic_b": {"script": []}, "building_b": {"script": []}}
        scripts = generate.split_scripts(entries)
        self.assertEqual(scripts["civic_a"], full)
        self.assertEqual(entries["civic_a"]["script"], [
            ["cost", "=", "2"],
            ["ai_weight", "=", [["modifier", "=", [["has_civic", "=", "civic_b"]]]]],
            ["upgrades", "=", [["building", "=", "building_b"]]],
        ])

    def test_overlord_resources_stay_in_the_exported_job_script(self) -> None:
        full = [
            ["overlord_resources", "=", [
                ["category", "=", "planet_mind_thralls"],
                ["produces", "=", [["unity", "=", "1"]]],
            ]],
        ]
        entries = {"mind_thrall": {"script": full}}
        scripts = generate.split_scripts(entries)
        self.assertEqual(scripts["mind_thrall"], full)
        self.assertEqual(entries["mind_thrall"]["script"], full)


class OriginStartScriptTests(unittest.TestCase):
    def test_the_habitat_hive_buildings_are_for_void_dwellers_only(self) -> None:
        with tempfile.TemporaryDirectory() as folder:
            game = Path(folder)
            path = game / "common/inline_scripts/game_start/species_hive_void_dwellers.txt"
            path.parent.mkdir(parents=True)
            path.write_text("add_building = building_a", encoding="utf-8")
            found = generate.start_buildings(generate.Scripts(game))
        self.assertIn([["owner?", "=", [["has_origin", "=", "origin_void_dwellers"]]]],
                      [json.loads(json.dumps(s["trigger"])) for s in found if s["building"] == "building_a"])


class StartBuildingTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        with tempfile.TemporaryDirectory() as folder:
            game = Path(folder)
            path = game / "common/inline_scripts/game_start/zz_planner_test_chain.txt"
            path.parent.mkdir(parents=True)
            path.write_text(CHAIN, encoding="utf-8")
            found = generate.start_buildings(generate.Scripts(game))
        cls.triggers = {s["building"]: json.loads(json.dumps(s["trigger"]))
                        for s in found if "zz_planner_test_chain" in s["source"]}

    def test_an_else_if_branch_requires_the_earlier_limits_to_fail(self) -> None:
        self.assertEqual(self.triggers["building_b"], [negated(A), B])

    def test_an_else_branch_requires_every_earlier_limit_to_fail(self) -> None:
        self.assertEqual(self.triggers["building_c"], [negated(A), negated(B)])

    def test_an_if_starts_a_new_chain(self) -> None:
        self.assertEqual(self.triggers["building_d"], [["has_civic", "=", "civic_d"]])


class NestedTooltipTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        with tempfile.TemporaryDirectory() as folder:
            game = Path(folder)
            path = game / "test_l_english.yml"
            path.write_text(LOCALISATION, encoding="utf-8")
            cls.catalog = generate.PlannerCatalog(generate.Scripts(game))
            cls.catalog.add_file(path, "test_l_english.yml", "mod")

    def linked(self, key: str) -> str:
        return generate.highlight_tokens(self.catalog.render_markdown(key, link_for=generate.link_token))

    def test_a_tooltip_inside_another_keeps_its_links(self) -> None:
        self.assertIn("Adds ⟦job_hero|Hero⟧ jobs", self.linked("civic_tooltip"))

    def test_a_reference_to_a_short_name_stays_one_link(self) -> None:
        self.assertIn("⟦r_minerals|Minerals⟧", self.linked("mining_tooltip"))

    def test_a_heading_or_prose_emphasis_highlight_stays_plain(self) -> None:
        self.assertEqual(self.linked("style_tooltip"),
                         "Unlocks Edict: a later date Unlocks Policy Unlocks Feature:")

    def test_a_concept_link_with_an_unquoted_label_keeps_its_link(self) -> None:
        self.assertEqual(self.linked("unquoted_link_tooltip"),
                         "Does NOT have a ⟦concept_leaders|leaders⟧ Civic")

    def test_a_concept_link_with_a_coloured_label_keeps_its_plain_text(self) -> None:
        self.assertEqual(self.linked("colored_link_label_tooltip"),
                         "Combines with ⟦concept_ethics_rebuild_theocracy|Spiritualist themed government civics⟧.")


MODIFIER_LOCALISATION = """l_english:
 MOD_OLD_STAT_MULT:0 "Old Label"
 MOD_OLD_STAT:0 "Stripped Label"
 MOD_SHIP_ANOMALY_RESEARCH_SPEED:0 "Anomaly Research Speed"
 storm_attraction_field_modifier:0 "Storm Attraction Field Modifier"
 MONTHLY_LOYALTY:0 "Monthly Loyalty"
 MOD_PLANET_DISTRICT_AUTOMATED_WORKFORCE:0 "Automated Workforce for this District"
 MOD_SHIP_SCIENCE_SURVEY_SPEED:0 "Survey Speed"
 MOD_LEADER_SPECIES_EXP_GAIN:0 "Leader Experience Gain"
 MOD_COUNTRY_ALL_TECH_RESEARCH_SPEED:0 "Research Speed"
 MOD_ARMY_HEALTH:0 "Army Health"
 MOD_LOC_PERCENT:0 "$VALUE|%$"
"""


class ModifierLabelTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        with tempfile.TemporaryDirectory() as folder:
            game = Path(folder)
            path = game / "test_l_english.yml"
            path.write_text(MODIFIER_LOCALISATION, encoding="utf-8")
            cls.scripts = generate.Scripts(game)
            cls.catalog = generate.PlannerCatalog(cls.scripts)
            cls.catalog.add_file(path, "test_l_english.yml", "mod")

    def labels(self, *keys: str) -> dict[str, str]:
        return generate.modifier_names(self.catalog, set(keys))

    def test_an_existing_direct_label_keeps_priority(self) -> None:
        self.assertEqual(self.labels("old_stat_mult"), {"old_stat_mult": "Old Label"})

    def test_a_suffix_stripped_key_uses_the_base_label(self) -> None:
        self.assertEqual(self.labels("monthly_loyalty_mult", "ship_anomaly_research_speed_mult"), {
            "monthly_loyalty_mult": "Monthly Loyalty",
            "ship_anomaly_research_speed_mult": "Anomaly Research Speed",
        })

    def test_a_non_suffixed_key_uses_its_exact_localization_key(self) -> None:
        self.assertEqual(self.labels("storm_attraction_field_modifier"),
                         {"storm_attraction_field_modifier": "Storm Attraction Field Modifier"})

    def test_a_stat_key_uses_its_uppercase_localization_key(self) -> None:
        self.assertEqual(self.labels("monthly_loyalty"), {"monthly_loyalty": "Monthly Loyalty"})

    def test_a_stat_key_uses_a_scope_prefixed_label(self) -> None:
        self.assertEqual(self.labels("district_automated_workforce"),
                         {"district_automated_workforce": "Automated Workforce for this District"})

    def test_a_reordered_key_uses_the_matching_modifier_label(self) -> None:
        self.assertEqual(self.labels("science_ship_survey_speed", "species_leader_exp_gain"), {
            "science_ship_survey_speed": "Survey Speed",
            "species_leader_exp_gain": "Leader Experience Gain",
        })

    def test_a_short_token_matches_its_longer_form(self) -> None:
        self.assertEqual(self.labels("all_technology_research_speed"),
                         {"all_technology_research_speed": "Research Speed"})

    def test_a_single_token_key_does_not_fuzzy_match_a_longer_label(self) -> None:
        self.assertEqual(self.labels("healthcare"), {})


class PercentageTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        cls.temp = tempfile.TemporaryDirectory()
        game = Path(cls.temp.name)
        modifiers = game / "common/scripted_modifiers/zz_planner_test_modifiers.txt"
        modifiers.parent.mkdir(parents=True)
        modifiers.write_text(
            "scripted_percent = { percentage = yes }\n"
            "scripted_flat = { percentage = no }\n",
            encoding="utf-8",
        )
        static = game / "common/static_modifiers/zz_planner_test_static_modifiers.txt"
        static.parent.mkdir(parents=True)
        static.write_text(
            "storm_attraction_field_modifier = {\n"
            "    country_storm_repulsion_influence_add = 1.0\n"
            "}\n",
            encoding="utf-8",
        )
        path = game / "test_l_english.yml"
        path.write_text(MODIFIER_LOCALISATION, encoding="utf-8")
        cls.scripts = generate.Scripts(game)
        cls.catalog = generate.PlannerCatalog(cls.scripts)
        cls.catalog.add_file(path, "test_l_english.yml", "mod")
        cls.static_modifiers = cls.scripts.definitions("static_modifiers", "modifier")

    @classmethod
    def tearDownClass(cls) -> None:
        cls.temp.cleanup()

    def flags(self, *keys: str) -> dict[str, bool]:
        return generate.modifier_percentages(self.scripts, self.catalog, set(keys),
                                             self.static_modifiers)

    def test_a_scripted_modifier_flag_controls_the_stat_format(self) -> None:
        flags = self.flags("scripted_percent", "scripted_flat")
        self.assertIs(flags["scripted_percent"], True)
        self.assertIs(flags["scripted_flat"], False)

    def test_a_localisation_value_format_marks_the_stat_as_a_percentage(self) -> None:
        self.assertIs(self.flags("loc_percent").get("loc_percent"), True)

    def test_a_static_modifier_inherits_percentage_from_its_inner_stat(self) -> None:
        self.assertIs(self.flags("storm_attraction_field_modifier").get("storm_attraction_field_modifier"), True)

    def test_a_district_automated_workforce_stat_is_a_percentage(self) -> None:
        self.assertIs(self.flags("district_automated_workforce").get("district_automated_workforce"), True)

    def test_a_flat_influence_stat_stays_flat(self) -> None:
        self.assertIsNone(self.flags("country_max_influence_add").get("country_max_influence_add"))


PLACEHOLDER_LOCALISATION = """l_english:
 IDEOLOGY:0 "Ideology"
 placeholders_planet:0 "Having completed transformation of [This.GetName] into a Gaia World."
 placeholders_target_planet:0 "A sanctuary in the oceans of [event_target:pinnipeds_home_planet.GetName]."
 placeholders_species:0 "[Root.GetSpeciesNamePlural] never move so fast as when other [Root.GetSpeciesNamePlural] are setting the pace."
 placeholders_adjective:0 "The [This.GetAdj] people and the [This.GetAdj] mind."
 placeholders_every:0 "Honor every [This. Owner.GetAdj] sacrifice."
 placeholders_branch:0 "[Root.EnergyProducerWithIcon] produce; [Root.CrimeOrDeviancy]."
 placeholders_resources:0 "Subject turns [owner.WildernessGladeProvides] into Basic Resources; [Root.SubjectResearcherUpkeep]; [Root.OverlordConsumes]; [Root.AlloysProducerResources] upkeep."
 placeholders_people:0 "Our [Owner.GetResearchers], engineering [Owner.GetCrew], [Owner.GetBrainName], collective [Owner.GetNetworkName], the [Owner.GetParadeStudy], strict [This.GetSpeciesMouthName], our [owner.species.GetHandNamePlural]."
 placeholders_timer:0 "The next Bloom will occur on [Carrier.gaia_seeder_bloom_timer]."
 placeholders_numbers:0 "Neural Chips +[num_neural_chips]%; Progress +[root.GetMinerVar1]; Pops: [num_tranferred_pops]; Identities [Owner.GetTotalIdentities]."
 placeholders_ideology:0 "System Effects:\\n§H[root.planet.owner.overlord.ideology.GetName]§! Ideological Reach Resistance: -20%"
 placeholders_objects:0 "The [agri_drone.GetName] Jobs and [agri_drone.GetIcon] [pop_cat_ruler.GetNamePlural]."
 placeholders_scoped_system:0 "Tour the $[solar_system.GetName]$ system."
 placeholders_scoped_planet:0 "Return to $[root.GetName]$ and $[unknown_thing.GetName]$."
 job_agri_drone:0 "Agri-Drone"
 pop_cat_ruler_plural:0 "Elites"
"""


class PlaceholderTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        with tempfile.TemporaryDirectory() as folder:
            game = Path(folder)
            path = game / "test_l_english.yml"
            path.write_text(PLACEHOLDER_LOCALISATION, encoding="utf-8")
            cls.catalog = generate.PlannerCatalog(generate.Scripts(game))
            cls.catalog.add_file(path, "test_l_english.yml", "mod")

    def rendered(self, key: str) -> str:
        return self.catalog.render_markdown(key)

    def test_a_planet_name_placeholder_reads_as_this_planet(self) -> None:
        self.assertEqual(self.rendered("placeholders_planet"),
                         "Having completed transformation of this planet into a Gaia World.")
        self.assertEqual(self.rendered("placeholders_target_planet"),
                         "A sanctuary in the oceans of this planet.")

    def test_a_species_name_placeholder_reads_as_your_species(self) -> None:
        self.assertEqual(self.rendered("placeholders_species"),
                         "Your species never move so fast as when other species are setting the pace.")

    def test_a_species_adjective_placeholder_reads_as_our(self) -> None:
        self.assertEqual(self.rendered("placeholders_adjective"), "Our people and our mind.")
        self.assertEqual(self.rendered("placeholders_every"), "Honor every sacrifice of ours.")

    def test_a_scripted_branch_placeholder_uses_its_label(self) -> None:
        self.assertEqual(self.rendered("placeholders_branch"),
                         "Energy producers produce; Crime or Deviancy.")

    def test_resource_branch_placeholders_use_their_labels(self) -> None:
        self.assertEqual(self.rendered("placeholders_resources"),
                         "Subject turns local resources into Basic Resources; upkeep; resources; alloy producers' upkeep.")

    def test_people_placeholders_use_their_labels(self) -> None:
        self.assertEqual(self.rendered("placeholders_people"),
                         "Our researchers, engineering crew, collective mind, collective network, the parade, strict mouth, our hands.")

    def test_a_timer_placeholder_reads_as_a_later_date(self) -> None:
        self.assertEqual(self.rendered("placeholders_timer"), "The next Bloom will occur on a later date.")

    def test_a_dynamic_number_placeholder_reads_as_x(self) -> None:
        self.assertEqual(self.rendered("placeholders_numbers"),
                         "Neural Chips +X%; Progress +X; Pops: X; Identities X.")

    def test_an_ideology_placeholder_resolves_from_a_deep_scope(self) -> None:
        self.assertEqual(self.rendered("placeholders_ideology"),
                         "System Effects:\nIdeology Ideological Reach Resistance: -20%")

    def test_existing_object_name_placeholders_keep_their_localization_labels(self) -> None:
        self.assertEqual(self.rendered("placeholders_objects"),
                         "The Agri-Drone Jobs and Elites.")

    def test_wrapped_scope_name_placeholders_read_as_neutral_words(self) -> None:
        self.assertEqual(self.rendered("placeholders_scoped_system"), "Tour the system.")
        self.assertEqual(self.rendered("placeholders_scoped_planet"), "Return to this planet and this planet.")


class ScriptedVariableTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        cls.temp = tempfile.TemporaryDirectory()
        game = Path(cls.temp.name)
        path = game / "common/scripted_variables/09_planner_test_variables.txt"
        path.parent.mkdir(parents=True)
        path.write_text("@polytechnic_output = 0.05\n", encoding="utf-8")
        cls.entries = generate.Entries(None, None, generate.Scripts(game), {})

    @classmethod
    def tearDownClass(cls) -> None:
        cls.temp.cleanup()

    def test_a_scripted_variable_without_a_format_keeps_its_value(self) -> None:
        self.assertEqual(self.entries.plain_text("+$@polytechnic_output$"), "+0.05")


MODIFIER_DESCRIPTION_LOCALISATION = """l_english:
 district_housing_tech_effect:0 "Urban District Housing: §G+100§!"
"""


class ModifierDescriptionTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        cls.temp = tempfile.TemporaryDirectory()
        game = Path(cls.temp.name)
        tech = game / "common/technology/zz_planner_test_tech.txt"
        tech.parent.mkdir(parents=True)
        tech.write_text(
            "tech_housing_1 = {\n"
            "    modifier = {\n"
            "        description = district_housing_tech_effect\n"
            "    }\n"
            "}\n",
            encoding="utf-8",
        )
        path = game / "test_l_english.yml"
        path.write_text(MODIFIER_DESCRIPTION_LOCALISATION, encoding="utf-8")
        scripts = generate.Scripts(game)
        catalog = generate.PlannerCatalog(scripts)
        catalog.add_file(path, "test_l_english.yml", "mod")
        icons = SimpleNamespace(get=lambda *args, **kwargs: "", missing=[])
        entries = generate.Entries(catalog, icons, scripts, {})
        entries.add(scripts.definitions("technology", "technology")["tech_housing_1"])
        cls.entries = entries

    @classmethod
    def tearDownClass(cls) -> None:
        cls.temp.cleanup()

    def test_a_description_only_modifier_block_becomes_effect_text(self) -> None:
        self.assertEqual(self.entries.entries["tech_housing_1"]["effects"], "Urban District Housing: +100")


CONCEPT_EFFECT_LOCALISATION = """l_english:
 test_ocean:0 "Ocean Paradise"
 test_ocean_desc:0 "Few worlds boast conditions so fortunate."
 trait_test_tank:0 "Tankbound"
 trait_test_tank_desc:0 "Lives in a vat."
 test_tank_effects:0 "Pop Food (or equivalent) Upkeep: §G-50%§! $TABBED_NEW_LINE$- §RCannot occupy Worker Jobs§!$TABBED_NEW_LINE$- §RCannot be recruited in Armies§!"
 test_tooltip:0 "Homeworld is an ['modifier:test_ocean'].\\nTrait is ['trait:trait_test_tank']."
 MOD_POP_HAPPINESS:0 "Happiness"
 MOD_LOGISTIC_GROWTH_MULT:0 "Pop Growth Speed"
 MOD_PLANET_JOBS_PRODUCES_MULT:0 "Resources from Jobs"
 MOD_PLANET_RESETTLEMENT_UNEMPLOYED_DESTINATION_MULT:0 "Automatic Resettlement Destination Chance"
 MOD_POP_AMENITIES_USAGE_MULT:0 "Pop Amenities Usage"
"""


class ConceptEffectLineTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        cls.temp = tempfile.TemporaryDirectory()
        game = Path(cls.temp.name)
        modifiers = game / "common/static_modifiers/zz_planner_test_modifiers.txt"
        modifiers.parent.mkdir(parents=True)
        modifiers.write_text(
            "test_ocean = {\n"
            "    icon = \"gfx/interface/icons/planet_modifiers/pm_planet.dds\"\n"
            "    pop_happiness = 0.15\n"
            "    logistic_growth_mult = 0.1\n"
            "    planet_jobs_produces_mult = 0.05\n"
            "    planet_resettlement_unemployed_destination_mult = 0.25\n"
            "}\n",
            encoding="utf-8",
        )
        traits = game / "common/traits/zz_planner_test_traits.txt"
        traits.parent.mkdir(parents=True)
        traits.write_text(
            "trait_test_tank = {\n"
            "    modifier = {\n"
            "        pop_amenities_usage_mult = 0.5\n"
            "        logistic_growth_mult = -0.25\n"
            "    }\n"
            "    custom_tooltip_with_modifiers = test_tank_effects\n"
            "}\n",
            encoding="utf-8",
        )
        path = game / "test_l_english.yml"
        path.write_text(CONCEPT_EFFECT_LOCALISATION, encoding="utf-8")
        scripts = generate.Scripts(game)
        catalog = generate.PlannerCatalog(scripts)
        catalog.add_file(path, "test_l_english.yml", "mod")
        icons = SimpleNamespace(get=lambda *args, **kwargs: "", concept=lambda *args, **kwargs: "", missing=[])
        entries = generate.Entries(catalog, icons, scripts, {})
        entries.entries["civic_test"] = {
            "id": "civic_test", "kind": "civic", "name": "Test",
            "desc": entries.linked("test_tooltip"), "effects": "",
        }
        cls.terms = entries.glossary()["terms"]

    @classmethod
    def tearDownClass(cls) -> None:
        cls.temp.cleanup()

    def test_a_static_modifier_concept_lists_its_modifier_stats(self) -> None:
        self.assertEqual(self.terms["concept:test_ocean"]["desc"],
                         "- Happiness: +15%\n"
                         "- Pop Growth Speed: +10%\n"
                         "- Resources from Jobs: +5%\n"
                         "- Automatic Resettlement Destination Chance: +25%\n\n"
                         "Few worlds boast conditions so fortunate.")

    def test_a_trait_concept_lists_its_modifiers_and_custom_tooltip(self) -> None:
        self.assertEqual(self.terms["concept:trait_test_tank"]["desc"],
                         "- Pop Amenities Usage: +50%\n"
                         "- Pop Growth Speed: -25%\n"
                         "- Pop Food (or equivalent) Upkeep: -50%\n"
                         "- Cannot occupy Worker Jobs\n"
                         "- Cannot be recruited in Armies\n\n"
                         "Lives in a vat.")


RESOURCE_ICON_LOCALISATION = """l_english:
 primitive_uranium:0 "Uranium"
 job_miner_plural:0 "Miners"
 mod_planet_miners_primitive_uranium_produces_add:0 "£primitive_uranium£ produced per 100 £job_miner£ $job_miner_plural$"
 advanced_logic: "Advanced Logic"
 produced_per_pop_group_unit: "Produced per 100"
 advanced_logic_produced_per_pop_group_unit: "£advanced_logic£ $produced_per_pop_group_unit$"
 physicists: "Physicists"
 mod_planet_physicists_advanced_logic_produces_add: "$advanced_logic_produced_per_pop_group_unit$ $physicists$"
 MOD_PLANET_STABILITY_ADD:0 "Stability"
 stability_produced_per_pop_group_unit: "£mod_planet_stability_add£ $produced_per_pop_group_unit$"
 mod_planet_bureaucrats_stability_produces_add: "$stability_produced_per_pop_group_unit$ $physicists$"
"""


class ResourceIconTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        with tempfile.TemporaryDirectory() as folder:
            game = Path(folder)
            path = game / "test_l_english.yml"
            path.write_text(RESOURCE_ICON_LOCALISATION, encoding="utf-8")
            cls.catalog = generate.PlannerCatalog(generate.Scripts(game))
            cls.catalog.add_file(path, "test_l_english.yml", "mod")

    def test_a_leading_resource_icon_becomes_the_resource_name(self) -> None:
        self.assertEqual(self.catalog.resolve_plain("mod_planet_miners_primitive_uranium_produces_add"),
                         "Uranium produced per 100 Miners")
        self.assertEqual(self.catalog.resolve_plain("mod_planet_physicists_advanced_logic_produces_add"),
                         "Advanced Logic produced per 100 Physicists")

    def test_a_leading_stat_icon_becomes_the_stat_name(self) -> None:
        self.assertEqual(self.catalog.resolve_plain("mod_planet_bureaucrats_stability_produces_add"),
                         "Stability produced per 100 Physicists")

    def test_a_job_icon_in_a_label_is_dropped_instead_of_repeating_its_name(self) -> None:
        with tempfile.TemporaryDirectory() as folder:
            game = Path(folder)
            path = game / "test_l_english.yml"
            path.write_text(
                'l_english:\n'
                ' job_astral_researcher:0 "Astral Researcher"\n'
                ' job_astral_researcher_plural:0 "Astral Researchers"\n'
                ' job_astral_researcher_icon: "£job_astral_researcher£"\n'
                ' job_astral_researcher_plural_with_icon: "$job_astral_researcher_icon$ $job_astral_researcher_plural$"\n'
                ' astral_label: "$job_astral_researcher_plural_with_icon$"\n',
                encoding="utf-8",
            )
            catalog = generate.PlannerCatalog(generate.Scripts(game))
            catalog.add_file(path, "test_l_english.yml", "mod")
        self.assertEqual(catalog.resolve_plain("astral_label"), "Astral Researchers")


class DlcRequirementTests(unittest.TestCase):
    def test_dlc_requirement_lines_are_removed_from_rendered_text(self) -> None:
        with tempfile.TemporaryDirectory() as folder:
            game = Path(folder)
            path = game / "test_l_english.yml"
            path.write_text(
                'l_english:\n'
                ' concept_test_desc: "The text.$requires_apoc$"\n'
                ' requires_apoc: "\\nDLC Requirement: Apocalypse"\n',
                encoding="utf-8",
            )
            catalog = generate.PlannerCatalog(generate.Scripts(game))
            catalog.add_file(path, "test_l_english.yml", "mod")
        self.assertEqual(catalog.resolve_plain("concept_test_desc"), "The text.")


class ModifierDedupeTests(unittest.TestCase):
    def test_existing_and_repeated_modifier_lines_are_skipped(self) -> None:
        desc = (
            "- Colonial Infrastructure Build Speed: §R-50%§!\n"
            "- Resources from Jobs: §R-25%§!\n"
            "- Stability: §R-5%§!\n"
            "- ⟦resource:unity|Unity⟧: +1\n\n"
            "Without the Tree, we are incomplete."
        )
        lines = [
            "Infrastructure Build Speed: -50%",
            "Resources from Jobs: -25%",
            "Stability: -5",
            "Stability: -5",
            "Unity: +1",
            "New bonus: +1",
        ]
        self.assertEqual(generate.deduplicated_modifier_lines(desc, lines),
                         ["- Infrastructure Build Speed: -50%", "- New bonus: +1"])


class CurrentValueTests(unittest.TestCase):
    def test_current_value_line_is_removed(self) -> None:
        from types import SimpleNamespace
        stub = SimpleNamespace(object_name=lambda match: match[0], scripts=None, catalog=None)
        self.assertEqual(
            generate.Entries.plain_text(stub, "Speed: +1% per Chip\n(Current Value: +%)\n"),
            "Speed: +1% per Chip",
        )


class TooltipWarningTests(unittest.TestCase):
    def test_a_tooltip_key_without_text_is_reported_once_per_entry(self) -> None:
        class Catalog:
            def get(self, key: str) -> str:
                return "Known text" if key == "known" else ""

        entries = generate.Entries.__new__(generate.Entries)
        entries.catalog = Catalog()
        entries.entries = {
            "auth_oligarchic--auth_synth_oligarchic_physical": {
                "source": "Test Mod:common/authorities.txt:663",
                "script": [
                    ["custom_tooltip", "=", "auth_typo"],
                    ["modifier", "=", [["custom_tooltip", "=", "auth_typo"]]],
                ],
            },
            "other": {"source": "Test Mod:common/other.txt:1",
                      "script": [["custom_tooltip", "=", "known"]]},
        }
        self.assertEqual(
            entries.missing_tooltip_warnings(),
            ["Missing tooltip text for `auth_typo` in auth_oligarchic--auth_synth_oligarchic_physical "
             "at Test Mod:common/authorities.txt:663"],
        )


class ConflictTests(unittest.TestCase):
    def test_a_conditional_conjunction_does_not_exclude_civics(self) -> None:
        conditional = {"script": [["potential", "=", [
            ["NOT", "=", [["AND", "=", [["civics", "=", [["value", "=", "civic_b"]]],
                                      ["civics", "=", [["value", "=", "civic_c"]]]]]]]
        ]]]}
        direct_exclusion = {"script": [["potential", "=", [
            ["NOT", "=", [["has_valid_civic", "=", "civic_d"]]]
        ]]]}
        visible = {"civic_a": conditional, "civic_b": {}, "civic_c": {},
                   "civic_c2": direct_exclusion, "civic_d": {"lock": "Locked"}}
        conflicts = generate.wiki_collect_conflicts(visible, {}, lambda name: False)
        self.assertEqual(conflicts["civic_a"], [])
        self.assertEqual(conflicts["civic_c2"], ["civic_d"])
        self.assertEqual(conflicts["civic_d"], ["civic_c2"])

    def test_nested_triggers_and_origins_exclude_unconditionally_in_both_directions(self) -> None:
        visible = {
            "civic_a": {"script": [["possible", "=", [
                ["NOT", "=", [["owner", "=", [["is_bad_origin_trigger", "=", "yes"]]]]]
            ]]]},
            "origin_b": {"script": []},
            "civic_c": {"script": [["possible", "=", [
                ["NOT", "=", [["has_civic", "=", "civic_a"]]]
            ]]]},
        }
        triggers = {"is_bad_origin_trigger": [
            ["origin", "=", [["value", "=", "origin_b"]]]
        ]}
        conflicts = generate.wiki_collect_conflicts(visible, triggers, lambda name: False)
        self.assertIn("origin_b", conflicts["civic_a"])
        self.assertIn("civic_a", conflicts["civic_c"])
        self.assertEqual(conflicts["civic_a"], ["civic_c", "origin_b"])

    def test_a_locked_civic_still_excludes_what_its_script_rules_out(self) -> None:
        visible = {
            "civic_locked": {"lock": "Locked", "script": [["possible", "=", [
                ["civics", "=", [["nor", "=", [["value", "=", "civic_b"]]]]]
            ]]]},
            "civic_b": {"script": []},
        }
        conflicts = generate.wiki_collect_conflicts(visible, {}, lambda name: False)
        self.assertEqual(conflicts["civic_locked"], ["civic_b"])
        self.assertEqual(conflicts["civic_b"], ["civic_locked"])

    def test_ethics_are_excluded_unconditionally_in_both_directions(self) -> None:
        visible = {
            "civic_a": {"script": [["potential", "=", [
                ["ethics", "=", [["NOT", "=", [["value", "=", "ethic_b"]]]]]
            ]]]},
            "ethic_b": {"script": []},
        }
        conflicts = generate.wiki_collect_conflicts(visible, {}, lambda name: False)
        self.assertEqual(conflicts["civic_a"], ["ethic_b"])
        self.assertEqual(conflicts["ethic_b"], ["civic_a"])

    def test_a_negated_branch_in_an_alternative_does_not_exclude(self) -> None:
        visible = {
            "civic_a": {"script": [["possible", "=", [
                ["OR", "=", [
                    ["NOT", "=", [["has_civic", "=", "civic_b"]]],
                    ["has_civic", "=", "civic_c"],
                ]]
            ]]]},
            "civic_b": {"script": []},
            "civic_c": {"script": []},
        }
        conflicts = generate.wiki_collect_conflicts(visible, {}, lambda name: False)
        self.assertEqual(conflicts["civic_a"], [])
        self.assertEqual(conflicts["civic_b"], [])
        self.assertEqual(conflicts["civic_c"], [])

    def test_an_if_limit_false_does_not_exclude_when_else_allows(self) -> None:
        visible = {
            "civic_a": {"script": [["possible", "=", [
                ["if", "=", [
                    ["limit", "=", [["NOT", "=", [["has_civic", "=", "civic_b"]]]]],
                    ["always", "=", "no"],
                ]],
                ["else", "=", [["always", "=", "yes"]]],
            ]]]},
            "civic_b": {"script": []},
        }
        conflicts = generate.wiki_collect_conflicts(visible, {}, lambda name: False)
        self.assertEqual(conflicts["civic_a"], [])
        self.assertEqual(conflicts["civic_b"], [])

    def test_an_unknown_condition_does_not_exclude_a_civic(self) -> None:
        visible = {
            "civic_a": {"script": [["potential", "=", [
                ["NOT", "=", [
                    ["has_country_flag", "=", "unknown_flag"],
                    ["NOT", "=", [["has_civic", "=", "civic_b"]]],
                ]]
            ]]]},
            "civic_b": {"script": []},
        }
        conflicts = generate.wiki_collect_conflicts(visible, {}, lambda name: False)
        self.assertEqual(conflicts["civic_a"], [])
        self.assertEqual(conflicts["civic_b"], [])

    def test_a_tooltip_text_row_in_a_negated_group_is_not_a_condition(self) -> None:
        visible = {
            "civic_a": {"script": [["possible", "=", [
                ["civics", "=", [["NOR", "=", [
                    ["text", "=", "tip"],
                    ["value", "=", "civic_b"],
                ]]]],
                ["civics", "=", [["OR", "=", [["has_civic", "=", "civic_c"]]]]],
            ]]]},
            "civic_b": {"script": []},
            "civic_c": {"script": []},
        }
        conflicts = generate.wiki_collect_conflicts(visible, {}, lambda name: False)
        self.assertIn("civic_b", conflicts["civic_a"])
        self.assertNotIn("civic_c", conflicts["civic_a"])

    def test_a_pop_ethic_condition_does_not_exclude_a_country_ethic(self) -> None:
        visible = {
            "decision_a": {"script": [["allow", "=", [
                ["ethics", "=", [["OR", "=", [
                    ["value", "=", "ethic_materialist"],
                    ["value", "=", "ethic_spiritualist"],
                ]]]],
                ["custom_tooltip", "=", [["pop_ethic_amount", "=", [
                    ["ethic", "!=", "ethic_materialist"],
                    ["amount", ">", "0"],
                ]]]],
            ]]]},
            "ethic_materialist": {"script": []},
            "ethic_spiritualist": {"script": []},
        }
        conflicts = generate.wiki_collect_conflicts(visible, {}, lambda name: False)
        self.assertEqual(conflicts["decision_a"], [])
        self.assertEqual(conflicts["ethic_materialist"], [])
        self.assertEqual(conflicts["ethic_spiritualist"], [])


class ExclusiveFilterTests(unittest.TestCase):
    def test_pick_lists_hold_only_picks(self) -> None:
        visible = {
            "civic_a": {"kind": "civic"},
            "civic_b": {"kind": "civic"},
            "origin_c": {"kind": "origin"},
            "building_x": {"kind": "building"},
            "tech_y": {"kind": "technology"},
        }
        types = {entry_id: ["standard"] for entry_id in visible}
        conflicts = {entry_id: [] for entry_id in visible}
        for a, b in (("civic_a", "civic_b"), ("civic_a", "origin_c"),
                     ("civic_a", "building_x"), ("civic_a", "tech_y"),
                     ("building_x", "tech_y"), ("building_x", "civic_b")):
            conflicts[a].append(b)
            conflicts[b].append(a)
        result = generate.wiki_exclusive_conflicts(conflicts, visible, types)
        self.assertEqual(result["civic_a"], {"civic_b", "origin_c"})
        self.assertEqual(result["civic_b"], {"civic_a"})
        self.assertEqual(result["origin_c"], {"civic_a"})
        self.assertNotIn("building_x", result)
        self.assertNotIn("tech_y", result)

    def test_type_implied_gestalt_pairs_are_left_out_both_ways(self) -> None:
        visible = {
            "ethic_gestalt_consciousness": {"kind": "ethic"},
            "civic_standard": {"kind": "civic"},
            "civic_corporate": {"kind": "civic"},
            "civic_mixed": {"kind": "civic"},
            "civic_machine": {"kind": "civic"},
            "origin_hive": {"kind": "origin"},
        }
        types = {
            "ethic_gestalt_consciousness": ["hive", "machine"],
            "civic_standard": ["standard"],
            "civic_corporate": ["corporate"],
            "civic_mixed": ["standard", "corporate"],
            "civic_machine": ["machine"],
            "origin_hive": ["hive"],
        }
        conflicts = {entry_id: [] for entry_id in visible}
        for other in visible:
            if other == "ethic_gestalt_consciousness":
                continue
            conflicts["ethic_gestalt_consciousness"].append(other)
            conflicts[other].append("ethic_gestalt_consciousness")
        result = generate.wiki_exclusive_conflicts(conflicts, visible, types)
        self.assertEqual(result["ethic_gestalt_consciousness"], {"civic_machine", "origin_hive"})
        self.assertEqual(result["civic_machine"], {"ethic_gestalt_consciousness"})
        self.assertEqual(result["origin_hive"], {"ethic_gestalt_consciousness"})
        for entry_id in ("civic_standard", "civic_corporate", "civic_mixed"):
            self.assertEqual(result[entry_id], set())

    def test_locked_entries_stay_only_when_a_player_can_hold_them(self) -> None:
        visible = {
            "civic_playable_locked": {"kind": "civic", "lock": "Locked"},
            "civic_npc_locked": {"kind": "civic", "lock": "Locked"},
            "civic_other": {"kind": "civic"},
            "civic_twin": {"kind": "civic", "name": "Same Name"},
            "civic_twin_other": {"kind": "civic", "name": "Same Name"},
        }
        types = {
            "civic_playable_locked": ["corporate"],
            "civic_npc_locked": [],
            "civic_other": ["standard", "corporate"],
            "civic_twin": ["standard"],
            "civic_twin_other": ["standard"],
        }
        conflicts = {entry_id: [] for entry_id in visible}
        for a, b in (("civic_playable_locked", "civic_other"),
                     ("civic_npc_locked", "civic_other"),
                     ("civic_twin", "civic_twin_other")):
            conflicts[a].append(b)
            conflicts[b].append(a)
        result = generate.wiki_exclusive_conflicts(conflicts, visible, types)
        self.assertEqual(result["civic_playable_locked"], {"civic_other"})
        self.assertEqual(result["civic_other"], {"civic_playable_locked"})
        self.assertNotIn("civic_npc_locked", result)
        self.assertEqual(result["civic_twin"], {"civic_twin_other"})
        self.assertEqual(result["civic_twin_other"], {"civic_twin"})

    def test_pairs_with_disjoint_types_drop_and_unknown_types_keep(self) -> None:
        visible = {
            "civic_standard": {"kind": "civic"},
            "civic_mixed": {"kind": "civic"},
            "civic_corporate": {"kind": "civic"},
            "civic_hive": {"kind": "civic"},
            "origin_any": {"kind": "origin"},
        }
        types = {
            "civic_standard": ["standard"],
            "civic_mixed": ["standard", "corporate"],
            "civic_corporate": ["corporate"],
            "civic_hive": ["hive"],
            "origin_any": [],
        }
        conflicts = {entry_id: [] for entry_id in visible}
        for a, b in (("civic_standard", "civic_corporate"),
                     ("civic_mixed", "civic_corporate"),
                     ("civic_standard", "civic_hive"),
                     ("civic_corporate", "civic_hive"),
                     ("origin_any", "civic_hive")):
            conflicts[a].append(b)
            conflicts[b].append(a)
        result = generate.wiki_exclusive_conflicts(conflicts, visible, types)
        self.assertEqual(result["civic_standard"], set())
        self.assertEqual(result["civic_mixed"], {"civic_corporate"})
        self.assertEqual(result["civic_corporate"], {"civic_mixed"})
        self.assertEqual(result["civic_hive"], {"origin_any"})
        self.assertEqual(result["origin_any"], {"civic_hive"})


class WikiTypeDerivationTests(unittest.TestCase):
    def test_individual_machine_civics_are_standard_or_corporate_and_gestalt_ethic_is_both(self) -> None:
        triggers = {
            "is_gestalt": [("has_ethic", "=", "ethic_gestalt_consciousness")],
        }
        is_dlc = lambda key: False
        individual_machine = [
            ("potential", "=", [
                ("species_archetype", "=", [("value", "=", "MACHINE")]),
                ("authority", "=", [("NOT", "=", [("value", "=", "auth_corporate")])]),
                ("NOT", "=", [("has_ethic", "=", "ethic_gestalt_consciousness")]),
            ]),
        ]
        self.assertEqual(generate.wiki_entry_types(
            "civic", individual_machine, "civic_individual_machine", "", {}, triggers, is_dlc, {}),
            ["standard"])
        corporate = [("potential", "=", [
            ("species_archetype", "=", [("value", "=", "MACHINE")]),
            ("NOT", "=", [("has_ethic", "=", "ethic_gestalt_consciousness")]),
            ("authority", "=", [("value", "=", "auth_corporate")]),
        ])]
        self.assertEqual(generate.wiki_entry_types(
            "civic", corporate, "civic_corporate_machine", "", {}, triggers, is_dlc, {}),
            ["corporate"])
        open_standard = [("potential", "=", [
            ("NOT", "=", [("has_ethic", "=", "ethic_gestalt_consciousness")]),
        ])]
        self.assertEqual(generate.wiki_entry_types(
            "civic", open_standard, "civic_open_standard", "", {}, triggers, is_dlc, {}),
            ["standard", "corporate"])
        standard_authority = [("possible", "=", [
            ("authority", "=", [("NOR", "=", [("value", "=", "auth_dictatorial"),
                                                ("value", "=", "auth_imperial")])]),
        ])]
        self.assertEqual(generate.wiki_entry_types(
            "civic", standard_authority, "civic_standard_authority", "", {}, triggers, is_dlc, {}),
            ["standard", "corporate", "hive", "machine"])
        referenced = {
            "civic_reference": ["corporate"],
        }
        by_reference = [("potential", "=", [
            ("OR", "=", [
                ("authority", "=", [("value", "=", "auth_corporate")]),
                ("civics", "=", [("value", "=", "civic_reference")]),
            ]),
        ])]
        self.assertEqual(generate.wiki_entry_types(
            "civic", by_reference, "civic_referring", "", {}, triggers, is_dlc, {}, referenced),
            ["corporate"])
        nested_machine = [("potential", "=", [
            ("NOT", "=", [("is_gestalt", "=", "yes")]),
            ("authority", "=", [("value", "=", "auth_machine_intelligence")]),
        ])]
        self.assertEqual(generate.wiki_entry_types(
            "policy", nested_machine, "policy_ai", "", {}, triggers, is_dlc, {}),
            ["standard"])
        machine = [("potential", "=", [
            ("species_archetype", "=", [("value", "=", "MACHINE")]),
            ("has_ethic", "=", "ethic_gestalt_consciousness"),
        ])]
        self.assertEqual(generate.wiki_entry_types(
            "civic", machine, "civic_machine", "", {}, triggers, is_dlc, {}),
            ["machine"])
        self.assertEqual(generate.wiki_entry_types(
            "ethic", [], "ethic_gestalt_consciousness", "", {}, triggers, is_dlc, {}),
            ["hive", "machine"])
        self.assertEqual(generate.wiki_entry_types(
            "ethic", [], "ethic_egalitarian", "", {}, triggers, is_dlc, {},
            limits={"ethics": 5},
            ethic_costs={"ethic_gestalt_consciousness": 4, "ethic_egalitarian": 1}),
            ["standard", "corporate", "hive", "machine"])
        self.assertEqual(generate.wiki_entry_types(
            "authority", [], "auth_corporate", "", {}, triggers, is_dlc, {}),
            ["corporate"])
        self.assertEqual(generate.wiki_entry_types(
            "authority", [("potential", "=", [
                ("country_type", "=", [("value", "=", "ai_empire")]),
            ])], "auth_ancient_machine_intelligence", "", {}, triggers, is_dlc, {}),
            [])
        self.assertEqual(generate.wiki_entry_types(
            "origin", [], "origin_open", "", {}, triggers, is_dlc, {}),
            ["standard", "corporate", "hive", "machine"])

    def test_ethic_types_follow_the_exported_points_and_costs(self) -> None:
        triggers = {}
        is_dlc = lambda key: False
        limits = {"ethics": 5}
        costs = {
            "ethic_gestalt_consciousness": 4,
            "ethic_regular": 1,
            "ethic_fanatic": 2,
            "ethic_absolute": 5,
        }
        def types(entry_id: str, script=(), target_limits=limits, target_costs=costs) -> list[str]:
            return generate.wiki_entry_types(
                "ethic", list(script), entry_id, "", {}, triggers, is_dlc, {},
                limits=target_limits, ethic_costs=target_costs)

        self.assertEqual(types("ethic_gestalt_consciousness"), ["hive", "machine"])
        self.assertEqual(types("ethic_regular"), ["standard", "corporate", "hive", "machine"])
        self.assertEqual(types("ethic_fanatic"), ["standard", "corporate"])
        self.assertEqual(types("ethic_absolute"), ["standard", "corporate"])

        requires = lambda ethic_id: [("potential", "=", [
            ("ethics", "=", [("value", "=", ethic_id)]),
        ])]
        civic = lambda ethic_id, target_limits=limits, target_costs=costs: generate.wiki_entry_types(
            "civic", requires(ethic_id), "civic_requires_ethic", "", {}, triggers, is_dlc, {},
            limits=target_limits, ethic_costs=target_costs)
        self.assertEqual(civic("ethic_regular"), ["standard", "corporate", "hive", "machine"])
        self.assertEqual(civic("ethic_fanatic"), ["standard", "corporate"])
        self.assertEqual(civic("ethic_absolute"), ["standard", "corporate"])
        self.assertEqual(civic("ethic_regular", {"ethics": 4}), ["standard", "corporate"])
        self.assertEqual(
            civic("ethic_fanatic", {"ethics": 6}, {**costs, "ethic_fanatic": 2}),
            ["standard", "corporate", "hive", "machine"])


class ConceptIconTests(unittest.TestCase):
    def test_concepts_resolve_sprite_resource_and_case_folded_icon_files(self) -> None:
        with tempfile.TemporaryDirectory() as temp:
            game, planner = Path(temp) / "game", Path(temp) / "planner"
            def art(relative: str) -> None:
                path = game / relative
                path.parent.mkdir(parents=True, exist_ok=True)
                Image.new("RGBA", (8, 8), (40, 80, 160, 255)).save(path, format="PNG")
            art("gfx/event_pictures/city_planet.dds")
            for name in ("trigger_yes", "trigger_no"):
                art(f"gfx/interface/icons/text_icons/{name}.dds")
            art("gfx/interface/planetview/pop_assembly.dds")
            art("gfx/interface/icons/resources/diplomatic_weight.dds")
            art("gfx/interface/icons/concepts/Concept_Factions.dds")
            sprites = game / "interface/planet_view.gfx"
            sprites.parent.mkdir(parents=True)
            sprites.write_text(
                'spriteTypes = {\n'
                ' spriteType = { name = "GFX_pop_assembly_icon" '
                'texturefile = "gfx/interface/planetview/pop_assembly.dds" }\n'
                '}\n',
                encoding="utf-8",
            )
            planner.mkdir()
            scripts = generate.Scripts(game)
            with mock.patch.object(generate, "PLANNER", planner):
                icons = generate.Icons(scripts.files, [])
                try:
                    self.assertEqual(icons.concept("POP_ASSEMBLY"),
                                     "icons/planetview/pop_assembly.webp")
                    self.assertEqual(icons.concept("concept_diplomatic_weight"),
                                     "icons/resources/diplomatic_weight.webp")
                    self.assertEqual(icons.concept("Factions"),
                                     "icons/concepts/concept_factions.webp")
                finally:
                    icons.finish()


MISSING_MODIFIER_LOCALISATION = """l_english:
 species_trait_points_add: "Species Modification Points"
 mod_BIOLOGICAL_species_trait_points_add:0 "Organic $species_trait_points_add$"
 mod_ROBOT_species_trait_points_add:0 "Mechanical Modification Points"
 ethic_fanatic_authoritarian:0 "Fanatic Authoritarian"
 ETHICS_ATTRACTION: "Ethics Attraction"
 pop_cat_slave:0 "Slave"
"""


class MissingModifierNameTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        with tempfile.TemporaryDirectory() as folder:
            game = Path(folder)
            path = game / "test_l_english.yml"
            path.write_text(MISSING_MODIFIER_LOCALISATION, encoding="utf-8")
            cls.catalog = generate.PlannerCatalog(generate.Scripts(game))
            cls.catalog.add_file(path, "test_l_english.yml", "mod")

    def test_a_missing_modifier_name_uses_its_localisation_or_vanilla_pattern(self) -> None:
        self.assertEqual(
            generate.modifier_names(self.catalog, {
                "biological_species_trait_points_add",
                "robot_species_trait_points_add",
                "pop_ethic_fanatic_authoritarian_attraction_mult",
                "pop_category_slave_upkeep_mult",
            }),
            {
                "biological_species_trait_points_add": "Organic Species Modification Points",
                "robot_species_trait_points_add": "Mechanical Modification Points",
                "pop_ethic_fanatic_authoritarian_attraction_mult": "Fanatic Authoritarian Ethics Attraction",
                "pop_category_slave_upkeep_mult": "Slave Pop Resource Upkeep",
            },
        )


ATTUNEMENT_LOCALISATION = """l_english:
 UNDISCOVERED_PATRON_ARTICLE: "an Unknown Entity"
 the_eater_of_worlds_color_article_cap: "The §HEater of Worlds§!"
 mod_add_attunement_the_eater_of_worlds: "£mod_add_attunement_the_eater_of_worlds£ Add Attunement with [This.GetEaterColor]"
 mod_the_eater_of_worlds_attunement_mult: "Attunement with [This.GetEaterColor]"
"""


class AttunementLabelTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        with tempfile.TemporaryDirectory() as folder:
            game = Path(folder)
            scripted_loc = game / "common/scripted_loc/zz_planner_test_loc.txt"
            scripted_loc.parent.mkdir(parents=True)
            scripted_loc.write_text(
                "defined_text = {\n"
                "    name = GetEaterColor\n"
                "    default = UNDISCOVERED_PATRON_ARTICLE\n"
                "}\n",
                encoding="utf-8",
            )
            path = game / "test_l_english.yml"
            path.write_text(ATTUNEMENT_LOCALISATION, encoding="utf-8")
            cls.catalog = generate.PlannerCatalog(generate.Scripts(game))
            cls.catalog.add_file(path, "test_l_english.yml", "mod")

    def test_an_attunement_modifier_names_its_patron(self) -> None:
        self.assertEqual(
            generate.modifier_names(self.catalog, {
                "add_attunement_the_eater_of_worlds",
                "the_eater_of_worlds_attunement_mult",
            }),
            {
                "add_attunement_the_eater_of_worlds": "Add Attunement with The Eater of Worlds",
                "the_eater_of_worlds_attunement_mult": "Attunement with The Eater of Worlds",
            },
        )


SCALE_LOCALISATION = """l_english:
 mod_job_soldier_or_warrior_add:0 "Soldier Jobs"
 mod_branch_office_holding_crime_mult:0 "Crime from Branch Office Holdings"
 mod_pop_job_amenities_mult:0 "Amenities from Jobs"
 species_in_empire:0 "$NAME$ per Species in Empire: $VALUE$"
 open_stars_species_on_planet_capped:0 "$NAME$ per Species on Colony: $VALUE$ (Max: §G+$@cap|0%$§!)"
 per_natural_blocker:0 "$NAME$ per Natural Blockers: $VALUE$"
 per_district:0 "$NAME$ per District: $VALUE$"
 dsc_name:0 "Deep Space Citadel"
 origin_evolutionary_predators:0 "Evolutionary Predators"
 output_from_storm_protection_buildings:0 "Farmers Output from Cosmic Storm Resistant Production Buildings:"
 paragon_leader_trait:0 "§dDestiny Trait§!"
 """


class ScaleLabelTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        with tempfile.TemporaryDirectory() as folder:
            game = Path(folder)
            path = game / "test_l_english.yml"
            path.write_text(SCALE_LOCALISATION, encoding="utf-8")
            variables = game / "common" / "scripted_variables"
            variables.mkdir(parents=True)
            (variables / "zz_test_variables.txt").write_text("@cap = 0.3\n", encoding="utf-8")
            cls.scripts = generate.Scripts(game)
            cls.catalog = generate.PlannerCatalog(cls.scripts)
            cls.catalog.add_file(path, "test_l_english.yml", "mod")

    def test_scale_labels_use_modifier_names_script_value_wording_and_readable_fallbacks(self) -> None:
        entries = {
            "building_test": {
                "script": [
                    ("triggered_planet_modifier", "=", [
                        ("job_soldier_add", "=", "1"),
                        ("mult", "=", "owner.modifier:job_soldier_or_warrior_add"),
                    ]),
                    ("triggered_country_modifier", "=", [
                        ("country_unity_produces_mult", "=", "0.1"),
                        ("mult", "=", "value:species_in_empire"),
                        ("fix_key", "=", "species_in_empire"),
                    ]),
                    ("triggered_country_modifier", "=", [
                        ("planet_stability_add", "=", "1"),
                        ("mult", "=", "value:species_on_planet_capped|MAX|@cap|"),
                        ("fix_key", "=", "open_stars_species_on_planet_capped"),
                    ]),
                    ("triggered_planet_modifier", "=", [
                        ("job_biologist_add", "=", "1"),
                        ("mult", "=", "value:natural_blocker_count"),
                    ]),
                    ("triggered_planet_modifier", "=", [
                        ("planet_housing_add", "=", "1"),
                        ("mult", "=", "value:imperious_architecture_scaling_value"),
                    ]),
                ],
            },
        }
        self.assertEqual(generate.scale_labels(entries, self.catalog, self.scripts), {
            "modifier:job_soldier_or_warrior_add": {"name": "Soldier Jobs"},
            "value:species_in_empire": {"phrase": "per Species in Empire"},
            "value:species_on_planet_capped": {"phrase": "per Species on Colony", "suffix": "(Max: +30%)"},
            "value:natural_blocker_count": {"phrase": "per Natural Blockers"},
            "value:imperious_architecture_scaling_value": {"name": "Imperious Architecture Scaling"},
        })

    def test_scale_labels_resolve_parameterized_modifiers_and_game_names(self) -> None:
        entries = {
            "building_test": {
                "script": [
                    ("triggered_planet_modifier", "=", [
                        ("planet_crime_add", "=", "25"),
                        ("mult", "=", "branch_office_owner.value:scripted_modifier_mult|MODIFIER|branch_office_holding_crime_mult|"),
                    ]),
                    ("triggered_planet_modifier", "=", [
                        ("planet_amenities_add", "=", "100"),
                        ("mult", "=", "owner.value:scripted_modifier_mult|MODIFIER|pop_job_amenities_mult||"),
                    ]),
                    ("triggered_country_modifier", "=", [
                        ("planet_districts_upkeep_mult", "=", "0.01"),
                        ("mult", "=", "value:count_any_districts"),
                    ]),
                    ("triggered_country_modifier", "=", [
                        ("commercial_pact_mult", "=", "0.01"),
                        ("mult", "=", "owner.species.species_traits_evopred_count"),
                    ]),
                    ("triggered_planet_modifier", "=", [
                        ("job_skywatcher_add", "=", "200"),
                        ("mult", "=", "solar_system.value:skywatcher_dsc_mult"),
                    ]),
                    ("triggered_country_modifier", "=", [
                        ("country_naval_cap_mult", "=", "-0.1"),
                        ("mult", "=", "value:tenet_tier_as_factor|VALUE|1|TENET_KEY|tenet_peaceful_prosperity|"),
                    ]),
                    ("triggered_country_modifier", "=", [
                        ("country_naval_cap_mult", "=", "-0.1"),
                        ("mult", "=", "value:next_active_tenet_index"),
                    ]),
                    ("triggered_planet_modifier", "=", [
                        ("planet_miners_produces_mult", "=", "1"),
                        ("mult", "=", "value:storm_building_production_multiplier"),
                    ]),
                    ("triggered_country_modifier", "=", [
                        ("species_leader_exp_gain", "=", "0.01"),
                        ("mult", "=", "owner.paragon_memory_vault"),
                    ]),
                ],
            },
        }
        self.assertEqual(generate.scale_labels(entries, self.catalog, self.scripts), {
            "value:scripted_modifier_mult|MODIFIER|branch_office_holding_crime_mult": {"name": "Crime from Branch Office Holdings"},
            "value:scripted_modifier_mult|MODIFIER|pop_job_amenities_mult": {"name": "Amenities from Jobs"},
            "value:count_any_districts": {"phrase": "per District"},
            "species_traits_evopred_count": {"name": "Species Traits (Evolutionary Predators)"},
            "value:skywatcher_dsc_mult": {"name": "Skywatcher (Deep Space Citadel)"},
            "value:tenet_tier_as_factor": {"name": "Tenet Tier"},
            "value:next_active_tenet_index": {"name": "Next Active Tenet Tier"},
            "value:storm_building_production_multiplier": {"name": "Cosmic Storm Resistant Production"},
            "paragon_memory_vault": {"name": "Destiny Trait"},
        })


ASCENSION_PERKS = """
ap_synthetic_age = {
	potential = {
		OR = {
			is_machine_empire = yes
			is_individual_machine = yes
		}
	}
}
ap_organo_machine_interfacing_assimilator = {
	potential = {
		has_civic = civic_machine_assimilator
	}
}
"""


class AscensionGateTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        with tempfile.TemporaryDirectory() as folder:
            game = Path(folder)
            perks = game / "common/ascension_perks/00_ascension_paths.txt"
            perks.parent.mkdir(parents=True)
            perks.write_text(ASCENSION_PERKS, encoding="utf-8")
            cls.gates = generate.ascension_gates(generate.Scripts(game))

    def test_a_path_exports_the_potential_of_the_perk_that_opens_it(self) -> None:
        driven = self.gates["driven_memory_aggregator"]
        self.assertEqual(driven["perks"], [{
            "id": "ap_organo_machine_interfacing_assimilator",
            "potential": [("has_civic", "=", "civic_machine_assimilator")],
        }])
        synthetic = next(perk for perk in self.gates["synth_physical"]["perks"]
                         if perk["id"] == "ap_synthetic_age")
        self.assertEqual(synthetic["potential"], [(
            "OR", "=", [
                ("is_machine_empire", "=", "yes"),
                ("is_individual_machine", "=", "yes"),
            ],
        )])

    def test_a_path_exports_the_origins_and_civics_that_grant_it(self) -> None:
        self.assertEqual(self.gates["bio_purity"]["origins"], ["origin_evolutionary_predators"])
        self.assertEqual(
            self.gates["transcendent_government"]["origins"],
            ["origin_shroudwalker_apprentice", "origin_endbringers", "origin_shroud_forged"],
        )
        self.assertEqual(
            self.gates["transcendent_government"]["civics"],
            ["civic_chosen", "civic_hive_chosen", "civic_machine_chosen", "civic_corporate_chosen"],
        )


class CivicLockTests(unittest.TestCase):
    def test_a_civic_names_the_game_text_for_its_add_and_remove_rule(self) -> None:
        cases = {
            "modification = no": "CIVIC_NOT_MODDABLE",
            "modification = { remove = { always = no } }": "CIVIC_NOT_MODDABLE_ONLY_REMOVE",
            "modification = { add = { hidden_trigger = { has_civic = civic_b_corporate } }"
            " remove = { always = no } }": "CIVIC_NOT_MODDABLE",
            "modification = { add = { has_civic = civic_b_megacorp } remove = { always = no } }":
                "CIVIC_NOT_MODDABLE",
            "modification = { moddable_conditions_custom_tooltip = CIVIC_NOT_MODDABLE_ONLY_REMOVE"
            " add = { has_technology = tech_x } remove = { custom_tooltip = { fail_text = CIVIC_LOCKED"
            " NOT = { has_country_flag = f } } } }": "CIVIC_NOT_MODDABLE_ONLY_REMOVE",
            "modification = { add = { hidden_trigger = { has_civic = civic_b } } remove = { custom_tooltip = {"
            " fail_text = CIVIC_NOT_MODDABLE_UNTIL_INACTIVE NOT = { has_country_flag = f } } } }":
                "CIVIC_NOT_MODDABLE_UNTIL_INACTIVE",
            "modification = yes": None,
            "modification = { add = { has_technology = tech_x } remove = { has_technology = tech_y } }": None,
            "modification = { remove = { custom_tooltip = { fail_text = civic_deep_sleep_not_moddable"
            " NOT = { has_country_flag = f } } } }": None,
            "potential = { always = yes }": None,
        }
        for script, expected in cases.items():
            with self.subTest(script=script):
                self.assertEqual(generate.civic_lock_key(generate.parse_text(script)), expected)


COUNCILOR_LOCALISATION = """l_english:
 commander:0 "Commander"
 official:0 "Official"
 civic_a:0 "Civic A"
 civic_b:0 "Civic B"
 councilor_a:0 "Military Theorist"
 councilor_a_conditional_tooltip:0 "Leader is qualified."
 MOD_CATEGORY_MILITARY_THEORY_RESEARCH_SPEED:0 "Military Theory Research Speed"
 MOD_COUNTRY_UNITY_PRODUCES_MULT:0 "Unity Production"
"""

COUNCILORS = """
councilor_a = {
    leader_class = { commander }
    civic = civic_a
    modifier = {
        category_military_theory_research_speed_mult = 0.1
    }
    triggered_country_modifier = {
        potential = { is_at_war = yes }
        country_unity_produces_mult = 0.05
    }
    conditional_tooltip = "councilor_a_conditional_tooltip"
}

councilor_without_civic = {
    leader_class = { official }
    modifier = {
        country_unity_produces_mult = 0.01
    }
}
"""


class CouncilorTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        cls.temp = tempfile.TemporaryDirectory()
        game = Path(cls.temp.name)
        councilors = game / "common/governments/councilors/00_test_councilors.txt"
        councilors.parent.mkdir(parents=True)
        councilors.write_text(COUNCILORS, encoding="utf-8")
        civics = game / "common/governments/civics/00_test_civics.txt"
        civics.parent.mkdir(parents=True)
        civics.write_text("civic_a = { potential = { always = yes } }\n"
                          "civic_b = { potential = { always = yes } }\n", encoding="utf-8")
        path = game / "test_l_english.yml"
        path.write_text(COUNCILOR_LOCALISATION, encoding="utf-8")
        scripts = generate.Scripts(game)
        catalog = generate.PlannerCatalog(scripts)
        catalog.add_file(path, "test_l_english.yml", "mod")
        icons = SimpleNamespace(get=lambda *args, **kwargs: "", missing=[])
        entries = generate.Entries(catalog, icons, scripts, {})
        for civic in scripts.definitions("governments/civics", "civic").values():
            entries.add(civic)
        entries.add_councilors(scripts.definitions("governments/councilors", "councilor"))
        cls.entries = entries

    @classmethod
    def tearDownClass(cls) -> None:
        cls.temp.cleanup()

    def test_councilors_attach_to_the_civic_that_names_them(self) -> None:
        self.assertEqual(self.entries.entries["civic_a"]["councilors"], [{
            "id": "councilor_a",
            "name": "Military Theorist",
            "classes": ["Commander"],
            "script": [
                ["modifier", "=", [("category_military_theory_research_speed_mult", "=", "0.1")]],
                ["triggered_country_modifier", "=", [
                    ("potential", "=", [("is_at_war", "=", "yes")]),
                    ("country_unity_produces_mult", "=", "0.05"),
                ]],
            ],
            "conditionalTooltip": "Leader is qualified.",
        }])
        self.assertEqual(self.entries.modifier_names()["category_military_theory_research_speed_mult"],
                         "Military Theory Research Speed")
        self.assertNotIn("councilors", self.entries.entries["civic_b"])
        self.assertNotIn("councilor_without_civic",
                         [c["id"] for entry in self.entries.entries.values()
                          for c in entry.get("councilors", [])])


UNLOCK_LOCALISATION = """l_english:
 TEST_THRUSTERS:0 "Test Thrusters"
 TEST_SHIELD:0 "Test Shield"
 sm_test_starbase_building:0 "Test Starbase Building"
 sm_test_starbase_module:0 "Test Starbase Module"
 sm_order_starbase_building:0 "Order Building"
 sm_order_starbase_module:0 "Order Module"
 sm_typed_arkship:0 "Typed Arkship Module"
 sm_typed_orbital:0 "Typed Orbital Module"
 sm_typed_waystation:0 "Typed Waystation Module"
 test_zone:0 "Test Zone"
 tech_test_typed:0 "Typed Test Tech"
 tech_test_zone:0 "Typed Zone Tech"
 TECH_UNLOCK_ARKSHIP_MODULE:0 "§HUnlocks Arkship Module:§! $NAME$"
 TECH_UNLOCK_ORBITAL_MODULE:0 "§HUnlocks Orbital Ring Module:§! $NAME$"
 TECH_UNLOCK_WAYSTATION_MODULE:0 "§HUnlocks Waystation Module:§! $NAME$"
 TECH_UNLOCK_ZONE:0 "§HUnlocks Specialization:§! $NAME$"
 building_test_faculty:0 "Test Faculty"
 building_test_plain:0 "Test Plain Building"
 building_test_order:0 "Order Faculty"
 building_test_shown:0 "Test Shown Building"
 feature_unlock_test_feature:0 "Test Feature"
 test_corvette:0 "Test Corvette"
 test_megastructure:0 "Test Megastructure"
 hidden_corvette:0 "Hidden Corvette"
 TEST_EXTRA_THRUSTERS:0 "Test Extra Thrusters"
 TEST_HIDDEN_THRUSTERS:0 "Test Hidden Thrusters"
 building_test_prereqfor:0 "Prereq Building"
 building_test_hidden:0 "Hidden Building"
 tech_test_prereqfor:0 "Test PrereqFor Tech"
 tech_test_hidden:0 "Test Hidden Tech"
 TECH_UNLOCK_COMPONENT_LINE:0 "§HUnlocks Component:§!"
 TEST_PREREQ_TITLE:0 "$TECH_UNLOCK_COMPONENT_LINE$ Extra Component"
 TEST_PREREQ_DESC:0 "§HExtra Component§!\\nComponent description."
 TEST_CUSTOM_TITLE:0 "Unlocks Custom Thing"
 TEST_CUSTOM_DESC:0 "Custom description."
 TEST_SECOND_TITLE:0 "Unlocks Second Thing"
 TEST_HIDDEN_SHIP_TITLE:0 "Unlocks Hidden Ship"
 TEST_HIDDEN_SHIP_DESC:0 "Hidden ship description."
 TEST_HIDDEN_CUSTOM_TITLE:0 "Unlocks Hidden Custom"
 TEST_HIDDEN_CUSTOM_DESC:0 "Hidden custom description."
 test_army:0 "Test Army"
 edict_test_edict:0 "Test Edict"
 edict_test_covered_edict:0 "Test Edict"
 tech_test_edict_covered:0 "Test Covered Edict Tech"
 tech_test_edict_covered_effect:0 "§HUnlocks Edict:§! Test Edict"
 building_test_override:0 "Test Override Building"
 tech_test_override:0 "Test Override"
 test_decision:0 "Test Decision"
 policy_test_policy:0 "Test Policy"
 test_option:0 "Test Option"
 order_corvette:0 "Order Corvette"
 order_megastructure:0 "Order Megastructure"
 order_army:0 "Order Army"
 edict_order_edict:0 "Order Edict"
 order_decision:0 "Order Decision"
 policy_order_policy:0 "Order Policy"
 order_option:0 "Order Option"
 UNLOCKS_SHIP_TYPE:0 "Unlocks Ship Type"
 UNLOCKS_MEGASTRUCTURE:0 "Unlocks Megastructure"
 tech_test_component:0 "Test Component"
 tech_test_starbase:0 "Test Starbase"
 tech_test_multi:0 "Test Multi"
 tech_test_building:0 "Test Building"
 tech_test_feature:0 "Test Feature Tech"
 tech_test_order:0 "Test Order"
 tech_test_plain:0 "Test Plain"
 tech_test_ship:0 "Test Ship"
 tech_test_megastructure:0 "Test Megastructure Tech"
 tech_test_army:0 "Test Army Tech"
 tech_test_edict:0 "Test Edict Tech"
 tech_test_decision:0 "Test Decision Tech"
 tech_test_policy:0 "Test Policy Tech"
 TECH_UNLOCK_COMPONENT:0 "§HUnlocks Component:§! $NAME$"
 TECH_UNLOCK_SHIP:0 "§H$UNLOCKS_SHIP_TYPE$:§! $LIST$"
 TECH_UNLOCK_STARBASE_BUILDING:0 "§HUnlocks Starbase Building:§! $NAME$"
 TECH_UNLOCK_STARBASE_MODULE:0 "§HUnlocks Starbase Module:§! $NAME$"
 TECH_UNLOCK_ARMY:0 "§HUnlocks Army:§! $NAME$"
 TECH_UNLOCK_BUILDING:0 "§HUnlocks Building:§! $NAME$"
 TECH_UNLOCK_FEATURE:0 "§HUnlocks Feature:§! $NAME$"
 TECH_UNLOCK_EDICT:0 "§HUnlocks Edict:§! $NAME$"
 TECH_UNLOCK_DECISION:0 "§HUnlocks Decision:§! $NAME$"
 TECH_UNLOCK_POLICY_OPTION:1 "§HUnlocks Policy:§! $POLICY$ - $NAME$"
 TECH_UNLOCK_POLICY_GROUP:0 "§HUnlocks Policy:§! $NAME$"
 TECH_UNLOCK_MEGASTRUCTURE:1 "§H$UNLOCKS_MEGASTRUCTURE$:§! $NAME$"
"""

UNLOCK_FILES = {
    "component_templates/zz_test_components.txt": """
utility_component_template = {
    key = "TEST_THRUSTERS"
    prerequisites = { "tech_test_component" }
}
utility_component_template = {
    key = "TEST_SHIELD"
    prerequisites = { "tech_test_order" }
}
utility_component_template = {
    key = "TEST_EXTRA_THRUSTERS"
    prerequisites = { "tech_test_prereqfor" }
}
utility_component_template = {
    key = "TEST_HIDDEN_THRUSTERS"
    prerequisites = { "tech_test_hidden" }
}
""",
     "starbase_buildings/zz_test_starbase_buildings.txt": """
 test_starbase_building = {
     show_in_tech = "tech_test_starbase"
     show_in_tech = "tech_test_multi"
     show_tech_unlock_if = { is_gestalt = yes }
 }
order_starbase_building = {
    show_in_tech = "tech_test_order"
}
""",
    "starbase_modules/zz_test_starbase_modules.txt": """
test_starbase_module = {
    show_in_tech = "tech_test_starbase"
}
order_starbase_module = {
    show_in_tech = "tech_test_order"
}
typed_arkship = {
    starbase_type = arkship
    show_in_tech = "tech_test_typed"
}
typed_orbital = {
    starbase_type = orbital_ring
    show_in_tech = "tech_test_typed"
}
typed_waystation = {
    starbase_type = waystation
    show_in_tech = "tech_test_typed"
}
""",
    "zones/zz_test_zones.txt": """
test_zone = {
    show_in_tech = "tech_test_zone"
}
""",
    "buildings/zz_test_buildings.txt": """
building_test_faculty = {
    prerequisites = { "tech_test_building" }
    show_tech_unlock_if = {
        is_regular_empire = yes
        NOT = { has_valid_civic = civic_civil_education }
    }
}
 building_test_plain = {
     prerequisites = { "tech_test_building" }
 }
 building_test_order = {
     prerequisites = { "tech_test_order" }
     show_tech_unlock_if = { always = yes }
 }
 building_test_shown = {
     show_in_tech = tech_test_multi
 }
 building_test_prereqfor = {
     prerequisites = { "tech_test_prereqfor" }
 }
 building_test_hidden = {
     prerequisites = { "tech_test_hidden" }
 }
 building_test_override = {
     prerequisites = { "tech_test_override" }
     show_tech_unlock_if = { always = no }
 }
 """,
     "buildings/zzz_test_building_override.txt": """
 building_test_override = {
     prerequisites = { "tech_test_override" }
     show_tech_unlock_if = { always = yes }
 }
 """,
     "ship_sizes/zz_test_ship_sizes.txt": """
 test_corvette = {
     prerequisites = { "tech_test_ship" }
 }
 order_corvette = {
     prerequisites = { "tech_test_order" }
 }
 hidden_corvette = {
     prerequisites = { "tech_test_hidden" }
 }
 """,
     "megastructures/zz_test_megastructures.txt": """
 test_megastructure = {
     prerequisites = { "tech_test_megastructure" }
 }
 order_megastructure = {
     prerequisites = { "tech_test_order" }
 }
 """,
     "armies/zz_test_armies.txt": """
 test_army = {
     prerequisites = { "tech_test_army" }
 }
 order_army = {
     prerequisites = { "tech_test_order" }
 }
 """,
     "edicts/zz_test_edicts.txt": """
 test_edict = {
     prerequisites = { "tech_test_edict" }
 }
 test_covered_edict = {
     prerequisites = { "tech_test_edict_covered" }
 }
 order_edict = {
     prerequisites = { "tech_test_order" }
 }
 """,
     "decisions/zz_test_decisions.txt": """
 test_decision = {
     prerequisites = { "tech_test_decision" }
 }
 order_decision = {
     prerequisites = { "tech_test_order" }
 }
 """,
     "policies/zz_test_policies.txt": """
 test_policy = {
     option = {
         name = "test_option"
         prerequisites = { tech_test_policy }
     }
 }
 order_policy = {
     option = {
         name = "order_option"
         prerequisites = { tech_test_order }
     }
 }
 """,
     "technology/zz_test_tech.txt": """
  tech_test_component = { }
  tech_test_starbase = { }
  tech_test_multi = { }
  tech_test_building = { }
 tech_test_feature = { feature_flags = { unlock_test_feature } }
 tech_test_order = { feature_flags = { unlock_test_feature } }
 tech_test_plain = { }
 tech_test_ship = { }
 tech_test_megastructure = { }
 tech_test_army = { }
 tech_test_edict = { }
 tech_test_edict_covered = { }
 tech_test_decision = { }
  tech_test_override = { }
 tech_test_policy = { }
 tech_test_typed = { tier = 2 }
 tech_test_zone = { }
 tech_test_prereqfor = {
      prereqfor_desc = {
          component = {
              title = "TEST_PREREQ_TITLE"
              desc = "TEST_PREREQ_DESC"
          }
          custom = {
              title = "TEST_CUSTOM_TITLE"
              desc = "TEST_CUSTOM_DESC"
          }
      }
      prereqfor_desc = {
          custom = {
              title = "TEST_SECOND_TITLE"
          }
      }
  }
  tech_test_hidden = {
      prereqfor_desc = {
          hide_prereq_for_desc = component
          hide_prereq_for_desc = ship
          component = {
              title = "TEST_HIDDEN_COMPONENT_TITLE"
              desc = "TEST_HIDDEN_COMPONENT_DESC"
          }
          ship = {
              title = "TEST_HIDDEN_SHIP_TITLE"
              desc = "TEST_HIDDEN_SHIP_DESC"
          }
          custom = {
              title = "TEST_HIDDEN_CUSTOM_TITLE"
              desc = "TEST_HIDDEN_CUSTOM_DESC"
          }
      }
  }
 """,
}


class TechnologyUnlockTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        cls.temp = tempfile.TemporaryDirectory()
        game = Path(cls.temp.name)
        for relative, text in UNLOCK_FILES.items():
            path = game / "common" / relative
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_text(text, encoding="utf-8")
        path = game / "test_l_english.yml"
        path.write_text(UNLOCK_LOCALISATION, encoding="utf-8")
        scripts = generate.Scripts(game)
        catalog = generate.PlannerCatalog(scripts)
        catalog.add_file(path, "test_l_english.yml", "mod")
        icons = SimpleNamespace(get=lambda *args, **kwargs: "", missing=[])
        entries = generate.Entries(catalog, icons, scripts, {})
        technologies = scripts.definitions("technology", "technology")
        for item in technologies.values():
            entries.add(item)
        for item in scripts.definitions("buildings", "building").values():
            entries.add(item)
        generate.technology_unlocks(scripts, entries, technologies)
        cls.entries = entries

    @classmethod
    def tearDownClass(cls) -> None:
        cls.temp.cleanup()

    def test_a_component_prerequisite_lists_the_component_under_its_technology(self) -> None:
        self.assertEqual(self.entries.entries["tech_test_component"]["unlocks"], [{
            "heading": "Unlocks Component:",
            "name": "Test Thrusters",
        }])

    def test_a_starbase_show_in_tech_lists_its_building_then_its_module(self) -> None:
        self.assertEqual(self.entries.entries["tech_test_starbase"]["unlocks"], [
            {"heading": "Unlocks Starbase Building:", "name": "Test Starbase Building",
             "trigger": [("is_gestalt", "=", "yes")]},
            {"heading": "Unlocks Starbase Module:", "name": "Test Starbase Module"},
        ])

    def test_a_module_unlock_uses_its_starbase_type_heading(self) -> None:
        self.assertEqual(self.entries.entries["tech_test_typed"]["unlocks"], [
            {"heading": "Unlocks Arkship Module:", "name": "Typed Arkship Module"},
            {"heading": "Unlocks Orbital Ring Module:", "name": "Typed Orbital Module"},
            {"heading": "Unlocks Waystation Module:", "name": "Typed Waystation Module"},
        ])

    def test_a_zone_show_in_tech_lists_its_specialization(self) -> None:
        self.assertEqual(self.entries.entries["tech_test_zone"]["unlocks"], [{
            "heading": "Unlocks Specialization:",
            "name": "Test Zone",
        }])

    def test_a_technology_exports_its_tier(self) -> None:
        self.assertEqual(self.entries.entries["tech_test_typed"]["tier"], "2")

    def test_every_show_in_tech_line_lists_its_technology(self) -> None:
        self.assertEqual(self.entries.entries["tech_test_multi"]["unlocks"], [
            {"heading": "Unlocks Starbase Building:", "name": "Test Starbase Building",
             "trigger": [("is_gestalt", "=", "yes")]},
            {"heading": "Unlocks Building:", "name": "Test Shown Building", "id": "building_test_shown"},
        ])

    def test_a_building_prerequisite_links_the_building_with_or_without_show_tech_unlock_if(self) -> None:
        self.assertEqual(self.entries.entries["tech_test_building"]["unlocks"], [
            {"heading": "Unlocks Building:", "name": "Test Faculty", "id": "building_test_faculty",
             "trigger": [("is_regular_empire", "=", "yes"),
                         ("NOT", "=", [("has_valid_civic", "=", "civic_civil_education")])]},
            {"heading": "Unlocks Building:", "name": "Test Plain Building", "id": "building_test_plain"},
        ])

    def test_a_feature_flag_lists_its_feature_name(self) -> None:
        self.assertEqual(self.entries.entries["tech_test_feature"]["unlocks"], [{
            "heading": "Unlocks Feature:",
            "name": "Test Feature",
        }])

    def test_a_ship_size_prerequisite_lists_the_ship_type(self) -> None:
        self.assertEqual(self.entries.entries["tech_test_ship"]["unlocks"], [{
            "heading": "Unlocks Ship Type:",
            "name": "Test Corvette",
        }])

    def test_a_megastructure_prerequisite_lists_the_megastructure(self) -> None:
        self.assertEqual(self.entries.entries["tech_test_megastructure"]["unlocks"], [{
            "heading": "Unlocks Megastructure:",
            "name": "Test Megastructure",
        }])

    def test_an_army_prerequisite_lists_the_army(self) -> None:
        self.assertEqual(self.entries.entries["tech_test_army"]["unlocks"], [{
            "heading": "Unlocks Army:",
            "name": "Test Army",
        }])

    def test_an_edict_prerequisite_lists_the_edict(self) -> None:
        self.assertEqual(self.entries.entries["tech_test_edict"]["unlocks"], [{
            "heading": "Unlocks Edict:",
            "name": "Test Edict",
        }])

    def test_an_unlock_named_in_effect_text_is_not_listed_twice(self) -> None:
        self.assertEqual(self.entries.entries["tech_test_edict_covered"]["effects"],
                         "Unlocks Edict: Test Edict")
        self.assertNotIn("unlocks", self.entries.entries["tech_test_edict_covered"])

    def test_a_later_building_definition_replaces_the_earlier_unlock_row(self) -> None:
        self.assertEqual(self.entries.entries["tech_test_override"]["unlocks"], [{
            "heading": "Unlocks Building:",
            "name": "Test Override Building",
            "id": "building_test_override",
            "trigger": [("always", "=", "yes")],
        }])

    def test_a_prereqfor_desc_block_renders_its_title_description_and_order(self) -> None:
        self.assertEqual(self.entries.entries["tech_test_prereqfor"]["unlocks"], [
            {"heading": "Unlocks Component: Extra Component",
             "desc": "Extra Component\nComponent description."},
            {"heading": "Unlocks Custom Thing", "desc": "Custom description."},
            {"heading": "Unlocks Second Thing"},
            {"heading": "Unlocks Building:", "name": "Prereq Building",
             "id": "building_test_prereqfor"},
        ])

    def test_hide_prereq_for_desc_hides_default_and_typed_rows_but_keeps_custom(self) -> None:
        self.assertEqual(self.entries.entries["tech_test_hidden"]["unlocks"], [
            {"heading": "Unlocks Hidden Custom", "desc": "Hidden custom description."},
            {"heading": "Unlocks Building:", "name": "Hidden Building",
             "id": "building_test_hidden"},
        ])

    def test_a_decision_prerequisite_lists_the_decision(self) -> None:
        self.assertEqual(self.entries.entries["tech_test_decision"]["unlocks"], [{
            "heading": "Unlocks Decision:",
            "name": "Test Decision",
        }])

    def test_a_policy_option_prerequisite_lists_the_policy_and_option(self) -> None:
        self.assertEqual(self.entries.entries["tech_test_policy"]["unlocks"], [{
            "heading": "Unlocks Policy:",
            "name": "Test Policy - Test Option",
        }])

    def test_unlock_sources_render_in_the_game_order(self) -> None:
        self.assertEqual(self.entries.entries["tech_test_order"]["unlocks"], [
            {"heading": "Unlocks Component:", "name": "Test Shield"},
            {"heading": "Unlocks Ship Type:", "name": "Order Corvette"},
            {"heading": "Unlocks Starbase Building:", "name": "Order Building"},
            {"heading": "Unlocks Starbase Module:", "name": "Order Module"},
            {"heading": "Unlocks Army:", "name": "Order Army"},
            {"heading": "Unlocks Building:", "name": "Order Faculty", "id": "building_test_order",
             "trigger": [("always", "=", "yes")]},
            {"heading": "Unlocks Feature:", "name": "Test Feature"},
            {"heading": "Unlocks Edict:", "name": "Order Edict"},
            {"heading": "Unlocks Decision:", "name": "Order Decision"},
            {"heading": "Unlocks Policy:", "name": "Order Policy - Order Option"},
            {"heading": "Unlocks Megastructure:", "name": "Order Megastructure"},
        ])
        self.assertNotIn("unlocks", self.entries.entries["tech_test_plain"])


EFFECT_DECISIONS = """
decision_food_growth = {
    potential = { always = yes }
    effect = { add_modifier = { modifier = planet_food_boost days = 3600 } }
}
decision_remove_growth = {
    effect = { remove_modifier = planet_growth_discouraged }
}
decision_tooltip_only = {
    effect = { custom_tooltip = test_decision_tooltip }
}
decision_deposit = {
    effect = { add_deposit = d_project_cornucopia }
}
decision_conditional = {
    effect = {
        if = {
            limit = { has_civic = civic_a }
            custom_tooltip = test_if_tooltip
        }
        else_if = {
            limit = { has_civic = civic_b }
            add_modifier = { modifier = planet_growth_discouraged }
        }
        else = {
            custom_tooltip = test_else_tooltip
        }
    }
}
decision_hidden = {
    effect = {
        hidden_effect = {
            add_modifier = { modifier = planet_food_boost }
            destroy_colony = yes
            change_pc = pc_gaia
            change_planet_size = 1
        }
    }
}
decision_regulation = {
    effect = { add_default_planet_regulation_modifier = yes }
}
decision_destroy_colony = {
    effect = { destroy_colony = yes }
}
decision_change_class = {
    effect = { change_pc = pc_gaia }
}
decision_change_size = {
    effect = { change_planet_size = 1 }
}
decision_scripted = {
    effect = { clear_planet_meditation_decision = yes }
}
decision_random_situation = {
    effect = {
        random_situation = {
            limit = { current_situation_approach = approach_reorganize }
            change_situation_target = root
            set_situation_locked = no
            set_situation_approach = approach_encourage
        }
    }
}
decision_random_progress = {
    effect = {
        random_situation = {
            limit = { is_situation_type = paragon_origin_reformists_struggle }
            add_situation_progress = -8
        }
    }
}
"""

EFFECT_EDICTS = """
edict_hunker = {
    effect = { custom_tooltip = test_edict_tooltip }
}
edict_power = {
    effect = { custom_tooltip = test_edict_tooltip }
    triggered_country_modifier = {
        potential = { is_at_war = yes }
        custom_tooltip = test_modifier_tip
    }
}
"""

EFFECT_TRADITIONS = """
tr_test_adopt = {
    unlocks_agenda = agenda_conquer_nature
    triggered_modifier = {
        potential = { is_wilderness_empire = no }
        pop_housing_usage_mult = -0.10
    }
}
"""

EFFECT_STATIC_MODIFIERS = """
planet_food_boost = {
    icon = "gfx/icons/test.dds"
    icon_frame = 1
    logistic_growth_mult = 0.25
}
planet_growth_discouraged = {
    logistic_growth_mult = -0.75
}
planet_population_control = {
    custom_tooltip = test_stop_growth
    show_only_custom_tooltip = no
    planet_stability_add = -5
    planet_resettlement_unemployed_mult = 1.0
}
"""

EFFECT_DEPOSITS = """
d_project_cornucopia = {
    planet_modifier = {
        district_mining_max_add = 4
    }
}
"""

EFFECT_SCRIPTED_EFFECTS = """
clear_planet_meditation_decision = {
    remove_carrier_flag = decision_meditation_active
    if = {
        limit = { has_modifier = planet_meditation }
        remove_modifier = planet_meditation
    }
    if = {
        limit = { has_modifier = planet_meditation_mind }
        remove_modifier = planet_meditation_mind
    }
    if = {
        limit = { has_modifier = planet_meditation_body }
        remove_modifier = planet_meditation_body
    }
}
"""

EFFECT_SITUATIONS = """
leviathan_celebration_opportunity = {
    approach = {
        name = approach_reorganize
    }
    approach = {
        name = approach_encourage
        on_select = { custom_tooltip = test_approach_effect }
    }
}
paragon_origin_reformists_struggle = {}
"""

EFFECT_LOCALISATION = """l_english:
 ADD_MODIFIER:0 "$MODNAME|Y$ modifier added:\\n$EFFECT$\\n"
 ADD_MODIFIER_DAYS:2 "$MODNAME|Y$ modifier added for $TIME|Y$ $PERIOD$:\\n$EFFECT$\\n"
 REMOVE_MODIFIER:0 "$MODNAME|Y$ modifier removed\\n"
 DAYS:0 "days"
 YEARS:0 "Years"
 MONTHS:0 "months"
 ADD_DEPOSIT_EFFECT:1 "Add $DEPOSIT|Y$ to $PLANET|Y$\\n"
 REMOVE_DEPOSIT_EFFECT:1 "Remove $DEPOSIT|Y$ from $PLANET|Y$\\n"
 RANDOM_LIST_EFFECT:0 "One of $SIZE$ options will happen:\\n"
 RANDOM_EFFECT:0 "$CHANCE$% chance of "
 UNLOCKS_AGENDA:1 "Unlocks Agenda:"
 planet_food_boost:0 "Growth Encouraged"
 planet_growth_discouraged:0 "Growth Discouraged"
 planet_population_control:0 "Declared Population Controls"
 d_project_cornucopia:0 "Project Cornucopia"
 test_decision_tooltip:0 "500 Pops will move to this planet."
 test_if_tooltip:0 "When civic A."
 test_else_tooltip:0 "Otherwise."
 test_edict_tooltip:0 "Toggles a decision."
 test_stop_growth:0 "No Population Growth on Colony"
 test_modifier_tip:0 "Test modifier tip"
 MOD_LOGISTIC_GROWTH_MULT:0 "Pop Growth Speed"
 council_agenda_agenda_conquer_nature_name:0 "Conquer Nature"
 DESTROY_COLONY_EFFECT:1 "§RColony is destroyed§!\\n"
 CHANGE_PC_EFFECT:0 "Change planet class to $CLASS|Y$\\n"
 CHANGE_PLANET_SIZE:1 "Planet Size of $PLANET|Y$: $VALUE|Y$"
 CHANGE_SITUATION_TARGET_EFFECT: "Changes the target of $NAME|Y$ to $TARGET_NAME|Y$."
 SET_SITUATION_APPROACH_EFFECT:1 "Situation Approach is set to '$APPROACH|Y$'.\\nThis will have the following effects:\\n$EFFECTS$"
 effect_random_situation:0 "Random Active Situation"
 ADD_SITUATION_PROGRESS:0 "The $SITUATION|Y$ Situation advances by $AMOUNT|Y$"
 ADD_SITUATION_PROGRESS_NEGATIVE:0 "The $SITUATION|Y$ Situation recedes by $AMOUNT|Y$"
 pc_gaia:0 "Gaia World"
 planet_meditation:0 "Meditation"
 planet_meditation_mind:0 "$planet_meditation$"
 planet_meditation_body:0 "$planet_meditation$"
 approach_encourage:1 "Encourage it"
 leviathan_celebration_opportunity_type:0 "Leviathan Parade Opportunity"
 paragon_origin_reformists_struggle_type:0 "Reformists Demands"
 test_approach_effect:0 "Encourages the celebration."
"""


class EffectBlockTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        cls.temp = tempfile.TemporaryDirectory()
        game = Path(cls.temp.name)
        files = {
            "common/decisions/00_test_decisions.txt": EFFECT_DECISIONS,
            "common/edicts/00_test_edicts.txt": EFFECT_EDICTS,
            "common/traditions/00_test_traditions.txt": EFFECT_TRADITIONS,
            "common/static_modifiers/00_test_static_modifiers.txt": EFFECT_STATIC_MODIFIERS,
            "common/deposits/00_test_deposits.txt": EFFECT_DEPOSITS,
            "common/scripted_effects/00_test_effects.txt": EFFECT_SCRIPTED_EFFECTS,
            "common/situations/00_test_situations.txt": EFFECT_SITUATIONS,
        }
        for relative, text in files.items():
            path = game / relative
            path.parent.mkdir(parents=True)
            path.write_text(text, encoding="utf-8")
        path = game / "test_l_english.yml"
        path.write_text(EFFECT_LOCALISATION, encoding="utf-8")
        scripts = generate.Scripts(game)
        catalog = generate.PlannerCatalog(scripts)
        catalog.add_file(path, "test_l_english.yml", "mod")
        icons = SimpleNamespace(get=lambda *args, **kwargs: "", missing=[])
        entries = generate.Entries(catalog, icons, scripts, {})
        for folder, kind in (("decisions", "decision"), ("edicts", "edict"),
                             ("traditions", "tradition")):
            for item in scripts.definitions(folder, kind).values():
                entries.add(item)
        cls.entries = entries

    @classmethod
    def tearDownClass(cls) -> None:
        cls.temp.cleanup()

    def ops(self, identifier: str) -> list:
        return self.entries.entries[identifier]["effectOps"]

    def test_a_timed_add_modifier_exports_the_modifier_stats_and_duration(self) -> None:
        self.assertEqual(self.ops("decision_food_growth"), [{
            "kind": "modifier", "action": "add", "id": "planet_food_boost",
            "name": "Growth Encouraged",
            "heading": "Growth Encouraged modifier added for 3600 days:",
            "stats": [["logistic_growth_mult", "0.25"]],
        }])
        self.assertEqual(self.entries.modifier_names()["logistic_growth_mult"], "Pop Growth Speed")

    def test_a_custom_tooltip_in_an_effect_exports_its_game_text(self) -> None:
        self.assertEqual(self.ops("decision_tooltip_only"), [
            {"kind": "tooltip", "text": "500 Pops will move to this planet."},
        ])

    def test_removing_a_modifier_names_the_removed_modifier(self) -> None:
        self.assertEqual(self.ops("decision_remove_growth"), [{
            "kind": "modifier", "action": "remove", "id": "planet_growth_discouraged",
            "name": "Growth Discouraged",
            "heading": "Growth Discouraged modifier removed",
        }])

    def test_adding_a_deposit_names_the_deposit_and_its_planet_modifier(self) -> None:
        self.assertEqual(self.ops("decision_deposit"), [{
            "kind": "deposit", "action": "add", "id": "d_project_cornucopia",
            "name": "Project Cornucopia",
            "heading": "Add Project Cornucopia to this planet",
            "stats": [["district_mining_max_add", "4"]],
        }])

    def test_default_planet_regulation_resolves_to_its_static_modifier(self) -> None:
        self.assertEqual(self.ops("decision_regulation"), [{
            "kind": "modifier", "action": "add", "id": "planet_population_control",
            "name": "Declared Population Controls",
            "heading": "Declared Population Controls modifier added:",
            "stats": [["planet_stability_add", "-5"], ["planet_resettlement_unemployed_mult", "1.0"]],
            "tooltip": "No Population Growth on Colony",
        }])

    def test_if_else_branches_keep_their_effective_triggers(self) -> None:
        a, b = [("has_civic", "=", "civic_a")], [("has_civic", "=", "civic_b")]
        self.assertEqual(self.ops("decision_conditional")[0], {
            "kind": "tooltip", "text": "When civic A.", "when": [*a],
        })
        self.assertEqual(self.ops("decision_conditional")[1]["when"], [["NOT", "=", a], *b])
        self.assertEqual(self.ops("decision_conditional")[2]["when"],
                         [["NOT", "=", a], ["NOT", "=", b]])

    def test_a_hidden_effect_is_not_a_decision_effect(self) -> None:
        self.assertNotIn("effectOps", self.entries.entries["decision_hidden"])

    def test_destroy_colony_exports_the_game_effect_text(self) -> None:
        self.assertEqual(self.ops("decision_destroy_colony"), [
            {"kind": "tooltip", "text": "Colony is destroyed"},
        ])

    def test_change_pc_names_the_new_planet_class(self) -> None:
        self.assertEqual(self.ops("decision_change_class"), [
            {"kind": "tooltip", "text": "Change planet class to Gaia World"},
        ])

    def test_change_planet_size_uses_the_game_effect_text(self) -> None:
        self.assertEqual(self.ops("decision_change_size"), [
            {"kind": "tooltip", "text": "Planet Size of this planet: 1"},
        ])

    def test_a_scripted_effect_exports_its_visible_modifier_removals(self) -> None:
        self.assertEqual(self.ops("decision_scripted"), [
            {"kind": "modifier", "action": "remove", "id": "planet_meditation",
             "name": "Meditation", "heading": "Meditation modifier removed",
             "when": [("has_modifier", "=", "planet_meditation")]},
            {"kind": "modifier", "action": "remove", "id": "planet_meditation_mind",
             "name": "Meditation", "heading": "Meditation modifier removed",
             "when": [("has_modifier", "=", "planet_meditation_mind")]},
            {"kind": "modifier", "action": "remove", "id": "planet_meditation_body",
             "name": "Meditation", "heading": "Meditation modifier removed",
             "when": [("has_modifier", "=", "planet_meditation_body")]},
        ])

    def test_random_situation_exports_its_target_and_approach_lines(self) -> None:
        self.assertEqual(self.ops("decision_random_situation"), [
            {"kind": "tooltip", "text": "Random Active Situation"},
            {"kind": "tooltip", "text": "Changes the target of Leviathan Parade Opportunity to this planet."},
            {"kind": "tooltip", "text": "Situation Approach is set to 'Encourage it'.\n"
                                        "This will have the following effects:\nEncourages the celebration."},
        ])

    def test_random_situation_progress_names_the_situation(self) -> None:
        self.assertEqual(self.ops("decision_random_progress"), [
            {"kind": "tooltip", "text": "Random Active Situation"},
            {"kind": "tooltip", "text": "The Reformists Demands Situation recedes by 8"},
        ])

    def test_an_edict_effect_tooltip_is_exported(self) -> None:
        self.assertEqual(self.ops("edict_hunker"), [
            {"kind": "tooltip", "text": "Toggles a decision."},
        ])

    def test_a_tradition_agenda_unlock_names_the_agenda(self) -> None:
        self.assertEqual(self.entries.entries["tr_test_adopt"]["effects"],
                         "Unlocks Agenda: Conquer Nature")

    def test_triggered_modifier_custom_tooltips_are_built_for_non_civic_kinds(self) -> None:
        self.assertEqual(self.entries.entries["edict_power"]["modifierTips"],
                         {"test_modifier_tip": "Test modifier tip"})


GLOSSARY_LOCALISATION = """l_english:
 job_zz_hero:0 "Hero"
 job_zz_hero_plural:0 "Heroes"
 job_zz_hero_desc:0 "A hero job."
 concept_zz_hero:0 "$job_zz_hero$"
 concept_zz_hero_desc:0 "Heroes are the backbone of our society."
 concept_zz_stargazer:0 "Stargazers"
 concept_zz_stargazer_desc:0 "A species that watches the stars."
 trait_zz_alias:0 "Stargazer Trait"
 trait_zz_alias_desc:0 "This trait gazes at the stars."
 zz_civic_concept:0 "Concept Civic"
 zz_civic_concept_desc:0 "Shows ['concept_zz_hero'] in flavor."
 zz_civic_concept_effects:0 "Unlocks ['trait:trait_zz_alias'] and ['starbase_module:zz_solar_panel_network']."
 sm_zz_solar_panel_network:0 "Solar Panel Network"
 sm_zz_solar_panel_network_desc:0 "A network of solar panels in orbit."
 zz_civic_combo:0 "Combo Civic"
 zz_civic_combo_effects:0 "Can be combined with ['zz_tooltip_combo', $zz_combo_label$]."
 zz_combo_label:0 "Machine Cult"
 zz_tooltip_combo_desc:0 "When combined with Machine Cult, the civic gains extra effects."
 zz_civic_alias:0 "Alias Civic"
 zz_civic_alias_desc:0 "$zz_alias_outer$"
 zz_alias_outer:0 "$zz_alias_middle$"
 zz_alias_middle:0 "$zz_alias_inner$"
 zz_alias_inner:0 "Warning: ['concept_zz_hero'] matters during this phase.\\nA second sentence keeps the description long."
 zz_civic_plain:0 "Plain Civic"
 zz_civic_plain_effects:0 "Adds $zz_plain_ref$ effects."
 zz_plain_ref:0 "Plain Reference Text"
 zz_civic_swap:0 "Swap Civic"
 zz_civic_swap_desc:0 "A civic with a conditional swap."
 zz_swap_positive:0 "Positive swap line."
 zz_swap_negative:0 "Negative swap effect line."
 zz_civic_cost:0 "Cost Civic"
 zz_civic_cost_desc:0 "A civic with a drawback."
 zz_gain_list:0 "Can be combined with:\\n- Plain Civic"
 zz_loss:0 "Cannot enslave a ['concept_zz_hero']."
 zz_ethic_green:0 "Green Ethic"
 zz_ethic_green_desc:0 "A green ethic."
 zz_civic_tip:0 "Tip Civic"
 zz_civic_tip_desc:0 "A civic with a requirement text."
 zz_civic_tip_effects:0 "No extra effects."
 zz_tip_text:0 "Does NOT have a ['concept_zz_tip_group', Example Group] Civic"
 concept_zz_tip_group:0 "Example Group"
zz_civic_plural:0 "Plural Civic"
zz_civic_plural_effects:0 "Workers include $job_zz_hero_plural$ and produce $r_unity$."
 unity:0 "Unity"
r_unity:0 "Unity"
unity_desc:0 "A shared resource."
 MOD_ZZ_LINKED_STAT_MULT:0 "['concept_zz_tip_group', Example Group] Strength"
"""

GLOSSARY_CONCEPTS = """
concept_zz_hero = {}
concept_zz_stargazer = {
    alias = { trait_zz_alias }
}
"""

GLOSSARY_CIVICS = """
zz_civic_concept = { potential = { always = yes } }
zz_civic_combo = { potential = { always = yes } }
zz_civic_alias = { potential = { always = yes } }
zz_civic_cost = {
    potential = { always = yes }
    description = zz_gain_list
    negative_description = zz_loss
}
zz_civic_plain = { potential = { always = yes } }
zz_civic_plural = { potential = { always = yes } }
zz_civic_swap = {
    potential = { always = yes }
    swap_type = {
        trigger = { has_ethic = zz_ethic_green }
        description = zz_swap_positive
        negative_description = zz_swap_negative
    }
}
zz_civic_tip = {
    potential = { always = yes }
    possible = {
        civics = {
            NOR = {
                text = zz_tip_text
                value = civic_a
                value = civic_b
            }
        }
    }
    modifier = {
        zz_linked_stat_mult = 0.5
    }
}
"""

GLOSSARY_JOB = """
zz_hero = { category = specialist }
"""

GLOSSARY_ETHIC = """
zz_ethic_green = {
    potential = { always = yes }
    tags = { concept_zz_hero }
}
"""


class GlossaryLinkTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        cls.temp = tempfile.TemporaryDirectory()
        game = Path(cls.temp.name)
        files = {
            "common/game_concepts/00_test_concepts.txt": GLOSSARY_CONCEPTS,
            "common/governments/civics/00_test_civics.txt": GLOSSARY_CIVICS,
            "common/pop_jobs/00_test_jobs.txt": GLOSSARY_JOB,
            "common/ethics/00_test_ethics.txt": GLOSSARY_ETHIC,
            "common/strategic_resources/00_test_resources.txt": "unity = {}",
        }
        for relative, text in files.items():
            path = game / relative
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_text(text, encoding="utf-8")
        path = game / "test_l_english.yml"
        path.write_text(GLOSSARY_LOCALISATION, encoding="utf-8")
        scripts = generate.Scripts(game)
        catalog = generate.PlannerCatalog(scripts)
        catalog.add_file(path, "test_l_english.yml", "mod")
        icons = SimpleNamespace(get=lambda *args, **kwargs: "", concept=lambda *args, **kwargs: "", missing=[])
        entries = generate.Entries(catalog, icons, scripts, {})
        for folder, kind in (("pop_jobs", "job"), ("governments/civics", "civic"), ("ethics", "ethic")):
            for item in scripts.definitions(folder, kind).values():
                if item.id.startswith("zz_"):
                    entries.add(item)
        cls.entries = entries
        cls.glossary = entries.glossary()
        cls.terms = cls.glossary["terms"]
        entries.resolve_links(cls.terms)
        cls.wiki = generate.build_wiki(entries, cls.glossary, scripts, {}, [], [])

    @classmethod
    def tearDownClass(cls) -> None:
        cls.temp.cleanup()

    def test_a_referenced_concept_with_a_job_entry_gets_a_hidden_popup_term(self) -> None:
        self.assertEqual(self.terms["concept:zz_hero"]["name"], "Hero")
        self.assertEqual(self.terms["concept:zz_hero"]["desc"], "Heroes are the backbone of our society.")
        self.assertTrue(self.terms["concept:zz_hero"].get("glossaryOnly"))
        self.assertEqual(self.entries.entries["zz_hero"]["name"], "Hero")
        self.assertIn("⟦concept:zz_hero|Hero⟧", self.entries.entries["zz_civic_concept"]["desc"])

    def test_a_database_target_creates_its_own_popup_term_despite_a_concept_alias(self) -> None:
        self.assertEqual(self.terms["concept:trait_zz_alias"]["name"], "Stargazer Trait")
        self.assertIn("gazes at the stars", self.terms["concept:trait_zz_alias"]["desc"])
        self.assertIn("watches the stars", self.terms["concept:zz_stargazer"]["desc"])
        self.assertIn("⟦concept:trait_zz_alias|", self.entries.entries["zz_civic_concept"]["effects"])

    def test_a_prefixed_starbase_module_link_uses_its_sm_localisation(self) -> None:
        self.assertEqual(self.terms["concept:sm_zz_solar_panel_network"]["name"], "Solar Panel Network")
        self.assertEqual(self.terms["concept:sm_zz_solar_panel_network"]["desc"],
                         "A network of solar panels in orbit.")
        self.assertIn("⟦concept:sm_zz_solar_panel_network|", self.entries.entries["zz_civic_concept"]["effects"])

    def test_a_bracket_linked_localisation_combo_gets_a_hidden_popup_term(self) -> None:
        self.assertEqual(self.terms["concept:zz_tooltip_combo"]["name"], "Machine Cult")
        self.assertIn("gains extra effects", self.terms["concept:zz_tooltip_combo"]["desc"])
        self.assertIn("⟦concept:zz_tooltip_combo|Machine Cult⟧",
                      self.entries.entries["zz_civic_combo"]["effects"])

    def test_a_plain_loc_reference_does_not_become_a_hidden_popup_term(self) -> None:
        self.assertNotIn("concept:zz_plain_ref", self.terms)
        self.assertNotIn("⟦concept:zz_plain_ref", self.entries.entries["zz_civic_plain"]["effects"])
        self.assertIn("Plain Reference Text", self.entries.entries["zz_civic_plain"]["effects"])

    def test_a_short_alias_chain_keeps_links_from_the_underlying_tooltip(self) -> None:
        self.assertIn("⟦concept:zz_hero|Hero⟧", self.entries.entries["zz_civic_alias"]["desc"])

    def test_an_ethic_tags_block_links_its_tag_names_in_effects(self) -> None:
        self.assertIn("⟦zz_hero|Hero⟧", self.entries.entries["zz_ethic_green"]["effects"])

    def test_a_drawback_stands_apart_from_the_lists_above_it(self) -> None:
        entry = self.entries.entries["zz_civic_cost"]
        loss = "Cannot enslave a ⟦concept:zz_hero|Hero⟧."
        self.assertEqual(entry["drawbacks"], loss)
        self.assertEqual(entry["effects"], f"Can be combined with:\n- Plain Civic\n\n{loss}")

    def test_a_swap_type_includes_its_negative_description(self) -> None:
        texts = [item["text"] for item in self.entries.entries["zz_civic_swap"]["triggeredDescs"]]
        self.assertEqual(texts, ["Positive swap line.", "Negative swap effect line."])

    def test_a_requirement_block_text_key_gets_a_resolved_concept_link(self) -> None:
        self.assertIn("⟦concept:zz_tip_group|Example Group⟧",
                      self.entries.requirement_texts["zz_tip_text"])
        self.assertIn("concept:zz_tip_group", self.terms)

    def test_a_modifier_name_keeps_its_concept_link(self) -> None:
        self.assertIn("⟦concept:zz_tip_group|Example Group⟧ Strength",
                      self.entries.modifier_links["zz_linked_stat_mult"])

    def test_a_plural_job_token_links_to_the_job_entry(self) -> None:
        self.assertIn("⟦zz_hero|Heroes⟧",
                      self.entries.entries["zz_civic_plural"]["effects"])

    def test_a_resource_token_links_to_the_resource_term(self) -> None:
        self.assertIn("⟦resource:unity|Unity⟧",
                      self.entries.entries["zz_civic_plural"]["effects"])

    def test_the_wiki_export_carries_visible_entries_and_reference_terms(self) -> None:
        export = self.wiki
        entry = export["entries"]["zz_civic_plural"]
        self.assertEqual(entry["kind"], "civic")
        self.assertEqual(entry["types"], ["standard", "corporate", "hive", "machine"])
        self.assertIn("⟦zz_hero|Heroes⟧ and produce ⟦resource:unity|Unity⟧",
                      " ".join(line["text"] for line in entry["summary"]))
        resource = export["entries"]["resource:unity"]
        self.assertEqual((resource["kind"], resource["category"]), ("resource", "Unity"))
        self.assertEqual(export["entries"]["concept:zz_hero"]["kind"], "concept")
        self.assertEqual([c["kind"] for c in export["categories"]],
                         ["civic", "origin", "ethic", "authority", "government", "tradition",
                          "job", "building", "technology", "policy", "decision", "edict",
                          "trait", "resource", "concept"])


BUILDING_POPUP_LOCALISATION = """l_english:
 building_zz_lab:0 "Test Lab"
 building_zz_lab_desc:0 "A test lab."
 building_zz_lab_desc_alt:0 "Alternate lab."
 job_zz_physicist:0 "Test Physicist"
 job_zz_physicist_plural:0 "Test Physicists"
"""


class BuildingPopupDataTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        cls.temp = tempfile.TemporaryDirectory()
        game = Path(cls.temp.name)
        files = {
            "common/buildings/zz_test_buildings.txt": """
building_zz_lab = {
    base_buildtime = 360
    resources = {
        cost = { minerals = 400 }
    }
    desc = {
        trigger = { owner = { has_ethic = ethic_industrial } }
        text = building_zz_lab_desc_alt
    }
}
""",
            "common/pop_jobs/zz_test_jobs.txt": """
zz_physicist = {
    category = specialist
    resources = {
        produces = { physics_research = 3 }
        upkeep = { consumer_goods = 1.5 }
    }
}
""",
        }
        for relative, text in files.items():
            path = game / relative
            path.parent.mkdir(parents=True)
            path.write_text(text, encoding="utf-8")
        path = game / "test_l_english.yml"
        path.write_text(BUILDING_POPUP_LOCALISATION, encoding="utf-8")
        scripts = generate.Scripts(game)
        catalog = generate.PlannerCatalog(scripts)
        catalog.add_file(path, "test_l_english.yml", "mod")
        icons = SimpleNamespace(get=lambda *args, **kwargs: "", missing=[])
        entries = generate.Entries(catalog, icons, scripts, {})
        for folder, kind in (("buildings", "building"), ("pop_jobs", "job")):
            for item in scripts.definitions(folder, kind).values():
                entries.add(item)
        cls.entries = entries

    @classmethod
    def tearDownClass(cls) -> None:
        cls.temp.cleanup()

    def test_a_building_exports_its_base_build_time(self) -> None:
        self.assertEqual(self.entries.entries["building_zz_lab"]["buildTime"], "360")

    def test_a_job_exports_its_plural_name(self) -> None:
        self.assertEqual(self.entries.entries["zz_physicist"]["plural"], "Test Physicists")

    def test_a_building_desc_block_exports_a_conditional_description(self) -> None:
        self.assertEqual(self.entries.entries["building_zz_lab"]["triggeredDescs"], [{
            "text": "Alternate lab.",
            "trigger": [("owner", "=", [("has_ethic", "=", "ethic_industrial")])],
        }])


OBJECT_POPUP_LOCALISATION = """l_english:
 r_energy:0 "Energy Credits"
 r_alloys:0 "Alloys"
 r_unity:0 "Unity"
 COST_COLON:0 "Cost:"
 PRODUCES_RESOURCES:0 "Produces: "
 UPKEEP:0 "Upkeep"
 BASE_TIME_VALUE:0 "Base Time: $VALUE|Y$"
 STARBASE_COMPONENT_MAX_CAPACITY:0 "Station Limit: §Y$VALUE$§!"
 SYSTEM_MODIFIER_TITLE:0 "§E$SYSTEM_MODIFIER$:§!"
 SYSTEM_MODIFIER:0 "System Modifiers"
 sm_test_module:0 "Test Module"
 sm_test_module_desc:0 "Module description."
 sm_test_building:0 "Test Building"
 sm_test_building_desc:0 "Building description."
 sm_test_building_tooltip:0 "Module Output:\\n Mining Stations Output: §G+10%§!"
 mod_station_gatherers_produces_mult:0 "Resources Produced from Mining Stations"
 test_option:0 "Test Option"
 test_option_desc:0 "Option description."
 mod_country_consumer_goods_produces_mult:0 "Monthly Consumer Goods"
 mod_country_alloys_produces_mult:0 "Monthly Alloys"
 leader_trait_test_leader:0 "Test Leader Trait"
 leader_trait_test_leader_desc:0 "Leader trait description."
 concept_leader_trait:0 "Leader Trait"
 EMPIRE_EFFECTS_TXT:0 "§YEmpire§! §EEffects As§! §YCouncilor§!"
 mod_enemy_ship_destroyed_energy_add:0 "$r_energy$$PER_5_NAVAL_CAP_TXT$"
 PER_5_NAVAL_CAP_TXT:0 " per §Y5§! §HNaval Capacity§! of the destroyed ship"
 trait_test_infernal:0 "Test Infernal"
 trait_test_infernal_desc:0 "Infernal description."
 test_infernal_effects:0 "Volcanic World Habitability: §G+20%§!"
 SPECIES_TRAIT_CATEGORY_HEADER:0 "§HTrait Categories§!\\nThis trait belongs to the following categories:"
 TEST_TRAIT_CATEGORY:0 "Test Species Traits"
 test_scavenger_modifier:0 "Test Scavenger"
 test_scavenger_modifier_desc:0 "Scavenger description."
 mod_job_broken_shackles_scavenger_per_pop:0 "§G+1§! Scavenger Job per $VALUE$ Pops"
 test_all_tooltip:0 "Leader ['leader_trait:leader_trait_test_leader'], infernal ['trait:trait_test_infernal'], module ['starbase_module:test_module'], building ['starbase_building:test_building'], scavenger ['modifier:test_scavenger_modifier'], policy ['policy:test_policy:test_option']."
"""


class ObjectPopupDataTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        cls.temp = tempfile.TemporaryDirectory()
        game = Path(cls.temp.name)
        files = {
            "common/starbase_modules/zz_test_starbase_modules.txt": """
test_module = {
    construction_days = 180
    resources = {
        cost = { alloys = 25 }
        produces = { energy = 5 }
        produces = {
            trigger = { always = yes }
            energy = 6
        }
    }
    system_modifier = { station_gatherers_produces_mult = 0.15 }
}
""",
            "common/starbase_buildings/zz_test_starbase_buildings.txt": """
test_building = {
    construction_days = 360
    resources = {
        cost = { alloys = 100 }
        produces = { unity = 10 }
        upkeep = { energy = 3 }
    }
    custom_tooltip = sm_test_building_tooltip
}
""",
            "common/policies/zz_test_policies.txt": """
test_policy = {
    option = {
        name = "test_option"
        modifier = {
            country_consumer_goods_produces_mult = 0.25
            country_alloys_produces_mult = -0.25
        }
    }
}
""",
            "common/traits/zz_test_popup_traits.txt": """
leader_trait_test_leader = {
    councilor_modifier = { enemy_ship_destroyed_energy_add = 25 }
}
trait_test_infernal = {
    custom_tooltip = test_infernal_effects
    localized_tags = { TEST_TRAIT_CATEGORY }
}
""",
            "common/static_modifiers/zz_test_popup_modifiers.txt": """
test_scavenger_modifier = { job_broken_shackles_scavenger_per_pop = 0.08 }
""",
        }
        for relative, text in files.items():
            path = game / relative
            path.parent.mkdir(parents=True)
            path.write_text(text, encoding="utf-8")
        path = game / "test_l_english.yml"
        path.write_text(OBJECT_POPUP_LOCALISATION, encoding="utf-8")
        scripts = generate.Scripts(game)
        catalog = generate.PlannerCatalog(scripts)
        catalog.add_file(path, "test_l_english.yml", "mod")
        icons = SimpleNamespace(get=lambda *args, **kwargs: "", concept=lambda *args, **kwargs: "", missing=[])
        entries = generate.Entries(catalog, icons, scripts, {})
        entries.entries["civic_test"] = {
            "id": "civic_test", "kind": "civic", "name": "Test",
            "desc": entries.linked("test_all_tooltip"), "effects": "",
        }
        cls.terms = entries.glossary()["terms"]

    @classmethod
    def tearDownClass(cls) -> None:
        cls.temp.cleanup()

    def test_a_starbase_module_popup_lists_its_cost_time_output_and_system_modifiers(self) -> None:
        self.assertEqual(self.terms["concept:sm_test_module"]["desc"],
                         "Module description.\n\n"
                         "Cost: Alloys 25\n"
                         "Base Time: 180\n"
                         "Produces: Energy Credits 5.00\n"
                         "System Modifiers:\n"
                         "Resources Produced from Mining Stations: +15%")

    def test_a_starbase_building_popup_lists_station_limit_resources_and_tooltip(self) -> None:
        self.assertEqual(self.terms["concept:sm_test_building"]["desc"],
                         "Station Limit: 1\n\n"
                         "Building description.\n\n"
                         "Cost: Alloys 100\n"
                         "Base Time: 360\n"
                         "Produces: Unity 10.00\n"
                         "Upkeep: Energy Credits 3.00\n"
                         "Module Output:\n"
                         "Mining Stations Output: +10%")

    def test_a_policy_option_popup_lists_its_modifier_lines_after_the_description(self) -> None:
        self.assertEqual(self.terms["concept:test_option"]["desc"],
                         "Option description.\n\n"
                         "Monthly Consumer Goods: +25%\n"
                         "Monthly Alloys: -25%")

    def test_a_leader_trait_popup_lists_its_councilor_effects(self) -> None:
        self.assertEqual(self.terms["concept:leader_trait_test_leader"]["desc"],
                         "- Leader Trait: Empire Effects As Councilor\n"
                         "- Energy Credits per 5 Naval Capacity of the destroyed ship: +25\n\n"
                         "Leader trait description.")

    def test_a_trait_popup_lists_its_top_level_custom_tooltip(self) -> None:
        self.assertIn("- Volcanic World Habitability: +20%",
                      self.terms["concept:trait_test_infernal"]["desc"])

    def test_a_trait_popup_lists_its_localized_categories(self) -> None:
        desc = self.terms["concept:trait_test_infernal"]["desc"]
        self.assertIn("- ⟦?Trait Categories⟧", desc)
        self.assertIn("- This trait belongs to the following categories:", desc)
        self.assertIn("- Test Species Traits", desc)

    def test_a_planet_modifier_per_pop_line_uses_the_mod_text(self) -> None:
        self.assertEqual(self.terms["concept:test_scavenger_modifier"]["desc"],
                         "- +1 Scavenger Job per 12 Pops\n\nScavenger description.")


EDICT_POPUP_LOCALISATION = """l_english:
 edict_test_edict:0 "Test Edict"
 edict_test_edict_desc:0 "First description."
 edict_test_edict_desc:0 "Second description."
 EDICT_LASTS:0 "Lasts $VALUE$"
 UNTIL_CANCELLED:0 "Until Cancelled"
"""


class EdictPopupDataTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        cls.temp = tempfile.TemporaryDirectory()
        game = Path(cls.temp.name)
        path = game / "common/edicts/zz_test_edicts.txt"
        path.parent.mkdir(parents=True)
        path.write_text("test_edict = {\n    length = -1\n}\n", encoding="utf-8")
        loc = game / "test_l_english.yml"
        loc.write_text(EDICT_POPUP_LOCALISATION, encoding="utf-8")
        scripts = generate.Scripts(game)
        catalog = generate.PlannerCatalog(scripts)
        catalog.add_file(loc, "test_l_english.yml", "mod")
        icons = SimpleNamespace(get=lambda *args, **kwargs: "", missing=[])
        entries = generate.Entries(catalog, icons, scripts, {})
        for item in scripts.definitions("edicts", "edict").values():
            entries.add(item)
        cls.entries = entries

    @classmethod
    def tearDownClass(cls) -> None:
        cls.temp.cleanup()

    def test_an_unlimited_edict_keeps_the_first_description_and_lasts_until_cancelled(self) -> None:
        entry = self.entries.entries["test_edict"]
        self.assertEqual(entry["desc"], "First description.")
        self.assertEqual(entry["lasts"], "Lasts Until Cancelled")


class LoadOrderTests(unittest.TestCase):
    """Vanilla plus one playset mod, read with the game's override rules."""

    def setUp(self) -> None:
        temporary = tempfile.TemporaryDirectory()
        self.addCleanup(temporary.cleanup)
        self.game = Path(temporary.name) / "game"
        self.mod = Path(temporary.name) / "mod"

    def write(self, root: Path, relative: str, text: str) -> None:
        path = root / relative
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(text, encoding="utf-8")

    def scripts(self) -> generate.Scripts:
        return generate.Scripts(self.game, [Mod("Test Mod", "", self.mod / "test.mod", self.mod)])

    def test_a_key_keeps_the_definition_from_the_file_that_loads_last(self) -> None:
        self.write(self.game, "common/governments/civics/01_civics.txt", "civic_a = { rank = 1 }\ncivic_b = { rank = 1 }\n")
        self.write(self.mod, "common/governments/civics/00_civics.txt", "civic_a = { rank = 2 }\n")
        self.write(self.mod, "common/governments/civics/02_civics.txt", "civic_b = { rank = 2 }\n")

        civics = self.scripts().definitions("governments/civics", "civic")

        self.assertEqual(
            {key: (civic.block.first_scalar("rank"), civic.source.path) for key, civic in civics.items()},
            {"civic_a": ("1", "vanilla:common/governments/civics/01_civics.txt"),
             "civic_b": ("2", "Test Mod:common/governments/civics/02_civics.txt")},
        )

    def test_an_authority_keeps_its_first_definition(self) -> None:
        self.write(self.game, "common/governments/authorities/00_authorities.txt", "auth_a = { rank = 1 }\n")
        self.write(self.mod, "common/governments/authorities/01_authorities.txt", "auth_a = { rank = 2 }\n")

        authorities = self.scripts().definitions("governments/authorities", "authority")

        self.assertEqual(authorities["auth_a"].block.first_scalar("rank"), "1")

    def test_a_scripted_variable_keeps_its_first_value(self) -> None:
        self.write(self.game, "common/scripted_variables/00_variables.txt", "@rank = 1\n")
        self.write(self.mod, "common/scripted_variables/01_variables.txt", "@rank = 2\n")
        self.write(self.mod, "common/governments/civics/00_civics.txt", "civic_a = { rank = @rank }\n")

        civics = self.scripts().definitions("governments/civics", "civic")

        self.assertEqual(civics["civic_a"].block.first_scalar("rank"), "1")

    def test_inline_script_missing_parameters_keep_literal_tokens(self) -> None:
        self.write(self.mod, "common/inline_scripts/test_missing.txt",
                   "present = $given$\nmissing = $absent$\n")
        self.write(self.mod, "common/buildings/00_test.txt",
                   "building_missing = {\n"
                   "    inline_script = { script = test_missing given = ok }\n"
                   "}\n")
        scripts = self.scripts()

        building = scripts.definitions("buildings", "building")["building_missing"]

        self.assertEqual(generate.triples(building.block),
                         [("present", "=", "ok"), ("missing", "=", "$absent$")])
        self.assertEqual(scripts.warnings, [])

    def test_inline_script_duplicate_parameters_replace_in_call_order(self) -> None:
        self.write(self.mod, "common/inline_scripts/test_wrapper.txt",
                   "inline_script = {\n"
                   "    script = test_parts\n"
                   "    add = \"$mode$\"\n"
                   "    mode = example_mode\n"
                   "    condition = \"$condition$\"\n"
                   "    condition = \"\"\n"
                   "}\n")
        self.write(self.mod, "common/inline_scripts/test_parts.txt",
                   "add = $add$\n"
                   "condition = \"before $condition$ after\"\n")
        self.write(self.mod, "common/buildings/00_test.txt",
                   "building_order = {\n"
                   "    inline_script = { script = test_wrapper condition = \"actual = yes\" }\n"
                   "}\n")
        scripts = self.scripts()

        building = scripts.definitions("buildings", "building")["building_order"]

        self.assertEqual(generate.triples(building.block), [
            ("add", "=", "example_mode"),
            ("condition", "=", "before actual = yes after"),
        ])
        self.assertEqual(scripts.warnings, [])

    def test_inline_script_parameters_resolve_before_nested_script_names(self) -> None:
        self.write(self.mod, "common/scripted_variables/00_variables.txt", "@hook_version = 1\n")
        self.write(self.mod, "common/inline_scripts/test_outer.txt",
                   "inline_script = { script = test_inner_$version$ }\n")
        self.write(self.mod, "common/inline_scripts/test_inner_1.txt", "selected = yes\n")
        self.write(self.mod, "common/buildings/00_test.txt",
                   "building_named = {\n"
                   "    inline_script = { script = test_outer version = @hook_version }\n"
                   "}\n")
        scripts = self.scripts()

        building = scripts.definitions("buildings", "building")["building_named"]

        self.assertEqual(building.block.first_scalar("selected"), "yes")
        self.assertEqual(scripts.warnings, [])

    def test_scripted_trigger_optional_blocks_drop_without_call_parameters(self) -> None:
        self.write(self.mod, "common/scripted_triggers/00_test.txt",
                   "trigger_optional = {\n"
                   "    [[OPTIONAL]\n"
                   "        optional_check = yes\n"
                   "    ]\n"
                   "    [[!FALLBACK]\n"
                   "        fallback_check = yes\n"
                   "    ]\n"
                   "    always = yes\n"
                   "}\n")
        scripts = self.scripts()

        trigger = scripts.definitions("scripted_triggers", "trigger")["trigger_optional"]

        self.assertEqual(generate.triples(trigger.block),
                         [("fallback_check", "=", "yes"), ("always", "=", "yes")])
        self.assertEqual(scripts.warnings, [])

    def test_scripted_trigger_parameter_defaults_apply_without_call_parameters(self) -> None:
        self.write(self.mod, "common/scripted_triggers/00_test.txt",
                   "trigger_default = { has_global_flag = crisis_stage_$STAGE|1$ }\n")
        scripts = self.scripts()

        trigger = scripts.definitions("scripted_triggers", "trigger")["trigger_default"]

        self.assertEqual(trigger.block.first_scalar("has_global_flag"), "crisis_stage_1")

    def test_inline_math_resolves_scripted_variables_first_in_wins_and_file_local(self) -> None:
        self.write(self.game, "common/scripted_variables/00_variables.txt", "@base = 100\n")
        self.write(self.mod, "common/scripted_variables/01_variables.txt",
                   "@base = 200\n@ratio = 0.5\n")
        self.write(self.mod, "common/buildings/00_math.txt",
                   "@local = 4\n"
                   "building_math = {\n"
                   "    scaled = @[ base * ratio + local ]\n"
                   "}\n")
        scripts = self.scripts()

        building = scripts.definitions("buildings", "building")["building_math"]

        self.assertEqual(building.block.first_scalar("scaled"), "54")
        self.assertEqual(scripts.warnings, [])

    def test_inline_script_math_evaluates_after_parameter_substitution(self) -> None:
        self.write(self.game, "common/scripted_variables/00_variables.txt", "@factor = 2\n")
        self.write(self.mod, "common/inline_scripts/test_scaled.txt",
                   "scaled = @[ $amount$ * factor ]\n")
        self.write(self.mod, "common/buildings/00_test.txt",
                   "building_scaled = {\n"
                   "    inline_script = { script = test_scaled amount = 3 }\n"
                   "}\n")
        scripts = self.scripts()

        building = scripts.definitions("buildings", "building")["building_scaled"]

        self.assertEqual(building.block.first_scalar("scaled"), "6")
        self.assertEqual(scripts.warnings, [])

    def test_string_scripted_variables_resolve_across_playset_layers(self) -> None:
        self.write(self.game, "common/scripted_variables/00_variables.txt", "@flag = game_flag\n")
        self.write(self.mod, "common/scripted_variables/01_variables.txt",
                   "@flag = mod_flag\n@mod_only = mod_value\n")
        self.write(self.mod, "common/buildings/00_text.txt",
                   "building_text = {\n"
                   "    flag = @flag\n"
                   "    other = @mod_only\n"
                   "}\n")
        scripts = self.scripts()

        building = scripts.definitions("buildings", "building")["building_text"]

        self.assertEqual(generate.triples(building.block),
                         [("flag", "=", "game_flag"), ("other", "=", "mod_value")])
        self.assertEqual(scripts.warnings, [])

    def test_local_string_scripted_variable_resolves_in_its_file(self) -> None:
        self.write(self.mod, "common/buildings/00_local.txt",
                   "@flag = local_flag\n"
                   "building_local = {\n"
                   "    flag = @flag\n"
                   "}\n")
        scripts = self.scripts()

        building = scripts.definitions("buildings", "building")["building_local"]

        self.assertEqual(building.block.first_scalar("flag"), "local_flag")
        self.assertEqual(scripts.warnings, [])

    def test_unknown_variables_and_expressions_stay_warnings(self) -> None:
        self.write(self.mod, "common/buildings/00_unknown.txt",
                   "building_unknown = {\n"
                   "    flag = @unknown_flag\n"
                   "    scaled = @[ unknown_number + 1 ]\n"
                   "}\n")
        scripts = self.scripts()

        building = scripts.definitions("buildings", "building")["building_unknown"]

        self.assertEqual(generate.triples(building.block), [
            ("flag", "=", "@unknown_flag"),
            ("scaled", "=", "@[ unknown_number + 1 ]"),
        ])
        self.assertEqual(scripts.warnings, [
            f"{building.source.path}:3: Cannot resolve @[ unknown_number + 1 ]",
            f"{building.source.path}:2: Cannot resolve @unknown_flag",
        ])

    def test_a_scripted_loc_keeps_its_first_definition(self) -> None:
        self.write(self.game, "common/scripted_loc/00_loc.txt", "defined_text = { name = GetRank default = rank_first }\n")
        self.write(self.mod, "common/scripted_loc/01_loc.txt", "defined_text = { name = GetRank default = rank_second }\n")
        self.write(self.mod, "localisation/english/test_l_english.yml",
                   'l_english:\n rank_tooltip:0 "[GetRank]"\n rank_first:0 "First"\n rank_second:0 "Second"\n')
        scripts = self.scripts()
        catalog = generate.PlannerCatalog(scripts)
        catalog.add_game_files(scripts.files, "english")

        self.assertEqual(catalog.resolve_plain("rank_tooltip"), "First")


class OriginPictureTests(unittest.TestCase):
    def test_an_origin_exports_the_picture_its_sprite_names_and_a_pictureless_one_gets_the_fallback(self) -> None:
        with tempfile.TemporaryDirectory() as temp:
            game, planner = Path(temp) / "game", Path(temp) / "planner"
            textures = {"gfx/event_pictures/new_babylon.dds": (60, 20),
                        "gfx/event_pictures/origins/origin_x.dds": (220, 115),
                        "gfx/event_pictures/origins/origin_default.dds": (218, 114)}
            for relative, size in textures.items():
                path = game / relative
                path.parent.mkdir(parents=True, exist_ok=True)
                Image.new("RGBA", size, (200, 40, 40, 255)).save(path, format="PNG")
            sprites = game / "interface/origins.gfx"
            sprites.parent.mkdir(parents=True)
            sprites.write_text('spriteTypes = {\n'
                               ' spriteType = { name = "GFX_origin_x" texturefile = "gfx/event_pictures/origins/origin_x.dds" }\n'
                               ' spriteType = { name = "GFX_origin_fallback" texturefile = "gfx/event_pictures/origins/origin_default.dds" }\n'
                               '}\n', encoding="utf-8")
            planner.mkdir()
            scripts = generate.Scripts(game)
            with mock.patch.object(generate, "PLANNER", planner):
                icons = generate.Icons(scripts.files, [])
                shown = icons.picture("origin_x", generate.parse_text("picture = GFX_origin_x"))
                missing = icons.picture("origin_none", generate.parse_text("is_origin = yes"))
                unknown = icons.picture("origin_typo", generate.parse_text("picture = GFX_origin_typo"))
                icons.finish()
            self.assertEqual(shown, {"picture": "icons/origin_pictures/origin_x.webp"})
            self.assertEqual(missing, {"picture": "icons/origin_pictures/origin_default.webp", "pictureFallback": True})
            self.assertEqual(unknown, missing)
            self.assertEqual(icons.unresolved_pictures, ["origin_none", "origin_typo"])
            with Image.open(planner / "icons/origin_pictures/origin_x.webp") as image:
                self.assertEqual(image.size, (220, 115))


class OriginOrderTests(unittest.TestCase):
    def test_origins_are_numbered_in_definition_order_and_a_redefinition_keeps_its_place(self) -> None:
        with tempfile.TemporaryDirectory() as temp:
            game, mod = Path(temp) / "game", Path(temp) / "mod"
            folder = "common/governments/civics"
            for root, name, text in (
                (game, "00_origins.txt", "origin_first = { is_origin = yes }\ncivic_between = { }\n"
                                         "origin_second = { is_origin = yes }\norigin_third = { is_origin = yes }\n"),
                (mod, "99_mod_origins.txt", "origin_second = { is_origin = yes }\norigin_added = { is_origin = yes }\n"),
            ):
                (root / folder).mkdir(parents=True)
                (root / folder / name).write_text(text, encoding="utf-8")
            scripts = generate.Scripts(game, [Mod("Test Mod", "", mod / "test.mod", mod)])
            icons = SimpleNamespace(get=lambda *args, **kwargs: "", picture=lambda *args: {}, missing=[])
            entries = generate.Entries(generate.PlannerCatalog(scripts), icons, scripts, {})
            for item in scripts.definitions(folder.removeprefix("common/"), "civic").values():
                entries.add(item)
            order = {id: e["order"] for id, e in entries.entries.items() if e["kind"] == "origin"}
            self.assertEqual(order, {"origin_first": 0, "origin_second": 1, "origin_third": 2, "origin_added": 3})


TREE_GUI = """
containerWindowType = { name = "tree_12_12_tradition_1" position = { x = 96 y = 55 } }
containerWindowType = { name = "tree_12_12_tradition_2" position = { x = 166 y = 55 } }
containerWindowType = { name = "tree_12_12_tradition_3" position = { x = 61 y = 125 } }
containerWindowType = { name = "tree_12_12_tradition_4" position = { x = 131 y = 125 } }
containerWindowType = { name = "tree_12_12_tradition_5" position = { x = 201 y = 125 } }
"""

TREE_CATEGORIES = """
tradition_test = {
    tree_template = tree_12_12
    adoption_bonus = tr_test_adopt
    finish_bonus = tr_test_finish
    traditions = { tr_test_a tr_test_b tr_test_c tr_test_d tr_test_e }
    potential = { is_regular_empire = yes }
    desc = { trigger = { is_hive_empire = yes } text = tradition_test_hive_desc }
}
tradition_hidden = {
    adoption_bonus = tr_test_adopt
    finish_bonus = tr_test_finish
    traditions = { tr_test_a }
    potential = { always = no }
}
tradition_broken = {
    adoption_bonus = tr_test_adopt
    finish_bonus = tr_test_missing
    traditions = { tr_test_a }
}
"""

TREE_TRADITIONS = """
tr_test_adopt = { modifier = { country_edict_fund_add = 1 } }
tr_test_finish = { modifier = { country_resource_influence_add = 1 } }
tr_test_a = { modifier = { country_edict_fund_add = 1 } }
tr_test_b = { modifier = { country_edict_fund_add = 1 } }
tr_test_c = {
    possible = { has_tradition = tr_test_a }
    modifier = { country_edict_fund_add = 1 }
}
tr_test_d = {
    possible = { has_tradition = tr_test_a has_tradition = tr_test_b }
    modifier = { country_edict_fund_add = 1 }
}
tr_test_e = {
    possible = { has_tradition = tr_test_b }
    modifier = { country_edict_fund_add = 1 }
    tradition_swap = {
        name = tr_test_e_hive
        trigger = { is_hive_empire = yes }
        weight = { factor = 2 }
        inherit_effects = yes
    }
}
"""

TREE_LOCALISATION = """l_english:
 tradition_test:0 "Test Tree"
 tradition_test_hive_desc:0 "The swarm grows."
 tradition_test_desc:0 "The default text."
 tr_test_e:0 "Test E"
 tr_test_e_hive:0 "Test E Hive"
"""


class TraditionCategoryTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        cls.temp = tempfile.TemporaryDirectory()
        game = Path(cls.temp.name)
        for relative, text in {
            "common/tradition_categories/00_test.txt": TREE_CATEGORIES,
            "common/traditions/00_test.txt": TREE_TRADITIONS,
            "interface/topbar_traditions_view.gui": TREE_GUI,
        }.items():
            path = game / relative
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_text(text, encoding="utf-8")
        loc = game / "test_l_english.yml"
        loc.write_text(TREE_LOCALISATION, encoding="utf-8")
        cls.scripts = generate.Scripts(game)
        catalog = generate.PlannerCatalog(cls.scripts)
        catalog.add_file(loc, "test_l_english.yml", "mod")
        icons = SimpleNamespace(get=lambda *args, **kwargs: "", missing=[],
                                tradition_category=lambda identifier: f"icons/{identifier}.webp")
        cls.entries = generate.Entries(catalog, icons, cls.scripts, {})
        traditions = cls.scripts.definitions("traditions", "tradition")
        for item in traditions.values():
            cls.entries.add(item)
        for item in traditions.values():
            for index, swap in enumerate(item.block.all("tradition_swap"), 1):
                cls.entries.add_tradition_swap(item.id, swap.value, generate.source(swap), index)
        cls.categories = {c["id"]: c for c in generate.tradition_categories(cls.scripts, cls.entries, icons)}

    @classmethod
    def tearDownClass(cls) -> None:
        cls.temp.cleanup()

    def test_a_category_exports_its_name_icon_adoption_and_finish_traditions(self) -> None:
        tree = self.categories["tradition_test"]
        self.assertEqual((tree["name"], tree["icon"]), ("Test Tree", "icons/tradition_test.webp"))
        self.assertEqual((tree["adopt"], tree["finish"]), ("tr_test_adopt", "tr_test_finish"))

    def test_members_list_the_traditions_each_one_requires(self) -> None:
        members = {m["id"]: m["requires"] for m in self.categories["tradition_test"]["members"]}
        self.assertEqual(members, {
            "tr_test_a": [], "tr_test_b": [], "tr_test_c": ["tr_test_a"],
            "tr_test_d": ["tr_test_a", "tr_test_b"], "tr_test_e": ["tr_test_b"],
        })

    def test_members_sit_on_the_slots_of_the_screens_tree_template(self) -> None:
        # Half a tradition is 35 px wide and a row is 70 px tall, measured from the leftmost, topmost slot.
        slots = {m["id"]: (m["column"], m["row"]) for m in self.categories["tradition_test"]["members"]}
        self.assertEqual(slots, {"tr_test_a": (1, 0), "tr_test_b": (3, 0), "tr_test_c": (0, 1),
                                 "tr_test_d": (2, 1), "tr_test_e": (4, 1)})

    def test_a_tree_without_a_template_layers_its_members_by_prerequisite_depth(self) -> None:
        self.assertEqual(generate.layered_slots([[], [], [0], [0, 1], [1]]),
                         [(1, 0), (3, 0), (0, 1), (2, 1), (4, 1)])

    def test_descriptions_keep_their_empire_type_triggers(self) -> None:
        descs = self.categories["tradition_test"]["descs"]
        self.assertEqual(descs[0]["text"], "The swarm grows.")
        self.assertEqual(descs[0]["trigger"], [("is_hive_empire", "=", "yes")])
        self.assertEqual(descs[-1], {"text": "The default text.", "trigger": []})

    def test_the_availability_trigger_is_exported_and_an_unavailable_tree_is_hidden(self) -> None:
        self.assertEqual(self.categories["tradition_test"]["potential"], [("is_regular_empire", "=", "yes")])
        self.assertNotIn("hidden", self.categories["tradition_test"])
        self.assertTrue(self.categories["tradition_hidden"]["hidden"])

    def test_a_category_naming_an_unknown_tradition_is_skipped_with_a_warning(self) -> None:
        self.assertNotIn("tradition_broken", self.categories)
        self.assertTrue(any("tradition_broken" in w and "tr_test_missing" in w for w in self.scripts.warnings))

    def test_a_swap_becomes_a_variant_entry_linked_from_its_base(self) -> None:
        base = self.entries.entries["tr_test_e"]
        self.assertEqual(base["swaps"], ["tr_test_e--tr_test_e_hive"])
        variant = self.entries.entries["tr_test_e--tr_test_e_hive"]
        self.assertEqual((variant["kind"], variant["base"], variant["name"]), ("tradition_variant", "tr_test_e", "Test E Hive"))
        self.assertIn(("modifier", "=", [("country_edict_fund_add", "=", "1")]),
                      [tuple(row) for row in variant["script"]])


class DefinedTextAndParentheticalTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        with tempfile.TemporaryDirectory() as folder:
            game = Path(folder)
            scripted_loc = game / "common/scripted_loc/zz_planner_test_loc.txt"
            scripted_loc.parent.mkdir(parents=True)
            scripted_loc.write_text(
                "defined_text = {\n"
                "    name = FrameworldOutpostEmpireSizeModifier\n"
                "    default = frameworld_blank\n"
                "}\n",
                encoding="utf-8",
            )
            path = game / "test_l_english.yml"
            path.write_text(
                'l_english:\n'
                ' EMPIRE_SIZE:0 "Empire Size"\n'
                ' frameworld_blank:0 ""\n'
                ' MOD_EMPIRE_SIZE_COLONIES_MULT_ORIGINAL:0 "$EMPIRE_SIZE$ from Planets"\n'
                ' MOD_EMPIRE_SIZE_COLONIES_MULT:0 "$MOD_EMPIRE_SIZE_COLONIES_MULT_ORIGINAL$[frameworldoutpostEmpiresizeModifier]"\n'
                ' unity:0 "Unity"\n'
                ' r_unity:0 "Unity"\n'
                ' EDICT_DESC:0 "Empire Edicts spend resources such as §H$unity$§! (£unity£)."\n'
                ' job_test_priest:0 "Techno Priest"\n'
                ' mod_job_techno_priest_per_pop:0 "§G+1§! $job_test_priest$ Job per $VALUE$ Pops"\n'
                ' mod_job_machine_spirit_techno_priest_per_pop:0 "$mod_job_techno_priest_per_pop$"\n',
                encoding="utf-8",
            )
            cls.scripts = generate.Scripts(game)
            cls.catalog = generate.PlannerCatalog(cls.scripts)
            cls.catalog.add_file(path, "test_l_english.yml", "mod")

    def test_a_defined_text_reference_uses_its_default_branch(self) -> None:
        self.assertEqual(
            generate.modifier_names(self.catalog, {"empire_size_colonies_mult"}),
            {"empire_size_colonies_mult": "Empire Size from Planets"},
        )

    def test_an_edict_hint_does_not_repeat_a_resource_name(self) -> None:
        self.assertEqual(self.catalog.resolve_plain("EDICT_DESC"),
                         "Empire Edicts spend resources such as Unity.")

    def test_a_modifier_label_whose_reference_chain_has_a_value_placeholder_is_dropped(self) -> None:
        self.assertEqual(generate.modifier_names(self.catalog, {"job_machine_spirit_techno_priest_per_pop"}), {})


class PlayerCanMeetTests(unittest.TestCase):
    def test_an_undefined_tenet_makes_an_edict_unobtainable(self) -> None:
        tenets = frozenset({"tenet_propagandism_authoritarian"})
        undefined = [("has_active_tenet", "=", "tenet_propagandism_green")]
        defined = [("has_active_tenet", "=", "tenet_propagandism_authoritarian")]
        self.assertFalse(generate.player_can_meet(undefined, {}, tenets=tenets))
        self.assertIsNone(generate.player_can_meet(defined, {}, tenets=tenets))
        entry = {"kind": "edict", "script": [("potential", "=", undefined)]}
        self.assertTrue(generate.never_for_players(entry, {}, tenets=tenets))
        entry["script"] = [("potential", "=", defined)]
        self.assertFalse(generate.never_for_players(entry, {}, tenets=tenets))


class HiddenEntryTests(unittest.TestCase):
    def test_placeholder_and_unavailable_entries_stay_for_references_but_leave_the_catalog(self) -> None:
        with tempfile.TemporaryDirectory() as folder:
            game = Path(folder)
            definitions = game / "common/decisions/zz_planner_test_decisions.txt"
            definitions.parent.mkdir(parents=True)
            definitions.write_text(
                "decision_placeholder = { }\n"
                "decision_never = { potential = { always = no } }\n"
                "decision_shown = { potential = { always = yes } }\n"
                "decision_duplicate = { potential = { always = no } potential = { has_overlord_dlc = yes } }\n"
                "decision_raw = { }\n",
                encoding="utf-8",
            )
            path = game / "test_l_english.yml"
            path.write_text(
                'l_english:\n'
                ' decision_placeholder:0 "PLACEHOLDER THING"\n'
                ' decision_never:0 "Never Thing"\n'
                ' decision_shown:0 "Shown Thing"\n'
                ' decision_duplicate:0 "Duplicate Thing"\n'
                ' decision_raw:0 "decision_raw"\n',
                encoding="utf-8",
            )
            scripts = generate.Scripts(game)
            catalog = generate.PlannerCatalog(scripts)
            catalog.add_file(path, "test_l_english.yml", "mod")
            icons = SimpleNamespace(get=lambda *args, **kwargs: "", missing=[])
            entries = generate.Entries(catalog, icons, scripts, {})
            for item in scripts.definitions("decisions", "decision").values():
                entries.add(item)
            hidden = {identifier for identifier, entry in entries.entries.items() if entry.get("glossaryOnly")}
            self.assertEqual(hidden, {"decision_placeholder", "decision_never", "decision_raw"})
            self.assertEqual(entries.entries["decision_placeholder"]["name"], "PLACEHOLDER THING")
            self.assertNotIn("glossaryOnly", entries.entries["decision_shown"])
            self.assertNotIn("glossaryOnly", entries.entries["decision_duplicate"])


class IconFallbackTests(unittest.TestCase):
    def test_missing_icons_use_the_game_default_and_governments_use_authority_art(self) -> None:
        with tempfile.TemporaryDirectory() as temp:
            game, planner = Path(temp) / "game", Path(temp) / "planner"
            def art(relative: str) -> None:
                path = game / relative
                path.parent.mkdir(parents=True, exist_ok=True)
                Image.new("RGBA", (8, 8), (40, 80, 160, 255)).save(path, format="PNG")
            art("gfx/event_pictures/city_planet.dds")
            for name in ("trigger_yes", "trigger_no"):
                art(f"gfx/interface/icons/text_icons/{name}.dds")
            art("gfx/interface/icons/buildings/default.dds")
            art("gfx/interface/icons/governments/authorities/auth_democratic.dds")
            art("gfx/interface/icons/governments/authorities/unknown.dds")
            planner.mkdir()
            scripts = generate.Scripts(game)
            with mock.patch.object(generate, "PLANNER", planner):
                icons = generate.Icons(scripts.files, [])
                building = icons.get("building", "building_missing",
                                     generate.parse_text("potential = { always = yes }"))
                government = icons.government(
                    "gov_test", generate.parse_text("possible = { is_democratic_authority = yes }"))
                unknown = icons.government("gov_none", generate.parse_text("possible = { always = yes }"))
                icons.finish()
            self.assertEqual(building, "icons/buildings/default.webp")
            self.assertEqual(government, "icons/governments/authorities/auth_democratic.webp")
            self.assertEqual(unknown, "icons/governments/authorities/unknown.webp")
            self.assertEqual(icons.missing, [])


class HiddenResourceGlossaryTests(unittest.TestCase):
    def test_an_invisible_or_unnamed_resource_is_left_out_of_the_glossary(self) -> None:
        with tempfile.TemporaryDirectory() as folder:
            game = Path(folder)
            definitions = game / "common/strategic_resources/zz_planner_test_resources.txt"
            definitions.parent.mkdir(parents=True)
            definitions.write_text(
                "ai_unobtainium = {\n"
                "    category = other\n"
                "    visibility_prerequisite = { always = no }\n"
                "}\n"
                "sr_unnamed = { category = basic }\n"
                "sr_test = { category = basic }\n",
                encoding="utf-8",
            )
            path = game / "test_l_english.yml"
            path.write_text('l_english:\n r_test:0 "Test Resource"\n', encoding="utf-8")
            scripts = generate.Scripts(game)
            catalog = generate.PlannerCatalog(scripts)
            catalog.add_file(path, "test_l_english.yml", "mod")
            icons = SimpleNamespace(get=lambda *args, **kwargs: "", concept=lambda *args, **kwargs: "", missing=[])
            entries = generate.Entries(catalog, icons, scripts, {})
            terms = entries.glossary()["terms"]
            self.assertIn("resource:sr_test", terms)
            self.assertNotIn("resource:ai_unobtainium", terms)
            self.assertNotIn("resource:sr_unnamed", terms)


class TriggeredModifierKeyTests(unittest.TestCase):
    def test_a_triggered_modifier_tooltip_does_not_replace_the_entry_key(self) -> None:
        with tempfile.TemporaryDirectory() as folder:
            game = Path(folder)
            definitions = game / "common/buildings/zz_planner_test_buildings.txt"
            definitions.parent.mkdir(parents=True)
            definitions.write_text(
                "building_test_radio = {\n"
                "    triggered_modifier = {\n"
                "        custom_tooltip = building_test_radio_tip\n"
                "    }\n"
                "}\n",
                encoding="utf-8",
            )
            path = game / "test_l_english.yml"
            path.write_text(
                'l_english:\n'
                ' building_test_radio:0 "Test Radio"\n'
                ' building_test_radio_tip:0 "Test radio tip"\n',
                encoding="utf-8",
            )
            scripts = generate.Scripts(game)
            catalog = generate.PlannerCatalog(scripts)
            catalog.add_file(path, "test_l_english.yml", "mod")
            seen = []
            icons = SimpleNamespace(get=lambda kind, key, *args, **kwargs: seen.append((kind, key)) or "",
                                    missing=[])
            entries = generate.Entries(catalog, icons, scripts, {})
            for item in scripts.definitions("buildings", "building").values():
                entries.add(item)
            self.assertEqual(seen, [("building", "building_test_radio")])
            self.assertIn("building_test_radio", entries.entries)


JOB_SWAPS = """
triggered_planet_modifier = {
    potential = {
        exists = owner
        owner = { is_regular_empire = yes }
    }
    modifier = {
        job_clerk_add = $AMOUNT$
        job_physicist_add = $AMOUNT$
    }
}

triggered_planet_modifier = {
    potential = {
        exists = owner
        owner = { is_hive_empire = yes }
    }
    modifier = {
        job_hive_clerk_add = $AMOUNT$
        job_calculator_physicist_add = $AMOUNT$
    }
}

triggered_planet_modifier = {
    potential = {
        exists = owner
        owner = { is_machine_empire = yes }
    }
    modifier = {
        job_machine_clerk_add = $AMOUNT$
        job_calculator_physicist_add = $AMOUNT$
    }
}
"""


class SwapSummaryTests(unittest.TestCase):
    def test_duplicate_base_names_and_extra_condition_blocks_keep_scripted_values(self) -> None:
        resources = [["resources", "=", [
            ["produces", "=", [["trigger", "=", [["is_x", "=", "yes"]]], ["unity", "=", "2.5"]]],
            ["produces", "=", [["trigger", "=", [["is_x", "=", "yes"], ["extra", "=", "yes"]]],
                               ["unity", "=", "1"]]],
            ["upkeep", "=", [["trigger", "=", [["is_x", "=", "yes"]]], ["consumer_goods", "=", "1"]]],
        ]]]
        entries = {
            "soldier": {"kind": "job", "name": "Soldier", "script": resources},
            "primitive_soldier": {"kind": "job", "name": "Soldier", "script": resources},
            "soldier--educator": {"kind": "variant", "base": "soldier",
                                   "script": [["trigger", "=", [["is_x", "=", "yes"]]]]},
            "primitive_soldier--educator": {"kind": "variant", "base": "primitive_soldier",
                                             "script": [["trigger", "=", [["is_x", "=", "yes"]]]]},
        }
        terms = {"resource:unity": {"name": "Unity"},
                 "resource:consumer_goods": {"name": "Consumer Goods"}}
        self.assertEqual(generate.wiki_swap_summary("educator", entries, terms), [
            {"text": "Replaces ⟦soldier|Soldier⟧"},
            {"text": "Produces +2.5 ⟦resource:unity|Unity⟧"},
            {"text": "Costs +1 ⟦resource:consumer_goods|Consumer Goods⟧"},
        ])


class JobSwapTests(unittest.TestCase):
    def test_inline_job_scripts_map_regular_jobs_per_empire_type(self) -> None:
        with tempfile.TemporaryDirectory() as folder:
            game = Path(folder)
            path = game / "common/inline_scripts/jobs/test_add.txt"
            path.parent.mkdir(parents=True)
            path.write_text(JOB_SWAPS, encoding="utf-8")
            swaps = generate.job_swaps(generate.Scripts(game))
        self.assertEqual(swaps, {
            "hive": {"clerk": "hive_clerk", "physicist": "calculator_physicist"},
            "machine": {"clerk": "machine_clerk", "physicist": "calculator_physicist"},
            "regular": {},
        })

    def test_a_mod_inline_job_script_replaces_the_game_script(self) -> None:
        with tempfile.TemporaryDirectory() as folder:
            game, mod = Path(folder) / "game", Path(folder) / "mod"
            for root, clerk in ((game, "game_clerk"), (mod, "mod_clerk")):
                path = root / "common/inline_scripts/jobs/test_add.txt"
                path.parent.mkdir(parents=True)
                path.write_text(JOB_SWAPS.replace("hive_clerk", clerk), encoding="utf-8")
            scripts = generate.Scripts(game, [Mod("Test Mod", "", mod / "test.mod", mod)])
            swaps = generate.job_swaps(scripts)
        self.assertEqual(swaps["hive"], {"clerk": "mod_clerk", "physicist": "calculator_physicist"})


GAME_ROOT = Path(os.environ.get(
    "STELLARIS_GAME_ROOT", "C:/Program Files (x86)/Steam/steamapps/common/Stellaris"))


class InstalledPlaysetJobSwapTests(unittest.TestCase):
    def test_the_installed_playset_maps_the_clerk_to_the_logistics_drone(self) -> None:
        if not (GAME_ROOT / "common/inline_scripts/jobs/clerks_add.txt").is_file():
            self.skipTest("Stellaris is not installed at the default path")
        try:
            mods = read_playset()
        except PlaysetError as exc:
            self.skipTest(str(exc))
        swaps = generate.job_swaps(generate.Scripts(GAME_ROOT, mods))
        self.assertEqual(swaps["hive"]["clerk"], "logistics_drone")
        self.assertEqual(swaps["machine"]["clerk"], "logistics_drone")


class InstalledWikiExportTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        if not (GAME_ROOT / "common/pop_jobs").is_dir():
            raise unittest.SkipTest("Stellaris is not installed at the default path")
        try:
            mods = read_playset()
        except PlaysetError as exc:
            raise unittest.SkipTest(str(exc)) from exc
        wiki = generate.WikiGenerator(generate.PLANNER.parent, mods=mods, game_root=GAME_ROOT)
        cls.data, cls.glossary = generate.generate(wiki)
        cls.wiki = cls.data["wiki"]
        cls.entries = cls.wiki["entries"]

    def entry(self, entry_id: str) -> dict:
        return self.entries[entry_id]

    def test_the_export_lists_all_fifteen_categories_with_counts_and_icons(self) -> None:
        counts = {category["kind"]: category["count"] for category in self.wiki["categories"]}
        self.assertEqual(counts, {
            "civic": 399, "origin": 76, "ethic": 33, "authority": 9, "government": 214,
            "tradition": 245, "job": 503, "building": 680, "technology": 1035,
            "policy": 68, "decision": 211, "edict": 224, "trait": 108, "resource": 35,
            "concept": 983,
        })
        for category in self.wiki["categories"]:
            self.assertTrue((generate.PLANNER / category["icon"]).is_file(), category["icon"])

    def test_technocracy_exports_its_types_links_and_job_unlocks(self) -> None:
        entry = self.entry("civic_technocracy")
        self.assertEqual(entry["types"], ["standard", "corporate"])
        self.assertEqual(entry["source"], {"mod": "Ethics and Civics Classic"})
        self.assertEqual(len(entry["exclusive"]), 17)
        self.assertNotIn("ethic_gestalt_consciousness", entry["exclusive"])
        self.assertIn("civic_military_dictatorship_corporate", entry["exclusive"])
        self.assertNotIn("civic_technocracy", entry["exclusive"])
        for entry_id in ("ethic_gestalt_consciousness", "civic_hive_deep_sleep",
                         "civic_machine_chosen"):
            self.assertNotIn(entry_id, entry["exclusive"])
        effects = self.data["entries"]["civic_technocracy"]["effects"]
        self.assertIn("⟦head_researcher|Science Directors⟧", effects)
        self.assertIn("⟦researcher|Researchers⟧", effects)
        self.assertIn("⟦resource:unity|Unity⟧", effects)
        self.assertIn("⟦resource:unity|Unity⟧",
                      " ".join(line["text"] for line in entry["summary"]))
        self.assertIn("head_researcher", entry["unlocks"]["jobs"])
        self.assertIn("researcher", entry["unlocks"]["jobs"])
        self.assertNotIn("politician--head_researcher", entry["unlocks"]["jobs"])
        self.assertIn("resource:unity", entry["unlocks"]["resources"])
        self.assertNotIn("relations", entry)
        self.assertIn("relations", self.data)
        councilors = self.data["entries"]["civic_technocracy"]["councilors"]
        self.assertEqual(councilors[0]["name"], "Senior Science Director")

    def test_listed_glossary_jobs_include_swap_targets_and_the_shared_researcher(self) -> None:
        listed = [entry_id for entry_id, entry in self.entries.items()
                  if entry["kind"] == "job" and self.data["entries"][entry_id].get("glossaryOnly")]
        self.assertEqual(len(listed), 68)
        self.assertIn("researcher", listed)
        self.assertIn("head_researcher", listed)
        self.assertIn("noble", listed)
        for hidden in ("merchant", "death_chronicler", "captain", "xenobiologist"):
            self.assertNotIn(hidden, self.entries)

    def test_science_director_says_which_job_it_replaces_and_what_it_produces(self) -> None:
        summary = " ".join(line["text"] for line in self.entry("head_researcher")["summary"])
        self.assertIn("Replaces ⟦politician|Politician⟧", summary)
        self.assertIn("-1 ⟦resource:unity|Unity⟧", summary)
        self.assertIn("+1 ⟦resource:physics_research|Physics Research⟧", summary)
        self.assertIn("+1 ⟦resource:society_research|Society Research⟧", summary)
        self.assertIn("+1 ⟦resource:engineering_research|Engineering Research⟧", summary)

    def test_no_summary_line_has_raw_text_or_an_empty_label(self) -> None:
        for entry_id, entry in self.entries.items():
            for line in entry["summary"]:
                plain = re.sub(r"⟦[^|⟧]*\|([^⟧]*)⟧", r"\1", line["text"])
                self.assertFalse(plain.strip().startswith(":"), (entry_id, line["text"]))
                self.assertNotIn("Value:", plain, (entry_id, line["text"]))
                self.assertNotIn("$", plain, (entry_id, line["text"]))

    def test_isolationism_is_not_listed_and_inwards_perfection_is_standard(self) -> None:
        self.assertNotIn("PrimPlayer_civic_isolationism", self.entries)
        self.assertEqual(self.entry("civic_inwards_perfection")["types"], ["standard"])

    def test_species_traits_only_include_scripted_species_traits(self) -> None:
        traits = {entry_id: entry for entry_id, entry in self.entries.items()
                  if entry["kind"] == "trait"}
        self.assertEqual(len(traits), 108)
        self.assertEqual(sum(entry["category"] == "trait" for entry in traits.values()), 47)
        for concept in ("concept:cybernetic_traits", "concept:gaia_preference",
                        "concept:leader_trait_psionic"):
            self.assertNotIn(concept, traits)
            self.assertEqual(self.entry(concept)["kind"], "concept")
        self.assertEqual(self.entry("concept:trait_intelligent")["category"], "Biological")

    def test_four_shared_civics_export_both_standard_and_corporate(self) -> None:
        for entry_id in ("civic_anarchy_ideals", "civic_anarchy_utopia", "civic_feudal_realm",
                         "PrimPlayer_civic_heirs_of_the_khan"):
            self.assertEqual(self.entry(entry_id)["types"], ["standard", "corporate"], entry_id)

    def test_type_specific_civics_export_their_type(self) -> None:
        torpor = self.entry("civic_hive_deep_sleep")
        self.assertEqual(torpor["types"], ["hive"])
        curators = self.entry("civic_corporate_galactic_curators")
        self.assertEqual(curators["types"], ["corporate"])
        self.assertEqual(self.entry("civic_machine_chosen")["types"], ["machine"])
        self.assertEqual(self.entry("civic_machine_remnants")["types"], [])
        for entry_id in ("civic_individual_machine_predictive_analysis",
                         "civic_individual_machine_replication",
                         "civic_individual_machine_warbots",
                         "civic_machine_anglers",
                         "civic_toxic_baths_individual_machine",
                         "policy_artificial_intelligence_policy",
                         "policy_disconnected_drones"):
            self.assertEqual(self.entry(entry_id)["types"], ["standard"], entry_id)
        self.assertEqual(self.entry("civic_machine_cult_machine")["types"], ["standard", "corporate"])
        limits = self.data["limits"]["ethics"]
        gestalt_cost = generate.wiki_number(generate._wiki_script_value(
            self.data["entries"]["ethic_gestalt_consciousness"]["script"], "cost"))
        for entry_id, entry in self.entries.items():
            if entry["kind"] != "ethic":
                continue
            if entry_id == "ethic_gestalt_consciousness":
                expected = ["hive", "machine"]
            else:
                cost = generate.wiki_number(generate._wiki_script_value(
                    self.data["entries"][entry_id]["script"], "cost"))
                expected = (["standard", "corporate", "hive", "machine"]
                            if cost is not None and cost <= limits - gestalt_cost
                            else ["standard", "corporate"])
            self.assertEqual(entry["types"], expected, entry_id)
        for entry_id in ("origin_default", "origin_remnants"):
            self.assertEqual(self.entry(entry_id)["types"],
                             ["standard", "corporate", "hive", "machine"], entry_id)
        self.assertEqual(self.entry("origin_life_seeded")["types"], ["standard", "corporate", "hive"])
        self.assertEqual(self.entry("origin_wilderness")["types"], ["hive"])
        self.assertEqual(self.entry("auth_ancient_machine_intelligence")["types"], [])
        self.assertEqual(self.entry("civic_media_conglomerate")["types"], ["corporate"])
        self.assertEqual(self.entry("civic_galactic_sovereign_megacorp")["types"], ["corporate"])

    def test_hive_civic_excludes_a_one_point_ethic_but_not_a_fanatic_one(self) -> None:
        exclusive = self.entry("civic_hive_idyllic_bloom")["exclusive"]
        self.assertIn("ethic_industrial", exclusive)
        self.assertNotIn("ethic_fanatic_industrial", exclusive)

    def test_fanatic_purifiers_drops_hive_machine_and_corporate_civics(self) -> None:
        purifiers = self.entry("civic_fanatic_purifiers")["exclusive"]
        self.assertEqual(len(purifiers), 38)
        for entry_id in ("civic_hive_guided_sapience", "civic_hive_scorched_earth",
                         "civic_machine_guided_sapience", "civic_machine_sovereign_guardianship",
                         "ethic_gestalt_consciousness", "civic_military_dictatorship_corporate"):
            self.assertNotIn(entry_id, purifiers)
        self.assertIn("ethic_fanatic_pacifist", purifiers)

    def test_entries_no_player_can_ever_meet_are_not_listed(self) -> None:
        for entry_id in ("decision_giga_city_district",  # AI empires only
                         "tech_archeology_lab",  # only without a DLC
                         "decision_machine_oracle",  # a flag nothing sets
                         "broadcasting_green", "broadcasting_industrial",
                         "broadcasting_socialism", "broadcasting_capitalism"):  # undefined tenets
            self.assertNotIn(entry_id, self.entries)
        self.assertIn("broadcasting_authoritarian", self.entries)
        # Its flag is composed by a script parameter, so Fallen Empire buildings stay.
        self.assertIn("building_fe_lab_1", self.entries)
        self.assertNotIn("fe_lab_1_can_build", self.data["names"]["unsetFlags"])

    def test_planet_classes_named_in_conditions_export_their_game_names(self) -> None:
        self.assertEqual(self.data["names"]["gameNames"]["pc_city"], "Ecumenopolis")

    def test_anglers_has_no_dlc_requirement_field_or_tag(self) -> None:
        entry = self.entry("civic_anglers")
        self.assertNotIn("dlc", entry)
        self.assertNotIn("dlc", entry["tags"])
        self.assertNotIn("dlc", json.dumps(entry).casefold())

    def test_a_civic_keeps_the_job_effects_it_reaches_through_triggers_and_inline_scripts(self) -> None:
        effects = {(row["civic"], row["job"]): row["effects"] for row in self.data["relations"]
                   if row["relation"] == "modifies-output" and row["effects"]}
        for job in ("physicist", "biologist", "engineer"):
            self.assertIn(["produces", "unity", "1"], effects["civic_technocracy", job])
        self.assertIn(["produces", "physics_research", "1"], effects["civic_technocracy", "politician"])
        self.assertIn(["produces", "unity", "2.5"], effects["civic_civil_education", "slave_overseer"])

    def test_tradition_unlock_requires_the_whole_requirement_set(self) -> None:
        self.assertNotIn("tr_virtuality_3",
                         self.entry("tr_virtuality_1")["unlocks"]["traditions"])
        self.assertNotIn("tr_politics_extraordinary_powers",
                         self.entry("tr_politics_national_agenda")["unlocks"]["traditions"])


if __name__ == "__main__":
    unittest.main()
