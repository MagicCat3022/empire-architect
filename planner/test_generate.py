from __future__ import annotations

import json
from pathlib import Path
import tempfile
import unittest

import generate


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
"""

A = ["has_civic", "=", "civic_a"]
B = ["has_civic", "=", "civic_b"]


def negated(condition: list) -> list:
    return ["NOT", "=", [["AND", "=", [condition]]]]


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


if __name__ == "__main__":
    unittest.main()
