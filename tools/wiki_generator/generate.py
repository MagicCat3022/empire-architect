#!/usr/bin/env python3
"""Command-line entry point for generating the Obsidian vault."""

from __future__ import annotations

import argparse
import json
from pathlib import Path
import sys


SCRIPT_DIR = Path(__file__).resolve().parent
if str(SCRIPT_DIR) not in sys.path:
    sys.path.insert(0, str(SCRIPT_DIR))

from eac_wiki import WikiGenerator  # noqa: E402


def _path(value: str | None, repo_root: Path) -> Path | None:
    if value is None:
        return None
    candidate = Path(value)
    return candidate if candidate.is_absolute() else repo_root / candidate


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(
        description="Generate the Ethics and Civics Classic Obsidian wiki."
    )
    parser.add_argument(
        "--repo-root",
        default=str(SCRIPT_DIR.parents[1]),
        help="Mod repository root (defaults to the root containing tools/).",
    )
    parser.add_argument("--game-root", help="Installed Stellaris game directory.")
    parser.add_argument("--output", help="Vault output directory (default: wiki).")
    parser.add_argument("--language", default=None, help="Localization language (default: english).")
    parser.add_argument("--config", help="Alternate generator JSON configuration.")
    parser.add_argument("--json", action="store_true", help="Print the build summary as JSON.")
    return parser


def main(argv: list[str] | None = None) -> int:
    args = build_parser().parse_args(argv)
    repo_root = Path(args.repo_root).resolve()
    generator = WikiGenerator(
        repo_root,
        config_path=_path(args.config, repo_root),
        game_root=_path(args.game_root, repo_root),
        output_root=_path(args.output, repo_root),
        language=args.language,
    )
    summary = generator.generate()
    if args.json:
        print(json.dumps(summary, indent=2, sort_keys=True))
    else:
        print(
            "Generated {civics} civics, {jobs} jobs, {job_variants} variants, and "
            "{relationships} relationships in {output_root}.".format(**summary)
        )
        print(
            f"Files: {summary['generated_files']} · unresolved links: "
            f"{summary['unresolved_links']} · protected files: {summary['protected_files']}"
        )
    return 1 if summary["unresolved_links"] else 0


if __name__ == "__main__":
    raise SystemExit(main())

