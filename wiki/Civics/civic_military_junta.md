---
entity_type: "civic"
game_id: "civic_military_junta"
name: "Military Council"
aliases:
  - "Military Council"
  - "Military Junta"
source_type: "mod-new"
job_count: 2
job_variant_count: 2
council_position_count: 1
cover: "[[Assets/Icons/Civics/civic_military_junta.png]]"
cssclasses:
  - "eac-entry"
  - "eac-civic"
tags:
  - "stellaris"
  - "eac-wiki"
  - "civic"
---

<!-- BEGIN GENERATED: eac-wiki -->

[[Home|Home]] › [[Civics/Index|Civics]]

# Military Council

![[Assets/Icons/Civics/civic_military_junta.png|112]]

> [!summary] At a glance
> This society's government is dominated by a coalition of the most powerful military leaders.

## Civic effects

- Capital Buildings replace [[Jobs/politician|Politician]] Jobs with [[Jobs/commandante|Commanders]], who increase Naval Capacity, spawn Defense Armies, increase planetary Stability and reduce damage from Bombardment.

### Scripted modifiers

- **Commander Exp Gain:** +0.6
- **Commanders Upkeep:** +25%

## Job interactions

### [[Jobs/politician|Politician]]

- +1 [[Jobs/politician|Politician]] job per 25 Pops
- Produces -1 Unity — when Commandante condition **or** Commandante Pirate condition
- Planet effects — Orbital Bombardment Damage: -0.075; Stability: +1.5; Defense Armies: +1; Empire effects — Naval Cap: +1.5 — when Commandante condition

**Job variants**

- [[Jobs/Variants/politician--commandante|Commander]] — replaces [[Jobs/politician|Politician]] when Stratocracy condition
- [[Jobs/Variants/politician--noble_commandante|Noble Commander]] — replaces [[Jobs/politician|Politician]]
  - **All of the following must be true:**
    - Noble condition
    - Commandante condition

## Requirements

### Empire availability

- **Ethics:** not Gestalt Consciousness
- **Authority:** not Corporate

### Selection requirements

- **Ethics:** Fanatic Militarist
- **Authority:** Oligarchic
- **Civics**
  - **None of the following may be true:**
    - [[Civics/civic_stratocracy|Ordered Stratocracy]]
    - [[Civics/civic_exalted_priesthood|Theocracy]]
    - [[Civics/civic_divine_council|Divine Council]]
    - [[Civics/civic_technocracy|Technocracy]]
    - [[Civics/civic_science_directorate|Science Directorate]]
    - [[Civics/civic_merchant_guilds|Financial Elite]]
    - [[Civics/civic_state_monopoly|Ruthless Capitalism]]

## Council position

### Stellar Militia Marshal

**Eligible leaders:** Commander

**Per Councilor level**

- **Commander Cap:** +0.35
- **Armies Upkeep:** -3%

_Source: [`common/governments/councilors/00_ethics_rebuild_councilors.txt:1306-1321`](../../common/governments/councilors/00_ethics_rebuild_councilors.txt)_

> [!info]- Technical details and source
> **Game ID:** `civic_military_junta`
>
> **Classification:** Mod New
>
> **Effective source:** [`common/governments/civics/EaC_civics.txt:6506-6537`](../../common/governments/civics/EaC_civics.txt)
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_military_junta|Military Council]] → [[Jobs/commandante|Commander]] · mentions the job** (`textual`) — localization `civic_tooltip_military_junta_effects` — [`localisation/english/replace/ethic_rebuild_l_english.yml:2453`](../../localisation/english/replace/ethic_rebuild_l_english.yml)
> >   - Interaction: Mentions the job
> > - **[[Civics/civic_military_junta|Military Council]] → [[Jobs/politician|Politician]] · grants jobs** (`exact`) — modifier `job_politician_per_pop` — [`common/governments/civics/EaC_civics.txt:6533`](../../common/governments/civics/EaC_civics.txt)
> >   - Interaction: +1 [[Jobs/politician|Politician]] job per 25 Pops
> > - **[[Civics/civic_military_junta|Military Council]] → [[Jobs/politician|Politician]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` via `is_pirate_empire`, `is_stratocracy`, `politician_is_commandante`, `politician_is_commandante_pirate` — [`common/pop_jobs/01_ruler_jobs_EaC.txt:429-439`](../../common/pop_jobs/01_ruler_jobs_EaC.txt)
> >   - Interaction: Produces -1 Unity — when Commandante condition **or** Commandante Pirate condition
> >   - Condition: (Commandante condition **or** Commandante Pirate condition)
> > - **[[Civics/civic_military_junta|Military Council]] → [[Jobs/politician|Politician]] · changes output or upkeep** (`exact`) — conditional job block `triggered_country_modifier` via `is_stratocracy`, `politician_is_commandante` — [`common/pop_jobs/01_ruler_jobs_EaC.txt:582-587`](../../common/pop_jobs/01_ruler_jobs_EaC.txt); conditional job block `triggered_planet_modifier` via `is_stratocracy`, `politician_is_commandante` — [`common/pop_jobs/01_ruler_jobs_EaC.txt:588-595`](../../common/pop_jobs/01_ruler_jobs_EaC.txt)
> >   - Interaction: Planet effects — Orbital Bombardment Damage: -0.075; Stability: +1.5; Defense Armies: +1; Empire effects — Naval Cap: +1.5 — when Commandante condition
> >   - Condition: Commandante condition
> > - **[[Civics/civic_military_junta|Military Council]] → [[Jobs/Variants/politician--commandante|Commander]] · is part of the variant condition** (`exact`) — swap trigger via `is_stratocracy`, `politician_is_commandante` — [`common/pop_jobs/01_ruler_jobs_EaC.txt:215-223`](../../common/pop_jobs/01_ruler_jobs_EaC.txt)
> >   - Interaction: Part of the activation condition: Stratocracy condition
> >   - Condition: Stratocracy condition
> > - **[[Civics/civic_military_junta|Military Council]] → [[Jobs/Variants/politician--noble_commandante|Noble Commander]] · is part of the variant condition** (`exact`) — swap trigger via `is_stratocracy`, `politician_is_commandante`, `politician_is_noble` — [`common/pop_jobs/01_ruler_jobs_EaC.txt:252-261`](../../common/pop_jobs/01_ruler_jobs_EaC.txt)
> >   - Interaction: Part of the activation condition: (Noble condition **and** Commandante condition)
> >   - Condition: (Noble condition **and** Commandante condition)

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
