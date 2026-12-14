---
entity_type: "job"
game_id: "engineer"
name: "Engineer"
aliases:
  - "Engineer"
source_type: "vanilla-override"
category: "specialist"
related_civic_count: 12
variant_count: 4
cover: "[[Assets/Icons/Jobs/engineer.png]]"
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

# Engineer

![[Assets/Icons/Jobs/engineer.png|112]]

> [!summary] Specialist job
> The eternal mystery of the world is its comprehensibility.

## Job effects

Engineers turn Consumer Goods into Engineering Research

### Resources

| | Resource | Amount |
|---|---|---:|
| Produces | Engineering Research | +3 |
| Upkeep | Consumer Goods | 1.5 |

> [!example]- Conditional production and upkeep (7)
> - **Produces +1 Engineering Research** — when Engineer Is Nanotech Researcher
> - **Produces +1 Unity** — when Technocracy
> - **Costs 1 Nanites** — when Engineer Is Nanotech Researcher
> - **Produces +1 Trade** — when [[Civics/civic_distributism|Distributism]]
> - **Produces +1 Physics Research** — when Engineer Is Geoengineer
> - **Produces -0.5 Engineering Research** — when Engineer Is Geoengineer
> - **Costs 0.5 Consumer Goods** — when Engineer Is Geoengineer

### Planet and empire effects

- **Planet** — when Active Tradition: Entertainment Labs
  - **Amenities:** +200 _(scales with Job Amenities modifiers)_
- **Planet** — when (Trait: Steward of Learning **and** not [[Civics/civic_dystopian_society|Oppressive Autocracy]])
  - **Amenities:** +150 _(scales with Job Amenities modifiers)_
  - **Amenities:** +150 _(scales with Job Amenities modifiers)_
- **Planet** — when ([[Civics/civic_innovative_economy|Innovative Economy]] **or** [[Civics/civic_innovative_economy_corporate|Innovative Economy]])
  - **Trade Production:** +3 _(scales with Trader Bonus Workforce modifiers)_

## Related civics

### Civics that grant or remove this job

- [[Civics/civic_research_cooperatives|Research Cooperatives]] — +1 Engineer job per 20 Pops

> [!info]- Conditional civic interactions (8)
> - [[Civics/civic_cyber_demos_cratos|Cyber Democracy]] — Produces +1 Unity — when Technocracy condition
> - [[Civics/civic_cyber_dictatorship|Cyber Dictatorship]] — Produces +1 Unity — when Technocracy condition
> - [[Civics/civic_distributism|Distributism]] — Produces +1 Trade
> - [[Civics/civic_terraforming|Ecological Engineers]] — Produces +1 Physics Research; Produces -0.5 Engineering Research; Costs 0.5 Consumer Goods — when Geoengineer condition
> - [[Civics/civic_innovative_economy|Innovative Economy]] — Planet effects — Trade Production: +3 (scales with Trader Bonus Workforce modifiers) — when [[Civics/civic_innovative_economy|Innovative Economy]] **or** [[Civics/civic_innovative_economy_corporate|Innovative Economy]]
> - [[Civics/civic_innovative_economy_corporate|Innovative Economy]] — Planet effects — Trade Production: +3 (scales with Trader Bonus Workforce modifiers) — when [[Civics/civic_innovative_economy|Innovative Economy]] **or** [[Civics/civic_innovative_economy_corporate|Innovative Economy]]
> - [[Civics/civic_science_directorate|Science Directorate]] — Produces +1 Unity — when Technocracy condition
> - [[Civics/civic_technocracy|Technocracy]] — Produces +1 Unity — when Technocracy condition

> [!info]- Structure-mediated interactions (3)
> - [[Civics/civic_star_seekers|Star Seekers]] — Provided through **Deep Space Scanner** (+30 jobs)
> - [[Civics/civic_corporate_star_seekers|Stellar Encounters Ltd]] — Provided through **Deep Space Scanner** (+30 jobs)
> - [[Civics/civic_exploration|To Boldly Go]] — Provided through **Deep Space Scanner** (+30 jobs)

## Job variants

- [[Jobs/Variants/engineer--geoengineer|Geo-Physicist]] — replaces Engineer when ([[Civics/civic_terraforming|Ecological Engineers]] **and** Has Geo Blocker condition)
- [[Jobs/Variants/engineer--manufactorium_scraper|Dismantler]] — replaces Engineer when Deposit: Manufactorium Scrapyard
- [[Jobs/Variants/engineer--munitions_decommissioner|Munitions Decommissioner]] — replaces Engineer when Deposit: Weapon Extraction Facility
- [[Jobs/Variants/engineer--nanotech_researcher|Nanotech Researcher]] — replaces Engineer when (Nanite Research Facility **or** Nanite Research Complex)

## Eligibility

- Complex Specialist Job Check

> [!info]- Technical details and source
> **Game ID:** `engineer`
>
> **Classification:** Vanilla Override
>
> **Effective source:** [`common/pop_jobs/02_specialist_jobs_EaC.txt:600-815`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_star_seekers|Star Seekers]] / [[Civics/civic_corporate_star_seekers|Stellar Encounters Ltd]] / [[Civics/civic_exploration|To Boldly Go]] → [[Jobs/engineer|Engineer]] · provides jobs through a structure** (`derived`) — structure availability in `building_deep_space_scanner` (scripted triggers followed) — [`common/buildings/ethic_rebuild_buildings.txt:2378`](../../common/buildings/ethic_rebuild_buildings.txt)
> >   - Interaction: Provided through **Deep Space Scanner** (+30 jobs)
> >   - Condition: ((not Modifier: Thrall-World **and** Regular Empire condition **and** ([[Civics/civic_exploration|To Boldly Go]] **or** [[Civics/civic_star_seekers|Star Seekers]] **or** [[Civics/civic_corporate_star_seekers|Stellar Encounters Ltd]])) **and** (Has Upgraded Capital condition **or** (Regional Capitals **or** Continental Array **or** Continental Nexus)))
> > - **4 civics → [[Jobs/engineer|Engineer]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` via `is_technocracy` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:686-693`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Civics: [[Civics/civic_cyber_demos_cratos|Cyber Democracy]], [[Civics/civic_cyber_dictatorship|Cyber Dictatorship]], [[Civics/civic_science_directorate|Science Directorate]], [[Civics/civic_technocracy|Technocracy]]
> >   - Interaction: Produces +1 Unity — when Technocracy condition
> >   - Condition: Technocracy condition
> > - **[[Civics/civic_distributism|Distributism]] → [[Jobs/engineer|Engineer]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:702-707`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Produces +1 Trade
> >   - Condition: [[Civics/civic_distributism|Distributism]]
> > - **[[Civics/civic_innovative_economy|Innovative Economy]] / [[Civics/civic_innovative_economy_corporate|Innovative Economy]] → [[Jobs/engineer|Engineer]] · changes output or upkeep** (`exact`) — conditional job block `triggered_planet_modifier` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:772-783`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Planet effects — Trade Production: +3 (scales with Trader Bonus Workforce modifiers) — when [[Civics/civic_innovative_economy|Innovative Economy]] **or** [[Civics/civic_innovative_economy_corporate|Innovative Economy]]
> >   - Condition: ([[Civics/civic_innovative_economy|Innovative Economy]] **or** [[Civics/civic_innovative_economy_corporate|Innovative Economy]])
> > - **[[Civics/civic_research_cooperatives|Research Cooperatives]] → [[Jobs/engineer|Engineer]] · grants jobs** (`exact`) — modifier `job_engineer_per_pop` — [`common/governments/civics/EaC_civics.txt:6597`](../../common/governments/civics/EaC_civics.txt)
> >   - Interaction: +1 [[Jobs/engineer|Engineer]] job per 20 Pops
> > - **[[Civics/civic_terraforming|Ecological Engineers]] → [[Jobs/engineer|Engineer]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` via `engineer_is_geoengineer`, `has_geo_blocker` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:709-715`](../../common/pop_jobs/02_specialist_jobs_EaC.txt); conditional job block `resources.upkeep` via `engineer_is_geoengineer`, `has_geo_blocker` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:716-721`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Produces +1 Physics Research; Produces -0.5 Engineering Research; Costs 0.5 Consumer Goods — when Geoengineer condition
> >   - Condition: Geoengineer condition

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
