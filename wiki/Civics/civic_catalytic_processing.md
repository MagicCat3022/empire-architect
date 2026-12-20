---
entity_type: "civic"
game_id: "civic_catalytic_processing"
name: "Catalytic Processing"
aliases:
  - "Catalytic Processing"
source_type: "vanilla-override"
job_count: 7
job_variant_count: 1
council_position_count: 1
cover: "[[Assets/Icons/Civics/civic_catalytic_processing.png]]"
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

# Catalytic Processing

![[Assets/Icons/Civics/civic_catalytic_processing.png|112]]

> [!summary] At a glance
> By focusing their industrial efforts on catalytic chemistry, this civilization has unlocked the key to using organic materials in the construction of spacebound structures.

## Civic effects

- Starts with Industrial Biotechnology.
- Unlocks Bio-Reactor and Volatile Material Plants as research options.

- Metallurgists are replaced with Catalytic Technicians.
- Industrial Jobs have their Minerals Upkeep replaced with Food Upkeep.

### Scripted modifiers

- **Category Biology Research Speed:** +10%
- **Category Materials Research Speed:** +10%
- **Attunement The Composer Of Strands:** `@civic_attunement1`

## Job interactions

### [[Jobs/artisan|Artisan]]

- Costs 1.5 Food — when Industrial Jobs Are Catalytic condition **and** Carrier Flag: Has Produce Requisitorium **and** Country Uses Consumer Goods condition
- Costs -3 Minerals; Costs 4 Food — when Industrial Jobs Are Catalytic condition **and** Pearl Diver condition
- Produces +1.5 Consumer Goods; Costs 9 Food — when Industrial Jobs Are Catalytic condition

### [[Jobs/chemist|Chemist]]

- Produces +2.5 Volatile Motes; Costs 15 Food — when Catalytic Empire condition

### [[Jobs/gas_refiner|Gas Refiner]]

- Produces +2.5 Exotic Gases; Costs 15 Food — when Catalytic Empire condition

### [[Jobs/giga_birch_ktisma_worker_drone|Ktisma Insula Drone]]

- Costs 1.5 Food — when not Uses Consumer Goods **and** Industrial Jobs Are Catalytic condition
- Costs 1.5 Food — when Country Uses Consumer Goods condition **and** Industrial Jobs Are Catalytic condition
- Costs 1.5 Food — when Industrial Jobs Are Catalytic condition

### [[Jobs/giga_birch_ktisma_worker|Ktisma Insula Worker]]

- Costs 1.5 Food — when Catalytic Empire condition

### [[Jobs/foundry|Metallurgist]]

**Job variants**

- [[Jobs/Variants/foundry--catalytic_technician|Catalytic Technician]] — replaces [[Jobs/foundry|Metallurgist]] when Catalytic Empire condition

### [[Jobs/translucer|Translucer]]

- Produces +2.5 Rare Crystals; Costs 15 Food — when Catalytic Empire condition

> [!info]- Description-only job references (1)
> - [[Jobs/biotechnologist|Biotechnologist]]

## Requirements

### Empire availability

- **Ethics:** not Gestalt Consciousness
- **Authority:** not Corporate

### Selection requirements

- **Origin**
  - **All of the following must be true:**
    - not Calamitous Birth
    - not Pre-Industrial Age
- **Ethics**
  - **None of the following may be true:**
    - Industrialist
    - Fanatic Industrialist
- **Civics:** not [[Civics/civic_corporate_catalytic_processing|Catalytic Recyclers]]
- **Preferred Planet Class:** not Volcanic World

## Council position

### Principal Catalyst

**Eligible leaders:** Scientist

**Per Councilor level**

- **Metallurgists Production:** +2%
- **Chemists Volatile Motes Production:** +1%
- **Food Upkeep:** -1%

_Source: `Ethics and Civics Classic:common/governments/councilors/00_ethics_rebuild_councilors.txt:45-59`_

> [!info]- Technical details and source
> **Game ID:** `civic_catalytic_processing`
>
> **Classification:** Vanilla Override
>
> **Effective source:** `Ethics and Civics Classic:common/governments/civics/EaC_civics.txt:2811-2857`
>
> **Definitions in the playset:** 2 (the file that loads last wins)
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_catalytic_processing|Catalytic Processing]] → [[Jobs/artisan|Artisan]] · changes output or upkeep** (`exact`) — conditional job block `resources.upkeep` via `country_uses_consumer_goods`, `industrial_jobs_are_catalytic_trigger`, `is_catalytic_empire` — `Ethics and Civics Classic:common/pop_jobs/02_specialist_jobs_EaC.txt:2681-2689`
> >   - Interaction: Costs 1.5 Food — when Industrial Jobs Are Catalytic condition **and** Carrier Flag: Has Produce Requisitorium **and** Country Uses Consumer Goods condition
> >   - Condition: (Industrial Jobs Are Catalytic condition **and** Carrier Flag: Has Produce Requisitorium **and** Country Uses Consumer Goods condition)
> > - **[[Civics/civic_catalytic_processing|Catalytic Processing]] → [[Jobs/artisan|Artisan]] · changes output or upkeep** (`exact`) — conditional job block `resources.upkeep` via `artisan_is_pearl_diver_trigger`, `giga_angler_jobs_trigger`, `industrial_jobs_are_catalytic_trigger`, `is_anglers_empire`, `is_catalytic_empire`, `is_wet` — `Ethics and Civics Classic:common/pop_jobs/02_specialist_jobs_EaC.txt:2655-2664`
> >   - Interaction: Costs -3 Minerals; Costs 4 Food — when Industrial Jobs Are Catalytic condition **and** Pearl Diver condition
> >   - Condition: (Industrial Jobs Are Catalytic condition **and** Pearl Diver condition)
> > - **[[Civics/civic_catalytic_processing|Catalytic Processing]] → [[Jobs/artisan|Artisan]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` via `industrial_jobs_are_catalytic_trigger`, `is_catalytic_empire` — `Ethics and Civics Classic:common/pop_jobs/02_specialist_jobs_EaC.txt:2624-2629`; conditional job block `resources.upkeep` via `industrial_jobs_are_catalytic_trigger`, `is_catalytic_empire` — `Ethics and Civics Classic:common/pop_jobs/02_specialist_jobs_EaC.txt:2649-2654`
> >   - Interaction: Produces +1.5 Consumer Goods; Costs 9 Food — when Industrial Jobs Are Catalytic condition
> >   - Condition: Industrial Jobs Are Catalytic condition
> > - **[[Civics/civic_catalytic_processing|Catalytic Processing]] → [[Jobs/biotechnologist|Biotechnologist]] · mentions the job** (`textual`) — localization `civic_tooltip_catalytic_processing_effects` — `Ethics and Civics Classic:localisation/english/replace/ethic_rebuild_l_english.yml:5511`
> >   - Interaction: Mentions the job
> > - **[[Civics/civic_catalytic_processing|Catalytic Processing]] → [[Jobs/chemist|Chemist]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` via `is_catalytic_empire` — `Ethics and Civics Classic:common/pop_jobs/02_specialist_jobs_EaC.txt:1901-1906`; conditional job block `resources.upkeep` via `is_catalytic_empire` — `Ethics and Civics Classic:common/pop_jobs/02_specialist_jobs_EaC.txt:1920-1925`
> >   - Interaction: Produces +2.5 Volatile Motes; Costs 15 Food — when Catalytic Empire condition
> >   - Condition: Catalytic Empire condition
> > - **[[Civics/civic_catalytic_processing|Catalytic Processing]] → [[Jobs/gas_refiner|Gas Refiner]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` via `is_catalytic_empire` — `Ethics and Civics Classic:common/pop_jobs/02_specialist_jobs_EaC.txt:2091-2096`; conditional job block `resources.upkeep` via `is_catalytic_empire` — `Ethics and Civics Classic:common/pop_jobs/02_specialist_jobs_EaC.txt:2110-2115`
> >   - Interaction: Produces +2.5 Exotic Gases; Costs 15 Food — when Catalytic Empire condition
> >   - Condition: Catalytic Empire condition
> > - **[[Civics/civic_catalytic_processing|Catalytic Processing]] → [[Jobs/giga_birch_ktisma_worker|Ktisma Insula Worker]] · changes output or upkeep** (`exact`) — conditional job block `resources.upkeep` via `is_catalytic_empire` — `Gigastructural Engineering & More (4.6):common/pop_jobs/giga_birch.txt:368-374`
> >   - Interaction: Costs 1.5 Food — when Catalytic Empire condition
> >   - Condition: Catalytic Empire condition
> > - **[[Civics/civic_catalytic_processing|Catalytic Processing]] → [[Jobs/giga_birch_ktisma_worker_drone|Ktisma Insula Drone]] · changes output or upkeep** (`exact`) — conditional job block `resources.upkeep` via `industrial_jobs_are_catalytic_trigger`, `is_catalytic_empire` — `Gigastructural Engineering & More (4.6):common/pop_jobs/giga_birch.txt:961-968`
> >   - Interaction: Costs 1.5 Food — when not Uses Consumer Goods **and** Industrial Jobs Are Catalytic condition
> >   - Condition: (not Uses Consumer Goods **and** Industrial Jobs Are Catalytic condition)
> > - **[[Civics/civic_catalytic_processing|Catalytic Processing]] → [[Jobs/giga_birch_ktisma_worker_drone|Ktisma Insula Drone]] · changes output or upkeep** (`exact`) — conditional job block `resources.upkeep` via `country_uses_consumer_goods`, `industrial_jobs_are_catalytic_trigger`, `is_catalytic_empire` — `Gigastructural Engineering & More (4.6):common/pop_jobs/giga_birch.txt:984-991`
> >   - Interaction: Costs 1.5 Food — when Country Uses Consumer Goods condition **and** Industrial Jobs Are Catalytic condition
> >   - Condition: (Country Uses Consumer Goods condition **and** Industrial Jobs Are Catalytic condition)
> > - **[[Civics/civic_catalytic_processing|Catalytic Processing]] → [[Jobs/giga_birch_ktisma_worker_drone|Ktisma Insula Drone]] · changes output or upkeep** (`exact`) — conditional job block `resources.upkeep` via `industrial_jobs_are_catalytic_trigger`, `is_catalytic_empire` — `Gigastructural Engineering & More (4.6):common/pop_jobs/giga_birch.txt:940-945`
> >   - Interaction: Costs 1.5 Food — when Industrial Jobs Are Catalytic condition
> >   - Condition: Industrial Jobs Are Catalytic condition
> > - **[[Civics/civic_catalytic_processing|Catalytic Processing]] → [[Jobs/translucer|Translucer]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` via `is_catalytic_empire` — `Ethics and Civics Classic:common/pop_jobs/02_specialist_jobs_EaC.txt:1993-1998`; conditional job block `resources.upkeep` via `is_catalytic_empire` — `Ethics and Civics Classic:common/pop_jobs/02_specialist_jobs_EaC.txt:2012-2017`
> >   - Interaction: Produces +2.5 Rare Crystals; Costs 15 Food — when Catalytic Empire condition
> >   - Condition: Catalytic Empire condition
> > - **[[Civics/civic_catalytic_processing|Catalytic Processing]] → [[Jobs/Variants/foundry--catalytic_technician|Catalytic Technician]] · is part of the variant condition** (`exact`) — swap trigger via `industrial_jobs_are_catalytic_trigger`, `is_catalytic_empire` — `Ethics and Civics Classic:common/pop_jobs/02_specialist_jobs_EaC.txt:2467-2474`
> >   - Interaction: Part of the activation condition: Catalytic Empire condition
> >   - Condition: Catalytic Empire condition

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
