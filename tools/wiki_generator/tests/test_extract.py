from __future__ import annotations

from pathlib import Path
import tempfile
import unittest

from eac_wiki.extract import extract_definitions
from eac_wiki.gamefiles import GameFiles
from eac_wiki.playset import Mod


class ExtractTests(unittest.TestCase):
    def test_the_mod_catalog_keeps_the_definitions_a_mod_wins(self) -> None:
        with tempfile.TemporaryDirectory() as folder:
            game, mod = Path(folder) / "game", Path(folder) / "mod"
            for root, name, text in (
                (game, "01_jobs.txt", "miner = {}\nclerk = {}\n"),
                (mod, "00_jobs.txt", "miner = {}\n"),
                (mod, "02_jobs.txt", "clerk = {}\nfarmer = {}\n"),
            ):
                path = root / "common/pop_jobs" / name
                path.parent.mkdir(parents=True, exist_ok=True)
                path.write_text(text, encoding="utf-8")

            extraction = extract_definitions(GameFiles(game, [Mod("Test Mod", "", mod / "test.mod", mod)]))

        self.assertEqual(
            {key: job.source_type for key, job in extraction.jobs.items()},
            {"clerk": "vanilla-override", "farmer": "mod-new"},
        )


if __name__ == "__main__":
    unittest.main()
