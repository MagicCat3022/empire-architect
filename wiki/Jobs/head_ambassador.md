---
entity_type: "job"
game_id: "head_ambassador"
name: "General Ambassador"
aliases:
  - "General Ambassador"
  - "Head Ambassador"
source_type: "mod-new"
category: "ruler"
related_civic_count: 1
variant_count: 0
cover: "[[Assets/Icons/Jobs/head_ambassador.png]]"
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

# General Ambassador

![[Assets/Icons/Jobs/head_ambassador.png|112]]

> [!summary] Ruler job
> A leading figure in the Pan-Galactic Forum

## Job effects

[[Jobs/head_ambassador|General Ambassador]] provide an empire-wide bonus to Diplomatic Weight, Society Research, Unity and Trade, depending on the number of Unique Species in the empire, scaling from 10 to 100+ (for 10/25/40/55/70/85/100/100+ species). Their Energy Credits upkeep is scaled appropriately.

### Resources

| | Resource | Amount |
|---|---|---:|
| Produces | Unity | +5 |

> [!example]- Conditional production and upkeep (7)
> - **Costs 5 Energy** — when (Number of Species >= 10 **and** Number of Species < 25)
> - **Costs 7 Energy** — when (Number of Species >= 25 **and** Number of Species < 40)
> - **Costs 10 Energy** — when (Number of Species >= 40 **and** Number of Species < 55)
> - **Costs 14 Energy** — when (Number of Species >= 55 **and** Number of Species < 70)
> - **Costs 17 Energy** — when (Number of Species >= 70 **and** Number of Species < 85)
> - **Costs 20 Energy** — when (Number of Species >= 85 **and** Number of Species < 100)
> - **Costs 25 Energy** — when Number of Species >= 100

### Planet and empire effects

> [!example]- Conditional planet and empire effects (28)
> - **Empire** — when (Number of Species >= 10 **and** Number of Species < 25)
>   - **Society Research Production:** +5%
>   - **Diplo Weight:** +4%
>   - **Trade Production:** +2%
>   - **Unity Production:** +3%
> - **Empire** — when (Number of Species >= 25 **and** Number of Species < 40)
>   - **Society Research Production:** +7%
>   - **Diplo Weight:** +5%
>   - **Trade Production:** +5%
>   - **Unity Production:** +4%
> - **Empire** — when (Number of Species >= 40 **and** Number of Species < 55)
>   - **Society Research Production:** +10%
>   - **Diplo Weight:** +7%
>   - **Trade Production:** +8%
>   - **Unity Production:** +5%
> - **Empire** — when (Number of Species >= 55 **and** Number of Species < 70)
>   - **Society Research Production:** +12%
>   - **Diplo Weight:** +8%
>   - **Trade Production:** +11%
>   - **Unity Production:** +6%
> - **Empire** — when (Number of Species >= 70 **and** Number of Species < 85)
>   - **Society Research Production:** +15%
>   - **Diplo Weight:** +10%
>   - **Trade Production:** +14%
>   - **Unity Production:** +7%
> - **Empire** — when (Number of Species >= 85 **and** Number of Species < 100)
>   - **Society Research Production:** +18%
>   - **Diplo Weight:** +12%
>   - **Trade Production:** +17%
>   - **Unity Production:** +8%
> - **Empire** — when Number of Species >= 100
>   - **Society Research Production:** +20%
>   - **Diplo Weight:** +15%
>   - **Trade Production:** +20%
>   - **Unity Production:** +10%

## Related civics

> [!info]- Structure-mediated interactions (1)
> - [[Civics/civic_peacekeepers|Universalism]] — Provided through **Pan-Galactic Forum** (+100 jobs)

## Job variants

_No job swap variants._

> [!info]- Technical details and source
> **Game ID:** `head_ambassador`
>
> **Classification:** Mod New
>
> **Effective source:** [`common/pop_jobs/ethic_rebuild_jobs.txt:2168-2437`](../../common/pop_jobs/ethic_rebuild_jobs.txt)
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_peacekeepers|Universalism]] → [[Jobs/head_ambassador|General Ambassador]] · provides jobs through a structure** (`derived`) — structure availability in `building_pan_galactic_forum` (scripted triggers followed) — [`common/buildings/ethic_rebuild_buildings.txt:2191`](../../common/buildings/ethic_rebuild_buildings.txt)
> >   - Interaction: Provided through **Pan-Galactic Forum** (+100 jobs)
> >   - Condition: ((not Modifier: Thrall-World **and** (Regular Empire condition **and** [[Civics/civic_peacekeepers|Universalism]])) **and** (Has Upgraded Capital condition **and** (Regular Empire condition **and** not Policy Flag: Closed **and** not (Pan-Galactic Forum **or** Interstellar Trade Center **or** Temple of Galactic Unity **or** Interstellar Military Coordination Center))))

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
