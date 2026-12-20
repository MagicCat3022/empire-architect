from __future__ import annotations

from pathlib import Path
import tempfile
import unittest

from eac_wiki.gamefiles import GameFiles
from eac_wiki.localization import LocalizationCatalog, load_catalog
from eac_wiki.playset import Mod


class LocalizationTests(unittest.TestCase):
    def test_resolves_references_and_stellaris_markup(self) -> None:
        with tempfile.TemporaryDirectory() as folder:
            path = Path(folder) / "sample_l_english.yml"
            path.write_text(
                'l_english:\n job_example:0 "§HExample Worker§!"\n r_energy:0 "Energy Credits"\n r_trade:0 "Trade"\n civic_demo_desc:0 "Adds £unity£ $job_example$, uses r_energy$ and $r_trade£, and employs [GetPriestIcon] [GetPriestPlural]."\n',
                encoding="utf-8",
            )
            catalog = LocalizationCatalog()
            catalog.add_file(path, "sample_l_english.yml", "mod")
            rendered = catalog.render_markdown(
                "civic_demo_desc",
                lambda key, label: f"[[Jobs/example|{label}]]" if key == "job_example" else None,
            )
            self.assertEqual(
                "Adds [[Jobs/example|Example Worker]], uses Energy Credits and Trade, "
                "and employs Priests.",
                rendered,
            )

    def test_duplicate_report_lists_each_mod_occurrence(self) -> None:
        with tempfile.TemporaryDirectory() as folder:
            first = Path(folder) / "a.yml"
            second = Path(folder) / "b.yml"
            first.write_text(' key:0 "First"\n', encoding="utf-8")
            second.write_text(' key:0 "Second"\n', encoding="utf-8")
            catalog = LocalizationCatalog()
            catalog.add_file(first, "a.yml", "mod")
            catalog.add_file(second, "b.yml", "mod", replace=True)
            self.assertEqual(2, len(catalog.duplicates()["key"]))


class LocalizationLoadOrderTests(unittest.TestCase):
    """Vanilla plus one playset mod that loads after it."""

    def setUp(self) -> None:
        temporary = tempfile.TemporaryDirectory()
        self.addCleanup(temporary.cleanup)
        self.game = Path(temporary.name) / "game"
        self.mod = Path(temporary.name) / "mod"

    def write(self, root: Path, relative: str, entries: str) -> None:
        path = root / relative
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(f"l_english:\n{entries}", encoding="utf-8-sig")

    def catalog(self) -> LocalizationCatalog:
        return load_catalog(GameFiles(self.game, [Mod("Test Mod", "", self.mod / "test.mod", self.mod)]))

    def test_a_replace_folder_entry_wins_over_any_other(self) -> None:
        self.write(self.game, "localisation/english/game_l_english.yml", ' a:0 "Alpha"\n b:0 "Alpha"\n')
        self.write(self.mod, "localisation/english/replace/mod_l_english.yml", ' a:0 "Zulu"\n')
        self.write(self.mod, "localisation/replace/english/mod_l_english.yml", ' b:0 "Zulu"\n')

        catalog = self.catalog()

        self.assertEqual((catalog.get("a"), catalog.get("b")), ("Zulu", "Zulu"))

    def test_an_ordinary_duplicate_shows_the_smallest_value(self) -> None:
        self.write(self.game, "localisation/english/game_l_english.yml", ' a:0 "Gamma"\n b:0 "Beta"\n')
        self.write(self.mod, "localisation/english/mod_l_english.yml", ' a:0 "Zeta"\n b:0 "Alpha"\n')

        catalog = self.catalog()

        self.assertEqual((catalog.get("a"), catalog.get("b")), ("Gamma", "Alpha"))


if __name__ == "__main__":
    unittest.main()
