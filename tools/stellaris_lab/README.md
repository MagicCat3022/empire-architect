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

The runner copies the user's enabled mods into an isolated Stellaris user folder, adds a small
lab mod, loads a single-player save with a MACHINE species, logs build facts from the engine,
and terminates only the game process it launched. The parser and comparison test then check the
engine log against the real planner code (`Views.unlocks`, `Governments`, `Economy.calculate`).

Planner code is not modified. Nothing is written to the user's Stellaris folder or the game folder.

## Files

- `run_lab.py` - prepares the lab user folder, builds the lab mod, launches Stellaris, polls for
  `LAB_DONE`, terminates its own PID, and copies the logs to `out/`.
- `mod/` - static lab mod files:
  - `mod/descriptor.mod` - template copied into the lab `mod` folder.
  - `mod/common/on_actions/eac_lab_on_actions.txt` - hooks `on_single_player_save_game_load`.
  - `mod/events/eac_lab_events.txt` - applies the reference build and writes lab log records.
  - `mod/common/scripted_effects/eac_lab_static.txt` - logs country resource production/income.
- `parse_log.js` - parses `LAB_*` records from `game.log`.
- `compare.js` - loads the real planner modules and builds a comparison report.
- `compare.test.js` - `node:test` checks against `sample_game.log` (or `LAB_LOG=<file>`).
- `sample_game.log` - hand-written log used for offline tests.
- `out/` - created by a real run; holds copies of `game.log`, `error.log`, and `run_info.json`.

The runner generates `mod/common/scripted_effects/eac_lab_generated.txt` from `planner/data.js`
and the game's ascension perk files. It contains swap probes for every `bureaucrat` and
`politician` variant in the planner, ascension flag/perk probes, and per-job counting blocks.

## Safety rules enforced by the runner

- Before launching, `run_lab.py` lists processes named `stellaris.exe` with
  `CreateToolhelp32Snapshot`. If any `stellaris.exe` is running, it exits without starting a game.
- The lab user folder defaults to `C:/Users/Magic/AppData/Local/eac-stellaris-lab/userdir`.
  The runner refuses a `--lab-userdir` that overlaps the real user folder or the game folder.
- It launches `stellaris.exe` directly (no Steam, no Paradox launcher) with
  `STARTUPINFO.wShowWindow = SW_SHOWMINNOACTIVE (7)`, and moves the window owned by its own PID
  only to `x=1960, y=40` on DISPLAY2 with `SWP_NOACTIVATE | SWP_NOZORDER`, then calls
  `ShowWindow(SW_SHOWMINNOACTIVE)`. It never calls `SetForegroundWindow`.
- It polls the lab's `logs/game.log` for `LAB_DONE` up to `--timeout` seconds, then terminates or
  kills only the PID it started. It does not use image-name kills.
- The lab `settings.txt` is copied from the user's settings and rewritten to `fullScreen=no`,
  `borderless=no`, `display_index=1`, `x=960`, `y=540`.

## Setup and save requirement

The lab needs a **single-player save whose player species has `class="MACHINE"`**. The event fires
on `on_single_player_save_game_load`, which does not fire for multiplayer saves.

By default `run_lab.py` scans `save games/*/*.sav` in the user folder (skipping `mp*` folders),
reads the zip `meta` and `gamestate` entries, and picks the newest save where a species entry
matching `player_portrait` has `class="MACHINE"`. On this machine it selects
`save games/gothmommy3_2047120374/autosave_2200.07.01.sav` (name `Goth Mommy :3`, portrait
`sd_rep_robot`, MACHINE). If no save fits, the runner exits and asks you to make one: start a
new game with a machine species, save it, then run again. You can also pass `--save <path>`.

The runner copies the chosen save to `<lab-userdir>/save games/lab_ref/` and writes
`<lab-userdir>/continue_game.json` with `title` `save games/lab_ref/<stem>`. It then launches with
`-continuelastsave`.

## Running

Dry run (prints every step and the exact command line; writes nothing and does not launch):

```
python tools/stellaris_lab/run_lab.py --dry-run
```

Real run (only when no `stellaris.exe` is running):

```
python tools/stellaris_lab/run_lab.py
```

Useful options: `--timeout 420`, `--save <sav>`, `--lab-userdir <dir>`.

The command line is:

```
"C:\Program Files (x86)\Steam\steamapps\common\Stellaris\stellaris.exe" --userdir=<lab-userdir> -continuelastsave
```

### Command-line uncertainty

`userdir=` and `userdir.txt` are known engine tokens and `-continuelastsave` is a known engine
option. The exact `--userdir=<path>` spelling used here is inferred from other Clausewitz games
and has **not** been verified against Stellaris until a real run completes. If Stellaris ignores
`--userdir=`, the game uses the default user folder: `-continuelastsave` resumes the user's own
last save with their playset, and the game writes its settings, logs and autosaves there.

The runner guards that case:

- Before launch it copies the user's `settings.txt`, `dlc_load.json` and `continue_game.json` to
  `<lab-userdir>/../backups/<time>/`.
- Until a fresh file appears in the lab `logs/` folder, it watches those files and the user's
  `logs/game.log`, `logs/error.log` and `logs/system.log`. If any of them changes, it kills the PID
  it launched and reports `userdir ignored`. If no fresh lab log appears within
  `--isolation-timeout` seconds (60 by default), it kills that PID and reports
  `isolation unconfirmed`.
- The kill is a hard stop and can cut off a write. Restore from the backup folder if the user's
  `settings.txt` or `dlc_load.json` looks wrong afterwards.

Do not put `userdir.txt` in the game folder.

## Log records written by the lab mod

The lab mod writes pipe-delimited records to the lab `logs/game.log`. Engine prefixes are ignored
by the parser.

```
LAB_START
LAB_COUNTRY|<name>|<species>|<class>|<government>|<origin>
LAB_APPLY
LAB_PICK|<kind>|<id>|yes|no
LAB_APPLIED
LAB_RESOURCE|<resource>|<produce>|<income>
LAB_ASCENSION_FLAG|<flag>|<yes|no>
LAB_ASCENSION_PERK|<perk id>          (only when held)
LAB_ASCENSION_PERKS_QUERIED|<count>
LAB_PLANET|<planet name>
LAB_SWAP|<planet>|<base job>|<variant id>   (only when the trigger probe is true)
LAB_JOB|<planet>|<job key>|<pops>
LAB_POPJOB|<planet>|<job key>|<species>|<pop group size>
LAB_POPGROUP|<planet>|<species>|<pops>
LAB_DONE
```

The event applies the build with `set_origin`, `clear_ethos`, `country_add_ethic` x3, and
`change_government` with `auth_oligarchic` and the four civics, then verifies each pick with
`has_origin`, `has_authority`, `has_ethic`, and `has_civic`. It logs every owned planet's pop
groups, every job count (`num_assigned_jobs` plus `every_owned_pop_job`/`every_job_pop_group`
pop group breakdown), all 14 `DATA.ascensionGates` country flags, and every perk id found in the
game's `common/ascension_perks` files.

Per-job resource output is not logged directly: the script documentation exposes country
`export_resource_produce_to_variable` / `export_resource_income_to_variable`, not a per-job
resource trigger. Per-job output is compared through `Economy.calculate` job rows and the logged
country totals.

Swap active-name resolution uses the planner's own order and weight: the mod probes each
`bureaucrat`/`politician` variant's `trigger` as a yes/no scripted trigger in planet scope, and
the parser picks the highest-weight true variant, first in planner `DATA.entries` order on a tie.

## Parser and comparison

```
node --test tools/stellaris_lab/compare.test.js
```

Against a real log:

```
LAB_LOG=tools/stellaris_lab/out/game.log node --test tools/stellaris_lab/compare.test.js
```

`compare.js` checks the nine build picks, compares observed job counts and active swaps with
`Views.unlocks`, checks available ascension paths and cards from `Governments`, and compares
engine country resource income with `Economy.calculate(...).net` for resources the planner
models. On the sample log all shared resource incomes match exactly and the test passes. On a
real log, strict resource equality is disabled because the engine income includes empire base
income, living costs, and other effects that the planner deliberately excludes; the report still
shows per-resource deltas and job rows.

## What remains unverified offline

- The exact `--userdir=<path>` argument accepted by Stellaris 4.6.2.
- Whether `log = "..."` evaluates localization commands and variables as expected in this
  context (vanilla events and variable docs show this form, but the lab event has not run).
- Whether the `on_single_player_save_game_load` hook runs after a `-continuelastsave` load in
  this Stellaris build.
- Whether all 58 generated swap probes and 438 job probes parse and run without script errors;
  all 48 distinct trigger names were found as definitions in the game/EaC files, but runtime
  behavior is untested.
- Minimized, no-focus window placement on DISPLAY2.

A real run was not performed while another `stellaris.exe` (PID 46536) was running. Run the real
command only when no other Stellaris process exists.
