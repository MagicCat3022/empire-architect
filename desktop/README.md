# Stellaris Empire Planner desktop app

The desktop app runs the planner without Python, Node or a shell. It finds the Stellaris installation and the active playset, builds the planner data into its own folder, and opens the planner in a window. It reads and writes the game's saved empire designs for the planner's "Import from game" and "Export to game".

The app is Electron with the generator frozen by PyInstaller as a sidecar program, the "planner core".

## Use

- `Stellaris Empire Planner Setup 0.1.0.exe` installs the app for the current user, without administrator rights. `Stellaris Empire Planner 0.1.0 Portable.exe` runs without installing.
- On the first start the app builds the planner data. A progress page shows the phase, the icon count, the time and the playset. The planner opens when the build is done.
- On each later start the app opens the planner at once. When the game, the playset or a mod changed since the last build, the app rebuilds in the background, shows the progress in the taskbar and the title bar, and offers a reload at the end.
- The **Planner** menu holds **Rebuild the data from the playset**, **Choose the Stellaris folder…**, **Choose the Stellaris user folder…**, **Open the data folder** and **About**.
- The app keeps the planner data, `app.log` and `generator.log` in `%LOCALAPPDATA%\Stellaris Empire Planner`. Drafts and saved empires live in the Electron profile in `%APPDATA%\Stellaris Empire Planner`, apart from the browser version's drafts. Build files move empires between the two.

## Build

A developer needs Python 3.14 on PATH and Node 22 or later. The build creates its own virtual environment in `desktop/build/venv` with the pinned Pillow and PyInstaller from `core/requirements.txt`.

```
cd desktop
npm install
npm run dist       # freezes the core, then writes the NSIS installer and the portable exe to desktop/dist
npm start          # runs the app from source with the system Python and the repo's planner folder
npm test           # unit tests for the folder detection and the playset fingerprint
```

- `npm run core` freezes only the core into `desktop/build/core/planner-core`.
- `npm run dist:dir` builds the unpacked app into `desktop/dist/win-unpacked`.
- `python desktop/tools/sandbox_check.py`, run under `flock C:/Users/Magic/AppData/Local/Temp/eac-sandbox.lock`, installs the built installer in Windows Sandbox, a Windows without Python or Node, and starts it there. It turns off Smart App Control inside the sandbox, since Smart App Control blocks the unsigned build.

## How it works

- **Folders.** `src/locate.js` finds the game in this order: `STELLARIS_GAME_ROOT`, the Steam folders from the registry (`HKCU\Software\Valve\Steam\SteamPath`, `HKLM\SOFTWARE\WOW6432Node\Valve\Steam\InstallPath`) and the default Steam folders, each with every library in `steamapps/libraryfolders.vdf` and the `installdir` from `appmanifest_281990.acf`, and then GOG Galaxy's `HKLM\SOFTWARE\WOW6432Node\GOG.com\Games\*` keys. The user folder is `Documents\Paradox Interactive\Stellaris`, from the Windows Documents known folder, so a OneDrive Documents folder works. On Linux the app looks in `~/.steam/steam`, `~/.local/share/Steam` and the Flatpak Steam folder, and uses `~/.local/share/Paradox Interactive/Stellaris`. On macOS it looks in `~/Library/Application Support/Steam` and uses `~/Documents/Paradox Interactive/Stellaris`. The Linux and macOS paths are untested.
- **Core.** `core/planner_core.py generate` runs `planner/generate.py` with its output folder set to a new build folder. `core/planner_core.py serve` runs the `planner/serve.py` server on a free localhost port with only the `api/` routes. PyInstaller bundles both with `eac_wiki`, Pillow and the Python runtime. The core exits when the app closes its standard input, so a crash of the app leaves no core running.
- **Page.** The app serves the planner on `app://planner/`. Code and styles come from the app's `resources/planner` folder; `data.js`, `glossary.js`, `scripts.js` and `icons/` come from the build folder. The page keeps one build folder until it reloads, so a background build never mixes two data sets.
- **Rebuilds.** `src/fingerprint.js` hashes the core executable, the game folder and its `launcher-settings.json`, the user folder, `dlc_load.json`, each enabled mod descriptor, and the path, size and modified time of every file in every playset mod. A start whose hash differs from the last build's rebuilds. The hash reads 11,964 mod files in about 0.5 s for the 8-mod playset below. The app does not watch files while it runs: a playset change during a session needs a restart or **Rebuild**.
- **Import and export.** The page's `fetch('api/…')` calls reach `app://planner/api/…`. The app forwards them to the core server, which reads and writes `user_empire_designs_v3.4.txt` with `planner/designs.py`. The page and `planner/app.js` stay the same in the browser and in the app. Electron IPC would need a JavaScript port of `designs.py`, 1,200 lines that parse and write Clausewitz designs, or a call into Python per request anyway.

## Runtime needs

- **Python.** `generate.py`, `eac_wiki` and `designs.py` use the standard library and Pillow. Pillow decodes the DDS textures and writes the WebP and PNG icons. `serve.py` needs Python 3.14 for `compression.zstd`.
- **Node.** The planner needs no Node at run time and has no npm packages. `node --test` runs the planner's unit tests.
- **Generator.** For Stellaris 4.6.2 with the 8-mod playset below, the generator writes `data.js` (10.8 MB), `glossary.js` (0.5 MB), `scripts.js` (6.1 MB) and 2,823 icons (4.0 MB), 21 MB in all. Two runs took 41 s and 27 s. The generator encodes the icons as WebP at method 4 on a thread pool. WebP method 6 makes the icons 2% smaller and the run 93 s long, 62 s of it in the encoder.

## Measurements

The PC has a Ryzen 7 9800X3D (8 cores, 16 threads), 32 GB RAM and Windows 11. The playset holds 8 mods with 11,964 files, among them Gigastructural Engineering and Ethics and Civics Classic. Each app run below had Python and Node removed from PATH. The core loaded `python314.dll`, `VCRUNTIME140.dll` and Pillow from its own `_internal` folder. The rows marked * ran while a Windows Sandbox VM ran Stellaris on the same PC and kept the CPU 70% to 100% busy.

| Measure | Result |
|---|---|
| NSIS installer | 134.0 MB |
| Portable exe | 121.7 MB |
| Installed size | 411 MB: Electron 375 MB, core 35.4 MB, planner code 0.4 MB |
| Core freeze with PyInstaller | 26 s |
| `npm run dist` | 3 min |
| First start, no data, to the planner | 29.1 s, of which the build takes 27.9 s |
| Later start, to the planner | 0.68 to 0.71 s |
| Start after a playset change * | 0.74 s to the planner with the old data, then a 30.7 s background rebuild |
| First import or export call, which starts the core server * | 0.21 s |
| Portable exe start * | 9.9 s, of which about 8.6 s unpack the app to `%TEMP%` |
| Windows Sandbox | No Python or Node on PATH and no Python folders. With Smart App Control off, the silent install takes 12 s, and the planner shows 54.9 s after the first start, with a 48.4 s build over the mapped game and mod folders |

## Options

| | (a) Electron + PyInstaller core | (b) Electron + generator in JS | (c) Tauri + PyInstaller core | (d) pywebview + PyInstaller |
|---|---|---|---|---|
| Download | 134 MB installer, measured | About 123 MB: (a) less the core, which compresses to about 11 MB, estimated | 13.4 MB installer with the same core, measured with a minimal Tauri 2 app | 20.8 MB single exe with the generator, measured |
| Web engine | Bundled Chromium | Bundled Chromium | WebView2 on Windows, WebKitGTK on Linux, WKWebView on macOS | WebView2 on Windows, WebKitGTK or Qt WebEngine on Linux, WKWebView on macOS |
| Needs on the PC | Nothing | Nothing | WebView2, which Windows 11 includes; the installer downloads it when it is missing | WebView2 and .NET Framework 4, both part of Windows 11; without WebView2, pywebview falls back to the Internet Explorer engine, which cannot run the planner |
| First run | Install, then the 28 s build | Install, then a build of unknown speed | Install, then the 28 s build | The 28 s build; each start unpacks the exe for 1.3 s, measured |
| New code | 615 lines of JavaScript, 86 lines of Python | A port of 9,300 lines of Python and 140 tests, plus a DDS decoder and a WebP encoder in Node | The 615 lines in Rust, or in JavaScript with Tauri plugins and permission files | About 150 lines of Python, estimated |
| Build tools | Node and Python | Node | Node, Rust and Python | Python, plus Inno Setup for an installer |
| Auto-update | electron-updater from GitHub Releases or any web folder; the build writes the block map for small updates | Same as (a) | Tauri updater plugin with signed update files | None; the app has to download and replace itself |
| Upkeep | An Electron major release every 8 weeks; the app loads only local pages, so it can lag behind | Same as (a), plus two generators, since the wiki keeps the Python one | Tauri and Rust updates; three web engines to test | pywebview and pythonnet updates; antivirus programs flag single-file PyInstaller programs more often than folder builds |

**Recommendation: (a) Electron with the PyInstaller core.** The prototype in this folder is (a).

- The generator and `designs.py` ship unchanged. The repo's parity tests, game audits and the wiki keep one generator.
- Electron bundles Chromium, the engine the planner is built and audited in. The app needs no WebView2, no .NET and no Visual C++ runtime, and draws the same on every system.
- electron-builder writes the NSIS installer, the portable exe, AppImage, deb and dmg. electron-updater adds auto-update with small block-map downloads.
- The main process is JavaScript, the language of the planner.
- The cost is the download: 134 MB against 13.4 MB for (c) and 20.8 MB for (d). The first run costs the same 28 s build in (a), (c) and (d).

Option (c) is the choice when the download size matters more than one web engine and one language: it keeps the same core and cuts the download by 120 MB. Option (b) costs weeks of porting and a second generator, and saves 11 MB. Option (d) needs the least code, but it has no updater and no installer, and it fails on a PC without WebView2.

## Open issues

- **Code signing.** The installer, the portable exe and `planner-core.exe` are unsigned. Smart App Control blocks unsigned programs outright. It is on in Windows Sandbox on this PC, and there Windows refused to start the installer and the app with "An Application Control policy has blocked this file". Windows 11 turns Smart App Control on for some clean installs. Where it is off, SmartScreen shows "Windows protected your PC" with an unknown publisher until the files carry a signature with reputation. Azure Trusted Signing or an OV certificate signs them; electron-builder signs every exe, the core included, when `win.azureSignOptions` or `win.signtoolOptions` names the certificate. Antivirus programs flag PyInstaller programs more often than others; a signature and a bootloader built from source reduce that. Builds for the owner and testers stay unsigned. A public release is signed with Azure Trusted Signing (`win.azureSignOptions`).
- **Auto-update.** The app has no updater yet. electron-updater needs a `publish` entry in `package.json`, a public release host such as GitHub Releases, and a call to `autoUpdater.checkForUpdatesAndNotify()` at start. The repo has no remote.
- **Linux and macOS.** PyInstaller freezes for the system it runs on, so each system needs its own core build, for example on CI runners. electron-builder makes AppImage, deb and dmg. macOS needs an Apple Developer ID and notarization, or users have to open the app from the context menu. The folder detection for both systems is untested, and on macOS the game files may sit inside the app bundle.
- **Other stores.** The app does not find the Microsoft Store or PC Game Pass edition of Stellaris. **Choose the Stellaris folder…** covers it.
- **Zipped mods.** The generator rejects a playset mod that uses `archive=` instead of `path=`. The app shows the generator's message.
- **App icon.** The app uses Electron's default icon.
- **File watching.** The app checks for playset changes only at start. Watching `dlc_load.json` and the mod folders would rebuild after a change in a running session.
