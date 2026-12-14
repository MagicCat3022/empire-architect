---
entity_type: "job"
game_id: "wealth_preacher"
name: "Wealth Preacher"
aliases:
  - "Wealth Preacher"
source_type: "mod-new"
category: "specialist"
related_civic_count: 5
variant_count: 0
cover: "[[Assets/Icons/Jobs/wealth_preacher.png]]"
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

# Wealth Preacher

![[Assets/Icons/Jobs/wealth_preacher.png|112]]

> [!summary] Specialist job
> Work, people! God wants to see you rich!

## Job effects

[[Jobs/wealth_preacher|Wealth Preachers]] produce Unity, multiply local Trade from Jobs and increase local attraction of Competitive ethic.

### Resources

| | Resource | Amount |
|---|---|---:|
| Produces | Unity | +4 |

> [!example]- Conditional production and upkeep (2)
> - **Produces +1 Unity** — when Theocracy
> - **Costs 2 Consumer Goods** — when not Gestalt

### Planet and empire effects

- **Planet** — always
  - **Trade Production:** +5%

## Related civics

### Civics that grant or remove this job

- [[Civics/civic_distributism|Distributism]] — +1 Wealth Preacher job per 25 Pops

### Conditional civic interactions

- [[Civics/civic_divine_council|Divine Council]]
  - Multiplies Pop priority by 2 — when Theocracy condition
  - Produces +1 Unity — when Theocracy condition
- [[Civics/civic_imperial_cult|Imperial Cult]]
  - Multiplies Pop priority by 2 — when Theocracy condition
  - Produces +1 Unity — when Theocracy condition
- [[Civics/civic_exalted_priesthood|Theocracy]]
  - Multiplies Pop priority by 2 — when Theocracy condition
  - Produces +1 Unity — when Theocracy condition
- [[Civics/civic_spiritual_democracy|Theocratic Republic]]
  - Multiplies Pop priority by 2 — when Theocracy condition
  - Produces +1 Unity — when Theocracy condition

## Job variants

_No job swap variants._

> [!info]- Technical details and source
> **Game ID:** `wealth_preacher`
>
> **Classification:** Mod New
>
> **Effective source:** [`common/pop_jobs/ethic_rebuild_jobs.txt:2724-2870`](../../common/pop_jobs/ethic_rebuild_jobs.txt)
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_distributism|Distributism]] → [[Jobs/wealth_preacher|Wealth Preacher]] · grants jobs** (`exact`) — modifier `job_wealth_preacher_per_pop` — [`common/governments/civics/EaC_civics.txt:5169`](../../common/governments/civics/EaC_civics.txt)
> >   - Interaction: +1 [[Jobs/wealth_preacher|Wealth Preacher]] job per 25 Pops
> > - **4 civics → [[Jobs/wealth_preacher|Wealth Preacher]] · changes Pop priority** (`exact`) — conditional job block `weight.modifier` via `is_theocracy` — [`common/pop_jobs/ethic_rebuild_jobs.txt:2778-2782`](../../common/pop_jobs/ethic_rebuild_jobs.txt)
> >   - Civics: [[Civics/civic_divine_council|Divine Council]], [[Civics/civic_imperial_cult|Imperial Cult]], [[Civics/civic_exalted_priesthood|Theocracy]], [[Civics/civic_spiritual_democracy|Theocratic Republic]]
> >   - Interaction: Multiplies Pop priority by 2 — when Theocracy condition
> >   - Condition: Theocracy condition
> > - **4 civics → [[Jobs/wealth_preacher|Wealth Preacher]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` via `is_theocracy` — [`common/pop_jobs/ethic_rebuild_jobs.txt:2750-2758`](../../common/pop_jobs/ethic_rebuild_jobs.txt)
> >   - Civics: [[Civics/civic_divine_council|Divine Council]], [[Civics/civic_imperial_cult|Imperial Cult]], [[Civics/civic_exalted_priesthood|Theocracy]], [[Civics/civic_spiritual_democracy|Theocratic Republic]]
> >   - Interaction: Produces +1 Unity — when Theocracy condition
> >   - Condition: Theocracy condition

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
