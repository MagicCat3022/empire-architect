---
entity_type: "civic"
game_id: "civic_eco_warfare"
name: "Defenders of Nature"
aliases:
  - "Defenders of Nature"
  - "Eco Warfare"
source_type: "mod-new"
job_count: 5
job_variant_count: 5
council_position_count: 1
cover: "[[Assets/Icons/Civics/civic_eco_warfare.png]]"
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

# Defenders of Nature

![[Assets/Icons/Civics/civic_eco_warfare.png|112]]

> [!summary] At a glance
> Not only are these people more than ready and capable of defending their ecosystem with guns in their hands, but they also learned to effectively apply advancements in biological sciences to the military.
>
> Organic Ships: Involving biotechnology in military construction allows ships to gain special abilities, such as regeneration of Armor and Hull, and also become more energy efficient. The downside is that those materials are generally more fragile than non-organic alloys.
>
> Military Biomedicine: Army Health is increased.

## Civic effects

Natural Protection: Benefits from Natural Blockers
- Change [[Jobs/entertainer|Entertainers]] into [[Jobs/duelist|Duelists]] on planets with Dangerous Wildlife.
- Each Blocker provides -5% Planetary Bombardment damage.
- Heavy Planetary Blockers provide either additional [[Jobs/foundry|Metallurgists]] OR additional [[Jobs/duelist|Duelists]].
- Rare planetary Blockers and Features (such as Wandering Forest or Titanic Life) also provide appropriate jobs and unique bonuses.

Ranger Overwatch:
- Enables Ecocentric Biologist Job Swaps

Military Biotechnology:
- Minerals upkeep per 100 Alloy Producers -1.
- Food upkeep per 100 Alloy Producers +1.
- Food upkeep per 100 [[Jobs/biotechnologist|Biotechnologists]] +1.
- Alloys produced per 100 [[Jobs/biotechnologist|Biotechnologists]] +0.5.
- The Mercenary Liaison Office Corporate Building generates additional Trade and adds +200 Trader jobs to our Capital.

### Scripted modifiers

- **Army Health:** +0.25
- **Ship Hull Regen Perc:** +0.025
- **Ship Armor Regen Perc:** +0.025
- **Ships Upkeep:** -10%
- **Ship Orbit Upkeep:** -15%
- **Ship Armor:** -5%
- **Ship Hull:** -5%

## Job interactions

### [[Jobs/biologist|Biologist]]

- Planet effects — Amenities: +300 (scales with Job Amenities modifiers)
- Planet effects — Crime: -10; Defense Armies: +2; Empire effects — Naval Cap: +2 — when Ranger condition
- Produces +0.5 Unity

**Job variants**

- [[Jobs/Variants/biologist--ark_gardener|Ark Gardener]] — replaces [[Jobs/biologist|Biologist]]
  - **All of the following must be true:**
    - (Ranger Lodge **or** Conservatory **or** Ark Biosphere **or** Garden Sanctuary **or** ([[Civics/civic_eco_warfare|Defenders of Nature]] **and** Has Eco Blocker condition))
    - Nomadic
- [[Jobs/Variants/biologist--ranger|Ranger]] — replaces [[Jobs/biologist|Biologist]]
  - **All of the following must be true:**
    - (Ranger Lodge **or** Conservatory **or** Ark Biosphere **or** Garden Sanctuary **or** ([[Civics/civic_eco_warfare|Defenders of Nature]] **and** Has Eco Blocker condition))
    - not Nomadic

### [[Jobs/biotechnologist|Biotechnologist]]

- Produces +0.5 Alloys; Costs 1 Food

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

> [!info]- Description-only job references (1)
> - [[Jobs/foundry|Metallurgist]]

## Requirements

### Empire availability

- **Ethics:** not Gestalt Consciousness

### Selection requirements

- **Ethics**
  - **All of the following must be true:**
    - **One of the following must be true:**
      - Militarist
      - Fanatic Militarist
    - **One of the following must be true:**
      - Ecocentrist
      - Fanatic Ecocentrist
- **Origin**
  - **None of the following may be true:**
    - Knights of the Toxic God
    - Shattered Ring
    - Voidforged
    - Void Dwellers
    - Pre-Industrial Age
    - Industrial Age
    - Machine Age
- **Civics**
  - **All of the following must be true:**
    - not [[Civics/civic_void_machines|Ancient Voidforged]]
    - not [[Civics/civic_void_dwellers|Ancient Void Dwellers]]
    - not [[Civics/civic_shattered_ring|Ancient Shattered Ring]]

## Council position

### Quartermaster-General

**Eligible leaders:** Commander

**Per Councilor level**

- **Armies Upkeep:** +2%
- **Army Morale:** +0.05

_Source: [`common/governments/councilors/00_ethics_rebuild_councilors.txt:190-205`](../../common/governments/councilors/00_ethics_rebuild_councilors.txt)_

> [!info]- Technical details and source
> **Game ID:** `civic_eco_warfare`
>
> **Classification:** Mod New
>
> **Effective source:** [`common/governments/civics/EaC_civics.txt:4061-4131`](../../common/governments/civics/EaC_civics.txt)
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_eco_warfare|Defenders of Nature]] → [[Jobs/biologist|Biologist]] · changes output or upkeep** (`exact`) — conditional job block `triggered_planet_modifier` via `biologist_is_ranger_trigger`, `has_eco_blocker` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:502-514`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Planet effects — Amenities: +300 (scales with Job Amenities modifiers)
> >   - Condition: (Ranger condition **and** not ([[Civics/civic_dystopian_society|Oppressive Autocracy]] **or** [[Civics/civic_eco_warfare|Defenders of Nature]]))
> > - **[[Civics/civic_eco_warfare|Defenders of Nature]] → [[Jobs/biologist|Biologist]] · changes output or upkeep** (`exact`) — conditional job block `triggered_planet_modifier` via `biologist_is_ranger_trigger`, `has_eco_blocker` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:551-558`](../../common/pop_jobs/02_specialist_jobs_EaC.txt); conditional job block `triggered_country_modifier` via `biologist_is_ranger_trigger`, `has_eco_blocker` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:560-566`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Planet effects — Crime: -10; Defense Armies: +2; Empire effects — Naval Cap: +2 — when Ranger condition
> >   - Condition: (Ranger condition **and** [[Civics/civic_eco_warfare|Defenders of Nature]])
> > - **[[Civics/civic_eco_warfare|Defenders of Nature]] → [[Jobs/biologist|Biologist]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:449-456`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Produces +0.5 Unity
> >   - Condition: [[Civics/civic_eco_warfare|Defenders of Nature]]
> > - **[[Civics/civic_eco_warfare|Defenders of Nature]] → [[Jobs/biotechnologist|Biotechnologist]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` — [`common/pop_jobs/ethic_rebuild_jobs.txt:3372-3378`](../../common/pop_jobs/ethic_rebuild_jobs.txt); conditional job block `resources.upkeep` — [`common/pop_jobs/ethic_rebuild_jobs.txt:3393-3399`](../../common/pop_jobs/ethic_rebuild_jobs.txt)
> >   - Interaction: Produces +0.5 Alloys; Costs 1 Food
> >   - Condition: [[Civics/civic_eco_warfare|Defenders of Nature]]
> > - **[[Civics/civic_eco_warfare|Defenders of Nature]] → [[Jobs/duelist|Duelist]] · mentions the job** (`textual`) — localization `civic_tooltip_eco_warfare_effects` — [`localisation/english/replace/ethic_rebuild_l_english.yml:4621`](../../localisation/english/replace/ethic_rebuild_l_english.yml)
> >   - Interaction: Mentions the job
> > - **[[Civics/civic_eco_warfare|Defenders of Nature]] → [[Jobs/entertainer|Entertainer]] · changes Pop priority** (`exact`) — conditional job block `weight.modifier` via `entertainer_is_duelist_trigger` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:1403-1410`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Multiplies Pop priority by 5 — when (Militarist **or** Pacifist) **and** Duelist condition
> >   - Condition: ((Militarist **or** Pacifist) **and** Duelist condition)
> > - **[[Civics/civic_eco_warfare|Defenders of Nature]] → [[Jobs/entertainer|Entertainer]] · changes eligibility** (`exact`) — conditional job block `possible` via `battle_thrall_job_check_trigger`, `can_think`, `divinity_right_to_work_job_check_trigger_specialist`, `entertainer_is_duelist_trigger`, `entertainer_job_check_trigger` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:1178-1188`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Can make the job eligible when its other requirements are met
> >   - Condition: ((Duelist condition **and** Battle Thrall Job Check condition) **and** Entertainer Job Check condition)
> > - **[[Civics/civic_eco_warfare|Defenders of Nature]] → [[Jobs/entertainer|Entertainer]] · changes output or upkeep** (`exact`) — conditional job block `resources.upkeep` via `entertainer_is_curator_trigger`, `entertainer_is_duelist_trigger`, `is_curator_empire` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:1215-1221`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Costs 0.5 Alloys — when Curator condition **and** Duelist condition
> >   - Condition: (Curator condition **and** Duelist condition)
> > - **[[Civics/civic_eco_warfare|Defenders of Nature]] → [[Jobs/entertainer|Entertainer]] · changes output or upkeep** (`exact`) — conditional job block `triggered_planet_modifier` via `entertainer_is_duelist_trigger` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:1308-1317`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Planet effects — Militarist Ethic Attraction: +5% — when Duelist condition **and** (not Gestalt **and** not Pacifist)
> >   - Condition: (Duelist condition **and** (not Gestalt **and** not Pacifist))
> > - **[[Civics/civic_eco_warfare|Defenders of Nature]] → [[Jobs/entertainer|Entertainer]] · changes output or upkeep** (`exact`) — conditional job block `triggered_planet_modifier` via `entertainer_is_duelist_trigger`, `is_fanatic_pacifist`, `is_pacifist` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:1318-1327`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Planet effects — Pacifist Ethic Attraction: +5% — when Duelist condition **and** (not Gestalt **and** Pacifist condition)
> >   - Condition: (Duelist condition **and** (not Gestalt **and** Pacifist condition))
> > - **[[Civics/civic_eco_warfare|Defenders of Nature]] → [[Jobs/entertainer|Entertainer]] · changes output or upkeep** (`exact`) — conditional job block `resources.upkeep` via `entertainer_is_duelist_trigger` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:1229-1235`](../../common/pop_jobs/02_specialist_jobs_EaC.txt); conditional job block `triggered_planet_modifier` via `entertainer_is_duelist_trigger` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:1291-1297`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Costs 0.5 Alloys; Planet effects — Amenities: -250 — when Duelist condition **and** not Entertainer Is Storm Interpreter
> >   - Condition: (Duelist condition **and** not Entertainer Is Storm Interpreter)
> > - **[[Civics/civic_eco_warfare|Defenders of Nature]] → [[Jobs/entertainer|Entertainer]] · changes output or upkeep** (`exact`) — conditional job block `triggered_planet_modifier` via `entertainer_is_duelist_trigger` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:1298-1307`](../../common/pop_jobs/02_specialist_jobs_EaC.txt); conditional job block `triggered_country_modifier` via `entertainer_is_duelist_trigger` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:1346-1354`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Planet effects — Amenities: +100 (scales with Job Amenities modifiers and Warrior Culture councilor level); Empire effects — Naval Cap: +0.2 (scales with Warrior Culture councilor level) — when Duelist condition **and** Councilor: Arbiter of Duels
> >   - Condition: (Duelist condition **and** Councilor: Arbiter of Duels)
> > - **[[Civics/civic_eco_warfare|Defenders of Nature]] → [[Jobs/entertainer|Entertainer]] · changes output or upkeep** (`exact`) — conditional job block `resources.upkeep` via `entertainer_is_duelist_trigger`, `entertainer_is_storm_interpreter_trigger`, `is_fanatic_green`, `is_fanatic_industrial`, `is_green`, `is_industrial` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:1249-1255`](../../common/pop_jobs/02_specialist_jobs_EaC.txt); conditional job block `triggered_planet_modifier` via `entertainer_is_duelist_trigger`, `entertainer_is_storm_interpreter_trigger`, `is_fanatic_green`, `is_fanatic_industrial`, `is_green`, `is_industrial` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:1338-1344`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Costs 1 Alloys; Planet effects — Amenities: -350 — when Duelist condition **and** Storm Interpreter condition
> >   - Condition: (Duelist condition **and** Storm Interpreter condition)
> > - **[[Civics/civic_eco_warfare|Defenders of Nature]] → [[Jobs/entertainer|Entertainer]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` via `entertainer_is_duelist_trigger` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:1223-1228`](../../common/pop_jobs/02_specialist_jobs_EaC.txt); conditional job block `triggered_country_modifier` via `entertainer_is_duelist_trigger` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:1276-1281`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Produces +0.5 Unity; Empire effects — Naval Cap: +2 — when Duelist condition
> >   - Condition: Duelist condition
> > - **[[Civics/civic_eco_warfare|Defenders of Nature]] → [[Jobs/foundry|Metallurgist]] · mentions the job** (`textual`) — localization `civic_tooltip_eco_warfare_effects` — [`localisation/english/replace/ethic_rebuild_l_english.yml:4621`](../../localisation/english/replace/ethic_rebuild_l_english.yml)
> >   - Interaction: Mentions the job
> > - **[[Civics/civic_eco_warfare|Defenders of Nature]] → [[Jobs/Variants/biologist--ark_gardener|Ark Gardener]] · is part of the variant condition** (`exact`) — swap trigger via `biologist_is_ranger_trigger`, `has_eco_blocker` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:344-354`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Part of the activation condition: ((Ranger Lodge **or** Conservatory **or** Ark Biosphere **or** Garden Sanctuary **or** ([[Civics/civic_eco_warfare|Defenders of Nature]] **and** Has Eco Blocker condition)) **and** Nomadic)
> >   - Condition: ((Ranger Lodge **or** Conservatory **or** Ark Biosphere **or** Garden Sanctuary **or** ([[Civics/civic_eco_warfare|Defenders of Nature]] **and** Has Eco Blocker condition)) **and** Nomadic)
> > - **[[Civics/civic_eco_warfare|Defenders of Nature]] → [[Jobs/Variants/biologist--ranger|Ranger]] · is part of the variant condition** (`exact`) — swap trigger via `biologist_is_ranger_trigger`, `has_eco_blocker` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:356-366`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Part of the activation condition: ((Ranger Lodge **or** Conservatory **or** Ark Biosphere **or** Garden Sanctuary **or** ([[Civics/civic_eco_warfare|Defenders of Nature]] **and** Has Eco Blocker condition)) **and** not Nomadic)
> >   - Condition: ((Ranger Lodge **or** Conservatory **or** Ark Biosphere **or** Garden Sanctuary **or** ([[Civics/civic_eco_warfare|Defenders of Nature]] **and** Has Eco Blocker condition)) **and** not Nomadic)
> > - **[[Civics/civic_eco_warfare|Defenders of Nature]] → [[Jobs/Variants/entertainer--duelist|Duelist]] · is part of the variant condition** (`exact`) — swap trigger via `entertainer_is_duelist_trigger` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:1104-1114`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Part of the activation condition: (([[Civics/civic_warrior_culture|Warrior Culture]] **or** Zone: Proving Grounds **or** ([[Civics/civic_eco_warfare|Defenders of Nature]] **and** Deposit: Dangerous Wildlife)) **and** not Entertainer Is Storm Interpreter)
> >   - Condition: (([[Civics/civic_warrior_culture|Warrior Culture]] **or** Zone: Proving Grounds **or** ([[Civics/civic_eco_warfare|Defenders of Nature]] **and** Deposit: Dangerous Wildlife)) **and** not Entertainer Is Storm Interpreter)
> > - **[[Civics/civic_eco_warfare|Defenders of Nature]] → [[Jobs/Variants/entertainer--reenactor|Historic Reenactor]] · is part of the variant condition** (`exact`) — swap trigger via `entertainer_is_curator_trigger`, `entertainer_is_duelist_trigger`, `is_curator_empire` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:1152-1163`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Part of the activation condition: (Duelist condition **and** Curator condition)
> >   - Condition: (Duelist condition **and** Curator condition)
> > - **[[Civics/civic_eco_warfare|Defenders of Nature]] → [[Jobs/Variants/entertainer--storm_duelist|Storm Duelist]] · is part of the variant condition** (`exact`) — swap trigger via `entertainer_is_duelist_trigger`, `entertainer_is_storm_interpreter_trigger`, `is_fanatic_green`, `is_fanatic_industrial`, `is_green`, `is_industrial` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:1139-1150`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Part of the activation condition: (Duelist condition **and** Storm Interpreter condition)
> >   - Condition: (Duelist condition **and** Storm Interpreter condition)

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
