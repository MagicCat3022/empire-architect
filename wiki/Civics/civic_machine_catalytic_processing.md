---
entity_type: "civic"
game_id: "civic_machine_catalytic_processing"
name: "Organic Retrofitting"
aliases:
  - "Machine Catalytic Processing"
  - "Organic Retrofitting"
source_type: "vanilla-override"
job_count: 8
job_variant_count: 1
council_position_count: 0
cover: "[[Assets/Icons/Civics/civic_machine_catalytic_processing.png]]"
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

# Organic Retrofitting

![[Assets/Icons/Civics/civic_machine_catalytic_processing.png|112]]

> [!summary] At a glance
> The Machine Intelligence reprocesses redundant organic matter into advanced resources suitable for spacebound structures.

## Civic effects

- Starts with Industrial Biotechnology.
- Unlocks Bio-Reactor and Volatile Material Plants as research options.
- [[Jobs/fabricator|Fabricators]] are replaced with Catalytic Drones.
- Industrial Jobs have their Minerals Upkeep replaced with Food Upkeep.

### Scripted modifiers

- **Councilor Gestalt Cognitive Exp Gain:** `@gestalt_civic_node_xp_rate`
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

> [!info]- Description-only job references (2)
> - [[Jobs/biotechnologist|Biotechnologist]]
> - [[Jobs/fabricator|Fabricator]]

## Requirements

### Empire availability

- **Authority:** Machine Intelligence

### Selection requirements

- **Origin**
  - **All of the following must be true:**
    - not Resource Consolidation
    - **None of the following may be true:**
      - Pre-Industrial Age
      - Industrial Age
      - Machine Age

> [!info]- Technical details and source
> **Game ID:** `civic_machine_catalytic_processing`
>
> **Classification:** Vanilla Override
>
> **Effective source:** `Ethics and Civics Classic:common/governments/civics/EaC_gestalt_civics.txt:1689-1717`
>
> **Definitions in the playset:** 2 (the file that loads last wins)
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_machine_catalytic_processing|Organic Retrofitting]] → [[Jobs/artisan|Artisan]] · changes output or upkeep** (`exact`) — conditional job block `resources.upkeep` via `country_uses_consumer_goods`, `industrial_jobs_are_catalytic_trigger`, `is_catalytic_empire` — `Ethics and Civics Classic:common/pop_jobs/02_specialist_jobs_EaC.txt:2681-2689`
> >   - Interaction: Costs 1.5 Food — when Industrial Jobs Are Catalytic condition **and** Carrier Flag: Has Produce Requisitorium **and** Country Uses Consumer Goods condition
> >   - Condition: (Industrial Jobs Are Catalytic condition **and** Carrier Flag: Has Produce Requisitorium **and** Country Uses Consumer Goods condition)
> > - **[[Civics/civic_machine_catalytic_processing|Organic Retrofitting]] → [[Jobs/artisan|Artisan]] · changes output or upkeep** (`exact`) — conditional job block `resources.upkeep` via `artisan_is_pearl_diver_trigger`, `giga_angler_jobs_trigger`, `industrial_jobs_are_catalytic_trigger`, `is_anglers_empire`, `is_catalytic_empire`, `is_wet` — `Ethics and Civics Classic:common/pop_jobs/02_specialist_jobs_EaC.txt:2655-2664`
> >   - Interaction: Costs -3 Minerals; Costs 4 Food — when Industrial Jobs Are Catalytic condition **and** Pearl Diver condition
> >   - Condition: (Industrial Jobs Are Catalytic condition **and** Pearl Diver condition)
> > - **[[Civics/civic_machine_catalytic_processing|Organic Retrofitting]] → [[Jobs/artisan|Artisan]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` via `industrial_jobs_are_catalytic_trigger`, `is_catalytic_empire` — `Ethics and Civics Classic:common/pop_jobs/02_specialist_jobs_EaC.txt:2624-2629`; conditional job block `resources.upkeep` via `industrial_jobs_are_catalytic_trigger`, `is_catalytic_empire` — `Ethics and Civics Classic:common/pop_jobs/02_specialist_jobs_EaC.txt:2649-2654`
> >   - Interaction: Produces +1.5 Consumer Goods; Costs 9 Food — when Industrial Jobs Are Catalytic condition
> >   - Condition: Industrial Jobs Are Catalytic condition
> > - **[[Civics/civic_machine_catalytic_processing|Organic Retrofitting]] → [[Jobs/biotechnologist|Biotechnologist]] · mentions the job** (`textual`) — localization `civic_tooltip_machine_catalytic_processing_effects` — `Ethics and Civics Classic:localisation/english/replace/ethic_rebuild_l_english.yml:5527`
> >   - Interaction: Mentions the job
> > - **[[Civics/civic_machine_catalytic_processing|Organic Retrofitting]] → [[Jobs/chemist|Chemist]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` via `is_catalytic_empire` — `Ethics and Civics Classic:common/pop_jobs/02_specialist_jobs_EaC.txt:1901-1906`; conditional job block `resources.upkeep` via `is_catalytic_empire` — `Ethics and Civics Classic:common/pop_jobs/02_specialist_jobs_EaC.txt:1920-1925`
> >   - Interaction: Produces +2.5 Volatile Motes; Costs 15 Food — when Catalytic Empire condition
> >   - Condition: Catalytic Empire condition
> > - **[[Civics/civic_machine_catalytic_processing|Organic Retrofitting]] → [[Jobs/fabricator|Fabricator]] · mentions the job** (`textual`) — localization `civic_tooltip_machine_catalytic_processing_effects` — `Ethics and Civics Classic:localisation/english/replace/ethic_rebuild_l_english.yml:5527`
> >   - Interaction: Mentions the job
> > - **[[Civics/civic_machine_catalytic_processing|Organic Retrofitting]] → [[Jobs/gas_refiner|Gas Refiner]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` via `is_catalytic_empire` — `Ethics and Civics Classic:common/pop_jobs/02_specialist_jobs_EaC.txt:2091-2096`; conditional job block `resources.upkeep` via `is_catalytic_empire` — `Ethics and Civics Classic:common/pop_jobs/02_specialist_jobs_EaC.txt:2110-2115`
> >   - Interaction: Produces +2.5 Exotic Gases; Costs 15 Food — when Catalytic Empire condition
> >   - Condition: Catalytic Empire condition
> > - **[[Civics/civic_machine_catalytic_processing|Organic Retrofitting]] → [[Jobs/giga_birch_ktisma_worker|Ktisma Insula Worker]] · changes output or upkeep** (`exact`) — conditional job block `resources.upkeep` via `is_catalytic_empire` — `Gigastructural Engineering & More (4.6):common/pop_jobs/giga_birch.txt:368-374`
> >   - Interaction: Costs 1.5 Food — when Catalytic Empire condition
> >   - Condition: Catalytic Empire condition
> > - **[[Civics/civic_machine_catalytic_processing|Organic Retrofitting]] → [[Jobs/giga_birch_ktisma_worker_drone|Ktisma Insula Drone]] · changes output or upkeep** (`exact`) — conditional job block `resources.upkeep` via `industrial_jobs_are_catalytic_trigger`, `is_catalytic_empire` — `Gigastructural Engineering & More (4.6):common/pop_jobs/giga_birch.txt:961-968`
> >   - Interaction: Costs 1.5 Food — when not Uses Consumer Goods **and** Industrial Jobs Are Catalytic condition
> >   - Condition: (not Uses Consumer Goods **and** Industrial Jobs Are Catalytic condition)
> > - **[[Civics/civic_machine_catalytic_processing|Organic Retrofitting]] → [[Jobs/giga_birch_ktisma_worker_drone|Ktisma Insula Drone]] · changes output or upkeep** (`exact`) — conditional job block `resources.upkeep` via `country_uses_consumer_goods`, `industrial_jobs_are_catalytic_trigger`, `is_catalytic_empire` — `Gigastructural Engineering & More (4.6):common/pop_jobs/giga_birch.txt:984-991`
> >   - Interaction: Costs 1.5 Food — when Country Uses Consumer Goods condition **and** Industrial Jobs Are Catalytic condition
> >   - Condition: (Country Uses Consumer Goods condition **and** Industrial Jobs Are Catalytic condition)
> > - **[[Civics/civic_machine_catalytic_processing|Organic Retrofitting]] → [[Jobs/giga_birch_ktisma_worker_drone|Ktisma Insula Drone]] · changes output or upkeep** (`exact`) — conditional job block `resources.upkeep` via `industrial_jobs_are_catalytic_trigger`, `is_catalytic_empire` — `Gigastructural Engineering & More (4.6):common/pop_jobs/giga_birch.txt:940-945`
> >   - Interaction: Costs 1.5 Food — when Industrial Jobs Are Catalytic condition
> >   - Condition: Industrial Jobs Are Catalytic condition
> > - **[[Civics/civic_machine_catalytic_processing|Organic Retrofitting]] → [[Jobs/translucer|Translucer]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` via `is_catalytic_empire` — `Ethics and Civics Classic:common/pop_jobs/02_specialist_jobs_EaC.txt:1993-1998`; conditional job block `resources.upkeep` via `is_catalytic_empire` — `Ethics and Civics Classic:common/pop_jobs/02_specialist_jobs_EaC.txt:2012-2017`
> >   - Interaction: Produces +2.5 Rare Crystals; Costs 15 Food — when Catalytic Empire condition
> >   - Condition: Catalytic Empire condition
> > - **[[Civics/civic_machine_catalytic_processing|Organic Retrofitting]] → [[Jobs/Variants/foundry--catalytic_technician|Catalytic Technician]] · is part of the variant condition** (`exact`) — swap trigger via `industrial_jobs_are_catalytic_trigger`, `is_catalytic_empire` — `Ethics and Civics Classic:common/pop_jobs/02_specialist_jobs_EaC.txt:2467-2474`
> >   - Interaction: Part of the activation condition: Catalytic Empire condition
> >   - Condition: Catalytic Empire condition

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
