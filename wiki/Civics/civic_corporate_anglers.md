---
entity_type: "civic"
game_id: "civic_corporate_anglers"
name: "Trawling Operations"
aliases:
  - "Corporate Anglers"
  - "Trawling Operations"
source_type: "vanilla-override"
job_count: 3
job_variant_count: 4
council_position_count: 0
cover: "[[Assets/Icons/Civics/civic_corporate_anglers.png]]"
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

# Trawling Operations

![[Assets/Icons/Civics/civic_corporate_anglers.png|112]]

> [!summary] At a glance
> This society is well-adapted to an aquatic environment, using the bounty of the sea to fuel its economy.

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
  - **All of the following must be true:**
    - Anglers Empire condition
    - Wet condition

### [[Jobs/farmer|Farmer]]

- Planet effects — Amenities: -100 (scales with Job Amenities modifiers) — when Angler condition **and** Modifier: Resort World
- Produces +2 Trade — when Angler condition
- Provided through **Coastal Hamlets** (-25 jobs)
- Provided through **Aquaculture** (-25 jobs)

**Job variants**

- [[Jobs/Variants/farmer--angler|Angler]] — replaces [[Jobs/farmer|Farmer]]
  - **All of the following must be true:**
    - (Anglers Empire condition **and** Wet condition)
    - not Modifier: Resort World
- [[Jobs/Variants/farmer--angler_tourist|Angler Tourist]] — replaces [[Jobs/farmer|Farmer]]
  - **All of the following must be true:**
    - (Anglers Empire condition **and** Wet condition)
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
- **Species Archetype:** not Machine

### Selection requirements

- **Species Archetype:** not Machine
- **Origin**
  - **None of the following may be true:**
    - Post-Apocalyptic
    - Radioactive Rovers
    - Voidforged
    - Void Dwellers
    - Shattered Ring
- **Civics**
  - **All of the following must be true:**
    - not [[Civics/civic_void_machines|Ancient Voidforged]]
    - not [[Civics/civic_void_dwellers|Ancient Void Dwellers]]
    - not [[Civics/civic_shattered_ring|Ancient Shattered Ring]]
    - **None of the following may be true:**
      - [[Civics/civic_anglers|Anglers]]
      - [[Civics/civic_tankbound|Tankbound]]
      - [[Civics/civic_tankbound_corporate|Corporate Thinktank]]

## Alternate versions

- [[Civics/civic_anglers|Anglers]]

> [!info]- Technical details and source
> **Game ID:** `civic_corporate_anglers`
>
> **Classification:** Vanilla Override
>
> **Effective source:** [`common/governments/civics/EaC_civics.txt:7949-8026`](../../common/governments/civics/EaC_civics.txt)
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_corporate_anglers|Trawling Operations]] → [[Jobs/artisan|Artisan]] · changes output or upkeep** (`exact`) — conditional job block `resources.upkeep` via `artisan_is_pearl_diver_trigger`, `is_anglers_empire`, `is_wet` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:2639-2648`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Costs -2 Minerals; Costs 3 Food — when not Industrial Jobs Are Catalytic **and** Pearl Diver condition
> >   - Condition: (not Industrial Jobs Are Catalytic **and** Pearl Diver condition)
> > - **[[Civics/civic_corporate_anglers|Trawling Operations]] → [[Jobs/artisan|Artisan]] · changes output or upkeep** (`exact`) — conditional job block `triggered_planet_modifier` via `artisan_is_pearl_diver_trigger`, `is_anglers_empire`, `is_wet` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:2751-2763`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Planet effects — Amenities: +200 (scales with Job Amenities modifiers)
> >   - Condition: (Pearl Diver condition **and** ([[Civics/civic_agrarian_idyll|Agrarian Idyll]] **and** not [[Civics/civic_dystopian_society|Oppressive Autocracy]]))
> > - **[[Civics/civic_corporate_anglers|Trawling Operations]] → [[Jobs/artisan|Artisan]] · changes output or upkeep** (`exact`) — conditional job block `resources.upkeep` via `artisan_is_pearl_diver_trigger`, `industrial_jobs_are_catalytic_trigger`, `is_anglers_empire`, `is_catalytic_empire`, `is_wet` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:2656-2665`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Costs -3 Minerals; Costs 4 Food — when Industrial Jobs Are Catalytic condition **and** Pearl Diver condition
> >   - Condition: (Industrial Jobs Are Catalytic condition **and** Pearl Diver condition)
> > - **[[Civics/civic_corporate_anglers|Trawling Operations]] → [[Jobs/artisan|Artisan]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` via `artisan_is_pearl_diver_trigger`, `is_anglers_empire`, `is_wet` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:2616-2623`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Produces +2 Trade — when Pearl Diver condition
> >   - Condition: Pearl Diver condition
> > - **[[Civics/civic_corporate_anglers|Trawling Operations]] → [[Jobs/farmer|Farmer]] · changes output or upkeep** (`exact`) — conditional job block `triggered_planet_modifier` via `farmer_is_angler_trigger`, `is_anglers_empire`, `is_wet` — [`common/pop_jobs/03_worker_jobs_EaC.txt:567-575`](../../common/pop_jobs/03_worker_jobs_EaC.txt)
> >   - Interaction: Planet effects — Amenities: -100 (scales with Job Amenities modifiers) — when Angler condition **and** Modifier: Resort World
> >   - Condition: (Angler condition **and** Modifier: Resort World)
> > - **[[Civics/civic_corporate_anglers|Trawling Operations]] → [[Jobs/farmer|Farmer]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` via `farmer_is_angler_trigger`, `is_anglers_empire`, `is_wet` — [`common/pop_jobs/03_worker_jobs_EaC.txt:488-495`](../../common/pop_jobs/03_worker_jobs_EaC.txt)
> >   - Interaction: Produces +2 Trade — when Angler condition
> >   - Condition: Angler condition
> > - **[[Civics/civic_corporate_anglers|Trawling Operations]] → [[Jobs/farmer|Farmer]] · provides jobs through a structure** (`derived`) — structure availability in `zone_agrarian_anglers` (scripted triggers followed) — [`common/zones/ethic_rebuild_zones.txt:2040`](../../common/zones/ethic_rebuild_zones.txt)
> >   - Interaction: Provided through **Coastal Hamlets** (-25 jobs)
> >   - Condition: (([[Civics/civic_agrarian_idyll|Agrarian Idyll]] **and** Anglers Empire condition) **and** Wet condition)
> > - **[[Civics/civic_corporate_anglers|Trawling Operations]] → [[Jobs/farmer|Farmer]] · provides jobs through a structure** (`derived`) — structure availability in `zone_anglers` (scripted triggers followed) — [`common/zones/ethic_rebuild_zones.txt:1577`](../../common/zones/ethic_rebuild_zones.txt)
> >   - Interaction: Provided through **Aquaculture** (-25 jobs)
> >   - Condition: ((Anglers Empire condition **or** Modifier: Ocean Paradise **or** Modifier: Ocean Paradise) **and** Wet condition)
> > - **[[Civics/civic_corporate_anglers|Trawling Operations]] → [[Jobs/resort_worker|Resort Worker]] · provides jobs through a structure** (`derived`) — structure availability in `zone_agrarian_anglers` (scripted triggers followed) — [`common/zones/ethic_rebuild_zones.txt:2041`](../../common/zones/ethic_rebuild_zones.txt)
> >   - Interaction: Provided through **Coastal Hamlets** (+25 jobs)
> >   - Condition: (([[Civics/civic_agrarian_idyll|Agrarian Idyll]] **and** Anglers Empire condition) **and** Wet condition)
> > - **[[Civics/civic_corporate_anglers|Trawling Operations]] → [[Jobs/resort_worker|Resort Worker]] · provides jobs through a structure** (`derived`) — structure availability in `zone_anglers` (scripted triggers followed) — [`common/zones/ethic_rebuild_zones.txt:1578`](../../common/zones/ethic_rebuild_zones.txt)
> >   - Interaction: Provided through **Aquaculture** (+25 jobs)
> >   - Condition: ((Anglers Empire condition **or** Modifier: Ocean Paradise **or** Modifier: Ocean Paradise) **and** Wet condition)
> > - **[[Civics/civic_corporate_anglers|Trawling Operations]] → [[Jobs/Variants/artisan--pearl_crafter|Pearl Crafter]] · is part of the variant condition** (`exact`) — swap trigger via `artisan_is_artificer_trigger`, `artisan_is_pearl_diver_trigger`, `is_anglers_empire`, `is_crafter_empire`, `is_wet` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:2564-2574`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Part of the activation condition: (Artificer condition **and** Pearl Diver condition)
> >   - Condition: (Artificer condition **and** Pearl Diver condition)
> > - **[[Civics/civic_corporate_anglers|Trawling Operations]] → [[Jobs/Variants/artisan--pearl_diver|Pearl Diver]] · is part of the variant condition** (`exact`) — swap trigger via `artisan_is_pearl_diver_trigger`, `is_anglers_empire`, `is_wet` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:2554-2563`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Part of the activation condition: (Anglers Empire condition **and** Wet condition)
> >   - Condition: (Anglers Empire condition **and** Wet condition)
> > - **[[Civics/civic_corporate_anglers|Trawling Operations]] → [[Jobs/Variants/farmer--angler|Angler]] · is part of the variant condition** (`exact`) — swap trigger via `farmer_is_angler_trigger`, `is_anglers_empire`, `is_wet` — [`common/pop_jobs/03_worker_jobs_EaC.txt:434-443`](../../common/pop_jobs/03_worker_jobs_EaC.txt)
> >   - Interaction: Part of the activation condition: ((Anglers Empire condition **and** Wet condition) **and** not Modifier: Resort World)
> >   - Condition: ((Anglers Empire condition **and** Wet condition) **and** not Modifier: Resort World)
> > - **[[Civics/civic_corporate_anglers|Trawling Operations]] → [[Jobs/Variants/farmer--angler_tourist|Angler Tourist]] · is part of the variant condition** (`exact`) — swap trigger via `farmer_is_angler_trigger`, `is_anglers_empire`, `is_wet` — [`common/pop_jobs/03_worker_jobs_EaC.txt:444-454`](../../common/pop_jobs/03_worker_jobs_EaC.txt)
> >   - Interaction: Part of the activation condition: ((Anglers Empire condition **and** Wet condition) **and** Modifier: Resort World)
> >   - Condition: ((Anglers Empire condition **and** Wet condition) **and** Modifier: Resort World)

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
