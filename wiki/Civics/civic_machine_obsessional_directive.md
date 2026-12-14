---
entity_type: "civic"
game_id: "civic_machine_obsessional_directive"
name: "Obsessional Directive"
aliases:
  - "Machine Obsessional Directive"
  - "Obsessional Directive"
source_type: "vanilla-override"
job_count: 1
job_variant_count: 0
council_position_count: 0
cover: "[[Assets/Icons/Civics/civic_machine_obsessional_directive.png]]"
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

# Obsessional Directive

![[Assets/Icons/Civics/civic_machine_obsessional_directive.png|112]]

> [!summary] At a glance
> The primary objective of this Machine Intelligence is the ceaseless production of goods to perpetuate profits, irrespective of their creators being long gone. Nothing can impede their ever-growing production targets.

## Civic effects

- Commodities Consolidation situation, granting rewards upon completion if production targets are met
- Commodity Fabrication Smelting Process for the Arc Furnace

### Scripted modifiers

- **Councilor Gestalt Growth Exp Gain:** `@gestalt_civic_node_xp_rate`
- **Attunement The Instrument Of Desire:** `@civic_attunement1`

## Job interactions

### [[Jobs/artisan|Artisan]]

- Produces `@requisitorium_consumer_goods_reduction` Consumer Goods; Costs 1 Minerals; Produces `@requisitorium_consumer_goods_overlord` Consumer Goods — when Carrier Flag: Has Produce Requisitorium **and** Country Uses Consumer Goods condition
- Costs 1.5 Food — when Industrial Jobs Are Catalytic condition **and** Carrier Flag: Has Produce Requisitorium **and** Country Uses Consumer Goods condition

## Requirements

### Empire availability

- **Authority:** Machine Intelligence

### Selection requirements

- **Ethics**
  - **At least one of the following must be false:**
    - Ecocentrist
    - Fanatic Ecocentrist
- **Civics:** not [[Civics/civic_machine_warbots|Warbots]]

> [!info]- Technical details and source
> **Game ID:** `civic_machine_obsessional_directive`
>
> **Classification:** Vanilla Override
>
> **Effective source:** [`common/governments/civics/EaC_gestalt_civics.txt:1899-1926`](../../common/governments/civics/EaC_gestalt_civics.txt)
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_machine_obsessional_directive|Obsessional Directive]] → [[Jobs/artisan|Artisan]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` via `country_uses_consumer_goods` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:2666-2673`](../../common/pop_jobs/02_specialist_jobs_EaC.txt); conditional job block `resources.upkeep` via `country_uses_consumer_goods` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:2674-2681`](../../common/pop_jobs/02_specialist_jobs_EaC.txt); conditional job block `overlord_resources.produces` via `country_uses_consumer_goods` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:2739-2748`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Produces `@requisitorium_consumer_goods_reduction` Consumer Goods; Costs 1 Minerals; Produces `@requisitorium_consumer_goods_overlord` Consumer Goods — when Carrier Flag: Has Produce Requisitorium **and** Country Uses Consumer Goods condition
> >   - Condition: (Carrier Flag: Has Produce Requisitorium **and** Country Uses Consumer Goods condition)
> > - **[[Civics/civic_machine_obsessional_directive|Obsessional Directive]] → [[Jobs/artisan|Artisan]] · changes output or upkeep** (`exact`) — conditional job block `resources.upkeep` via `country_uses_consumer_goods`, `industrial_jobs_are_catalytic_trigger`, `is_catalytic_empire` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:2682-2690`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Costs 1.5 Food — when Industrial Jobs Are Catalytic condition **and** Carrier Flag: Has Produce Requisitorium **and** Country Uses Consumer Goods condition
> >   - Condition: (Industrial Jobs Are Catalytic condition **and** Carrier Flag: Has Produce Requisitorium **and** Country Uses Consumer Goods condition)

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
