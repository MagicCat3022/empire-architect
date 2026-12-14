---
entity_type: "job"
game_id: "trader"
name: "Trader"
aliases:
  - "Trader"
source_type: "vanilla-override"
category: "specialist"
related_civic_count: 6
variant_count: 1
cover: "[[Assets/Icons/Jobs/trader.png]]"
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

# Trader

![[Assets/Icons/Jobs/trader.png|112]]

> [!summary] Specialist job
> These proud deal-makers boost the value of everyday commodities, and expedite the movement of goods to where they are most needed or desired.

## Job effects

Traders turn Consumer Goods into Trade

### Resources

| | Resource | Amount |
|---|---|---:|
| Produces | Trade | +8 |
| Upkeep | Consumer Goods | 1 |

> [!example]- Conditional production and upkeep (4)
> - **Produces +2 Trade** — when Trader Is Subterranean
> - **Costs 1 Consumer Goods** — when Trader Is Subterranean
> - **Produces +1 Trade** — when [[Civics/civic_distributism|Distributism]]
> - **Produces +1 Trade** — when ([[Civics/civic_consumerism|Wasteful Consumerism]] **or** [[Civics/civic_consumerism_corporate|Dark Pattern Marketing]])

### Planet and empire effects

> [!example]- Conditional planet and empire effects (6)
> - **Planet** — when (Trader Is Subterranean **and** not [[Civics/civic_dystopian_society|Oppressive Autocracy]])
>   - **Amenities:** +300 _(scales with Job Amenities modifiers)_
> - **Planet** — when Policy Flag: Federalized Authority
>   - **Stability:** +0.6
> - **Planet** — when (Tradition: Commercial Enterprise **and** not [[Civics/civic_dystopian_society|Oppressive Autocracy]])
>   - **Amenities:** +200 _(scales with Job Amenities modifiers)_
> - **Planet** — when (Starbase Building: Ring Trade Hub **and** not [[Civics/civic_dystopian_society|Oppressive Autocracy]])
>   - **Amenities:** +100 _(scales with Job Amenities modifiers)_
> - **Planet** — when (Starbase Building: Arkship Trade Hub **and** not [[Civics/civic_dystopian_society|Oppressive Autocracy]])
>   - **Amenities:** +100 _(scales with Job Amenities modifiers)_
> - **Planet** — when (([[Civics/civic_consumerism|Wasteful Consumerism]] **or** [[Civics/civic_consumerism_corporate|Dark Pattern Marketing]]) **and** not [[Civics/civic_dystopian_society|Oppressive Autocracy]])
>   - **Amenities:** +100 _(scales with Job Amenities modifiers)_

## Related civics

### Conditional civic interactions

- [[Civics/civic_consumerism_corporate|Dark Pattern Marketing]]
  - Planet effects — Amenities: +100 (scales with Job Amenities modifiers)
  - Produces +1 Trade — when [[Civics/civic_consumerism|Wasteful Consumerism]] **or** [[Civics/civic_consumerism_corporate|Dark Pattern Marketing]]
- [[Civics/civic_distributism|Distributism]] — Produces +1 Trade
- [[Civics/civic_consumerism|Wasteful Consumerism]]
  - Planet effects — Amenities: +100 (scales with Job Amenities modifiers)
  - Produces +1 Trade — when [[Civics/civic_consumerism|Wasteful Consumerism]] **or** [[Civics/civic_consumerism_corporate|Dark Pattern Marketing]]

> [!info]- Structure-mediated interactions (3)
> - [[Civics/civic_criminal_heritage|Criminal Heritage]] — Provided through **Smuggler's Port** (+100 jobs)
> - [[Civics/civic_natural_capitalism_corporate|Eco-Conscious Market Model]] — Provided through **Eco-Tourism Center** (+100 jobs)
> - [[Civics/civic_natural_capitalism|Natural Capitalism]] — Provided through **Eco-Tourism Center** (+100 jobs)

## Job variants

- [[Jobs/Variants/trader--underground_trade_worker|Subterranean Liaison]] — replaces Trader when Deposit: Subterranean Contact Zone

> [!info]- Technical details and source
> **Game ID:** `trader`
>
> **Classification:** Vanilla Override
>
> **Effective source:** [`common/pop_jobs/02_specialist_jobs_EaC.txt:2780-2963`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_consumerism_corporate|Dark Pattern Marketing]] / [[Civics/civic_consumerism|Wasteful Consumerism]] → [[Jobs/trader|Trader]] · changes output or upkeep** (`exact`) — conditional job block `triggered_planet_modifier` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:2923-2935`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Planet effects — Amenities: +100 (scales with Job Amenities modifiers)
> >   - Condition: (([[Civics/civic_consumerism|Wasteful Consumerism]] **or** [[Civics/civic_consumerism_corporate|Dark Pattern Marketing]]) **and** not [[Civics/civic_dystopian_society|Oppressive Autocracy]])
> > - **[[Civics/civic_consumerism_corporate|Dark Pattern Marketing]] / [[Civics/civic_consumerism|Wasteful Consumerism]] → [[Jobs/trader|Trader]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:2841-2851`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Produces +1 Trade — when [[Civics/civic_consumerism|Wasteful Consumerism]] **or** [[Civics/civic_consumerism_corporate|Dark Pattern Marketing]]
> >   - Condition: ([[Civics/civic_consumerism|Wasteful Consumerism]] **or** [[Civics/civic_consumerism_corporate|Dark Pattern Marketing]])
> > - **[[Civics/civic_criminal_heritage|Criminal Heritage]] → [[Jobs/trader|Trader]] · provides jobs through a structure** (`derived`) — structure availability in `building_smuggling_rings` (scripted triggers followed) — [`common/buildings/ethic_branch_office_buildings.txt:4797`](../../common/buildings/ethic_branch_office_buildings.txt)
> >   - Interaction: Provided through **Smuggler's Port** (+100 jobs)
> >   - Condition: (Branch Office **and** ([[Civics/civic_criminal_heritage|Criminal Heritage]] **or** Illegal Criminal condition))
> > - **[[Civics/civic_distributism|Distributism]] → [[Jobs/trader|Trader]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:2834-2839`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Produces +1 Trade
> >   - Condition: [[Civics/civic_distributism|Distributism]]
> > - **[[Civics/civic_natural_capitalism_corporate|Eco-Conscious Market Model]] / [[Civics/civic_natural_capitalism|Natural Capitalism]] → [[Jobs/trader|Trader]] · provides jobs through a structure** (`derived`) — structure availability in `building_ecotourism_center` (scripted triggers followed) — [`common/buildings/ethic_rebuild_buildings.txt:2274`](../../common/buildings/ethic_rebuild_buildings.txt)
> >   - Interaction: Provided through **Eco-Tourism Center** (+100 jobs)
> >   - Condition: ((not Modifier: Thrall-World **and** (Regular Empire condition **and** not Nomadic) **and** ([[Civics/civic_natural_capitalism|Natural Capitalism]] **or** [[Civics/civic_natural_capitalism_corporate|Eco-Conscious Market Model]])) **and** ((Has Upgraded Capital condition **or** (Regional Capitals **or** Continental Array **or** Continental Nexus)) **and** Has Eco Blocker condition))

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
