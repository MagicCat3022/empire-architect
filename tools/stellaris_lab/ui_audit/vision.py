"""Image analysis for game tooltip captures: tooltip boxes and underlined links.

Measured on Stellaris 4.6.2 with UI Overhaul Dynamic at 1920x1059 (2026-12-20):
- A tooltip is a dark panel, about 87 % opaque, with a thin teal frame. Its rows and columns
  differ from a screenshot without it far more than the menu's own animation does, so the
  panel shows as a plateau in the row and column profiles of the difference image.
- A link is underlined by a 2-pixel line in a darker shade of the link colour, one pixel under
  the glyphs (Free Haven in Corvee System: rows 636-637, colour 20,118,106).
"""

import numpy as np

DIFF_THRESHOLD = 15
TEXT_MIN = 70


def as_array(image):
    return np.asarray(image.convert("RGB")).astype(np.int16)


def _longest_run(mask, around=None):
    """Return (start, end) of the run of True values containing `around`, else the longest run."""
    runs = []
    start = None
    for i, value in enumerate(mask):
        if value and start is None:
            start = i
        elif not value and start is not None:
            runs.append((start, i - 1))
            start = None
    if start is not None:
        runs.append((start, len(mask) - 1))
    if not runs:
        return None
    if around is not None:
        for run in runs:
            if run[0] <= around <= run[1]:
                return run
    return max(runs, key=lambda run: run[1] - run[0])


def find_panel(shot, reference, region=None, min_size=40):
    """Find the box (x, y, w, h) of the panel that `shot` adds to `reference`.

    region (x, y, w, h) limits the search, for a nested popup inside a known area.
    Returns None when no panel stands out.
    """
    a = as_array(shot)
    b = as_array(reference)
    ox, oy = 0, 0
    if region:
        x, y, w, h = region
        a = a[y:y + h, x:x + w]
        b = b[y:y + h, x:x + w]
        ox, oy = x, y
    changed = np.abs(a - b).max(axis=2) > DIFF_THRESHOLD
    rows = changed.sum(axis=1)
    if rows.max() < min_size:
        return None
    row_run = _longest_run(rows > 0.4 * rows.max(), around=int(rows.argmax()))
    cols = changed[row_run[0]:row_run[1] + 1].sum(axis=0)
    col_run = _longest_run(cols > 0.4 * cols.max(), around=int(cols.argmax()))
    rows = changed[:, col_run[0]:col_run[1] + 1].sum(axis=1)
    row_run = _longest_run(rows > 0.25 * (col_run[1] - col_run[0] + 1), around=int(rows.argmax()))
    if row_run is None:
        return None
    w = col_run[1] - col_run[0] + 1
    h = row_run[1] - row_run[0] + 1
    if w < min_size or h < min_size:
        return None
    return (ox + col_run[0], oy + row_run[0], w, h)


def _teal(a):
    r, g, b = a[:, :, 0], a[:, :, 1], a[:, :, 2]
    return (g >= r + 10) & (g >= 40) & (g <= 140) & (b >= r) & (r <= 70)


def _vertical_lines(mask, min_length, max_gap=30):
    """Thin vertical runs of True: [(x, y0, y1)], with both side columns two pixels away mostly
    False. Runs split by up to max_gap rows count as one: a frame line loses its colour where
    it crosses a bright icon under the panel.
    """
    height, width = mask.shape
    lines = []
    for x in range(width):
        col = mask[:, x]
        if col.sum() < min_length:
            continue
        rows = np.flatnonzero(col)
        breaks = np.flatnonzero(np.diff(rows) > max_gap + 1)
        starts = np.concatenate(([rows[0]], rows[breaks + 1]))
        ends = np.concatenate((rows[breaks], [rows[-1]]))
        for start, end in zip(starts, ends):
            if end - start + 1 < min_length:
                continue
            left = mask[start:end + 1, x - 2].mean() if x >= 2 else 0.0
            right = mask[start:end + 1, x + 2].mean() if x + 2 < width else 0.0
            if left < 0.3 and right < 0.3:
                lines.append((x, int(start), int(end)))
    return lines


def find_frame(shot, reference, anchor=None, min_length=60, min_width=100, max_width=600, max_distance=None,
               panel=None):
    """Find a tooltip or popup by its teal frame. Returns the panel box (x, y, w, h) with the
    3-pixel margin outside the frame, or None.

    Candidates are pairs of thin vertical lines whose pixels are teal in `shot` and differ from
    `reference` (the frame can lie over teal UI). The rows of a pair run between its top and
    bottom frame rows, rows where most pixels between the lines changed; without both, between
    the rows the panel darkens (a popup over a tooltip), or along the lines when their extents
    match. Lines of unequal extent pair only when each covers half of those rows: changing UI
    next to a frame line (an animated portrait) lengthens or splits it.

    panel is the box of a panel already in `reference` (the locked tooltip under a link popup):
    the game pins both panels to the same screen edge, so a popup frame line can lie on the
    tooltip frame line and not differ from the reference. Teal lines in the first and last 7
    columns of panel count as candidates too.

    With anchor (x, y), the cursor, the pair whose box lies nearest to it wins, then a pair of
    matched lines, then the smaller box (a popup over a tooltip can pair with a tooltip frame
    line); otherwise the largest. max_distance drops boxes farther than that from the anchor.
    """
    a = as_array(shot)
    b = as_array(reference)
    changed = np.abs(a - b).max(axis=2) > 10
    teal = _teal(a)
    lines = _vertical_lines(teal & changed, min_length)
    if panel:
        edge = lambda x: panel[0] <= x <= panel[0] + 6 or panel[0] + panel[2] - 7 <= x < panel[0] + panel[2]
        lines = sorted(set(lines) | {line for line in _vertical_lines(teal, min_length) if edge(line[0])})
    height, width = a.shape[:2]
    # A popup pinned to the right screen edge can merge its frame line with a tooltip frame line
    # two pixels away, which is then no thin line; the screen edge stands in.
    lines.append((width, 0, height - 1))
    best = None
    for i, (x1, s1, e1) in enumerate(lines):
        for x2, s2, e2 in lines[i + 1:]:
            if not min_width <= x2 - x1 <= max_width:
                continue
            matched = abs(s1 - s2) <= 4 and abs(e1 - e2) <= 4
            span = _frame_rows(a, b, changed, x1, x2, max(0, min(s1, s2) - 6), min(height - 1, max(e1, e2) + 6))
            if span is None:
                if not matched:
                    continue
                span = (min(s1, s2), max(e1, e2))
            y1, y2 = span
            if y2 - y1 < min_length:
                continue
            if not matched and min(_cover(s1, e1, y1, y2), _cover(s2, e2, y1, y2)) < 0.5:
                continue
            if anchor is not None:
                dx = max(x1 - anchor[0], 0, anchor[0] - x2)
                dy = max(y1 - anchor[1], 0, anchor[1] - y2)
                if max_distance is not None and max(dx, dy) > max_distance:
                    continue
                score = (-(dx * dx + dy * dy), matched, -(x2 - x1) * (y2 - y1))
            else:
                score = (matched, (x2 - x1) * (y2 - y1))
            if best is None or score > best[0]:
                best = (score, x1, y1, x2, y2)
    if best is None:
        return None
    _, x1, y1, x2, y2 = best
    left, top = max(0, x1 - 3), max(0, y1 - 3)
    return (left, top, min(width, x2 + 4) - left, min(height, y2 + 4) - top)


def cut_at_bottom(panel, box, screen_height, solid):
    """Whether a panel image (cropped at box on a screen screen_height rows tall) runs past the
    screen bottom: the box reaches the last rows and none of its last 8 rows is a frame row, a
    row where at least `solid` of the pixels between the side lines are teal."""
    if box[1] + box[3] < screen_height - 2:
        return False
    teal = _teal(as_array(panel))[-8:, 8:-8]
    return bool(teal.size == 0 or teal.mean(axis=1).max() < solid)


def _cover(start, end, y1, y2):
    """Share of rows y1..y2 that the line start..end covers."""
    return max(0, min(end, y2) - max(start, y1)) / max(1, y2 - y1)


def _frame_rows(a, b, changed, x1, x2, y1, y2):
    """Rows y1..y2 of a frame between columns x1 and x2: its top and bottom frame rows (most
    pixels between the columns changed), else the first and last rows the panel darkens,
    widened by the 3-pixel frame; None when neither shows."""
    if y2 - y1 < 2:
        return None
    inner = slice(x1 + 4, x2 - 3)
    edges = np.flatnonzero(changed[y1:y2 + 1, inner].mean(axis=1) >= 0.7)
    if len(edges) >= 2 and edges[-1] - edges[0] > 8:
        return y1 + int(edges[0]), y1 + int(edges[-1])
    darker = (a[y1:y2 + 1, inner].max(axis=2) - b[y1:y2 + 1, inner].max(axis=2)) <= -8
    rows = np.flatnonzero(darker.mean(axis=1) >= 0.5)
    if len(rows) == 0:
        return None
    return max(y1, y1 + int(rows[0]) - 3), min(y2, y1 + int(rows[-1]) + 3)


def find_underlines(image, box=None, min_length=16, margin=8):
    """Find underlined links in a tooltip image; box limits the search to the panel and drops
    lines within margin pixels of its edges (the frame).

    Returns a list of {"bbox": [x, y, w, h], "line": [x0, x1, y], "color": [r, g, b]} where bbox
    covers the underlined text (12 px above the line), in the image's coordinates.
    """
    a = as_array(image)
    ox, oy = 0, 0
    if box:
        x, y, w, h = box
        a = a[y:y + h, x:x + w]
        ox, oy = x, y
    height, width, _ = a.shape
    bright = a.max(axis=2) >= TEXT_MIN
    found = []
    used = np.zeros_like(bright)
    rows = range(margin, height - margin) if box else range(2, height - 3)
    for y in rows:
        row = bright[y] & ~used[y]
        if row.sum() < min_length:
            continue
        x = 0
        while x < width:
            if not row[x]:
                x += 1
                continue
            start = x
            while x < width and row[x]:
                x += 1
            end = x - 1
            length = end - start + 1
            if length < min_length or length > 0.8 * width:
                continue
            if box and (start < margin or end >= width - margin):
                continue
            segment = a[y, start:end + 1]
            # An underline is one flat colour; a glyph row through text is not.
            if segment.std(axis=0).max() > 18:
                continue
            # Links are teal; the red Blocker icon ends in a flat 16-pixel row too.
            colour = segment.mean(axis=0)
            if colour[1] < colour[0] + 40 or colour[2] < colour[0] + 30:
                continue
            below = bright[y + 2, start:end + 1].mean()
            above = bright[max(0, y - 6):y - 1, start:end + 1].any(axis=0).mean()
            if below > 0.3 or above < 0.3:
                continue
            thick = bright[y + 1, start:end + 1].mean() > 0.8
            used[y:y + 2, start:end + 1] = True
            found.append({
                "bbox": [int(ox + start), int(oy + y - 12), int(length), 14],
                "line": [int(ox + start), int(ox + end), int(oy + y)],
                "color": [int(v) for v in colour],
                "thick": bool(thick),
            })
    return found
