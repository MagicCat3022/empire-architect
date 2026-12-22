from __future__ import annotations

from pathlib import Path
from tempfile import TemporaryDirectory
import unittest

from eac_wiki.clausewitz import parse_text
from eac_wiki.extract import extract_definitions
from eac_wiki.gamefiles import GameFiles
from eac_wiki.localization import load_catalog
from eac_wiki.model import Definition, SourceRef
from eac_wiki.playset import Mod
from eac_wiki.relationships import (
    infer_relationships,
    relationships_by_civic,
    relationships_by_target,
)


class ModRelationshipTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        folder = TemporaryDirectory()
        cls.addClassCleanup(folder.cleanup)
        root = Path(folder.name)
        scripts = {
            "governments/civics": """
                civic_machine_cult = { modifier = { job_techno_priest_per_pop = 0.04 } }
                civic_police_state = {}
                civic_corporate_sovereign_guardianship = {}
                civic_corporate_sovereign_guardianship = {}
            """,
            "scripted_triggers": """
                politician_is_noble = { has_civic = civic_aristocratic_elite }
                politician_is_high_priest = { has_ethic = ethic_spiritualist }
                politician_is_high_techno_priest = {
                    politician_is_high_priest = yes
                    OR = { has_civic = civic_machine_cult has_civic = civic_machine_cult_machine }
                }
            """,
            "pop_jobs": """
                techno_priest = {}
                telepath = {}
                telepath = {}
                enforcer = {
                    resources = { produces = { trigger = { has_civic = civic_police_state } unity = 1 } }
                    triggered_planet_modifier = { trigger = { has_civic = civic_police_state } planet_crime_add = -5 }
                }
                politician = { swappable_data = {
                    swap_type = { name = high_techno_priest trigger = { politician_is_high_techno_priest = yes } }
                    swap_type = { name = high_noble_techno_priest trigger = {
                        politician_is_noble = yes politician_is_high_techno_priest = yes
                    } }
                    swap_type = { name = technophant trigger = { politician_is_technophant = yes } }
                } }
                bio_trophy = { swappable_data = { swap_type = { name = bio_trophy trigger = {} } } }
            """,
        }
        for folder_name, script in scripts.items():
            path = root / "common" / folder_name / "example.txt"
            path.parent.mkdir(parents=True)
            path.write_text(script, encoding="utf-8")
        locale = root / "localisation/english/example_l_english.yml"
        locale.parent.mkdir(parents=True)
        locale.write_text('l_english:\n civic_machine_cult_desc:0 "Adds $job_techno_priest$."\n', encoding="utf-8-sig")
        files = GameFiles(None, [Mod("Example", "", root / "example.mod", root)])
        cls.extraction = extract_definitions(files)
        cls.catalog = load_catalog(files)
        cls.relations, cls.warnings = infer_relationships(
            cls.extraction,
            cls.catalog,
            [],
            root / "manual_relationships.json",
        )

    def test_machine_cult_adds_techno_priest(self) -> None:
        match = [
            relation
            for relation in self.relations
            if relation.civic_id == "civic_machine_cult"
            and relation.target_kind == "job"
            and relation.target_id == "techno_priest"
            and relation.relation == "adds"
        ]
        self.assertEqual(1, len(match))
        self.assertEqual("0.04", match[0].value)

    def test_conditional_job_relationship_retains_its_effects(self) -> None:
        relation = next(
            item
            for item in self.relations
            if item.civic_id == "civic_police_state"
            and item.target_kind == "job"
            and item.target_id == "enforcer"
            and item.relation == "modifies-output"
        )

        effects = {(effect.kind, effect.key, effect.value) for effect in relation.effects}
        self.assertIn(("produces", "unity", "1"), effects)
        self.assertIn(("planet", "planet_crime_add", "-5"), effects)

    def test_machine_cult_activates_high_techno_priest_swap(self) -> None:
        match = [
            relation
            for relation in self.relations
            if relation.civic_id == "civic_machine_cult"
            and relation.target_kind == "job_variant"
            and relation.target_id == "politician--high_techno_priest"
            and relation.relation == "converts"
        ]
        self.assertEqual(1, len(match))
        self.assertIn("politician_is_high_techno_priest", match[0].evidence[0].detail)
        self.assertIsNotNone(match[0].condition)
        self.assertIn("{{trigger:politician_is_high_priest}}", match[0].condition or "")
        self.assertIn("{{civic:civic_machine_cult}}", match[0].condition or "")
        self.assertIn("{{civic:civic_machine_cult_machine}}", match[0].condition or "")
        self.assertIn(" AND ", match[0].condition or "")
        self.assertIn(" OR ", match[0].condition or "")

    def test_composite_variant_condition_stays_compact(self) -> None:
        relation = next(
            item
            for item in self.relations
            if item.civic_id == "civic_machine_cult"
            and item.target_id == "politician--high_noble_techno_priest"
            and item.relation == "converts"
        )
        self.assertEqual(
            "({{trigger:politician_is_noble}} AND "
            "{{trigger:politician_is_high_techno_priest}})",
            relation.condition,
        )

    def test_variant_without_civic_relation_keeps_activation_condition(self) -> None:
        variant = self.extraction.variants["politician--technophant"]
        self.assertEqual("{{test:politician_is_technophant}}", variant.condition)

    def test_empty_variant_trigger_is_described_as_always_eligible(self) -> None:
        variant = self.extraction.variants["bio_trophy--bio_trophy"]
        self.assertEqual("{{test:always_eligible}}", variant.condition)

    def test_mechanical_relation_suppresses_duplicate_textual_mention(self) -> None:
        duplicate_mentions = [
            relation
            for relation in self.relations
            if relation.civic_id == "civic_machine_cult"
            and relation.target_kind == "job"
            and relation.target_id == "techno_priest"
            and relation.relation == "mentions"
        ]
        self.assertEqual([], duplicate_mentions)

    def test_building_job_goes_only_to_civics_every_potential_names(self) -> None:
        # A building branch keeps the building's own `potential` beside the branch's.
        block = parse_text("""
            potential = { owner = { OR = { has_civic = civic_pirate has_civic = civic_anarchy } } }
            potential = { owner = { OR = { has_civic = civic_anarchy has_civic = civic_lord } } }
            potential = { owner = { not = { has_civic = civic_green } } }
            job_politician_add = 100
        """)
        building = Definition("building_haven", "building", block, SourceRef("haven.txt", 1, 6, "mod"))
        relations, _ = infer_relationships(self.extraction, self.catalog, [building], Path("missing.json"))
        givers = {relation.civic_id for relation in relations if relation.target_id == "politician"
                  and relation.relation == "provides-via"}
        self.assertEqual(givers, {"civic_anarchy"})

    def test_relation_indexes_are_reciprocal(self) -> None:
        by_civic = relationships_by_civic(self.relations)
        by_target = relationships_by_target(self.relations)
        relation = next(
            item
            for item in by_civic["civic_machine_cult"]
            if item.target_id == "techno_priest" and item.relation == "adds"
        )
        self.assertIn(relation, by_target[("job", "techno_priest")])

    def test_known_duplicate_definitions_are_reported(self) -> None:
        self.assertIn("telepath", self.extraction.duplicates["jobs"])
        self.assertIn(
            "civic_corporate_sovereign_guardianship",
            self.extraction.duplicates["civics"],
        )


if __name__ == "__main__":
    unittest.main()
