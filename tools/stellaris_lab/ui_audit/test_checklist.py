from __future__ import annotations

import sys
import tempfile
import unittest
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))

import checklist


def make_catalog(text: str):
    temp = tempfile.TemporaryDirectory()
    path = Path(temp.name) / "test_l_english.yml"
    path.write_text("l_english:\n" + text, encoding="utf-8")
    catalog = checklist.LocalizationCatalog()
    catalog.add_file(path, "test_l_english.yml", "mod")
    return temp, catalog


class PredictorTests(unittest.TestCase):
    def setUp(self) -> None:
        self.temps: list[tempfile.TemporaryDirectory] = []

    def tearDown(self) -> None:
        for temp in self.temps:
            temp.cleanup()

    def predict(self, text: str, concepts: dict | None = None, aliases: dict | None = None,
                scripted_loc: dict | None = None) -> checklist.Predictor:
        temp, catalog = make_catalog(text)
        self.temps.append(temp)
        return checklist.Predictor(catalog, concepts or {}, aliases or {}, scripted_loc=scripted_loc)

    def test_label_for_prefers_the_literal_loc_key_over_the_canonical_concept_label(self) -> None:
        predictor = self.predict(
            ' concept_fallen_empire:0 "Fallen Empires"\n'
            ' concept_fallen_empires:0 "Fallen Empire"\n',
            concepts={"concept_fallen_empires": {"aliases": ["concept_fallen_empire"]}},
            aliases={"concept_fallen_empires": "concept_fallen_empires",
                     "concept_fallen_empire": "concept_fallen_empires"},
        )
        self.assertEqual(predictor.label_for("concept_fallen_empire"), "Fallen Empires")

    def test_concept_popup_prefers_the_settled_description_over_the_generic_desc(self) -> None:
        predictor = self.predict(
            ' concept_starbase_capacity:0 "Station Capacity"\n'
            ' concept_starbase_capacity_desc:0 "Legacy wrong text."\n'
            ' concept_starbase_capacity_desc_settled:0 "Station Capacity shows how many starbases we can support."\n',
            concepts={"concept_starbase_capacity": {"aliases": []}},
            aliases={"concept_starbase_capacity": "concept_starbase_capacity"},
        )
        self.assertEqual(predictor.popup("concept_starbase_capacity")[0],
                         "Station Capacity shows how many starbases we can support.")

    def test_scripted_loc_default_renders_the_named_meditation_decision(self) -> None:
        with tempfile.TemporaryDirectory() as folder:
            game = Path(folder)
            loc = game / "common/scripted_loc/00_test_loc.txt"
            loc.parent.mkdir(parents=True)
            loc.write_text(
                "defined_text = {\n"
                "    name = GetMeditationDecisionName\n"
                "    default = decision_meditation_name_default\n"
                "}\n",
                encoding="utf-8",
            )
            defaults = checklist.load_scripted_loc_defaults(game, game)
        self.assertEqual(defaults, {"GetMeditationDecisionName": "decision_meditation_name_default"})
        predictor = self.predict(
            ' concept_planetary_decision_meditation:0 "Meditation"\n'
            ' concept_planetary_decision_meditation_desc:0 "[GetMeditationDecisionName]"\n'
            ' decision_meditation_name_default:0 "Meditation"\n',
            concepts={"concept_planetary_decision_meditation": {"aliases": []}},
            aliases={"concept_planetary_decision_meditation": "concept_planetary_decision_meditation"},
            scripted_loc=defaults,
        )
        self.assertEqual(predictor.popup("concept_planetary_decision_meditation")[0], "Meditation")

    def test_database_links_use_the_loc_prefix_for_labels_and_popups(self) -> None:
        predictor = self.predict(
            ' policy_economic_policy:0 "Production Focus"\n'
            ' policy_economic_policy_desc:0 "Choose a focus."\n'
            ' edict_public_works:0 "Public Works"\n'
            ' edict_public_works_desc:0 "Build more."\n',
        )
        self.assertEqual(predictor.label_for("policy:economic_policy"), "Production Focus")
        self.assertIn("Choose a focus.", predictor.popup("policy:economic_policy")[0])
        self.assertEqual(predictor.label_for("edict:edict_public_works"), "Public Works")
        self.assertIn("Build more.", predictor.popup("edict:edict_public_works")[0])


if __name__ == "__main__":
    unittest.main()
