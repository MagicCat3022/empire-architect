---
entity_type: "guide"
name: "Generation and Maintenance"
tags:
  - "stellaris"
  - "eac-wiki"
  - "guide"
---

<!-- BEGIN GENERATED: eac-wiki -->

# Generation and maintenance

Run from the repository root:

```powershell
python tools/wiki_generator/generate.py
python planner/generate.py
```

Both commands read the game's active playset from `Documents/Paradox Interactive/Stellaris/dlc_load.json`. `--mod-path "<mod name or Workshop id>=<folder>"` loads one playset mod from another folder in its load-order place.

Open `planner/index.html` in your browser to plan an empire. The planner reads the local game installation during generation and works offline. It needs Pillow to convert icons. Run both commands after a game or mod update. Your browser stores saved builds separately from the catalog.

The generator reads ordered Clausewitz definitions without collapsing repeated keys and layers vanilla and the playset mods with the game's override rules: a later mod's file replaces the file at the same path, and a key defined in two files keeps the definition from the file whose name sorts last. Localisation keeps a `replace` folder entry over any other. It converts DDS icons to PNG and emits reader-facing summaries with reciprocal wikilinks.

## Safe regeneration

Generated Markdown is bounded by `BEGIN GENERATED` and `END GENERATED` comments. Anything after the ending comment—especially each page's **Maintainer notes** section—is preserved. A pre-existing Markdown file without those markers is reported and left untouched. Stale generated files are reported but not removed.

## Relationship inference

- Direct job-count modifiers are classified as additions or removals.
- `swappable_data` triggers are followed through scripted triggers while retaining compound AND/OR activation expressions.
- Conditional production, upkeep, eligibility, and job-weight blocks produce typed relationships that retain their concrete effect values.
- Supporting structures can produce lower-confidence `provides-via` relationships when civic requirements and job effects occur in the same definition.
- Localization-only mentions are labeled `textual`.
- Curated exceptions belong in `tools/wiki_generator/manual_relationships.json`.

## Configuration

Edit `tools/wiki_generator/config.json`, pass command-line overrides, or set `STELLARIS_GAME_ROOT`. Vanilla data classifies overrides, resolves scripted triggers and localization, generates lightweight reference pages, and supplies fallback icons.

The generated `.base` catalogs use Obsidian's native Bases format and open with an icon gallery plus alternate table views. Open `wiki` as an Obsidian vault and begin at [[Home]].

An optional stylesheet is generated at `.obsidian/snippets/eac-wiki.css`. Enable **eac-wiki** under **Settings → Appearance → CSS snippets** for the intended page width, headings, and callout styling.

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
