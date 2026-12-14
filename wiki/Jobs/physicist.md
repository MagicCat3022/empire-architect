---
entity_type: "job"
game_id: "physicist"
name: "Physicist"
aliases:
  - "Physicist"
source_type: "vanilla-override"
category: "specialist"
related_civic_count: 11
variant_count: 5
cover: "[[Assets/Icons/Jobs/physicist.png]]"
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

# Physicist

![[Assets/Icons/Jobs/physicist.png|112]]

> [!summary] Specialist job
> The eternal mystery of the world is its comprehensibility.

## Job effects

Physicists turn Consumer Goods into Physics Research

### Resources

| | Resource | Amount |
|---|---|---:|
| Produces | Physics Research | +3 |
| Upkeep | Consumer Goods | 1.5 |

> [!example]- Conditional production and upkeep (6)
> - **Produces +2 Physics Research** — when (Physicist Is Astrometeorologist **and** (Environmental Effects **or** Star Flag: Storm System))
> - **Produces +1 Unity** — when Technocracy
> - **Produces +1 Trade** — when [[Civics/civic_distributism|Distributism]]
> - **Produces +1 Physics Research** — when Physicist Is Space Time Researcher
> - **Produces +0.2 Sr Dark Matter** — when Physicist Is Space Time Researcher
> - **Costs 1.5 Consumer Goods** — when Physicist Is Space Time Researcher

### Planet and empire effects

> [!example]- Conditional planet and empire effects (11)
> - **Planet** — when Active Tradition: Entertainment Labs
>   - **Amenities:** +200 _(scales with Job Amenities modifiers)_
> - **Planet** — when (Physicist Is Astrometeorologist **and** Green **and** not Gestalt)
>   - **Green Ethic Attraction:** +5%
> - **Planet** — when (Physicist Is Astrometeorologist **and** (Environmental Effects **or** Star Flag: Storm System) **and** Owner **and** Green **and** not Gestalt)
>   - **Green Ethic Attraction:** +5%
> - **Planet** — when (Physicist Is Astrometeorologist **and** Owner **and** Industrial **and** not Gestalt)
>   - **Industrial Ethic Attraction:** +5%
> - **Planet** — when ([[Civics/civic_innovative_economy|Innovative Economy]] **or** [[Civics/civic_innovative_economy_corporate|Innovative Economy]])
>   - **Trade Production:** +3 _(scales with Trader Bonus Workforce modifiers)_
> - **Planet** — when (Physicist Is Astrometeorologist **and** (Environmental Effects **or** Star Flag: Storm System) **and** Industrial **and** not Gestalt)
>   - **Industrial Ethic Attraction:** +5%
> - **Planet** — when (Trait: Steward of Learning **and** not [[Civics/civic_dystopian_society|Oppressive Autocracy]])
>   - **Amenities:** +150 _(scales with Job Amenities modifiers)_
> - **Planet** — when (Modifier: Inter-Dimensional Trade **and** not [[Civics/civic_dystopian_society|Oppressive Autocracy]])
>   - **Amenities:** +600 _(scales with Job Amenities modifiers)_
> - **Planet** — when (Modifier: Booming Inter-Dimensional Trade **and** not [[Civics/civic_dystopian_society|Oppressive Autocracy]])
>   - **Amenities:** +1200 _(scales with Job Amenities modifiers)_
> - **Planet** — when (Modifier: Reduced Inter-Dimensional Trade **and** not [[Civics/civic_dystopian_society|Oppressive Autocracy]])
>   - **Amenities:** +300 _(scales with Job Amenities modifiers)_
> - **Planet** — when (Modifier: Inter-Dimensional Crisis **and** not [[Civics/civic_dystopian_society|Oppressive Autocracy]])
>   - **Amenities:** +200 _(scales with Job Amenities modifiers)_

## Related civics

### Civics that grant or remove this job

- [[Civics/civic_research_cooperatives|Research Cooperatives]] — +1 Physicist job per 20 Pops

> [!info]- Conditional civic interactions (7)
> - [[Civics/civic_cyber_demos_cratos|Cyber Democracy]] — Produces +1 Unity — when Technocracy condition
> - [[Civics/civic_cyber_dictatorship|Cyber Dictatorship]] — Produces +1 Unity — when Technocracy condition
> - [[Civics/civic_distributism|Distributism]] — Produces +1 Trade
> - [[Civics/civic_innovative_economy|Innovative Economy]] — Planet effects — Trade Production: +3 (scales with Trader Bonus Workforce modifiers) — when [[Civics/civic_innovative_economy|Innovative Economy]] **or** [[Civics/civic_innovative_economy_corporate|Innovative Economy]]
> - [[Civics/civic_innovative_economy_corporate|Innovative Economy]] — Planet effects — Trade Production: +3 (scales with Trader Bonus Workforce modifiers) — when [[Civics/civic_innovative_economy|Innovative Economy]] **or** [[Civics/civic_innovative_economy_corporate|Innovative Economy]]
> - [[Civics/civic_science_directorate|Science Directorate]] — Produces +1 Unity — when Technocracy condition
> - [[Civics/civic_technocracy|Technocracy]] — Produces +1 Unity — when Technocracy condition

> [!info]- Structure-mediated interactions (3)
> - [[Civics/civic_star_seekers|Star Seekers]] — Provided through **Deep Space Scanner** (+50 jobs)
> - [[Civics/civic_corporate_star_seekers|Stellar Encounters Ltd]] — Provided through **Deep Space Scanner** (+50 jobs)
> - [[Civics/civic_exploration|To Boldly Go]] — Provided through **Deep Space Scanner** (+50 jobs)

## Job variants

- [[Jobs/Variants/physicist--astral_meteorologist|Astral-Meteorologist]] — replaces Physicist when (Astral Researcher condition **and** Astrometeorologist condition)
- [[Jobs/Variants/physicist--astral_researcher|Astral Researcher]] — replaces Physicist when (Astral Siphon **or** Astral Funnel **or** Astral Nexus)
- [[Jobs/Variants/physicist--astrometeorologist|Astrometeorologist]] — replaces Physicist when Astrometeorology Observatory
- [[Jobs/Variants/physicist--dimensional_portal_researcher|Dimensional Portal Researcher]] — replaces Physicist when Deposit: Portal Research Area
- [[Jobs/Variants/physicist--space_time_anomaly_researcher|Space-Time Anomaly Researcher]] — replaces Physicist when Deposit: Space-Time Anomaly

## Eligibility

- Complex Specialist Job Check

> [!info]- Technical details and source
> **Game ID:** `physicist`
>
> **Classification:** Vanilla Override
>
> **Effective source:** [`common/pop_jobs/02_specialist_jobs_EaC.txt:4-333`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_star_seekers|Star Seekers]] / [[Civics/civic_corporate_star_seekers|Stellar Encounters Ltd]] / [[Civics/civic_exploration|To Boldly Go]] → [[Jobs/physicist|Physicist]] · provides jobs through a structure** (`derived`) — structure availability in `building_deep_space_scanner` (scripted triggers followed) — [`common/buildings/ethic_rebuild_buildings.txt:2376`](../../common/buildings/ethic_rebuild_buildings.txt)
> >   - Interaction: Provided through **Deep Space Scanner** (+50 jobs)
> >   - Condition: ((not Modifier: Thrall-World **and** Regular Empire condition **and** ([[Civics/civic_exploration|To Boldly Go]] **or** [[Civics/civic_star_seekers|Star Seekers]] **or** [[Civics/civic_corporate_star_seekers|Stellar Encounters Ltd]])) **and** (Has Upgraded Capital condition **or** (Regional Capitals **or** Continental Array **or** Continental Nexus)))
> > - **4 civics → [[Jobs/physicist|Physicist]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` via `is_technocracy` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:109-116`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Civics: [[Civics/civic_cyber_demos_cratos|Cyber Democracy]], [[Civics/civic_cyber_dictatorship|Cyber Dictatorship]], [[Civics/civic_science_directorate|Science Directorate]], [[Civics/civic_technocracy|Technocracy]]
> >   - Interaction: Produces +1 Unity — when Technocracy condition
> >   - Condition: Technocracy condition
> > - **[[Civics/civic_distributism|Distributism]] → [[Jobs/physicist|Physicist]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:118-123`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Produces +1 Trade
> >   - Condition: [[Civics/civic_distributism|Distributism]]
> > - **[[Civics/civic_innovative_economy|Innovative Economy]] / [[Civics/civic_innovative_economy_corporate|Innovative Economy]] → [[Jobs/physicist|Physicist]] · changes output or upkeep** (`exact`) — conditional job block `triggered_planet_modifier` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:214-225`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Planet effects — Trade Production: +3 (scales with Trader Bonus Workforce modifiers) — when [[Civics/civic_innovative_economy|Innovative Economy]] **or** [[Civics/civic_innovative_economy_corporate|Innovative Economy]]
> >   - Condition: ([[Civics/civic_innovative_economy|Innovative Economy]] **or** [[Civics/civic_innovative_economy_corporate|Innovative Economy]])
> > - **[[Civics/civic_research_cooperatives|Research Cooperatives]] → [[Jobs/physicist|Physicist]] · grants jobs** (`exact`) — modifier `job_physicist_per_pop` — [`common/governments/civics/EaC_civics.txt:6595`](../../common/governments/civics/EaC_civics.txt)
> >   - Interaction: +1 [[Jobs/physicist|Physicist]] job per 20 Pops

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
