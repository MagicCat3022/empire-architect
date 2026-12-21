# Encyclopedia redesign

Design for point 7 of the UI overhaul: replace the current Encyclopedia with a codex that reads like the Stellaris wiki and plays like the game.

Static mockups and 1920×1080 screenshots live in [`encyclopedia-mockups/`](encyclopedia-mockups/). The mockups use real entries, icons and reference-build data from the local playset.

- Home: [`home.png`](encyclopedia-mockups/home.png)
- Civics category: [`civics.png`](encyclopedia-mockups/civics.png)
- Entry page: [`entry-technocracy.png`](encyclopedia-mockups/entry-technocracy.png)

The `*-v2-before.png` files beside them are the first version, kept for comparison with the audit in [Visual language](#visual-language).

The mockups are static HTML. Open `home.html`, `civics.html` and `entry-technocracy.html` in a browser from the mockup folder to use the links and hover states.

## Goals

1. **Fast lookup.** A player opens the Encyclopedia to answer one question: what does this pick do, what does it ask for, and can my empire take it? Search and category tables answer in one screen.
2. **Scannable category pages.** Every category has one table whose rows repeat the same anatomy: icon, name, effects summary, requirements, exclusive-with, type, source, and a fit-state column.
3. **Entry pages with an infobox.** Each entry has its own page. The page explains the entry in full and a sticky infobox repeats status against the open build, requirements, council position, source and actions.
4. **Cross-links.** Every icon, entry name, requirement line, related job, building or entry opens its own entry. Breadcrumbs and search stay visible on every page.
5. **Game-accurate text and icons.** Names, flavor text, effect lines and icons come from the generated data and localization. The wiki shows game text; it does not paraphrase mechanics.
6. **Filter by the player's build.** "Fits my empire" filters the category table to entries whose requirements the current build meets. Requirements are checked live against the build in the editor.
7. **Fits the product.** The Encyclopedia uses the game's own palette and tooltip grammar (see Visual language), the existing top bar and the 1920×1080 and 1280×800 desktop viewports.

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

Borrowed: icon-first rows, inline game-icon effect text, compact requirement lines, an exclusive-with column, grouped category sections, sortable headers, an entry infobox, a source column, a grouped category index and related-entry links. Flavor text stays on the entry page.

Changed for the planner:

- **Live fit state replaces version boxes.** The infobox and requirement lines check the player's open build and say which conditions pass. The wiki can only list requirements.
- **Editable build actions.** The infobox can add or remove the entry in the build, or test it on the planet, through the planner's existing services.
- **Fuzzy search replaces the wiki search box.** Search ranks names, aliases, descriptions and effects, and groups results by category.
- **The planner is the whole page.** No edit tabs, talk pages, edit links, footnotes, ads, table of contents boxes or news rails. The top bar from the planner stays.
- **The category index is the home page.** The home page is the grouped category list plus search, not an article.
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

1. **Left rail (16.5rem).** "Home", then category links grouped as Empire, World and Reference. Each link shows its icon, name and entry count. At the bottom, a build card names the build that fit checks use (name, origin, ethics icons, civics icons, an "Open build" link) and the game version and mod count.
2. **Top strip.** Back and forward buttons, breadcrumbs (`Encyclopedia › Civics › Technocracy`), and the global search field with the `/` shortcut hint.
3. **Content.** The home list, a category table, or an entry page. On an entry page the content region splits into the main column and a sticky 23rem infobox on the right.

The shell does not show the Planner stage head, the shared Inspector or the Planner filter row.

### Home

- Left column: the title "Encyclopedia", one sentence on what the Encyclopedia answers, and one sentence with the entry count, game version, mod count and the open build. There is no eyebrow, stat block or second search field; the top strip holds the search.
- Right column: three lists with plain headings, each row an icon, a name, a one-line description and a count:
  - **Empire:** Civics (399), Origins (76), Ethics (33), Authorities (9), Governments (221), Traditions (36).
  - **World:** Jobs (435), Buildings (684), Technologies (1,041), Policies (68), Decisions (232), Edicts (229).
  - **Reference:** Species traits (155), Resources (35), Concepts (934).
- Rows link to the category page. Hover steps the row background and turns the name amber.
- The build note is in the intro sentence; there is no footer note.

Counts above come from the local playset used for the mockups. The live page computes them from the generated category data.

### Category pages

A category page has:

- **Header.** The title and one sentence: the category description and the fit count ("44 of 328 selectable civics fit Organic default"). There is no banner, icon medal, stat strip or progress bar.
- **Filters.** Row one: a category-scoped text field, the state toggles (`Selectable`, `Fits my empire`, `In my build`, each with its count) and a "N shown" counter. Row two: facet groups (`Type`, `Source`, DLC when present). Toggles are square buttons with `aria-pressed`; an active one has an amber outline. Filter state lives in the URL.
- **Table.** Sortable columns with `aria-sort`, 50 rows per page loaded as the user scrolls, a footer with shown/total counts and the active build name, and a sticky header.
- **Empty state.** One line that says no entries match, with a "Clear filters" button.

#### Table columns

Every table uses the same row anatomy: a fit-state cell (`In build`, `Fits`, `? Unverified` or empty), icon and name, then the category columns. Flavor text is not in the row; it shows in the row tooltip and on the entry page.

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

Effects cells show up to two effect lines with inline game icons and signed values, then `+N more` at the end of the last line. Requirements cells show up to two requirement lines, then `+N more` at the end of the last line. Lines sort unmet first, then unverified, then met. A line has a state icon only when it is not met:
- met by the open build: plain text, no mark;
- not met by the open build: red text with the game's cross icon;
- DLC or data the build cannot confirm: muted text with a `?`;
- the game script does not settle it: also muted with a `?`.

Lines collapse groups as the game reads them: "Materialist or Fanatic Materialist", "not Dictatorial, Imperial", "Spiritualist or Fanatic Spiritualist". A hover or focus tooltip holds the full condition text.

Requirements that only restate the Type column are hidden in category tables. For a row without Hive Mind or Machine Intelligence, "not Gestalt Consciousness" is hidden. For a row without Corporate, "not Corporate" is hidden. Positive "Corporate" or "Corporate Sovereign" is hidden when every type of the row is Corporate; "Hive Mind" is hidden when every type is Hive Mind; "Machine Intelligence" is hidden when every type is Machine Intelligence. An "or" line is hidden only when every option is type-implied, so "Direct Democracy or Corporate" stays on a Standard/Corporate row. If nothing distinctive remains, the cell shows a muted dash with the tooltip "Covered by the type column". Entry pages keep the full requirement list.

The Exclusive with cell shows the conflicting names, without icons, when one or two entries conflict. When three or more conflict, the cell shows the count ("16 civics") and the full name list sits in a hover and focus tooltip. A dash means no conflict. The entry page shows the full icon grid.

The Source cell shows the mod name (`Base game` or the mod that defines the entry, with duplicate definitions resolved in favor of the playset order) and the DLC names the entry needs in a second line when present.

The Type column shows the government types a civic, origin or authority allows: Standard, Corporate, Hive Mind or Machine Intelligence; other kinds use the kind-specific facet from the table above. A row can carry two types, and shared types show as two names in one cell, such as "Standard, Corporate" on Anarchist Ideals. Gestalt and megacorp are therefore visible in every Civics row and filterable as Type facets.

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

**Title block.** The game icon at 72px, the name in amber Orbitron, one verdict line (`Fits Organic default` in green; `In your build, civic slot 3 of 3` in amber), and flavor text in the lore colour. No eyebrow, no status chips and no action buttons. Breadcrumbs sit in the top strip. All entry actions live in the infobox.

**Main column sections:**

1. **Effects.** Signed modifier lines first in the game's tooltip format (`Research Alternatives: +1`, green for a gain, red for a cost, with the game's sign convention), then effect lines with inline icons, links and good/bad colors. Full effect lines come from `effects`; triggered effects (`triggeredDescs`) render as labeled groups ("If …"). Modifier tooltips (`modifierTips`) render as expandable effect lines.
2. **Requirements.** One row per requirement section (`playable`, `potential`, `possible`, `allow`, `trigger`, `prerequisites`) with check, cross or unknown marker, the requirement text with icons and links, and the overall line: "Organic default meets these requirements." or "Organic default does not meet these requirements." plus an "Open build" link.
3. **Council position** (civics with a councilor, governors, some origins). Icon, councilor name, available leader classes, and the per-skill-level modifier list. Upkeep lines read as costs and use red; gains use green.
4. **Exclusive with.** Two-column linked rows of conflicting entries with icons; the first eight show and the rest expand in place.
5. **Variants.** Present when the entry has variants. It lists the variant that matches the open build first with the verdict "Fits your empire" and lists the remaining variants collapsed behind "Show N more".
6. **Related.** Groups of linked rows with icons and, where useful, what changes:
   - Jobs this entry changes (conversions show `→`, outputs show `+1 Unity`, added jobs show `+200 jobs`);
   - Buildings this entry changes or unlocks;
   - Technologies, policies, edicts and traditions it unlocks or requires;
   - Concepts and resources it names.
7. **Source.** Small mono footer with the entry id and the script path: `civic_technocracy   Ethics and Civics Classic:common/governments/civics/EaC_civics.txt:3555`. A "View script" button opens the existing script drawer with the full entry script when the drawer is available.

**Infobox.** Sticky on the right, one 1px frame, no header strip. It holds the actions and three facts in sentence form, so it repeats nothing from the page:

- **Actions:** a `Remove from build` or `Add to build` button (amber outline when it is the primary action), a square copy-deep-link button, and a `Test on planet` button. The infobox is the only place the entry actions appear;
- **Type:** `Standard civic`;
- **Exclusive:** `Excludes 16 civics`, linking to the Exclusive with section;
- **Source:** `Added by Ethics and Civics Classic` (and the DLC when present).

The verdict, requirements and council position stay in the main column. The game version is in the rail, and the entry id is in the page footer.

Kind-specific infobox rows replace the civic rows where they apply: technology (Area, Tier, Research cost, Weight, Prerequisites, Unlocks), species trait (Category, Points, Excludes, Requires), building (Category, Cost, Build time, Upkeep, Produces), job (Stratum, Produces, Upkeep), tradition (Tree, Tier, Adoption, Finisher), origin (Type, Starting bonuses), policy (Group, Options), decision/edict (Category, Cost, Duration), tradition tree (Traditions, Adoption, Finisher), concept/resource (Group, Related).

### Variants that fit the empire

Variant data exists for authority variants, governments, job variants and tradition swaps. The Encyclopedia treats variants in four places:

- **Government entries** show their authority variant that matches the open build first, with the other authority variants collapsed.
- **Civic, origin, tradition and job entries** show any variants that belong to them. The fitting variant is marked and listed first. On category tables the base entry carries a variant count and variants are hidden behind a "Show variants" toggle, so the table does not fill with near-duplicates.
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

The `#build=` hash prefix belongs to shared build links in `planner/saves.js`. Wiki routes use `#/wiki`, so the two never collide. A `hashchange` handler checks for `#/wiki` first, lets `#build=` through to the existing share-link opener, and pushes a history entry for each category, entry and filter change. Back and forward buttons call `history.back()` and `history.forward()` through the existing browser history. On `popstate` or `hashchange`, the wiki restores the route and scroll position from `history.state`. Leaving the Encyclopedia clears the wiki hash with `replaceState` so a copied URL starts in the Planner view, and stores the last wiki route so the next Encyclopedia click returns to it. Every table row, related row, requirement reference and search result points at a route; copying the infobox link button copies the entry URL.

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
- Requirement lines link to the referenced civic, ethic, authority, origin or technology. DLC lines open the DLC note tooltip.
- Related job, building and unlock rows open their entry pages.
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

- **Category descriptors** drive both the home list and sidebar. They replace hardcoded counts and include glossary-backed categories (Species traits, Resources, Concepts) using the same selection rules the mockups used: no `glossaryOnly` entries, no variant kinds, trait terms from `GLOSSARY` by icon family, resources by glossary kind, concepts as the remaining glossary terms.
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
- **`planner/wiki-catalog.js`** — home list, category header, filters, table renderer, paging, sorting and URL query sync. About 500 lines.
- **`planner/wiki-entry.js`** — entry hero, infobox, effects, council, requirements, exclusive-with, variants, related and source footer; kind configs for non-civic layouts. About 700 lines.
- **`planner/wiki-search.js`** — search index, scoring, grouped dropdown and keyboard handling. About 200 lines.
- **`planner/wiki-traditions.js`** — tradition tree category view and mini-tree wrapper over the existing `Traditions` module. About 150 lines.
- **`planner/richtext.js`** — shared inline token renderer: `RichText.inline(text)`, `RichText.plain(text)`, icon lookup, signed number coloring and lower-is-better detection. Mirrors the inline renderer currently inside `app.js` so both the wiki and future views share one routine. About 120 lines.
- **`planner/wiki.css`** and **`planner/wiki-entry.css`** — shell, home, list, table, filters, search dropdown; entry page, infobox, sections. Both start from the token block in `planner/planner.css` and never redefine app-wide selectors.
- **Tests:** `planner/wiki.test.js`, `planner/wiki-search.test.js`, `planner/wiki-entry.test.js`, `planner/richtext.test.js` for pure helpers; `tests/e2e/wiki.spec.js` for the browser flows.

`planner/index.html` (parent-owned) loads the new scripts and styles with `?v=` versions. The parent also bumps `?v=` after each slice that changes a wiki file.

`app.js` changes stay small and are owned by the integration slice:

```js
// render(): when view === 'wiki', show #wiki-view and call Wiki.show(); otherwise Wiki.hide()
```

The wiki exposes `Wiki.mount(root, api)` with `api = { getBuild, setBuild, updateCivic, go, notify, entryIcon, openBuild }`. The planner's existing `go('wiki', { kind, id })` routes to `#/wiki/...`; the encyclopedia's "Open build" calls the same `go()` used by the top bar. Legacy `wikiKind` branches in the shared list and inspector are removed in the integration slice once parity is checked.

## Visual language

The first mockups (`*-v2-before.png`) read as generated. This section lists why, sets a direction taken from the game and from the player, and turns it into rules. The mockups follow these rules.

### Who uses it

A Stellaris player with the game open or just closed, planning an empire. The player asks four questions, in this order:

1. What does this pick do?
2. Can my empire take it, and if not, what blocks it?
3. What does it exclude?
4. How does it compare with the picks next to it?

The player knows the game's own screens well and reads its tooltips at a glance. The player does not read the Encyclopedia like an article. NN/g found that people scan pages and pick out words and sentences ([How Users Read on the Web](#references)). Every page therefore answers question 1 and question 2 on the first screen, without scrolling.

### Tells in the first mockups

Each row is a tell that appears in `home-v2-before.png`, `civics-v2-before.png` or `entry-technocracy-v2-before.png`, with the rule that replaces it. Single tells prove nothing; the combination reads as a template ([Signs of AI design](#references), [InterfaceKit](#references)).

| # | Tell | Where | Instead |
| --- | --- | --- | --- |
| 1 | Every block is the same bordered card: tinted fill, 1px border, same radius, same padding | 15 home tiles; the category banner; every entry section; the infobox | Content sits on the page surface. A frame goes around one distinct object per page: the infobox ([Refactoring UI](#references): use fewer borders; [Codex Design](#references): same radius and shadow on everything) |
| 2 | Cards inside cards | Icon socket inside tile; chip inside table cell; council seat inside council panel | One level of containment at most |
| 3 | Symmetrical tile grid | Home: 3 × 5 tiles of identical size, icon, name, subtext, count and chevron | A list with a name column, a description column and a count column. Rows differ by content, not by chrome |
| 4 | Pill chips everywhere | Requirement chips, type pills in four colours, source pills, the "In your build" badge, the status pills in the hero, related chips | Plain text. A button only for a real filter or action. Requirement state shows as the game's check and cross icons |
| 5 | Colour without a role | Four accent hues at once: teal icons, ice focus rings, gold headings, rules, counts, rims and buttons, plus blue, green and amber chip borders. Four type pills each have their own colour | Each colour has one job (see Colour roles). Type is text |
| 6 | Glow and haze | Radial blue haze behind the page, gradient rail header, drop shadows on every icon, double gold rims on icon medallions | Flat grounds, no shadows, raw game icons |
| 7 | Tiny grey subtext under everything | Tile descriptions, `entries` under every count, two-line truncated flavor under each civic name, `+4 more effects` on its own line, notes right of every section heading, small grey sub-labels under related chips | One line per element. Flavor text moves to the entry page. `+N more` ends the line it belongs to. Notes that restate the heading are cut |
| 8 | Decorative diamonds and rules | Gold diamond before every eyebrow, section heading and bullet; a fading gold rule after every heading; dividers between every infobox row | Space and size separate groups. No ornaments |
| 9 | Eyebrows | `Codex`, `Category · Empire`, `Civic · Standard` above titles | The title stands alone. The breadcrumb and the infobox carry the category and type |
| 10 | Meta strings with middle dots | `399 entries · 328 selectable · 3 in your build · 44 fit your empire`; `Stellaris v4.6.2 and 8 mods · 4,796 entries` | One sentence that states the fact the player needs |
| 11 | Decorative data | A progress bar for 44 of 328 fitting civics | The number, in a sentence |
| 12 | Labels on everything | An infobox of eight `label: value` rows; a `Your build` label above `Organic default` | Merge label and value (`Standard civic`, `Excludes 16 civics`). Keep a label only where the reader scans for it ([Refactoring UI](#references): labels are a last resort) |
| 13 | Repeated content | The infobox restates Requires and Council, which sit beside it; the home tiles repeat the rail; the footer note repeats the rail's build card | Say each fact once, where the player looks for it |
| 14 | Gold-filled primary button, glossy secondary | `Remove from build` | Game button style: flat, 1px frame; the primary action gets the amber outline the game uses for the chosen option |
| 15 | Monospace for data | The entry id in a mono infobox row | Monospace only for the script path and entry id in the page footer |
| 16 | Small type | Many labels at 11–12px | 13px floor; 14px in table cells; 15–16px for reading text ([Butterick](#references): 15–25px for web text) |
| 17 | Uniform rhythm | Every section gets the same panel, heading, rule and padding | Size follows importance: Effects and Requirements first, Related last |
| 18 | Page ends with a wall of equal chips | Related: eight chips with sub-labels | A two-line list: name and what changes |

What the first mockups did well and the rewrite keeps: real game icons, real data, sentence case, one row anatomy per table.

### Direction: the tooltip, kept open

The Encyclopedia reads like the game's own tooltip and Databank, made wider and searchable. The player already knows the grammar: an amber name, tan lore, green and red numbers, cyan words that open another tooltip, check and cross icons for requirements. The mockups reuse it exactly. Reasons:

- **It belongs to the game.** The colours come from the game's `textcolors` table in `interface/fonts.gfx`; the title face is the game's `large_title_font` (`gfx/fonts/orbitron`); the surfaces are sampled from the game's panels. The first mockups used a blue-slate and gold palette that no Stellaris screen uses.
- **Colour already means something to this user.** Green is a gain, red is a cost or a failure, amber names the thing you are looking at or chose, cyan opens another tooltip. A player reads the page without learning a legend. Kyle Kukshtel lists a consistent colour scheme as a core rule of 4X interface design: once the player knows what the colours mean, a new panel explains itself ([Game UI principles](#references)). PC Gamer credits the same habit in Stellaris, where a resource number turns from white to green once its station exists ([Why I love Stellaris' slick interface](#references)).
- **The game's lists are rows, not cards.** The civic picker, the trait list and the Databank list are flat bars a few pixels apart with the name on the left and a value on the right. The mockups use that row everywhere. The game's own Databank puts the list on the left and the entry on the right, with keywords in amber and links in cyan; tooltip titles are amber.
- **One memorable thing.** The entry title in amber Orbitron with the game's raw icon. Everything else stays quiet.

Hierarchy comes from size, weight and position first, then from colour. Colour backs up the answer to "can I take it" and never decorates.

### Colour roles

Five colours carry meaning. Surfaces and greys carry none. Contrast ratios are measured on the ground `#0d1311`.

| Role | Value | Game source | Used for | Never used for |
| --- | --- | --- | --- | --- |
| Amber | `#fbaa29` | `H` highlight | The title of an entry page; the chosen state (in-build row outline, `In build`, active filter outline, current rail item, primary button outline); hover on a row name; the focus ring | Headings, icons, rules, counts, decoration |
| Cyan | `#1fe0ca` | `C` concept text | Words that open another entry or tooltip; breadcrumb links; `+N more` | Static emphasis |
| Green | `#29e126` | `G` positive | Gains (`+1`), met requirements, `Fits` | Brand accent, buttons |
| Red | `#fc5646` | `R` negative | Costs (`-1`), unmet requirements | Errors in the app chrome |
| Lore | `#c3b091` | `L` lore | Flavor text on entry pages | Anything mechanical |

Text greys: standard `#eef2ee` (16.6:1), secondary `#c6c6c6` (game `t`), muted `#93a09a` (6.9:1, lightened from the game's `g` grey so small text passes 4.5:1). Unverified state is muted grey with a `?`.

Surfaces, from the game's panels: ground `#0d1311`, rail `#0a0f0d`, row `#141d1a`, row hover `#1b2924`, selected `#21322b`, frame `#2e5745`, hairline `#1a2621`. There is no second accent hue and no gradient. State never relies on colour alone: every green and red also has an icon or a word (the check, the cross, `Fits`, `In build`, `?`), because colour-only state fails some players ([Usertack](#references)).

The top bar keeps the planner's chrome unchanged. The mockups do not restyle it. See "Open decisions" for whether the rest of the app follows.

### Type

- **Body and UI:** the planner's `Segoe UI` stack.
- **Page titles:** Orbitron, 500 weight, 32px (35px on entry pages), tracking +0.02em. It appears only in the page title: `Encyclopedia`, the category name and the entry name. The game sets its own titles in the same face. Orbitron is licensed under the SIL OFL (`assets/fonts/OFL-Orbitron.txt`); the app must bundle it.
- **Scale:** 13px floor (rail counts, notes), 14px column headers and filters, 15px table cells, 16–17px reading text and row names, 19.5px section headings, 32px page title (34px on entry pages). Row names and game keywords are 600 weight; everything else is 400.
- **Section headings:** plain text, sentence case, no rule, no ornament, no colour.
- **Numbers:** tabular figures. Left-align text columns; right-align counts ([Material Design](#references), [data.europa.eu](#references)).
- **Reading text:** prose lines stay under about 70 characters (`max-width: 40rem` for flavor), effect lists under about 100 ([Butterick](#references): 45–90 characters for body text). Line height 1.5 to 1.6.
- **Monospace:** only the entry id and script path in the page footer.
- **Case:** sentence case everywhere. No all-caps labels, no eyebrows, no italics for emphasis.

### Surfaces, borders and density

- **One frame per page.** The infobox is the only framed object on an entry page. Category and home pages have none. Filter buttons and the search field use the game's flat button: a hairline frame at rest, amber outline when on.
- **Rows, not cards.** Lists and tables are full-width bars of `--row`, two pixels apart, no borders, no radius (0). Hover steps the background one level and turns the name amber. The chosen row gets a 1px amber outline.
- **No shadows, no gradients, no blur, no rounded corners.** The game's panels are square with bevelled hex corners; the mockups keep square corners and leave the bevel out.
- **Separation by space.** Headings sit 2rem above their group. A rule appears only between the rail and the page, and above the rail's build card, where two regions meet.
- **Density.** The category table shows nine rows with 15px cells, the rail, the two filter rows and the header, with the footer in view. Rows are as tall as their longest cell; effects wrap to two lines, requirements show two lines, `+N more` ends the last line. Row height is not fixed, because a fixed height forces truncation with `…`, which hides the effect the player came for.
- **Order follows the questions.** Entry page: title and verdict (can I take it), Effects, Requirements, Council position, Exclusive with, Related, footer. Requirements come before Council position so the answer to question 2 stays above the fold at 1920×1080.
- **Requirements list failures first.** In a table cell, unmet requirements come first, then unverified, then met. Met ones are plain text with no mark. The cell shows two lines and `+N more`.
- **Fit column.** A narrow first column shows `In build` (amber), `Fits` (green check) or `? Unverified` (grey). Blocked rows show nothing there; their cause is the red line in Requires. Success is loud and failure stays where it happens.

### Icons

- Game icons only, raw, at the size the layout needs: 16px inline, 24–30px in rows, 72px on the entry page. No sockets, rims, tinted backgrounds or drop shadows.
- Check and cross icons are the game's `trigger_yes` and `trigger_no` text icons.
- Interface icons (search, link, home) are 2px outline strokes in the secondary text colour. There are no emoji and no sparkle icons.
- An icon never sits next to a label that repeats it unless the icon helps recognition: category icons and ethic icons do; decoration does not.

### Motion and states

- **Motion:** background and text colour change in 80ms on hover. Nothing slides, fades or lifts. No page-load animation. `prefers-reduced-motion` removes the colour transition. Tooltips appear without a transition, as in the game.
- **States:** the mockups define rest, hover, chosen (amber outline), pressed filter (amber outline and text), disabled (`#4d5a54`), focus (2px amber outline, 2px offset), unmet (red), unverified (muted `?`) and met (green check, entry pages only).
- **Empty and failure states:** one line that says what is missing and the action that fixes it, such as `No civics match. Clear filters`.

### Page compositions

- **Home.** Left: the title, one sentence on what the Encyclopedia answers, one sentence on the entry count and the build. Right: three lists, `Empire`, `World`, `Reference`, each row an icon, a name, a one-line description and a count. The persistent search field sits in the top strip, so the home page does not repeat it.
- **Category.** Title with a single sentence that includes the fit count. Two filter rows: state toggles with the filter field, then facets. The table follows with the header row `Fit, Civic, Effects, Requires, Excludes, Type, Source`.
- **Entry.** Icon and amber title; the verdict line (`Fits Organic default`, `In your build, civic slot 3 of 3`); flavor in lore colour; Effects as `label: value` lines in the game's tooltip format; Requirements with check icons; Council position; Exclusive with as two columns of rows; Related as short lists. The infobox is sticky on the right with the actions and three facts.

### Banned patterns

Do not use any of these in the Encyclopedia:

1. Bordered rounded cards, or any box inside a box.
2. Pill or capsule chips, except real filters and actions. Filters are square.
3. Glow, haze, blur, gradients, drop shadows.
4. Eyebrows, all-caps labels, middle-dot meta strings, section numbers.
5. Diamonds, ornamental rules, fading rules, dividers between rows.
6. A second accent colour, or amber, cyan, green or red used outside the roles above.
7. Icon medallions, sockets and rims.
8. Tiny grey subtext under names. Anything under 13px.
9. Progress bars, rings or charts for numbers that fit in a sentence.
10. Truncating an effect with `…`. Wrap it or end with `+N more`.
11. Italic or accent-coloured single words in headings.
12. Symmetric tile grids for navigation.

### Changes to earlier decisions

The research found these problems in the first design. Each changes a presentation rule above, not the routes, data or slices.

- **Palette.** The Encyclopedia uses the game's colours instead of the planner's slate and gold (goal 7 changes from "dark and gold theme" to "the game's palette; the top bar stays as it is"). The top bar's gold underline and the Encyclopedia's amber differ slightly. See "Open decisions".
- **Home.** The category index is a list, not a tile grid. The category index duplicated the left rail (same 15 names, icons and counts); the list adds the one-line descriptions the rail lacks.
- **Category row anatomy.** The row drops the one-line flavor and the status badges. Flavor sits on the entry page and in the row tooltip. The first column shows fit state; the name column holds only the icon and name.
- **Requirement and type chips.** Requirements are text lines with state icons. Type and source are plain text. The Type column still lists two types when an entry has two.
- **Entry page.** The hero loses its eyebrow and status pills; the verdict is one line under the title. The infobox loses its header strip and the `Requires`, `Council` and `Game` rows, which repeat the page beside it. The entry id and script path move to the footer. Requirements move above Council position.
- **Filters.** The banner and its progress bar go; counts live in a sentence and on the filter buttons.

### Open decisions for this section

- **App-wide palette.** The mockups keep the planner's top bar. If the Encyclopedia ships in the game's palette, the Planner and Compare views and the top bar read as a different product next to it. Decide whether to move the whole app to the game's palette, or to scope the Encyclopedia's palette to its own workspace.
- **Orbitron bundling.** The app must ship `Orbitron.ttf` (39 KB, SIL OFL) for page titles, in `planner/` and the desktop shell.
- **Type column colour.** Four types are plain text. If testing shows players miss Hive Mind and Machine Intelligence rows, add an icon for each type before adding colour.

### References

AI-generated design tells and fixes:

- Codex Design, "AI UI design tells, and how to avoid them": https://codexdesign.io/guides/ai-ui-design-tells
- InterfaceKit, "What makes a website look AI-generated?": https://blog.interfacekit.io/what-makes-a-website-look-ai-generated
- Signs of AI design, a field guide: https://github.com/febbhav/signs-of-ai-design
- Dashboard Templates, "The tells of an AI-generated dashboard": https://getdashboardtemplates.com/blog/ai-generated-dashboard-tells

Interface design for dense reference data:

- Refactoring UI, "Labels are a last resort": https://refactoringui.com/previews/labels-are-a-last-resort
- Refactoring UI, the book (use fewer borders; emphasize by de-emphasizing): https://refactoringui.com/book/
- NN/g, "Data Tables: Four Major User Tasks": https://www.nngroup.com/articles/data-tables/
- NN/g, "How Users Read on the Web": http://www.nngroup.com/articles/how-users-read-on-the-web
- NN/g, "Clutter-Free: One of the 3 Cs for Better Charts": https://www.nngroup.com/articles/clutter-charts
- Butterick's Practical Typography, "Summary of key rules": https://practicaltypography.com/summary-of-key-rules.html
- Butterick's Practical Typography, "Line length": https://practicaltypography.com/line-length.html
- data.europa.eu, "Table design: scannability": https://data.europa.eu/apps/data-visualisation-guide/table-design-scannability
- Material Design, "Data tables": https://material.io/components/data-tables

Game UI and the Stellaris art direction:

- Stellaris game files, `interface/fonts.gfx` (the `textcolors` table, `large_title_font` = `gfx/fonts/orbitron`), read from the local install.
- Real in-game screenshots (civic picker, origin list, civic and ethic tooltips, Databank list and entry), captured from the running game at 1920×1059. They stay local and are not committed.
- PC Gamer, "Why I love Stellaris' slick interface": https://www.pcgamer.com/why-i-love-stellaris-slick-interface
- Kyle Kukshtel, "Some Game UI Principles": https://kylekukshtel.com/game-ui-principles
- Usertack, "Strategy Game UI Design": https://usertack.com/blog/strategy-game-ui-design
- Stellaris wiki, Civics: https://stellaris.paradoxwikis.com/Civics
- Orbitron, SIL Open Font License: https://github.com/google/fonts/tree/main/ofl/orbitron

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

- **Owns:** `planner/wiki-catalog.js`, `planner/wiki.css` (home list, header, filters, table), `planner/wiki.test.js` for table state helpers.
- **Work:** render the home intro and the 15-row category list from `DATA.wiki.categories`; render the category header sentence, filter rows, sortable table, row anatomy, requirement lines through `Rules.requirements`, effects summaries through `RichText`, exclusive cells, source cells, 50-row paging and footer; wire fit/selectable/in-build counts using `Rules` and `Possible`; sync filter/sort/query state to the URL; add empty state and "Clear filters". Type-implied requirements are removed from table cells; Exclusive with shows names for one or two conflicts and a count with the names in a hover/focus tooltip for three or more.
- **Acceptance:** compare screens with `home.png` and `civics.png`. Home shows 15 rows in three groups with live counts, a one-line description each and no tile chrome. Civics shows 399 selectable-filtered rows with 328 selectable and 44 fitting the Organic default reference build; "Fits my empire" leaves 44; Type filters include Standard, Corporate, Hive Mind and Machine Intelligence, and shared rows carry both types (Anarchist Ideals and Anarchist Utopia show Standard and Corporate; Alternating Torpor shows Hive Mind; Antiquarian Expertise shows Corporate; Apostle Network shows Machine Intelligence); sorting by Source or Type works; text filter combines with facets; "not Gestalt Consciousness" and "not Corporate" do not appear on Standard rows; Exclusive with shows names for one or two conflicts and "16 civics" with the full name list in the tooltip for Technocracy's peers (hover/focus); deep link `#/wiki/civic?type=corporate&fit=1` restores the same view; row click opens the route; no horizontal overflow at 1280×800; helper tests pass.
- **Screenshots:** home, civics default, civics fit filter on, civics sorted by type; compare with `home.png` and `civics.png`.

### Slice 3 — Entry pages and infobox

- **Owns:** `planner/wiki-entry.js`, `planner/wiki-entry.css`, `planner/wiki-entry.test.js`.
- **Work:** render title block and verdict line, sticky infobox, effects (modifier lines, inline effect lines, triggered effects, modifier tips), requirements, council position, exclusive-with list, variants section, related lists, source footer; add civic layout first, then the kind configs for origin, ethic, authority, government, tradition, job, building, technology, policy, decision, edict, species trait, resource, concept and tradition tree; wire Add/Remove/Test on planet, copy deep link and View script through the `api`; install glossary hover for terms.
- **Acceptance:** Technocracy entry matches `entry-technocracy.png` at 1920×1080; title block, verdict line and the infobox (actions and three facts) match; the title block has no action buttons and the infobox repeats nothing from the page; the top view reaches Effects and Requirements; scroll reaches Council position, Exclusive with (16 civics), Related jobs and buildings, and the source footer; Remove from build/Add to build updates the infobox and the build card, and requirement lines flip state on a build edit; a non-fitting entry (e.g. a Hive civic under Organic default) shows red requirement lines and a verdict line that names the first unmet requirement; a DLC-gated entry shows the muted `?` line; deep link `#/wiki/civic/civic_technocracy/requirements` opens scrolled to Requirements; related rows open entries; 1280×800 keeps the infobox readable; no banned pattern from Visual language appears; tests pass.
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
- Home rows show live counts for all 15 categories.
- Civics table shows fit state, icon, name, effects summary, requirement lines, exclusive-with, type and source; sorts and filters work and are in the URL.
- "Fits my empire" matches requirement checks against the open build; counts agree between the header sentence, filters and rows.
- Entry pages show a verdict line, a framed infobox with the actions and three facts, effects, requirements, council position, exclusive-with, variants when present, related entries and the source footer. Actions appear once, in the infobox.
- Every image on the three pages resolves (`naturalWidth > 0`), and the screenshot check fails on a broken icon path.
- Labels use sentence case; section headings are plain text with no rule, ornament or colour; no banned pattern from Visual language appears.
- Requirements and counts change after the build is edited in the Planner.
- Every icon, requirement and related entry links to the right entry; breadcrumbs, back and forward behave.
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
- **Table requirement de-duplication.** Hide requirement lines the Type column already implies; show only distinctive requirements, with an em dash when none remain.
- **Actions and identity.** The title block holds the identity and the verdict line; the infobox holds the one set of actions and three facts, and repeats nothing from the page.
- **Label case.** Sentence case everywhere; section headings are plain text, with no rule.
- **Traditions.** The tree view is the default for the Traditions category; the table view is a toggle.
- **The wiki copy is not the source of truth.** Text and icons come from the generated game data; the wiki is the layout reference.
