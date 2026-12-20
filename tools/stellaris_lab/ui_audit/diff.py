"""Compare two of the civic/ethic audit datasets: checklist, app and game.

Writes a Markdown and JSON report. See README.md.
"""

from __future__ import annotations

import argparse
import difflib
import json
import re
import sys
from collections import Counter, defaultdict
from datetime import datetime, timezone
from pathlib import Path

HERE = Path(__file__).resolve().parent
REPO = HERE.parents[2]
sys.path.insert(0, str(REPO / "tools" / "wiki_generator"))

from eac_wiki.playset import PlaysetError, add_playset_arguments, playset_from_args  # noqa: E402

DATA_ROOT = Path("C:/Users/Magic/AppData/Local/eac-stellaris-lab/ui-audit")
GAME_ROOT = Path("C:/Program Files (x86)/Steam/steamapps/common/Stellaris")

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


# Windows OCR of the game's font confuses these letters. Substituting one for the other costs
# OCR_SUB_COST instead of 1 in the weighted edit distance.
OCR_CONFUSIONS = frozenset(
    frozenset(pair) for pair in (
        ("q", "g"), ("q", "a"), ("q", "o"), ("l", "i"), ("l", "t"), ("l", "1"), ("i", "j"),
        ("i", "1"), ("0", "o"), ("v", "y"), ("c", "e"), ("5", "s"),
    )
)
OCR_SUB_COST = 0.25
OCR_JUNK_COST = 0.35  # leading characters the OCR invents before a label ("fft", "@", "OG")
OCR_JUNK_MAX = 3
OCR_LABEL_DISTANCE = 0.2  # weighted distance per character of the longer label
OCR_LABEL_MIN_LENGTH = 5
OCR_WORD_DISTANCE = 0.15
OCR_WORD_MIN_LENGTH = 5


TIER_SUFFIX_RE = re.compile(r"\s*\([IVXOl1]{1,4}\)\s*$")
NEGATION_PREFIX_RE = re.compile(r"^\s*non[-\s]+", re.IGNORECASE)


def ocr_skeleton(text: str) -> str:
    """Normalised label for OCR-tolerant matching.

    Folds the letter pair rn/m together (OCR reads "rn" as "m"), and drops a trailing technology
    tier such as "(II)" and a leading "non-", which the game underlines and the app leaves out
    of the link label.
    """
    text = TIER_SUFFIX_RE.sub("", NEGATION_PREFIX_RE.sub("", str(text or "").replace("ß", "b")))
    return normalize_label(text).replace("rn", "m")


def weighted_distance(a: str, b: str) -> float:
    previous = [float(j) for j in range(len(b) + 1)]
    for i, ca in enumerate(a, 1):
        current = [float(i)]
        for j, cb in enumerate(b, 1):
            if ca == cb:
                sub = 0.0
            elif frozenset((ca, cb)) in OCR_CONFUSIONS:
                sub = OCR_SUB_COST
            else:
                sub = 1.0
            current.append(min(previous[j] + 1.0, current[j - 1] + 1.0, previous[j - 1] + sub))
        previous = current
    return previous[-1]


def ocr_distance(a: str, b: str, junk_max: int = 0) -> float:
    """Weighted edit distance where up to junk_max leading characters of either string are cheap to drop."""
    best = weighted_distance(a, b)
    for k in range(1, junk_max + 1):
        if k < len(a):
            best = min(best, OCR_JUNK_COST * k + weighted_distance(a[k:], b))
        if k < len(b):
            best = min(best, OCR_JUNK_COST * k + weighted_distance(a, b[k:]))
    return best


def ocr_labels_match(expected: str, actual: str) -> float | None:
    """Distance per character when the labels differ only by OCR noise, else None."""
    a, b = ocr_skeleton(expected), ocr_skeleton(actual)
    longest = max(len(a), len(b))
    if longest < OCR_LABEL_MIN_LENGTH or not a or not b or abs(len(a) - len(b)) > OCR_JUNK_MAX + 0.2 * longest:
        return None
    distance = ocr_distance(a, b, OCR_JUNK_MAX) / longest
    return distance if distance <= OCR_LABEL_DISTANCE else None


def word_near(word: str, other: str) -> bool:
    word, other = word.replace("rn", "m"), other.replace("rn", "m")
    if len(word) < OCR_WORD_MIN_LENGTH or len(other) < OCR_WORD_MIN_LENGTH or abs(len(word) - len(other)) > 2:
        return False
    return ocr_distance(word, other) / max(len(word), len(other)) <= OCR_WORD_DISTANCE


def popup_coverage(
    expected: str,
    actual: str,
    fuzzy: float = 0.86,
    vocabulary: set[str] | None = None,
    accepted: list[dict] | None = None,
) -> tuple[float, list[str]]:
    """Share of the expected popup's distinct words found in the actual popup.

    Without a vocabulary the match is strict (exact word or difflib ratio >= fuzzy). With one,
    two more kinds of word count as covered and are appended to accepted: a word within OCR
    distance of an actual word, and a non-numeric word that appears nowhere in the vocabulary
    (the text of the checklist and the app), which can only be OCR garbage.
    """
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
            continue
        if vocabulary is not None:
            near = next((other for other in actual_words if word_near(word, other)), None)
            if near is not None:
                covered += 1
                if accepted is not None:
                    accepted.append({"word": word, "reason": "ocr-near", "appWord": near})
                continue
            if word not in vocabulary and not word.isdigit():
                covered += 1
                if accepted is not None:
                    accepted.append({"word": word, "reason": "not-in-vocabulary"})
                continue
        missing.append(word)
    return covered / len(expected_words), missing


def labels_match(expected: str, actual: str, fuzzy: float = 0.9) -> bool:
    a, b = normalize_label(expected), normalize_label(actual)
    if not a or not b:
        return False
    if a == b:
        return True
    return difflib.SequenceMatcher(None, a, b).ratio() >= fuzzy


def localisation_words(directories: list[Path]) -> set[str]:
    words: set[str] = set()
    for directory in directories:
        for path in directory.rglob("*.yml"):
            words.update(popup_words(path.read_text(encoding="utf-8-sig", errors="replace")))
    return words


def build_vocabulary(checklist: dict, app: dict, localisation: list[Path] = ()) -> set[str]:
    """Every word of the game and mod localisation, the checklist and the app: what the game text can contain."""
    vocabulary: set[str] = localisation_words(list(localisation))

    def add(text: str) -> None:
        vocabulary.update(popup_words(text))

    for entry in checklist.values():
        add(entry.get("name", ""))
        add(entry.get("tooltipText", ""))
        for item in entry.get("underlines", []):
            add(item.get("text", ""))
            add(item.get("popupText", ""))
    for entry in app.values():
        add(entry.get("name", ""))
        for surface in (entry.get("surfaces") or {}).values():
            if isinstance(surface, dict):
                add(surface.get("text", ""))
                for item in surface.get("underlines", []):
                    add(item.get("text", ""))
                    add(item.get("popupText", ""))
    return vocabulary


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
            "popupTitle": item.get("popupTitle", ""),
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


def compare_pair(
    left: str, right: str, data: dict[str, dict | None], threshold: float, use_game: bool,
    localisation: list[Path] = (),
) -> dict:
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
    vocabulary = build_vocabulary(checklist, app, localisation)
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
        tolerated_labels = []
        tolerated_popups = []
        for position, expected in enumerate(expected_underlines):
            label = expected["text"]
            label_matches = [link for link in app_links if labels_match(label, link["text"])]
            matches = list(label_matches)
            if not label_matches:
                ocr_matches = [
                    (link, distance) for link in app_links
                    if (distance := ocr_labels_match(label, link["text"])) is not None
                ]
                if ocr_matches:
                    matches = [link for link, _ in ocr_matches]
                    nearest = min(ocr_matches, key=lambda pair: pair[1])
                    tolerated_labels.append({
                        "text": label,
                        "appText": nearest[0]["text"],
                        "distance": round(nearest[1], 3),
                        "target": nearest[0].get("target", ""),
                    })
                    label_matches = matches
                    counts["ocrToleratedLabels"] += 1
            if not label_matches:
                matches = [
                    link for link in app_links
                    if targets_match(expected.get("target", ""), link.get("target", ""))
                ]
            title = expected.get("popupTitle", "")
            if not matches and title:
                # The game underlines each line of a wrapped link separately and the capture reads
                # the fragment as a label ("Thermotechnic" / "Mentors"); the popup title names the
                # whole link. Several labels can also open one concept.
                matches = [
                    link for link in app_links
                    if labels_match(title, link["text"]) or ocr_labels_match(title, link["text"]) is not None
                ]
                if matches:
                    label_matches = matches
                    tolerated_labels.append({
                        "text": label,
                        "appText": matches[0]["text"],
                        "distance": None,
                        "via": "popup title " + title,
                        "target": matches[0].get("target", ""),
                    })
                    counts["popupTitleMatchedLabels"] += 1
            if not matches:
                # A wrapped link read as two fragments: the label joined to the previous or next
                # game underline names one app link.
                neighbours = []
                if position > 0:
                    neighbours.append(expected_underlines[position - 1]["text"] + " " + label)
                if position + 1 < len(expected_underlines):
                    neighbours.append(label + " " + expected_underlines[position + 1]["text"])
                for joined in neighbours:
                    matches = [
                        link for link in app_links
                        if labels_match(joined, link["text"]) or ocr_labels_match(joined, link["text"]) is not None
                    ]
                    if matches:
                        label_matches = matches
                        tolerated_labels.append({
                            "text": label,
                            "appText": matches[0]["text"],
                            "distance": None,
                            "via": "joined with neighbour: " + joined,
                            "target": matches[0].get("target", ""),
                        })
                        counts["popupTitleMatchedLabels"] += 1
                        break
            best = None
            best_coverage = -1.0
            best_missing: list[str] = []
            best_accepted: list[dict] = []
            for link in matches:
                accepted: list[dict] = []
                coverage, missing_words = popup_coverage(
                    expected.get("popupText", ""), link.get("popupText", ""),
                    vocabulary=vocabulary, accepted=accepted,
                )
                if coverage > best_coverage:
                    best_coverage = coverage
                    best_missing = missing_words
                    best_accepted = accepted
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
                    coverage, missing_words = best_coverage, best_missing
                    if best_accepted:
                        strict_coverage, _ = popup_coverage(expected.get("popupText", ""), best.get("popupText", ""))
                        tolerated_popups.append({
                            "text": label,
                            "target": expected.get("target", ""),
                            "strictCoverage": round(strict_coverage, 3),
                            "coverage": round(coverage, 3),
                            "newlyPassing": strict_coverage < threshold <= coverage,
                            "accepted": best_accepted,
                        })
                        counts["ocrToleratedPopupWords"] += len(best_accepted)
                        if strict_coverage < threshold <= coverage:
                            counts["ocrToleratedPopupsNowPassing"] += 1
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
            "toleratedLabels": tolerated_labels,
            "toleratedPopups": tolerated_popups,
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
            "targetMatchedLabelVariants", "ocrToleratedLabels", "popupTitleMatchedLabels", "ocrToleratedPopupWords",
            "ocrToleratedPopupsNowPassing",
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
            "missingUnderline": "expected underline label has no matching app link in any surface (fuzzy 0.9, then OCR-tolerant weighted edit distance)",
            "ocrTolerance": (
                "labels: weighted edit distance <= 0.2 per character after folding rn/m, ß/b, with q/g/a/o, l/i/t, i/j, v/y, c/e, 0/o cheap and "
                "up to 3 junk leading characters dropped cheaply; popup words: a missing word counts as covered when it is within "
                "OCR distance of an app popup word or is a non-numeric word found nowhere in the game and mod localisation, the checklist or the app text. "
                "A label with no match whose game popup title matches an app link label counts as matched (wrapped links read as fragments). "
                "Every accepted case is listed per entry under toleratedLabels and toleratedPopups"
            ),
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

    tolerated = [
        (ident, item)
        for ident, entry in sorted(report["entries"].items())
        for item in entry.get("toleratedLabels", [])
    ]
    if tolerated:
        lines += ["", "## Underline labels accepted by OCR tolerance", ""]
        lines += ["| Entry | Game label | App label | Distance or popup title |", "| --- | --- | --- | --- |"]
        for ident, item in tolerated:
            how = item.get("via") or item["distance"]
            lines.append(
                f"| {ident} | {escape_cell(item['text'])} | {escape_cell(item['appText'])} | {escape_cell(how)} |"
            )
    passing = [
        (ident, item)
        for ident, entry in sorted(report["entries"].items())
        for item in entry.get("toleratedPopups", [])
        if item.get("newlyPassing")
    ]
    if passing:
        lines += ["", "## Popups that pass only through OCR tolerance", ""]
        lines += ["| Entry | Link | Strict | Tolerant | Accepted words |", "| --- | --- | ---: | ---: | --- |"]
        for ident, item in passing:
            words = ", ".join(
                f"{a['word']}" + (f"~{a['appWord']}" if a["reason"] == "ocr-near" else "?")
                for a in item["accepted"]
            )
            lines.append(
                f"| {ident} | {escape_cell(item['text'])} | {item['strictCoverage']:.0%} | "
                f"{item['coverage']:.0%} | {escape_cell(words)} |"
            )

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
    parser.add_argument(
        "--localisation", type=Path, nargs="*", default=None,
        help="localisation folders whose words count as game text (default: the game's and the playset mods' English folders)",
    )
    add_playset_arguments(parser)
    args = parser.parse_args()
    if args.localisation is None:
        try:
            mod_roots = [mod.path for mod in playset_from_args(args)]
        except PlaysetError as exc:
            parser.error(str(exc))
        candidates = [GAME_ROOT / "localisation" / "english", *(root / "localisation" / "english" for root in mod_roots)]
        args.localisation = [path for path in candidates if path.exists()]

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
    report = compare_pair(args.left, args.right, data, args.threshold, use_game=True, localisation=args.localisation)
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
