"""Compare two of the civic/ethic audit datasets: checklist, app and game.

Writes a Markdown and JSON report. See README.md.
"""

from __future__ import annotations

import argparse
import difflib
import json
import re
from collections import Counter, defaultdict
from datetime import datetime, timezone
from pathlib import Path

HERE = Path(__file__).resolve().parent
REPO = HERE.parents[2]
DATA_ROOT = Path("C:/Users/Magic/AppData/Local/eac-stellaris-lab/ui-audit")

ICON_RE = re.compile(r"£[A-Za-z0-9_.-]+£")
COLOR_RE = re.compile(r"§.")
NON_WORD_RE = re.compile(r"[^\w\s]|_", re.UNICODE)


def singular(word: str) -> str:
    if len(word) <= 3:
        return word
    if word.endswith("ies") and len(word) > 4:
        return word[:-3] + "y"
    if word.endswith(("sses", "shes", "ches", "xes", "zes")):
        return word[:-2]
    if word.endswith("s") and not word.endswith("ss"):
        return word[:-1]
    return word


def tokens(text: str, *, plural_tolerant: bool = True) -> list[str]:
    text = str(text or "")
    text = text.replace("’", "'").replace("–", "-").replace("—", "-")
    text = COLOR_RE.sub("", text)
    text = ICON_RE.sub("", text)
    text = NON_WORD_RE.sub(" ", text.casefold())
    words = text.split()
    if plural_tolerant:
        words = [singular(word) for word in words]
    return words


def normalize_label(text: str) -> str:
    return " ".join(tokens(text))


def normalize_text(text: str) -> str:
    return " ".join(tokens(text, plural_tolerant=False))


def popup_words(text: str) -> list[str]:
    return [word for word in tokens(text, plural_tolerant=True) if len(word) >= 2]


def popup_coverage(expected: str, actual: str, fuzzy: float = 0.86) -> tuple[float, list[str]]:
    expected_words = list(dict.fromkeys(popup_words(expected)))
    if not expected_words:
        return 1.0, []
    actual_words = list(dict.fromkeys(popup_words(actual)))
    actual_set = set(actual_words)
    missing = []
    covered = 0
    for word in expected_words:
        if word in actual_set or any(
            abs(len(word) - len(other)) <= 2 and difflib.SequenceMatcher(None, word, other).ratio() >= fuzzy
            for other in actual_words
        ):
            covered += 1
        else:
            missing.append(word)
    return covered / len(expected_words), missing


def labels_match(expected: str, actual: str, fuzzy: float = 0.9) -> bool:
    a, b = normalize_label(expected), normalize_label(actual)
    if not a or not b:
        return False
    if a == b:
        return True
    return difflib.SequenceMatcher(None, a, b).ratio() >= fuzzy


def target_slug(target: str) -> str:
    value = str(target or "").strip().lower().split(":")[-1]
    for prefix in (
        "concept_", "civic_", "ethic_", "trait_", "building_", "starbase_building_",
        "starbase_module_", "edict_", "policy_", "technology_", "tech_",
    ):
        if value.startswith(prefix):
            value = value[len(prefix):]
    return re.sub(r"[^a-z0-9]+", "_", value).strip("_")


def targets_match(expected: str, actual: str) -> bool:
    a, b = target_slug(expected), target_slug(actual)
    return bool(a and b and a == b)


def load_data(name: str, directory: Path) -> dict | None:
    path = directory / ("game.json" if name == "game" else f"{name}.json")
    if not path.exists():
        return None
    return json.loads(path.read_text(encoding="utf-8"))


def game_entry_usable(entry: dict | None) -> bool:
    if not entry:
        return False
    status = str(entry.get("status", "")).lower()
    return status.startswith("captured")


def checklist_entry(entry: dict) -> tuple[str, str, list[dict]]:
    name = entry.get("name", "")
    kind = entry.get("kind", "")
    underlines = []
    for item in entry.get("underlines", []):
        underlines.append({
            "text": item.get("text", ""),
            "target": item.get("concept", ""),
            "popupText": item.get("popupText", ""),
            "nested": item.get("nested", []),
        })
    return name, kind, underlines


def game_entry(entry: dict) -> tuple[str, str, list[dict], str]:
    name = entry.get("name", "")
    kind = entry.get("kind", "")
    tooltip = entry.get("ocrText", "")
    underlines = []
    for item in entry.get("underlines", []):
        underlines.append({
            "text": item.get("text", ""),
            "target": item.get("concept", item.get("target", "")),
            "popupText": item.get("popupOcrText", item.get("popupText", "")),
            "nested": item.get("nested", []),
        })
    return name, kind, underlines, tooltip


def app_surfaces(entry: dict) -> dict[str, dict]:
    surfaces = {}
    for surface, data in (entry.get("surfaces") or {}).items():
        if not isinstance(data, dict):
            continue
        underlines = []
        for item in data.get("underlines", []):
            underlines.append({
                "text": item.get("text", ""),
                "target": item.get("target", ""),
                "popupText": item.get("popupText", ""),
            })
        surfaces[surface] = {
            "text": data.get("text", ""),
            "underlines": underlines,
            "highlights": data.get("highlights", []),
        }
    return surfaces


def compare_pair(left: str, right: str, data: dict[str, dict | None], threshold: float, use_game: bool) -> dict:
    pair_name = f"{left}_vs_{right}"
    checklist = data.get("checklist") or {}
    app = data.get("app") or {}
    game = data.get("game") or {}
    pairing = {left, right}

    if pairing == {"checklist", "game"}:
        return compare_derivation(checklist, game, pair_name)

    if "app" not in pairing:
        raise SystemExit("one side of the comparison must be app (or the pair must be checklist vs game)")

    if "app" in pairing and "game" in pairing:
        expected_source_mode = "game"
        expected_dataset = game
        other = "game"
    else:
        expected_source_mode = "game-or-checklist"
        expected_dataset = game
        other = "checklist"

    all_ids = sorted(set(checklist) | set(app) | set(game))
    entry_reports: dict[str, dict] = {}
    missing_patterns: Counter = Counter()
    missing_pattern_entries: defaultdict[str, set[str]] = defaultdict(set)
    popup_word_patterns: Counter = Counter()
    popup_word_entries: defaultdict[str, set[str]] = defaultdict(set)
    popup_target_patterns: Counter = Counter()
    popup_target_entries: defaultdict[str, set[str]] = defaultdict(set)
    derivation_patterns: Counter = Counter()
    derivation_pattern_entries: defaultdict[str, set[str]] = defaultdict(set)

    counts = Counter()
    for ident in all_ids:
        check_entry = checklist.get(ident)
        app_entry = app.get(ident)
        game_rec = game.get(ident)
        check_name, check_kind, check_underlines = checklist_entry(check_entry) if check_entry else ("", "", [])
        app_name = (app_entry or {}).get("name", check_name)
        kind = check_kind or (
            "ethic" if ident.startswith("ethic_") else "civic" if ident.startswith("civic_") else ""
        )
        surfaces = app_surfaces(app_entry) if app_entry else {}
        app_links = []
        for surface, surface_data in surfaces.items():
            for link in surface_data["underlines"]:
                app_links.append({**link, "surface": surface})

        use_game_for_entry = False
        expected_underlines: list[dict] = []
        expected_tooltip = ""
        expected_name = ""
        if other == "game":
            if game_entry_usable(game_rec):
                g_name, g_kind, g_underlines, g_text = game_entry(game_rec)
                expected_underlines = g_underlines
                expected_tooltip = g_text
                expected_name = g_name
                use_game_for_entry = True
                kind = g_kind or kind
            elif expected_source_mode != "game" and check_entry:
                expected_underlines = check_underlines
                expected_tooltip = check_entry.get("tooltipText", "")
                expected_name = check_name
            else:
                reason = (game_rec or {}).get("status", "missing from game.json")
                entry_reports[ident] = {
                    "kind": kind,
                    "name": app_name or check_name,
                    "status": reason,
                    "compared": False,
                    "expectedSource": "",
                    "missingUnderlines": [],
                    "popupShortfalls": [],
                    "derivationMisses": [],
                }
                counts["entriesWithoutGameCapture"] += 1
                continue
        else:
            if check_entry:
                expected_underlines = check_underlines
                expected_tooltip = check_entry.get("tooltipText", "")
                expected_name = check_name
            else:
                continue

        if use_game_for_entry:
            counts["entriesUsingGameUnderlines"] += 1
        elif other == "game":
            counts["entriesUsingChecklistUnderlines"] += 1
        else:
            counts["entriesUsingChecklistUnderlines"] += 1

        missing = []
        matched_app = {}
        label_variants = []
        for expected in expected_underlines:
            label = expected["text"]
            label_matches = [link for link in app_links if labels_match(label, link["text"])]
            matches = list(label_matches)
            if not label_matches:
                matches = [
                    link for link in app_links
                    if targets_match(expected.get("target", ""), link.get("target", ""))
                ]
            best = None
            best_coverage = -1.0
            best_missing: list[str] = []
            for link in matches:
                coverage, missing_words = popup_coverage(expected.get("popupText", ""), link.get("popupText", ""))
                if coverage > best_coverage:
                    best_coverage = coverage
                    best_missing = missing_words
                    best = link
            record = {
                "text": label,
                "target": expected.get("target", ""),
                "expectedPopupWords": len(dict.fromkeys(popup_words(expected.get("popupText", "")))),
                "appSurfaces": sorted({link["surface"] for link in matches}),
                "matched": bool(matches),
            }
            if not matches:
                missing.append(record)
                pattern = label or expected.get("target", "")
                missing_patterns[pattern] += 1
                missing_pattern_entries[pattern].add(ident)
                counts["missingUnderlineOccurrences"] += 1
            else:
                matched_app[label] = best
                if not label_matches and best is not None:
                    label_variants.append({
                        "expectedText": label,
                        "appText": best.get("text", ""),
                        "expectedTarget": expected.get("target", ""),
                        "appTarget": best.get("target", ""),
                    })
                    counts["targetMatchedLabelVariants"] += 1
                if expected.get("popupText") and best is not None:
                    coverage, missing_words = popup_coverage(expected.get("popupText", ""), best.get("popupText", ""))
                    if coverage < threshold:
                        shortfall = {
                            "text": label,
                            "target": expected.get("target", ""),
                            "coverage": round(coverage, 3),
                            "missingWords": missing_words,
                            "appTarget": best.get("target", ""),
                            "appSurfaces": sorted({link["surface"] for link in matches}),
                            "expectedPopupWords": len(dict.fromkeys(popup_words(expected.get("popupText", "")))),
                            "appPopupWords": len(dict.fromkeys(popup_words(best.get("popupText", "")))),
                        }
                        counts["popupShortfallOccurrences"] += 1
                        for word in missing_words:
                            popup_word_patterns[word] += 1
                            popup_word_entries[word].add(ident)
                        target_key = expected.get("target", "") or label
                        popup_target_patterns[target_key] += 1
                        popup_target_entries[target_key].add(ident)
                        matched_app[label] = {**best, "shortfall": shortfall}

        popup_shortfalls = [
            value["shortfall"] for value in matched_app.values()
            if isinstance(value, dict) and value.get("shortfall")
        ]

        derivation_misses = []
        if check_entry and (game_entry_usable(game_rec) or other == "game"):
            if game_entry_usable(game_rec):
                g_name, g_kind, g_underlines, g_text = game_entry(game_rec)
                for game_link in g_underlines:
                    if not any(labels_match(game_link["text"], check_link["text"]) for check_link in check_underlines):
                        derivation_misses.append({
                            "text": game_link["text"],
                            "target": game_link.get("target", ""),
                        })
                        pattern = game_link["text"] or game_link.get("target", "")
                        derivation_patterns[pattern] += 1
                        derivation_pattern_entries[pattern].add(ident)
                        counts["derivationMissOccurrences"] += 1

        entry_reports[ident] = {
            "kind": kind,
            "name": expected_name or app_name,
            "compared": True,
            "expectedSource": "game" if use_game_for_entry else ("checklist" if other == "game" or expected_source_mode == "game-or-checklist" else ""),
            "expectedUnderlineCount": len(expected_underlines),
            "appUnderlineCount": len(app_links),
            "missingUnderlines": missing,
            "popupShortfalls": popup_shortfalls,
            "derivationMisses": derivation_misses,
            "labelVariants": label_variants,
            "appSurfaces": sorted(surfaces),
        }
        if missing:
            counts["entriesWithMissingUnderlines"] += 1
        if popup_shortfalls:
            counts["entriesWithPopupShortfalls"] += 1
        if derivation_misses:
            counts["entriesWithDerivationMisses"] += 1
        if not missing and not popup_shortfalls and not derivation_misses:
            counts["entriesWithNoIssues"] += 1
        counts["entriesCompared"] += 1

    def pattern_list(counter: Counter, example_map: defaultdict[str, set[str]], limit: int = 40) -> list[dict]:
        return [
            {"pattern": pattern, "count": count, "entries": sorted(example_map[pattern])[:12]}
            for pattern, count in counter.most_common(limit)
        ]

    totals = {
        "entries": len(all_ids),
        **{key: counts[key] for key in (
            "entriesCompared", "entriesWithNoIssues", "entriesWithMissingUnderlines",
            "entriesWithPopupShortfalls", "entriesWithDerivationMisses",
            "missingUnderlineOccurrences", "popupShortfallOccurrences", "derivationMissOccurrences",
            "targetMatchedLabelVariants",
            "entriesUsingGameUnderlines", "entriesUsingChecklistUnderlines", "entriesWithoutGameCapture",
        )},
    }
    return {
        "pair": pair_name,
        "left": left,
        "right": right,
        "generatedAt": datetime.now(timezone.utc).replace(microsecond=0).isoformat(),
        "sources": {
            "checklist": "checklist.json" if checklist else "missing",
            "app": "app.json" if app else "missing",
            "game": "game.json" if game else "missing",
            "expectedUnderlineSource": (
                "game where captured, else checklist" if expected_source_mode == "game-or-checklist"
                else "game captured entries only"
            ),
            "popupThreshold": threshold,
        },
        "rules": {
            "labelVariants": "app link with the same concept target slug as the expected underline matches even when its label differs; listed separately",
            "normalisation": "lowercase, icons and colour codes stripped, punctuation to spaces, plural-tolerant tokens",
            "missingUnderline": "expected underline label has no matching app link in any surface (fuzzy 0.9)",
            "popupShortfall": "best matching app popup covers less than threshold of the expected popup's distinct words",
            "derivationMiss": "game underline label has no predicted checklist underline",
        },
        "totals": totals,
        "patterns": {
            "missingUnderlines": pattern_list(missing_patterns, missing_pattern_entries),
            "popupShortfallWords": pattern_list(popup_word_patterns, popup_word_entries),
            "popupShortfallTargets": pattern_list(popup_target_patterns, popup_target_entries),
            "derivationMisses": pattern_list(derivation_patterns, derivation_pattern_entries),
        },
        "entries": entry_reports,
    }


def compare_derivation(checklist: dict, game: dict, pair_name: str) -> dict:
    all_ids = sorted(set(checklist) | set(game))
    reports = {}
    patterns: Counter = Counter()
    pattern_entries: defaultdict[str, set[str]] = defaultdict(set)
    counts = Counter()
    for ident in all_ids:
        check_entry = checklist.get(ident)
        game_rec = game.get(ident)
        if not check_entry or not game_entry_usable(game_rec):
            if not game_entry_usable(game_rec):
                counts["entriesWithoutGameCapture"] += 1
            continue
        check_name, check_kind, check_underlines = checklist_entry(check_entry)
        g_name, g_kind, g_underlines, g_text = game_entry(game_rec)
        misses = []
        for game_link in g_underlines:
            if not any(labels_match(game_link["text"], check_link["text"]) for check_link in check_underlines):
                misses.append({"text": game_link["text"], "target": game_link.get("target", "")})
                pattern = game_link["text"] or game_link.get("target", "")
                patterns[pattern] += 1
                pattern_entries[pattern].add(ident)
                counts["derivationMissOccurrences"] += 1
        reports[ident] = {
            "kind": check_kind or g_kind,
            "name": g_name or check_name,
            "compared": True,
            "gameUnderlineCount": len(g_underlines),
            "checklistUnderlineCount": len(check_underlines),
            "derivationMisses": misses,
        }
        counts["entriesCompared"] += 1
        if misses:
            counts["entriesWithDerivationMisses"] += 1
        else:
            counts["entriesWithNoIssues"] += 1
    return {
        "pair": pair_name,
        "left": "game",
        "right": "checklist",
        "generatedAt": datetime.now(timezone.utc).replace(microsecond=0).isoformat(),
        "sources": {
            "checklist": "checklist.json" if checklist else "missing",
            "game": "game.json" if game else "missing",
        },
        "totals": {
            "entries": len(all_ids),
            **{key: counts[key] for key in (
                "entriesCompared", "entriesWithNoIssues", "entriesWithDerivationMisses",
                "derivationMissOccurrences", "entriesWithoutGameCapture",
            )},
        },
        "patterns": {
            "derivationMisses": [
                {"pattern": pattern, "count": count, "entries": sorted(pattern_entries[pattern])[:12]}
                for pattern, count in patterns.most_common(40)
            ],
            "missingUnderlines": [],
            "popupShortfallWords": [],
            "popupShortfallTargets": [],
        },
        "entries": reports,
    }


def escape_cell(text: str) -> str:
    return str(text).replace("|", "\\|").replace("\n", " ")


def write_markdown(report: dict, path: Path) -> None:
    totals = report["totals"]
    patterns = report["patterns"]
    lines = [
        f"# UI audit: {report['pair']}",
        "",
        f"Generated: {report.get('generatedAt', '')}",
        "",
        "## Sources",
        "",
    ]
    for key, value in report.get("sources", {}).items():
        lines.append(f"- {key}: {value}")
    lines += [
        "",
        "## Totals",
        "",
        "| Measure | Count |",
        "| --- | ---: |",
    ]
    for key, value in totals.items():
        lines.append(f"| {key} | {value} |")

    def pattern_table(title: str, rows: list[dict], limit: int = 25) -> None:
        lines.extend(["", f"## Top patterns: {title}", ""])
        if not rows:
            lines.append("None.")
            return
        lines.append("| Pattern | Entries | Sample entries |")
        lines.append("| --- | ---: | --- |")
        for row in rows[:limit]:
            lines.append(
                f"| {escape_cell(row['pattern'])} | {row['count']} | "
                f"{escape_cell(', '.join(row.get('entries', [])[:6]))} |"
            )

    pattern_table("missing underlines", patterns.get("missingUnderlines", []))
    pattern_table("popup shortfall words", patterns.get("popupShortfallWords", []))
    pattern_table("popup shortfall targets", patterns.get("popupShortfallTargets", []))
    if patterns.get("derivationMisses"):
        pattern_table("derivation misses", patterns.get("derivationMisses", []))

    variants = [
        (ident, variant)
        for ident, entry in sorted(report["entries"].items())
        for variant in entry.get("labelVariants", [])
    ]
    if variants:
        lines += ["", "## Label variants matched by concept target", ""]
        lines += ["| Entry | Expected label | App label | Target |", "| --- | --- | --- | --- |"]
        for ident, variant in variants[:60]:
            lines.append(
                f"| {ident} | {escape_cell(variant['expectedText'])} | "
                f"{escape_cell(variant['appText'])} | {escape_cell(variant.get('appTarget', ''))} |"
            )
    lines += [
        "",
        "## Per entry",
        "",
        "| Entry | Kind | Source | Expected links | App links | Missing underlines | Popup shortfalls |",
        "| --- | --- | --- | ---: | ---: | --- | --- |",
    ]
    for ident, entry in sorted(report["entries"].items()):
        if not entry.get("compared"):
            if entry.get("status"):
                lines.append(f"| {ident} | {entry.get('kind', '')} | skipped | 0 | 0 | {escape_cell(entry.get('status', ''))} | |")
            continue
        missing = entry.get("missingUnderlines", [])
        shortfalls = entry.get("popupShortfalls", [])
        missing_text = "; ".join(item["text"] for item in missing)
        shortfall_text = "; ".join(
            f"{item['text']} ({item['coverage']:.0%}): {', '.join(item['missingWords'][:6])}"
            for item in shortfalls
        )
        source = "game" if entry.get("expectedSource") == "game" else "checklist"
        lines.append(
            f"| {ident} | {entry.get('kind', '')} | {source} | "
            f"{entry.get('expectedUnderlineCount', 0)} | {entry.get('appUnderlineCount', 0)} | "
            f"{escape_cell(missing_text)} | {escape_cell(shortfall_text)} |"
        )
    lines.append("")
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text("\n".join(lines), encoding="utf-8")


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("left", nargs="?", default="checklist", choices=("checklist", "app", "game"))
    parser.add_argument("right", nargs="?", default="app", choices=("checklist", "app", "game"))
    parser.add_argument("--dir", type=Path, default=DATA_ROOT)
    parser.add_argument("--out", type=Path, default=None, help="output path prefix (writes .md and .json)")
    parser.add_argument("--threshold", type=float, default=0.9)
    args = parser.parse_args()

    data = {
        "checklist": load_data("checklist", args.dir),
        "app": load_data("app", args.dir),
        "game": load_data("game", args.dir),
    }
    for name in (args.left, args.right):
        if data[name] is None:
            if name == "game":
                raise SystemExit(f"{args.dir / 'game.json'} does not exist yet")
            raise SystemExit(f"{args.dir / (name + '.json')} does not exist")
    report = compare_pair(args.left, args.right, data, args.threshold, use_game=True)
    prefix = args.out or args.dir / "reports" / report["pair"]
    prefix.parent.mkdir(parents=True, exist_ok=True)
    json_path = prefix.with_suffix(".json")
    md_path = prefix.with_suffix(".md")
    json_path.write_text(json.dumps(report, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    write_markdown(report, md_path)
    totals = report["totals"]
    print(
        f"{report['pair']}: {totals.get('entriesCompared', 0)} compared, "
        f"{totals.get('entriesWithMissingUnderlines', 0)} with missing underlines "
        f"({totals.get('missingUnderlineOccurrences', 0)}), "
        f"{totals.get('entriesWithPopupShortfalls', 0)} with popup shortfalls "
        f"({totals.get('popupShortfallOccurrences', 0)})"
        + (f", {totals.get('derivationMissOccurrences', 0)} derivation misses" if totals.get("derivationMissOccurrences") is not None else "")
    )
    print(f"wrote {md_path} and {json_path}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
