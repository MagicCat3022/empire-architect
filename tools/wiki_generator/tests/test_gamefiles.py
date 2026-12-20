from __future__ import annotations

from pathlib import Path
import tempfile
import unittest

from eac_wiki.gamefiles import GameFiles
from eac_wiki.playset import Mod


class GameFilesTests(unittest.TestCase):
    def setUp(self) -> None:
        temporary = tempfile.TemporaryDirectory()
        self.addCleanup(temporary.cleanup)
        self.game = Path(temporary.name) / "game"
        self.mod = Path(temporary.name) / "mod"

    def write(self, root: Path, relative: str) -> None:
        path = root / relative
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text("", encoding="utf-8")

    def files(self) -> GameFiles:
        return GameFiles(self.game, [Mod("Test Mod", "", self.mod / "test.mod", self.mod)])

    def test_a_mod_file_replaces_the_file_at_the_same_path(self) -> None:
        self.write(self.game, "common/pop_jobs/00_jobs.txt")
        self.write(self.game, "common/pop_jobs/01_jobs.txt")
        self.write(self.mod, "common/pop_jobs/01_jobs.txt")

        self.assertEqual(
            [file.display for file in self.files().files("common/pop_jobs")],
            ["vanilla:common/pop_jobs/00_jobs.txt", "Test Mod:common/pop_jobs/01_jobs.txt"],
        )

    def test_files_load_in_name_order_whatever_their_layer(self) -> None:
        self.write(self.game, "common/pop_jobs/01_jobs.txt")
        self.write(self.mod, "common/pop_jobs/00_jobs.txt")
        self.write(self.mod, "common/pop_jobs/02_jobs.txt")

        self.assertEqual(
            [file.display for file in self.files().files("common/pop_jobs")],
            [
                "Test Mod:common/pop_jobs/00_jobs.txt",
                "vanilla:common/pop_jobs/01_jobs.txt",
                "Test Mod:common/pop_jobs/02_jobs.txt",
            ],
        )

    def test_find_returns_the_file_from_the_last_layer_that_has_it(self) -> None:
        self.write(self.game, "gfx/interface/icons/example.dds")
        self.write(self.mod, "gfx/interface/icons/example.dds")

        self.assertEqual(
            self.files().find("gfx/interface/icons/example.dds").display,
            "Test Mod:gfx/interface/icons/example.dds",
        )


if __name__ == "__main__":
    unittest.main()
