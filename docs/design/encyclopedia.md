# Encyclopedia redesign

Design for point 7 of the UI overhaul: replace the current Encyclopedia with a codex that reads like the Stellaris wiki and plays like the game.

Static mockups and 1920×1080 screenshots live in [`encyclopedia-mockups/`](encyclopedia-mockups/). The mockups use real entries, icons and reference-build data from the local playset.

- Home: [`home.png`](encyclopedia-mockups/home.png)
- Civics category: [`civics.png`](encyclopedia-mockups/civics.png)
- Entry page: [`entry-technocracy.png`](encyclopedia-mockups/entry-technocracy.png)

The mockups are static HTML. Open `home.html`, `civics.html` and `entry-technocracy.html` in a browser from the mockup folder to use the links and hover states.

## Goals

1. **Fast lookup.** A player opens the Encyclopedia to answer one question: what does this pick do, what does it ask for, and can my empire take it? Search and category tables answer in one screen.
2. **Scannable category pages.** Every category has one table whose rows repeat the same anatomy: icon, name, one-line flavor, effects summary, requirements, exclusive-with, type, source.
3. **Entry pages with an infobox.** Each entry has its own page. The page explains the entry in full and a sticky infobox repeats status against the open build, requirements, council position, source and actions.
4. **Cross-links.** Every icon, entry name, requirement chip, related job, building or entry opens its own entry. Breadcrumbs and search stay visible on every page.
5. **Game-accurate text and icons.** Names, flavor text, effect lines and icons come from the generated data and localization. The wiki shows game text; it does not paraphrase mechanics.
6. **Filter by the player's build.** "Fits my empire" filters the category table to entries whose requirements the current build meets. Requirements are checked live against the build in the editor.
7. **Fits the product.** The Encyclopedia uses the planner's dark and gold theme, the existing top bar and the 1920×1080 and 1280×800 desktop viewports.

## The reference: Stellaris wiki

Reference pages reviewed at `https://stellaris.paradoxwikis.com`: the main page, `/Civics`, `/Origins`, `/Ethics`, `/Traditions`, `/Technology`, `/Species_traits`, `/Buildings`, `/Jobs` and `/Policies`.

### Page patterns

| Wiki page | Layout | What it gets right |
| --- | --- | --- |
| Main page | Banner image; icon-led link boxes grouped as Getting started, Exploration, Species, Empire, Governance, Economy, Diplomacy & Warfare, Meta; news and version rail | The category index is a tile grid of icons and names, not a menu |
| Civics | Intro with inline icons; table of contents; tables grouped as Standard, Sovereign, Unselectable, Unplayable; columns Civic (icon, name, italic flavor), Effects, Council position, Shroud attunement, Requirements, DLC; right rail has a Version box and a Civics navigation box | Rows are compact and comparable; flavor sits under the name; requirements, council position and DLC are separate columns |
| Origins | Grouped tables of origins; icon, name and flavor; Effects, Requirements, DLC | Groups follow empire type, so players can skip rows that cannot fit |
| Ethics | Ethics grouped along their axes; icon, name, effects, opposite ethic, requirements | Shows the axis and the opposing pick next to each option |
| Traditions | One table per tradition tree; adoption and finisher rows; tiers, effects, requirements, DLC | Trees remain trees; the table describes each tradition in the tree it belongs to |
| Technology | Dense sortable table; icon, Technology, Area, Tier, Prerequisites, Unlocks, Weight, DLC | A large set stays usable when every column has a fixed meaning and a stable sort |
| Species traits | Tables grouped by trait category; icon, Trait, Effects, Points, Requirements/Excludes, DLC | Points and exclusions are columns, not buried in prose |
| Buildings | Tables grouped by building category; icon, name, cost, upkeep, production, requirements, DLC | Costs and outputs line up column by column |
| Jobs | Tables grouped by stratum; icon, name, produces, upkeep, requirements, DLC | The row answers what the job produces before what it costs |
| Policies | Groups of mutually exclusive policy options with ethics requirements, effects and DLC | Alternatives read as a set with one active option |

### What makes the wiki scannable

- **Icon first.** Every row starts with the game icon. The icon gives the player a second recognition path beside the name.
- **One row anatomy.** Name and a short italic flavor line, then effects as game icons with signed numbers, then requirements and DLC. The eye learns the layout after one row.
- **Grouping mirrors the game.** Standard, hive, machine and corporate civics sit in separate tables. Traits group by category. Jobs group by stratum.
- **Requirements are visible and compact.** Requirements appear beside effects, with game icons for ethics, authority, civics and DLC. A missing requirement is visible without opening the entry.
- **Exclusivity and DLC have their own columns.** A player can see why two civics conflict and which DLC an entry needs before reading.
- **Infoboxes and nav boxes repeat the key facts.** A right rail restates version, type groups and related pages.
- **Cross-links are everywhere.** Every game noun in a description or effect links to its page. The reader can follow a mechanic without using search.
- **Sortable headers and a table of contents.** Large tables can be sorted; groups are addressable.
- **Flavor text is separate.** Italic flavor sits under the name and never mixes with the mechanical text.

### What this design borrows and what it changes

Borrowed: icon-first rows, italic flavor under the name, inline game-icon effect text, compact requirement chips, an exclusive-with column, grouped category sections, sortable headers, an entry infobox, a source column, an icon tile index and related-entry links.

Changed for the planner:

- **Live fit state replaces version boxes.** The infobox and requirement chips check the player's open build and say which conditions pass. The wiki can only list requirements.
- **Editable build actions.** The infobox can add or remove the entry in the build, or test it on the planet, through the planner's existing services.
- **Fuzzy search replaces the wiki search box.** Search ranks names, aliases, descriptions and effects, and groups results by category.
- **The planner is the whole page.** No edit tabs, talk pages, edit links, footnotes, ads, table of contents boxes or news rails. The top bar from the planner stays.
- **The category index is the home page.** The home page is the set of category tiles plus search, not an article.
- **Tables are generated.** Group columns, sort keys, requirements and sources come from the playset data. Nothing in the Encyclopedia is hand-copied from the wiki.

## Current Encyclopedia

The current Encyclopedia lives inside `planner/app.js` and shares the stage list and inspector with the Planner steps:

- A category dropdown (`wikiKind`) and one text filter sit above the shared list.
- The stage list shows rows built for the civics and origin pickers. The inspector shows a summary for the selected row.
- There are no entry pages, no deep links, no breadcrumbs, no fuzzy search and no build-aware "fits my empire" filter.
- Tradition trees appear only when the tradition category is selected.
- The view is coupled to `listKind`, `stageHead`, `rowHtml`, `inspectorBody` and `renderInspector`, so a redesign inside those shared functions touches the Planner steps too.

The redesign gives the Encyclopedia its own mount point, data module and view code. The shared list and inspector stay for the Planner steps.

## Information architecture

### Shell

The Encyclopedia view has three regions below the existing top bar:

1. **Left rail (16.5rem).** The "Codex" heading with game version and playset count, then "Home", then category links grouped as Empire, World and Reference. Each link shows its icon, name and entry count. A sticky "Your empire" card at the bottom shows the open build: name, origin, ethics icons, civics icons, slot count and a note that fit checks use this build.
2. **Top strip.** Back and forward buttons, breadcrumbs (`Encyclopedia › Civics › Technocracy`), and the global search field with the `/` shortcut hint.
3. **Content.** Home tiles, a category table, or an entry page. On an entry page the content region splits into the main column and a sticky 23rem infobox on the right.

The shell does not show the Planner stage head, the shared Inspector or the Planner filter row.

### Home

- Hero: eyebrow (`Codex`), heading "Encyclopedia", one-line subtitle with the version, mod count and entry count (`Stellaris v4.6.2 and 8 mods · 4,796 entries`), and a one-paragraph explainer. There is no separate stat block; the space goes to the category tiles.
- Three sections of category tiles:
  - **Empire:** Civics (399), Origins (76), Ethics (33), Authorities (9), Governments (221), Traditions (36).
  - **World:** Jobs (435), Buildings (684), Technologies (1,041), Policies (68), Decisions (232), Edicts (229).
  - **Reference:** Species traits (155), Resources (35), Concepts (934).
- Each tile shows a game icon in a gold frame, the category icon/name, the count, a one-line description, and a hover lift. Tiles link to the category page.
- A footer note states that fit checks use the open build and links to the build.

Counts above come from the local playset used for the mockups. The live page computes them from the generated category data.

### Category pages

A category page has:

- **Banner.** Tile-styled header with category icon, name, entry count, a one-sentence description and counts: "Fit your empire · N", "In build · M", "Selectable · K". A small bar shows the fit share of selectable entries.
- **Filters.** A category-scoped text field, toggle chips (`Selectable`, `Fits my empire`, `In my build`), facet groups (`Type`, `Source`, DLC when present) and a "N shown" counter. Filter state lives in the URL.
- **Table.** Sortable columns with `aria-sort`, 50 rows per page loaded as the user scrolls, a footer with shown/total counts and the active build name, and a sticky header.
- **Empty state.** One line that says no entries match, with a "Clear filters" button.

#### Table columns

Every table uses the same row anatomy: icon, name, one-line flavor under the name, status badges (`In build`, `Fits`, `Not selectable`), then the category columns.

| Category | Columns beyond the name cell | Default group / sections | Facets |
| --- | --- | --- | --- |
| Civics | Effects, Requirements, Exclusive with, Type, Source | By type (Standard, Corporate, Hive Mind, Machine Intelligence); shared entries carry both | Type, Source, DLC, Selectable, Fits, In build |
| Origins | Effects, Requirements, Type, Source | By type (Standard, Corporate, Hive Mind, Machine Intelligence) | Type, Source, DLC, Fits |
| Ethics | Effects, Requirements, Axis, Opposite, Source | Civic, Gestalt | Axis, Cost (1 or 2), Fits |
| Authorities | Effects, Requirements, Type, Source | Standard, Corporate, Hive Mind, Machine Intelligence | Type, Fits |
| Governments | Authority, Civics, Effects, Variants, Source | By authority type | Type, Fits |
| Traditions | Tree, Tier, Effects, Requirements, Source | Tree view by default, with a tier table toggle | Tree, Tier, Fits |
| Jobs | Stratum, Produces, Upkeep, Requirements, Source | By stratum | Stratum, Source, Fits |
| Buildings | Category, Cost, Time, Upkeep, Produces/Effects, Requirements, Source | By category | Category, Source, DLC, Fits |
| Technologies | Area, Tier, Research, Prerequisites, Unlocks, Weight, Source | Physics, Society, Engineering | Area, Tier, Source, DLC, Fits |
| Policies | Group, Options, Effects, Ethics, Source | By policy group | Group, Fits |
| Decisions | Category, Cost, Time, Requirements, Effects, Source | By category | Category, Source, Fits |
| Edicts | Group, Cost, Duration, Effects, Requirements, Source | By group | Group, Source, Fits |
| Species traits | Category, Points, Effects, Excludes, Source | Biological, Machine, and the other generated trait groups | Category, Points (gain/cost), Source, DLC, Fits |
| Resources | Category, Summary, Used for, Source | Basic, Advanced, Strategic, Unity and the other generated groups | Category |
| Concepts | Summary, Related, Source | Mechanical groups, then alphabetical | Group |

The mockups cover Civics only. Other categories use the same anatomy and the columns above; slice 5 in the plan fills their kind configs.

Effects cells show up to two effect lines with inline game icons and signed values, then `+N more`. Requirements cells show up to three requirement chips with state colors:
- green: met by the open build;
- red: not met by the open build;
- amber: DLC or data the build cannot confirm;
- muted/unknown: the game script does not settle it.

Chips collapse groups as the game reads them: "Materialist or Fanatic Materialist", "not Dictatorial, Imperial", "Spiritualist or Fanatic Spiritualist". A hover or focus tooltip holds the full condition text.

Requirements that only restate the Type column are hidden in category tables. For a row without Hive Mind or Machine Intelligence, "not Gestalt Consciousness" is hidden. For a row without Corporate, "not Corporate" is hidden. Positive "Corporate" or "Corporate Sovereign" is hidden when every type of the row is Corporate; "Hive Mind" is hidden when every type is Hive Mind; "Machine Intelligence" is hidden when every type is Machine Intelligence. An "or" chip is hidden only when every option is type-implied, so "Direct Democracy or Corporate" stays on a Standard/Corporate row. If nothing distinctive remains, the cell shows a muted dash with the tooltip "Covered by the type column". Entry pages keep the full requirement list.

The Exclusive with cell shows the conflicting names, without icons, when one or two entries conflict. When three or more conflict, the cell shows the count ("16 civics") and the full name list sits in a hover and focus tooltip. A dash means no conflict. The entry page shows the full icon grid.

The Source cell shows the mod name (`Base game` or the mod that defines the entry, with duplicate definitions resolved in favor of the playset order) and the DLC names the entry needs in a second line when present.

The Type column shows the government types a civic, origin or authority allows: Standard, Corporate, Hive Mind or Machine Intelligence; other kinds use the kind-specific facet from the table above. A row can carry two types, and shared types show as two pills, such as "Standard" and "Corporate" on Anarchist Ideals. Gestalt and megacorp are therefore visible in every Civics row and filterable as Type facets.

Type comes from the positive authority gates among `potential`, `possible`, `playable` and `allow`. Negative gates never assign a type:
- `auth_corporate` assigns Corporate, `auth_hive_mind` assigns Hive Mind, `auth_machine_intelligence` assigns Machine Intelligence, and the other authorities assign Standard.
- A positive `OR` that lists both a standard authority and `auth_corporate` assigns both types. Four civics are shared this way: Anarchist Ideals (`Ethics and Civics Classic:common/governments/civics/EaC_civics.txt:3990`, authority block at lines 4003-4008) and Anarchist Utopia (`EaC_civics.txt:3928`, authority block at lines 3950-3955), Feudal Society (`EaC_civics.txt:2120`, authority block at lines 2127-2132) and Heirs of the Khan (`EaC_origins.txt:1034`, authority block at lines 1066-1072).
- A positive `species_archetype = MACHINE` with no positive authority gate assigns Machine Intelligence. This covers Marine Machines and the individual-machine vanilla civics.
- Non-default positive `country_type` gates (primitive, fallen_empire, awakened_fallen_empire, enclave, caravaneer_*) make an entry unselectable and give it no player type; its Type cell shows a dash.
- An entry with no positive authority or archetype gate and no non-default country type defaults to Standard.

Checked against the scripts: Alternating Torpor is Hive Mind, because its `potential` requires `authority = { value = auth_hive_mind }` (`vanilla:common/governments/civics/02_gestalt_civics.txt:1446`, potential block at lines 1454-1458). Anarchist Ideals and Anarchist Utopia are not Corporate-only; they allow Direct Democratic and Corporate authorities, so they carry both Standard and Corporate. Antiquarian Expertise requires `auth_corporate` and is Corporate. Apostle Network requires `auth_machine_intelligence` and is Machine Intelligence. The full EAC files are in the workshop copy `.../281990/1100284147/common/governments/civics/`; `EaC_origins.txt` sits beside `EaC_civics.txt`.

Sorting: Name (A–Z, default), Type, Source, and kind-specific numeric columns such as Points, Tier, Cost, Time and Weight. Effects, Requirements and Exclusive with are not sorted by default; requirements can be sorted by "fits first". A column heading toggles ascending and descending and exposes `aria-sort`.

Filtering runs in this order: build fit (cached), facets, then text. The "Fits my empire" toggle keeps entries whose requirement sections all pass (`ok !== false`) and that are selectable. "Selectable" excludes entries the game gates to events, fallen empires or non-default country types and entries marked glossary-only. "In my build" keeps entries already chosen. The counts in the banner reflect the active facets and build.

### Entry pages

An entry page has a hero, a main column and an infobox.

**Hero.** Large icon medal, eyebrow (`Civic · Standard`, sentence case), name, flavor text, and status chips (`Fits your empire`, `In your build`). The hero holds no action buttons. Breadcrumbs sit above the hero in the top strip. All entry actions live in the infobox.

**Main column sections:**

1. **Effects.** Signed modifier rows first (`Research Alternatives +1`, green for a gain, red for a cost, with the game's sign convention), then effect bullet lines with inline icons, links and good/bad colors. Full effect lines come from `effects`; triggered effects (`triggeredDescs`) render as labeled sub-panels ("If …"). Modifier tooltips (`modifierTips`) render as expandable effect lines.
2. **Council position** (civics with a councilor, governors, some origins). Icon medal, councilor name, available leader classes, and the per-skill-level modifier list in two columns. Upkeep lines read as costs and use red; gains use green.
3. **Requirements.** One row per requirement section (`playable`, `potential`, `possible`, `allow`, `trigger`, `prerequisites`) with check, cross or unknown marker, the requirement text with icons and links, and the overall line: "Organic default meets these requirements." or "Organic default does not meet these requirements." plus an "Open build" link. The note "Checked against Organic default" sits in the section header.
4. **Exclusive with.** Two-column linked rows of conflicting entries with icons and arrows; the first eight show and the rest expand in place.
5. **Variants.** Present when the entry has variants. It lists the variant that matches the open build first with a "Fits your empire" chip and lists the remaining variants collapsed behind "Show N more".
6. **Related.** Groups of linked chips with icons:
   - Jobs this entry changes (conversions show `→`, outputs show `+1 Unity`, added jobs show `+200 jobs`);
   - Buildings this entry changes or unlocks;
   - Technologies, policies, edicts and traditions it unlocks or requires;
   - Concepts and resources it names.
7. **Source.** Small mono footer: `Source: Ethics and Civics Classic:common/governments/civics/EaC_civics.txt:3555 · Stellaris v4.6.2 · Entry ID civic_technocracy · Icon from icons/...`. A "View script" button opens the existing script drawer with the full entry script when the drawer is available.

**Infobox.** Sticky on the right, tile header, gold keyline. The header strip reads "At a glance"; it does not repeat the hero's icon, kind or title. Body as label/value rows, with labels in sentence case:
- **Fits:** green check and "Fits Organic default", or a cross and the first unmet requirement;
- **In build:** "Chosen · 3 of 3 slots" or "Not chosen";
- **Requires:** up to two requirement chips with state;
- **Council:** councilor name and class (when present);
- **Exclusive:** count of conflicting entries;
- **Source:** mod name (and DLC);
- **Game:** Stellaris version;
- **Entry ID:** monospace, copyable.

Actions: a gold primary `Add to build` or `Remove from build` button, a square copy-deep-link button, and a secondary `Test on planet` button. The infobox is the only place the entry actions appear. The infobox footnote repeats "Requirement checks use Organic default. Open build". The infobox uses `<dl>` for the rows.

Kind-specific infobox rows replace the civic rows where they apply: technology (Area, Tier, Research cost, Weight, Prerequisites, Unlocks), species trait (Category, Points, Excludes, Requires), building (Category, Cost, Build time, Upkeep, Produces), job (Stratum, Produces, Upkeep), tradition (Tree, Tier, Adoption, Finisher), origin (Type, Starting bonuses), policy (Group, Options), decision/edict (Category, Cost, Duration), tradition tree (Traditions, Adoption, Finisher), concept/resource (Group, Related).

### Variants that fit the empire

Variant data exists for authority variants, governments, job variants and tradition swaps. The Encyclopedia treats variants in four places:

- **Government entries** show their authority variant that matches the open build first, with the other authority variants collapsed.
- **Civic, origin, tradition and job entries** show any variants that belong to them. The fitting variant is marked and listed first. On category tables the base entry carries a variant count badge and variants are hidden behind a "Show variants" toggle, so the table does not fill with near-duplicates.
- **Tradition trees** use the tree variant that fits the open build.
- **Traditions category page** keeps the tree view as the default for the tradition kind. The view toggle switches between the tree layout and the tier table. The entry page for a tradition shows a mini-tree with the node highlighted, using the existing `Traditions` module.

## Navigation

### Routes and deep links

The Encyclopedia uses hash routes so the static server and the desktop shell need no rewrite rules:

- `#/wiki` opens the home page.
- `#/wiki/civic` opens the Civics category.
- `#/wiki/civic/civic_technocracy` opens the Technocracy entry.
- `#/wiki/civic?type=corporate&fit=1&sort=name&dir=asc&q=unity` opens a filtered, sorted table.
- `#/wiki/civic/civic_technocracy/requirements` scrolls to the Requirements section after opening the entry.

The `#build=` hash prefix belongs to shared build links in `planner/saves.js`. Wiki routes use `#/wiki`, so the two never collide. A `hashchange` handler checks for `#/wiki` first, lets `#build=` through to the existing share-link opener, and pushes a history entry for each category, entry and filter change. Back and forward buttons call `history.back()` and `history.forward()` through the existing browser history. On `popstate` or `hashchange`, the wiki restores the route and scroll position from `history.state`. Leaving the Encyclopedia clears the wiki hash with `replaceState` so a copied URL starts in the Planner view, and stores the last wiki route so the next Encyclopedia click returns to it. Every table row, related chip, requirement reference and search result points at a route; copying the infobox link button copies the entry URL.

### Search

The top strip search opens a dropdown over the page with icons, names, kind labels and one-line summaries. Matching is fuzzy and deterministic:

1. Normalize: lowercase, strip diacritics and punctuation, collapse spaces.
2. Rank order: exact name, name prefix, word prefix, name substring, alias exact/prefix/substring (aliases come from `GLOSSARY.aliases`), subsequence match on the name, then name+description+effect text match.
3. Typos: token-level Damerau-Levenshtein distance of 1 for words of four to six characters and 2 for longer words, applied when no substring match exists.
4. Boost entries in the build by a small fixed amount so common picks rise, never above an exact match.
5. Group results by category in sidebar order, eight per group, with a `See all N in <category>` row that opens the category page with `?q=`.
6. Highlight matched characters; show the category icon and an "In build" dot when relevant.

Keyboard: `/` or `Ctrl+K` focuses search from any Encyclopedia page, Arrow Up/Down moves through results, Enter opens the focused route, Esc closes the dropdown and restores focus. An empty field shows recent entries and the category list. A no-match state names the query and suggests clearing filters. The category filter field uses the same matcher on the visible category and stores its query in the URL.

### Cross-links and hover

- Inline tokens in effect text (`⟦token|label⟧` and `⟦?guess⟧`) render the entity icon where one exists, link to its route, and fall back to plain text. The existing `KeywordGuide` installs hover definitions for glossary terms inside the wiki root.
- Requirement chips link to the referenced civic, ethic, authority, origin or technology. DLC chips open the DLC note tooltip.
- Related job, building and unlock chips open their entry pages.
- Breadcrumb segments link up the hierarchy. Browser back and forward, and the strip buttons, follow the wiki history.
- A glossary term page appears when the entry exists in `DATA.entries`; otherwise the concept entry page uses its `GLOSSARY` definition, icon and related links.

## Data

### Existing inputs

The Encyclopedia reads the existing generated data:

- `DATA.entries`: `id`, `kind`, `name`, `desc`, `effects`, `icon`, `source`, `script`, and per-kind fields such as `councilors`, `triggeredDescs`, `modifierTips`, `unlocks`, `tier`, `buildTime`, `swaps`, `plural`, `lock`, `titles`, `possible`.
- `DATA.relations`: civic-to-job rows with `job`, `variant`, `relation`, `detail`.
- `DATA.triggers`, `DATA.labels`, `DATA.names`, `DATA.limits`, `DATA.traditionCategories`, `DATA.playset`, `DATA.version`.
- `GLOSSARY.terms` and `GLOSSARY.aliases`: concepts, resources, traits, icons, descriptions and aliases.
- `SCRIPTS`: full entry scripts for the existing script drawer.
- `Rules.requirements(entry, build)`: requirement trees, leaves with `text`, `key`, `value`, `ok` and `holds`. `Possible.canTake(build, id)` answers whether a civic can be added without dropping choices.

The requirement tree leaves already carry `key` and `value`. A leaf whose value is an entry or glossary id resolves its icon and route through `DATA.entries` or `GLOSSARY`; non-entry atoms (country type, species class, DLC) resolve through a small label map in the wiki or `DATA.labels`.

### New export from `generate.py`

`generate.py` already knows the playset, source paths, trigger trees and localization. It should emit one extra object, `DATA.wiki`, and leave existing entry fields unchanged. `wiki.js` should not re-parse trigger scripts for facets or re-derive exclusivity.

```
DATA.wiki = {
  categories: [
    { id, kind, name, group: 'empire'|'world'|'reference', order, icon, description, selector? }
    // one descriptor for each of the 15 categories, in sidebar order
  ],
  kinds: {
    civic: {
      columns: ['effects', 'requirements', 'exclusive', 'type', 'source'],
      facets: ['type', 'source', 'dlc', 'selectable', 'fits', 'inBuild']
    }
    // presentation metadata per kind; wiki.js owns rendering
  },
  entries: {
    [entryId]: {
      types,                // ordered list: ['standard'], ['corporate'], ['hive'], ['machine'], or mixed e.g. ['standard', 'corporate']
      tags,                 // normalized facet values: the types above plus 'base', 'eac', ... for filters
      source: { mod, dlc: [names] },
      summary,              // up to 3 { text, tone? } effect lines chosen from effects/modifierTips/triggeredDescs/desc
      exclusive,            // entry ids that cannot be selected with this entry
      variants,             // entry ids that belong to this entry, and fit hint when one exists
      unlocks,              // { jobs: [...], buildings: [...], technologies: [...], policies: [...], edicts: [...], traditions: [...] }
      // kind-specific facets:
      axis, points, stratum, area, tier, tree, tierLabel, category, group, cost, time, weight, prerequisites, excludes, requires, opposite, authority, options
    }
  }
}
```

Rules for the export:

- **Category descriptors** drive both the home tiles and sidebar. They replace hardcoded counts and include glossary-backed categories (Species traits, Resources, Concepts) using the same selection rules the mockups used: no `glossaryOnly` entries, no variant kinds, trait terms from `GLOSSARY` by icon family, resources by glossary kind, concepts as the remaining glossary terms.
- **`types`** comes from positive authority gates in `potential`, `possible`, `playable` and `allow`, using the derivation in "Category pages": `auth_corporate` gives `corporate`, `auth_hive_mind` gives `hive`, `auth_machine_intelligence` gives `machine`, and the other authorities give `standard`; a positive `OR` across standard and corporate yields both `standard` and `corporate`; `species_archetype = MACHINE` without an authority gate yields `machine`; non-default country types yield an empty list; no positive gate defaults to `standard`. Negative authority gates do not assign a type. Every entry uses the same order: `standard`, `corporate`, `hive`, `machine`. `tags` carries every facet value a filter or cell can use, including each type.
- **`source.dlc`** lists DLC names found in positive positions of `potential`, `possible`, `playable`, `allow`, `trigger`, `prerequisites` and any scripted triggers those reach. `source.mod` is the defining mod name from the existing `source` field (`Base game` for vanilla). The Source cell shows both; the DLC filter uses the same list.
- **`summary`** is the first up to three effect lines the entry page would show, chosen once in Python: `effects` first, then `triggeredDescs`, then `modifierTips`, then the first sentence of `desc`. Each line keeps the `⟦token⟧` markup so `richtext.js` renders the same icons and numbers as the entry page.
- **`exclusive`** is symmetric: for every civic, collect negative `has_civic` / `civics` gates in its requirement trees (following scripted triggers) and emit the conflicting entry ids. The wiki sorts by name and removes the entry itself.
- **`unlocks` and related ids** come from the existing extraction: civic/job `relations`, building and technology `unlocks`, tradition tree links, trait `opposite`/`requires`/`excludes`, and inline tokens found in `desc` and `effects` for concepts and resources.
- **Build state stays out of the export.** Whether a requirement passes depends on the open build, so `wiki.js` evaluates requirement trees with `Rules` and caches the result by build signature. The cache key covers authority, origin, ethics, civics, species class and traits, jobs and buildings that the citizen checks read.

Size and timing budget: `DATA.wiki` adds roughly one short object per visible entry; the generated `data.js` stays the single data file. Regeneration time stays within the current 30–110 s window, and the check for `DATA.wiki` is a Python unit test.

### Code structure

The Encyclopedia is its own script and stylesheet, not more of `app.js`:

- **`planner/wiki.js`** — shell and state: `Wiki.mount(root, api)`, `Wiki.show(route)`, `Wiki.hide()`, hash router, history stack, breadcrumbs, sidebar, build card, filters and table state serialization. About 500 lines.
- **`planner/wiki-catalog.js`** — home tiles, category banner, filters, table renderer, paging, sorting and URL query sync. About 500 lines.
- **`planner/wiki-entry.js`** — entry hero, infobox, effects, council, requirements, exclusive-with, variants, related and source footer; kind configs for non-civic layouts. About 700 lines.
- **`planner/wiki-search.js`** — search index, scoring, grouped dropdown and keyboard handling. About 200 lines.
- **`planner/wiki-traditions.js`** — tradition tree category view and mini-tree wrapper over the existing `Traditions` module. About 150 lines.
- **`planner/richtext.js`** — shared inline token renderer: `RichText.inline(text)`, `RichText.plain(text)`, icon lookup, signed number coloring and lower-is-better detection. Mirrors the inline renderer currently inside `app.js` so both the wiki and future views share one routine. About 120 lines.
- **`planner/wiki.css`** and **`planner/wiki-entry.css`** — shell, home, tiles, table, filters, search dropdown; entry page, infobox, section panels. Both start from the token block in `planner/planner.css` and never redefine app-wide selectors.
- **Tests:** `planner/wiki.test.js`, `planner/wiki-search.test.js`, `planner/wiki-entry.test.js`, `planner/richtext.test.js` for pure helpers; `tests/e2e/wiki.spec.js` for the browser flows.

`planner/index.html` (parent-owned) loads the new scripts and styles with `?v=` versions. The parent also bumps `?v=` after each slice that changes a wiki file.

`app.js` changes stay small and are owned by the integration slice:

```js
// render(): when view === 'wiki', show #wiki-view and call Wiki.show(); otherwise Wiki.hide()
```

The wiki exposes `Wiki.mount(root, api)` with `api = { getBuild, setBuild, updateCivic, go, notify, entryIcon, openBuild }`. The planner's existing `go('wiki', { kind, id })` routes to `#/wiki/...`; the encyclopedia's "Open build" calls the same `go()` used by the top bar. Legacy `wikiKind` branches in the shared list and inspector are removed in the integration slice once parity is checked.

## Visual language

The mockup palette extends `planner/planner.css` without redefining its root tokens:

- **Backgrounds:** void `#0a0d11`, space `#10141a`, surface `#171d25`, raised panel `#1a2431` and `#141c26`, with soft radial blue haze at the top-right and bottom-left.
- **Gold:** `--gold #d2b36c`, bright `--gold-bright #ead49a`, used for keylines, active filters, section rules, the medal rim and primary buttons. Gold is an accent; most of the page stays dark slate.
- **Text:** warm ivory `--text #efeadc`, soft `#cfcdc3`, muted `#98a3b1`.
- **States:** good `#7fdc74`, danger `#f0867c`, warn `#e6b676`, unknown muted grey.
- **Fonts:** the planner's body stack (`Segoe UI`) with `Consolas` for IDs and sources; headings use weight and normal letter-spacing, not a new display face. Labels use sentence case: the eyebrow ("Codex", "Category · Empire", "Civic · Standard"), sidebar group names, filter labels, table headers, the "In your build" badge and Type pills ("Standard", "Corporate", "Hive Mind", "Machine Intelligence"). No tracked all-caps labels.
- **Section headings:** the game's heading style. Every section heading ("Effects", "Council position", "Requirements", "Exclusive with", "Related"; also the home group headings "Empire", "World", "Reference") is gold, normal case, with a thin gold rule that fades to the right. Entry section headings carry a small gold diamond before the text.
- **Game styling:** the wiki header strip uses the game's tile texture (`icons/tiles/tile_header_bg.png`), category tiles use the same header texture, icon medallions use dark circular sockets with a gold double rim, and panels use thin 1px borders with a 2px gold left keyline on the active nav item and selected rows. The table header is a dark strip with gold sentence-case labels rather than a plain grid header.
- **Density:** 1920×1080 shows nine Civics rows plus the footer without scrolling. Row hover lifts the background one step; the selected or in-build row gets a gold left edge.
- **No template look:** no drop-shadow cards floating on white, no rounded pill overload, no gradient text, no emoji, no purple. Gold lines, dark slate, game icons and the tile texture carry the look.
- **Accessibility:** focus rings use the ice color, chips are real buttons with `aria-pressed`, sortable headers are buttons with `aria-sort`, icons in text are decorative (`alt=""`) and every icon-only control has an `aria-label`. Reduced motion turns off tile lift and row transitions.

The mockups show the target at 1920×1080. The same layout fits 1280×800 with a narrower rail; the infobox moves under the hero below 1200 px only if it cannot keep its 23rem width.

## Implementation slices

Each slice owns its files, so slices after the shell contract can run in parallel. The parent owns `planner/index.html` and bumps asset versions.

### Slice 0 — Shell, route and shared renderer

- **Owns:** `planner/wiki.js` (core only), `planner/wiki.css` (shell and base), `planner/richtext.js`, `planner/richtext.test.js`; small mount branch in `planner/app.js`; `planner/index.html` tags (parent).
- **Work:** create the mount point and `Wiki.mount/show/hide` contract; add `#/wiki` hash router with back/forward and browser history state; render sidebar, top strip, breadcrumbs and the "Your empire" card; add `RichText` with token parsing, plain text, icon lookup and signed number coloring; keep other planner views unchanged.
- **Acceptance:** the Encyclopedia tab shows the new shell; `#/wiki` and `#/wiki/civic` resolve on load; back/forward moves between wiki routes; leaving clears the wiki hash and `#build=` share links still open; no console errors; unit tests for `RichText` pass; all existing planner tests pass. Placeholder content is allowed until Slice 2.
- **Screenshot:** shell at 1920×1080 and 1280×800; compare sidebar, strip and top bar with `home.png`.

### Slice 1 — Data export

- **Owns:** `planner/generate.py`, `planner/test_generate.py`.
- **Work:** emit `DATA.wiki.categories`, `DATA.wiki.kinds` and per-entry `DATA.wiki.entries` as specified above: `types` lists, tags, source mod and DLC list, summary lines, symmetric exclusive ids, variants, unlocks/related ids and kind facets (axis, points, stratum, area, tier, tree, category, group, cost, time, weight, prerequisites, excludes, requires, opposite, authority, options). Keep existing entry fields unchanged.
- **Acceptance:** regeneration succeeds; `test_generate.py` asserts the category list, an entry for every visible entry in the 15 categories, the current playset counts (Civics 399 visible / 328 selectable, Origins 76, Technologies 1,041, Species traits 155, Resources 35, Concepts 934), and these samples: Technocracy (`types: ['standard']`, source EAC, exclusive count 16, councilor Senior Science Director); Anarchist Ideals and Anarchist Utopia (`types: ['standard', 'corporate']`); Feudal Society and Heirs of the Khan (same two types); Alternating Torpor (`types: ['hive']`); Antiquarian Expertise (`types: ['corporate']`); Apostle Network (`types: ['machine']`); a non-default-country entry (empty list); a DLC-gated entry (e.g. a Machine Age civic lists the DLC name in `source.dlc`). Generation time and `data.js` size are recorded.
- **Screenshot:** none.

### Slice 2 — Home and category tables

- **Owns:** `planner/wiki-catalog.js`, `planner/wiki.css` (home, tiles, banner, filters, table), `planner/wiki.test.js` for table state helpers.
- **Work:** render the home hero, subtitle and 15 category tiles from `DATA.wiki.categories`; render category banners, filter chips, sortable table, row anatomy, requirement chips through `Rules.requirements`, effects summaries through `RichText`, exclusive cells, source cells, 50-row paging and footer; wire fit/selectable/in-build counts using `Rules` and `Possible`; sync filter/sort/query state to the URL; add empty state and "Clear filters". Type-implied requirements are removed from table cells; Exclusive with shows names for one or two conflicts and a count with the names in a hover/focus tooltip for three or more.
- **Acceptance:** compare screens with `home.png` and `civics.png`. Home shows 15 tiles in three groups with live counts and a one-line subtitle in place of the stat block. Civics shows 399 selectable-filtered rows with 328 selectable and 44 fitting the Organic default reference build; "Fits my empire" leaves 44; Type filters include Standard, Corporate, Hive Mind and Machine Intelligence, and shared rows carry both types (Anarchist Ideals and Anarchist Utopia show Standard and Corporate; Alternating Torpor shows Hive Mind; Antiquarian Expertise shows Corporate; Apostle Network shows Machine Intelligence); sorting by Source or Type works; text filter combines with facets; "not Gestalt Consciousness" and "not Corporate" do not appear on Standard rows; Exclusive with shows names for one or two conflicts and "16 civics" with the full name list in the tooltip for Technocracy's peers (hover/focus); deep link `#/wiki/civic?type=corporate&fit=1` restores the same view; row click opens the route; no horizontal overflow at 1280×800; helper tests pass.
- **Screenshots:** home, civics default, civics fit filter on, civics sorted by type; compare with `home.png` and `civics.png`.

### Slice 3 — Entry pages and infobox

- **Owns:** `planner/wiki-entry.js`, `planner/wiki-entry.css`, `planner/wiki-entry.test.js`.
- **Work:** render hero, sticky infobox, effects panel (modifier rows, inline effect lines, triggered effects, modifier tips), council panel, requirements panel, exclusive-with grid, variants section, related chips, source footer; add civic layout first, then the kind configs for origin, ethic, authority, government, tradition, job, building, technology, policy, decision, edict, species trait, resource, concept and tradition tree; wire Add/Remove/Test on planet, copy deep link and View script through the `api`; install glossary hover for terms.
- **Acceptance:** Technocracy entry matches `entry-technocracy.png` at 1920×1080; hero, "At a glance" infobox rows and the single action set in the infobox match; the hero has no duplicate action buttons and the infobox does not repeat the hero icon, kind or title; top view reaches Effects, Council, Requirements; scroll reaches Exclusive with (16 civics), Related jobs and buildings, and the source footer; Remove from build/Add to build updates the infobox and the build card, and requirement chips flip state on a build edit; a non-fitting entry (e.g. a Hive civic under Organic default) shows red requirement chips and the first unmet requirement in the infobox; a DLC-gated entry shows the amber DLC chip; deep link `#/wiki/civic/civic_technocracy/requirements` opens scrolled to Requirements; related chips open entries; 1280×800 keeps the infobox readable; tests pass.
- **Screenshots:** entry top (compare `entry-technocracy.png`), entry scrolled (council, exclusive, related), non-fitting entry, in-build state after Add.

### Slice 4 — Search

- **Owns:** `planner/wiki-search.js`, `planner/wiki-search.css`, `planner/wiki-search.test.js`.
- **Work:** build the search index from entries, glossary terms and aliases; implement scoring, typo tolerance, tie-breaks and "in build" boost; render grouped dropdown with icons, kind labels, summaries and matched-character highlight; keyboard navigation; `/` and `Ctrl+K`; recent entries; category-scoped filtering with `?q=`; no-results state.
- **Acceptance:** unit tests cover exact, prefix, alias, substring, subsequence and typo cases (e.g. `technocrasy` finds Technocracy, `robot` alias finds Machine Intelligence entries, `unity` finds civics with Unity in effects); typing filters the dropdown; Arrow/Enter opens the entry; Esc closes and restores focus; recent list appears on focus; "See all" opens the category query; 1920×1080 and 1280×800 dropdown screenshots reviewed.
- **Screenshot:** search open with a query and grouped results; compare top strip and dropdown with the shell in the mockups.

### Slice 5 — Remaining categories and tradition trees

- **Owns:** `planner/wiki-kinds.js` (kind column and facet configs beyond Civics), `planner/wiki-traditions.js`, `planner/wiki.css` additions for kind cells.
- **Work:** fill column and facet configs for all 15 categories from the table above; category grouping sections (Standard/Hive/Machine/Corporate, strata, areas, trait categories, policy groups); tradition category view toggle between table and existing tree layout; mini-trees on tradition entry pages; concept and resource entry layouts; responsive checks.
- **Acceptance:** every category renders non-empty with the expected counts; Technologies sorts by tier and area and filters by area and DLC; Species traits shows points as signed numbers and Excludes; Traditions opens tree view by default, trees render with adoption/finisher and fit marks, and the table toggle works; Concepts and Resources render definition pages with related links; 1280×800 check; screenshots reviewed against the visual language rules.
- **Screenshots:** Technologies, Species traits, Traditions tree view, Concepts.

### Slice 6 — Integration, legacy cleanup and e2e

- **Owns:** `planner/app.js` (legacy wiki branches only), `tests/e2e/wiki.spec.js`, `planner/planner.css` (remove dead wiki-only rules if safe); `planner/index.html` version bumps (parent).
- **Work:** remove `wikiKind` branches and wiki-only paths from `listKind`, `filterRow`, `stageHead`, `treeOpen`, `inspectorBody`, `inspectorHint`, `renderStage` and `renderInspector`; keep `go('wiki')` routing and the shared array of views; move keyboard shortcuts so `/` focuses the wiki search only when the Encyclopedia view is active; add Playwright flows: open home, open Civics, filter to fits, open an entry, Add/Remove, open search, Enter on a result, back/forward, deep link reload, `#build=` share link coexistence; run the full test suites and record results.
- **Acceptance:** full `node --test planner/*.test.js`, planner Python tests, desktop tests and `npm run test:e2e` pass; the Planner steps, Planet, Compare and Reviews are unchanged against a baseline screenshot; final home, civics and entry screenshots match the mockups.
- **Screenshots:** final home, civics and entry at 1920×1080 and 1280×800.

### Parallel plan

Slice 0 (shell contract + `RichText`) and Slice 1 (data export) start together because they touch different files. After Slice 0 lands, Slice 2 (catalogue), Slice 3 (entry), Slice 4 (search) and Slice 5 (kinds/traditions) can run in parallel on separate files, provided Slice 2 and 3 read `DATA.wiki` from Slice 1 and degrade gracefully when it is absent during local work. Slice 6 runs after all of them.

### Ownership summary

| Files | Owner slice |
| --- | --- |
| `planner/wiki.js`, `planner/richtext.js`, base `planner/wiki.css` | 0 |
| `planner/generate.py`, `planner/test_generate.py` | 1 |
| `planner/wiki-catalog.js`, home and table styles | 2 |
| `planner/wiki-entry.js`, `planner/wiki-entry.css` | 3 |
| `planner/wiki-search.js`, `planner/wiki-search.css` | 4 |
| `planner/wiki-kinds.js`, `planner/wiki-traditions.js`, kind cells | 5 |
| `planner/app.js` legacy removal, `tests/e2e/wiki.spec.js` | 6 |
| `planner/index.html` | parent |

## Acceptance checks for the finished feature

- Home, a category page and an entry page are reachable from the top bar in one click.
- Home tiles show live counts for all 15 categories.
- Civics table shows icon, name, flavor, effects summary, requirement chips, exclusive-with, type and source; sorts and filters work and are in the URL.
- "Fits my empire" matches requirement checks against the open build; counts agree between the banner, filters and rows.
- Entry pages show an "At a glance" infobox, effects, requirements, exclusive-with, variants when present, related entries and the source footer. Actions appear once, in the infobox.
- Every image on the three pages resolves (`naturalWidth > 0`), and the screenshot check fails on a broken icon path.
- Labels use sentence case, and section headings are gold, normal case, with a rule.
- Requirements and counts change after the build is edited in the Planner.
- Every icon, chip and related entry links to the right entry; breadcrumbs, back and forward behave.
- Search handles prefixes, aliases and one- or two-character typos and opens results from the keyboard.
- Tradition trees remain trees and use the variant that fits the empire.
- 1920×1080 matches the mockups; 1280×800 has no clipping or horizontal scroll.
- The planner's other views are untouched, and the automated checks pass.

## Open decisions

These are recorded so the implementation agents do not have to guess:

- **Script split.** The Encyclopedia is its own script family (`wiki.js` plus four view modules and `richtext.js`), not new code in `app.js`. `app.js` keeps only the mount branch and legacy removal.
- **Routes.** Hash routes under `#/wiki`; `#build=` remains the shared-build prefix.
- **Fit definition.** "Fits my empire" means every requirement section passes and the entry is selectable. "Can add" from `Possible.canTake` is used for the Add action, not for the fit filter.
- **Data ownership.** `generate.py` exports facts (type lists, facets, source mod/DLC, summaries, exclusive ids, variants, unlocks, kind facets); `wiki.js` owns presentation and build-state evaluation.
- **Type derivation.** Positive authority gates only, plus `species_archetype = MACHINE` when no authority gate exists; standard+corporate ORs carry both types; negative gates do not assign a type; non-default country types carry no player type.
- **Table requirement de-duplication.** Hide requirement chips the Type column already implies; show only distinctive requirements, with an em dash when none remain.
- **Actions and identity.** The hero holds the identity and status; the infobox holds the one set of actions and does not repeat the hero icon, kind or title.
- **Label case.** Sentence case everywhere; section headings use the game's gold heading style with a rule.
- **Traditions.** The tree view is the default for the Traditions category; the table view is a toggle.
- **The wiki copy is not the source of truth.** Text and icons come from the generated game data; the wiki is the layout reference.
