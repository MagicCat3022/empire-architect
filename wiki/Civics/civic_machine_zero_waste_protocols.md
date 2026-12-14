---
entity_type: "civic"
game_id: "civic_machine_zero_waste_protocols"
name: "Zero-Waste Protocols"
aliases:
  - "Machine Zero Waste Protocols"
  - "Zero-Waste Protocols"
source_type: "vanilla-override"
job_count: 3
job_variant_count: 0
council_position_count: 0
cover: "[[Assets/Icons/Civics/civic_machine_zero_waste_protocols.png]]"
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

# Zero-Waste Protocols

![[Assets/Icons/Civics/civic_machine_zero_waste_protocols.png|112]]

> [!summary] At a glance
> The Machine Intelligence has configured its manufacturing systems to minimize waste, utilizing long-lived materials and standardized, replaceable parts in all products.

## Civic effects

Bonus Effects from being some degree of Ecocentrist

### Scripted modifiers

- **Councilor Gestalt Regulatory Exp Gain:** `@gestalt_civic_node_xp_rate`
- **Robotics Upkeep:** -10%
- **Structures Upkeep:** -10%
- **Ships Upkeep:** -5%
- **Attunement The Instrument Of Desire:** `@civic_attunement1`
- **Attunement The Composer Of Strands:** `@civic_attunement1`

## Job interactions

### [[Jobs/chemist|Chemist]]

- Costs -1 Minerals

### [[Jobs/gas_refiner|Gas Refiner]]

- Costs -1 Minerals

### [[Jobs/translucer|Translucer]]

- Costs -1 Minerals

## Requirements

### Empire availability

- **Authority:** Machine Intelligence

### Selection requirements

- **Ethics**
  - **None of the following may be true:**
    - Industrialist
    - Fanatic Industrialist

> [!info]- Technical details and source
> **Game ID:** `civic_machine_zero_waste_protocols`
>
> **Classification:** Vanilla Override
>
> **Effective source:** [`common/governments/civics/EaC_gestalt_civics.txt:1438-1482`](../../common/governments/civics/EaC_gestalt_civics.txt)
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_machine_zero_waste_protocols|Zero-Waste Protocols]] → [[Jobs/chemist|Chemist]] · changes output or upkeep** (`exact`) — conditional job block `resources.upkeep` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:1927-1942`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Costs -1 Minerals
> >   - Condition: ([[Civics/civic_circular_economy|Circular Economy]] **or** ([[Civics/civic_machine_zero_waste_protocols|Zero-Waste Protocols]] **and** (Ecocentrist **or** Fanatic Ecocentrist)))
> > - **[[Civics/civic_machine_zero_waste_protocols|Zero-Waste Protocols]] → [[Jobs/gas_refiner|Gas Refiner]] · changes output or upkeep** (`exact`) — conditional job block `resources.upkeep` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:2117-2132`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Costs -1 Minerals
> >   - Condition: ([[Civics/civic_circular_economy|Circular Economy]] **or** ([[Civics/civic_machine_zero_waste_protocols|Zero-Waste Protocols]] **and** (Ecocentrist **or** Fanatic Ecocentrist)))
> > - **[[Civics/civic_machine_zero_waste_protocols|Zero-Waste Protocols]] → [[Jobs/translucer|Translucer]] · changes output or upkeep** (`exact`) — conditional job block `resources.upkeep` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:2019-2034`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Costs -1 Minerals
> >   - Condition: ([[Civics/civic_circular_economy|Circular Economy]] **or** ([[Civics/civic_machine_zero_waste_protocols|Zero-Waste Protocols]] **and** (Ecocentrist **or** Fanatic Ecocentrist)))

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
