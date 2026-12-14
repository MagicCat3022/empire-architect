---
entity_type: "job"
game_id: "planetary_guard"
name: "Planetary Guard"
aliases:
  - "Planetary Guard"
source_type: "mod-new"
category: "worker"
related_civic_count: 2
variant_count: 0
cover: "[[Assets/Icons/Jobs/planetary_guard.png]]"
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

# Planetary Guard

![[Assets/Icons/Jobs/planetary_guard.png|112]]

> [!summary] Worker job
> A member of the planetary guard, typically a conscript or militiaman

## Job effects

[[Jobs/planetary_guard|Guardsmen]] add planetary defense armies, more so than soldiers but without increased naval capacity

### Resources

| | Resource | Amount |
|---|---|---:|
| Upkeep | Energy | 0.5 |
| Upkeep | Minerals | 0.5 |

> [!example]- Conditional production and upkeep (1)
> - **Produces +1 Unity** — when [[Civics/civic_martial_brotherhood|Martial Brotherhood]]

### Planet and empire effects

- **Planet** — always
  - **Defense Armies:** +2
  - **Stability:** +0.15 _(scales with Soldier Stability)_
- **Empire** — always
  - **Naval Cap:** +2

- **Planet** — when Councilor: Public Security Chief
  - **Stability:** `@councilor_private_military_companies_stability` _(scales with Private Military Companies councilor level)_

## Related civics

### Civics that grant or remove this job

- [[Civics/civic_stratocracy|Ordered Stratocracy]] — +1 Planetary Guard job per 50 Pops

### Conditional civic interactions

- [[Civics/civic_martial_brotherhood|Martial Brotherhood]] — Produces +1 Unity

## Job variants

_No job swap variants._

## Eligibility

- Soldier Job Check
- **Owner:** not Gestalt

> [!info]- Technical details and source
> **Game ID:** `planetary_guard`
>
> **Classification:** Mod New
>
> **Effective source:** [`common/pop_jobs/ethic_rebuild_jobs.txt:756-888`](../../common/pop_jobs/ethic_rebuild_jobs.txt)
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_martial_brotherhood|Martial Brotherhood]] → [[Jobs/planetary_guard|Planetary Guard]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` — [`common/pop_jobs/ethic_rebuild_jobs.txt:774-781`](../../common/pop_jobs/ethic_rebuild_jobs.txt)
> >   - Interaction: Produces +1 Unity
> >   - Condition: [[Civics/civic_martial_brotherhood|Martial Brotherhood]]
> > - **[[Civics/civic_stratocracy|Ordered Stratocracy]] → [[Jobs/planetary_guard|Planetary Guard]] · grants jobs** (`exact`) — modifier `job_planetary_guard_per_pop` — [`common/governments/civics/EaC_civics.txt:6798`](../../common/governments/civics/EaC_civics.txt)
> >   - Interaction: +1 [[Jobs/planetary_guard|Planetary Guard]] job per 50 Pops

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
