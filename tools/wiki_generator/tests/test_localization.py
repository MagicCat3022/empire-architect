from __future__ import annotations

from pathlib import Path
import tempfile
import unittest

from eac_wiki.localization import LocalizationCatalog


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

    def test_mod_duplicate_report_is_last_wins(self) -> None:
        with tempfile.TemporaryDirectory() as folder:
            first = Path(folder) / "a.yml"
            second = Path(folder) / "b.yml"
            first.write_text(' key:0 "First"\n', encoding="utf-8")
            second.write_text(' key:0 "Second"\n', encoding="utf-8")
            catalog = LocalizationCatalog()
            catalog.add_file(first, "a.yml", "mod")
            catalog.add_file(second, "b.yml", "mod-replace")
            self.assertEqual("Second", catalog.get("key"))
            self.assertEqual(2, len(catalog.duplicates()["key"]))


if __name__ == "__main__":
    unittest.main()
