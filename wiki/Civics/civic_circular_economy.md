---
entity_type: "civic"
game_id: "civic_circular_economy"
name: "Circular Economy"
aliases:
  - "Circular Economy"
source_type: "mod-new"
job_count: 4
job_variant_count: 0
council_position_count: 1
cover: "[[Assets/Icons/Civics/civic_circular_economy.png]]"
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

# Circular Economy

![[Assets/Icons/Civics/civic_circular_economy.png|112]]

> [!summary] At a glance
> A system which strongly employs reuse, re-manufacturing and recycling, resulting in waste materials and energy becoming inputs for other processes. The goal is to create an economically efficient closed-loop system, which minimizes the use of resource inputs and the creation of waste and pollution.

## Civic effects

- Starts with Industrial Biotechnology.
- Chemists, Translucers, and Gas Refiners spend -1 Minerals to produce Strategic Resources.

### Scripted modifiers

- **Structures Cost:** -10%
- **Structures Upkeep:** -5%
- **Starbase Shipyard Build Speed:** +5%
- **Ships Upkeep:** -5%
- **Building Refund:** +15%
- **Trade Production:** -10%
- **Building Build Speed:** -5%
- **Clear Blocker Time:** +100%

## Job interactions

### [[Jobs/chemist|Chemist]]

- Costs -1 Minerals

### [[Jobs/gas_refiner|Gas Refiner]]

- Costs -1 Minerals

### [[Jobs/translucer|Translucer]]

- Costs -1 Minerals

> [!info]- Description-only job references (1)
> - [[Jobs/biotechnologist|Biotechnologist]]

## Requirements

### Empire availability

- **Ethics:** not Gestalt Consciousness

### Selection requirements

- **Ethics:** Fanatic Ecocentrist
- **Origin**
  - **None of the following may be true:**
    - Pre-Industrial Age
    - Industrial Age

## Council position

### Closed-Loop Process Director

**Eligible leaders:** Scientist

**Per Councilor level**

- **Minerals Upkeep:** -2%

_Source: `Ethics and Civics Classic:common/governments/councilors/00_ethics_rebuild_councilors.txt:174-188`_

> [!info]- Technical details and source
> **Game ID:** `civic_circular_economy`
>
> **Classification:** Mod New
>
> **Effective source:** `Ethics and Civics Classic:common/governments/civics/EaC_civics.txt:4033-4059`
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_circular_economy|Circular Economy]] → [[Jobs/biotechnologist|Biotechnologist]] · mentions the job** (`textual`) — localization `civic_tooltip_circular_economy_effects` — `Ethics and Civics Classic:localisation/english/replace/ethic_rebuild_l_english.yml:4764`
> >   - Interaction: Mentions the job
> > - **[[Civics/civic_circular_economy|Circular Economy]] → [[Jobs/chemist|Chemist]] · changes output or upkeep** (`exact`) — conditional job block `resources.upkeep` — `Ethics and Civics Classic:common/pop_jobs/02_specialist_jobs_EaC.txt:1926-1941`
> >   - Interaction: Costs -1 Minerals
> >   - Condition: ([[Civics/civic_circular_economy|Circular Economy]] **or** ([[Civics/civic_machine_zero_waste_protocols|Zero-Waste Protocols]] **and** (Ecocentrist **or** Fanatic Ecocentrist)))
> > - **[[Civics/civic_circular_economy|Circular Economy]] → [[Jobs/gas_refiner|Gas Refiner]] · changes output or upkeep** (`exact`) — conditional job block `resources.upkeep` — `Ethics and Civics Classic:common/pop_jobs/02_specialist_jobs_EaC.txt:2116-2131`
> >   - Interaction: Costs -1 Minerals
> >   - Condition: ([[Civics/civic_circular_economy|Circular Economy]] **or** ([[Civics/civic_machine_zero_waste_protocols|Zero-Waste Protocols]] **and** (Ecocentrist **or** Fanatic Ecocentrist)))
> > - **[[Civics/civic_circular_economy|Circular Economy]] → [[Jobs/translucer|Translucer]] · changes output or upkeep** (`exact`) — conditional job block `resources.upkeep` — `Ethics and Civics Classic:common/pop_jobs/02_specialist_jobs_EaC.txt:2018-2033`
> >   - Interaction: Costs -1 Minerals
> >   - Condition: ([[Civics/civic_circular_economy|Circular Economy]] **or** ([[Civics/civic_machine_zero_waste_protocols|Zero-Waste Protocols]] **and** (Ecocentrist **or** Fanatic Ecocentrist)))

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
