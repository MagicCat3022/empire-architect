---
entity_type: "job"
game_id: "head_trader"
name: "Trade Coordinator"
aliases:
  - "Head Trader"
  - "Trade Coordinator"
source_type: "mod-new"
category: "ruler"
related_civic_count: 2
variant_count: 0
cover: "[[Assets/Icons/Jobs/head_trader.png]]"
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

# Trade Coordinator

![[Assets/Icons/Jobs/head_trader.png|112]]

> [!summary] Ruler job
> A leading figure in the Interstellar Trade Center

## Job effects

[[Jobs/head_trader|Trade Coordinator]] provide an empire-wide bonus to Trade, Diplomatic Weight from Economy, Starbase Capacity and Consumer Goods production, depending on the number of Unique Species in the empire, scaling from 10 to 100+ (for 10/25/40/55/70/85/100/100+ species). Their Energy Credits upkeep is scaled appropriately.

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
>   - **Trade Production:** +10%
>   - **Diplo Weight Economy Mult:** +0.03
>   - **Consumer Goods Production:** +3%
>   - **Starbase Capacity:** +1
> - **Empire** — when (Number of Species >= 25 **and** Number of Species < 40)
>   - **Trade Production:** +12%
>   - **Diplo Weight Economy Mult:** +0.05
>   - **Consumer Goods Production:** +5%
>   - **Starbase Capacity:** +2
> - **Empire** — when (Number of Species >= 40 **and** Number of Species < 55)
>   - **Trade Production:** +15%
>   - **Diplo Weight Economy Mult:** +0.07
>   - **Consumer Goods Production:** +7%
>   - **Starbase Capacity:** +3
> - **Empire** — when (Number of Species >= 55 **and** Number of Species < 70)
>   - **Trade Production:** +18%
>   - **Diplo Weight Economy Mult:** +0.09
>   - **Consumer Goods Production:** +9%
>   - **Starbase Capacity:** +4
> - **Empire** — when (Number of Species >= 70 **and** Number of Species < 85)
>   - **Trade Production:** +21%
>   - **Diplo Weight Economy Mult:** +0.11
>   - **Consumer Goods Production:** +11%
>   - **Starbase Capacity:** +5
> - **Empire** — when (Number of Species >= 85 **and** Number of Species < 100)
>   - **Trade Production:** +23%
>   - **Diplo Weight Economy Mult:** +0.13
>   - **Consumer Goods Production:** +13%
>   - **Starbase Capacity:** +6
> - **Empire** — when Number of Species >= 100
>   - **Trade Production:** +25%
>   - **Diplo Weight Economy Mult:** +0.15
>   - **Consumer Goods Production:** +15%
>   - **Starbase Capacity:** +7

## Related civics

> [!info]- Structure-mediated interactions (2)
> - [[Civics/civic_globalism|Globalism]] — Provided through **Interstellar Trade Center** (+100 jobs)
> - [[Civics/civic_globalism_corporate|Globalism]] — Provided through **Interstellar Trade Center** (+100 jobs)

## Job variants

_No job swap variants._

> [!info]- Technical details and source
> **Game ID:** `head_trader`
>
> **Classification:** Mod New
>
> **Effective source:** [`common/pop_jobs/ethic_rebuild_jobs.txt:1896-2165`](../../common/pop_jobs/ethic_rebuild_jobs.txt)
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_globalism|Globalism]] / [[Civics/civic_globalism_corporate|Globalism]] → [[Jobs/head_trader|Trade Coordinator]] · provides jobs through a structure** (`derived`) — structure availability in `building_galactic_trade_center` (scripted triggers followed) — [`common/buildings/ethic_rebuild_buildings.txt:2112`](../../common/buildings/ethic_rebuild_buildings.txt)
> >   - Interaction: Provided through **Interstellar Trade Center** (+100 jobs)
> >   - Condition: ((not Modifier: Thrall-World **and** not Interstellar Trade Center **and** Regular Empire condition **and** ([[Civics/civic_globalism|Globalism]] **or** [[Civics/civic_globalism_corporate|Globalism]])) **and** (Has Upgraded Capital condition **and** not (Interstellar Trade Center **or** Pan-Galactic Forum **or** Temple of Galactic Unity **or** Interstellar Military Coordination Center) **and** (Regular Empire condition **and** not Policy Flag: Closed)))

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
