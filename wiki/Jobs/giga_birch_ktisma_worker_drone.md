---
entity_type: "job"
game_id: "giga_birch_ktisma_worker_drone"
name: "Ktisma Insula Drone"
aliases:
  - "Giga Birch Ktisma Worker Drone"
  - "Ktisma Insula Drone"
source_type: "mod-new"
category: "simple_drone"
related_civic_count: 5
variant_count: 0
cover: "[[Assets/Icons/Jobs/giga_birch_ktisma_worker_drone.png]]"
cssclasses:
  - "eac-entry"
  - "eac-job"
tags:
  - "stellaris"
  - "eac-wiki"
  - "job"
---

<!-- BEGIN GENERATED: eac-wiki -->

[[Home|Home]] › [[Jobs/Index|Jobs]]

# Ktisma Insula Drone

![[Assets/Icons/Jobs/giga_birch_ktisma_worker_drone.png|112]]

> [!summary] Simple Drone job
> Drones tasked with staffing the facilities of a Ktisma Insula, but without any specific jobs to do yet.

## Job effects

### Resources

| | Resource | Amount |
|---|---|---:|
| Produces | Alloys | +0.5 |

> [!example]- Conditional production and upkeep (8)
> - **Costs 1 Minerals** — when not Industrial Jobs Are Catalytic
> - **Costs 1.5 Food** — when Industrial Jobs Are Catalytic
> - **Produces +0.5 Alloys** — when not Uses Consumer Goods
> - **Costs 1 Minerals** — when (not Uses Consumer Goods **and** not Industrial Jobs Are Catalytic)
> - **Costs 1.5 Food** — when (not Uses Consumer Goods **and** Industrial Jobs Are Catalytic)
> - **Produces +1 Consumer Goods** — when Uses Consumer Goods
> - **Costs 1 Minerals** — when (Uses Consumer Goods **and** not Industrial Jobs Are Catalytic)
> - **Costs 1.5 Food** — when (Uses Consumer Goods **and** Industrial Jobs Are Catalytic)

## Related civics

### Conditional civic interactions

- [[Civics/civic_catalytic_processing|Catalytic Processing]]
  - Costs 1.5 Food — when not Uses Consumer Goods **and** Industrial Jobs Are Catalytic condition
  - Costs 1.5 Food — when Country Uses Consumer Goods condition **and** Industrial Jobs Are Catalytic condition
  - Costs 1.5 Food — when Industrial Jobs Are Catalytic condition
- [[Civics/civic_corporate_catalytic_processing|Catalytic Recyclers]]
  - Costs 1.5 Food — when not Uses Consumer Goods **and** Industrial Jobs Are Catalytic condition
  - Costs 1.5 Food — when Country Uses Consumer Goods condition **and** Industrial Jobs Are Catalytic condition
  - Costs 1.5 Food — when Industrial Jobs Are Catalytic condition
- [[Civics/civic_machine_obsessional_directive|Obsessional Directive]]
  - Costs 1 Minerals — when Country Uses Consumer Goods condition **and** not Industrial Jobs Are Catalytic
  - Costs 1.5 Food — when Country Uses Consumer Goods condition **and** Industrial Jobs Are Catalytic condition
  - Produces +1 Consumer Goods — when Country Uses Consumer Goods condition
- [[Civics/civic_hive_catalytic_processing|Organic Reprocessing]]
  - Costs 1.5 Food — when not Uses Consumer Goods **and** Industrial Jobs Are Catalytic condition
  - Costs 1.5 Food — when Country Uses Consumer Goods condition **and** Industrial Jobs Are Catalytic condition
  - Costs 1.5 Food — when Industrial Jobs Are Catalytic condition
- [[Civics/civic_machine_catalytic_processing|Organic Retrofitting]]
  - Costs 1.5 Food — when not Uses Consumer Goods **and** Industrial Jobs Are Catalytic condition
  - Costs 1.5 Food — when Country Uses Consumer Goods condition **and** Industrial Jobs Are Catalytic condition
  - Costs 1.5 Food — when Industrial Jobs Are Catalytic condition

## Job variants

_No job swap variants._

> [!info]- Technical details and source
> **Game ID:** `giga_birch_ktisma_worker_drone`
>
> **Classification:** Mod New
>
> **Effective source:** `Gigastructural Engineering & More (4.6):common/pop_jobs/giga_birch.txt:909-1000`
>
> > [!info]- Relationship evidence
> > - **4 civics → [[Jobs/giga_birch_ktisma_worker_drone|Ktisma Insula Drone]] · changes output or upkeep** (`exact`) — conditional job block `resources.upkeep` via `industrial_jobs_are_catalytic_trigger`, `is_catalytic_empire` — `Gigastructural Engineering & More (4.6):common/pop_jobs/giga_birch.txt:961-968`
> >   - Civics: [[Civics/civic_catalytic_processing|Catalytic Processing]], [[Civics/civic_corporate_catalytic_processing|Catalytic Recyclers]], [[Civics/civic_hive_catalytic_processing|Organic Reprocessing]], [[Civics/civic_machine_catalytic_processing|Organic Retrofitting]]
> >   - Interaction: Costs 1.5 Food — when not Uses Consumer Goods **and** Industrial Jobs Are Catalytic condition
> >   - Condition: (not Uses Consumer Goods **and** Industrial Jobs Are Catalytic condition)
> > - **5 civics → [[Jobs/giga_birch_ktisma_worker_drone|Ktisma Insula Drone]] · changes output or upkeep** (`exact`) — conditional job block `resources.upkeep` via `country_uses_consumer_goods`, `industrial_jobs_are_catalytic_trigger`, `is_catalytic_empire` — `Gigastructural Engineering & More (4.6):common/pop_jobs/giga_birch.txt:984-991`
> >   - Civics: [[Civics/civic_catalytic_processing|Catalytic Processing]], [[Civics/civic_corporate_catalytic_processing|Catalytic Recyclers]], [[Civics/civic_machine_obsessional_directive|Obsessional Directive]], [[Civics/civic_hive_catalytic_processing|Organic Reprocessing]], [[Civics/civic_machine_catalytic_processing|Organic Retrofitting]]
> >   - Interaction: Costs 1.5 Food — when Country Uses Consumer Goods condition **and** Industrial Jobs Are Catalytic condition
> >   - Condition: (Country Uses Consumer Goods condition **and** Industrial Jobs Are Catalytic condition)
> > - **4 civics → [[Jobs/giga_birch_ktisma_worker_drone|Ktisma Insula Drone]] · changes output or upkeep** (`exact`) — conditional job block `resources.upkeep` via `industrial_jobs_are_catalytic_trigger`, `is_catalytic_empire` — `Gigastructural Engineering & More (4.6):common/pop_jobs/giga_birch.txt:940-945`
> >   - Civics: [[Civics/civic_catalytic_processing|Catalytic Processing]], [[Civics/civic_corporate_catalytic_processing|Catalytic Recyclers]], [[Civics/civic_hive_catalytic_processing|Organic Reprocessing]], [[Civics/civic_machine_catalytic_processing|Organic Retrofitting]]
> >   - Interaction: Costs 1.5 Food — when Industrial Jobs Are Catalytic condition
> >   - Condition: Industrial Jobs Are Catalytic condition
> > - **[[Civics/civic_machine_obsessional_directive|Obsessional Directive]] → [[Jobs/giga_birch_ktisma_worker_drone|Ktisma Insula Drone]] · changes output or upkeep** (`exact`) — conditional job block `resources.upkeep` via `country_uses_consumer_goods` — `Gigastructural Engineering & More (4.6):common/pop_jobs/giga_birch.txt:976-983`
> >   - Interaction: Costs 1 Minerals — when Country Uses Consumer Goods condition **and** not Industrial Jobs Are Catalytic
> >   - Condition: (Country Uses Consumer Goods condition **and** not Industrial Jobs Are Catalytic)
> > - **[[Civics/civic_machine_obsessional_directive|Obsessional Directive]] → [[Jobs/giga_birch_ktisma_worker_drone|Ktisma Insula Drone]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` via `country_uses_consumer_goods` — `Gigastructural Engineering & More (4.6):common/pop_jobs/giga_birch.txt:969-975`
> >   - Interaction: Produces +1 Consumer Goods — when Country Uses Consumer Goods condition
> >   - Condition: Country Uses Consumer Goods condition

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
