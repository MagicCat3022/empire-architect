---
entity_type: "job"
game_id: "hedonist"
name: "Hedonist"
aliases:
  - "Hedonist"
source_type: "mod-new"
category: "specialist"
related_civic_count: 6
variant_count: 0
cover: "[[Assets/Icons/Jobs/hedonist.png]]"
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

# Hedonist

![[Assets/Icons/Jobs/hedonist.png|112]]

> [!summary] Specialist job
> Living a life of total opulence, where every possible material need or desire can be satisfied.

## Job effects

[[Jobs/hedonist|Hedonists]] consume Food and Consumer Goods, and produces Unity.

### Resources

| | Resource | Amount |
|---|---|---:|
| Produces | Unity | +5 |
| Upkeep | Food | 2 |
| Upkeep | Consumer Goods | 2 |

> [!example]- Conditional production and upkeep (4)
> - **Costs -2 Food** — when Lithoid
> - **Costs 2 Minerals** — when Lithoid
> - **Produces +2 Society Research** — when [[Civics/civic_land_of_plenty|Land of Plenty]]
> - **Produces +1 Trade** — when [[Civics/civic_distributism|Distributism]]

### Planet and empire effects

- **Planet** — when (Pleasure Seeker Empire **and** not Individual Machine)
  - **Logistic Growth:** +1%

## Related civics

### Civics that grant or remove this job

- [[Civics/civic_consumerism|Wasteful Consumerism]] — +1 Hedonist job per 33.333 Pops
- [[Civics/civic_consumerism_corporate|Dark Pattern Marketing]] — +1 Hedonist job per 33.333 Pops

### Conditional civic interactions

- [[Civics/civic_corporate_hedonism|Corporate Hedonism]] — Planet effects — Logistic Growth: +1% — when Pleasure Seeker Empire condition **and** not Individual Machine
- [[Civics/civic_distributism|Distributism]] — Produces +1 Trade
- [[Civics/civic_land_of_plenty|Land of Plenty]] — Produces +2 Society Research
- [[Civics/civic_pleasure_seekers|Pleasure Seekers]] — Planet effects — Logistic Growth: +1% — when Pleasure Seeker Empire condition **and** not Individual Machine

## Job variants

_No job swap variants._

> [!info]- Technical details and source
> **Game ID:** `hedonist`
>
> **Classification:** Mod New
>
> **Effective source:** [`common/pop_jobs/ethic_rebuild_jobs.txt:3212-3333`](../../common/pop_jobs/ethic_rebuild_jobs.txt)
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_consumerism|Wasteful Consumerism]] → [[Jobs/hedonist|Hedonist]] · grants jobs** (`exact`) — modifier `job_hedonist_per_pop` — [`common/governments/civics/EaC_civics.txt:4672`](../../common/governments/civics/EaC_civics.txt)
> >   - Interaction: +1 [[Jobs/hedonist|Hedonist]] job per 33.333 Pops
> > - **[[Civics/civic_consumerism_corporate|Dark Pattern Marketing]] → [[Jobs/hedonist|Hedonist]] · grants jobs** (`exact`) — modifier `job_hedonist_per_pop` — [`common/governments/civics/EaC_civics.txt:4720`](../../common/governments/civics/EaC_civics.txt)
> >   - Interaction: +1 [[Jobs/hedonist|Hedonist]] job per 33.333 Pops
> > - **[[Civics/civic_corporate_hedonism|Corporate Hedonism]] / [[Civics/civic_pleasure_seekers|Pleasure Seekers]] → [[Jobs/hedonist|Hedonist]] · changes output or upkeep** (`exact`) — conditional job block `triggered_planet_modifier` via `is_pleasure_seeker_empire` — [`common/pop_jobs/ethic_rebuild_jobs.txt:3267-3278`](../../common/pop_jobs/ethic_rebuild_jobs.txt)
> >   - Interaction: Planet effects — Logistic Growth: +1% — when Pleasure Seeker Empire condition **and** not Individual Machine
> >   - Condition: (Pleasure Seeker Empire condition **and** not Individual Machine)
> > - **[[Civics/civic_distributism|Distributism]] → [[Jobs/hedonist|Hedonist]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` — [`common/pop_jobs/ethic_rebuild_jobs.txt:3259-3264`](../../common/pop_jobs/ethic_rebuild_jobs.txt)
> >   - Interaction: Produces +1 Trade
> >   - Condition: [[Civics/civic_distributism|Distributism]]
> > - **[[Civics/civic_land_of_plenty|Land of Plenty]] → [[Jobs/hedonist|Hedonist]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` — [`common/pop_jobs/ethic_rebuild_jobs.txt:3251-3257`](../../common/pop_jobs/ethic_rebuild_jobs.txt)
> >   - Interaction: Produces +2 Society Research
> >   - Condition: [[Civics/civic_land_of_plenty|Land of Plenty]]

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
