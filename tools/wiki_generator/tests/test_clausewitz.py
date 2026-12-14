from __future__ import annotations

import unittest

from eac_wiki.clausewitz import as_number, format_block, parse_text


class ClausewitzParserTests(unittest.TestCase):
    def test_preserves_duplicate_keys_and_source_lines(self) -> None:
        document = parse_text(
            """job_example = {
    possible = { has_owner = yes }
    # Repeated keys are meaningful in Stellaris.
    possible = { is_sapient = yes }
    resources = {
        produces = { unity = 2 }
        produces = { trigger = { is_robot_pop = yes } unity = 1 }
    }
}
""",
            "example.txt",
        )
        job = document.first_block("job_example")
        self.assertIsNotNone(job)
        assert job is not None
        self.assertEqual(2, len(job.all("possible")))
        resources = job.first_block("resources")
        self.assertIsNotNone(resources)
        assert resources is not None
        self.assertEqual(2, len(resources.all("produces")))
        self.assertEqual(2, job.all("possible")[0].line)
        self.assertEqual(4, job.all("possible")[1].line)

    def test_round_trip_formatter_keeps_duplicate_assignments(self) -> None:
        block = parse_text('x = { value = "one" value = two test != no }').first_block("x")
        self.assertIsNotNone(block)
        assert block is not None
        rendered = format_block(block)
        self.assertIn('value = "one"', rendered)
        self.assertIn("value = two", rendered)
        self.assertIn("test != no", rendered)

    def test_identifier_inf_is_not_treated_as_infinity(self) -> None:
        self.assertIsNone(as_number("INF"))


if __name__ == "__main__":
    unittest.main()
