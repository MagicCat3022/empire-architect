# Review and Planet

Design for points 8, 10, 11 and 13 of the UI overhaul. The mockups are static HTML with PNGs at 1920×1080 and 1280×800 (`-1280` suffix). The visual language is [docs/design/encyclopedia.md](../encyclopedia.md).

The mockups use one invented empire, the Vaskari Lantern Communion: Fanatic Spiritualist, Pacifist, Oligarchic, Prosperous Unification, Divine Council, Hyperspace Specialty, Complex Bureaucracy, Avian. It passes `Rules.check` with no conflict and no unknown. Every number comes from `Economy.summarize`, `Economy.calculate` or the entry's own script. The organic reference build of `tools/inspect_data.js` is not used because it has a conflict and one ethic point unspent.

"Today" below means the data the planner already loads. "New export" means `generate.py` or the build format has to add it.

## Review

| Mockup | PNG |
| --- | --- |
| [review.html](review.html), the glance | `review.png` |
| [review-combine.html](review-combine.html), the main drill-down | `review-combine.png` |
| [review-modifiers.html](review-modifiers.html) | `review-modifiers.png` |
| [review-start.html](review-start.html) | `review-start.png` |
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

The page drops the build sidebar: the empire summary shows the same picks. Four views sit under the top bar.

**Empire** (questions 1 to 4). Left: the game's empire summary. It has the name, government, authority and ruler title, a banner with flag, portrait and homeworld, and then Government, Ethics, Civics, Species and Origin with icons. Right: a status line, "Good at" and "Held back". Each row shows the pick icons that cause it.

**How picks combine** (question 5). A table with one column per pick and one row per job or stat that a pick changes. The last column is the result. Below it: what stacks, what cancels and what a pick closes off.

**Modifiers** (question 6). Four groups by what the modifier affects: research and unity, pops and stability, government and leaders, military and exploration. Inside a group the largest value comes first, percentages and flat values ranked by their size. Each row lists its sources.

**Start and unlocks** (question 7). Four columns:

- What you start with.
- What only your picks allow (jobs, technologies, edicts).
- Technologies that research draws more or less often.
- Policy options a pick closes, and options only a pick opens.

### Glance, hover, click

- **At a glance:** the picks with icons, "Nothing wrong" or the list of problems, the strengths and the limits.
- **Hover:** a pick, job, technology or policy icon shows its game tooltip (the existing keyword tooltip).
- **Click:** a row in "Good at" or "Held back" opens *How picks combine* with that row lit. A pick opens its Encyclopedia entry. A table cell opens the script lines behind it. A problem's button opens the step that fixes it.

### Rules for the content

- **Good at:** a row for each area where the net effect helps the player: unity, stability, empire size, exploration, edict fund, research, trade, resources. A job swap counts through the job's output.
- **Held back:** a net penalty, a policy option a pick closes that changes play (war, bombardment, slavery), and a bonus that only repays a penalty. An area with no bonus and no penalty is not listed.
- **Only your picks allow:** the gate (`potential`, `allow`, `possible`) is true for the build and not true for the same build without ethics and civics. An unknown gate is not listed.
- **Draw chance:** read the `factor` of the `weight_modifier` rows that name a pick. A factor below 1 goes under "Less often". Today's page lists Existential Campaigns and Synchronized Defenses as unlocked by Pacifist, and Pacifist makes both rarer (×0.5 and ×0.75).
- **Computer-only:** `ai_weight` rows and gates that only AI empires pass are dropped.
- **Policies:** an option counts as closed when it is false for the build and not false without ethics and civics. The pick shown is the one whose removal opens it again.

### Deleted from today's screen

- "What your picks add up to."
- The alphabetical "Empire modifiers" list.
- The "Unlocks" sidebar and its drawers "Technologies (n)" and "Policies (n)".
- "Show overlapping civics (n)".
- "Shared effects between your civics": the combine table covers it, for all picks and not only civics.
- "To do: spend N ethic points" as a separate line. It becomes a problem row.
- "After ascension" government list. It answers a question about a later empire. The Encyclopedia holds it.
- The build sidebar on this page.

### Empty state

No ethics, authority or civics: one centred message with the three buttons. No government name, ruler title or summary appears. Today the page can show an invented "Generic Empire, King". A government name appears only when `Governments.current` returns one `id`. With `ties` or `unknown`, the title line reads "Government depends on …" and names them.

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
| Start buildings | Today: `DATA.startBuildings`. It also returns fallen-empire buildings (`fe_buildings_rural`), which the screen filters out. The export needs a fix. |
| Guaranteed research option | Today only as text in the origin's `effects`. |
| Starting technologies | Today: `start_tech = yes`. Every empire has the same set, so the screen names none of them. |
| Real unlocks | Today: `Rules.test` on each gate, with and without the picks. |
| Draw factors | Today: `SCRIPTS` (scripts.js). The `script` field in `data.js` drops `factor`. |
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

- **Header:** planet globe, name, class and climate. "Set the jobs for" buttons replace the presets. The colony art is hidden at 1280.
- **Balance strip:** every resource the colony makes or uses, like the game's Colony Production and Colony Deficit. Shortages come first, in red.
- **Workforce:** strata as in the game (Elites, Specialists, Workers, Bio-Trophies). One row per job: icon, the name the empire sees (Priest, High Priest, Nuclear Technician), its total output and upkeep, and a −/+ stepper in 100 workforce.
- **Right column:** the shortage card, then the buildings with the job slots each one adds.

### Glance, hover, click

- **At a glance:** the shortages, every job and its output, the fix.
- **Hover:** a resource shows the jobs and buildings that make and use it. A job or building shows its game tooltip.
- **Click:** a job opens its breakdown ([planet-job.html](planet-job.html)). "Add a job" opens the picker. A number in the stepper can be typed. "Add these jobs" applies the fix, with one undo.

### Putting pops into jobs

The row is the control and the result: the stepper changes the row's output, the stratum total and the balance strip at once. Nothing about a job lives in a sidebar. A job at 0 keeps its row until the player leaves the page, so a mistake is one click to undo.

### Shortage card and researchers

The card lists who uses the short resource, who makes it, and the change that closes every shortage, with the result. For the mock colony it says: Priests and High Priests use 8 Consumer Goods, 400 researchers use 6, 100 Artisans make 6. "100 Artisans feed 400 researchers" answers question 4. With +200 Artisans, +300 Miners and +100 Nuclear Technicians the colony ends at Consumer Goods +4, Energy +2 and Minerals +2.

The method: for each short resource, add the job that makes it in steps of 100 until the balance is not negative, then repeat for the inputs those jobs use (Artisans use minerals). The card shows nothing when nothing is short.

### Set the jobs for

The old presets staff fixed lists ("Trade World" has Clerks, Artisans and Miners and no Trader). A button now names a goal: Research, Unity, Trade, Alloys, Goods, Food, Minerals, Energy. It puts 600 workforce into that goal's main job (split across the three research jobs for Research) and adds the Artisans, Miners and Technicians that pay its upkeep, computed with the method above for this empire. For the mock empire, Trade gives 600 Traders, 100 Artisans and 200 Miners: Trade +48, Consumer Goods 0, Minerals +2. It replaces the current jobs after a confirmation that lists them. A goal whose main job the empire cannot work is hidden.

### "Not sure" jobs

Today the planner offers every job whose conditions it cannot decide: for this normal empire, 188 of 435 jobs have a condition it cannot decide, Bio-Trophy and Deviant Drone among them. The new screen decides more and offers less:

1. It tests each job for one stated pop: a full citizen of the founder species, not enslaved, on an ordinary colony with no planet modifier. The picker prints that sentence.
2. A job that passes is under "Your empire can work these".
3. A job that needs a different pop (Citizenship: Servitude, Slavery type: Livestock) is under "Needs a change first" with the condition and "Add anyway".
4. A job the empire can never work, and a job the game assigns by itself (Criminal, Deviant Drone, purge and assimilation), is not listed. Search finds it and says why.
5. A condition that is still unknown (a planet feature, a country flag) puts the job under "Needs a change first" with the game's condition line. It is never offered as available.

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

No jobs: the balance strip says nothing is made or used, and the page offers "Add a job" and "Put the homeworld's starting buildings here".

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
| Building job slots | Today: `job_*_add` in the building script's `planet_modifier` blocks. The app has to evaluate them; `Economy` does not. |
| Districts and their slots | **New export.** `data.js` has no district entries, so the mockup has no district cards. With districts, they sit above the buildings in the right column, as in the game. |
| Building slot limits, pop growth, planet features | **New export.** The screen shows no capacity or "filled of total". |
| Job conditions | Today: `script` `possible` and `possible_pre_triggers`, `Rules.test`, `Rules.lines`. |
