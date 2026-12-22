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

The screen follows Linear's filters (<https://linear.app/docs/filters>): a button per category opens
a searchable menu, and each picked filter is a chip with a subject, a verb and ×. The mockups show an
earlier layout with rows of icons.

### The player's questions

1. What have I picked, and how many slots are left?
2. Which civics add, boost or lower a job, a resource or a topic?
3. Which of them can I still get, and which can I take now?
4. Why does each one match, and what does it cost me?
5. Why can't I take the others, and what would I have to change?

"I play a Politician build. Which civics add Politicians, and which can I still get?" takes a typed
word and two clicks: "Politician adds" under the field, then "Possible".

### The head

One field holds the typed text. Beside it, one segmented control, **Show**. Under it, the three
category buttons, the picked chips and, from two chips on, **Match: All · Any**. The head takes two
lines at 1920 and three at 1280 with three chips.

| Show | Lists | Help text |
| --- | --- | --- |
| All (default) | Every civic the game offers at creation | Every civic, including the ones your picks rule out. |
| Possible | What the empire can still get by adding picks, without removing one | The civics you can still get without removing a pick. Some need another pick too, such as an ethic or an authority. You can pick those in any order. |
| Available | What the empire may add as it stands | The civics that need nothing more than the picks you have. |

Every Possible civic and origin has a "+". A pick that lacks something says so until another pick
supplies it: "Needs Spiritualist" in its row and panel, "Needed by 1 pick" under the Ethics step,
"Still needed" in the Ethics step's left column, and a dashed line around each ethic and authority
that would supply it. Possible leaves out what cannot be combined with those needs.

An "i" button beside the control shows the three help texts on hover, focus or click. Each setting
also shows its own text on hover.

Possible and Available count the free civic slots and ethic points. With every slot used they
list no civic, say "All 3 slots are used. Remove a civic to take another." and offer "Show all".

The ethics are picked on their own screen, so no filter names one. Typed text such as "materialist"
still finds the civics that need it.

### Empire types

The filter row has a switch for Regular, Corporate, Hive Mind and Machine Intelligence empires. All
are on at first. Turning one off leaves out the civics that no other shown type can take, so
turning off Corporate keeps the civics that regular empires can take too. The type of the picked
authority stays on. Civics and Origin share the switches, and the planner remembers them.

### Jobs, Resources and Topics

Each button opens a menu with its own search, which forgives typos. An entry has the game's icon,
its name and how many civics match under the other filters and Show. Values that match none are
left out. Jobs holds every job an empire in the planner can have, once per name, under the game's
job groups; a group entry ("All Researchers") stands for its jobs.

The chip's verb is a menu that offers only the verbs that match something:

| Category | Verb | Finder effect |
| --- | --- | --- |
| Jobs | affects (default) | any of the below |
| Jobs | adds | `jobs`: the civic or a building it unlocks gives the job |
| Jobs | boosts | `boost` |
| Jobs | changes | `change`: the job is converted or re-weighted |
| Jobs | lowers | `penalty` |
| Resources | affects (default), raises, lowers | `boost` and `via`; `penalty` (upkeep and costs are not gains) |
| Topics | affects (default), raises, lowers | the sign of the modifier the topic counts |

A fact counts only if it can hold for the empire that takes the civic, so a job only a gestalt can
employ never matches a civic an individual empire takes.

### Typing

The list follows the text: civics whose name or text matches, open ones first, then the reason
groups. Matching words are marked. Under the field, up to three job, resource or topic values that
match the text offer their verbs with counts ("Politician — affects 41, adds 19, boosts 30 …").
Picking one replaces the text with a chip. Enter takes the first offer. A word only a filter knows
lists what that filter affects and says so.

### Results

- **Why it matches** comes first in the row: the filter's name, marked, and what the civic does to it
  ("Politician: adds Politician jobs through Military Academy"; a swap says "Adds Noble jobs, which
  replace Politician, through Noble Estates"). Then the civic's own effect lines and its drawbacks.
- **Order:** the civics that do the most for the picked filters first.
- **Drawbacks stay:** a picked civic that still needs something shows the need first, then every
  drawback its normal row shows.
- **Job swaps:** civics that add the named job itself come before civics that add a job replacing
  it. Groups follow the same order, and each group lists its own civics that way. A replacement names both jobs and its building.
- **Groups:** "Available", then one heading per reason ("Needs Libertarian"). Possible keeps
  the headings; Available lists none.
- **No match** says why and offers the step that helps: "Show them" (matches that need another
  pick), "Show all" (matches the picks rule out), "Remove the … filter", or "Clear search".

### Keyboard

"/" reaches the field. Arrows walk offers, rows and menu entries. Enter picks. Escape closes a menu
and returns to its button, or clears the field. Backspace in an empty field drops the last chip.

### Origin

Origin shares the head, its menus and its Show control. The why line stands under each tile's name.
An origin replaces the picked one, so slots do not matter there. The picture grid and the detail
panel stay.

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
