from __future__ import annotations

from pathlib import Path
import tempfile
import unittest

from eac_wiki.generator import WikiGenerator
from eac_wiki.render import generated_document


class SafeWriteTests(unittest.TestCase):
    def test_regeneration_preserves_manual_suffix(self) -> None:
        with tempfile.TemporaryDirectory() as folder:
            root = Path(folder)
            output = root / "wiki"
            generator = WikiGenerator(root, output_root=output)
            generator._write_markdown(
                "Jobs/example.md",
                generated_document({"entity_type": "job"}, "# Old"),
            )
            path = output / "Jobs/example.md"
            text = path.read_text(encoding="utf-8")
            path.write_text(text.replace("<!-- This section is preserved when the wiki is regenerated. -->", "My custom note."), encoding="utf-8")
            generator._write_markdown(
                "Jobs/example.md",
                generated_document({"entity_type": "job"}, "# New"),
            )
            regenerated = path.read_text(encoding="utf-8")
            self.assertIn("# New", regenerated)
            self.assertNotIn("# Old", regenerated)
            self.assertIn("My custom note.", regenerated)

    def test_unmarked_file_is_protected(self) -> None:
        with tempfile.TemporaryDirectory() as folder:
            root = Path(folder)
            output = root / "wiki"
            path = output / "Civics/example.md"
            path.parent.mkdir(parents=True)
            path.write_text("Hand-written page\n", encoding="utf-8")
            generator = WikiGenerator(root, output_root=output)
            changed = generator._write_markdown(
                "Civics/example.md",
                generated_document({"entity_type": "civic"}, "# Generated"),
            )
            self.assertFalse(changed)
            self.assertEqual("Hand-written page\n", path.read_text(encoding="utf-8"))
            self.assertIn("Civics/example.md", generator.report.protected_files)


if __name__ == "__main__":
    unittest.main()

