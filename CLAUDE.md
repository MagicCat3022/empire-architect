# Empire Architect

Empire Architect is a build planner for Stellaris: a local web app (`planner/`) and a Tauri desktop app (`desktop/`). It builds its data from the player's own game folder and active playset.

## Layout
- `planner/`: the web app.
  - Entry: `index.html` is the page template; `tools/build_assets.mjs` bundles `app.js`, `desktop.js` and the styles into hashed files under `planner/dist/` and writes `dist/index.html`.
  - Views: `app.js` loads `app/main.js`; `app/state.js` owns state and saves, `app/routing.js` routes, `app/dom.js`, `app/ui.js`, `app/list.js`, `app/effects.js` and `app/report.js` hold shared UI and rendering, and one module each renders a screen: `app/species.js`, `app/origin.js`, `app/ethics.js`, `app/civics.js`, `app/review.js`, `app/planet.js`, `app/compare.js` and `app/import.js`.
  - Logic: `rules.js`, `economy.js`, `governments.js`, `views.js`, `possible.js`, `finder.js`, `connections.js`, `traditions.js`, `saves.js`, `keywords.js`.
  - Styles: `planner.css` imports the partials in `planner/styles/`; `keywords.css`; `wiki*.css`.
  - Python: `generate.py` builds the data, `serve.py` serves the app and the designs API, `designs.py` imports and exports game designs.
- Generated and git-ignored: `planner/dist/`, `planner/data.js` (the `DATA` browser global), `glossary.js` (`GLOSSARY`), `scripts.js` (`SCRIPTS`), and `icons/`.
- `desktop/`: the Tauri v2 shell (`src-tauri/`), its pages (`ui/`), and the frozen Python core (`core/`). See `desktop/README.md`.
- `tests/e2e/`: Playwright specs. `tools/`: the Windows Sandbox game lab and the wiki generator. `wiki/`: a generated wiki. `docs/`: release notes and designs.

## Commands
- **Generate the data** (30–110 s) from the active playset in the game's `dlc_load.json`:
  `flock C:/Users/Magic/AppData/Local/Temp/eac-planner-generate.lock python -X utf8 planner/generate.py --game-root "C:/Program Files (x86)/Steam/steamapps/common/Stellaris"`
- **Serve:** `python -X utf8 planner/serve.py --port 8765`. The user's server runs on 8765; agents use `http://localhost:8765/` in their own headless browser, never the `127.0.0.1` origin, which holds the user's drafts. The links that `tools/empire.js` prints for the user go to `127.0.0.1`.
- **Build assets:** `npm run build` bundles JS and CSS with esbuild into `planner/dist/` (hashed names, source maps). `serve.py` rebuilds when a planner JS/CSS source is newer than `dist/manifest.json`, so while developing, edit a source file and refresh the page. Check the Network panel or `planner/dist/manifest.json` for the hashed names; never edit `planner/dist/`.
- **Checks:** `npm run check` runs all three: `npm run check:biome` (`biome check .`, linting JS and CSS), `npm run check:types` (`tsc -p tsconfig.json`, `checkJs` for the browser modules and `planner/globals.d.ts`) and `npm run check:python` (`ruff check .`; install Ruff with `python -m pip install ruff`). `npm run check:biome` uses `biome.json`, `npm run check:types` uses `tsconfig.json` and `npm run check:python` uses `pyproject.toml`. The Biome formatter is off so hand-formatted CSS stays as written.
- **Tests:**
  - `node --test planner/*.test.js tools/stellaris_lab/*.test.js`
  - `cd planner && python -X utf8 -m unittest test_generate test_designs`
  - `cd desktop/src-tauri && cargo test`
  - `npm run test:e2e` (Playwright, Edge, 1920×1080 only; this is a PC app)
- **Desktop release build:** `python desktop/core/build.py`, then `cargo tauri build`. Plain `cargo build --release` makes a dev binary.
- **Windows Sandbox runs:** use `flock C:/Users/Magic/AppData/Local/Temp/eac-sandbox.lock`.
- **Inspect data:** `node tools/inspect_data.js <command> [args] [--json]`; compact text by default, stable JSON with `--json`, and the generate command when `planner/data.js` is missing.
  - `entry <id>`: kind, name, icon, source mod and file, requirements, effects summary, variants and linked entries.
  - `find <text> [--kind civic|job|...]`: fuzzy name or id search, top 20.
  - `kinds`: entry counts by kind.
  - `job <id> --build <machine|organic|hive|megacorp|file.json>`: `Economy.calculate` and `Economy.ledger` for one job.
  - `check --build <machine|organic|hive|megacorp|file.json>`: `Rules.check` conflicts, shortfalls and unknowns.
  - `script <id>`: the entry's raw game script from `SCRIPTS`.
  - `game <glob> <regex>`: grep the game and active playset folders in load order, printing `mod:path:line: text`.
- **Player questions and builds:** `node tools/empire.js` searches, checks, compares and completes empire builds with the planner's own modules, by name or id. `tools/empire_game.py` reads the active playset, and reads and adds the game's saved empires for it, and reads the builds that the planner copies to `%LOCALAPPDATA%/local.empire-architect/planner-builds` through `POST /api/builds`. The hidden skill `empire-architect` describes its use. Its tests: `node --test tools/empire.test.js`.

## Rules
- **The reference is the game.** Compare UI with the game's screens and tooltips, and data with the game and mod scripts (quote file:line). Look at every screenshot you take before you call UI work done.
- **Assets:** JS and CSS URLs in `planner/index.html` are `{{asset:NAME}}` placeholders filled by `tools/build_assets.mjs`; never add `?v=` by hand. `data.js`, `glossary.js` and `scripts.js` stay outside the bundle (`served` with no-cache from the planner folder). `scripts.js` still loads on demand.
- **Data in tests:** `data.js` sets the `DATA` browser global. Node tests either assign `globalThis.DATA` or `await import('./data.js')`.
- **Git:** work on `planner-app`, and fast-forward `main` for a release. Commit subjects are past tense ("Added …", "Fixed …"). No attribution trailers. Never commit the user's saved design names or private save data: the repo is public.
- **Releases:** the managed skill `empire-architect-release` describes them.
