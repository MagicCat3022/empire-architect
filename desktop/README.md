# Empire Architect desktop app

Empire Architect is a build planner for Stellaris. The desktop app runs the planner without Python, Node or a shell. It finds the Stellaris installation and the active playset, builds the planner data into its own folder, and opens the planner in a window. It reads and writes the game's saved empire designs for the planner's "Import from game" and "Export to game".

The app is Tauri 2 with the generator frozen by PyInstaller as a sidecar program, the "planner core". Tauri shows the planner in WebView2, the Edge web engine that Windows 11 includes.

Empire Architect is free software under the MIT License; see `../LICENSE`. It is not affiliated with or endorsed by Paradox Interactive. Stellaris is a trademark of Paradox Interactive AB.

## Use

- `Empire Architect_1.0.0_x64-setup.exe` installs the app for the current user into `%LOCALAPPDATA%\Empire Architect`, without administrator rights, with Start Menu and desktop shortcuts and an **Apps & Features** entry. On a PC without WebView2, the installer downloads it from Microsoft. The installer has no license page.
- On the first start the app builds the planner data. A progress page shows the current step, a progress bar, the elapsed time and the playset. Empire Architect opens when the build is done.
- On each later start the app opens the planner at once. The first start after an update that changes the generator shows the progress page until the new data is ready. Other updates keep the data. When the game, the playset or a mod changed since the last build, the app rebuilds in the background, shows the progress in the taskbar and the title bar, and offers a reload at the end. The app window remembers its size and position in `window.json`.
- The window keeps the native Windows 11 title bar, set to the dark theme, and has no native menu bar. The headers of the planner, progress and not-found pages hold an app menu button (⋯): **Rebuild the data from the playset**, **Choose the Stellaris folder…**, **Choose the user folder…**, **Open the data folder**, **Check for updates**, **About** (F1), **Reload**, **Full screen** (F11) and **Exit**. F1 and F11 work from every page.
- **About** is a non-resizable window with a dark title bar, sized to its content and closed with **Esc** or **Close**. It shows the app version, the data build time, the game version, the playset and the folders. It also names the MIT License and the Paradox Interactive disclaimer.
- When an update is available, a small banner at the bottom right says **Update x.y.z available**, with **What's new** (the release notes) and **Update and restart**. It shows the download progress and the install step; the NSIS installer finishes in passive mode and restarts the app. The stage footer keeps the Back and Next buttons clear of the banner while it shows. On the loading page the banner sits in the page flow above the panel. The app checks at start at most once a day and stays quiet offline; **Check for updates** in the app menu checks on demand and says when the app is up to date.
- The app keeps the planner data, `settings.json`, `window.json`, `app.log`, `generator.log` and `server.log` in `%LOCALAPPDATA%\local.empire-architect`. Drafts and saved empires live in the WebView2 profile in the same folder, under `EBWebView`, apart from the browser version's drafts. Build files move empires between the two. A log over 1 MB moves to `<name>.1` when a new log starts. The uninstaller removes the app, shortcuts and **Apps & Features** entry; the checkbox **Delete the application data** also removes the data folder.
- A failed build shows the error screen with **Retry**, **Open log** and **Copy log**. A missing game folder or user folder shows the folder screen with both folder buttons, even when a build from an earlier run exists. A read-only data folder shows the error screen and keeps logs in `%TEMP%\Empire Architect`.
- The installer header and sidebar bitmaps are `src-tauri/icons/installer-header.bmp` and `installer-sidebar.bmp`, in the planner's dark and gold style, built from the crest icon. The exe file version, product name, description, company, copyright and the uninstaller entry come from `tauri.conf.json` and `Cargo.toml`.

## Build

A developer needs these tools:

- Rust from rustup, with the MSVC toolchain and the Visual Studio C++ build tools that rustup asks for.
- The Tauri CLI: `cargo install tauri-cli --version "^2" --locked`. It compiled in 2 min 44 s.
- Python 3.14 on PATH. `core/build.py` creates its own virtual environment in `desktop/build/venv` with the pinned Pillow and PyInstaller from `core/requirements.txt`.

```
cd desktop
python core/build.py   # freezes the core and copies the planner code into desktop/build
cd src-tauri
cargo tauri build      # runs core/build.py, compiles the app and writes the NSIS installer to target/release/bundle/nsis
cargo tauri dev        # runs a debug build with the system Python and the repo's planner folder
cargo test             # unit tests for the folder detection and the playset fingerprint
```

- `core/build.py` freezes the core into `desktop/build/core/planner-core`. It runs `tools/build_assets.mjs` with Node, then copies the built `index.html`, the hashed `dist/` files and the planner's icon and font into `desktop/build/planner`, without tests and generated data. Tauri copies both folders on every build, `cargo test` included, so the script has to run once after a checkout. `cargo tauri build` runs it again through `beforeBuildCommand`. For `cargo tauri dev`, run `npm run build` first so the repo's `planner/dist/` exists.
- The first `cargo tauri build` downloads NSIS into `%LOCALAPPDATA%\tauri`.
- `cargo tauri icon icons/app-icon.svg`, run in `src-tauri`, remakes the app icons from the planner's crest. The app keeps the five icons that `tauri.conf.json` lists.
- `python desktop/tools/sandbox_check.py`, run under `flock C:/Users/Magic/AppData/Local/Temp/eac-sandbox.lock`, installs the built installer in Windows Sandbox, a Windows without Python or Node, and checks it on a hidden desktop. It turns off Smart App Control inside the sandbox, since Smart App Control blocks the unsigned build. `--scenario` selects `main` (installer pages, first run, planner About panel, ethics wheel, About window, window memory, second run, uninstall), `chrome` (the native title bar with the planner header, the app menu, About and Reload from the menu, the maximized window, Exit from the menu, and a native app title bar for comparison), `update-apply` (in-app update from a loopback `latest.json` and signed 1.0.1 installer, relaunch, and an up-to-date check from the menu), `upgrade` (upgrade from 1.0.0-pre to 1.0.0), `crash`, `missing`, `readonly`, `update`, `notfound` (no detectable game or user folder, missing-game screen, then chooses both folders and opens the planner) or `unknown` (unknown address 404 page screenshot). `--installer` tests a different installer file, such as a pre-release build. Screenshots and logs go to `C:/Users/Magic/AppData/Local/Temp/eac-desktop-release` by default; `--evidence` changes the folder.

## Updates

The app uses the Tauri v2 updater plugin with GitHub Releases. The endpoint is `https://github.com/MagicCat3022/empire-architect/releases/latest/download/latest.json`; `plugins.updater.pubkey` in `src-tauri/tauri.conf.json` holds the minisign public key, and `bundle.createUpdaterArtifacts` is true so `cargo tauri build` signs the NSIS installer.

- **Signing key.** The private key is `%USERPROFILE%\.tauri\empire-architect.key`, outside the repo, with no password. The GitHub Actions secret `TAURI_SIGNING_PRIVATE_KEY` on `MagicCat3022/empire-architect` holds another copy; there is no `TAURI_SIGNING_PRIVATE_KEY_PASSWORD` because the key has no password. Losing every copy of the key means users cannot install an update until a build with a new key pair ships. Keep a backup; never commit the key.
- **Release build.** Set `TAURI_SIGNING_PRIVATE_KEY` to the key path (or its contents) and run `cargo tauri build` in `desktop/src-tauri`, after bumping `version` in `tauri.conf.json`. The CLI writes `Empire Architect_<version>_x64-setup.exe` and `Empire Architect_<version>_x64-setup.exe.sig` in `target/release/bundle/nsis`.
- **`latest.json`.** Upload the installer and its `.sig` as assets of a GitHub release at tag `v<version>`, then upload `latest.json` as another asset of the same release. The endpoint reads the latest non-prerelease, non-draft release, so publish the release last, after its assets. The file has this shape:

```json
{
  "version": "1.0.1",
  "notes": "What changed in this version.",
  "pub_date": "2026-12-21T12:00:00Z",
  "platforms": {
    "windows-x86_64-nsis": {
      "signature": "<contents of Empire Architect_1.0.1_x64-setup.exe.sig>",
      "url": "https://github.com/MagicCat3022/empire-architect/releases/download/v1.0.1/Empire%20Architect_1.0.1_x64-setup.exe"
    }
  }
}
```

  `windows-x86_64` also works as the platform key. The updater looks for `windows-x86_64-nsis` first, then `windows-x86_64`.
- **Windows Sandbox update test.** Put a signed test build of the current version at `desktop/build/update-test/setup-<version>-test.exe`, a signed build with a higher version at `update-<version>.exe` with its `.sig`, and a `latest.json` whose platform URL points at `http://127.0.0.1:8731/update-<version>.exe`. Build both test bundles with `--config '{"plugins":{"updater":{"dangerousInsecureTransportProtocol":true}}}'`, and the newer bundle also with `--config '{"version":"<version>"}'`. `desktop/tools/sandbox_check.py --scenario update-apply` runs the 1.0.0 installer against a loopback HTTP server inside the sandbox that serves that folder. It sets `EMPIRE_ARCHITECT_UPDATE_ENDPOINT` to `http://127.0.0.1:8731/latest.json`, the only override of the configured endpoint. Production builds leave out both the override and the insecure-transport setting.

## How it works

- **Folders.** `src-tauri/src/locate.rs` finds the game in this order: `STELLARIS_GAME_ROOT`, the Steam folders from the registry (`HKCU\Software\Valve\Steam\SteamPath`, `HKLM\SOFTWARE\WOW6432Node\Valve\Steam\InstallPath`) and the default Steam folders, each with every library in `steamapps/libraryfolders.vdf` and the `installdir` from `appmanifest_281990.acf`, and then GOG Galaxy's `HKLM\SOFTWARE\WOW6432Node\GOG.com\Games\*` keys. The user folder is `Documents\Paradox Interactive\Stellaris`, from the Windows Documents known folder, so a OneDrive Documents folder works. On Linux the app looks in `~/.steam/steam`, `~/.local/share/Steam` and the Flatpak Steam folder, and uses `~/.local/share/Paradox Interactive/Stellaris`. On macOS it looks in `~/Library/Application Support/Steam` and uses `~/Documents/Paradox Interactive/Stellaris`. The Linux and macOS paths are untested.
- **Core.** `core/planner_core.py generate` runs `planner/generate.py` with its output folder set to a new build folder. `core/planner_core.py serve` runs the `planner/serve.py` server on a free localhost port with only the `api/` routes. PyInstaller bundles both with `eac_wiki`, Pillow and the Python runtime. `src-tauri/src/sidecar.rs` starts the core with `CREATE_NO_WINDOW` and writes its messages to `generator.log` and `server.log`. The core exits when the app closes its standard input, so a crash of the app leaves no core running. A successful generator run must leave `data.js`, `glossary.js` and `scripts.js`, otherwise the build fails with the error screen.
- **Page.** The app serves the planner on its own `planner` scheme, which WebView2 reaches at `http://planner.localhost/`. Code and styles come from the app's `planner` resource folder; `data.js`, `glossary.js`, `scripts.js` and `icons/` come from the build folder. The page keeps one build folder until it reloads, so a background build never mixes two data sets. A missing address or data file returns `not-found.html` with the app's dark and gold style. The progress page in `ui/` is the Tauri frontend. It reads the build status through the `status` command and the `status` event, and asks for a new build, a folder, the log or the clipboard through the `retry`, `choose`, `open_log` and `copy_log` commands. The About window in `ui/about.html` reads `about_info` and closes through `close_about`.
- **Rebuilds.** `src-tauri/src/fingerprint.rs` hashes the generator version, the game folder and its `launcher-settings.json`, the user folder, `dlc_load.json`, each enabled mod descriptor, and the path, size and modified time of every file in every playset mod. A start whose hash differs from the last build's rebuilds. The app hashed the 11,964 mod files of the playset below in less than 0.34 s. The app does not watch files while it runs: a playset change during a session needs a restart or **Rebuild**.
- **Import and export.** The page's `fetch('api/…')` calls reach `http://planner.localhost/api/…`. The app answers `api/builds` itself: it copies the page's builds to `planner-builds/app.json` in its data folder, for `tools/empire.js`. It forwards the other calls to the core server, which reads and writes `user_empire_designs_v3.4.txt` with `planner/designs.py`. The page and `planner/app.js` stay the same in the browser and in the app. Tauri commands would need a Rust port of `designs.py`, 1,200 lines that parse and write Clausewitz designs, or a call into Python per request anyway.

## Runtime needs

- **Python.** `generate.py`, `eac_wiki` and `designs.py` use the standard library and Pillow. Pillow decodes the DDS textures and writes the WebP and PNG icons. `serve.py` needs Python 3.14 for `compression.zstd`.
- **Node.** The app needs no Node to build or to run. `node --test` runs the planner's own unit tests.
- **WebView2.** Windows 11 includes the WebView2 runtime. Windows Sandbox on this PC has version 159.0.4402.55.
- **Generator.** For Stellaris 4.6.2 with the playset below less a two-file fix mod, the generator writes `data.js` (11.2 MB), `glossary.js` (0.5 MB), `scripts.js` (6.2 MB) and 2,910 icons (4.6 MB), 18 MB in all. Builds in the app took 30.0 to 30.7 s. The generator encodes the icons as WebP at method 4 on a thread pool. WebP method 6 makes the icons 2% smaller and the run 93 s long, 62 s of it in the encoder.

## Measurements

The PC has a Ryzen 7 9800X3D (8 cores, 16 threads), 32 GB RAM and Windows 11. The playset holds 8 mods with 11,964 files, among them Gigastructural Engineering and Ethics and Civics Classic. Each Tauri run below ran on a hidden desktop with Python and Node removed from PATH. Stellaris ran on the same PC during these runs, and the CPU was 31% to 38% busy before they started. A wall time runs from the process start until the page's data is loaded, which the harness checked every 0.2 s over the DevTools protocol. An app time comes from the app's log. The Electron numbers come from the Electron prototype in commit 6da947d; the rows marked * ran while a Windows Sandbox VM kept the CPU 70% to 100% busy. MB means 1,000,000 bytes.

| Measure | Tauri | Electron |
|---|---|---|
| NSIS installer | 13.9 MB for 1.0.0 (13,884,682 bytes, 13.24 MiB); 14.1 MB for 0.1.0 | 134.0 MB |
| Installed size | 42.9 MB (40.9 MiB): app, core and planner code | 411 MB |
| First start, no data, to the planner | 31.4 s wall, 31.2 s app, of which the build takes 30.4 s. In Windows Sandbox 50.2 s wall, build 48.5 s, 3,311 icons | 29.1 s, of which the build takes 27.9 s |
| Later start, to the planner | 0.91 to 1.12 s wall, 0.67 to 0.88 s app; 1.07 s in Windows Sandbox | 0.68 to 0.71 s |
| Start after a playset or game change | 0.93 s wall to the planner with the old data, then a 30.0 s background rebuild; the Sandbox update check rebuilt in 50.7 s after changing `launcher-settings.json` | 0.74 s, then a 30.7 s background rebuild * |
| First import or export call, which starts the core server | 0.16 s; the next call 0.02 s | 0.21 s * |
| Windows Sandbox | Silent install 1 s. The planner shows 50.2 s after the first start, with a 48.5 s build over the mapped game and mod folders; 1.07 s on the second start | Silent install 12 s. The planner shows 54.9 s after the first start, with a 48.4 s build |
| Upgrade in Windows Sandbox | 1.0.0-pre to 1.0.0 silent install 1 s; marker file, `current.json` and `EBWebView` profile kept; background rebuild 50.8 s | Not measured |
| Release build | `cargo tauri build`: 2 min 37 s the first time, the core freeze included; 1 min 21 s for a later 1.0.0 rebuild with the core freeze | `npm run dist`: 3 min |
| Core freeze with PyInstaller | 10.7 s with the virtual environment in place | 26 s |

In the import and export check, the packaged app listed the 19 designs of a copied user folder, opened the first one, and exported it back as a 20th design with a `.bak` copy of the file. After each run the app left no core process behind. Windows Sandbox had no Python or Node on PATH and no Python folders. The silent install there needed no download, since the sandbox has WebView2.

The 1.0.0 desktop checks ran in Windows Sandbox on a hidden desktop with the scenario script. Evidence is in `C:/Users/Magic/AppData/Local/Temp/eac-desktop-release`. The main run captured the installer pages, progress page, planner and About window; verified the exe version 1.0.0, file description, company, copyright, Start Menu and desktop shortcuts, Apps & Features entry (publisher MagicCat, version 1.0.0, icon, size); closed and reopened the window at the same 1180x760 position; rotated `app.log` to `app.log.1`; and uninstalled the app while keeping the data folder. Separate scenarios covered the 1.0.0-pre upgrade, a crashing planner core (error screen with Retry, Open log and Copy log), a missing user folder, a read-only data folder (error screen with fallback WebView2 profile and logs in `%TEMP%\Empire Architect`) and a game launcher update (background rebuild to `v4.7.0`). No sandbox window reached the user's desktop.

## Options

| | (a) Electron + PyInstaller core | (b) Electron + generator in JS | (c) Tauri + PyInstaller core | (d) pywebview + PyInstaller |
|---|---|---|---|---|
| Download | 134 MB installer, measured | About 123 MB: (a) less the core, which compresses to about 11 MB, estimated | 13.8 MB installer, measured | 20.8 MB single exe with the generator, measured |
| Web engine | Bundled Chromium | Bundled Chromium | WebView2 on Windows, WebKitGTK on Linux, WKWebView on macOS | WebView2 on Windows, WebKitGTK or Qt WebEngine on Linux, WKWebView on macOS |
| Needs on the PC | Nothing | Nothing | WebView2, which Windows 11 includes; the installer downloads it when it is missing | WebView2 and .NET Framework 4, both part of Windows 11; without WebView2, pywebview falls back to the Internet Explorer engine, which cannot run the planner |
| First run | Install, then the 28 s build | Install, then a build of unknown speed | Install, then the 30 s build | The 28 s build; each start unpacks the exe for 1.3 s, measured |
| New code | 615 lines of JavaScript, 86 lines of Python | A port of 9,300 lines of Python and 140 tests, plus a DDS decoder and a WebP encoder in Node | 1,636 lines of Rust with its tests, the progress page and 86 lines of Python | About 150 lines of Python, estimated |
| Build tools | Node and Python | Node | Rust and Python | Python, plus Inno Setup for an installer |
| Auto-update | electron-updater from GitHub Releases or any web folder; the build writes the block map for small updates | Same as (a) | Tauri updater plugin with signed update files; each update downloads the whole installer | None; the app has to download and replace itself |
| Upkeep | An Electron major release every 8 weeks; the app loads only local pages, so it can lag behind | Same as (a), plus two generators, since the wiki keeps the Python one | Tauri and Rust updates; WebView2 updates with Edge; three web engines to test | pywebview and pythonnet updates; antivirus programs flag single-file PyInstaller programs more often than folder builds |

## Decision

The owner chose (c), Tauri with the PyInstaller core. The app in this folder is (c). The Electron prototype of (a) is in commit 6da947d.

- The installer is 13.8 MB against 134 MB for (a), and the installed app is 42.8 MB against 411 MB.
- The generator and `designs.py` ship unchanged in the same core. The repo's parity tests, game audits and the wiki keep one generator.
- The first start costs the same 30 s build as in (a). A later start takes about 0.2 s longer than in (a), since WebView2 starts with the app.
- WebView2 is Chromium and updates with Edge, so the planner's Chromium audits hold on Windows. Linux and macOS would show the planner in other engines.
- The main process is Rust instead of JavaScript.

## Signing

Builds for the owner and testers stay unsigned. A public release is signed with Azure Trusted Signing.

- Tauri signs with the command in `bundle.windows.signCommand` in `tauri.conf.json`. For Azure Trusted Signing, `cargo install trusted-signing-cli` installs the tool, and the command reads `trusted-signing-cli -e <endpoint> -a <account> -c <certificate profile> -d "Empire Architect" %1`. The tool takes `AZURE_CLIENT_ID`, `AZURE_CLIENT_SECRET` and `AZURE_TENANT_ID` from an app registration that holds the Trusted Signing Certificate Profile Signer role.
- With a sign command set, the NSIS bundler signs the app exe, the installer, the uninstaller, and every unsigned `.exe` and `.dll` among the resources, which covers `planner-core.exe`. It skips `.pyd` modules. `core/build.py` has to sign Pillow's `.pyd` modules with the same tool before the bundle step.
- Update files for the Tauri updater carry a signature of their own, made with a separate key. The auto-update item below covers it.

## Open issues

- **Unsigned builds.** Smart App Control blocks unsigned programs outright. In Windows Sandbox on this PC Smart App Control is on, and there Windows refused to start the unsigned Electron build of this app with "An Application Control policy has blocked this file". The Tauri build is unsigned too, so `sandbox_check.py` turns Smart App Control off first. Windows 11 turns Smart App Control on for some clean installs, and a tester on such a PC has to turn it off. Where it is off, SmartScreen shows "Windows protected your PC" with an unknown publisher. A signed build also needs download reputation before SmartScreen stops warning. Antivirus programs flag PyInstaller programs more often than others; a signature and a bootloader built from source reduce that.
- **Update size.** Each update downloads the whole installer, about 14 MB, and runs the NSIS installer in passive mode. Publishing needs the signed installer, its `.sig` and `latest.json` on the latest release.
- **Linux and macOS.** PyInstaller freezes for the system it runs on, so each system needs its own core build, for example on CI runners. Tauri builds AppImage, deb and rpm on Linux and a dmg on macOS, each on its own system. Linux needs WebKitGTK 4.1 and macOS uses WKWebView, two engines the planner has not been audited in. There the planner's address is `planner://localhost/`, which the code handles untested. macOS needs an Apple Developer ID and notarization, or users have to open the app from the context menu. The folder detection for both systems is untested, and on macOS the game files may sit inside the app bundle.
- **WebView2 offline.** On a PC without WebView2 the installer downloads it, which needs internet. With `webviewInstallMode` set to `offlineInstaller` the installer carries WebView2 and grows by about 127 MB.
- **Other stores.** The app does not find the Microsoft Store or PC Game Pass edition of Stellaris. **Choose the Stellaris folder…** covers it.
- **Zipped mods.** The generator rejects a playset mod that uses `archive=` instead of `path=`. The app shows the generator's message.
- **File watching.** The app checks for playset changes only at start. Watching `dlc_load.json` and the mod folders would rebuild after a change in a running session.
- **Not-found page.** The styled not-found page is served for unknown planner paths and missing data files. The `unknown` sandbox scenario seeds a build and redirects the planner to an unknown address, and captures `not-found.png`.
- **Read-only data folder profile.** When the data folder is read-only, WebView2 uses `%TEMP%\Empire Architect\WebView2` for that run, so drafts made in that state are temporary. Logs go to `%TEMP%\Empire Architect`.
