#!/usr/bin/env python3
"""Merge the links of tooltips captured at a smaller UI scale into the scale 1 records whose
tooltip runs past the screen bottom (tooltipClipped).

capture.py --gui-scale 0.8 --out <scaled folder> captures such a tooltip whole. For each record
this script pairs the scaled links with the scale 1 links in reading order by popup title or
link text, fits scale 1 rows to scaled rows through the pairs, and adds every unpaired scaled
link whose row falls in the last BOTTOM_MARGIN rows of the scale 1 tooltip or below it to the
scale 1 record, with "source": "gui_scale_<scale>". The scaled tooltip and the added popups
are copied next to the record's images, and the record gets a scaledCapture block with the
counts. Run capture.py --ocr-only afterwards to read the added links with the OCR scale for
their UI scale.
"""

import argparse
import difflib
import json
from pathlib import Path
import shutil
import sys

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))

from capture import DATA_ROOT, normalise, write_json  # noqa: E402
from vision import UNDERLINE_MARGIN  # noqa: E402

MIN_SIMILAR = 0.75
# find_underlines skips the last UNDERLINE_MARGIN rows of the scale 1 box, which ends at the
# screen bottom; one more row absorbs the row fit error.
BOTTOM_MARGIN = UNDERLINE_MARGIN + 1


def parse_args():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--data", type=Path, default=DATA_ROOT, help="data folder with game.json (default ui-audit)")
    ap.add_argument("--scaled", type=Path, default=DATA_ROOT / "scaled", help="data folder of the scaled capture")
    ap.add_argument("--only", help="comma-separated entry ids")
    return ap.parse_args()


def similar(a, b):
    a, b = normalise(a or ""), normalise(b or "")
    return difflib.SequenceMatcher(None, a, b).ratio() if a and b else 0.0


def pair_score(base, scaled):
    """How well a scale 1 link and a scaled link agree: the better of popup title and link text
    similarity, 0 below MIN_SIMILAR."""
    score = max(similar(base.get("popupTitle"), scaled.get("popupTitle")), similar(base.get("text"), scaled.get("text")))
    return score if score >= MIN_SIMILAR else 0.0


def reading_order(links):
    return sorted(range(len(links)), key=lambda i: (links[i]["line"][2], links[i]["line"][0]))


def pair_links(base, scaled):
    """Order-keeping pairs (base index, scaled index) with the largest total pair_score."""
    b, s = reading_order(base), reading_order(scaled)
    best = [[0.0] * (len(s) + 1) for _ in range(len(b) + 1)]
    for i in range(1, len(b) + 1):
        for j in range(1, len(s) + 1):
            best[i][j] = max(best[i - 1][j], best[i][j - 1], best[i - 1][j - 1] + pair_score(base[b[i - 1]], scaled[s[j - 1]]))
    pairs = []
    i, j = len(b), len(s)
    while i and j:
        score = pair_score(base[b[i - 1]], scaled[s[j - 1]])
        if score and best[i][j] == best[i - 1][j - 1] + score:
            pairs.append((b[i - 1], s[j - 1]))
            i, j = i - 1, j - 1
        elif best[i][j] == best[i - 1][j]:
            i -= 1
        else:
            j -= 1
    return pairs[::-1]


def fit_rows(base, scaled, pairs, scale):
    """(a, c) with scale 1 row = a + c * scaled row, fitted through the pairs; 1 / scale with no
    offset when fewer than two pairs."""
    points = [(scaled[j]["line"][2], base[i]["line"][2]) for i, j in pairs]
    if len(points) < 2 or len({x for x, _ in points}) < 2:
        return 0.0, 1 / scale
    n = len(points)
    mx = sum(x for x, _ in points) / n
    my = sum(y for _, y in points) / n
    c = sum((x - mx) * (y - my) for x, y in points) / sum((x - mx) ** 2 for x, _ in points)
    return my - c * mx, c


def merge(record, scaled_record, data, scaled_data, entry_id):
    scale = scaled_record["guiScale"]
    source = f"gui_scale_{scale:g}"
    folder = data / "game" / entry_id
    for old in folder.glob("scaled_*.png"):
        old.unlink()
    base = [u for u in record["underlines"] if not u.get("source")]
    scaled = scaled_record["underlines"]
    pairs = pair_links(base, scaled)
    a, c = fit_rows(base, scaled, pairs, scale)
    paired = {j for _, j in pairs}
    bottom = record["tooltipBox"][3] - BOTTOM_MARGIN
    added, unpaired_visible = [], []
    for j in reading_order(scaled):
        if j in paired:
            continue
        link = scaled[j]
        if a + c * link["line"][2] < bottom:
            unpaired_visible.append(link.get("text", ""))
            continue
        merged = {key: value for key, value in link.items() if key != "failedShot"}
        merged["source"] = source
        if link.get("popupPng"):
            name = f"scaled_u{len(added) + 1:02d}.png"
            shutil.copy2(scaled_data / link["popupPng"], folder / name)
            merged["popupPng"] = f"game/{entry_id}/{name}"
        added.append(merged)
    shutil.copy2(scaled_data / scaled_record["tooltipPng"], folder / "scaled_tooltip.png")
    record["underlines"] = base + added
    record["scaledCapture"] = {
        "source": source,
        "guiScale": scale,
        "tooltipPng": f"game/{entry_id}/scaled_tooltip.png",
        "tooltipBox": scaled_record["tooltipBox"],
        "lines": [u["line"] for u in scaled],
        "links": len(scaled),
        "paired": len(pairs),
        "added": len(added),
        "unpairedAboveBottom": unpaired_visible,
        "baseUnpaired": [base[i].get("text", "") for i in range(len(base)) if i not in {i for i, _ in pairs}],
        "rowFit": [round(a, 2), round(c, 4)],
    }
    return record["scaledCapture"]


def main():
    args = parse_args()
    game = json.loads((args.data / "game.json").read_text(encoding="utf-8"))
    scaled_game = json.loads((args.scaled / "game.json").read_text(encoding="utf-8"))
    only = set(args.only.split(",")) if args.only else None
    report = {}
    for entry_id, record in game.items():
        if only and entry_id not in only or not record.get("tooltipClipped"):
            continue
        scaled_record = scaled_game.get(entry_id)
        if not scaled_record or not str(scaled_record.get("status", "")).startswith("captured"):
            report[entry_id] = "no scaled capture"
            continue
        report[entry_id] = merge(record, scaled_record, args.data, args.scaled, entry_id)
    write_json(args.data / "game.json", game)
    print(json.dumps({k: v if isinstance(v, str) else {x: v[x] for x in ("links", "paired", "added", "unpairedAboveBottom", "baseUnpaired")}
                      for k, v in report.items()}, indent=1, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    sys.exit(main())
