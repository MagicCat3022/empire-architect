---
entity_type: "job"
game_id: "underground_railroad_conductor"
name: "Underground Railroad Conductor"
aliases:
  - "Underground Railroad Conductor"
source_type: "mod-new"
category: "criminal"
related_civic_count: 1
variant_count: 0
cover: "[[Assets/Icons/Jobs/underground_railroad_conductor.png]]"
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

# Underground Railroad Conductor

![[Assets/Icons/Jobs/underground_railroad_conductor.png|112]]

> [!summary] Criminal job
> These populations promote Slave unrest and illegally liberates them!

## Job effects

### Resources

| | Resource | Amount |
|---|---|---:|
| Upkeep | Consumer Goods | 1 |
| Produces | Trade | -5 |

### Planet and empire effects

- **Planet** — always
  - **Ethics Shift Speed:** +1%
  - **Category Slave Upkeep:** +10%
  - **Slave Happiness:** -0.1
  - **Slave Political Power:** +0.5
  - **Stability:** -2

- **Planet** — when not Gestalt
  - **Egalitarian Ethic Attraction:** +2%

## Related civics

> [!info]- Structure-mediated interactions (1)
> - [[Civics/civic_worker_coop|Worker Cooperative]] — Provided through **Underground Railroad** (+100 jobs)

## Job variants

_No job swap variants._

## Eligibility

- Enslaved

> [!info]- Technical details and source
> **Game ID:** `underground_railroad_conductor`
>
> **Classification:** Mod New
>
> **Effective source:** [`common/pop_jobs/ethic_rebuild_jobs.txt:4318-4391`](../../common/pop_jobs/ethic_rebuild_jobs.txt)
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_worker_coop|Worker Cooperative]] → [[Jobs/underground_railroad_conductor|Underground Railroad Conductor]] · provides jobs through a structure** (`derived`) — structure availability in `building_underground_railroad_office` (scripted triggers followed) — [`common/buildings/ethic_branch_office_buildings.txt:191`](../../common/buildings/ethic_branch_office_buildings.txt)
> >   - Interaction: Provided through **Underground Railroad** (+100 jobs)
> >   - Condition: (Branch Office **and** Worker Coop Empire condition **and** (Policy Flag: Allowed **or** Type: Stratified Economy))

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
