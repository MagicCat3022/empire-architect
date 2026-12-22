from __future__ import annotations

import unittest

from eac_wiki.clausewitz import parse_text
from eac_wiki.localization import LocalizationCatalog, LocOccurrence
from eac_wiki.model import Relation, RelationEffect
from eac_wiki.render import (
    EntityLinker,
    _block_expression,
    _civic_job_interaction_groups,
    _compact_interaction_sentences,
    _condition_list_group,
    _human_label,
    _job_modifier_groups,
    _normalize_localized_markdown,
    _render_modifier_groups,
    _relation_sentence,
    _requirements_summary,
    is_percentage,
    percentage_flags,
)


class PercentageTests(unittest.TestCase):
    def test_scripted_flag_beats_the_name_pattern(self) -> None:
        percentage_flags["sample_happiness"] = False
        self.addCleanup(percentage_flags.pop, "sample_happiness")
        self.assertFalse(is_percentage("sample_happiness"))

    def test_built_in_experience_gain_is_a_percentage(self) -> None:
        self.assertTrue(is_percentage("official_exp_gain"))

    def test_naval_capacity_is_flat(self) -> None:
        self.assertFalse(is_percentage("country_naval_cap_add"))

    def test_political_power_of_a_stratum_is_flat(self) -> None:
        self.assertFalse(is_percentage("pop_cat_ruler_political_power"))


class ReadableRenderingTests(unittest.TestCase):
    def test_flat_localization_list_is_nested_under_its_heading(self) -> None:
        rendered = _normalize_localized_markdown(
            "- Available buildings:\n- Mecha-Monastery\n- Colossal Robot Monument"
        )
        self.assertEqual(
            "- Available buildings:\n"
            "  - Mecha-Monastery\n"
            "  - Colossal Robot Monument",
            rendered,
        )

    def test_condition_labels_drop_script_predicate_noise(self) -> None:
        self.assertEqual("Gestalt", _human_label("is_gestalt"))
        self.assertEqual("Upgraded Capital", _human_label("has_upgraded_capital_trigger"))
        self.assertEqual(
            "Industrial Ethic Attraction",
            _human_label("pop_ethic_industrial_attraction_mult"),
        )

    def test_indirect_job_outputs_include_triggered_modifiers(self) -> None:
        document = parse_text(
            """uav_dispatcher = {
    planet_modifier = {
        planet_defense_armies_add = 1
        planet_crime_add = -10
    }
    triggered_planet_modifier = {
        potential = { always = yes }
        planet_amenities_add = 500
        mult = value:scripted_modifier_mult|MODIFIER|pop_job_amenities_mult|
    }
    triggered_planet_modifier = {
        potential = { planet = { has_modifier = anticrime_campaign } }
        modifier = { planet_crime_add = -5 }
    }
}
"""
        )
        job = document.first_block("uav_dispatcher")
        self.assertIsNotNone(job)
        assert job is not None
        catalog = LocalizationCatalog()
        linker = EntityLinker(catalog, (), (), ())

        groups = _job_modifier_groups(job, catalog, linker)
        rendered = _render_modifier_groups(groups)

        self.assertIn("**Defense Armies:** +1", rendered)
        self.assertIn("**Amenities:** +500", rendered)
        self.assertIn("scales with Job Amenities modifiers", rendered)
        self.assertIn("when Modifier: Anticrime Campaign", rendered)
        self.assertIn("**Crime:** -5", rendered)
        self.assertNotIn("value:scripted_modifier_mult", rendered)

    def test_modifier_value_comparison_is_rendered_as_one_condition(self) -> None:
        document = parse_text(
            """condition = {
    colony = {
        check_modifier_value = {
            modifier = planet_bureaucrats_stability_produces_add
            value > 0
        }
    }
}
"""
        )
        condition = document.first_block("condition")
        self.assertIsNotNone(condition)
        assert condition is not None
        catalog = LocalizationCatalog()
        linker = EntityLinker(catalog, (), (), ())

        rendered = _block_expression(condition, catalog, linker)

        self.assertEqual("Bureaucrats Stability Production > 0", rendered)

    def test_numeric_range_conditions_are_preserved(self) -> None:
        document = parse_text(
            "condition = { owner = { num_species >= 10 num_species < 25 } }"
        )
        condition = document.first_block("condition")
        self.assertIsNotNone(condition)
        assert condition is not None
        catalog = LocalizationCatalog()
        linker = EntityLinker(catalog, (), (), ())

        rendered = _block_expression(condition, catalog, linker)

        self.assertEqual(
            "(Number of Species >= 10 **and** Number of Species < 25)",
            rendered,
        )

    def test_requirement_boolean_groups_render_as_nested_lists(self) -> None:
        document = parse_text(
            """possible = {
    civics = {
        NOR = {
            value = civic_alpha
            value = civic_beta
        }
    }
    ethics = {
        OR = {
            value = ethic_egalitarian
            value = ethic_materialist
        }
    }
}
"""
        )
        possible = document.first_block("possible")
        self.assertIsNotNone(possible)
        assert possible is not None
        catalog = LocalizationCatalog()
        linker = EntityLinker(catalog, ("civic_alpha", "civic_beta"), (), ())

        rendered = "\n".join(_requirements_summary(possible, catalog, linker))

        self.assertEqual(
            "- **Civics**\n"
            "  - **None of the following may be true:**\n"
            "    - [[Civics/civic_alpha|Alpha]]\n"
            "    - [[Civics/civic_beta|Beta]]\n"
            "- **Ethics**\n"
            "  - **One of the following must be true:**\n"
            "    - Ethic Egalitarian\n"
            "    - Ethic Materialist",
            rendered,
        )

    def test_requirement_group_collapses_duplicate_display_names(self) -> None:
        document = parse_text(
            "possible = { civics = { NOR = { "
            "value = PrimPlayer_civic_heirs value = civic_heirs } } }"
        )
        possible = document.first_block("possible")
        self.assertIsNotNone(possible)
        assert possible is not None
        catalog = LocalizationCatalog()
        for key in ("PrimPlayer_civic_heirs", "civic_heirs"):
            catalog.values[key] = LocOccurrence(key, "Heirs of the Khan", "test", 1, "test")
        linker = EntityLinker(
            catalog,
            ("PrimPlayer_civic_heirs", "civic_heirs"),
            (),
            (),
        )

        rendered = "\n".join(_requirements_summary(possible, catalog, linker))

        self.assertEqual(1, rendered.count("Heirs of the Khan"))
        self.assertIn("[[Civics/civic_heirs|Heirs of the Khan]]", rendered)
        self.assertNotIn("PrimPlayer_civic_heirs", rendered)

    def test_adjacent_exclusion_groups_are_merged(self) -> None:
        document = parse_text(
            "possible = { civics = { "
            "NOR = { value = civic_alpha value = civic_beta } "
            "NOR = { value = civic_beta value = civic_gamma } } }"
        )
        possible = document.first_block("possible")
        self.assertIsNotNone(possible)
        assert possible is not None
        catalog = LocalizationCatalog()
        linker = EntityLinker(
            catalog,
            ("civic_alpha", "civic_beta", "civic_gamma"),
            (),
            (),
        )

        rendered = "\n".join(_requirements_summary(possible, catalog, linker))

        self.assertEqual(1, rendered.count("None of the following may be true"))
        self.assertEqual(1, rendered.count("[[Civics/civic_beta|Beta]]"))

    def test_compound_availability_condition_renders_as_a_list(self) -> None:
        catalog = LocalizationCatalog()
        linker = EntityLinker(catalog, ("civic_alpha", "civic_beta", "civic_gamma"), (), ())

        rendered = _condition_list_group(
            "({{civic:civic_alpha}} OR {{civic:civic_beta}} OR {{civic:civic_gamma}})",
            catalog,
            linker,
        )

        self.assertEqual(
            (
                "One of the following must be true",
                (
                    "[[Civics/civic_alpha|Alpha]]",
                    "[[Civics/civic_beta|Beta]]",
                    "[[Civics/civic_gamma|Gamma]]",
                ),
            ),
            rendered,
        )

    def test_visible_job_names_are_grouped_even_when_job_ids_differ(self) -> None:
        catalog = LocalizationCatalog()
        for key in ("job_enforcer", "job_dystopian_enforcer"):
            catalog.values[key] = LocOccurrence(key, "Enforcer", "test", 1, "test")
        relations = [
            Relation("civic_test", "job", "enforcer", "modifies"),
            Relation("civic_test", "job", "dystopian_enforcer", "modifies"),
        ]

        groups = _civic_job_interaction_groups(relations, {}, catalog)

        self.assertEqual(1, len(groups))
        self.assertEqual("Enforcer", groups[0].label)
        self.assertEqual(["enforcer", "dystopian_enforcer"], groups[0].base_jobs)
        self.assertEqual(2, len(groups[0].base_relations))

    def test_relationship_sentence_states_the_concrete_job_effect(self) -> None:
        catalog = LocalizationCatalog()
        linker = EntityLinker(catalog, ("civic_police_state",), ("enforcer",), ())
        relation = Relation(
            "civic_police_state",
            "job",
            "enforcer",
            "modifies-output",
            effects=(
                RelationEffect("produces", "unity", "1"),
                RelationEffect("planet", "planet_crime_add", "-5"),
            ),
        )

        rendered = _relation_sentence(
            relation,
            target="Enforcer",
            catalog=catalog,
            linker=linker,
        )

        self.assertEqual(
            "Produces +1 Unity; Planet effects — Crime: -5",
            rendered,
        )

    def test_scripted_priority_effect_is_described_without_raw_script(self) -> None:
        catalog = LocalizationCatalog()
        linker = EntityLinker(catalog, ("civic_test",), ("farmer",), ())
        relation = Relation(
            "civic_test",
            "job",
            "farmer",
            "changes-weight",
            effects=(
                RelationEffect(
                    "priority",
                    "factor",
                    "value:scripted_modifier_job_weight_mult|MODIFIER|pop_job_amenities_mult|",
                ),
            ),
        )

        rendered = _relation_sentence(
            relation,
            target="Farmer",
            catalog=catalog,
            linker=linker,
        )

        self.assertEqual("Pop priority scales with Job Amenities modifiers", rendered)

    def test_less_specific_duplicate_interaction_is_removed(self) -> None:
        rendered = _compact_interaction_sentences(
            (
                "Produces +2 Trade; Costs 0.5 Consumer Goods — when Mercenary condition",
                "Produces +2 Trade; Costs 0.5 Consumer Goods; Empire effects — Naval Cap: +1 — when Mercenary condition",
            )
        )

        self.assertEqual(
            [
                "Produces +2 Trade; Costs 0.5 Consumer Goods; Empire effects — Naval Cap: +1 — when Mercenary condition"
            ],
            rendered,
        )


if __name__ == "__main__":
    unittest.main()
