# UI audit tools

Tools in `tools/stellaris_lab/ui_audit/` compare the civic and ethic tooltips in the
Ethics and Civics Classic mod and the Empire Planner app. Data and images live outside the
repo in `C:/Users/Magic/AppData/Local/eac-stellaris-lab/ui-audit/`. The shared entry set is
every `civic` and `ethic` in `planner/data.js` (436 entries).

## checklist.py

```
python tools/stellaris_lab/ui_audit/checklist.py
```

Predicts each game tooltip from game and mod English localisation and writes `checklist.json`.
It reads `planner/data.js` and `planner/scripts.js` for the localisation keys, the mod
`common/game_concepts` files for concept popup text, and `common/scripted_variables` for
`$@variable|format$` references. Each underline is a `['concept']` or `['concept', label]`
reference, or a `§H$entity$§!` concept reference; plain coloured highlights and `$entity$`
references are not underlines. `--out`, `--game-root` and `--repo` override the default paths.
The summary prints entry, underline and warning counts.

## extract_app.js

With the planner app served at `http://localhost:8765/`, run in an omp eval cell:

```
const { run } = await import('./tools/stellaris_lab/ui_audit/extract_app.js');
const stats = await run(browser, { out: 'C:/Users/Magic/AppData/Local/eac-stellaris-lab/ui-audit/app.json' });
```

It opens headless tabs, iterates every civic and ethic, and writes `app.json`. For each entry
it reads the list hover tooltip and the `#inspector` dossier, opens all details, and records
the text, keyword links (`.term`, with their popup text) and styled highlights
(`.term-highlight`). Options: `url`, `out`, `tabs` (default 6), `chunkSize` (default 5),
`ids` (entry subset) and `progress` (`false` turns off progress lines). The returned stats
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
folder and `--out` the report path prefix. A `game vs app` run requires captured game
entries; entries with a `not_listed` or failed status are reported as skipped.
