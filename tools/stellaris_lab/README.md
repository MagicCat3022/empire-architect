# Stellaris log lab

The log lab checks the Empire Planner against the running game for one reference build:

```
species:   MACHINE
ethics:    ethic_fanatic_spiritualist, ethic_authoritarian, ethic_socialism
authority: auth_oligarchic
origin:    origin_great_mosaic
civics:    civic_superstitious_beliefs, civic_divine_council,
           civic_harmonious_hierarchy, civic_machine_cult_machine
```

Two runners exist:

- `run_sandbox.py` runs the lab in a throwaway Windows Sandbox on a hidden desktop. This is
  the verified way to run it on this machine. The real Stellaris user folder, game folder and
  workshop folder are never written.
- `run_lab.py` is the original direct-launch runner. Its `--userdir` behavior is still
  unverified; prefer the sandbox runner. It refuses to start while any `stellaris.exe` runs.

The lab mod applies the reference build on a save load, logs build facts from the engine, and
compares them with the real planner code (`Views.unlocks`, `Governments`, `Economy.calculate`).
Planner code is not modified.

This repo holds the planner and these tools, not mod content. Mod files come from the active
playset: the `dlc_load.json` enabled mods in load order, from their descriptors' `path=`.
`--mod-path MOD=FOLDER` (repeatable) points one playset mod at another folder in its
load-order place.

## Using the lab safely from another session

Wrap every sandbox run in `flock C:/Users/Magic/AppData/Local/Temp/eac-sandbox.lock ...` so two
runs cannot share one lab root, and wait for the run's command to finish before reading
`<lab-root>/out`. Never touch (or write) the user's `C:/Users/Magic/Documents/Paradox
Interactive/Stellaris`, the game folder `C:/Program Files (x86)/Steam/steamapps/common/Stellaris`
or the workshop folder `C:/Program Files (x86)/Steam/steamapps/workshop/content/281990`; writes
stay inside this repo and the lab root `C:/Users/Magic/AppData/Local/eac-stellaris-lab/sandbox`
(saves are copied, and `required_dlcs` is cleared only in the copy). The default lab applies
guest DLC setup inside the disposable guest: `dlc_setup.ps1` downloads the DLC support archive
inside the guest, builds `C:\game` from the read-only `C:\Stellaris` mapping, and launches
`C:\game\stellaris.exe` without Steam. Host antivirus quarantines the archive, so keep it and
the built setup files inside the guest; never place them in the host game folder or repo. The
host game folder is never modified. The sandbox runs only on the hidden `eac-stellaris-lab`
desktop; stop only sandbox PIDs that appeared after your own launch, never `stellaris.exe` by
image name.

## Files

- `run_sandbox.py` - hidden-desktop Windows Sandbox runner: selects a save, generates the lab
  mod files, builds the runtime DLL set, launches Windows Sandbox, monitors focus/leaks and host
  audio, collects outputs, and writes `run_info.json`.
- `boot_sandbox.ps1` - copied into the sandbox lab folder and run by `LogonCommand` as
  `WDAGUtilityAccount`: installs runtime DLLs, populates the sandbox user folder, starts the
  guest DLC setup and Stellaris, drives the load UI, waits for `LAB_DONE`, copies logs and
  screenshots, and shuts the sandbox down.
- `dlc_setup.ps1` - copied into the lab root at prepare time: downloads the guest DLC support
  archive inside the guest, builds `C:\game` (script and data folders copied to the guest disk,
  the rest linked to the mapping), and writes the DLC configuration before `boot.ps1` starts
  Stellaris.
- `run_lab.py` - shared lab-mod generator and the original direct runner.
- `mod/` - static lab mod files:
  - `mod/descriptor.mod` - template copied into the lab `mod` folder.
  - `mod/common/on_actions/eac_lab_on_actions.txt` - hooks `on_single_player_save_game_load`
    and `on_monthly_pulse_country`.
  - `mod/events/eac_lab_events.txt` - load event, build application, and monthly finish event.
  - `mod/common/scripted_effects/eac_lab_static.txt` - reference build application, resource
    logging, DLC/ascension probes, planets, pop groups and swaps.
- Generated into the lab mod at prepare time:
  - `common/scripted_effects/eac_lab_generated.txt` - swap, DLC, ascension, planet job
    presence, and country job count probes.
- `parse_log.js` - parses `LAB_*` records from `game.log`.
- `compare.js` - loads the real planner modules and builds a comparison report.
- `compare.test.js` - `node:test` checks against `sample_game.log` (or `LAB_LOG=<file>`).
- `sample_game.log` - hand-written log used for offline tests.
- `<lab-root>/out/` - created by a sandbox run: `logs/` (including
  `logs/script_documentation/`), screenshots, `boot.log`, `boot_status.json`, `run_info.json`,
  `DONE`, and (when the sandbox writes them) `crashes/`. Previous outputs move to
  `<lab-root>/history/<timestamp>/out/`.

## Sandbox mode

On this machine there is no `wsb` CLI; legacy `WindowsSandbox.exe` with a `.wsb` file works.
`run_sandbox.py` writes the `.wsb` and starts `WindowsSandbox.exe` with `CreateProcessW` on a
separate desktop named `eac-stellaris-lab` (`STARTUPINFOW.lpDesktop`). The sandbox window never
appears on the user's desktop and does not take foreground focus during the recorded runs.

Mapped folders in the `.wsb`:

```
host game folder       -> C:\Stellaris  (read-only)
host workshop folder   -> C:\workshop   (read-only)
host lab root          -> C:\lab        (read-write)
```

The lab root defaults to `C:\Users\Magic\AppData\Local\eac-stellaris-lab\sandbox`. By default
the sandbox builds `C:\game` with guest DLC setup and starts `C:\game\stellaris.exe` without
Steam. `--steam` is an opt-in mode that mounts the persistent lab Steam folder
(`<lab-root>/steam`) as `C:\steamlab` and starts the offline Steam client before the game
instead of guest DLC setup; `--setup-steam` is the one-time visible sandbox used to sign in
and configure offline mode. Its stock WSL/Windows image lacks the VC++
runtime and DirectX 9 DLLs, so the runner copies 12 release DLLs from the host
`C:\Windows\System32` through `C:\lab\runtime` and `boot.ps1` copies them one at a time into
the sandbox's `System32` before starting the game: `msvcp140*.dll` and `vcruntime140*.dll`
(release variants only), `concrt140.dll`, `d3dx9_43.dll`, `d3dcompiler_43.dll`,
`xinput1_3.dll`. The copy takes a fraction of a second.

Pitfall: the guest image of 2026-12-20 has Smart App Control on (state 1), which stops the game
before its window opens with a "stellaris.exe - Bad Image" dialog (0xc0e90002, unsigned
`PDXSDK.dll`); `boot.ps1` sets `VerifiedAndReputablePolicyState` to 0 and runs
`CiTool --refresh` before it starts the game, and `boot_status.json` records the old state as
`guest.smart_app_control_before`.

The guest has 4 GB of memory and 16 logical processors by default. `--memory-mb N` writes
`<MemoryInMB>` into the `.wsb`. A 16 GB guest started the engine no faster (221 s against
218 s), and host available memory fell to 87 MB during a two-game check with 16 GB, so the
default stays at 4 GB. Microsoft Defender is not running in the guest (`AMRunningMode` is
`Not running`, real-time protection off), so Defender exclusions change nothing.
`boot_status.json` records both under `guest`.

### Sandbox user folder and save copy

No `--userdir` argument is used inside the sandbox. `boot.ps1` populates the sandbox's default
`C:\Users\WDAGUtilityAccount\Documents\Paradox Interactive\Stellaris` folder from `C:\lab`:

- `settings.txt` - generated from the user's settings with all `*_volume` keys set to 0,
  `display_index=0`, `fullScreen=no`, `borderless=no`, `x=1280`, `y=720`.
- `dlc_load.json` - the user's enabled mods plus the lab mod, with `disabled_dlcs` cleared while
  guest DLC setup is enabled.
- `mod/*.mod` - user mod descriptors with workshop `path=` entries rewritten to the read-only
  `C:/workshop/...` mapping, plus the lab mod. `boot.ps1` then copies every mod that lives on
  `C:\workshop` or `C:\lab\mod` to `C:\mods\<folder>` on the guest disk and points the guest
  descriptor there; each mod's `gfx`, `sound` and `music` folders stay on the mapping through
  junctions. The 7 workshop mods take about 4 s (5376 files, 88 MB); `timings.mod_copy_seconds`
  and `guest.mod_copy` in `boot_status.json` record it.
- `save games/lab_ref/<save>.sav` - the selected save copy.
- `continue_game.json` - points at the copied save for `-continuelastsave`.
- `shadercache/` - copied from the persistent lab cache when present, then saved back after a run.

The sandbox's user folder is discarded when the sandbox shuts down.

### Save selection and save types

The lab needs a save whose player species has species class `MACHINE`. `run_lab.py` reads the
zip `meta` and `gamestate` entries and checks the species matching `player_portrait` for
`class="MACHINE"`. The default picker scans single-player save folders first and falls back to
multiplayer `mp*` folders only when no single-player MACHINE save exists. Pass `--save <path>` to
choose a specific save.

The reference save used for the first real run is the multiplayer-origin MACHINE save
`save games/mpgothmommy33_-1405523258/2242.08.27.sav` (name `mp_Goth Mommy :3 3`, date
`2242.08.27`, portrait `sd_rep_robot`). It loads in single player through the Load Game UI, and
`on_single_player_save_game_load` fires for it when loaded this way. The vanilla
`00_on_actions.txt` comment says that hook does not run for MP saves because of OOS concerns;
that comment did not match observed behavior for this save loaded through single player.

A save whose `meta`/`gamestate` lists `required_dlcs` has that list cleared in the lab copy by
default. `run_sandbox.py` rewrites **only the lab copy** of those two zip entries, leaving
`required_dlcs = { }` in the copy. The original save is opened read-only and never modified.
`--keep-required-dlcs` preserves the list for testing DLC-gated loads.

If the load hook does not fire for some save, the lab's `on_monthly_pulse_country` event runs
the build itself once, guarded by country flags `eac_lab_built` and `eac_lab_done`, then logs
resources and `LAB_DONE`.

### Startup UI and hidden desktop

Stellaris 4.6.2 starts behind a patch-notes modal, so `-continuelastsave` alone does not reach
the loaded game in this environment. `boot.ps1` waits until `logs/time.log` reports
`Startup real time`, which the engine writes once the main menu is up, and the game then uses
less than 0.2 s of CPU per second for 4 s. It then drives the 1280x720 window with
client-relative clicks and key events (C# `user32` helpers compiled in the script):

1. Click the startup Close button at client `(1156, 672)`.
2. If the game did not start loading, click Load Game `(150, 265)`.
3. Click the save entry in the right-hand list at `(930, 385)`; clicking the left session row
   alone leaves **Load Selected** disabled.
4. Click Load Selected `(1144, 672)`, then press Enter if CPU usage does not rise.

The boot script then waits for `LAB_DONE` in `logs/game.log` up to `--game-timeout` seconds.
After `LAB_BUILT` it sends Space once, 20 seconds later, to unpause the loaded game so the
monthly pulse can log country resources; it retries Space up to three times if `LAB_DONE` has
not appeared. On finish it saves the shader cache, copies logs/crashes/screenshots to `C:\lab\out`,
writes `boot_status.json`, creates `out/DONE`, and runs `Stop-Computer -Force`.

Engine startup takes about 140 seconds from game start to the main menu in the sandbox, against
56 seconds natively; see [Startup speed](#startup-speed). The prepared save load takes roughly
10 to 23 seconds including the UI clicks. The startup patch notes modal has a "Don't show again"
checkbox; the script clicks Close each run and does not depend on a persisted setting.
`--diagnostic-shots` saves screenshots (`-Shots` in the boot script); normal runs and session
runs skip screenshots unless requested.

### Startup speed

Engine startup in the sandbox waits mostly on file operations on the mapped folders, not on CPU
or memory: a mapped-folder startup made 3.28 million non-read file operations and 373,000 reads
(4.66 GB) while it kept 1.4 of 16 cores busy on average, and a 16 GB guest was no faster. The
boot therefore copies the folders the engine reads file by file to the guest disk before it
starts the game:

- `dlc_setup.ps1` copies `common`, `dlc`, `dlc_metadata`, `events`, `fonts`, `interface`,
  `localisation`, `locales`, `map` and `prescripted_countries` into `C:\game` with
  `robocopy /MT:16` (5175 files, 1448 MB, about 4 s) and links the other folders, `gfx`,
  `sound` and `music` among them, with junctions. `DLC_SETUP` in `boot.log` reports
  `copied_dirs`, `copied_files`, `copied_mb` and `copy_seconds`.
- `boot.ps1` copies the mods as described under the sandbox user folder (about 4 s).

Measured on 2026-12-19 in the `dlc-session` lab root with the 7 workshop mods. Engine startup is
`Startup real time` in `logs/time.log`; boot times count from the start of `boot.ps1`.

| Setup | Engine startup | Boot to game start | Boot to save loaded |
| --- | --- | --- | --- |
| All folders mapped | 218.0 s | 5.1 s | 245.2 s |
| All folders mapped, 16 GB guest | 221.3 s | 5.9 s | 248.8 s |
| Copies (default) | 139.1 s | 14.6 s | 175.4 s |

Three other boots with the default copies started the engine in 143.2 s, 138.5 s and 147.6 s.
Copying the game and mod `gfx` folders as well (about 2 GB more) gave a 124.4 s engine startup,
but the copies took 21 s longer, so it was not faster overall, and two of three other boots with
that variant exited within 2 s of game start with exit code `0xC0000409`.

`boot.ps1` samples the game every 5 s into `out/guest_samples.csv`
(`seconds,pid,cpu_s,ws_mb,read_ops,read_mb,other_ops,defender_cpu_s,idle_cpu_s,free_mb`) until
`out/DONE` appears.

Stellaris 4.6.2 sometimes crashes with an access violation in the last seconds of engine
startup, during the burst of `num_assigned_jobs trigger uses inexistent job maginot_*` and
deferred-read errors from Gigastructures scripts. All 6 crashes recorded since 2026-12-18 have
the same call stack (fault at `stellaris.exe+0x3dbacb` or `+0x3de366`, garbage read address).
Boots with all folders mapped crashed in 2 of 44 starts, 1 of 7 in daytime runs; boots with the
copies crashed in 4 of 12. The copies are not proven to raise the rate: Fisher's exact test
against the daytime mapped runs gives p = 0.37. When the game exits before `Startup real time`,
`boot.ps1` starts it again in the same guest, at most twice; `timings.startup_crash_relaunch_seconds`
in `boot_status.json` lists the restarts.

## Session mode

`--session` boots the sandbox and starts the game once (`-continuelastsave`), loads the
selected save once, then runs all cases through one `effect_file` command in the in-game
console. `-debug_mode` is required for the console; the game passes it when `--debug-mode` is
given (scenario mode passes it automatically).

```
flock C:/Users/Magic/AppData/Local/Temp/eac-sandbox.lock \
  python -X utf8 tools/stellaris_lab/run_sandbox.py \
  --session --cases tools/stellaris_lab/cases/machine_mp.json \
  --debug-mode --case-timeout 60
```

- Case definitions are JSON files under `tools/stellaris_lab/cases/` (one per save class):
  `{ "save": "<save key>", "cases": [ { "id", "build", "planet"? } ] }`.
- `make_cases.js` needs the game's `script_documentation` (`triggers.log`, `scopes.log`).
  `--script-docs <dir>` sets it explicitly. Without it, `run_sandbox.py` checks
  `<lab-root>/out/logs/script_documentation`, then `<lab-root>/history/*/out/logs/` newest
  first, then `tools/stellaris_lab/out/logs/script_documentation`; after `out/` is archived at
  run start it re-finds the docs under `history/` so the path never goes stale. A clean lab root
  with no history and no repo docs needs `--script-docs <dir>`.
- Each case is one effect file `lab_case_<id>.txt` copied to the sandbox Stellaris user folder
  root. Every file logs `LAB_CASE_BEGIN|<id>` first and `LAB_CASE_END|<id>` last; everything
  between belongs to the case. `make_cases.js` generates the effect files from the case JSON
  (with script-documentation key validation) unless `--case-files-dir` supplies existing files.
  Copy `--cases` next to prebuilt effect files to use them without `make_cases.js`.
- `boot.ps1` joins the case files in case order into `lab_batch.txt` in the user folder and runs
  the console command `effect_file lab_batch.txt` once. It reads `game.log` from a byte offset
  every 100 ms and waits up to `--case-timeout` times the case count for the last case's
  `LAB_CASE_END|<id>`.
- After `LAB_HOOK`, `boot.ps1` polls the screen centre until the map shows (three 500 ms
  samples with average below 55 and spread above 8, then 0.5 s), at most 6 s, and then opens
  the console.
- The session lab mod keeps only the load-hook event (`LAB_HOOK|on_single_player_save_game_load`)
  and no build application; each case effect file owns its build.
- `boot_status.json` holds `batch` (command, file size, Enter time and clock, `game.log` byte
  offsets) and `cases[]`: per case the time `boot.ps1` read the `LAB_CASE_BEGIN` and
  `LAB_CASE_END` lines (`begin_at_/end_at_after_game_start_seconds`) and the engine clock that
  prefixes each line (`engine_begin_clock`, `engine_end_clock`).
- After all cases end, `run_sandbox.py` splits `game.log` per case and calls
  `node tools/stellaris_lab/parse_log.js --log ... --save <key> --meta ... --cases <json>`
  to write engine facts to `tools/stellaris_lab/fixtures/<save>/<case id>.json` (override with
  `--fixtures-root`). The fixtures include the game version, mod-list hash, and DLC table.
- Label engine-only DLC values as engine-reported: `LAB_DLC|<name>|yes` is what the engine
  reports, not proof of account ownership (see DLC state below).

Measured 2026-12-19 (12 machine cases, lab root `warm-dev`): launch to sandbox exit 299.3 s;
load-screen wait 4.03 s; console input 254.91 s after game start; Enter 258.59 s (clock
11:40:29.24); first `LAB_CASE_BEGIN` read at 263.04 s and the last `LAB_CASE_END` at 264.08 s,
so the case phase took 9.2 s. The engine clock shows all 12 cases inside 11:40:33-11:40:34:
the engine ran the batch 3.8 to 4.5 s after Enter, and `boot.ps1` read the first line at most
0.7 s later. The 12 fixtures are byte-identical to the fixtures of the one-command-per-case
run. That run took about 5 s per case: about 2 s to type the 37 to 52 character command,
about 3 s from Enter until `boot.ps1` read `LAB_CASE_BEGIN`, and a 0.2 s pause. The case
effect itself took about 0.15 s. The batch pays the typing and the Enter delay once.

### Per-case isolation (2026-12-19)

Each case effect file resets country and colony state before applying its build, so cases are
independent of order:

- Country: `eac_lab_reset_state` clears lab flags/variables and `artist_building_patron`;
  `eac_lab_clear_civics` removes every civic with `force_remove_civic_by_index = 1` (1-based;
  index 0 is invalid) while `civics_count > 0`; `set_origin = origin_default`; `clear_ethos`;
  `country_add_ethic` for the case ethics; `change_government` for the authority with an empty
  civic list; `set_origin` for the case origin; `change_government` with the case civics.
  `LAB_COUNTRY`, the `LAB_PICK` checks and `LAB_APPLIED` run after this sequence.
- Colony: `eac_lab_planet_reset` selects the first owned non-capital colony (A04) and removes
  its buildings, districts, deposits, modifiers and armies. It creates a throwaway random
  non-machine species flagged `set_species_flag = eac_lab_marker` and a 100-pop group of that
  species, then kills every pop group without the marker species flag. The case pop group is
  created afterwards with the explicit case ethos; the probe kills the marker species' pop
  groups by species flag after the case pops exist, then calls `check_planet_employment` on the
  reference planet only. Pop-group flags cannot be used for this: the engine rebuilds pop
  groups and loses pop-group flags when employment/buildings are recalculated (diag4: keeper
  flag present after kill, absent after adding a district/building/pop group).

Leak causes fixed (FastLab2 / diag runs; evidence under
`C:\Users\Magic\AppData\Local\eac-stellaris-lab\sandbox\tmp_accept\diag\` and `history/`):

- The old keeper pop group used `owner_main_species`; `create_pop_group` merged it with
  existing groups of the same species/ethos/category, so the keeper flag landed on a huge
  merged group and killing non-keepers left about 28% extra pops; A04 shrank 0.9284x per case.
  `machine_user` repeated last differed from itself in `countryJobs`, pop-group splits and
  presence of bio_trophy/machine_spirit_techno_priest.
- The old case effect logged `LAB_COUNTRY` before applying the build and `change_government`
  validated against the leftover origin. `early_space` failed (`change_government` rejects
  civics under `origin_primitive_player_early_space_age`: "Result origin ... is not valid"),
  leaving 0 civics and prior authority/ethics to leak into later cases. In the FastLab2
  forward/reverse run all 11 fixtures differed by order.
- Country-wide `every_owned_colony check_planet_employment` perturbed jobs on RELIC/A02/A03;
  the case now calls it on the reference planet only.
- Order-only differences that remain outside the compared fields: pop-group split sizes and
  species counts on A02/A03/A04/RELIC, `countryJobs` totals, and reference-planet `jobsPresent`
  `artisan` vs `colonist` (9 of 12 cases differ forward vs reverse). A04 pop totals are exact
  (100; 400 for the artist case).

Approach comparison:

- State reset + marker species (chosen): one sandbox boot and one save load per session, each
  case runs through the console `effect_file`. Forward 13-case run (12 canonical cases plus
  `machine_user_repeat`): host launch-to-done 314.08 s, launch-to-sandbox-exit 328.64 s; boot
  total 303.23 s; save load hook 223.64 s after game start; console input 229.68 s; cases done
  299.26 s (67.5 s for 13 cases, 4.04-6.14 s per case; machine_user 5.45 s, artist patron
  5.08 s). Reverse 12-case run: host 320.88 s / 335.35 s; boot total 309.83 s; save load hook
  222.69 s; cases 230.79-305.71 s (3.99-9.92 s per case).
- Reloading the original save between cases (rejected): the in-game Load dialog works (about
  56-61 s), but after reload the console/`effect_file` dispatch does not execute (old
  `boot_sandbox` retried 3 times, no post-reload case markers, while `LAB_HOOK` still logged
  to `game.log`). A save->load->save also changes about 100 pop groups and 190 job splits
  (desync session, same date and tick), so per-case reload would cost about 600 s or more for
  12 cases and still need state reset.

Compared fixture fields (`fixtures.test.js`): markers (`started`, `applied`, `done`,
`caseComplete`, `caseId`), `country.class = MACHINE`, build picks, probed active variants
(`bureaucrat`, `politician` on the reference planet using the case build plus the planet's
buildings), and ascension availability probes; `LAB_PLANET_BEGIN` names the reference planet.
Not compared: pop-group splits, `countryJobs`, non-reference planets, `jobsPresent` (reported
as `addedJobs`/notes only), and resources (shown as derived).

Forward/reverse identity on compared fields: all 12 canonical cases identical (markers,
`country.class`, picks, `refPlanet`, reference-planet `bureaucrat`/`politician` swaps and
resolved variants, ascension, DLC table, resources). `machine_user` equals
`machine_user_repeat` on the same fields and differs only in pop-group splits and
`countryJobs` (22 differing JSON fields, all in those groups plus `lineCount`/`caseId`).

### Scenario mode (no build)

`--scenario-days N` is an optional session mode that applies no build cases:

```
flock C:/Users/Magic/AppData/Local/Temp/eac-sandbox.lock \
  python -X utf8 tools/stellaris_lab/run_sandbox.py \
  --session --scenario-days 30 \
  --save "mpgothmommy33_-1405523258/2242.08.27.sav" \
  --save-a lab_before --save-b lab_after \
  --debug-mode
```

It boots once, loads the selected save, uses the console `fast_forward N` command (with
`lab_scenario_date.txt` logging `days_passed` until the target day is reached), pauses with
`game_paused true`, opens the in-game Save dialog and saves under `--save-a`, reloads that save
through the in-game Load dialog (waiting for a second `LAB_HOOK`), waits for the load screen to
clear by polling the screen centre (average below 55 and spread above 8 for three 500 ms
samples; a fixed 6 s wait was too early and script `log` output stops reaching `game.log` after
the reload), then saves under `--save-b` and copies both saves to `<lab-root>/out/saves/`.
`--save-a`/`--save-b` default to `lab_scenario_a`/`lab_scenario_b`. The scenario uses
`-debug_mode` automatically because it uses console commands. Pass `--save` to choose the save
(accepts a save path or a key under the user's `save games` folder); without it the normal save
picker runs. `boot_status.json` records scenario dates, steps, save names/sizes, the reload hook
and wait; `run_info.json` adds `session.save_meta` (file, bytes, name, zip-meta date) for the
copied saves.

Measured 2026-12-19: wall 326 s; boot total 299.53 s; load hook 228.37 s after game start;
`days_passed` 15356 (2242.08.27) before fast-forward and 15386 (2242.09.27) after 30 days;
reload hook 284.18 s after game start; reload wait 4.45 s (8 samples); done 295.40 s after game
start. Copies in `out/saves/`: `lab_before.sav` 2,791,512 bytes and `lab_after.sav` 2,811,743
bytes, both zip-meta date `2242.09.27`.

### Second-instance check

`--check-second-instance` (session or scenario) starts one extra `stellaris.exe` inside the
same sandbox 5 s after game start with `--userdir=C:\second_userdir`, a guest folder that gets
the first game's `settings.txt`, `dlc_load.json`, mod descriptors and shader cache. It samples
both games' CPU time and working set, the second game's window title and windows, and guest free
memory at 10, 30, 60, 120, 180, 240 and 300 s, and stops sampling once the second game's
`logs/time.log` reports `Startup real time`. `--second-instance-seconds` sets the window
(default 300). At the end it saves `out/second_instance_end.png`, copies the second game's logs
to `out/second_instance_logs` and terminates the second game if it is still running.
`boot_status.json` records the samples and both startup times under `second_instance`.

Measured 2026-12-19 with `--memory-mb 16384` and the game and mod `gfx` folders copied: the
second game accepted `--userdir`, showed no "already running" dialog box, and both games reached
the main menu in the same second, the second 189.4 s after its launch and the first 195.9 s after
game start, against 124.4 s for one game in the same setup. Each game held about 4.4 GB at the
menu, guest free memory was 4.97 GB at 240 s, and host available memory fell to 87 MB. One game
already fills the default 4 GB guest (124 MB free at the lowest), so the check needs
`--memory-mb`.

### Extra local mod

`--extra-mod PATH` (repeatable) copies a local mod folder or `.mod` descriptor into
`<lab-root>/mod/local_<slug>` and enables it in `dlc_load.json` ahead of the lab mod. The
original local folder is only read; the sandbox sees the copy at `C:/lab/mod/local_<slug>`.
Use it with session or scenario runs when a local mod must be in the mod list.

### Capture mode

`--capture` boots to the Stellaris main menu with no save and no lab mod and then runs a
command loop that the host drives through `<lab-root>/ctl`. The UI audit uses it with a
`--user-dir` snapshot from `ui_audit/make_userdir.py`, which copies the active playset
(`dlc_load.json` enabled mods in load order, from their descriptors' `path=`) and adds the
capture overlay mod when asked. `--mod-path MOD=FOLDER` points one playset mod at another
folder, such as a checkout at HEAD, in its load-order place:

```
flock C:/Users/Magic/AppData/Local/Temp/eac-sandbox.lock python -X utf8 tools/stellaris_lab/run_sandbox.py --capture --user-dir C:/Users/Magic/AppData/Local/eac-stellaris-lab/ui-audit-userdir --lab-root C:/Users/Magic/AppData/Local/eac-stellaris-lab/ui-audit-lab --capture-idle-seconds 1800 --timeout 14400
```

- The game runs borderless at `--capture-size` (default `1920x1059`). The guest screen follows
  the client area of the sandbox window, so the runner sizes that window on the hidden desktop.
  The window adds 16 x 41 pixels of frame and title bar, and Windows clamps its height to the
  host screen height plus 20, so 1059 rows is the tallest guest a 1080-row host screen allows.
- `--gui-scale S` sets the game's `gui_scale` in the guest settings (the game accepts 0.5 and
  up). At 0.8 a tooltip taller than 1059 rows at scale 1 fits on screen.
- Once the game idles at the main menu, `boot.ps1` writes `ctl/res.txt` as `seq 0`,
  `ready client=WxH`, `end`. The host rewrites `ctl/cmd.txt` as `seq N`, command lines, `end`;
  the guest runs each new seq once, in order, and writes `res.txt` as `seq N`, one result line
  per command, `end`. The guest sees a rewritten file at once but a newly created one up to
  17 s late, so the host rewrites `cmd.txt` in place. `ui_audit/guest.py` implements the host
  side.
- Commands take client pixels of the game window: `move X Y`, `click X Y`, `rclick X Y`,
  `mclick X Y`, `down X Y`, `up X Y`, `wheel X Y DELTA`, `key VK_HEX`, `type TEXT`,
  `sleep MS`, `shot NAME [X Y W H]` (a PNG in `ctl/shots/`), `screen NAME`, `focus`, `cursor`,
  `windows`, `logs`, `mem` and `quit`. A batch with one `shot` returns in about 0.13 s, one
  with a `move` in about 0.05 s.
- The loop ends on `quit` or after `--capture-idle-seconds` (default 900) without a new batch,
  and the sandbox shuts down. `run_info.json` gets a `capture` block (status, batches,
  commands, errors), and `out/capture_plan.json` lists the mods and their `modListHash`.
- The guest mutes its default audio endpoint, since guest sound reaches the host speakers.
- The host stops the sandbox after `--timeout` seconds (default 660), so a capture session
  needs a larger value, and the shell job that runs it needs no deadline of its own.

## Runtime persistent state

The host lab root (`--lab-root`) persists between runs:

- `runtime/` - release DLLs selected from the host `System32` and rebuilt at each launch.
- `mod/` - lab mod and descriptors generated from the current planner and lab mod sources.
- `dlc_load.json`, `settings.txt`, `continue_game.json`, `sandbox.wsb`, `boot.ps1`,
  `dlc_setup.ps1`.
- `save games/lab_ref/` - lab copy of the selected save (with `required_dlcs` cleared unless
  `--keep-required-dlcs`).
- `cache/shadercache/` - cached shaders saved from the sandbox for faster startups.
- `out/` - current run outputs; `history/<timestamp>/out/` - archived earlier outputs.

Nothing needs to be rebuilt by hand between runs.

## Safety rules

- `run_sandbox.py` refuses to launch when any `WindowsSandbox.exe`,
  `WindowsSandboxClient.exe`, `WindowsSandboxRemoteSession.exe` or `WindowsSandboxServer.exe`
  process is already running.
- The game folder and workshop folder are mounted read-only in the sandbox. The runner only
  reads the real Stellaris user folder; it never writes there. In particular it never writes the
  user's `save games`, `settings.txt`, `dlc_load.json`, or `continue_game.json`.
- The runner never touches a `stellaris.exe` that it did not start. The game is launched by
  `boot.ps1` inside the sandbox and stopped by PID from that script. If the sandbox gets stuck,
  the host terminates only Windows Sandbox service/PID entries that appeared after its own
  launch, never the user's Stellaris or other processes.
- Focus/leak monitor: the host samples the foreground window and enumerates windows owned by
  sandbox PIDs. If a sandbox window ever appears on the user's desktop, it is minimized once
  (`SW_MINIMIZE` when it holds foreground, otherwise `SW_SHOWMINNOACTIVE`) and logged as `LEAK`;
  it is never acted on again. The monitor records `leak_windows_on_user_desktop`,
  `leak_windows_minimized`, and `foreground_samples_held_by_sandbox` in `run_info.json`.
- Host audio: `AudioMonitor` uses Windows Core Audio `IAudioMeterInformation` on active render
  endpoints and sessions. It samples the baseline before launch and during the run, and records
  global peaks, new-process/new-session peaks, and whether any sandbox process produced audio
  (`sandbox_audio_detected`). The peak data is written to `run_info.json` and `audio.json`.
- The `run_lab.py` direct runner additionally refuses if a `stellaris.exe` is already running
  and only manipulates the window owned by its own PID; it is kept for compatibility, not for
  normal use here.

## DLC setup and DLC state

The default sandbox applies guest DLC setup inside the disposable guest. `dlc_setup.ps1`
downloads the support archive under `C:\dlc_setup`, extracts
`release\regular\x64\steam_api64.dll`, builds `C:\game` from the read-only `C:\Stellaris`
mapping (copies of the folders listed under [Startup speed](#startup-speed), junctions for the
rest), writes `steam_settings\steam_appid.txt` and `configs.app.ini` with all 35 DLC IDs, and
adds a guest firewall rule for `C:\game\stellaris.exe`. `boot.ps1` then starts Stellaris from
`C:\game` without Steam. The setup files stay inside the disposable guest; host antivirus
quarantines the archive, so the host game folder stays read-only and is never modified.

Every run queries the 35 DLC display names from the game's `dlc/*/*.dlc` files with
`host_has_dlc` and logs `LAB_DLC|<name>|yes|no` plus `LAB_DLC_QUERIED|35`. Treat those values as
engine (`LAB_DLC`) facts, not Steam account ownership. The account owns only the base game and
Horizon Signal; report account-owned DLC separately from engine facts. The full engine map is
saved in `run_info.json` under `lab_markers.dlc`, and `run_info.json` records
`dlc_setup.enabled`, the mode, and the lab script path.

## Log records written by the lab mod

Records are pipe-delimited; the parser finds `LAB_` anywhere in a `game.log` line.

```
LAB_HOOK|<on_single_player_save_game_load|on_monthly_pulse_country>
LAB_START
LAB_COUNTRY|<name>|<species>|<class>|<government>|<origin>
LAB_APPLY
LAB_PICK|<kind>|<id>|yes|no
LAB_APPLIED
LAB_BUILT
LAB_MONTHLY|on_monthly_pulse_country
LAB_RESOURCE|<resource>|<produce>|<income>
LAB_ASCENSION_POTENTIAL|<flag>|<perk id>|<yes|no>
LAB_ASCENSION_POSSIBLE|<flag>|<perk id>|<yes|no>
LAB_ASCENSION_PERK|<perk id>
LAB_ASCENSION_PERKS_QUERIED|<count>
LAB_DLC|<name>|yes|no
LAB_DLC_QUERIED|<count>
LAB_PLANET|<planet name>
LAB_PLANET_BEGIN|<reference planet name>
LAB_SWAP|<planet>|<base job>|<variant id>
LAB_JOB_PRESENT|<planet>|<job key>
LAB_COUNTRY_JOB|<job key>|<pops>
LAB_POPGROUP|<planet>|<species>|<pop group size>
LAB_DONE
```

`LAB_COUNTRY`'s species class is `Machine` in the engine log; `parse_log.js` upper-cases it to
`MACHINE` for comparison with planner conventions.

Apply effects (`set_origin`, `clear_ethos`, `country_add_ethic` x3, `change_government` with
`auth_oligarchic` and the four civics) and pick checks run in `eac_lab_run_build` from the load
event. The build logs all owned planets, swap probes, pop groups, DLC probes, ascension probes
and job counts, then logs `LAB_BUILT`. The monthly event logs country resources and `LAB_DONE`.

Ascension availability probes use each path's entry perks from `DATA.ascensionGates`. The
generator extracts each perk's `potential` and `possible` blocks verbatim, in load order, from
`common/ascension_perks` in the game folder and every enabled mod of the playset
(`dlc_load.json` order, last definition wins). Each block is emitted with a positive and a
`NOT = { AND = { ... } }` negative form (`LAB_ASCENSION_POTENTIAL` and
`LAB_ASCENSION_POSSIBLE`). Before writing the script, every trigger key in the extracted blocks
and their scripted-trigger definitions is checked against the game's
`logs/script_documentation/triggers.log` and `scopes.log`; the result is recorded in
`generated_counts.key_validation` and `run_info.json`. Paths the save already holds (for example
`ap_synthetic_age`) are still reported by the engine as probed; their other entry-perk
`potential` blocks may exclude them.

`LAB_COUNTRY_JOB` logs exact country job totals with `num_assigned_jobs` exported to a variable
in country scope; `LAB_JOB_PRESENT` records which jobs exist on each planet. Planet-scope
`export_trigger_value_to_variable` and script-value `set_variable` for `num_assigned_jobs` both
left the variable unset, so the lab uses country-scope totals plus planet presence checks.
`LAB_POPGROUP` records whole pop-group sizes; it is not a per-job assigned count. The parser
still accepts legacy `LAB_JOB` and `LAB_POPJOB` lines from `sample_game.log`.

Per-job resource output is not logged directly: the script documentation exposes country
`export_resource_produce_to_variable` and `export_resource_income_to_variable`. `compare.js`
runs `Economy.calculate` with the engine job counts from the log; those planner numbers are
labeled `derived` (not independent comparisons) and the engine's country resource totals are
reported alongside them after the first monthly pulse.

Swap active-name resolution uses the planner's own order and weight: the mod probes each
`bureaucrat`/`politician` variant's `trigger` as a yes/no scripted trigger in planet scope, and
the parser picks the highest-weight true variant, first in planner `DATA.entries` order on a
tie.

## Parser and comparison

```
node --test tools/stellaris_lab/compare.test.js \
  tools/stellaris_lab/compare_planet.test.js \
  tools/stellaris_lab/fixtures.test.js
```

Or just the comparison against the sample log:

```
node --test tools/stellaris_lab/compare.test.js
```

Measured 2026-12-19 against the 12 regenerated fixtures: 39 tests, 39 pass, 0 fail across
`compare.test.js`, `compare_planet.test.js` and `fixtures.test.js`. Known differences in
`expected-differences.json`, each with its reason:

- All 12 cases: ascension potential/possible probes are false for `synth_physical`,
  `synth_virtual`, `transcendent_government` and `corporeal_government` because the save holds
  `ap_synthetic_age` (vanilla `00_ascension_paths.txt` potential excludes countries holding it),
  while the planner evaluates the case build without that perk.
- `machine_origin_early_space`: its four civic picks are `no` (`change_government` rejects
  civics under `origin_primitive_player_early_space_age`, leaving 0 civics), so probed variants
  on A04 are `bureaucrat--priest` instead of `bureaucrat--superstitious_beliefs_priest` and
  politician null instead of `politician--sacred_noble`.

No unexplained differences remain in the fixture comparison. The
`civilian--fe_hedonist` unlock of `machine_clean_democratic` is outside probe coverage (swap
probes cover `bureaucrat` and `politician` only). Artist Patron case
(`machine_artist_patron`, planet building `building_artist_patron`, 400 pops): engine and
planner agree on `bureaucrat--culture_worker` (weight 30 beats `bureaucrat--priest` weight 5)
and `politician--sacred_noble`; `culture_worker` is present on A04.

Fixture capture runs automatically after a session run; to rebuild the fixture JSON from an
existing log and meta:

```
node tools/stellaris_lab/parse_log.js \
  --log C:\Users\Magic\AppData\Local\eac-stellaris-lab\sandbox\out\logs\game.log \
  --save "mpgothmommy33_-1405523258/2242.08.27" \
  --meta C:\Users\Magic\AppData\Local\eac-stellaris-lab\sandbox\out\fixture_meta.json \
  --cases tools/stellaris_lab/cases/machine_mp.json
```

Comparison against a real sandbox log:

```
node tools/stellaris_lab/compare.js C:\Users\Magic\AppData\Local\eac-stellaris-lab\sandbox\out\logs\game.log
```

or set `LAB_LOG` for the test file:

```
LAB_LOG=<path-to-game.log> node --test tools/stellaris_lab/compare.test.js
```

`compare.js` checks the nine build picks, checks active swaps against `Views.unlocks`
independently, checks that every engine-observed job has a planner job entry and economy row
(coverage), and reports planner added jobs with engine presence (`enginePresent`,
`observedPops`). Planner economy outputs calculated with engine job counts are labeled
`derived` (`derivedPops`, `derivedNet`, `derivedPlannerNet`, `derived`) rather than compared
back to the engine counts. Ascension checks both directions: every planner-available path must
have an engine-true entry-perk `potential`, and every engine-true entry-perk path must be
planner-available; the report lists each path's entry perks with engine `potential` and
`possible` answers and notes when the save already holds `ap_synthetic_age`. A non-zero exit
code means `report.ok` is false (issues are listed in the JSON). On the sample log the shared
resource rows match the derived planner net exactly and the test passes; real logs include
empire base income, living costs, and effects the planner excludes, so those row deltas are
informational only. `parse_log.js` reads `LAB_ASCENSION_POTENTIAL`/`LAB_ASCENSION_POSSIBLE`
into `ascension.potential`/`ascension.possible`, sums country job totals for `jobCounts`, and
falls back to per-planet `LAB_JOB` counts when a log has no `LAB_COUNTRY_JOB` lines; swap probes
still run on every planet with the base job present.
