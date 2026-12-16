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


if __name__ == "__main__":
    unittest.main()
