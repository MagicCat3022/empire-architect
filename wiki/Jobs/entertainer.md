---
entity_type: "job"
game_id: "entertainer"
name: "Entertainer"
aliases:
  - "Entertainer"
source_type: "vanilla-override"
category: "specialist"
related_civic_count: 13
variant_count: 5
cover: "[[Assets/Icons/Jobs/entertainer.png]]"
cssclasses:
  - "eac-entry"
  - "eac-job"
tags:
  - "stellaris"
  - "eac-wiki"
  - "job"
---

<!-- BEGIN GENERATED: eac-wiki -->

[[Home|Home]] › [[Jobs/Index|Jobs]]

# Entertainer

![[Assets/Icons/Jobs/entertainer.png|112]]

> [!summary] Specialist job
> It is said there are only two types of lifeforms in the galaxy: the entertainers, and the entertained.

## Job effects

Entertainers turn Consumer Goods into Unity and Amenities

### Resources

| | Resource | Amount |
|---|---|---:|
| Produces | Unity | +0.5 |

> [!example]- Conditional production and upkeep (11)
> - **Costs 1 Consumer Goods** — when not Entertainer Is Duelist
> - **Produces +0.5 Society Research** — when Entertainer Is Curator
> - **Costs 1 Consumer Goods** — when (Entertainer Is Curator **and** not Entertainer Is Duelist)
> - **Costs 0.5 Alloys** — when (Entertainer Is Curator **and** Entertainer Is Duelist)
> - **Produces +0.5 Unity** — when Entertainer Is Duelist
> - **Costs 0.5 Alloys** — when (Entertainer Is Duelist **and** not Entertainer Is Storm Interpreter)
> - **Produces +1.5 Unity** — when Entertainer Is Storm Interpreter
> - **Costs 0.5 Consumer Goods** — when Entertainer Is Storm Interpreter
> - **Costs 1 Alloys** — when (Entertainer Is Duelist **and** Entertainer Is Storm Interpreter)
> - **Produces +1 Trade** — when [[Civics/civic_distributism|Distributism]]
> - **Produces +1.5 Unity** — when [[Civics/civic_distributism|Distributism]]

### Planet and empire effects

> [!example]- Conditional planet and empire effects (11)
> - **Planet** — when not [[Civics/civic_dystopian_society|Oppressive Autocracy]]
>   - **Amenities:** +1250 _(scales with Job Amenities modifiers)_
> - **Planet** — when Modifier: Exploitation Accord
>   - **Production:** `@accord_exploitation_resources_from_jobs`
> - **Planet** — when (Entertainer Is Duelist **and** not Entertainer Is Storm Interpreter)
>   - **Amenities:** -250
> - **Planet** — when (Entertainer Is Duelist **and** Councilor: Arbiter of Duels)
>   - **Amenities:** +100 _(scales with Job Amenities modifiers and Warrior Culture councilor level)_
> - **Planet** — when (Entertainer Is Duelist **and** (not Gestalt **and** not Pacifist))
>   - **Militarist Ethic Attraction:** +5%
> - **Planet** — when (Entertainer Is Duelist **and** (not Gestalt **and** Pacifist))
>   - **Pacifist Ethic Attraction:** +5%
> - **Planet** — when (not Entertainer Is Duelist **and** Entertainer Is Storm Interpreter)
>   - **Amenities:** -450
> - **Planet** — when (Entertainer Is Duelist **and** Entertainer Is Storm Interpreter)
>   - **Amenities:** -350
> - **Planet** — when ([[Civics/civic_consumerism|Wasteful Consumerism]] **or** [[Civics/civic_consumerism_corporate|Dark Pattern Marketing]])
>   - **Amenities:** +200 _(scales with Job Amenities modifiers)_
> - **Empire** — when Entertainer Is Duelist
>   - **Naval Cap:** +2
> - **Empire** — when (Entertainer Is Duelist **and** Councilor: Arbiter of Duels)
>   - **Naval Cap:** +0.2 _(scales with Warrior Culture councilor level)_

## Related civics

### Civics that grant or remove this job

- [[Civics/civic_consumerism|Wasteful Consumerism]] — +1 Entertainer job per 33.333 Pops
- [[Civics/civic_consumerism_corporate|Dark Pattern Marketing]] — +1 Entertainer job per 33.333 Pops

> [!info]- Conditional civic interactions (11)
> - [[Civics/civic_corporate_galactic_curators|Antiquarian Expertise]]
>   - Costs 1 Consumer Goods — when Curator condition **and** not Entertainer Is Duelist
>   - Costs 0.5 Alloys — when Curator condition **and** Duelist condition
>   - Produces +0.5 Society Research — when Curator condition
> - [[Civics/civic_hive_galactic_curators|Caretaker Network]]
>   - Costs 1 Consumer Goods — when Curator condition **and** not Entertainer Is Duelist
>   - Costs 0.5 Alloys — when Curator condition **and** Duelist condition
>   - Produces +0.5 Society Research — when Curator condition
> - [[Civics/civic_machine_galactic_curators|Caretaker Network]]
>   - Costs 1 Consumer Goods — when Curator condition **and** not Entertainer Is Duelist
>   - Costs 0.5 Alloys — when Curator condition **and** Duelist condition
>   - Produces +0.5 Society Research — when Curator condition
> - [[Civics/civic_consumerism_corporate|Dark Pattern Marketing]] — Planet effects — Amenities: +200 (scales with Job Amenities modifiers) — when [[Civics/civic_consumerism|Wasteful Consumerism]] **or** [[Civics/civic_consumerism_corporate|Dark Pattern Marketing]]
> - [[Civics/civic_eco_warfare|Defenders of Nature]]
>   - Multiplies Pop priority by 5 — when (Militarist **or** Pacifist) **and** Duelist condition
>   - Can make the job eligible when its other requirements are met
>   - Costs 0.5 Alloys — when Curator condition **and** Duelist condition
>   - Planet effects — Militarist Ethic Attraction: +5% — when Duelist condition **and** (not Gestalt **and** not Pacifist)
>   - Planet effects — Pacifist Ethic Attraction: +5% — when Duelist condition **and** (not Gestalt **and** Pacifist condition)
>   - Costs 0.5 Alloys; Planet effects — Amenities: -250 — when Duelist condition **and** not Entertainer Is Storm Interpreter
>   - Planet effects — Amenities: +100 (scales with Job Amenities modifiers and Warrior Culture councilor level); Empire effects — Naval Cap: +0.2 (scales with Warrior Culture councilor level) — when Duelist condition **and** Councilor: Arbiter of Duels
>   - Costs 1 Alloys; Planet effects — Amenities: -350 — when Duelist condition **and** Storm Interpreter condition
>   - Produces +0.5 Unity; Empire effects — Naval Cap: +2 — when Duelist condition
> - [[Civics/civic_distributism|Distributism]] — Produces +1 Trade; Produces +1.5 Unity
> - [[Civics/civic_galactic_curators|Galactic Curators]]
>   - Costs 1 Consumer Goods — when Curator condition **and** not Entertainer Is Duelist
>   - Costs 0.5 Alloys — when Curator condition **and** Duelist condition
>   - Produces +0.5 Society Research — when Curator condition
> - [[Civics/civic_storm_callers|Storm Callers]]
>   - Multiplies Pop priority by 5 — when (Ecocentrist **or** Industrialist) **and** Storm Interpreter condition
>   - Planet effects — Amenities: -450 — when not Entertainer Is Duelist **and** Storm Interpreter condition
>   - Costs 1 Alloys; Planet effects — Amenities: -350 — when Duelist condition **and** Storm Interpreter condition
>   - Produces +1.5 Unity; Costs 0.5 Consumer Goods — when Storm Interpreter condition
> - [[Civics/civic_storm_callers_megacorp|Storm Influencers]]
>   - Multiplies Pop priority by 5 — when (Ecocentrist **or** Industrialist) **and** Storm Interpreter condition
>   - Planet effects — Amenities: -450 — when not Entertainer Is Duelist **and** Storm Interpreter condition
>   - Costs 1 Alloys; Planet effects — Amenities: -350 — when Duelist condition **and** Storm Interpreter condition
>   - Produces +1.5 Unity; Costs 0.5 Consumer Goods — when Storm Interpreter condition
> - [[Civics/civic_warrior_culture|Warrior Culture]]
>   - Multiplies Pop priority by 5 — when (Militarist **or** Pacifist) **and** Duelist condition
>   - Can make the job eligible when its other requirements are met
>   - Costs 0.5 Alloys — when Curator condition **and** Duelist condition
>   - Planet effects — Militarist Ethic Attraction: +5% — when Duelist condition **and** (not Gestalt **and** not Pacifist)
>   - Planet effects — Pacifist Ethic Attraction: +5% — when Duelist condition **and** (not Gestalt **and** Pacifist condition)
>   - Costs 0.5 Alloys; Planet effects — Amenities: -250 — when Duelist condition **and** not Entertainer Is Storm Interpreter
>   - Planet effects — Amenities: +100 (scales with Job Amenities modifiers and Warrior Culture councilor level); Empire effects — Naval Cap: +0.2 (scales with Warrior Culture councilor level) — when Duelist condition **and** Councilor: Arbiter of Duels
>   - Costs 1 Alloys; Planet effects — Amenities: -350 — when Duelist condition **and** Storm Interpreter condition
>   - Produces +0.5 Unity; Empire effects — Naval Cap: +2 — when Duelist condition
> - [[Civics/civic_consumerism|Wasteful Consumerism]] — Planet effects — Amenities: +200 (scales with Job Amenities modifiers) — when [[Civics/civic_consumerism|Wasteful Consumerism]] **or** [[Civics/civic_consumerism_corporate|Dark Pattern Marketing]]

> [!info]- Structure-mediated interactions (1)
> - [[Civics/civic_criminal_heritage|Criminal Heritage]] — Provided through **Underground Clubs** (+100 jobs)

> [!info]- Description-only references (1)
> - [[Civics/civic_naturalism|Ecotopia]] — Mentions the job

## Job variants

- [[Jobs/Variants/entertainer--curator|Museum Curator]] — replaces Entertainer when (Curator Empire condition **or** Holo-Museum of Geology **or** Holo-Museum of Wonders **or** Holo-Museum of History **or** Golden Museum)
- [[Jobs/Variants/entertainer--duelist|Duelist]] — replaces Entertainer when (([[Civics/civic_warrior_culture|Warrior Culture]] **or** Zone: Proving Grounds **or** ([[Civics/civic_eco_warfare|Defenders of Nature]] **and** Deposit: Dangerous Wildlife)) **and** not Entertainer Is Storm Interpreter)
- [[Jobs/Variants/entertainer--reenactor|Historic Reenactor]] — replaces Entertainer when (Duelist condition **and** Curator condition)
- [[Jobs/Variants/entertainer--storm_duelist|Storm Duelist]] — replaces Entertainer when (Duelist condition **and** Storm Interpreter condition)
- [[Jobs/Variants/entertainer--storm_interpreter|Storm Interpreter]] — replaces Entertainer when (not Entertainer Is Duelist **and** ((Green condition **or** Industrial condition **or** [[Civics/civic_storm_callers|Storm Callers]] **or** [[Civics/civic_storm_callers_megacorp|Storm Influencers]] **or** Storm Chasers) **and** (Environmental Effects **or** Star Flag: Storm System)))

## Eligibility

- **If**
  - **All of the following must be true:**
    - Entertainer Is Duelist
    - Battle Thrall Job Check
- **Else:** Entertainer Job Check

> [!info]- Technical details and source
> **Game ID:** `entertainer`
>
> **Classification:** Vanilla Override
>
> **Effective source:** [`common/pop_jobs/02_specialist_jobs_EaC.txt:1096-1423`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_consumerism|Wasteful Consumerism]] → [[Jobs/entertainer|Entertainer]] · grants jobs** (`exact`) — modifier `job_entertainer_per_pop` — [`common/governments/civics/EaC_civics.txt:4674`](../../common/governments/civics/EaC_civics.txt)
> >   - Interaction: +1 [[Jobs/entertainer|Entertainer]] job per 33.333 Pops
> > - **[[Civics/civic_consumerism_corporate|Dark Pattern Marketing]] / [[Civics/civic_consumerism|Wasteful Consumerism]] → [[Jobs/entertainer|Entertainer]] · changes output or upkeep** (`exact`) — conditional job block `triggered_planet_modifier` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:1356-1367`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Planet effects — Amenities: +200 (scales with Job Amenities modifiers) — when [[Civics/civic_consumerism|Wasteful Consumerism]] **or** [[Civics/civic_consumerism_corporate|Dark Pattern Marketing]]
> >   - Condition: ([[Civics/civic_consumerism|Wasteful Consumerism]] **or** [[Civics/civic_consumerism_corporate|Dark Pattern Marketing]])
> > - **[[Civics/civic_consumerism_corporate|Dark Pattern Marketing]] → [[Jobs/entertainer|Entertainer]] · grants jobs** (`exact`) — modifier `job_entertainer_per_pop` — [`common/governments/civics/EaC_civics.txt:4722`](../../common/governments/civics/EaC_civics.txt)
> >   - Interaction: +1 [[Jobs/entertainer|Entertainer]] job per 33.333 Pops
> > - **4 civics → [[Jobs/entertainer|Entertainer]] · changes output or upkeep** (`exact`) — conditional job block `resources.upkeep` via `entertainer_is_curator_trigger`, `is_curator_empire` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:1208-1214`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Civics: [[Civics/civic_corporate_galactic_curators|Antiquarian Expertise]], [[Civics/civic_hive_galactic_curators|Caretaker Network]], [[Civics/civic_machine_galactic_curators|Caretaker Network]], [[Civics/civic_galactic_curators|Galactic Curators]]
> >   - Interaction: Costs 1 Consumer Goods — when Curator condition **and** not Entertainer Is Duelist
> >   - Condition: (Curator condition **and** not Entertainer Is Duelist)
> > - **6 civics → [[Jobs/entertainer|Entertainer]] · changes output or upkeep** (`exact`) — conditional job block `resources.upkeep` via `entertainer_is_curator_trigger`, `entertainer_is_duelist_trigger`, `is_curator_empire` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:1215-1221`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Civics: [[Civics/civic_corporate_galactic_curators|Antiquarian Expertise]], [[Civics/civic_hive_galactic_curators|Caretaker Network]], [[Civics/civic_machine_galactic_curators|Caretaker Network]], [[Civics/civic_eco_warfare|Defenders of Nature]], [[Civics/civic_galactic_curators|Galactic Curators]], [[Civics/civic_warrior_culture|Warrior Culture]]
> >   - Interaction: Costs 0.5 Alloys — when Curator condition **and** Duelist condition
> >   - Condition: (Curator condition **and** Duelist condition)
> > - **4 civics → [[Jobs/entertainer|Entertainer]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` via `entertainer_is_curator_trigger`, `is_curator_empire` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:1202-1207`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Civics: [[Civics/civic_corporate_galactic_curators|Antiquarian Expertise]], [[Civics/civic_hive_galactic_curators|Caretaker Network]], [[Civics/civic_machine_galactic_curators|Caretaker Network]], [[Civics/civic_galactic_curators|Galactic Curators]]
> >   - Interaction: Produces +0.5 Society Research — when Curator condition
> >   - Condition: Curator condition
> > - **[[Civics/civic_criminal_heritage|Criminal Heritage]] → [[Jobs/entertainer|Entertainer]] · provides jobs through a structure** (`derived`) — structure availability in `building_underground_clubs` (scripted triggers followed) — [`common/buildings/ethic_branch_office_buildings.txt:4231`](../../common/buildings/ethic_branch_office_buildings.txt)
> >   - Interaction: Provided through **Underground Clubs** (+100 jobs)
> >   - Condition: (Branch Office **and** ((Illegal Criminal condition **or** [[Civics/civic_criminal_heritage|Criminal Heritage]]) **and** (Policy Flag: Prohibited **and** not Militarist)))
> > - **[[Civics/civic_distributism|Distributism]] → [[Jobs/entertainer|Entertainer]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:1257-1263`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Produces +1 Trade; Produces +1.5 Unity
> >   - Condition: [[Civics/civic_distributism|Distributism]]
> > - **[[Civics/civic_eco_warfare|Defenders of Nature]] / [[Civics/civic_warrior_culture|Warrior Culture]] → [[Jobs/entertainer|Entertainer]] · changes Pop priority** (`exact`) — conditional job block `weight.modifier` via `entertainer_is_duelist_trigger` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:1403-1410`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Multiplies Pop priority by 5 — when (Militarist **or** Pacifist) **and** Duelist condition
> >   - Condition: ((Militarist **or** Pacifist) **and** Duelist condition)
> > - **[[Civics/civic_eco_warfare|Defenders of Nature]] / [[Civics/civic_warrior_culture|Warrior Culture]] → [[Jobs/entertainer|Entertainer]] · changes eligibility** (`exact`) — conditional job block `possible` via `battle_thrall_job_check_trigger`, `can_think`, `divinity_right_to_work_job_check_trigger_specialist`, `entertainer_is_duelist_trigger`, `entertainer_job_check_trigger` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:1178-1188`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Can make the job eligible when its other requirements are met
> >   - Condition: ((Duelist condition **and** Battle Thrall Job Check condition) **and** Entertainer Job Check condition)
> > - **[[Civics/civic_eco_warfare|Defenders of Nature]] / [[Civics/civic_warrior_culture|Warrior Culture]] → [[Jobs/entertainer|Entertainer]] · changes output or upkeep** (`exact`) — conditional job block `triggered_planet_modifier` via `entertainer_is_duelist_trigger` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:1308-1317`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Planet effects — Militarist Ethic Attraction: +5% — when Duelist condition **and** (not Gestalt **and** not Pacifist)
> >   - Condition: (Duelist condition **and** (not Gestalt **and** not Pacifist))
> > - **[[Civics/civic_eco_warfare|Defenders of Nature]] / [[Civics/civic_warrior_culture|Warrior Culture]] → [[Jobs/entertainer|Entertainer]] · changes output or upkeep** (`exact`) — conditional job block `triggered_planet_modifier` via `entertainer_is_duelist_trigger`, `is_fanatic_pacifist`, `is_pacifist` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:1318-1327`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Planet effects — Pacifist Ethic Attraction: +5% — when Duelist condition **and** (not Gestalt **and** Pacifist condition)
> >   - Condition: (Duelist condition **and** (not Gestalt **and** Pacifist condition))
> > - **[[Civics/civic_eco_warfare|Defenders of Nature]] / [[Civics/civic_warrior_culture|Warrior Culture]] → [[Jobs/entertainer|Entertainer]] · changes output or upkeep** (`exact`) — conditional job block `resources.upkeep` via `entertainer_is_duelist_trigger` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:1229-1235`](../../common/pop_jobs/02_specialist_jobs_EaC.txt); conditional job block `triggered_planet_modifier` via `entertainer_is_duelist_trigger` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:1291-1297`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Costs 0.5 Alloys; Planet effects — Amenities: -250 — when Duelist condition **and** not Entertainer Is Storm Interpreter
> >   - Condition: (Duelist condition **and** not Entertainer Is Storm Interpreter)
> > - **[[Civics/civic_eco_warfare|Defenders of Nature]] / [[Civics/civic_warrior_culture|Warrior Culture]] → [[Jobs/entertainer|Entertainer]] · changes output or upkeep** (`exact`) — conditional job block `triggered_planet_modifier` via `entertainer_is_duelist_trigger` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:1298-1307`](../../common/pop_jobs/02_specialist_jobs_EaC.txt); conditional job block `triggered_country_modifier` via `entertainer_is_duelist_trigger` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:1346-1354`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Planet effects — Amenities: +100 (scales with Job Amenities modifiers and Warrior Culture councilor level); Empire effects — Naval Cap: +0.2 (scales with Warrior Culture councilor level) — when Duelist condition **and** Councilor: Arbiter of Duels
> >   - Condition: (Duelist condition **and** Councilor: Arbiter of Duels)
> > - **4 civics → [[Jobs/entertainer|Entertainer]] · changes output or upkeep** (`exact`) — conditional job block `resources.upkeep` via `entertainer_is_duelist_trigger`, `entertainer_is_storm_interpreter_trigger`, `is_fanatic_green`, `is_fanatic_industrial`, `is_green`, `is_industrial` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:1249-1255`](../../common/pop_jobs/02_specialist_jobs_EaC.txt); conditional job block `triggered_planet_modifier` via `entertainer_is_duelist_trigger`, `entertainer_is_storm_interpreter_trigger`, `is_fanatic_green`, `is_fanatic_industrial`, `is_green`, `is_industrial` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:1338-1344`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Civics: [[Civics/civic_eco_warfare|Defenders of Nature]], [[Civics/civic_storm_callers|Storm Callers]], [[Civics/civic_storm_callers_megacorp|Storm Influencers]], [[Civics/civic_warrior_culture|Warrior Culture]]
> >   - Interaction: Costs 1 Alloys; Planet effects — Amenities: -350 — when Duelist condition **and** Storm Interpreter condition
> >   - Condition: (Duelist condition **and** Storm Interpreter condition)
> > - **[[Civics/civic_eco_warfare|Defenders of Nature]] / [[Civics/civic_warrior_culture|Warrior Culture]] → [[Jobs/entertainer|Entertainer]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` via `entertainer_is_duelist_trigger` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:1223-1228`](../../common/pop_jobs/02_specialist_jobs_EaC.txt); conditional job block `triggered_country_modifier` via `entertainer_is_duelist_trigger` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:1276-1281`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Produces +0.5 Unity; Empire effects — Naval Cap: +2 — when Duelist condition
> >   - Condition: Duelist condition
> > - **[[Civics/civic_naturalism|Ecotopia]] → [[Jobs/entertainer|Entertainer]] · mentions the job** (`textual`) — localization `civic_tooltip_naturalism_effects` — [`localisation/english/replace/ethic_rebuild_l_english.yml:4480`](../../localisation/english/replace/ethic_rebuild_l_english.yml)
> >   - Interaction: Mentions the job
> > - **[[Civics/civic_storm_callers|Storm Callers]] / [[Civics/civic_storm_callers_megacorp|Storm Influencers]] → [[Jobs/entertainer|Entertainer]] · changes Pop priority** (`exact`) — conditional job block `weight.modifier` via `entertainer_is_storm_interpreter_trigger`, `is_fanatic_green`, `is_fanatic_industrial`, `is_green`, `is_industrial` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:1412-1419`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Multiplies Pop priority by 5 — when (Ecocentrist **or** Industrialist) **and** Storm Interpreter condition
> >   - Condition: ((Ecocentrist **or** Industrialist) **and** Storm Interpreter condition)
> > - **[[Civics/civic_storm_callers|Storm Callers]] / [[Civics/civic_storm_callers_megacorp|Storm Influencers]] → [[Jobs/entertainer|Entertainer]] · changes output or upkeep** (`exact`) — conditional job block `triggered_planet_modifier` via `entertainer_is_storm_interpreter_trigger`, `is_fanatic_green`, `is_fanatic_industrial`, `is_green`, `is_industrial` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:1330-1336`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Planet effects — Amenities: -450 — when not Entertainer Is Duelist **and** Storm Interpreter condition
> >   - Condition: (not Entertainer Is Duelist **and** Storm Interpreter condition)
> > - **[[Civics/civic_storm_callers|Storm Callers]] / [[Civics/civic_storm_callers_megacorp|Storm Influencers]] → [[Jobs/entertainer|Entertainer]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` via `entertainer_is_storm_interpreter_trigger`, `is_fanatic_green`, `is_fanatic_industrial`, `is_green`, `is_industrial` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:1237-1242`](../../common/pop_jobs/02_specialist_jobs_EaC.txt); conditional job block `resources.upkeep` via `entertainer_is_storm_interpreter_trigger`, `is_fanatic_green`, `is_fanatic_industrial`, `is_green`, `is_industrial` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:1243-1248`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Produces +1.5 Unity; Costs 0.5 Consumer Goods — when Storm Interpreter condition
> >   - Condition: Storm Interpreter condition

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
