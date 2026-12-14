---
entity_type: "job"
game_id: "head_preacher"
name: "High Preacher"
aliases:
  - "Head Preacher"
  - "High Preacher"
source_type: "mod-new"
category: "ruler"
related_civic_count: 1
variant_count: 0
cover: "[[Assets/Icons/Jobs/head_preacher.png]]"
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

# High Preacher

![[Assets/Icons/Jobs/head_preacher.png|112]]

> [!summary] Ruler job
> A leading figure in the Temple of Galactic Unity

## Job effects

[[Jobs/head_preacher|High Preacher]] provide an empire-wide bonus to Unity, Diplomatic Weight from Pops, Happiness and Immigration Attraction, scaling with the number of Unique Species in the empire, scaling from 10 to 100+ (for 10/25/40/55/70/85/100/100+ species). Their Energy upkeep is scaled appropriately.

### Resources

| | Resource | Amount |
|---|---|---:|
| Produces | Unity | +5 |

> [!example]- Conditional production and upkeep (7)
> - **Costs 5 Energy** — when (Number of Species >= 10 **and** Number of Species < 25)
> - **Costs 7 Energy** — when (Number of Species >= 25 **and** Number of Species < 40)
> - **Costs 10 Energy** — when (Number of Species >= 40 **and** Number of Species < 55)
> - **Costs 13 Energy** — when (Number of Species >= 55 **and** Number of Species < 70)
> - **Costs 17 Energy** — when (Number of Species >= 70 **and** Number of Species < 85)
> - **Costs 20 Energy** — when (Number of Species >= 85 **and** Number of Species < 100)
> - **Costs 25 Energy** — when Number of Species >= 100

### Planet and empire effects

> [!example]- Conditional planet and empire effects (28)
> - **Empire** — when (Number of Species >= 10 **and** Number of Species < 25)
>   - **Unity Production:** +10%
>   - **Citizen Happiness:** +0.04
>   - **Diplo Weight Pops Mult:** +0.04
>   - **Resettlement Unemployed Destination:** +10%
> - **Empire** — when (Number of Species >= 25 **and** Number of Species < 40)
>   - **Unity Production:** +14%
>   - **Citizen Happiness:** +0.05
>   - **Diplo Weight Pops Mult:** +0.05
>   - **Resettlement Unemployed Destination:** +16%
> - **Empire** — when (Number of Species >= 40 **and** Number of Species < 55)
>   - **Unity Production:** +17%
>   - **Citizen Happiness:** +0.06
>   - **Diplo Weight Pops Mult:** +0.06
>   - **Resettlement Unemployed Destination:** +24%
> - **Empire** — when (Number of Species >= 55 **and** Number of Species < 70)
>   - **Unity Production:** +19%
>   - **Citizen Happiness:** +0.07
>   - **Diplo Weight Pops Mult:** +0.07
>   - **Resettlement Unemployed Destination:** +28%
> - **Empire** — when (Number of Species >= 70 **and** Number of Species < 85)
>   - **Unity Production:** +21%
>   - **Citizen Happiness:** +0.08
>   - **Diplo Weight Pops Mult:** +0.08
>   - **Resettlement Unemployed Destination:** +32%
> - **Empire** — when (Number of Species >= 85 **and** Number of Species < 100)
>   - **Unity Production:** +23%
>   - **Citizen Happiness:** +0.09
>   - **Diplo Weight Pops Mult:** +0.09
>   - **Resettlement Unemployed Destination:** +36%
> - **Empire** — when Number of Species >= 100
>   - **Unity Production:** +25%
>   - **Citizen Happiness:** +0.1
>   - **Diplo Weight Pops Mult:** +0.1
>   - **Resettlement Unemployed Destination:** +40%

## Related civics

> [!info]- Structure-mediated interactions (1)
> - [[Civics/civic_evangelism|Evangelism]] — Provided through **Temple of Galactic Unity** (+100 jobs)

## Job variants

_No job swap variants._

> [!info]- Technical details and source
> **Game ID:** `head_preacher`
>
> **Classification:** Mod New
>
> **Effective source:** [`common/pop_jobs/ethic_rebuild_jobs.txt:1624-1893`](../../common/pop_jobs/ethic_rebuild_jobs.txt)
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_evangelism|Evangelism]] → [[Jobs/head_preacher|High Preacher]] · provides jobs through a structure** (`derived`) — structure availability in `building_galactic_temple` (scripted triggers followed) — [`common/buildings/ethic_rebuild_buildings.txt:2018`](../../common/buildings/ethic_rebuild_buildings.txt)
> >   - Interaction: Provided through **Temple of Galactic Unity** (+100 jobs)
> >   - Condition: ((not Modifier: Thrall-World **and** not Temple of Galactic Unity **and** Regular Empire condition **and** [[Civics/civic_evangelism|Evangelism]]) **and** (Has Upgraded Capital condition **and** (Regular Empire condition **and** not Policy Flag: Closed **and** not (Temple of Galactic Unity **or** Pan-Galactic Forum **or** Interstellar Trade Center **or** Interstellar Military Coordination Center))))

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
