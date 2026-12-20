# Obsidian wiki generator

This tool turns the effective jobs, civics, job swap variants, council positions, localization, and inferred relationships of the game's active mod playset into an Obsidian vault at `wiki/`.

Run it from the repository root:

```powershell
python tools/wiki_generator/generate.py
```

The installed Stellaris directory is discovered from `STELLARIS_GAME_ROOT` or the usual Windows Steam location. It can also be supplied explicitly:

```powershell
python tools/wiki_generator/generate.py --game-root "C:\Program Files (x86)\Steam\steamapps\common\Stellaris"
```

The mods come from the playset the launcher wrote to `Documents\Paradox Interactive\Stellaris\dlc_load.json`, in its load order. `--user-dir` points at another Stellaris user folder, and `--dlc-load` reads another playset file. `--mod-path "<mod name or Workshop id>=<folder>"` loads one playset mod from another folder, such as a repository checkout, in its load-order place. The option repeats.

## What is generated

- One page per mod job and civic, plus lightweight vanilla pages when a relationship needs a link target.
- One page per nested `swappable_data/swap_type` job variant.
- Reciprocal civic ↔ job links that state the concrete production, upkeep, planet, empire, priority, eligibility, structure, or job-swap interaction.
- Source evidence, confidence labels, and preserved compound activation conditions for every inferred relationship.
- Council-position details on civic pages.
- Reader-first summaries with technical evidence collapsed out of the main reading flow.
- Reader-facing job interactions are grouped by displayed name, while the collapsed evidence retains every underlying job ID.
- Compound civic requirements and job-swap availability conditions use nested Boolean lists instead of dense parenthesized expressions.
- Indirect job outputs, including always-on and conditional planet or empire modifiers.
- DDS-to-PNG icon conversions, native Obsidian `.base` card catalogs, indexes, optional vault styling, and an audit report.
- A deterministic `.eac-wiki-manifest.json` used only for stale-file reporting.

Repeated Clausewitz keys are preserved. The generator layers vanilla and the playset mods with the game's override rules from the [Stellaris wiki](https://stellaris.paradoxwikis.com/Modding#Overwriting_specific_elements):

- A mod file replaces the file at the same path in vanilla or an earlier mod, even when it is empty.
- The remaining files of a folder load in code-point order of their names, whichever mod they come from. A key defined in two files keeps the definition from the file that loads last, except in the first-in folders, such as `scripted_variables`, `scripted_loc` and `governments/authorities`, which keep the first.
- A localisation key from a `replace` folder wins over any other. Among duplicates of the same kind, the game shows the value with the smallest UTF-8 bytes.
- An inline script, an icon and any other file looked up by path come from the last mod that has the file.

## Editing safely

Content inside the generated marker pair is replaced. Content after `<!-- END GENERATED: eac-wiki -->` is preserved, so hand-written notes belong in the **Maintainer notes** section. An existing Markdown file without generator markers is never overwritten, and stale files are never automatically deleted.

Curated relationships can be added to `manual_relationships.json`; inferred and manual evidence remain distinguishable in the generated pages.

Open `wiki` as the vault and start at `Home.md`. For the intended page width and callout styling, enable **eac-wiki** under **Settings → Appearance → CSS snippets**. The vault remains fully usable without the optional snippet.

Each object in its `relationships` array accepts:

- Required: `civic` and `target`.
- Optional: `target_kind` (`job` or `job_variant`), `relation`, `detail`, `via_kind`, `via_id`, `value`, `condition`, `source`, and `line`.

Run the test suite with:

```powershell
python -m unittest discover -s tools/wiki_generator/tests -t tools/wiki_generator -v
```

## Obsidian format references

- [Internal links](https://obsidian.md/help/links)
- [Properties](https://obsidian.md/help/properties)
- [Bases syntax](https://obsidian.md/help/bases/syntax)
- [Supported file formats](https://obsidian.md/help/file-formats)
