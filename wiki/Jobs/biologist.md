---
entity_type: "job"
game_id: "biologist"
name: "Biologist"
aliases:
  - "Biologist"
source_type: "vanilla-override"
category: "specialist"
related_civic_count: 16
variant_count: 5
cover: "[[Assets/Icons/Jobs/biologist.png]]"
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

# Biologist

![[Assets/Icons/Jobs/biologist.png|112]]

> [!summary] Specialist job
> The eternal mystery of the world is its comprehensibility.

## Job effects

Biologists turn Consumer Goods into Society Research

### Resources

| | Resource | Amount |
|---|---|---:|
| Produces | Society Research | +3 |
| Upkeep | Consumer Goods | 1.5 |

> [!example]- Conditional production and upkeep (5)
> - **Produces +0.5 Society Research** — when Biologist Is Zookeeper
> - **Costs 0.5 Consumer Goods** — when Biologist Is Zookeeper
> - **Produces +1 Unity** — when Technocracy
> - **Produces +0.5 Unity** — when [[Civics/civic_eco_warfare|Defenders of Nature]]
> - **Produces +1 Trade** — when [[Civics/civic_distributism|Distributism]]

### Planet and empire effects

> [!example]- Conditional planet and empire effects (9)
> - **Planet** — when Active Tradition: Entertainment Labs
>   - **Amenities:** +200 _(scales with Job Amenities modifiers)_
> - **Planet** — when (Trait: Steward of Learning **and** not [[Civics/civic_dystopian_society|Oppressive Autocracy]])
>   - **Amenities:** +150 _(scales with Job Amenities modifiers)_
> - **Planet** — when (Biologist Is Ranger **and** none of ([[Civics/civic_dystopian_society|Oppressive Autocracy]] **or** [[Civics/civic_eco_warfare|Defenders of Nature]]))
>   - **Amenities:** +300 _(scales with Job Amenities modifiers)_
> - **Planet** — when (Biologist Is Vent Researcher **and** not [[Civics/civic_dystopian_society|Oppressive Autocracy]])
>   - **Amenities:** +300 _(scales with Job Amenities modifiers)_
> - **Planet** — when Biologist Is Zookeeper
>   - **Amenities:** +100 _(scales with Zoo Keeper Amenity Output)_
> - **Planet** — when (([[Civics/civic_innovative_economy|Innovative Economy]] **or** [[Civics/civic_innovative_economy_corporate|Innovative Economy]]) **and** not [[Civics/civic_dystopian_society|Oppressive Autocracy]])
>   - **Amenities:** +150 _(scales with Job Amenities modifiers)_
> - **Planet** — when (Biologist Is Ranger **and** [[Civics/civic_eco_warfare|Defenders of Nature]])
>   - **Crime:** -10
>   - **Defense Armies:** +2
> - **Empire** — when (Biologist Is Ranger **and** [[Civics/civic_eco_warfare|Defenders of Nature]])
>   - **Naval Cap:** +2

## Related civics

### Civics that grant or remove this job

- [[Civics/civic_research_cooperatives|Research Cooperatives]] — +1 Biologist job per 20 Pops

> [!info]- Conditional civic interactions (8)
> - [[Civics/civic_cyber_demos_cratos|Cyber Democracy]] — Produces +1 Unity — when Technocracy condition
> - [[Civics/civic_cyber_dictatorship|Cyber Dictatorship]] — Produces +1 Unity — when Technocracy condition
> - [[Civics/civic_eco_warfare|Defenders of Nature]]
>   - Planet effects — Amenities: +300 (scales with Job Amenities modifiers)
>   - Planet effects — Crime: -10; Defense Armies: +2; Empire effects — Naval Cap: +2 — when Ranger condition
>   - Produces +0.5 Unity
> - [[Civics/civic_distributism|Distributism]] — Produces +1 Trade
> - [[Civics/civic_innovative_economy|Innovative Economy]] — Planet effects — Amenities: +150 (scales with Job Amenities modifiers)
> - [[Civics/civic_innovative_economy_corporate|Innovative Economy]] — Planet effects — Amenities: +150 (scales with Job Amenities modifiers)
> - [[Civics/civic_science_directorate|Science Directorate]] — Produces +1 Unity — when Technocracy condition
> - [[Civics/civic_technocracy|Technocracy]] — Produces +1 Unity — when Technocracy condition

> [!info]- Structure-mediated interactions (5)
> - [[Civics/civic_naturalism|Ecotopia]] — Provided through **Ark Biosphere** (+100 jobs)
> - [[Civics/civic_keepers_harmony|Keepers of Harmony]] — Provided through **Garden Sanctuary** (+100 jobs)
> - [[Civics/civic_star_seekers|Star Seekers]] — Provided through **Deep Space Scanner** (+20 jobs)
> - [[Civics/civic_corporate_star_seekers|Stellar Encounters Ltd]] — Provided through **Deep Space Scanner** (+20 jobs)
> - [[Civics/civic_exploration|To Boldly Go]] — Provided through **Deep Space Scanner** (+20 jobs)

> [!info]- Description-only references (2)
> - [[Civics/civic_terraforming|Ecological Engineers]] — Mentions the job
> - [[Civics/civic_environmentalist|Natural Heritage]] — Mentions the job

## Job variants

- [[Jobs/Variants/biologist--archaeoengineers|Archaeo-Engineer]] — replaces Biologist when (Faculty of Archaeostudies **or** Has Primitive Artificial Planet Modifier condition)
- [[Jobs/Variants/biologist--ark_gardener|Ark Gardener]] — replaces Biologist when ((Ranger Lodge **or** Conservatory **or** Ark Biosphere **or** Garden Sanctuary **or** ([[Civics/civic_eco_warfare|Defenders of Nature]] **and** Has Eco Blocker condition)) **and** Nomadic)
- [[Jobs/Variants/biologist--ranger|Ranger]] — replaces Biologist when ((Ranger Lodge **or** Conservatory **or** Ark Biosphere **or** Garden Sanctuary **or** ([[Civics/civic_eco_warfare|Defenders of Nature]] **and** Has Eco Blocker condition)) **and** not Nomadic)
- [[Jobs/Variants/biologist--stratovent_researcher|Vent Researcher]] — replaces Biologist when (Modifier: Untouched Stratospheric Vents **or** Modifier: Stratospheric Vent Platforms)
- [[Jobs/Variants/biologist--xeno_zoo_keeper|Zookeeper]] — replaces Biologist when (Alien Zoo **or** Pinniped Sanctuary **or** Deposit: Alien Safari **or** Zone: Xenobiological Zoo)

## Eligibility

- Complex Specialist Job Check

> [!info]- Technical details and source
> **Game ID:** `biologist`
>
> **Classification:** Vanilla Override
>
> **Effective source:** [`common/pop_jobs/02_specialist_jobs_EaC.txt:335-598`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_star_seekers|Star Seekers]] / [[Civics/civic_corporate_star_seekers|Stellar Encounters Ltd]] / [[Civics/civic_exploration|To Boldly Go]] → [[Jobs/biologist|Biologist]] · provides jobs through a structure** (`derived`) — structure availability in `building_deep_space_scanner` (scripted triggers followed) — [`common/buildings/ethic_rebuild_buildings.txt:2377`](../../common/buildings/ethic_rebuild_buildings.txt)
> >   - Interaction: Provided through **Deep Space Scanner** (+20 jobs)
> >   - Condition: ((not Modifier: Thrall-World **and** Regular Empire condition **and** ([[Civics/civic_exploration|To Boldly Go]] **or** [[Civics/civic_star_seekers|Star Seekers]] **or** [[Civics/civic_corporate_star_seekers|Stellar Encounters Ltd]])) **and** (Has Upgraded Capital condition **or** (Regional Capitals **or** Continental Array **or** Continental Nexus)))
> > - **4 civics → [[Jobs/biologist|Biologist]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` via `is_technocracy` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:441-448`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Civics: [[Civics/civic_cyber_demos_cratos|Cyber Democracy]], [[Civics/civic_cyber_dictatorship|Cyber Dictatorship]], [[Civics/civic_science_directorate|Science Directorate]], [[Civics/civic_technocracy|Technocracy]]
> >   - Interaction: Produces +1 Unity — when Technocracy condition
> >   - Condition: Technocracy condition
> > - **[[Civics/civic_distributism|Distributism]] → [[Jobs/biologist|Biologist]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:458-463`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Produces +1 Trade
> >   - Condition: [[Civics/civic_distributism|Distributism]]
> > - **[[Civics/civic_eco_warfare|Defenders of Nature]] → [[Jobs/biologist|Biologist]] · changes output or upkeep** (`exact`) — conditional job block `triggered_planet_modifier` via `biologist_is_ranger_trigger`, `has_eco_blocker` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:502-514`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Planet effects — Amenities: +300 (scales with Job Amenities modifiers)
> >   - Condition: (Ranger condition **and** not ([[Civics/civic_dystopian_society|Oppressive Autocracy]] **or** [[Civics/civic_eco_warfare|Defenders of Nature]]))
> > - **[[Civics/civic_eco_warfare|Defenders of Nature]] → [[Jobs/biologist|Biologist]] · changes output or upkeep** (`exact`) — conditional job block `triggered_planet_modifier` via `biologist_is_ranger_trigger`, `has_eco_blocker` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:551-558`](../../common/pop_jobs/02_specialist_jobs_EaC.txt); conditional job block `triggered_country_modifier` via `biologist_is_ranger_trigger`, `has_eco_blocker` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:560-566`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Planet effects — Crime: -10; Defense Armies: +2; Empire effects — Naval Cap: +2 — when Ranger condition
> >   - Condition: (Ranger condition **and** [[Civics/civic_eco_warfare|Defenders of Nature]])
> > - **[[Civics/civic_eco_warfare|Defenders of Nature]] → [[Jobs/biologist|Biologist]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:449-456`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Produces +0.5 Unity
> >   - Condition: [[Civics/civic_eco_warfare|Defenders of Nature]]
> > - **[[Civics/civic_environmentalist|Natural Heritage]] → [[Jobs/biologist|Biologist]] · mentions the job** (`textual`) — localization `civic_tooltip_environmentalist_effects` — [`localisation/english/replace/ethic_rebuild_l_english.yml:2364`](../../localisation/english/replace/ethic_rebuild_l_english.yml)
> >   - Interaction: Mentions the job
> > - **[[Civics/civic_innovative_economy|Innovative Economy]] / [[Civics/civic_innovative_economy_corporate|Innovative Economy]] → [[Jobs/biologist|Biologist]] · changes output or upkeep** (`exact`) — conditional job block `triggered_planet_modifier` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:536-548`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Planet effects — Amenities: +150 (scales with Job Amenities modifiers)
> >   - Condition: (([[Civics/civic_innovative_economy|Innovative Economy]] **or** [[Civics/civic_innovative_economy_corporate|Innovative Economy]]) **and** not [[Civics/civic_dystopian_society|Oppressive Autocracy]])
> > - **[[Civics/civic_keepers_harmony|Keepers of Harmony]] → [[Jobs/biologist|Biologist]] · provides jobs through a structure** (`derived`) — structure availability in `building_nature_sanctuary_nomad` (scripted triggers followed) — [`common/buildings/ethic_rebuild_buildings.txt:1790`](../../common/buildings/ethic_rebuild_buildings.txt); structure availability in `building_nature_sanctuary_nomad` (scripted triggers followed) — [`common/buildings/ethic_rebuild_buildings.txt:1798`](../../common/buildings/ethic_rebuild_buildings.txt)
> >   - Interaction: Provided through **Garden Sanctuary** (+100 jobs)
> >   - Condition: ((Planet Class: Arkship **and** not Modifier: Thrall-World **and** ([[Civics/civic_keepers_harmony|Keepers of Harmony]] **and** (Regular Empire condition **and** Nomadic)) **and** not Ark Biosphere) **and** Type: Any)
> > - **[[Civics/civic_naturalism|Ecotopia]] → [[Jobs/biologist|Biologist]] · provides jobs through a structure** (`derived`) — structure availability in `building_national_park_nomad` (scripted triggers followed) — [`common/buildings/ethic_rebuild_buildings.txt:1240`](../../common/buildings/ethic_rebuild_buildings.txt); structure availability in `building_national_park_nomad` (scripted triggers followed) — [`common/buildings/ethic_rebuild_buildings.txt:1248`](../../common/buildings/ethic_rebuild_buildings.txt)
> >   - Interaction: Provided through **Ark Biosphere** (+100 jobs)
> >   - Condition: ((Planet Class: Arkship **and** not Modifier: Thrall-World **and** ([[Civics/civic_naturalism|Ecotopia]] **and** (Regular Empire condition **and** Nomadic)) **and** not Garden Sanctuary) **and** Type: Any)
> > - **[[Civics/civic_research_cooperatives|Research Cooperatives]] → [[Jobs/biologist|Biologist]] · grants jobs** (`exact`) — modifier `job_biologist_per_pop` — [`common/governments/civics/EaC_civics.txt:6596`](../../common/governments/civics/EaC_civics.txt)
> >   - Interaction: +1 [[Jobs/biologist|Biologist]] job per 20 Pops
> > - **[[Civics/civic_terraforming|Ecological Engineers]] → [[Jobs/biologist|Biologist]] · mentions the job** (`textual`) — localization `civic_terraforming_effects` — [`localisation/english/replace/ethic_rebuild_l_english.yml:4715`](../../localisation/english/replace/ethic_rebuild_l_english.yml)
> >   - Interaction: Mentions the job

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
