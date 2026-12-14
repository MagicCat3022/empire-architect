---
entity_type: "civic"
game_id: "civic_corporate_catalytic_processing"
name: "Catalytic Recyclers"
aliases:
  - "Catalytic Recyclers"
  - "Corporate Catalytic Processing"
source_type: "vanilla-override"
job_count: 4
job_variant_count: 1
council_position_count: 1
cover: "[[Assets/Icons/Civics/civic_corporate_catalytic_processing.png]]"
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

# Catalytic Recyclers

![[Assets/Icons/Civics/civic_corporate_catalytic_processing.png|112]]

> [!summary] At a glance
> This Megacorporation seeks to maximize profits by recycling excess organic matter into advanced resources suitable for spacebound structures.

## Civic effects

- Starts with Industrial Biotechnology.
- Unlocks Bio-Reactor and Volatile Material Plants as research options.

- Metallurgists are replaced with Catalytic Technicians.
- Industrial Jobs have their Minerals Upkeep replaced with Food Upkeep.
- The Private Military Industries Corporate Building generates additional Trade and adds +200 Trader jobs to our Capital.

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

### [[Jobs/foundry|Metallurgist]]

**Job variants**

- [[Jobs/Variants/foundry--catalytic_technician|Catalytic Technician]] — replaces [[Jobs/foundry|Metallurgist]] when Catalytic Empire condition

### [[Jobs/translucer|Translucer]]

- Produces +2.5 Rare Crystals; Costs 15 Food — when Catalytic Empire condition

## Requirements

### Empire availability

- **One of the following must be true:**
  - Corporate
  - [[Civics/civic_galactic_sovereign_megacorp|Corporate Sovereign]]

### Selection requirements

- **Civics:** not [[Civics/civic_catalytic_processing|Catalytic Processing]]
- **Origin**
  - **All of the following must be true:**
    - not Calamitous Birth
    - **None of the following may be true:**
      - Pre-Industrial Age
      - Industrial Age
      - Machine Age

## Council position

### Chief Catalyst Officer

**Eligible leaders:** Scientist

**Per Councilor level**

- **Metallurgists Production:** +2%
- **Chemists Volatile Motes Production:** +1%
- **Food Upkeep:** -1%

_Source: [`common/governments/councilors/00_ethics_rebuild_councilors.txt:61-75`](../../common/governments/councilors/00_ethics_rebuild_councilors.txt)_

> [!info]- Technical details and source
> **Game ID:** `civic_corporate_catalytic_processing`
>
> **Classification:** Vanilla Override
>
> **Effective source:** [`common/governments/civics/EaC_civics.txt:7846-7883`](../../common/governments/civics/EaC_civics.txt)
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_corporate_catalytic_processing|Catalytic Recyclers]] → [[Jobs/artisan|Artisan]] · changes output or upkeep** (`exact`) — conditional job block `resources.upkeep` via `country_uses_consumer_goods`, `industrial_jobs_are_catalytic_trigger`, `is_catalytic_empire` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:2682-2690`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Costs 1.5 Food — when Industrial Jobs Are Catalytic condition **and** Carrier Flag: Has Produce Requisitorium **and** Country Uses Consumer Goods condition
> >   - Condition: (Industrial Jobs Are Catalytic condition **and** Carrier Flag: Has Produce Requisitorium **and** Country Uses Consumer Goods condition)
> > - **[[Civics/civic_corporate_catalytic_processing|Catalytic Recyclers]] → [[Jobs/artisan|Artisan]] · changes output or upkeep** (`exact`) — conditional job block `resources.upkeep` via `artisan_is_pearl_diver_trigger`, `industrial_jobs_are_catalytic_trigger`, `is_anglers_empire`, `is_catalytic_empire`, `is_wet` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:2656-2665`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Costs -3 Minerals; Costs 4 Food — when Industrial Jobs Are Catalytic condition **and** Pearl Diver condition
> >   - Condition: (Industrial Jobs Are Catalytic condition **and** Pearl Diver condition)
> > - **[[Civics/civic_corporate_catalytic_processing|Catalytic Recyclers]] → [[Jobs/artisan|Artisan]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` via `industrial_jobs_are_catalytic_trigger`, `is_catalytic_empire` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:2625-2630`](../../common/pop_jobs/02_specialist_jobs_EaC.txt); conditional job block `resources.upkeep` via `industrial_jobs_are_catalytic_trigger`, `is_catalytic_empire` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:2650-2655`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Produces +1.5 Consumer Goods; Costs 9 Food — when Industrial Jobs Are Catalytic condition
> >   - Condition: Industrial Jobs Are Catalytic condition
> > - **[[Civics/civic_corporate_catalytic_processing|Catalytic Recyclers]] → [[Jobs/chemist|Chemist]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` via `is_catalytic_empire` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:1902-1907`](../../common/pop_jobs/02_specialist_jobs_EaC.txt); conditional job block `resources.upkeep` via `is_catalytic_empire` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:1921-1926`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Produces +2.5 Volatile Motes; Costs 15 Food — when Catalytic Empire condition
> >   - Condition: Catalytic Empire condition
> > - **[[Civics/civic_corporate_catalytic_processing|Catalytic Recyclers]] → [[Jobs/gas_refiner|Gas Refiner]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` via `is_catalytic_empire` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:2092-2097`](../../common/pop_jobs/02_specialist_jobs_EaC.txt); conditional job block `resources.upkeep` via `is_catalytic_empire` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:2111-2116`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Produces +2.5 Exotic Gases; Costs 15 Food — when Catalytic Empire condition
> >   - Condition: Catalytic Empire condition
> > - **[[Civics/civic_corporate_catalytic_processing|Catalytic Recyclers]] → [[Jobs/translucer|Translucer]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` via `is_catalytic_empire` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:1994-1999`](../../common/pop_jobs/02_specialist_jobs_EaC.txt); conditional job block `resources.upkeep` via `is_catalytic_empire` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:2013-2018`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Produces +2.5 Rare Crystals; Costs 15 Food — when Catalytic Empire condition
> >   - Condition: Catalytic Empire condition
> > - **[[Civics/civic_corporate_catalytic_processing|Catalytic Recyclers]] → [[Jobs/Variants/foundry--catalytic_technician|Catalytic Technician]] · is part of the variant condition** (`exact`) — swap trigger via `industrial_jobs_are_catalytic_trigger`, `is_catalytic_empire` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:2468-2475`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Part of the activation condition: Catalytic Empire condition
> >   - Condition: Catalytic Empire condition

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
