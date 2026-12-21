# UI audit tools

Tools in `tools/stellaris_lab/ui_audit/` compare the civic and ethic tooltips the active mod
playset shows in the game and the Empire Planner app. Data and images live outside the repo in
`C:/Users/Magic/AppData/Local/eac-stellaris-lab/ui-audit/`. The shared entry set is every
effective civic and ethic of the playset. `checklist.py` reads them from the playset's
`common/governments/civics` and `common/ethics` in load order; `capture.py` and
`make_userdir.py` read `planner/data.js` in the planner repo, which `planner/generate.py`
builds from the same playset. The entry count changes with the playset (451 on 2026-12-20:
414 civics and 37 ethics). The playset comes from `dlc_load.json` in the Stellaris user folder:
the enabled mods in load order, from their descriptors' `path=`.

## checklist.py

```
python tools/stellaris_lab/ui_audit/checklist.py
```

Predicts each game tooltip from game and playset English localisation and writes
`checklist.json`. It reads the playset's `common/governments/civics` and `common/ethics` for
the entries and localisation keys, its `common/game_concepts` files for concept popup text, and
its `common/scripted_variables` for `$@variable|format$` references. Each underline is a
`['concept']` or `['concept', label]` reference, or a `§H$entity$§!` concept reference; plain
coloured highlights and `$entity$` references are not underlines. `--out` and `--game-root`
override the default paths. `--user-dir`, `--dlc-load` and repeatable `--mod-path MOD=FOLDER`
select the playset; the entry count changes with it. The summary prints entry, underline and
warning counts.

Run the checklist tests with:

```
python -X utf8 -m unittest discover -s tools/stellaris_lab/ui_audit
```

## extract_app.js

With the planner app served at `http://localhost:8765/`, run in an omp eval cell:

```
const { run } = await import('./tools/stellaris_lab/ui_audit/extract_app.js');
const stats = await run(browser, { out: 'C:/Users/Magic/AppData/Local/eac-stellaris-lab/ui-audit/app.json' });
```

It opens headless tabs, iterates every civic and ethic in `planner/data.js` of the planner repo
(the default `repo` is the repo root derived from the script location), and writes `app.json`.
For each entry it reads the list hover tooltip and the `#inspector` dossier, opens all details,
and records the text, keyword links (`.term`, with their popup text) and styled highlights
(`.term-highlight`). Options: `repo`, `url`, `out`, `tabs` (default 6), `chunkSize` (default
5), `ids` (entry subset) and `progress` (`false` turns off progress lines). The returned stats
list missing surfaces, missing popups and errored entries.

## diff.py

```
python tools/stellaris_lab/ui_audit/diff.py checklist app
python tools/stellaris_lab/ui_audit/diff.py game app
python tools/stellaris_lab/ui_audit/diff.py game checklist
```

Compares any two of `checklist`, `app` and `game`. The `checklist app` pair uses game
underlines where `game.json` has a captured entry and checklist underlines otherwise; without
`game.json` it compares checklist against app directly. It writes
`reports/<left>_vs_<right>.md` and `.json` under the data folder. The report lists missing
underlines (no app link label matches or concept target slug matches), popup shortfalls (best
app popup covers less than `--threshold`, default 0.9, of expected popup words), derivation
misses (game underline not predicted by checklist) and top patterns. App links matched by
target with a different label are listed under label variants. `--dir` selects the data
folder and `--out` the report path prefix. `--user-dir`, `--dlc-load` and repeatable
`--mod-path MOD=FOLDER` select the playset whose English localisation folders count as game
text. A `game vs app` run requires captured game entries; entries with a `not_listed` or
failed status are reported as skipped.

The comparison tolerates OCR noise in the game text and lists everything it accepts, per entry
under `toleratedLabels` and `toleratedPopups` in the JSON and in two report sections:

- A game underline label with no strict match matches an app link when a weighted edit
  distance of at most 0.2 per character separates them. The distance folds `rn` into `m` and
  `ß` into `b`, makes `q/g/a/o`, `l/i/t`, `i/j`, `v/y`, `c/e`, `0/o` cheap to swap, drops up to
  three junk leading characters (`fft`, `@`, `OG`) cheaply, and ignores a trailing tier such as
  `(II)` and a leading `non-`.
- A label that still has no match matches the app link named by the game popup title, or the
  app link named by the label joined with the previous or next game underline. The game
  underlines each line of a wrapped link separately and the capture reads each fragment as a
  label.
- A game popup word missing from the app popup counts as covered when it is within OCR
  distance (0.15 per character, at least 5 letters) of an app popup word, or when it is
  not a number and appears nowhere in the game and playset English localisation, the checklist
  or the app text (`--localisation` selects the folders; the default is the game's English
  folder plus each playset mod's English folder). Such a word can only be OCR garbage.

`ocr_tolerance_spotcheck.md` lists 38 accepted cases checked against the PNGs.

## make_userdir.py

```
python tools/stellaris_lab/ui_audit/make_userdir.py --dry-run
```

Builds the `--user-dir` snapshot `eac-stellaris-lab/ui-audit-userdir` for
`run_sandbox.py --capture`. It copies `settings.txt`, `dlc_load.json` and the enabled mod
descriptors from the real Stellaris user folder, which it only reads. The snapshot runs the
active playset as-is: the mods and their load order come from `dlc_load.json` and each
descriptor's `path=`. `--dry-run` prints the plan, including every playset mod's descriptor
name and resolved path, without writing files. `--user-dir`, `--dlc-load` and `--out` override
the default paths. `--mod-path MOD=FOLDER` (repeatable) points one playset mod at another
folder, such as a checkout at HEAD, in its load-order place by rewriting its descriptor path.
`snapshot.json` lists the enabled mods and each playset mod with an `overridden` flag.

`--overlay` builds `eac-stellaris-lab/ui-audit-userdir-overlay` with one more mod,
`eac_capture_overlay`, loading last. It shows the entries the designer never shows
(`capture.overlay_plan`; 94 on 2026-12-20, and the count changes with the playset). The overlay's entries come from `planner/data.js` in the planner repo, so they
change with the playset:

- Each file that defines such a civic, from the game or a playset mod, gets a copy in which
  each such civic has `playable = { always = yes }` and a potential without the conditions no
  designer state meets: a special country type, the civic itself, an origin the designer does
  not offer. A copy at the same path replaces the file at its place in the load order, so each
  civic keeps its other fields and wins the way the original did. `possible` stays: it only
  greys a civic, and the tooltip keeps its requirement lines.
- The GUI file that holds the live ethics wheel (`customize_species_editors_government.gui`
  from UI Overhaul Dynamic + Ethics and Civics Classic) gets a button for each absolute ethic,
  in two rows under the wheel, at the screen positions `capture.ABSOLUTE_ETHIC_ICONS` names.

`snapshot.json` lists the copied files and the button positions.

## capture.py

Start a capture session (see "Capture mode" in `tools/stellaris_lab/README.md`), then:

```
python -X utf8 tools/stellaris_lab/ui_audit/capture.py --finalize
```

Captures the game side of the audit from the empire designer into `game.json` and
`game/<id>/` under the data folder. The session must be at the main menu or in the designer;
the screen positions belong to a 1920x1059 game window with UI Overhaul Dynamic. Entries come
from `planner/data.js` in the planner repo (default `--repo`), generated from the playset, so
their count changes with the playset.

- The designer lists each civic whose `potential` passes for the current species, origin,
  ethics, authority and nomadic setting, greyed when `possible` fails, and greyed civics show
  tooltips too. `CONFIGS` holds 13 designer states that together list the civics the playset's
  designer can show: no authority, corporate, hive mind and machine intelligence, each with
  nomadic gameplay off and on where it adds civics, a machine species, and the Early Space Age
  origin. The ethics come from the 25 icons of the ethics wheel.
- For each state the script scrolls the civics list, reads the row names with OCR and maps
  them to entry ids by name; duplicate names resolve to the civic whose `potential` passes in
  that state. It hovers each row for its tooltip, finds the tooltip by its teal frame, saves
  `tooltip.png`, finds underlined links (a flat teal two-pixel line under text),
  hovers each link after the tooltip locks and saves the link popup as `uNN.png`. At UI
  scale 0.8 the game draws the underline soft over two rows, so the colour spread allowed
  along it rises from 18 to 24.
- Windows OCR reads every image (`ocr.py`); underlines are painted out first so they do not
  change the letters above them. Each record has `ocrText`, the underlines with `text`,
  `bbox` and `line` (in `tooltip.png` pixels), `popupPng`, `popupBox` (screen pixels),
  `popupTitle`, `popupOcrText`, `nested` (link texts inside the popup) and `popupClipped`,
  plus `titleOcr`, `listName` and `tooltipClipped`. A record whose tooltip title (the title
  strip or the first OCR line) does not match the entry name gets a `failed` status.
- The game opens a tooltip below the cursor when its first layout fits there, else above it,
  and pins it to the screen top when it fits neither way. Tooltips and link popups keep their
  frame on screen at the top and sides, so only the bottom can be cut: `tooltipClipped` and
  `popupClipped` mean the panel reaches the screen bottom without its bottom frame row. A
  tooltip that opened below the cursor and got cut is hovered again; a civic row then moves one
  wheel notch so that its tooltip opens above it, and an ethic icon is hovered 12 pixels lower.
  A tooltip taller than the screen stays cut at UI scale 1.
- `--overlay` captures the entries the designer never shows, in a session started with
  `--user-dir eac-stellaris-lab/ui-audit-userdir-overlay`. A civic is captured in the first
  designer state that lists it under its overlay potential without another civic of the same
  name (the hive versions of the primitive civics in the hive mind state, the pre-FTL
  Isolationism in the corporate state), an absolute ethic from its button under the wheel.
  Records get `captureMode: "overlay"`: the designer state and the requirement lines differ
  from real play, and the effect text, the description links and their popups are what the
  audit compares. With `--finalize`, an overlay entry that still shows nowhere keeps its
  `not_listed` reason, followed by "the capture overlay did not show it either".
- `--gui-scale S` moves every screen position for a session started with
  `run_sandbox.py --gui-scale S`: the designer's left column and the empire list scale from
  the top left corner, the designer's content from the screen centre, and the main menu from
  the left edge and the centre row. Records get `guiScale`, and their OCR runs at scale 3. The
  eight civic tooltips taller than the screen fit at 0.8; `merge_scaled.py` adds their links
  below the scale 1 screen bottom to the scale 1 records.
- `game.json` is written after every entry, and a rerun skips captured ids. `--only` limits
  the run to some ids, `--configs` to some designer states, `--recapture` captures captured
  ids again, `--skip-ethics` skips the wheel and `--ocr-only` redoes the OCR of the saved
  images without a session. `--finalize` gives every id without a capture a status:
  `not_listed: <reason>` from its `playable` and `potential` scripts (country types for AI and
  special countries, civics only a script grants, origins the designer does not offer,
  absolute ethics off the wheel) or `failed: <reason>`.
- `game_capture_log.json` records each run: the mod list hash from `capture_plan.json`, the
  rows read per designer state, unmatched rows and timings.
- A run of 12 entries over 7 designer states with 63 link popups took 5.6 minutes (2026-12-20),
  about 28 seconds per entry; the link popups take most of it. The first sweep of all 342
  listable entries took 61 minutes, and a rerun of the 54 entries it got wrong 14 minutes.

## merge_scaled.py

Start a capture session with `run_sandbox.py --gui-scale 0.8` and the overlay user folder
(the vanilla Great Khan's Plan is one of the tall tooltips), then:

```
python -X utf8 tools/stellaris_lab/ui_audit/capture.py --gui-scale 0.8 --overlay --out C:/Users/Magic/AppData/Local/eac-stellaris-lab/ui-audit/scaled --only civic_anarchy_utopia,civic_eco_warfare,civic_terraforming,civic_naturalism,civic_privatized_exploration,civic_military_dictatorship_corporate,civic_barbaric_despoilers_khan
python -X utf8 tools/stellaris_lab/ui_audit/capture.py --gui-scale 0.8 --out C:/Users/Magic/AppData/Local/eac-stellaris-lab/ui-audit/scaled --only PrimPlayer_civic_barbaric_despoilers_khan
python -X utf8 tools/stellaris_lab/ui_audit/merge_scaled.py
python -X utf8 tools/stellaris_lab/ui_audit/capture.py --ocr-only
```

The PrimPlayer Great Khan's Plan needs the run without `--overlay`: in its designer state the
overlay also lists the vanilla civic of the same name, and `--overlay` leaves such a row
unmatched.

Adds the links of the part of a tooltip below the scale 1 screen bottom to each record with
`tooltipClipped`. It pairs the scaled links with the scale 1 links in reading order by popup
title or link text, fits scale 1 rows to scaled rows through the pairs, and adds every unpaired
scaled link whose row falls in the last 9 rows of the scale 1 tooltip or below it, with
`source: "gui_scale_0.8"`. The scale 1 capture skips links in the last 8 rows, which end at the
screen bottom; the ninth row absorbs the row fit error.
The scaled tooltip becomes `scaled_tooltip.png` and the added popups `scaled_uNN.png` next to
the record's images. The record gets `scaledCapture`: the scaled tooltip, its link rows, the
counts of scaled, paired and added links, the scaled links left unpaired above the bottom and
the scale 1 links left unpaired. `--ocr-only` then reads the added links from the scaled tooltip
at OCR scale 3. `--data`, `--scaled` and `--only` override the folders and the ids.

The helpers: `guest.py` sends command batches to the session, `vision.py` finds tooltip frames
(a link popup also by the frame lines of the tooltip under it, where the game pins both to the
same screen edge) and underlines, and `ocr.py` keeps one `ocr.ps1` process (Windows.Media.Ocr) running and
prepares each image (brightest channel, inverted, gamma 0.7, scaled 2x).
