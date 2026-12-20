---
entity_type: "civic"
game_id: "civic_corporate_machine_anglers"
name: "Maritime Robotics"
aliases:
  - "Corporate Machine Anglers"
  - "Maritime Robotics"
source_type: "vanilla-override"
job_count: 3
job_variant_count: 4
council_position_count: 1
cover: "[[Assets/Icons/Civics/civic_corporate_machine_anglers.png]]"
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

# Maritime Robotics

![[Assets/Icons/Civics/civic_corporate_machine_anglers.png|112]]

> [!summary] At a glance
> This mechanical society is engineered for seamless operation in diverse aquatic environments and excels in crafting unparalleled marine infrastructure to drive its economy.

## Civic effects

- On Ocean Worlds, Agriculture Districts are uncapped.
- On Wet worlds:
  - Agriculture Districts have the Aquaculture Specialization
  - Farmers are converted into Anglers
  - Artisans are converted into Pearl Divers

## Job interactions

### [[Jobs/artisan|Artisan]]

- Costs -2 Minerals; Costs 3 Food — when not Industrial Jobs Are Catalytic **and** Pearl Diver condition
- Planet effects — Amenities: +200 (scales with Job Amenities modifiers)
- Costs -3 Minerals; Costs 4 Food — when Industrial Jobs Are Catalytic condition **and** Pearl Diver condition
- Produces +2 Trade — when Pearl Diver condition

**Job variants**

- [[Jobs/Variants/artisan--pearl_crafter|Pearl Crafter]] — replaces [[Jobs/artisan|Artisan]]
  - **All of the following must be true:**
    - Artificer condition
    - Pearl Diver condition
- [[Jobs/Variants/artisan--pearl_diver|Pearl Diver]] — replaces [[Jobs/artisan|Artisan]]
  - **One of the following must be true:**
    - (Anglers Empire condition **and** Wet condition)
    - Giga Angler Jobs condition

### [[Jobs/farmer|Farmer]]

- Planet effects — Amenities: -100 (scales with Job Amenities modifiers) — when Angler condition **and** Modifier: Resort World
- Produces +2 Trade — when Angler condition
- Provided through **Coastal Hamlets** (-25 jobs)
- Provided through **Aquaculture** (-25 jobs)

**Job variants**

- [[Jobs/Variants/farmer--angler|Angler]] — replaces [[Jobs/farmer|Farmer]]
  - **All of the following must be true:**
    - ((Anglers Empire condition **and** Wet condition) **or** Giga Angler Jobs condition)
    - not Modifier: Resort World
- [[Jobs/Variants/farmer--angler_tourist|Angler Tourist]] — replaces [[Jobs/farmer|Farmer]]
  - **All of the following must be true:**
    - ((Anglers Empire condition **and** Wet condition) **or** Giga Angler Jobs condition)
    - Modifier: Resort World

### [[Jobs/resort_worker|Resort Worker]]

- Provided through **Coastal Hamlets** (+25 jobs)
- Provided through **Aquaculture** (+25 jobs)

## Requirements

### Empire availability

- not Nomadic
- **One of the following must be true:**
  - Corporate
  - [[Civics/civic_galactic_sovereign_megacorp|Corporate Sovereign]]
- **Species Archetype:** Machine

### Selection requirements

- not Nomadic
- **Species Archetype:** Machine
- **Origin**
  - **None of the following may be true:**
    - Post-Apocalyptic
    - Shattered Ring
    - Void Dwellers
- **Civics**
  - **All of the following must be true:**
    - not [[Civics/civic_void_dwellers|Ancient Void Dwellers]]
    - not [[Civics/civic_shattered_ring|Ancient Shattered Ring]]
    - not [[Civics/civic_tankbound|Tankbound]]
- **Preferred Planet Class:** not Volcanic World

## Council position

### Chief Marine Officer

**Eligible leaders:** Official

**Per Councilor level**

- **Farmers Trade Production:** +2%
- **Artisans Trade Production:** +2%

_Source: `vanilla:common/governments/councilors/00_councilors.txt:1367-1380`_

## Alternate versions

- [[Civics/civic_machine_anglers|Marine Machines]]

> [!info]- Technical details and source
> **Game ID:** `civic_corporate_machine_anglers`
>
> **Classification:** Vanilla Override
>
> **Effective source:** `Ethics and Civics Classic:common/governments/civics/EaC_civics.txt:8029-8111`
>
> **Definitions in the playset:** 2 (the file that loads last wins)
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_corporate_machine_anglers|Maritime Robotics]] → [[Jobs/artisan|Artisan]] · changes output or upkeep** (`exact`) — conditional job block `resources.upkeep` via `artisan_is_pearl_diver_trigger`, `giga_angler_jobs_trigger`, `is_anglers_empire`, `is_wet` — `Ethics and Civics Classic:common/pop_jobs/02_specialist_jobs_EaC.txt:2638-2647`
> >   - Interaction: Costs -2 Minerals; Costs 3 Food — when not Industrial Jobs Are Catalytic **and** Pearl Diver condition
> >   - Condition: (not Industrial Jobs Are Catalytic **and** Pearl Diver condition)
> > - **[[Civics/civic_corporate_machine_anglers|Maritime Robotics]] → [[Jobs/artisan|Artisan]] · changes output or upkeep** (`exact`) — conditional job block `triggered_planet_modifier` via `artisan_is_pearl_diver_trigger`, `giga_angler_jobs_trigger`, `is_anglers_empire`, `is_wet` — `Ethics and Civics Classic:common/pop_jobs/02_specialist_jobs_EaC.txt:2750-2762`
> >   - Interaction: Planet effects — Amenities: +200 (scales with Job Amenities modifiers)
> >   - Condition: (Pearl Diver condition **and** ([[Civics/civic_agrarian_idyll|Agrarian Idyll]] **and** not [[Civics/civic_dystopian_society|Oppressive Autocracy]]))
> > - **[[Civics/civic_corporate_machine_anglers|Maritime Robotics]] → [[Jobs/artisan|Artisan]] · changes output or upkeep** (`exact`) — conditional job block `resources.upkeep` via `artisan_is_pearl_diver_trigger`, `giga_angler_jobs_trigger`, `industrial_jobs_are_catalytic_trigger`, `is_anglers_empire`, `is_catalytic_empire`, `is_wet` — `Ethics and Civics Classic:common/pop_jobs/02_specialist_jobs_EaC.txt:2655-2664`
> >   - Interaction: Costs -3 Minerals; Costs 4 Food — when Industrial Jobs Are Catalytic condition **and** Pearl Diver condition
> >   - Condition: (Industrial Jobs Are Catalytic condition **and** Pearl Diver condition)
> > - **[[Civics/civic_corporate_machine_anglers|Maritime Robotics]] → [[Jobs/artisan|Artisan]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` via `artisan_is_pearl_diver_trigger`, `giga_angler_jobs_trigger`, `is_anglers_empire`, `is_wet` — `Ethics and Civics Classic:common/pop_jobs/02_specialist_jobs_EaC.txt:2615-2622`
> >   - Interaction: Produces +2 Trade — when Pearl Diver condition
> >   - Condition: Pearl Diver condition
> > - **[[Civics/civic_corporate_machine_anglers|Maritime Robotics]] → [[Jobs/farmer|Farmer]] · changes output or upkeep** (`exact`) — conditional job block `triggered_planet_modifier` via `farmer_is_angler_trigger`, `giga_angler_jobs_trigger`, `is_anglers_empire`, `is_wet` — `Ethics and Civics Classic:common/pop_jobs/03_worker_jobs_EaC.txt:567-575`
> >   - Interaction: Planet effects — Amenities: -100 (scales with Job Amenities modifiers) — when Angler condition **and** Modifier: Resort World
> >   - Condition: (Angler condition **and** Modifier: Resort World)
> > - **[[Civics/civic_corporate_machine_anglers|Maritime Robotics]] → [[Jobs/farmer|Farmer]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` via `farmer_is_angler_trigger`, `giga_angler_jobs_trigger`, `is_anglers_empire`, `is_wet` — `Ethics and Civics Classic:common/pop_jobs/03_worker_jobs_EaC.txt:488-495`
> >   - Interaction: Produces +2 Trade — when Angler condition
> >   - Condition: Angler condition
> > - **[[Civics/civic_corporate_machine_anglers|Maritime Robotics]] → [[Jobs/farmer|Farmer]] · provides jobs through a structure** (`derived`) — structure availability in `zone_agrarian_anglers` (scripted triggers followed) — `Ethics and Civics Classic:common/zones/ethic_rebuild_zones.txt:2040`
> >   - Interaction: Provided through **Coastal Hamlets** (-25 jobs)
> >   - Condition: (([[Civics/civic_agrarian_idyll|Agrarian Idyll]] **and** Anglers Empire condition) **and** Wet condition)
> > - **[[Civics/civic_corporate_machine_anglers|Maritime Robotics]] → [[Jobs/farmer|Farmer]] · provides jobs through a structure** (`derived`) — structure availability in `zone_anglers` (scripted triggers followed) — `Ethics and Civics Classic:common/zones/ethic_rebuild_zones.txt:1577`
> >   - Interaction: Provided through **Aquaculture** (-25 jobs)
> >   - Condition: ((Anglers Empire condition **or** Modifier: Ocean Paradise **or** Modifier: Ocean Paradise) **and** Wet condition)
> > - **[[Civics/civic_corporate_machine_anglers|Maritime Robotics]] → [[Jobs/resort_worker|Resort Worker]] · provides jobs through a structure** (`derived`) — structure availability in `zone_agrarian_anglers` (scripted triggers followed) — `Ethics and Civics Classic:common/zones/ethic_rebuild_zones.txt:2041`
> >   - Interaction: Provided through **Coastal Hamlets** (+25 jobs)
> >   - Condition: (([[Civics/civic_agrarian_idyll|Agrarian Idyll]] **and** Anglers Empire condition) **and** Wet condition)
> > - **[[Civics/civic_corporate_machine_anglers|Maritime Robotics]] → [[Jobs/resort_worker|Resort Worker]] · provides jobs through a structure** (`derived`) — structure availability in `zone_anglers` (scripted triggers followed) — `Ethics and Civics Classic:common/zones/ethic_rebuild_zones.txt:1578`
> >   - Interaction: Provided through **Aquaculture** (+25 jobs)
> >   - Condition: ((Anglers Empire condition **or** Modifier: Ocean Paradise **or** Modifier: Ocean Paradise) **and** Wet condition)
> > - **[[Civics/civic_corporate_machine_anglers|Maritime Robotics]] → [[Jobs/Variants/artisan--pearl_crafter|Pearl Crafter]] · is part of the variant condition** (`exact`) — swap trigger via `artisan_is_artificer_trigger`, `artisan_is_pearl_diver_trigger`, `giga_angler_jobs_trigger`, `is_anglers_empire`, `is_crafter_empire`, `is_wet` — `Ethics and Civics Classic:common/pop_jobs/02_specialist_jobs_EaC.txt:2563-2573`
> >   - Interaction: Part of the activation condition: (Artificer condition **and** Pearl Diver condition)
> >   - Condition: (Artificer condition **and** Pearl Diver condition)
> > - **[[Civics/civic_corporate_machine_anglers|Maritime Robotics]] → [[Jobs/Variants/artisan--pearl_diver|Pearl Diver]] · is part of the variant condition** (`exact`) — swap trigger via `artisan_is_pearl_diver_trigger`, `giga_angler_jobs_trigger`, `is_anglers_empire`, `is_wet` — `Ethics and Civics Classic:common/pop_jobs/02_specialist_jobs_EaC.txt:2553-2562`
> >   - Interaction: Part of the activation condition: ((Anglers Empire condition **and** Wet condition) **or** Giga Angler Jobs condition)
> >   - Condition: ((Anglers Empire condition **and** Wet condition) **or** Giga Angler Jobs condition)
> > - **[[Civics/civic_corporate_machine_anglers|Maritime Robotics]] → [[Jobs/Variants/farmer--angler|Angler]] · is part of the variant condition** (`exact`) — swap trigger via `farmer_is_angler_trigger`, `giga_angler_jobs_trigger`, `is_anglers_empire`, `is_wet` — `Ethics and Civics Classic:common/pop_jobs/03_worker_jobs_EaC.txt:434-443`
> >   - Interaction: Part of the activation condition: (((Anglers Empire condition **and** Wet condition) **or** Giga Angler Jobs condition) **and** not Modifier: Resort World)
> >   - Condition: (((Anglers Empire condition **and** Wet condition) **or** Giga Angler Jobs condition) **and** not Modifier: Resort World)
> > - **[[Civics/civic_corporate_machine_anglers|Maritime Robotics]] → [[Jobs/Variants/farmer--angler_tourist|Angler Tourist]] · is part of the variant condition** (`exact`) — swap trigger via `farmer_is_angler_trigger`, `giga_angler_jobs_trigger`, `is_anglers_empire`, `is_wet` — `Ethics and Civics Classic:common/pop_jobs/03_worker_jobs_EaC.txt:444-454`
> >   - Interaction: Part of the activation condition: (((Anglers Empire condition **and** Wet condition) **or** Giga Angler Jobs condition) **and** Modifier: Resort World)
> >   - Condition: (((Anglers Empire condition **and** Wet condition) **or** Giga Angler Jobs condition) **and** Modifier: Resort World)

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
