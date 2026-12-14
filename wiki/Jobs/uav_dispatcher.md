---
entity_type: "job"
game_id: "uav_dispatcher"
name: "UAV Dispatcher"
aliases:
  - "UAV Dispatcher"
  - "Uav Dispatcher"
source_type: "mod-new"
category: "specialist"
related_civic_count: 2
variant_count: 0
cover: "[[Assets/Icons/Jobs/uav_dispatcher.png]]"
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

# UAV Dispatcher

![[Assets/Icons/Jobs/uav_dispatcher.png|112]]

> [!summary] Specialist job
> UAV network covers all areas from densely populated to uninhabited. Undertook a large number of works of transportation, survey, maintenance, patrol and so on. Controlling this system requires the all-weather management of many [[Jobs/uav_dispatcher|UAV Dispatchers]].

## Job effects

[[Jobs/uav_dispatcher|UAV Dispatchers]] consume 1 Energy Credits, and provide a range of benefits, such as an increase in Amenities, multiplies local Minerals and Food output by 5%, reduce Crime and spawn Defense Armies.

### Resources

| | Resource | Amount |
|---|---|---:|
| Upkeep | Energy | 1 |

> [!example]- Conditional production and upkeep (3)
> - **Produces +0.5 Unity** — when Active Tradition: Judgment Corps
> - **Costs 2 Energy** — when Modifier: Anti-Crime Campaign
> - **Produces +1 Trade** — when [[Civics/civic_distributism|Distributism]]

### Planet and empire effects

- **Planet** — always
  - **Defense Armies:** +1
  - **Minerals Production:** +5%
  - **Consumer Goods Production:** +5%
  - **Food Production:** +5%
  - **Crime:** -10
  - **Amenities:** +500 _(scales with Job Amenities modifiers)_

- **Planet** — when Modifier: Anti-Crime Campaign
  - **Crime:** -5

## Related civics

### Civics that grant or remove this job

- [[Civics/civic_land_of_plenty|Land of Plenty]] — +1 UAV Dispatcher job per 20 Pops

### Conditional civic interactions

- [[Civics/civic_distributism|Distributism]] — Produces +1 Trade

## Job variants

_No job swap variants._

> [!info]- Technical details and source
> **Game ID:** `uav_dispatcher`
>
> **Classification:** Mod New
>
> **Effective source:** [`common/pop_jobs/ethic_rebuild_jobs.txt:614-754`](../../common/pop_jobs/ethic_rebuild_jobs.txt)
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_distributism|Distributism]] → [[Jobs/uav_dispatcher|UAV Dispatcher]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` — [`common/pop_jobs/ethic_rebuild_jobs.txt:657-662`](../../common/pop_jobs/ethic_rebuild_jobs.txt)
> >   - Interaction: Produces +1 Trade
> >   - Condition: [[Civics/civic_distributism|Distributism]]
> > - **[[Civics/civic_land_of_plenty|Land of Plenty]] → [[Jobs/uav_dispatcher|UAV Dispatcher]] · grants jobs** (`exact`) — modifier `job_uav_dispatcher_per_pop` — [`common/governments/civics/EaC_civics.txt:4776`](../../common/governments/civics/EaC_civics.txt)
> >   - Interaction: +1 [[Jobs/uav_dispatcher|UAV Dispatcher]] job per 20 Pops

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
