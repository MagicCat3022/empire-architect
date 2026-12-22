# Species, the Civics filter and Import from game

Design for points 15, 14 and 9 of the UI overhaul. The visual language is the one in
[`../encyclopedia.md`](../encyclopedia.md), "Visual language".

The mockups are static HTML with base-game art and invented empires. Their values come from the
generated data, the game scripts and the planner's own rules.

| Screen | Page | 1920×1080 | 1280×800 |
| --- | --- | --- | --- |
| Species | [`species.html`](species.html) | [`species.png`](species.png) | [`species-1280.png`](species-1280.png) |
| Which traits help Technicians | [`species-technician.html`](species-technician.html) | [`species-technician.png`](species-technician.png) | |
| Civics, two filters picked | [`civics.html`](civics.html) | [`civics.png`](civics.png) | [`civics-1280.png`](civics-1280.png) |
| Civics, typing with a typo | [`civics-search.html`](civics-search.html) | [`civics-search.png`](civics-search.png) | |
| Import from game | [`import.html`](import.html) | [`import.png`](import.png) | [`import-1280.png`](import-1280.png) |
| Import, a civic on hover | [`import-civic.html`](import-civic.html) | [`import-civic.png`](import-civic.png) | |
| Import, no portrait | [`import-missing.html`](import-missing.html) | [`import-missing.png`](import-missing.png) | |

## All three screens

- A list that is longer than its space shows a scrollbar that stays visible, and ends on a whole
  row above a bottom edge. The mockups trim the height with a few lines of script.
- A row the player cannot take has no row fill and a plain-weight name. Its text and icons keep
  full strength. All text measures at least 4.5:1 (WCAG AA), the lowest being 4.7:1.

## Species

### The player's questions

1. What is my species, and what does it look like?
2. How many trait points and picks do I have left?
3. Which traits can I take, and what does each cost and do?
4. Which jobs do my traits help or hurt, and by how much?
5. Which traits help one job, such as Technicians?
6. Why can't I take this trait?

### Regions

- **Left, the species.** The portrait over the room, the species name and class, the class grid
  with a portrait per class, and the homeworld. The grid starts with Automatic.
- **Centre, the traits.** Points and picks left, a text field, one button per job ("Which traits
  help"), and the trait list. A row has the trait icon, name, job effects with job icons, and the
  cost.
- **Right, the result.** The chosen traits, then job efficiency per job with the traits that cause
  it. Only jobs the traits change are listed, plus the job the player picked.

### Glance, hover and click

- **At a glance:** portrait, points, picks, chosen traits, the jobs they change, and every trait's
  cost and job effect. Opposed traits say which trait they oppose.
- **Hover on a trait:** the game's tooltip: flavour, all effects, cost and opposites.
- **Click on a trait:** takes it or removes it. Chosen traits move to the top of the list.
- **Click on a job** (button or job row): the list keeps the traits that change that job, best
  first. A chip shows the filter and removes it. The detail of the focused trait sits under the
  list, in place of the tooltip.
- **No picks or points left:** the header says so once and the other rows lose their fill. No row
  repeats it. A used-up count is a neutral number; only an overdrawn one is red.

### What goes

The 19 text buttons, the "Species type" panel with its one sentence, and the line "Select a species
type to see what it allows".

### Empty and error states

- **Automatic:** the class grid stays. The trait list shows "Pick a species class to see its
  traits."
- **No trait data** (an old `data.js`): "Update the game data to see traits", with the button that
  does it.
- **No picture for a class:** the tile shows "No picture" and the name. Solarpunk and Spinovore
  have no portrait set in the portrait scripts.

### What a trait's row says

Every trait row shows an effect. The row takes it from the trait script in this order:

1. The trait's `custom_tooltip` or `custom_tooltip_with_modifiers` text, which is the game's own
   sentence for it (Egg Laying, Existential Iteroparity, Familial). Their modifiers are
   conditional or placeholders.
2. Otherwise its `modifier` and triggered modifiers, each named by `DATA.modifierNames` or the
   `MOD_` localisation key (Docile's `species_empire_size_mult` has no name in `data.js`).

### Data

| Element | Exists today | Needs |
| --- | --- | --- |
| Class list and archetype | `DATA.speciesClasses` (`id`, `name`, `archetype`, `possible`) | |
| Portraits | No | New export, see [Images](#images) |
| Room, homeworld globe | No. The build holds `climate` only | New export, and a homeworld class in the build |
| Trait names | `DATA.names.traits` holds the referenced traits only; 81 designer traits have none | Export every designer trait's name from localisation |
| Trait icons | `icons/traits/*.webp` | An icon path per trait: some traits use another trait's picture |
| Points and opposites | `DATA.wiki.entries['concept:trait_x'].points` and `.exclusive` | |
| Allowed classes, origins, civics, ethics, planets | `planner/designs.py` reads them (`TraitRules`), except `species_class`. Not in `data.js` | Export them |
| Budget | `designs.py` `archetypes` (organic 2 points, 5 picks; machine 1 and 5) and `Pick.trait_points` | Export both |
| Trait modifiers | Only as text in the wiki entry `summary` | Export each `modifier` and triggered modifier as key, value, name and condition, and the custom tooltip text |
| Which jobs a group key means | No | Export `common/static_modifiers/24_static_modifiers_jobs.txt` |

The job groups come from the game. `researcher_jobs_bonus_workforce_mult` means Physicists,
Biologists and Engineers and their drone and calculator forms. The UI says "Researchers" for it.

The mockup offers a trait when its archetype, `species_class`, origin, civics, ethics and planet
lists allow it and it is not `initial = no`. It does not evaluate `species_potential_add`.

### Traits on Planet and Review

This is the largest piece of work of the five screens.

- **Build and files:** a `traits` list in the build; `Saves.shape` and `prune`; import reads
  `species.trait` from the design; export writes it.
- **Rules:** point and pick limits, the modifiers to them from origins and civics, opposites and
  allowed lists. `Rules.check` reports conflicts.
- **Economy:** trait modifiers become a source for pop workforce, output and upkeep.
  `Economy.calculate` already applies a job group key from a civic: Police State turns 100
  Enforcers into 110 workforce. The planner models one species, so every pop gets the traits.
- **Not modelled today:** habitability, pop growth, happiness and leader effects. The trait list
  shows them as text. Numbers for them need new calculations.
- **Conditional modifiers:** a triggered modifier depends on state the planner may not know. Planet
  lists it and does not add it.
- **Screens and tests:** this screen, a source line in the Planet ledger, a traits group on Review.

A first step without the Economy work is possible: pick traits, check the rules, show job
efficiency here and keep them through import and export. Planet and Review then need a line that
says their numbers leave traits out.

## Civics filter

### The player's questions

1. What have I picked, and how many slots are left?
2. Which civics give what I want (a resource, a job, a topic) and fit my ethics?
3. What does each one do?
4. Which can I take now?
5. Why can't I take the others, and what would I have to change?

### One control

One field holds the picked filters and the typed text. Under it are two rows of game icons with
their names, "Raises" (resources) and "Needs ethic", and the "Can take now" switch. The buttons and
the typed suggestions add the same filters. Filters combine: a civic matches when it meets all of them.

| Filter | Meaning |
| --- | --- |
| Raises Unity, Energy, … | The civic gives more of it itself or through a job it adds or changes. A penalty does not count |
| Raises or adds a job | The same for a job |
| Needs an ethic | The civic's requirements name the ethic |
| A topic (Stability, Amenities, Slaves, …) | `Finder`'s topics |
| Can take now | Adding it breaks no rule |

**Job tags mean what a player means.** Today the chip "Researcher Job" filters to
`primitive_researcher_2`, a job of early-age primitives whose name is "Researcher". The filter
offers only jobs an empire in the planner can have, and takes job groups from the game's file, so
"Researchers" means Physicists, Biologists and Engineers.

**Typing.** The list itself follows the text: it shows the civics that match, open ones first, then
the reason groups, and the right panel shows the first open match. Matching words are marked.
Filters that match the text sit above the list under "Add as a filter". `WikiSearch.matches`
already forgives typos: `technocrasy` finds Technocracy, and `sprit` finds Crusader Spirit, Path of
the Self and Spiritual Seekers. Filter names need the same scorer, which `wiki-search.js` does not
export.

### Regions

- **Left, the list.** Picked civics, the civics open to you, then the rest under one heading per
  reason ("Conflicts with Imperial Cult", "Needs Competitive or Fanatic Competitive"). A row has
  the icon, name, effect text with game icons and the matching word marked, "+N more" and an add
  button. A row holds two lines of effect text; a second effect that does not fit counts under
  "+N more".
- **Right, the civic.** Icon, name, lore, all effects, requirements and "Add civic". Effects and
  requirements carry inline game icons and Encyclopedia links, as the Encyclopedia pages do.

The reason is a heading, so the player sees it where they look and no row repeats it. "Can take
now" hides these groups and ends the list with a link: "Show 14 more that need a change".

### Glance, hover and click

- **At a glance:** slots, picks, filters, what each civic does, and why the others are out.
- **Hover:** the game's civic tooltip.
- **Click on a row:** shows the civic on the right. **Add** or **×** changes the build.
- **Click on a heading's ethic or civic name:** opens that step.

### What goes

"Available, Reachable, Everything, Overlap", the affected-job button strip, "Filter by effect",
"Choose up to 4 civics" and the empty side panel. The panel shows the first open civic.

### Empty and error states

- **No match:** "No civic meets all of these. Remove a filter." The filters stay in the field.
- **Matches, none open:** the reason groups show, under "None can be taken now".
- **No civic picked:** the "Your civics" group is absent.

### Data

| Element | Exists today | Needs |
| --- | --- | --- |
| Name, icon, lore, effect text | `DATA.entries[id]` `name`, `icon`, `desc`, `effects`, `script` modifiers | |
| Modifier lines | `DATA.modifierNames`, `percentStats` | A name for `job_*_per_pop` keys; the resource or job a modifier names, for its icon |
| Raises, jobs, topics | `Finder(DATA, Connections(DATA)).facts` | |
| Needs ethic | `Rules.requirements` | |
| Reason | The new sentence in `Rules.check(build).errors` after adding the civic; civics the game withholds at creation are left out | |
| Typo tolerance | `WikiSearch.matches` | Export the scorer for filter names |

### Origin

Origin uses the same field, icon rows and "Can take now" switch. It keeps its picture grid and a
detail panel, as the game does. The panel shows the effects of the hovered or chosen origin, so the
closed "More details" goes. Origins that are out sit below the open ones, under the same reason
headings. No reason is hover-only. There is no Origin mockup.

## Import from game

### The player's questions

1. Which of my empires is this, and which is newest?
2. What does it look like?
3. What is it: government, ethics, civics, origin, species and traits?
4. What happens when I open it, and is anything left out?

### Regions

- **Left, the list.** A name field, then one card per empire: portrait, name, government, species
  class and flag. Newest first.
- **Right, the overview**, one framed block in the middle of the space, laid out like the game's
  picker: name; flag, portrait in its room and homeworld globe; then Government, Ethics and Civics,
  then Species and Traits, then Origin with its picture. "Open as draft" is at the bottom right.

### Glance, hover and click

- **At a glance:** the list and the whole overview.
- **Hover:** tooltips on the government, ethics, civics, traits and origin.
- **Click on a card:** shows its overview. It changes nothing.
- **Open as draft:** opens the draft on Review. Enter does the same. Review shows the planner's own
  result, as for any build.

### Newest first

The design file stores no date. The game adds a new design at the end of the file and lists them in
reverse file order: the game's picker screen matched reverse file order for every card it showed.
The planner lists them the same way. A design the planner exports goes to the end of the file, so
it is first. Whether saving an edit in the game moves a design is not checked.

### What the file holds

Each design has `key`, `species` (class, portrait, names, gender, name list, 6 to 8 `trait`
lines), `authority`, `government`, `ethic` lines, `civics`, `origin`, `planet_name`,
`planet_class`, `system_name`, `initializer`, `room`, `graphical_culture`,
`city_graphical_culture`, `empire_flag` (emblem, background, colours), `ruler`, `ship_size`,
`advisor_voice_type`, sometimes `secondary_species`, and spawn settings. It holds keys only, no
pictures.

### Images

The images can be made from the player's game folder, as the icons are.

| Image | Source | How | Cost |
| --- | --- | --- | --- |
| Flag | `flags/<category>/<file>.dds`, `flags/backgrounds/<file>.dds`, `flags/colors.txt` | Paint the background's red, green and blue areas with the three colours, add the emblem, cut a hexagon | Small |
| Room | `gfx/portraits/city_sets/<room>.dds` (952×340) and `<city culture>_city_l01.dds` | The room's windows are transparent: draw a sky colour, the city, then the room | Small |
| Homeworld globe | `gfx/interface/icons/planet_type_big_icons.dds`, frames in `interface/planet.gfx` | Cut the frame (76 px) | Small |
| Origin | Already exported: `DATA.entries[id].picture` | | None |
| Portrait | A 3D asset: `portraits` → `entity` → `pdxmesh` → `.mesh` and `.dds` | Draw the mesh's flat planes from the front | Medium |
| Ship set | 3D ship models | Not proposed | Large |

**Portraits are possible.** 623 of the game's 646 portrait definitions are animated 3D entities
and 23 have a flat texture. The mesh planes all face the camera, so drawing them in the rest pose
gives the portrait. A prototype of about 80 lines, using `numpy` and `Pillow`, drew all 15
portraits tried, about a second each. The real exporter has to:

- draw on demand (the portraits in the design file and the class grid) and cache the files;
- search the playset's mods, as well as the game folder;
- pick the colour variant and clothes the design names (the prototype draws the mesh defaults);
- give a mesh without its own texture the texture its clothes selector names (Mindwarden is
  invisible without it);
- copy the flat texture for the static definitions;
- add `numpy` to the desktop core, or draw with `Pillow` alone.

**When an image is missing:** the empire's flag takes the portrait's place in the room, with "No
picture for this portrait" under it. A missing room leaves the panel colour. A missing flag emblem leaves
the coloured hexagon. Some mod portraits have no mesh the prototype can find.

### Government

The list and the overview show the government the design file states, because the game saved it.
A design that states none shows the government the planner works out. The screen has no note or
mark about a difference.

`Governments.current` differs from the file in four of the designs checked. By the script, the game
gives the government with the highest `weight` among those whose `possible` holds:

| Case | File says | By the script | Weights | In the game |
| --- | --- | --- | --- | --- |
| Egalitarian and Fanatic Spiritualist oligarchy | Theocratic Oligarchy | Oligarchic Republic | 100 against 10 | Not checked |
| Corporate with Worker Cooperative | Megacorporation | Worker Cooperative | 15000 against 700 | Not checked |
| Empty `government=""` | nothing | Noble Aristocracy | 2500 | Not checked |
| Direct Democracy with Shared Burdens and Anarchist Ideals | Soviet Republic | Tie: Soviet Republic, Anarcho-Syndicalism | 20000 each | The picker's list shows Soviet Republic |

For the build phase: compare these with the game's picker.

### What goes

"N ethics, M civics", the run-on line of picks, an "Open as draft" button per card and the "Show
details" drawer. The file path moves to the empty and error states.

### Empty and error states

- **No file or no designs:** "No empires yet. Save one in the game's empire designer and it shows
  here." with the file path.
- **Unreadable file:** the reason from `DesignError` with the line number, the path and "Try
  again".
- **A pick the playset lacks:** its row shows the key in red with "not in your playset", and the
  footer says "Opens without 2 picks your playset lacks".

### Data

| Element | Exists today | Needs |
| --- | --- | --- |
| Name, species class, origin, authority, ethics, civics | `/api/designs` (`designs.summary`) | |
| Order | `read_designs` keeps file order | Reverse it |
| Government | `Governments.current`, for a design that states none | `summary` returns the file's `government` |
| Species name, traits, homeworld name and class, room, flag, portrait | In the file and in `Design.block`, not returned | `summary` returns them |
| Flags, rooms, globes, portraits | No | New export |
| Trait names and icons | See [Species](#data) | |
| Secondary species | In the file | Shown as a second species block; not in the mockups |
