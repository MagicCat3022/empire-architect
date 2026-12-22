# Encyclopedia redesign

Design for point 7 of the UI overhaul: replace the current Encyclopedia with a codex that reads like the Stellaris wiki and plays like the game.

Static mockups and 1920×1080 screenshots live in [`encyclopedia-mockups/`](encyclopedia-mockups/). The mockups use real entries and icons from the local playset.

- Civics category: [`civics.png`](encyclopedia-mockups/civics.png)
- Entry page: [`entry-technocracy.png`](encyclopedia-mockups/entry-technocracy.png)
- Search: [`search.png`](encyclopedia-mockups/search.png)

The Encyclopedia has no home page; [Opening page](#opening-page) gives the reason. The `*-v3-before.png` files are the previous revision, which coupled the Encyclopedia to the open build. The `*-v2-before.png` files are the first version. Both are kept for the audits in [Visual language](#visual-language).

The mockups are static HTML. Open `civics.html`, `entry-technocracy.html` and `search.html` in a browser from the mockup folder to use the links and hover states.

## Player questions

The Encyclopedia is for looking things up. It does not read the open build, so it never says whether an empire can take an entry. A player who opens it wants these answers:

| # | Question | Answered by |
| --- | --- | --- |
| Q1 | What is it, and what does it do? | Entry title, flavor text, Effects and Council position; the Effects column; a search result's matching line |
| Q2 | What does it need? | The Requirements list on the entry; the Requires column |
| Q3 | What can't it be combined with? | The Can't be taken with list on the entry |
| Q4 | Where does it come from? | The kind and mod line under the entry title; the Source column and filter; Related rows that grant or unlock it; the script path footer |
| Q5 | What kind of thing is it? | The kind line; the Type column and filter |
| Q6 | How do I find it by name or by what it does? | Search in the top strip; the filter field above each table |
| Q7 | What else is in this group? | The left rail; the category table, its sorting and filters; the result count |
| Q8 | What else does it touch? | Related; links inside effect text |
| Q9 | What does this word mean? | Inline links and glossary hover on game terms |
| Q10 | How do I get back to what I looked at? | Back and forward buttons; breadcrumbs |

Every element on every page answers one of these questions, and the trace beside each page in [Information architecture](#information-architecture) names which. An element that answers none is cut. Build state, DLC checks and conflict counts answer none: the planner covers whether an empire can take an entry, and the entry page lists the conflicts by name.

## Goals

1. **Fast lookup.** A player finds an entry by name or effect in one search, and finds what it does and needs on one screen.
2. **Scannable category pages.** A category page opens on its filters and table. Every row repeats the same anatomy: icon, name, effects summary, requirements, type, source.
3. **Entry pages that answer Q1 to Q5.** Each entry has its own page: what it does, what it needs, what it can't be taken with, where it comes from. No panel repeats another.
4. **Cross-links.** Every icon, entry name, requirement line, related job, building or entry opens its own entry. Breadcrumbs and search stay visible on every page.
5. **Game-accurate text and icons.** Names, flavor text, effect lines and icons come from the generated data and localization. The wiki shows game text; it does not paraphrase mechanics.
6. **Separate from the builder.** The Encyclopedia never reads or shows the open build. It has no fit column, no build filter and no add, remove or test action. Requirements are a plain list of what the entry needs.
7. **No filler.** No page subtitle, intro sentence, blurb, count footer or version line. No DLC lines: the player is assumed to own every DLC.
8. **Fits the product.** The Encyclopedia uses the game's colour meanings and tooltip grammar (see Visual language), the existing top bar and the 1920×1080 and 1280×800 desktop viewports.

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

Borrowed: icon-first rows, inline game-icon effect text, compact requirement lines, grouped category sections, sortable headers, a source column, a grouped category rail and related-entry links. Flavor text stays on the entry page. Not borrowed: the DLC column, the exclusion column and the version box.

Changed for the planner:

- **Requirements are listed, not checked.** The wiki lists requirements; so does the Encyclopedia. It never marks them met or unmet.
- **Exclusions are names.** The entry page lists every conflicting entry by name as a link; tables carry no exclusion column.
- **Fuzzy search replaces the wiki search box.** Search ranks names, aliases, descriptions and effects, and groups results by category.
- **The planner is the whole page.** No edit tabs, talk pages, edit links, footnotes, ads, table of contents boxes or news rails. The top bar from the planner stays.
- **The rail is the category index.** There is no separate index page.
- **Tables are generated.** Group columns, sort keys, requirements and sources come from the playset data. Nothing in the Encyclopedia is hand-copied from the wiki.

## Current Encyclopedia

The current Encyclopedia lives inside `planner/app.js` and shares the stage list and inspector with the Planner steps:

- A category dropdown (`wikiKind`) and one text filter sit above the shared list.
- The stage list shows rows built for the civics and origin pickers. The inspector shows a summary for the selected row.
- There are no entry pages, no deep links, no breadcrumbs and no fuzzy search.
- Tradition trees appear only when the tradition category is selected.
- The view is coupled to `listKind`, `stageHead`, `rowHtml`, `inspectorBody` and `renderInspector`, so a redesign inside those shared functions touches the Planner steps too.

The redesign gives the Encyclopedia its own mount point, data module and view code. The shared list and inspector stay for the Planner steps.

## Information architecture

### Shell

The Encyclopedia view has three regions below the existing top bar:

1. **Left rail (16.5rem).** Category links grouped as Empire, World and Reference. Each link shows its icon, name and entry count. The current category is amber on the selected row with a 3px amber bar on its left edge. The rail holds nothing else: no build card, no version line.
2. **Top strip.** Back and forward buttons, breadcrumbs (`Civics › Technocracy`) and the search field with the `Search all entries` prompt and the `/` shortcut hint. The category filter above each table says `Filter <category>`, such as `Filter civics`.
3. **Content.** A category table or an entry page. An entry page splits into two columns.

The shell does not show the Planner stage head, the shared Inspector or the Planner filter row. The top bar is the planner's own, with each step's state line under its name (`Prosperous Unification`, `3 of 3 slots`, `2 to verify`), so the player keeps sight of the build on every page. The Encyclopedia tab is the current page.

Trace: rail, Q7 (and Q5 for the group names); back and forward, Q10; breadcrumbs, Q10 and Q7; search, Q6.

### Opening page

The Encyclopedia has no home page. `#/wiki` opens the category the player viewed last, or Civics on the first visit. The player lands on a working table with the rail beside it and the search one click away.

Options weighed, with the reason for the choice:

- **A home list of categories.** Rejected. The rail already lists all 15 categories with counts, so the list repeated it. With the intro sentences and the build note removed, what remains is one list on a mostly empty 1920×1080 page ([`home-v3-before.png`](encyclopedia-mockups/home-v3-before.png) shows the layout, with empty space in the left column and below the list).
- **A search-first page.** Rejected. Search is already in the top strip on every page, so a centred field would repeat it and leave the rest of the page empty. Search is the front door in a different way: `/` focuses it from any page, and an empty field shows the recent entries ([`search.png`](encyclopedia-mockups/search.png)).
- **Home merged into the first category.** Close to the choice, but it forces Civics on a player who came for Buildings. Reopening the last category keeps the single working page and serves the player who returns to the same category.
- **Only the rail and search.** Rejected. An empty content area is the dead space the page was meant to lose.

Counts in the rail come from the generated category data.

### Category pages

A category page opens straight on its filters and table. It has no title, subtitle, intro sentence, banner, stat strip or progress bar; the rail's current row and the breadcrumb name the category.

- **Filters.** One row: a category-scoped text field, the `Type` group and the `Source` group (`Base game`, `EAC` and each other mod that defines entries in the category), then the result count at the right (`399 civics`). Each group starts with `All`. Toggles are square buttons with `aria-pressed`; an active one has an amber outline. Filter state lives in the URL. Each category shows only the facet groups listed in the table below. There is no DLC group and no group that depends on the build.
- **Table.** Sortable columns with `aria-sort`, 50 rows per page loaded as the user scrolls, and a sticky header. There is no footer.
- **Empty state.** One line that says no entries match, with a "Clear filters" button.

Trace: text field, Q6; Type group, Q5 and Q7; Source group, Q4; count, Q7; each column, the question named in [Table columns](#table-columns).

#### Table columns

Every table uses the same row anatomy: icon and name, then the category columns. Flavor text is not in the row; it shows in the row tooltip and on the entry page. The columns are Name (Q6, Q7), Effects (Q1), Requires (Q2), Type (Q5) and Source (Q4), plus the kind-specific columns below.

| Category | Columns beyond the name cell | Default group / sections | Facets |
| --- | --- | --- | --- |
| Civics | Effects, Requires, Type, Source | By type (Standard, Corporate, Hive Mind, Machine Intelligence, Not for players); shared entries carry both | Type, Source |
| Origins | Effects, Requires, Type, Source | By type (Standard, Corporate, Hive Mind, Machine Intelligence) | Type, Source |
| Ethics | Effects, Requires, Axis, Opposite, Source | Civic, Gestalt | Axis, Cost (1 or 2) |
| Authorities | Effects, Requires, Type, Source | Standard, Corporate, Hive Mind, Machine Intelligence | Type |
| Governments | Authority, Civics, Effects, Variants, Source | By authority type | Type |
| Traditions | Tree, Tier, Effects, Requires, Source | Tree view by default, with a tier table toggle | Tree, Tier |
| Jobs | Stratum, Produces, Upkeep, Requires, Source | By stratum | Stratum, Source |
| Buildings | Category, Cost, Time, Upkeep, Produces/Effects, Requires, Source | By category | Category, Source |
| Technologies | Area, Tier, Research, Prerequisites, Unlocks, Weight, Source | Physics, Society, Engineering | Area, Tier, Source |
| Policies | Group, Options, Effects, Ethics, Source | By policy group | Group |
| Decisions | Category, Cost, Time, Requires, Effects, Source | By category | Category, Source |
| Edicts | Group, Cost, Duration, Effects, Requires, Source | By group | Group, Source |
| Species traits | Category, Points, Effects, Source | Biological, Machine, and the other generated trait groups | Category, Points (gain/cost), Source |
| Resources | Category, Summary, Used for, Source | Basic, Advanced, Strategic, Unity and the other generated groups | Category |
| Concepts | Summary, Related, Source | Mechanical groups, then alphabetical | Group |

The mockups cover Civics only. Other categories use the same anatomy and the columns above; slice 5 in the plan fills their kind configs. No table has an Excludes or exclusive-with column: a count such as "12 civics" tells a player nothing, and the names do not fit in a cell. A player who wants the exclusions opens the entry. Ethics keep `Opposite`, which is one named ethic.

Effects cells show up to two effect lines with inline game icons and signed values, then `+N more` at the end of the last line. Requires cells show up to two requirement lines in script order, then `+N more` at the end of the last line. Requirement text is plain: no check, cross or `?` marks and no colour, because the table does not know any build. The export drops DLC conditions, so no line reads "the Grand Archive DLC". Conflicts with other civics are not requirements and never appear in Requires.

Lines collapse groups as the game reads them: "Materialist or Fanatic Materialist", "Not Dictatorial, Imperial", "Spiritualist or Fanatic Spiritualist". A hover or focus tooltip holds the full condition text.

`Rules.lines` follows these rules:

- One line per top-level condition. Alternatives of one sort share a heading: "Planet type: Desert World or Arid World".
- The game's own sentence stands where the conditions cannot be listed whole and briefly. A `fail_text` says why a condition fails, so it is never a requirement: the conditions are listed, and where they are unseen or too long the sentence stands for them: as it is when it states the rule, after "Unavailable if:" when it describes the state in the way. An obligation ("Requires", "must", "can only") states the rule; otherwise a sentence whose negation disagrees with the script's condition describes the state in the way. Conditions the game hides from its own tooltip are listed.
- What one condition allows and another rules out is printed once. Origins that share a name are told apart ("Under One Rule (Imperial)"). Amounts read as words ("pop amount: at least 200"). Each case of a conditional requirement names what selects it.
- State a player cannot see or act on (flags, variables, AI checks) is left out. Where an alternative goes with it, the line ends "or in special cases" ("except in special cases" after an exclusion), and no line says "none" or "not" about a condition that is only partly known. A flag nothing in the playset sets opens no alternative.
- Lines name every condition and every option, however long. A list of most megastructures reads "a megastructure".
- A job reached by a swap shows the swap's condition.
- Lines do not repeat the Can't be taken with list.

Requirements that only restate the Type column are hidden in category tables. A row with a nonempty type list and no Hive Mind or Machine Intelligence hides "Not Gestalt Consciousness"; a row with a nonempty type list and no Corporate hides "Not Corporate". Positive "Corporate" or "Corporate Sovereign" is hidden when every type of the row is Corporate; "Hive Mind" is hidden when every type is Hive Mind; "Machine Intelligence" is hidden when every type is Machine Intelligence; a "Machine" species condition is hidden when every type is Machine Intelligence and a "Not Machine" condition when the only type is Hive Mind. A row with no player type hides none of these. An "or" line is hidden only when every option is type-implied, so "Direct Democracy or Corporate" stays on a Standard/Corporate row. If nothing distinctive remains, the cell shows a muted dash with the tooltip "Covered by the Type column". Entry pages keep the full requirement list.

The Source cell shows the mod name only: `Base game` or the mod that defines the entry, with duplicate definitions resolved in favor of the playset order.

The Type column shows the government types a civic, origin, ethic or authority allows: Standard, Corporate, Hive Mind or Machine Intelligence; other kinds use the kind-specific facet from the table above. A row can carry several types, and shared types show as names in one cell, such as "Standard, Corporate" on Anarchist Ideals. A row all four kinds can take says "Any" and matches every Type filter. Gestalt and megacorp are therefore visible in every Civics row and filterable as Type facets.

For civics, origins, ethics and authorities, `types` holds every kind of empire that can take the entry. Each of Standard, Corporate, Hive Mind and Machine Intelligence is evaluated against the entry's own `potential` and `possible` conditions, with the empire's authority and Gestalt state known and other conditions unknown; a type applies unless its conditions are certainly false:
- Standard can have any standard authority; Corporate, Hive Mind and Machine Intelligence have their own authority. A condition that excludes one standard authority stays satisfiable for Standard because another standard authority remains.
- Hive Mind and Machine Intelligence have Gestalt Consciousness. Its cost comes from the exported ethic cost and the remaining points from `limits.ethics`; a non-Gestalt ethic whose cost fits in those remaining points can be present or absent (unknown), and one whose cost exceeds them is certainly absent. Standard and Corporate do not have Gestalt Consciousness; their non-Gestalt ethics are unknown unless their cost exceeds `limits.ethics`.
- Machine Intelligence is a machine species; Hive Mind is not. Standard and Corporate may be a machine species or another species class.
- A referenced civic or origin condition uses the referenced entry's resolved types. Other conditions, such as origin, species class, nomadic state and DLC, stay unknown.
- Non-default positive `country_type` gates (primitive, fallen_empire, awakened_fallen_empire, enclave, caravaneer_*) make an entry unselectable and give it no player type; its Type cell reads "Not for players" and the Type filter has a matching option.
- `ethic_gestalt_consciousness` is Hive Mind and Machine Intelligence. A non-Gestalt ethic is Standard and Corporate, and also Hive Mind and Machine Intelligence when its cost fits beside Gestalt Consciousness and its own script allows it.
- An authority keeps its own kind and has no type when its own conditions rule out that kind.

Other kinds keep the positive authority-gate rule: `auth_corporate` assigns Corporate, `auth_hive_mind` assigns Hive Mind, `auth_machine_intelligence` assigns Machine Intelligence, and the other authorities assign Standard; a positive `species_archetype = MACHINE` assigns Machine Intelligence when Gestalt Consciousness is not ruled out; no positive gate defaults to Standard. Negative gates never assign a type.

Checked against the scripts: Alternating Torpor is Hive Mind, because its `potential` requires `authority = { value = auth_hive_mind }` (`vanilla:common/governments/civics/02_gestalt_civics.txt:1446`, potential block at lines 1454-1458). Anarchist Ideals and Anarchist Utopia are not Corporate-only; they allow Direct Democratic and Corporate authorities, so they carry both Standard and Corporate. Antiquarian Expertise requires `auth_corporate` and is Corporate. Apostle Network requires `auth_machine_intelligence` and is Machine Intelligence. Marine Machines and the individual-machine civics require `species_archetype = MACHINE`, forbid `ethic_gestalt_consciousness` and exclude corporate authority, so they are Standard and their machine species requirement stays as a requirement line. Technocracy has no authority restriction (`EaC_civics.txt:3555-3560`), so it is Standard and Corporate. The full EAC files are in the workshop copy `.../281990/1100284147/common/governments/civics/`; `EaC_origins.txt` sits beside `EaC_civics.txt`.

Sorting: Name (A–Z, default), Type, Source, and kind-specific numeric columns such as Points, Tier, Cost, Time and Weight. Effects and Requires are not sortable. A column heading toggles ascending and descending and exposes `aria-sort`.

Filtering runs in this order: facets, then text. The result count in the filter row reflects the active facets and text. Entries the game gates to events, fallen empires or non-default country types stay in the table with the Type "Not for players"; entries marked glossary-only are not in any table.

### Entry pages

An entry page has a title block and two columns. There is no infobox: its actions are build actions, its type and source fit on one line under the title, and its exclusion count is replaced by the list of names.

**Title block.** The game icon at 72px, the name in amber Orbitron, one line of kind and source in the secondary text colour (`Standard civic from Ethics and Civics Classic`), and flavor text in the lore colour. No eyebrow, no verdict line, no status chips and no buttons. Breadcrumbs sit in the top strip. Trace: icon and name, Q1; kind and source line, Q4 and Q5; flavor text, Q1 (a player recognises an entry by its text).

**Left column:**

1. **Effects.** Kind facts and signed modifier lines first in the game's tooltip format (`Research Alternatives: +1`, green for a gain, red for a cost, with the game's sign convention; a technology lists `Area`, `Tier` and `Research cost` here), then effect lines with inline icons, links and good/bad colors. Full effect lines come from `effects`; triggered effects (`triggeredDescs`) render as labeled groups ("If …"). Modifier tooltips (`modifierTips`) render as expandable effect lines. Q1, Q8, Q9.
2. **Requirements.** A plain list, one line per condition, with the ethic, authority or origin icon where one exists and no check, cross or colour: `Materialist or Fanatic Materialist`, `Not Gestalt Consciousness`. Lines come from `Rules.lines` in script order and are not hidden by the Type column. Conflicts with other entries are not listed here; they have their own section. DLC conditions are absent from the data. Q2.
3. **Council position** (civics with a councilor, governors, some origins). Icon, councilor name, available leader classes, and the per-skill-level modifier list. Upkeep lines read as costs and use red; gains use green. Q1.

**Right column:**

1. **Can't be taken with.** Every conflicting entry, by name with its icon, as a link, in two columns. Nothing collapses behind "+N more". Entries without conflicts omit the section. Q3.
2. **Variants.** Present when the entry has variants. It lists each variant with what differs. Q1, Q5.
3. **Related.** Groups of linked rows with icons and, where useful, what changes:
   - Jobs this entry changes (conversions show `→`, outputs show `+1 Unity`, added jobs show `+200 jobs`);
   - Buildings this entry changes or unlocks;
   - Technologies, policies, edicts and traditions it unlocks or requires;
   - Concepts and resources it names.

   Q8 and, for rows that unlock the entry, Q4.
4. **Source.** Small mono footer with the entry id and the script path: `civic_technocracy` and `Ethics and Civics Classic:common/governments/civics/EaC_civics.txt:3555`. A "View script" link opens the existing script drawer with the full entry script when the drawer is available. Q4.

The left column answers what the entry is, does and needs; the right column answers what it conflicts with and what it touches. At 1920×1080 the whole Technocracy page fits without scrolling.

Kind-specific facts replace the civic facts where they apply, in the kind line or at the top of Effects: technology (Area, Tier, Research cost, Weight, Prerequisites, Unlocks), species trait (Category, Points, Requires), building (Category, Cost, Build time, Upkeep, Produces), job (Stratum, Produces, Upkeep), tradition (Tree, Tier, Adoption, Finisher), origin (Type, Starting bonuses), policy (Group, Options), decision/edict (Category, Cost, Duration), tradition tree (Traditions, Adoption, Finisher), concept/resource (Group, Related). A species trait's conflicting traits fill its Can't be taken with section.

### Variants

Variant data exists for authority variants, governments, job variants and tradition swaps. The Encyclopedia lists them without ranking any variant against a build:

- **Government entries** list their authority variants in the order Standard, Corporate, Hive Mind, Machine Intelligence.
- **Civic, origin, tradition and job entries** list any variants that belong to them. On category tables the base entry carries a variant count and variants are hidden behind a "Show variants" toggle, so the table does not fill with near-duplicates.
- **Tradition trees** show the standard tree and a type switch (Standard, Hive Mind, Machine Intelligence) when variants exist.
- **Traditions category page** keeps the tree view as the default for the tradition kind. The view toggle switches between the tree layout and the tier table. The entry page for a tradition shows a mini-tree with the node highlighted, using the existing `Traditions` module.

## Navigation

### Routes and deep links

The Encyclopedia uses hash routes so the static server and the desktop shell need no rewrite rules:

- `#/wiki` opens the category the player viewed last, or Civics on the first visit.
- `#/wiki/civic` opens the Civics category.
- `#/wiki/civic/civic_technocracy` opens the Technocracy entry.
- `#/wiki/civic?type=corporate&source=eac&sort=name&dir=asc&q=unity` opens a filtered, sorted table.
- `#/wiki/civic/civic_technocracy/requirements` scrolls to the Requirements section after opening the entry.

The `#build=` hash prefix belongs to shared build links in `planner/saves.js`. Wiki routes use `#/wiki`, so the two never collide. A `hashchange` handler checks for `#/wiki` first, lets `#build=` through to the existing share-link opener, and pushes a history entry for each category, entry and filter change. Back and forward buttons call `history.back()` and `history.forward()` through the existing browser history. On `popstate` or `hashchange`, the wiki restores the route and scroll position from `history.state`. Leaving the Encyclopedia clears the wiki hash with `replaceState` so a copied URL starts in the Planner view, and stores the last wiki route so the next Encyclopedia click returns to it. Every table row, related row, requirement reference and search result points at a route; the address bar holds the entry URL, and there is no copy-link button.

### Search

The top strip search opens a dropdown over the page with icons, names, kind labels and one-line summaries. Matching is fuzzy and deterministic:

1. Normalize: lowercase, strip diacritics and punctuation, collapse spaces.
2. Rank order: exact name, name prefix, word prefix, name substring, alias exact/prefix/substring (aliases come from `GLOSSARY.aliases`), subsequence match on the name, then name+description+effect text match.
3. Typos: token-level Damerau-Levenshtein distance of 1 for words of four to six characters and 2 for longer words, applied when no substring match exists.
4. Group results by category, up to three rows per group, with a `See all N` link in the group heading when the category has more; it opens the category page with `?q=`. Groups are ordered by their best hit (an exact name match puts its group first), then in rail order. A group with three or fewer hits has no link.
5. Each row shows the category icon, the entry name and the one line of text that matched (an effect line, a description sentence or a modifier), with the matched characters in bold. Search never reads the open build, so no entry ranks higher because a build uses it.

The field grows to 56rem while it has focus and the results panel sits under it, flat, with a 1px frame ([`search.png`](encyclopedia-mockups/search.png), query `housing`: the concept first, then civics, buildings and technologies). Trace: field, Q6; group headings, Q7; matching line, Q1 and Q6; `See all`, Q7.

Keyboard: `/` or `Ctrl+K` focuses search from any Encyclopedia page, Arrow Up/Down moves through results, Enter opens the focused route, Esc closes the dropdown and restores focus. An empty field shows the recent entries (Q10). A no-match state names the query. The category filter field uses the same matcher on the visible category and stores its query in the URL. The top field prompts `Search all entries`; the category field prompts `Filter civics` with the open category's noun.

### Cross-links and hover

- Inline tokens in effect text (`⟦token|label⟧` and `⟦?guess⟧`) render the entity icon where one exists, link to its route, and fall back to plain text. The existing `KeywordGuide` installs hover definitions for glossary terms inside the wiki root.
- Requirement lines link to the referenced ethic, authority, origin or technology.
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

The Encyclopedia does not use `Possible`, `Economy` or any build object. Requirement lines come from `Rules.lines(id)`, which words an entry's conditions as the Planner words them and judges them against an empty build, so no code path in the wiki can read the open build.

A requirement line's token resolves its icon and route through `DATA.entries` or `GLOSSARY`; non-entry atoms (country type, species class) resolve through a small label map in the wiki or `DATA.labels`.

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
      columns: ['effects', 'requires', 'type', 'source'],
      facets: ['type', 'source']
    }
    // presentation metadata per kind; wiki.js owns rendering
  },
  entries: {
    [entryId]: {
      types,                // ordered list: ['standard'], ['corporate'], ['hive'], ['machine'], or mixed e.g. ['standard', 'corporate']
      tags,                 // normalized facet values: the types above plus 'base', 'eac', ... for filters
      source: { mod },
      summary,              // up to 3 { text, tone? } effect lines chosen from effects/modifierTips/triggeredDescs/desc
      exclusive,            // entry ids that cannot be selected with this entry
      variants,             // entry ids that belong to this entry
      unlocks,              // { jobs: [...], buildings: [...], technologies: [...], policies: [...], edicts: [...], traditions: [...] }
      // kind-specific facets:
      axis, points, stratum, area, tier, tree, tierLabel, category, group, cost, time, weight, prerequisites, excludes, opposite, authority, options
    }
  }
}
```

Rules for the export:

- **Category descriptors** drive the rail. They replace hardcoded counts and include glossary-backed categories (Species traits, Resources, Concepts) using the same selection rules the mockups used: no variant kinds; jobs include glossary-only swap targets and shared job stubs referenced by real jobs (503 job entries in the installed playset); Species traits are the `GLOSSARY` terms backed by a scripted species trait definition, with their category from the script (108 entries); resources are the glossary terms of kind resource (35 entries); Concepts are the remaining glossary terms (981 entries).
- **`types`** comes from the derivation in "Category pages". For civics, origins, ethics and authorities, each of `standard`, `corporate`, `hive` and `machine` applies unless the entry's `potential` and `possible` conditions are certainly false for that kind of empire, with authority and Gestalt state known and other conditions unknown; referenced civics and origins use their resolved types. Authorities keep their own kind, non-Gestalt ethics are `standard` and `corporate`, plus `hive` and `machine` when their cost fits beside Gestalt Consciousness, Gestalt Consciousness is `hive` and `machine`, and non-default country types yield an empty list (shown as "Not for players"). Other kinds keep positive authority gates and the `species_archetype = MACHINE` rule. Every entry uses the same order: `standard`, `corporate`, `hive`, `machine`. `tags` carries every facet value a filter or cell can use: each type (`none` for the empty list) and the source mod (`base`, `eac`, and so on).
- **`source.mod`** is the defining mod name from the existing `source` field (`Base game` for vanilla). The Source cell and the Source filter use it. There is no DLC field, DLC facet or DLC line anywhere in the export: the planner assumes every DLC is owned.
- **Entries no player can meet** (AI only, only without a DLC, gated on a flag nothing sets or an undefined tenet) are not listed among buildings, decisions, technologies, edicts and governments.
- **Requirement lines** are not exported. `rules.js` builds them from the entry's `potential`, `possible`, `playable`, `allow`, `trigger` and `prerequisites` blocks, in script order, when a page shows them.
- **`summary`** is the first up to three effect lines the entry page would show, chosen once in Python: `effects` first, then `triggeredDescs`, then `modifierTips`, then the first sentence of `desc`. Each line keeps the `⟦token⟧` markup so `richtext.js` renders the same icons and numbers as the entry page.
- **`exclusive`** is symmetric: for every civic, origin and ethic, collect negative `has_civic` / `civics` / `origin` / `ethics` gates in its requirement trees (following scripted triggers) and emit the conflicting pick ids. Lists hold only picks a player can hold and omit pairs whose types cannot meet. A one-point ethic can meet Hive Mind and Machine Intelligence civics; a fanatic or absolute ethic cannot. The wiki sorts by name and removes the entry itself. The entry page lists all of them by name; no table reads this field.
- **`unlocks` and related ids** come from the existing extraction: civic/job `relations`, building and technology `unlocks`, tradition tree links, trait `opposite`/`requires`/`excludes`, and inline tokens found in `desc` and `effects` for concepts and resources.
- **No build state.** Nothing in the export or the views depends on the open build. There is no evaluation step, no fit rule and no cache keyed by build.

Size and timing budget: `DATA.wiki` adds roughly one short object per visible entry; the generated `data.js` stays the single data file. Regeneration time stays within the current 30–110 s window, and the check for `DATA.wiki` is a Python unit test.

### Code structure

The Encyclopedia is its own script and stylesheet, not more of `app.js`:

- **`planner/wiki.js`** — shell and state: `Wiki.mount(root, api)`, `Wiki.show(route)`, `Wiki.hide()`, hash router, history stack, last-route memory, breadcrumbs, rail and filter state serialization. About 450 lines.
- **`planner/wiki-catalog.js`** — filter row, table renderer, paging, sorting and URL query sync. About 450 lines.
- **`planner/wiki-entry.js`** — entry title block, effects, requirements, council, can't-be-taken-with, variants, related and source footer; kind configs for non-civic layouts. About 600 lines.
- **`planner/wiki-search.js`** — search index, scoring, grouped dropdown and keyboard handling. About 200 lines.
- **`planner/wiki-traditions.js`** — tradition tree category view and mini-tree wrapper over the existing `Traditions` module. About 150 lines.
- **`planner/richtext.js`** — shared inline token renderer: `RichText.inline(text)`, `RichText.plain(text)`, icon lookup, signed number coloring and lower-is-better detection. Mirrors the inline renderer currently inside `app.js` so both the wiki and future views share one routine. About 120 lines.
- **`planner/wiki.css`** and **`planner/wiki-entry.css`** — shell, home, list, table, filters, search dropdown; entry page, infobox, sections. Both start from the token block in `planner/planner.css` and never redefine app-wide selectors.
- **Tests:** `planner/wiki.test.js`, `planner/wiki-search.test.js`, `planner/wiki-entry.test.js`, `planner/richtext.test.js` for pure helpers; `tests/e2e/wiki.spec.js` for the browser flows.

`planner/index.html` (parent-owned) uses `{{asset:NAME}}` placeholders; `tools/build_assets.mjs` bundles each wiki script and stylesheet into hashed files with source maps and writes `planner/dist/index.html`.

`app.js` changes stay small and are owned by the integration slice:

```js
// render(): when view === 'wiki', show #wiki-view and call Wiki.show(); otherwise Wiki.hide()
```

The wiki exposes `Wiki.mount(root, api)` with `api = { go, entryIcon, openScript }`. It takes no build accessor and has no write path into the planner. The planner's existing `go('wiki', { kind, id })` routes to `#/wiki/...`, so a Planner row can open its entry; the entry has no link back into the build. Legacy `wikiKind` branches in the shared list and inspector are removed in the integration slice once parity is checked.

## Visual language

The first mockups (`*-v2-before.png`) read as generated, and the second (`*-v3-before.png`) coupled the Encyclopedia to the builder and padded its pages with text. This section lists why, sets a direction taken from the game and from the player, and turns it into rules. The mockups follow these rules.

### Who uses it

A Stellaris player with the game open or just closed, looking something up. The player's questions are Q1 to Q10 in [Player questions](#player-questions). The player knows the game's own screens well and reads its tooltips at a glance, and does not read the Encyclopedia like an article. NN/g found that people scan pages and pick out words and sentences ([How Users Read on the Web](#references)). Every page therefore answers Q1 and Q2 on the first screen, without scrolling, and every element on it traces to a question.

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

### Tells in the second mockups

These tells appear in `home-v3-before.png`, `civics-v3-before.png` and `entry-technocracy-v3-before.png`. They follow the user's verdict on that revision: "This might be worse".

| # | Tell | Where | Instead |
| --- | --- | --- | --- |
| 19 | Build coupling | A Fit column; `In build`, `Fits` and `? Unverified` markers; `Selectable`, `Fits my empire` and `In my build` filters; a `Fit checks use` block in the rail; a verdict line; `Remove from build`, `Test on planet` and copy-link buttons; red crosses and ticks on requirements | The Encyclopedia never reads the build. Requirements are a plain list. A pass or fail mark belongs to a tool that has an input, and a reference page has none |
| 20 | Filler text | A subtitle under each title; the home blurb; `Showing 9 of 328 selectable civics`; `Rows load 50 at a time as you scroll`; `4,796 entries from Stellaris v4.6.2 and 8 mods`; a one-line description on every category row | Nothing. A page opens on its filters and table. A sentence stays only when a player question needs it |
| 21 | DLC noise | `the Grand Archive DLC` and `the Nomads DLC` lines with a `?`; a DLC source line under the mod name; a DLC filter | Assume every DLC is owned. No DLC condition, mark or facet |
| 22 | A number standing for names | An Excludes column reading `12 civics` | The entry page lists every name as a link |
| 23 | Dead space | A home page with one list on the right and an empty left column and bottom; an unused block under the rail | Pages open on content. No page exists only to point at other pages the rail already lists |
| 24 | Meaningless state in a reference | Muted `?` rows and green `Fits` in a table that cannot know the answer | Say the rule; leave the verdict to the planner |
| 25 | A panel that repeats the line above it | An infobox restating type, source and exclusion count beside the page that holds them | One line under the title for kind and source; the list of names in the section |
| 26 | Colours that mark only build state | Amber for the chosen row, green for met requirements, red for unmet ones | A colour exists only for a role the page still has (see Colour roles) |

### Direction: the tooltip, kept open

The Encyclopedia reads like the game's own tooltip and Databank, made wider and searchable. The player already knows the grammar: an amber name, tan lore, green and red numbers, cyan words that open another tooltip, check and cross icons for requirements. The mockups reuse it exactly. Reasons:

- **It belongs to the game.** Each text colour keeps the meaning it has in the game's `textcolors` table in `interface/fonts.gfx`; the title face is the game's `large_title_font` (`gfx/fonts/orbitron`). The surfaces are blue-black, so the game's green and teal icons stand out from them.
- **Colour already means something to this user.** Green is a gain, red is a cost, amber names the thing you are looking at, cyan opens another tooltip. A player reads the page without learning a legend. Kyle Kukshtel lists a consistent colour scheme as a core rule of 4X interface design: once the player knows what the colours mean, a new panel explains itself ([Game UI principles](#references)). PC Gamer credits the same habit in Stellaris, where a resource number turns from white to green once its station exists ([Why I love Stellaris' slick interface](#references)).
- **The game's lists are rows, not cards.** The civic picker, the trait list and the Databank list are flat bars a few pixels apart with the name on the left and a value on the right. The mockups use that row everywhere. The game's own Databank puts the list on the left and the entry on the right, with keywords in amber and links in cyan; tooltip titles are amber.
- **One memorable thing.** The entry title in amber Orbitron with the game's raw icon. Everything else stays quiet.

Hierarchy comes from size, weight and position first, then from colour. Colour marks the sign of a number and a link, and never decorates.

### Colour roles

Five colours carry meaning across the whole app. Surfaces and greys carry none. Contrast ratios are measured on the ground `#10131a`. The table gives the roles on Encyclopedia pages; [Planner states](#planner-states) adds the roles only the builder has. A colour with no role on a page does not appear on it.

| Role | Value | Game source | Used for | Never used for |
| --- | --- | --- | --- | --- |
| Amber | `#ffcb76` | `H` highlight | The title of an entry page; the current rail item; the active filter outline and text; hover on a row name, a result name or a name in a list; the focus ring | Headings, icons, rules, counts, decoration |
| Link blue (`--cyan`) | `#95caff` | `C` concept text | Words that open another entry or tooltip; breadcrumb links; `+N more` and `See all`; `View script` | Static emphasis |
| Green | `#87df9c` | `G` positive | Gains in effect and council lines (`+1`) | Brand accent, buttons, requirements |
| Red | `#ff9389` | `R` negative | Costs in effect and council lines (`-1`) | Requirements, errors in the app chrome |
| Lore | `#d5bfa1` | `L` lore | Flavor text on entry pages | Anything mechanical |

The Encyclopedia has no build state, so it has no chosen row, met or unmet requirement or unverified mark.

#### Planner states

The Planner, Compare, Planet and Review views read the open build. Their states take these roles:

| State | Colour and mark | Why |
| --- | --- | --- |
| Chosen for the build (civic, origin, ethic, authority, tradition, filled point) | Amber name and amber outline on the selected row | Amber names the thing; the chosen option has an amber outline in the game |
| Current step, pressed filter or preset, switch that is on | Amber text or knob on the selected row | The same as the current rail item and the active filter |
| Primary action (`Next`, `Install`) | Amber text and outline on a flat button | The game marks the chosen option with an amber outline |
| Inspected entry title (panel and tooltip) | Amber | It is the title of an entry |
| Inspected row | Row hover surface with a frame-coloured bar | It is not chosen, so it takes no amber; red numbers stay above 4.5:1 |
| Conflict or limit the build breaks | Red mark, count or pip | Red means bad for the empire: a cost or a broken rule |
| Rule the build passes, gain | Green | Green means good for the empire |
| Unavailable or conflicting option | Muted grey name, dimmed icon, the reason in muted grey | It is not a broken rule until the player takes it |
| Unverified requirement, caution | Muted `?` mark or muted grey rule, standard text | No colour claims an answer the app does not have |
| Delete | Red label | Red means a loss |

Text greys: standard `#f0f3f7` (16.7:1), secondary `#cbd2de` (12.2:1), muted `#a6b2c4` (8.7:1). Muted grey carries column headers, the Source column, the dash for an empty Requires cell, the `Related` notes and the rail's group headings.

Surfaces: ground `#10131a`, rail `#0b0e14`, row `#191e28`, row hover `#242d3b`, selected `#2c3749`, frame `#48576b`, hairline `#2b3443`. There is no second accent hue and no gradient. A signed number always carries its sign (`+1`, `-1`), so colour never carries a meaning alone, because colour-only state fails some players ([Usertack](#references)).

The top bar, menus, dialogs, tooltips, the desktop app pages and the update banner use the same surfaces and text colours. The mockups do not restyle the top bar and leave its state lines out. Shared values are the custom properties in `planner/planner.css`: `--ground`, `--rail-bg`, `--row`, `--row-hover`, `--row-selected`, `--frame`, `--hairline`, `--text`, `--text-2`, `--text-3`, `--disabled`, `--lore`, `--amber`, `--cyan`, `--good`, `--bad`, `--font-body`, `--font-title` and `--font-mono`.

### Type

- **Body and UI:** the planner's `Segoe UI` stack.
- **Page titles:** Orbitron, 500 weight, tracking +0.02em, only for the title of a page: the Planner stage headings and the Encyclopedia entry name (34px). Category pages have no title. The game sets its own titles in the same face. Orbitron is licensed under the SIL OFL; the app bundles `planner/Orbitron.ttf` and `planner/OFL-Orbitron.txt`.
- **Scale:** 13px floor (rail counts, notes), 14px column headers and filters, 15px table cells, 16–17px reading text and row names, 19.5px section headings, 34px entry title. Row names and game keywords are 600 weight; everything else is 400.
- **Section headings:** plain text, sentence case, no rule, no ornament, no colour.
- **Numbers:** tabular figures. Left-align text columns; right-align counts ([Material Design](#references), [data.europa.eu](#references)).
- **Reading text:** prose lines stay under about 70 characters (`max-width: 40rem` for flavor), effect lists under about 100 ([Butterick](#references): 45–90 characters for body text). Line height 1.5 to 1.6.
- **Monospace:** only the entry id and script path in the page footer.
- **Case:** sentence case everywhere. No all-caps labels, no eyebrows, no italics for emphasis.

### Surfaces, borders and density

- **One frame per page.** The search results panel is the only framed object, and it exists only while search is open. Category and entry pages have none. Filter buttons and the search field use the game's flat button: a hairline frame at rest, amber outline when on.
- **Rows, not cards.** Lists and tables are full-width bars of `--row`, two pixels apart, no borders, no radius (0). Hover steps the background one level and turns the name amber.
- **No shadows, no gradients, no blur, no rounded corners.** The game's panels are square with bevelled hex corners; the mockups keep square corners and leave the bevel out.
- **Separation by space.** Headings sit 2rem above their group. A rule appears only between the rail and the page, where two regions meet.
- **Density.** The category table shows thirteen rows with 15px cells, the rail, one filter row and the header, and nothing below the last row. Rows are as tall as their longest cell; effects wrap to two lines, requirements show two lines, `+N more` ends the last line. Row height is not fixed, because a fixed height forces truncation with `…`, which hides the effect the player came for.
- **No dead space.** Every page fills its width and height with content that traces to a player question. The entry page uses two columns for that reason; a category page is a full-width table.
- **Order follows the questions.** Entry page, left column: title and kind line (what is it, where from), Effects, Requirements, Council position. Right column: Can't be taken with, Related, source footer. Effects and Requirements come first so Q1 and Q2 stay above the fold at 1920×1080.
- **Requirements read in script order.** In a table cell, the first two lines show and `+N more` ends the last. All lines are plain text.

### Icons

- Game icons only, raw, at the size the layout needs: 16px inline, 24–30px in rows, 72px on the entry page. No sockets, rims, tinted backgrounds or drop shadows.
- There are no check or cross icons: the Encyclopedia marks no requirement as met or unmet.
- Interface icons (search, link, home) are 2px outline strokes in the secondary text colour. There are no emoji and no sparkle icons.
- An icon never sits next to a label that repeats it unless the icon helps recognition: category icons and ethic icons do; decoration does not.

### Motion and states

- **Motion:** background and text colour change in 80ms on hover. Nothing slides, fades or lifts. No page-load animation. `prefers-reduced-motion` removes the colour transition. Tooltips appear without a transition, as in the game.
- **States:** the mockups define rest, hover, current rail item (amber text on the selected row), pressed filter (amber outline and text), keyboard-focused search result (hover background, amber name), disabled (`#4d5a54`) and focus (2px amber outline, 2px offset).
- **Empty and failure states:** one line that says what is missing and the action that fixes it, such as `No civics match. Clear filters`.

### Page compositions

- **Category.** The filter row (field, Type, Source, result count) and the table with the header row `Civic, Effects, Requires, Type, Source`. No title, sentence or footer.
- **Entry.** Left column: icon and amber title, the kind and source line, flavor in lore colour, Effects as `label: value` lines in the game's tooltip format, Requirements as a plain list, Council position as the planner's council card with the council icon, amber position name and a leader class badge for each class. Right column: Can't be taken with as two columns of linked rows, Related as short lists, the source footer.
- **Search.** The strip's field grown to 56rem and a flat panel of grouped results under it, over the page that was open.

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
13. Build coupling: anything that reads, shows, checks or changes the open build. That covers fit and state columns, `In build`, `Fits` and `Unverified` markers, build filters, build cards, verdict lines, requirement ticks and crosses, and add, remove or test actions.
14. Filler text: a page subtitle, an intro sentence, a blurb, a `Showing N of M` or `rows load` footer, a version or mod-count line, or a description that restates a heading.
15. DLC noise: a DLC requirement line, a DLC mark, a DLC facet or a DLC name in the Source cell.
16. A count where the names belong: a column that reads `12 civics` in place of the civics.
17. A page that only points at other pages the rail already lists, and any empty region larger than a table row.
18. An element that traces to none of Q1 to Q10.

### Changes to earlier decisions

The research found these problems in the first design. Each changes a presentation rule above, not the routes, data or slices.

- **Palette.** The whole app uses the game's colour meanings on blue-black surfaces.
- **Home.** Dropped. The first revision used a tile grid, the second a list that duplicated the left rail, and the list with its intro text left most of the page empty. The Encyclopedia opens on the last category (see Opening page).
- **Category row anatomy.** The row drops the one-line flavor, the status badges and the fit column. Flavor sits on the entry page and in the row tooltip. The name column holds only the icon and name. The Excludes column is gone.
- **Requirement and type chips.** Requirements are plain text lines. Type and source are plain text. The Type column still lists two types when an entry has two.
- **Entry page.** The hero loses its eyebrow, status pills and verdict line. The infobox is gone: its actions were build actions, its type and source are one line under the title, and its conflict count became the list of names. The entry id and script path sit in the footer. The page fills two columns instead of one column and a framed side panel.
- **Filters.** The banner, the state toggles and the facet row go. One row holds the field, Type, Source and the result count.
- **Build coupling.** Everything that read the open build is cut: see tell 19. DLC conditions are cut too: see tell 21.

### Open decisions for this section

- **Top bar step states.** The mockups hide the state lines under the step names while the Encyclopedia is open. Shipping this needs a small change in the top bar render; the alternative is to leave the states visible and accept that the page shows build state in its chrome.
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

Each slice owns its files, so slices after the shell contract can run in parallel. The parent owns `planner/index.html` and the `{{asset:NAME}}` placeholders that the asset build resolves.

### Slice 0 — Shell, route and shared renderer

- **Owns:** `planner/wiki.js` (core only), `planner/wiki.css` (shell and base), `planner/richtext.js`, `planner/richtext.test.js`; small mount branch in `planner/app.js`; `planner/index.html` tags (parent).
- **Work:** create the mount point and `Wiki.mount/show/hide` contract; add `#/wiki` hash router with back/forward and browser history state and last-route memory; render the rail (no build card), top strip and breadcrumbs; keep the top bar, step states included; add `RichText` with token parsing, plain text, icon lookup and signed number coloring; keep other planner views unchanged.
- **Acceptance:** the Encyclopedia tab shows the new shell; `#/wiki` opens Civics on the first visit and the last viewed category afterwards; `#/wiki/civic` resolves on load; back/forward moves between wiki routes; leaving clears the wiki hash and `#build=` share links still open; below the top bar, the shell shows no build name, origin, ethic, civic or step state; the top bar keeps its step states; no console errors; unit tests for `RichText` pass; all existing planner tests pass. Placeholder content is allowed until Slice 2.
- **Screenshot:** shell at 1920×1080 and 1280×800; compare rail, strip and top bar with `civics.png`.

### Slice 1 — Data export

- **Owns:** `planner/generate.py`, `planner/test_generate.py`.
- **Work:** emit `DATA.wiki.categories`, `DATA.wiki.kinds` and per-entry `DATA.wiki.entries` as specified above: `types` lists, tags, source mod, summary lines, symmetric exclusive ids, variants, unlocks/related ids and kind facets (axis, points, stratum, area, tier, tree, category, group, cost, time, weight, prerequisites, excludes, opposite, authority, options). Emit no DLC data. Keep existing entry fields unchanged.
- **Acceptance:** regeneration succeeds; `test_generate.py` asserts the category list, an entry for every visible entry in the 15 categories, the current playset counts (Civics 399, Origins 76, Jobs 503, Technologies 1,035, Species traits 108, Resources 35, Concepts 981), and these samples: Technocracy (`types: ['standard', 'corporate']`, source EAC, exclusive count 17, councilor Senior Science Director); Anarchist Ideals and Anarchist Utopia (`types: ['standard', 'corporate']`); Feudal Society and Heirs of the Khan (same two types); Alternating Torpor (`types: ['hive']`); Antiquarian Expertise (`types: ['corporate']`); Apostle Network (`types: ['machine']`); Gestalt Consciousness (`types: ['hive', 'machine']`); Marine Machines (`types: ['standard']`); Prosperous Unification and Remnants (`types: ['standard', 'corporate', 'hive', 'machine']`, shown as "Any"); a non-default-country entry (empty `types`); a DLC-gated civic such as Anglers (no `requires` line names a DLC, and no entry has a `dlc` field or tag). Generation time and `data.js` size are recorded.
- **Screenshot:** none.

### Slice 2 — Category tables

- **Owns:** `planner/wiki-catalog.js`, `planner/wiki.css` (filter row, table), `planner/wiki.test.js` for table state helpers.
- **Work:** render the filter row (field, Type, Source, result count), sortable table, row anatomy, `Rules.lines` requirement lines and effects summaries through `RichText`, source cells, 50-row paging with no footer; sync filter/sort/query state to the URL; add empty state and "Clear filters". Type-implied requirement lines are removed from table cells. The table has no Fit, Excludes or exclusive column and no title or intro text; the rail category counts come from `DATA.wiki.categories`.
- **Acceptance:** compare screens with `civics.png`. The page opens on the filter row and the table, with no title, subtitle or footer. Civics shows 399 rows; the Type filter has Standard, Corporate, Hive Mind, Machine Intelligence and Not for players, and shared rows carry both types (Anarchist Ideals and Anarchist Utopia show Standard and Corporate; Alternating Torpor shows Hive Mind; Antiquarian Expertise shows Corporate; Apostle Network shows Machine Intelligence); the Source filter lists Base game, EAC and the other mods that define civics, with no DLC group; sorting by Source or Type works; text filter combines with facets and the result count follows; "Not Gestalt Consciousness" and "Not Corporate" do not appear on Standard rows; no row shows a check, cross, `?`, DLC line or `In build` marker; deep link `#/wiki/civic?type=corporate&source=eac` restores the same view; row click opens the route; no horizontal overflow at 1280×800; helper tests pass.
- **Screenshots:** civics default, civics with a Type filter on, civics sorted by Source; compare with `civics.png`.

### Slice 3 — Entry pages

- **Owns:** `planner/wiki-entry.js`, `planner/wiki-entry.css`, `planner/wiki-entry.test.js`.
- **Work:** render the title block and kind line, effects (kind facts, modifier lines, inline effect lines, triggered effects, modifier tips), the plain requirements list, council position, the can't-be-taken-with list, variants section, related lists, source footer; add civic layout first, then the kind configs for origin, ethic, authority, government, tradition, job, building, technology, policy, decision, edict, species trait, resource, concept and tradition tree; wire View script through the `api`; install glossary hover for terms.
- **Acceptance:** Technocracy entry matches `entry-technocracy.png` at 1920×1080: the title block (icon, name, `Standard civic from Ethics and Civics Classic`, flavor), Effects, Requirements as a plain two-line list, Council position, Can't be taken with listing all 16 names as links, Related jobs and buildings and the source footer, all without scrolling; the page has no button, verdict line, tick, cross, `?`, DLC line or infobox; opening the page changes nothing in the build; a DLC-gated civic (Anglers) shows no DLC line; deep link `#/wiki/civic/civic_technocracy/requirements` opens scrolled to Requirements; related rows and conflict names open entries; 1280×800 stacks the two columns without clipping; no banned pattern from Visual language appears; tests pass.
- **Screenshots:** entry top (compare `entry-technocracy.png`), an entry with variants, an entry with no conflicts (no Can't be taken with section), a technology entry.

### Slice 4 — Search

- **Owns:** `planner/wiki-search.js`, `planner/wiki-search.css`, `planner/wiki-search.test.js`.
- **Work:** build the search index from entries, glossary terms and aliases; implement scoring, typo tolerance and tie-breaks, with no build input; render grouped dropdown with icons, names, the matching line and matched-character highlight, three rows per group and a `See all N` link; keyboard navigation; `/` and `Ctrl+K`; recent entries; category-scoped filtering with `?q=`; no-results state.
- **Acceptance:** unit tests cover exact, prefix, alias, substring, subsequence and typo cases (e.g. `technocrasy` finds Technocracy, `robot` alias finds Machine Intelligence entries, `unity` finds civics with Unity in effects); typing filters the dropdown; Arrow/Enter opens the entry; Esc closes and restores focus; recent list appears on focus; groups follow best-hit order (query `housing` lists the Housing concept first); "See all" opens the category query; the same query returns the same order whichever build is open; 1920×1080 and 1280×800 dropdown screenshots reviewed.
- **Screenshot:** search open with a query and grouped results; compare with `search.png`.

### Slice 5 — Remaining categories and tradition trees

- **Owns:** `planner/wiki-kinds.js` (kind column and facet configs beyond Civics), `planner/wiki-traditions.js`, `planner/wiki.css` additions for kind cells.
- **Work:** fill column and facet configs for all 15 categories from the table above; category grouping sections (Standard/Hive/Machine/Corporate, strata, areas, trait categories, policy groups); tradition category view toggle between table and existing tree layout; mini-trees on tradition entry pages; concept and resource entry layouts; responsive checks.
- **Acceptance:** every category renders non-empty with the expected counts; Technologies sorts by tier and area and filters by area and Source; Species traits shows points as signed numbers, and a trait's entry page lists its conflicting traits under Can't be taken with; Traditions opens tree view by default, trees render with adoption and finisher, and the table toggle works; Concepts and Resources render definition pages with related links; 1280×800 check; screenshots reviewed against the visual language rules.
- **Screenshots:** Technologies, Species traits, Traditions tree view, Concepts.

### Slice 6 — Integration, legacy cleanup and e2e

- **Owns:** `planner/app.js` (legacy wiki branches only), `tests/e2e/wiki.spec.js`, `planner/planner.css` (remove dead wiki-only rules if safe); `planner/index.html` asset placeholders (parent).
- **Work:** remove `wikiKind` branches and wiki-only paths from `listKind`, `filterRow`, `stageHead`, `treeOpen`, `inspectorBody`, `inspectorHint`, `renderStage` and `renderInspector`; keep `go('wiki')` routing and the shared array of views; move keyboard shortcuts so `/` focuses the wiki search only when the Encyclopedia view is active; add Playwright flows: open the Encyclopedia (lands on the last category), filter Civics by Type, open an entry, open search, Enter on a result, back/forward, deep link reload, `#build=` share link coexistence, and a check that editing the build in the Planner changes nothing in any Encyclopedia page; run the full test suites and record results.
- **Acceptance:** full `node --test planner/*.test.js`, planner Python tests, desktop tests and `npm run test:e2e` pass; the Planner steps, Planet, Compare and Reviews are unchanged against a baseline screenshot; final civics, entry and search screenshots match the mockups.
- **Screenshots:** final civics, entry and search at 1920×1080 and 1280×800.

### Parallel plan

Slice 0 (shell contract + `RichText`) and Slice 1 (data export) start together because they touch different files. After Slice 0 lands, Slice 2 (category tables), Slice 3 (entry), Slice 4 (search) and Slice 5 (kinds/traditions) can run in parallel on separate files, provided Slice 2 and 3 read `DATA.wiki` from Slice 1 and degrade gracefully when it is absent during local work. Slice 6 runs after all of them.

### Ownership summary

| Files | Owner slice |
| --- | --- |
| `planner/wiki.js`, `planner/richtext.js`, base `planner/wiki.css` | 0 |
| `planner/generate.py`, `planner/test_generate.py` | 1 |
| `planner/wiki-catalog.js`, filter row and table styles | 2 |
| `planner/wiki-entry.js`, `planner/wiki-entry.css` | 3 |
| `planner/wiki-search.js`, `planner/wiki-search.css` | 4 |
| `planner/wiki-kinds.js`, `planner/wiki-traditions.js`, kind cells | 5 |
| `planner/app.js` legacy removal, `tests/e2e/wiki.spec.js` | 6 |
| `planner/index.html` | parent |

## Acceptance checks for the finished feature

- A category page and an entry page are reachable from the top bar in one click, and the Encyclopedia opens on the last viewed category.
- The rail shows live counts for all 15 categories.
- Civics table shows icon, name, effects summary, requirement lines, type and source, with no Fit or Excludes column; sorts and filters work and are in the URL. The page opens on the filter row, with no title, subtitle or footer.
- Every element on every page traces to one of Q1 to Q10; the three pages show no build state, DLC line, filler sentence or empty region larger than a table row.
- Editing the build in the Planner changes nothing in the Encyclopedia.
- Entry pages show the title and kind line, effects, a plain requirements list, council position, the full can't-be-taken-with list, variants when present, related entries and the source footer. There is no infobox and no action button.
- Every image on the three pages resolves (`naturalWidth > 0`), and the screenshot check fails on a broken icon path.
- Labels use sentence case; section headings are plain text with no rule, ornament or colour; no banned pattern from Visual language appears.
- Every icon, requirement and related entry links to the right entry; breadcrumbs, back and forward behave.
- Search handles prefixes, aliases and one- or two-character typos and opens results from the keyboard.
- Tradition trees remain trees, with a type switch when variants exist.
- 1920×1080 matches the mockups; 1280×800 has no clipping or horizontal scroll.
- The planner's other views are untouched, and the automated checks pass.

## Open decisions

These are recorded so the implementation agents do not have to guess:

- **Script split.** The Encyclopedia is its own script family (`wiki.js` plus four view modules and `richtext.js`), not new code in `app.js`. `app.js` keeps only the mount branch and legacy removal.
- **Routes.** Hash routes under `#/wiki`; `#build=` remains the shared-build prefix.
- **No build coupling.** The Encyclopedia never reads or shows the open build and has no fit rule. The planner decides whether an empire can take an entry.
- **No DLC data.** The export carries no DLC names, facets or conditions; the player is assumed to own every DLC.
- **Top-bar step states.** The planner's step states stay visible while the Encyclopedia is open.
- **Opening page.** No home page; `#/wiki` opens the last viewed category, Civics at first.
- **Data ownership.** `generate.py` exports facts (type lists, facets, source mod, summaries, exclusive ids, variants, unlocks, kind facets); `rules.js` words the requirement lines; `wiki.js` owns presentation only.
- **Type derivation.** Civics, origins, ethics and authorities carry every kind of empire that can take them; each kind is evaluated against the entry's `potential` and `possible` conditions with authority and Gestalt state known and other conditions unknown; all four types show as "Any"; non-Gestalt ethics are Standard and Corporate, and also Hive Mind and Machine Intelligence when their cost fits beside Gestalt Consciousness; Gestalt Consciousness is Hive Mind and Machine Intelligence; non-default country types carry no player type; other kinds keep positive authority gates.
- **Table requirement de-duplication.** Hide requirement lines the Type column already implies; show only distinctive requirements, with an em dash when none remain.
- **Entry identity.** The title block holds the icon, name, kind and source line and flavor; there are no actions.
- **Label case.** Sentence case everywhere; section headings are plain text, with no rule.
- **Traditions.** The tree view is the default for the Traditions category; the table view is a toggle.
- **The wiki copy is not the source of truth.** Text and icons come from the generated game data; the wiki is the layout reference.
