from __future__ import annotations

import json
from pathlib import Path
import tempfile
import unittest

from eac_wiki.playset import PlaysetError, read_playset


class PlaysetTests(unittest.TestCase):
    def setUp(self) -> None:
        temporary = tempfile.TemporaryDirectory()
        self.addCleanup(temporary.cleanup)
        self.root = Path(temporary.name)
        self.user = self.root / "user"
        self.workshop = self.root / "workshop" / "1121692237"
        self.workshop.mkdir(parents=True)
        (self.user / "mod" / "local_mod").mkdir(parents=True)
        (self.user / "mod" / "ugc_1121692237.mod").write_text(
            f'name="Giga"\ntags={{\n\t"Gameplay"\n}}\npath="{self.workshop.as_posix()}"\nremote_file_id="1121692237"\n',
            encoding="utf-8",
        )
        (self.user / "mod" / "local_mod.mod").write_text('name="Local Mod"\npath="mod/local_mod"\n', encoding="utf-8")

    def write_playset(self, *descriptors: str) -> None:
        (self.user / "dlc_load.json").write_text(
            json.dumps({"enabled_mods": list(descriptors), "disabled_dlcs": []}), encoding="utf-8"
        )

    def test_reads_enabled_mods_in_load_order(self) -> None:
        self.write_playset("mod/local_mod.mod", "mod/ugc_1121692237.mod")

        mods = read_playset(self.user)

        self.assertEqual(
            [(mod.name, mod.remote_id, mod.path) for mod in mods],
            [
                ("Local Mod", "", (self.user / "mod" / "local_mod").resolve()),
                ("Giga", "1121692237", self.workshop.resolve()),
            ],
        )

    def test_mod_path_replaces_one_mod_folder_in_its_place(self) -> None:
        self.write_playset("mod/local_mod.mod", "mod/ugc_1121692237.mod")
        branch = self.root / "branch"
        branch.mkdir()

        mods = read_playset(self.user, mod_paths=[f"local mod={branch}"])

        self.assertEqual([mod.path for mod in mods], [branch.resolve(), self.workshop.resolve()])
        with self.assertRaisesRegex(PlaysetError, "matches no playset mod"):
            read_playset(self.user, mod_paths=[f"Other Mod={branch}"])

    def test_archive_mod_fails(self) -> None:
        (self.user / "mod" / "zipped.mod").write_text('name="Zipped"\narchive="mod/zipped.zip"\n', encoding="utf-8")
        self.write_playset("mod/zipped.mod")

        with self.assertRaisesRegex(PlaysetError, "archive"):
            read_playset(self.user)


if __name__ == "__main__":
    unittest.main()
