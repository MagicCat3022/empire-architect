# Empire Architect

**Build planner for Stellaris.**

Empire Architect plans a Stellaris empire through species, origin, ethics and authority, civics and review. You then open Planet, Compare and the Encyclopedia. The app builds its data from your own game and active playset, so the choices match your mods. It imports the game's saved empire designs and exports builds back to the game's designs file.

![Empire Architect on the Ethics & authority step with a Machine empire](docs/screenshot.png)

## Install on Windows

1. Download `Empire-Architect_1.3.1_x64-setup.exe` from the [latest release](https://github.com/MagicCat3022/empire-architect/releases/latest) and run it.
2. If Windows shows **Windows protected your PC**, choose **More info**, then **Run anyway**. The builds are unsigned.

The installer needs no administrator rights and installs the app for the current user in `%LOCALAPPDATA%\Empire Architect`. It adds Start Menu and desktop shortcuts and an **Apps & Features** entry. On a PC without WebView2, the installer downloads it from Microsoft.

The first start builds the planner data from your Stellaris folder and active playset, and takes about 30 to 60 s. A progress page shows the current step, elapsed time and playset. Each later start opens the planner at once. When the game, playset or a mod changed since the last build, the app rebuilds in the background, shows progress in the title bar and taskbar, and offers a reload when the build finishes.

If the app does not find Stellaris, choose the game folder and user folder from the `⋯` menu. Windows 11 Smart App Control blocks unsigned programs; turn Smart App Control off in Windows Security if the installer or app does not start.

## Using it

The top bar holds the five planning steps and three views:

- **Species, Origin, Ethics & authority, Civics.** These steps choose the empire's parts. The step marks show missing picks and conflicts.
- **Review.** It lists the government, empire modifiers, conflicts and the entries your picks unlock.
- **Planet.** It tests the build on one planet. Choose the climate or resort world, then add jobs and buildings and pick technologies and traditions.
- **Compare.** It shows the open build beside a saved empire.
- **Encyclopedia.** It looks up civics, ethics, technologies, buildings and jobs.

The **Empire** menu saves the build, saves a copy, opens saved empires, starts a new build, imports a design from the game, exports the build to the game, downloads or loads a `.json` build file, copies the build as text or a link, and opens **About**.

The planner autosaves the open draft to browser storage as you edit. Saved empires use the same storage. The desktop app keeps this storage in its browser profile under `%LOCALAPPDATA%\local.empire-architect`, beside the planner data, settings and logs. **Download build** writes a `.json` file where you choose. **Export to game** adds the build to the game's `user_empire_designs_v3.4.txt` and writes a timestamped `.bak` copy of the file first.

The desktop window has a `⋯` menu in its header. It holds **Rebuild the data from the playset**, the choice of the Stellaris folder and user folder, **Open the data folder**, **Check for updates**, **About** (F1), **Reload**, **Full screen** (F11) and **Exit**. The app looks for a new version once a day and installs it when you choose **Update and restart**.

## Run from source

You need Python 3.14 with Pillow, and Node for the JavaScript tests. The desktop build also needs Rust and the Tauri CLI; [`desktop/README.md`](desktop/README.md) covers those tools and the build steps.

Generate the planner data from your Stellaris install and active playset:

```
python -X utf8 planner/generate.py --game-root "C:\Program Files (x86)\Steam\steamapps\common\Stellaris"
```

The command writes `planner/data.js`, `planner/glossary.js`, `planner/scripts.js` and `planner/icons/`, and takes about 30 to 110 s. Change `--game-root` to your Stellaris install folder. If your Stellaris user folder is not in Documents, pass it with `--user-dir`. `--mod-path MOD=FOLDER` loads the playset mod named by MOD or its Workshop id from FOLDER, in load order.

Install the JavaScript dependencies once:

```
npm install
```

Serve the planner and open http://localhost:8765/:

```
python -X utf8 planner/serve.py
```

`serve.py` bundles the scripts and styles with esbuild into `planner/dist/` the first time and again whenever a source file changes; refresh the page after an edit. Run `npm run build` on its own to write the same hashed files for a desktop build or an inspection of the output.

Run the tests from the repo root:

- JavaScript: `node --test planner/*.test.js`
- Python: `cd planner && python -X utf8 -m unittest test_generate test_designs`

### Browser tests

The browser tests drive the planner in headless Microsoft Edge at 1920×1080. Each test gets a fresh browser context. The runner starts `planner/serve.py` on a free local port, so it does not touch port 8765 or your browser storage.

Install `@playwright/test` once, then run the suite:

```
npm install
npm run test:e2e
```

The tests need the generated `planner/data.js`. If it is missing, the run stops and names the generate command.

Build the desktop app and its installer with the steps in [`desktop/README.md`](desktop/README.md).

## Privacy

Empire Architect runs locally on your PC. It has no account, analytics or telemetry, and it loads only its own local files.

The app reads your Stellaris install, user folder and active mod playset to build its data. **Import from game** reads the game's saved empire designs.

The desktop app writes its data, settings, logs and browser profile in `%LOCALAPPDATA%\local.empire-architect`. **Export to game** also writes the game's `user_empire_designs_v3.4.txt` and saves a timestamped `.bak` copy of the file next to it. **Download build** writes the `.json` file you choose. The browser version keeps drafts and saved empires in browser storage.

## Licence

Empire Architect is free software under the [MIT License](LICENSE). Game text and icons come from your game and its mods and belong to their owners.

Unofficial fan tool. Not affiliated with or endorsed by Paradox Interactive. Stellaris is a trademark of Paradox Interactive AB.
