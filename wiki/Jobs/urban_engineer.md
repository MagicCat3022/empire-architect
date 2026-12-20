---
entity_type: "job"
game_id: "urban_engineer"
name: "Urban Engineer"
aliases:
  - "Urban Engineer"
source_type: "mod-new"
category: "specialist"
related_civic_count: 2
variant_count: 0
cover: "[[Assets/Icons/Jobs/urban_engineer.png]]"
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

# Urban Engineer

![[Assets/Icons/Jobs/urban_engineer.png|112]]

> [!summary] Specialist job
> Specialists who are skilled in the matters of urban engineering, construction and development.

## Job effects

[[Jobs/urban_engineer|Urban Engineers]] produce Engineering Research, Unity and reduce local City District Upkeep and Industrial District Upkeep by 5%, and Habitat Industrial District Cost by 10%.

### Resources

| | Resource | Amount |
|---|---|---:|
| Produces | Unity | +2 |
| Produces | Engineering Research | +3 |
| Upkeep | Consumer Goods | 1 |

> [!example]- Conditional production and upkeep (1)
> - **Produces +1 Trade** — when [[Civics/civic_distributism|Distributism]]

### Planet and empire effects

- **Planet** — always
  - **Districts Cities Upkeep:** -5%
  - **Districts Hab Industrial Cost:** -10%

## Related civics

### Civics that grant or remove this job

- [[Civics/civic_peaceful_urbanism|Peaceful Urbanism]] — +1 Urban Engineer job per 12.5 Pops

### Conditional civic interactions

- [[Civics/civic_distributism|Distributism]] — Produces +1 Trade

## Job variants

_No job swap variants._

> [!info]- Technical details and source
> **Game ID:** `urban_engineer`
>
> **Classification:** Mod New
>
> **Effective source:** `Ethics and Civics Classic:common/pop_jobs/ethic_rebuild_jobs.txt:2595-2730`
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_distributism|Distributism]] → [[Jobs/urban_engineer|Urban Engineer]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` — `Ethics and Civics Classic:common/pop_jobs/ethic_rebuild_jobs.txt:2626-2631`
> >   - Interaction: Produces +1 Trade
> >   - Condition: [[Civics/civic_distributism|Distributism]]
> > - **[[Civics/civic_peaceful_urbanism|Peaceful Urbanism]] → [[Jobs/urban_engineer|Urban Engineer]] · grants jobs** (`exact`) — modifier `job_urban_engineer_per_pop` — `Ethics and Civics Classic:common/governments/civics/EaC_civics.txt:4271`
> >   - Interaction: +1 [[Jobs/urban_engineer|Urban Engineer]] job per 12.5 Pops

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
