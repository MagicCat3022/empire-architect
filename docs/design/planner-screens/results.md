# Review and Planet

Design for points 8, 10, 11 and 13 of the UI overhaul. The mockups are static HTML with PNGs at 1920×1080 and 1280×800 (`-1280` suffix). The visual language is [docs/design/encyclopedia.md](../encyclopedia.md).

The mockups use one invented empire, the Vaskari Lantern Communion: Fanatic Spiritualist, Pacifist, Oligarchic, Prosperous Unification, Divine Council, Hyperspace Specialty, Complex Bureaucracy, Avian. It passes `Rules.check` with no conflict and no unknown. Every number comes from `Economy.summarize`, `Economy.calculate` or the entry's own script. The organic reference build of `tools/inspect_data.js` is not used because it has a conflict and one ethic point unspent. The Effects mockups also use the machine reference build under an invented name, the Brassbell Conclave: nine picks, no conflict.

"Today" below means the data the planner already loads. "New export" means `generate.py` or the build format has to add it.

## Review

| Mockup | PNG |
| --- | --- |
| [review.html](review.html), the glance | `review.png` |
| [review-effects.html](review-effects.html), the list (Vaskari) | `review-effects.png` |
| [review-effects-open.html](review-effects-open.html), the breakdown of a cancelled bonus | `review-effects-open.png` |
| [review-effects-machine.html](review-effects-machine.html), the list for nine picks | `review-effects-machine.png` |
| [review-effects-machine-open.html](review-effects-machine-open.html), the breakdown of a job four picks change | `review-effects-machine-open.png` |
| [review-effects-machine-pick.html](review-effects-machine-pick.html), filtered to one pick | `review-effects-machine-pick.png` |
| [review-start.html](review-start.html) | `review-start.png` |
| [review-draws.html](review-draws.html), all research odds | `review-draws.png` |
| [review-empty.html](review-empty.html) | `review-empty.png` |

### The player's questions

1. Who is this empire?
2. Is anything wrong with it?
3. What is it good at?
4. What holds it back?
5. How do my picks work together or against each other?
6. What exactly does it change?
7. What do I start with, and what can only I get?

### Regions

The page drops the build sidebar: the empire summary shows the same picks. Three views sit under the top bar.

**Empire** (questions 1 to 4). Left, 46% of the width: the game's empire summary. It has the empire name once, government, authority and ruler title, a short banner with flag, portrait and homeworld, and then Ethics and Species stacked above Civics beside Origin with icons. Without a portrait scene the banner is one slim, left-aligned homeworld row. The origin shows its effects, the colony modifier of the first 20 years included. Right, 54%: a status line, "Good at" and "Held back", with no explanatory sentence under either heading and sentence-case headings. Each row shows the pick icons that cause it and ends in ›, as every row that opens something does. The status line says how many ethic points are free (this empire spends 3 of 5; the minimum is 3).

**Effects** (questions 5 and 6): "What do my picks do together, and where does this number come from?" One list of every modifier and job change.

- **Picks working together** comes first and holds only the results that two or more picks touch: a job's output, a resource or a stat. Each row has the result's icon and name, the value without your picks, the value with them, and the involved picks with their shares. Jobs come first under "Job output, per 100 workforce, each month", then empire-wide results in the order of the groups below; inside a group the largest relative change comes first. A bonus that penalties cancel says so under its name ("Your +15% bonus is used up by two penalties.").
- Below it, the results only one pick touches, in groups: job output (per 100 workforce, each month), extra jobs as pops grow, research, unity and trade, pops and stability, government and leaders, military and exploration. Each row names its pick.
- A row of pick buttons filters the whole list to what one pick touches. Each row then leads with that pick's own share ("Divine Council gives +1"), followed in gray by the empire's total when other picks touch the result too.

A matrix of picks against results does not work: the machine build has nine picks and only four results that two or more of them touch, so most cells would be empty. Effects replaces both the matrix and the separate Modifiers view, because a modifier row and a combined row carry the same facts.

**The breakdown** opens beside the list when a row is clicked, as tall as its content. It reads from top to bottom: the value without your picks, one line per pick with its icon, name and share, the running value after each line, and the result. Additions come first and percentages multiply the sum (Sacred Noble Unity: 5, +1, +1, +1, then +20%, 9.6). Empire-wide percentages add up (Physics research speed: 0%, −10%, −5%, +15%, 0%). A conflict or a cancelled bonus reads the same way. The same panel opens from a "Good at" or "Held back" row on Empire.

Rules:

- Political power is a flat number with no good or bad color, because whether more is good depends on the player.
- Extra jobs read as the game words them, "+1 per 2,500 pops" (0.04 workforce per pop, 100 workforce per job).
- Upkeep is written as a cost (2, +0.5, 2.5).
- A job row appears when a pick changes it other than through an empire-wide percentage. That percentage has its own row.
- The list scrolls when it is longer than the screen. Closed policy options stay in Start and unlocks.

**Start and unlocks** (question 7). Two columns:

- Left: what you start with, then what your picks unlock (jobs, technologies, edicts). A row that needs a pick names it: "Only with Fanatic Spiritualist".
- Right: research, then policy options. Research shows the five largest changes each way, "More likely to be offered" (19) and "Less likely to be offered" (34), and a button that lists all 53 in two scrolling columns ([review-draws.html](review-draws.html)). Policy options a pick closes, and options only a pick opens, follow.

### Glance, hover, click

- **At a glance:** the picks with icons, "Nothing wrong" or the list of problems, the strengths and the limits.
- **Hover:** a pick, job, technology or policy icon shows its game tooltip (the existing keyword tooltip).
- **Click:** a row in "Good at" or "Held back" that states one result opens its breakdown. A row that stands for several results opens Effects filtered to its pick. A pick opens its Encyclopedia entry. A missing ethic, authority, origin or civic named in a failed check opens the step where it is picked with that entry in the inspector, without picking it. A problem's button opens the step that fixes it.

### Rules for the content

- **Good at:** a row for each area where the net effect helps the player: unity, stability, empire size, exploration, edict fund, research, trade, resources. A job swap counts through the job's output.
- **Held back:** a net penalty, a policy option a pick closes that changes play (war, bombardment, slavery), and a bonus that only repays a penalty. An area with no bonus and no penalty is not listed.
- **Your picks unlock:** the gate (`potential`, `allow`, `possible`) is true for the build and not true for the same build without ethics and civics. An unknown gate is not listed.
- **Research odds:** the factor on a technology is the ratio of its total weight multipliers with and without the picks: the product of the `weight_modifier` factors that pass for the build, divided by the product of those that pass for the same build without ethics and civics. A ratio above 1 is "More likely to be offered", below 1 "Less likely to be offered". Left out: starting technologies; a technology with a weight of 0 for this empire; a technology whose own gate, or any prerequisite's gate, is false for this empire (the nomad war moons need arkships, so only a nomadic empire reaches them).
- **Computer-only:** `ai_weight` rows and gates that only AI empires pass are dropped.
- **Policies:** an option counts as closed when it is false for the build and not false without ethics and civics. The pick shown is the one whose removal opens it again. Policies carry the game's names.

### Deleted from today's screen

- "What your picks add up to."
- The alphabetical "Empire modifiers" list.
- The "Unlocks" sidebar and its drawers "Technologies (n)" and "Policies (n)".
- "Show overlapping civics (n)".
- "Shared effects between your civics": "Picks working together" covers it, for all picks and not only civics.
- "To do: spend N ethic points" as a separate line. It becomes a problem row.
- "After ascension" government list. It answers a question about a later empire. The Encyclopedia holds it.
- The build sidebar on this page.

### Empty state

No ethics, authority or civics: one centred message. The highlighted button leads to the first missing pick (Origin in a new build, then Ethics, Authority, Civics), and Import from game is the second. No government name, ruler title or summary appears. Today the page can show an invented "Generic Empire, King". A government name appears only when `Governments.current` returns one `id`. With `ties` or `unknown`, the title line reads "Government depends on …" and names them.

### Error state

The status line becomes one red row per conflict or shortfall from `Rules.check`, each with a button to the step that fixes it ("Agrarian Idyll requires Pacifist or Fanatic Pacifist" → Choose ethics). The strengths stay, and count only picks without a conflict. A requirement the planner cannot check reads "Depends on …" in a grey row, never as a conflict. No mockup shows this state.

### Data

| Element | Data |
| --- | --- |
| Name | Today: `build.name`. Empty name: the government name is the title. |
| Government, ruler title | Today: `Governments.current`, `entries[id].titles`. |
| Authority, ethics, civics, origin, icons | Today: `entries`. |
| Species class | Today: `build.species`, `DATA.speciesClasses`. |
| Portrait, flag, room, planet globe | **New export** and **new build fields**. The mockup uses the images the Species and Import designs exported. |
| Species traits | **New build field.** Shown under Species once the Species step stores traits. |
| Origin picture and effects | Today: `icons/origin_pictures`, `entries[origin].effects`. |
| Status line | Today: `Rules.check` (`errors`, `unknown`, `points`, `civicPoints`). |
| Strengths, modifiers, sources | Today: `Economy.summarize`. Modifier names: `DATA.modifierNames`. |
| Modifier groups | No category field exists. The app needs a small table from modifier key to group, or a **new export** of the game's modifier category. |
| Job output per pick | Today: `Economy.calculate(...).jobs[].breakdown` (`base`, additions, percentages, each with the source id). |
| Job stability and amenities per pick | Today: `jobs[].local` carries no source id, so the app calculates the job again without each pick. A source id in `local` would save those runs. |
| Which jobs to list | The mockup uses the common colony jobs. The app takes the jobs of the starting buildings, the common district jobs and the jobs the picks add. |
| Colony modifier of the first 20 years | **New export.** `origin_default.effects` names it; its values are in the game's `prosp_uni_mod` (`pop_happiness 0.15`, `planet_amenities_mult 0.25`, `planet_jobs_produces_mult 0.1`, 20 years). |
| Start buildings | Today: `DATA.startBuildings`. It also returns fallen-empire buildings (`fe_buildings_rural`), which the screen filters out. The export needs a fix. |
| Guaranteed research option | Today only as text in the origin's `effects`. |
| Starting technologies | Today: `start_tech = yes`. Every empire has the same set, so the screen names none of them. |
| Real unlocks | Today: `Rules.test` on each gate, with and without the picks. |
| Research odds | Today: `SCRIPTS` (scripts.js). The `script` field in `data.js` drops `factor`. |
| Policy options and gates | Today: `entries[policy].script` `option` blocks. |
| Policy and option names | Policy names today. **Option names are a new export** (the mockup read them from the game's localisation). |

## Planet

| Mockup | PNG |
| --- | --- |
| [planet.html](planet.html) | `planet.png` |
| [planet-job.html](planet-job.html), the main drill-down | `planet-job.png` |
| [planet-add.html](planet-add.html) | `planet-add.png` |
| [planet-empty.html](planet-empty.html) | `planet-empty.png` |

### The player's questions

1. What does this colony make, and what is it short of?
2. Who works here, and what does each job give?
3. What fixes the shortage?
4. How many researchers can my consumer goods feed?
5. How do I move pops between jobs?
6. Which jobs can my empire work?
7. What do the buildings add?

### Regions

- **Header:** planet globe, name, class and climate. Eight goal buttons replace the presets, with the label "600 workforce, replacing your jobs". The colony art is hidden at 1280.
- **Balance strip:** every resource the colony makes or uses, like the game's Colony Production and Colony Deficit. Shortages come first, in red. At 1280 only the shortages keep their names beside the icon.
- **Workforce:** strata as in the game (Elites, Specialists, Workers, Bio-Trophies). One row per job: icon, the name the empire sees (Priest, High Priest, Nuclear Technician), its total output and upkeep, the places the buildings provide, and the workforce assigned with a −/+ stepper. Under the places a row says "all fit" or how many are "not checked" (Physicist: 60 in buildings, 140 not checked). A line above says that 100 workforce is one job, that workers beyond the buildings need district jobs, which the planner does not count, so it cannot say they fit, and that the totals leave out Prosperous Unification (job output +10% for the first 20 years). Numbers have up to two decimals everywhere (Priest Trade +4.04). At 1920×1080 each job has a full line.
- **Right column:** the shortage card, then the buildings with the job slots each one adds. At 1280 the resource strip stacks each value over its name, and the buildings keep their job names.

### Glance, hover, click

- **At a glance:** the shortages, every job and its output, the fix.
- **Hover:** a resource shows the jobs and buildings that make and use it. A job or building shows its game tooltip.
- **Click:** a job opens its breakdown ([planet-job.html](planet-job.html)). "Add a job" opens the picker. A number in the stepper can be typed. "Add these jobs" applies the fix, with one undo.

### Putting pops into jobs

The row is the control and the result: the stepper changes the row's output, the stratum total and the balance strip at once. Nothing about a job lives in a sidebar. A job at 0 keeps its row until the player leaves the page, so a mistake is one click to undo. More workers than the buildings provide is allowed, because districts also give jobs; the row marks them as not checked.

### Shortage card and researchers

The card lists who uses the short resource, who makes it, and the change that closes every shortage, with the result. For the mock colony it says: Priests and High Priests use 8 Consumer Goods, 400 researchers use 6, 100 Artisans make 6. "For research alone, 100 Artisans feed 400 researchers. Priests need the rest" answers question 4. With +200 Artisans, +300 Miners and +100 Nuclear Technicians the colony ends at Consumer Goods +4, Energy +2 and Minerals +2.

The method: for each short resource, add the job that makes it in steps of 100 until the balance is not negative, then repeat for the inputs those jobs use (Artisans use minerals). The card shows nothing when nothing is short.

### Goal buttons

The old presets staff fixed lists ("Trade World" has Clerks, Artisans and Miners and no Trader). A button now names a goal: Research, Unity, Trade, Alloys, Goods, Food, Minerals, Energy. It puts 600 workforce into that goal's main job (split across the three research jobs for Research) and adds the Artisans, Miners and Technicians that pay its upkeep, computed with the method above for this empire. For the mock empire, Trade gives 600 Traders, 100 Artisans and 200 Miners: Trade +48, Consumer Goods 0, Minerals +2. It replaces the current jobs after a confirmation that lists them. The empty colony shows the same buttons in the middle of the page. A goal whose main job the empire cannot work is hidden.

### "Not sure" jobs

Today the planner offers every job whose conditions it cannot decide: for this normal empire, 188 of 435 jobs have a condition it cannot decide, Bio-Trophy and Deviant Drone among them. The new screen decides more and offers less:

1. It tests each job for one stated pop: a full citizen of the founder species, not enslaved, on an ordinary colony with no planet modifier. The picker prints that sentence.
2. A job that passes is under "Your empire can work these".
3. A job that needs a setting the planner does not have (Slavery type: Domestic Servitude for Servant, Livestock for Livestock) is listed with that condition and no button. A player who wants it needs to know the condition; adding it anyway would count a job the empire cannot staff.
4. A job the empire can never work (Bio-Trophy, which needs a machine servitor or machine cult empire) and a job the game assigns by itself (Criminal, Deviant Drone, purge and assimilation) are not listed. Search finds it and says why.
5. A condition that is still unknown (a planet feature, a country flag) puts the job in the second list with the game's condition line. It is never offered as available.

Rows the empire can work have a "+ Add" button and name what 100 workforce gives and costs each month: resources, and also amenities, naval capacity, defense armies, stability, pop growth and pop assembly.

### Job breakdown

A click on a job opens a panel between the job rows and the right column, so the job rows, the totals, the shortage card and the buildings stay visible. It shows what the job makes and uses, line by line, what these workers also give (Amenities, Stability), where the jobs come from and what the job needs.

Step 1 is a change to the planner's rule test (`Rules.test` needs the default pop's answers), not an export.

### Two Logistic Drone rows

`DATA.jobSwaps.hive` turns both Clerk and Entertainer into Logistic Drone. The hive build keeps the two base jobs as separate `build.jobs` keys, so the sidebar prints the same name twice while the calculation already adds them (`resolvedFrom: clerk, entertainer`). The new screen keys rows by the resolved job: one Logistic Drone row with 200. Opening an old build adds the two counts. The picker lists the resolved job once.

Two different jobs with one name (the game has several) get the source in grey after the name: "Researcher · Ring segment".

### Traditions and technologies

"Requirements not verified" is deleted. A tradition or technology that the planner cannot decide shows the game's condition ("Needs …" from `Rules.lines`). Both move from their tabs into a "Bonuses" drawer that lists only those that change this colony's numbers, with an "All" switch. The drawer has no mockup.

### Deleted from today's screen

- "Test your empire on one planet."
- The alphabetical job catalogue as the main view, and "Show: Available".
- The job list in the sidebar, and "Counts on this planet" under every pick.
- The Buildings catalogue as the first thing a tab shows.
- The separate "Civic effects on jobs" tab: each job row already shows the empire's version and output.
- The collapsed "Calculation notes": the job breakdown carries the notes that change a number.
- The old presets.

### Empty state

No jobs: the balance strip says nothing is made or used, and the page says "Give it a goal, or add one job at a time", with the goal buttons, "+ Add a job" and "Add the starting buildings, with no workers".

### Error state

A job the build no longer allows (the player changed a civic) keeps its row in red with the reason and a "Remove" button, and counts nothing. A job with output the planner cannot compute shows "Output depends on …" in place of numbers. No mockup shows these.

### Data

| Element | Data |
| --- | --- |
| Planet class, climate | Today: `build.climate`. Globe and city art: **new export** for planet classes (the mockup uses `planet_continental` and `metropolis`). |
| Planet name | **New build field**, optional. |
| Balance strip | Today: `Economy.calculate().net`, buildings included. |
| Housing and amenities balance | Not calculated today, so the strip leaves them out. Job amenities and stability show in the job breakdown (`local`, `planet_amenities_add`, `planet_stability_add`). |
| Job name, icon, output, upkeep | Today: `Economy.calculate().jobs[]` (`variant`, `net`). |
| Strata | Today: the job script's `category`. |
| Job breakdown | Today: `jobs[].breakdown`, `local`, `notes`. |
| What a job gives besides resources | Today: `jobs[].local`. It lists the Soldier's blocks twice, so the screen shows each identical one once. The export or `Economy` needs a fix. |
| Building job slots | Today: `job_*_add` in the building script's `planet_modifier` and `triggered_planet_modifier` blocks. The app has to evaluate them; `Economy` does not. |
| Prosperous Unification in the totals | Not calculated today, and the screen says so. |
| Districts and their slots | **New export.** `data.js` has no district entries, so the mockup has no district cards. With districts, they sit above the buildings in the right column, as in the game. |
| Building slot limits, pop growth, planet features | **New export.** The screen shows no capacity or "filled of total". |
| Job conditions | Today: `script` `possible` and `possible_pre_triggers`, `Rules.test`, `Rules.lines`. |

## Species traits as a source

This applies only if traits count in the numbers. No mockup shows it.

- **Review, Empire:** Species lists the trait icons under the portrait. A "Good at" or "Held back" row shows the trait icon beside the pick icons when a trait changes its number. A net penalty from a trait is a "Held back" row of its own.
- **Review, Effects:** a trait is one more source, with its icon, name and share, in the rows and the breakdown. A result that one pick and one trait touch is in "Picks working together". The filter row gets a button for each trait. "Without your picks" then also means without traits.
- **Review, Start and unlocks:** jobs, technologies and odds that depend on a trait show the trait icon.
- **Planet:** totals and job rows include the traits. The job breakdown has one line per trait. The "stated pop" of the Add a job picker is the founder species with its traits, so a trait can move a job between the two lists.
- **Data:** a **new build field** for the chosen traits (the Species step owns it) and trait modifiers in `Economy`.

## Hive empires

No mockup shows a hive. The layouts are the same; these parts differ.

- **Review, Empire:** Ethics has one row, Gestalt Consciousness, and the status line says nothing about free points (a hive's points are all spent). Government comes from the hive authority. Species and origin are as in any empire. "Held back" lists only what `Rules.check` and the gates show for this build.
- **Review, Effects:** same list and breakdown. Job rows use the drone names (Physics Brain Drone replaces Physicist, Logistic Drone replaces Clerk and Entertainer). A group with no rows is not shown.
- **Review, Start and unlocks:** same four columns. A column with nothing in it says "Nothing from your picks".
- **Planet:** strata come from the job's `category`: complex drones, simple drones and maintenance drones replace Specialists and Workers. There is one row per resolved job. The goal buttons hide a goal whose job the hive cannot work. The shortage card adds only jobs the hive can work, so it never proposes Artisans to a hive that has none. The "stated pop" sentence reads "a drone of your founder species".
