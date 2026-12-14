---
entity_type: "civic"
game_id: "civic_warrior_culture"
name: "Warrior Culture"
aliases:
  - "Warrior Culture"
source_type: "vanilla-override"
job_count: 4
job_variant_count: 3
council_position_count: 0
cover: "[[Assets/Icons/Civics/civic_warrior_culture.png]]"
cssclasses:
  - "eac-entry"
  - "eac-civic"
tags:
  - "stellaris"
  - "eac-wiki"
  - "civic"
---

<!-- BEGIN GENERATED: eac-wiki -->

[[Home|Home]] › [[Civics/Index|Civics]]

# Warrior Culture

![[Assets/Icons/Civics/civic_warrior_culture.png|112]]

> [!summary] At a glance
> This society has developed a hardy warrior culture, even the leaders are honorbound warriors. Martial prowess and code of duty are valued above all else. During peacetime, warriors take on the lion's share of hard work to protect the weak. While at war, they relish the thrill of a worthy foe.
>
> While Pacifist, gain peaceful bonuses

## Civic effects

-Replaces [[Jobs/entertainer|Entertainer]] Jobs with [[Jobs/Variants/entertainer--duelist|Duelist]] Jobs.
- [[Jobs/duelist|Duelists]] turn Alloys into Unity, Amenities, and Militarist attraction.
- Replaces [[Jobs/xeno_zoo_animal|Conserved Fauna]] Jobs with [[Jobs/xeno_zoo_beast|Gladiatorial Beast]] Jobs.
- Army Damage: +20%
- Army Cost: -20%
- Naval Capacity: +10%
- War Exhaustion Gain: -10%
- The Mercenary Liaison Office Corporate Building generates additional Trade and adds +200 Trader jobs to our Capital.

### Scripted modifiers

- **Commander Cap:** +3

## Job interactions

### [[Jobs/entertainer|Entertainer]]

- Multiplies Pop priority by 5 — when (Militarist **or** Pacifist) **and** Duelist condition
- Can make the job eligible when its other requirements are met
- Costs 0.5 Alloys — when Curator condition **and** Duelist condition
- Planet effects — Militarist Ethic Attraction: +5% — when Duelist condition **and** (not Gestalt **and** not Pacifist)
- Planet effects — Pacifist Ethic Attraction: +5% — when Duelist condition **and** (not Gestalt **and** Pacifist condition)
- Costs 0.5 Alloys; Planet effects — Amenities: -250 — when Duelist condition **and** not Entertainer Is Storm Interpreter
- Planet effects — Amenities: +100 (scales with Job Amenities modifiers and Warrior Culture councilor level); Empire effects — Naval Cap: +0.2 (scales with Warrior Culture councilor level) — when Duelist condition **and** Councilor: Arbiter of Duels
- Costs 1 Alloys; Planet effects — Amenities: -350 — when Duelist condition **and** Storm Interpreter condition
- Produces +0.5 Unity; Empire effects — Naval Cap: +2 — when Duelist condition

**Job variants**

- [[Jobs/Variants/entertainer--duelist|Duelist]] — replaces [[Jobs/entertainer|Entertainer]]
  - **All of the following must be true:**
    - ([[Civics/civic_warrior_culture|Warrior Culture]] **or** Zone: Proving Grounds **or** ([[Civics/civic_eco_warfare|Defenders of Nature]] **and** Deposit: Dangerous Wildlife))
    - not Entertainer Is Storm Interpreter
- [[Jobs/Variants/entertainer--reenactor|Historic Reenactor]] — replaces [[Jobs/entertainer|Entertainer]]
  - **All of the following must be true:**
    - Duelist condition
    - Curator condition
- [[Jobs/Variants/entertainer--storm_duelist|Storm Duelist]] — replaces [[Jobs/entertainer|Entertainer]]
  - **All of the following must be true:**
    - Duelist condition
    - Storm Interpreter condition

> [!info]- Description-only job references (2)
> - [[Jobs/xeno_zoo_animal|Conserved Fauna]]
> - [[Jobs/xeno_zoo_beast|Gladiatorial Beast]]

## Requirements

### Empire availability

- **Ethics:** not Gestalt Consciousness

### Selection requirements

- **Ethics**
  - **One of the following must be true:**
    - Pacifist
    - Militarist
    - Fanatic Militarist
- **Civics**
  - **None of the following may be true:**
    - [[Civics/civic_dystopian_society|Oppressive Autocracy]]
    - [[Civics/civic_pleasure_seekers|Pleasure Seekers]]
    - [[Civics/civic_corporate_hedonism|Corporate Hedonism]]
    - [[Civics/civic_private_military_companies|Private Military Companies]]
    - [[Civics/civic_private_militaries|Private Militaries]]

> [!info]- Technical details and source
> **Game ID:** `civic_warrior_culture`
>
> **Classification:** Vanilla Override
>
> **Effective source:** [`common/governments/civics/EaC_civics.txt:1148-1308`](../../common/governments/civics/EaC_civics.txt)
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_warrior_culture|Warrior Culture]] → [[Jobs/duelist|Duelist]] · mentions the job** (`textual`) — localization `civic_tooltip_warrior_culture_effects` — [`localisation/english/replace/ethic_rebuild_l_english.yml:3430`](../../localisation/english/replace/ethic_rebuild_l_english.yml)
> >   - Interaction: Mentions the job
> > - **[[Civics/civic_warrior_culture|Warrior Culture]] → [[Jobs/entertainer|Entertainer]] · changes Pop priority** (`exact`) — conditional job block `weight.modifier` via `entertainer_is_duelist_trigger` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:1403-1410`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Multiplies Pop priority by 5 — when (Militarist **or** Pacifist) **and** Duelist condition
> >   - Condition: ((Militarist **or** Pacifist) **and** Duelist condition)
> > - **[[Civics/civic_warrior_culture|Warrior Culture]] → [[Jobs/entertainer|Entertainer]] · changes eligibility** (`exact`) — conditional job block `possible` via `battle_thrall_job_check_trigger`, `can_think`, `divinity_right_to_work_job_check_trigger_specialist`, `entertainer_is_duelist_trigger`, `entertainer_job_check_trigger` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:1178-1188`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Can make the job eligible when its other requirements are met
> >   - Condition: ((Duelist condition **and** Battle Thrall Job Check condition) **and** Entertainer Job Check condition)
> > - **[[Civics/civic_warrior_culture|Warrior Culture]] → [[Jobs/entertainer|Entertainer]] · changes output or upkeep** (`exact`) — conditional job block `resources.upkeep` via `entertainer_is_curator_trigger`, `entertainer_is_duelist_trigger`, `is_curator_empire` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:1215-1221`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Costs 0.5 Alloys — when Curator condition **and** Duelist condition
> >   - Condition: (Curator condition **and** Duelist condition)
> > - **[[Civics/civic_warrior_culture|Warrior Culture]] → [[Jobs/entertainer|Entertainer]] · changes output or upkeep** (`exact`) — conditional job block `triggered_planet_modifier` via `entertainer_is_duelist_trigger` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:1308-1317`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Planet effects — Militarist Ethic Attraction: +5% — when Duelist condition **and** (not Gestalt **and** not Pacifist)
> >   - Condition: (Duelist condition **and** (not Gestalt **and** not Pacifist))
> > - **[[Civics/civic_warrior_culture|Warrior Culture]] → [[Jobs/entertainer|Entertainer]] · changes output or upkeep** (`exact`) — conditional job block `triggered_planet_modifier` via `entertainer_is_duelist_trigger`, `is_fanatic_pacifist`, `is_pacifist` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:1318-1327`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Planet effects — Pacifist Ethic Attraction: +5% — when Duelist condition **and** (not Gestalt **and** Pacifist condition)
> >   - Condition: (Duelist condition **and** (not Gestalt **and** Pacifist condition))
> > - **[[Civics/civic_warrior_culture|Warrior Culture]] → [[Jobs/entertainer|Entertainer]] · changes output or upkeep** (`exact`) — conditional job block `resources.upkeep` via `entertainer_is_duelist_trigger` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:1229-1235`](../../common/pop_jobs/02_specialist_jobs_EaC.txt); conditional job block `triggered_planet_modifier` via `entertainer_is_duelist_trigger` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:1291-1297`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Costs 0.5 Alloys; Planet effects — Amenities: -250 — when Duelist condition **and** not Entertainer Is Storm Interpreter
> >   - Condition: (Duelist condition **and** not Entertainer Is Storm Interpreter)
> > - **[[Civics/civic_warrior_culture|Warrior Culture]] → [[Jobs/entertainer|Entertainer]] · changes output or upkeep** (`exact`) — conditional job block `triggered_planet_modifier` via `entertainer_is_duelist_trigger` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:1298-1307`](../../common/pop_jobs/02_specialist_jobs_EaC.txt); conditional job block `triggered_country_modifier` via `entertainer_is_duelist_trigger` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:1346-1354`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Planet effects — Amenities: +100 (scales with Job Amenities modifiers and Warrior Culture councilor level); Empire effects — Naval Cap: +0.2 (scales with Warrior Culture councilor level) — when Duelist condition **and** Councilor: Arbiter of Duels
> >   - Condition: (Duelist condition **and** Councilor: Arbiter of Duels)
> > - **[[Civics/civic_warrior_culture|Warrior Culture]] → [[Jobs/entertainer|Entertainer]] · changes output or upkeep** (`exact`) — conditional job block `resources.upkeep` via `entertainer_is_duelist_trigger`, `entertainer_is_storm_interpreter_trigger`, `is_fanatic_green`, `is_fanatic_industrial`, `is_green`, `is_industrial` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:1249-1255`](../../common/pop_jobs/02_specialist_jobs_EaC.txt); conditional job block `triggered_planet_modifier` via `entertainer_is_duelist_trigger`, `entertainer_is_storm_interpreter_trigger`, `is_fanatic_green`, `is_fanatic_industrial`, `is_green`, `is_industrial` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:1338-1344`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Costs 1 Alloys; Planet effects — Amenities: -350 — when Duelist condition **and** Storm Interpreter condition
> >   - Condition: (Duelist condition **and** Storm Interpreter condition)
> > - **[[Civics/civic_warrior_culture|Warrior Culture]] → [[Jobs/entertainer|Entertainer]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` via `entertainer_is_duelist_trigger` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:1223-1228`](../../common/pop_jobs/02_specialist_jobs_EaC.txt); conditional job block `triggered_country_modifier` via `entertainer_is_duelist_trigger` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:1276-1281`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Produces +0.5 Unity; Empire effects — Naval Cap: +2 — when Duelist condition
> >   - Condition: Duelist condition
> > - **[[Civics/civic_warrior_culture|Warrior Culture]] → [[Jobs/xeno_zoo_animal|Conserved Fauna]] · mentions the job** (`textual`) — localization `civic_tooltip_warrior_culture_effects` — [`localisation/english/replace/ethic_rebuild_l_english.yml:3430`](../../localisation/english/replace/ethic_rebuild_l_english.yml)
> >   - Interaction: Mentions the job
> > - **[[Civics/civic_warrior_culture|Warrior Culture]] → [[Jobs/xeno_zoo_beast|Gladiatorial Beast]] · mentions the job** (`textual`) — localization `civic_tooltip_warrior_culture_effects` — [`localisation/english/replace/ethic_rebuild_l_english.yml:3430`](../../localisation/english/replace/ethic_rebuild_l_english.yml)
> >   - Interaction: Mentions the job
> > - **[[Civics/civic_warrior_culture|Warrior Culture]] → [[Jobs/Variants/entertainer--duelist|Duelist]] · is part of the variant condition** (`exact`) — swap trigger via `entertainer_is_duelist_trigger` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:1104-1114`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Part of the activation condition: (([[Civics/civic_warrior_culture|Warrior Culture]] **or** Zone: Proving Grounds **or** ([[Civics/civic_eco_warfare|Defenders of Nature]] **and** Deposit: Dangerous Wildlife)) **and** not Entertainer Is Storm Interpreter)
> >   - Condition: (([[Civics/civic_warrior_culture|Warrior Culture]] **or** Zone: Proving Grounds **or** ([[Civics/civic_eco_warfare|Defenders of Nature]] **and** Deposit: Dangerous Wildlife)) **and** not Entertainer Is Storm Interpreter)
> > - **[[Civics/civic_warrior_culture|Warrior Culture]] → [[Jobs/Variants/entertainer--reenactor|Historic Reenactor]] · is part of the variant condition** (`exact`) — swap trigger via `entertainer_is_curator_trigger`, `entertainer_is_duelist_trigger`, `is_curator_empire` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:1152-1163`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Part of the activation condition: (Duelist condition **and** Curator condition)
> >   - Condition: (Duelist condition **and** Curator condition)
> > - **[[Civics/civic_warrior_culture|Warrior Culture]] → [[Jobs/Variants/entertainer--storm_duelist|Storm Duelist]] · is part of the variant condition** (`exact`) — swap trigger via `entertainer_is_duelist_trigger`, `entertainer_is_storm_interpreter_trigger`, `is_fanatic_green`, `is_fanatic_industrial`, `is_green`, `is_industrial` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:1139-1150`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Part of the activation condition: (Duelist condition **and** Storm Interpreter condition)
> >   - Condition: (Duelist condition **and** Storm Interpreter condition)

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
