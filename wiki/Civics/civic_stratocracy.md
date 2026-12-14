---
entity_type: "civic"
game_id: "civic_stratocracy"
name: "Ordered Stratocracy"
aliases:
  - "Ordered Stratocracy"
  - "Stratocracy"
source_type: "mod-new"
job_count: 4
job_variant_count: 2
council_position_count: 1
cover: "[[Assets/Icons/Civics/civic_stratocracy.png]]"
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

# Ordered Stratocracy

![[Assets/Icons/Civics/civic_stratocracy.png|112]]

> [!summary] At a glance
> In a stratocracy the state and the military are effectively and constitutionally the same. Administrative positions are usually occupied by active or honorably discharged military officers.

## Civic effects

- Capital Buildings replace [[Jobs/politician|Politician]] Jobs with [[Jobs/commandante|Commanders]], who increase Naval Capacity, spawn Defense Armies, increase planetary Stability and reduce damage from Bombardment.
- [[Jobs/bureaucrat|Bureaucrats]] increase Resources from Jobs

### Scripted modifiers

- **Commander Cap:** +2
- **Tradition Cost Empire Size:** -20%
- **Rivalries Influence Production:** +25%

## Job interactions

### [[Jobs/planetary_guard|Planetary Guard]]

- +1 [[Jobs/planetary_guard|Planetary Guard]] job per 50 Pops

### [[Jobs/politician|Politician]]

- Produces -1 Unity — when Commandante condition **or** Commandante Pirate condition
- Planet effects — Orbital Bombardment Damage: -0.075; Stability: +1.5; Defense Armies: +1; Empire effects — Naval Cap: +1.5 — when Commandante condition

**Job variants**

- [[Jobs/Variants/politician--commandante|Commander]] — replaces [[Jobs/politician|Politician]] when Stratocracy condition
- [[Jobs/Variants/politician--noble_commandante|Noble Commander]] — replaces [[Jobs/politician|Politician]]
  - **All of the following must be true:**
    - Noble condition
    - Commandante condition

> [!info]- Description-only job references (1)
> - [[Jobs/bureaucrat|Bureaucrat]]

## Requirements

### Empire availability

- **Ethics:** not Gestalt Consciousness

### Selection requirements

- **Ethics**
  - **One of the following must be true:**
    - Militarist
    - Fanatic Militarist
- **Civics**
  - **All of the following must be true:**
    - **None of the following may be true:**
      - [[Civics/civic_military_dictatorship|War Lord]]
      - [[Civics/civic_military_dictatorship_corporate|Pirate Lord]]
      - [[Civics/civic_military_junta|Military Council]]
      - [[Civics/civic_citizen_service|Stratocratic Republic]]
      - [[Civics/civic_exalted_priesthood|Theocracy]]
      - [[Civics/civic_imperial_cult|Imperial Cult]]
      - [[Civics/civic_divine_council|Divine Council]]
      - [[Civics/civic_spiritual_democracy|Theocratic Republic]]
      - [[Civics/civic_technocracy|Technocracy]]
      - [[Civics/civic_cyber_dictatorship|Cyber Dictatorship]]
      - [[Civics/civic_science_directorate|Science Directorate]]
      - [[Civics/civic_cyber_demos_cratos|Cyber Democracy]]
      - [[Civics/civic_merchant_guilds|Financial Elite]]
      - [[Civics/civic_state_monopoly|Ruthless Capitalism]]
    - not [[Civics/civic_anarchy_utopia|Anarchist Utopia]]

## Council position

### Internal Security Director

**Eligible leaders:** Scientist, Commander

**Per Councilor level**

- **Crime:** -1%
- **Enforcers Unity Production:** +10%

_Source: [`common/governments/councilors/00_ethics_rebuild_councilors.txt:1446-1462`](../../common/governments/councilors/00_ethics_rebuild_councilors.txt)_

> [!info]- Technical details and source
> **Game ID:** `civic_stratocracy`
>
> **Classification:** Mod New
>
> **Effective source:** [`common/governments/civics/EaC_civics.txt:6788-6836`](../../common/governments/civics/EaC_civics.txt)
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_stratocracy|Ordered Stratocracy]] → [[Jobs/bureaucrat|Bureaucrat]] · mentions the job** (`textual`) — localization `civic_stratocracy_effects` — [`localisation/english/replace/ethic_rebuild_l_english.yml:2445`](../../localisation/english/replace/ethic_rebuild_l_english.yml)
> >   - Interaction: Mentions the job
> > - **[[Civics/civic_stratocracy|Ordered Stratocracy]] → [[Jobs/commandante|Commander]] · mentions the job** (`textual`) — localization `civic_stratocracy_effects` — [`localisation/english/replace/ethic_rebuild_l_english.yml:2445`](../../localisation/english/replace/ethic_rebuild_l_english.yml)
> >   - Interaction: Mentions the job
> > - **[[Civics/civic_stratocracy|Ordered Stratocracy]] → [[Jobs/planetary_guard|Planetary Guard]] · grants jobs** (`exact`) — modifier `job_planetary_guard_per_pop` — [`common/governments/civics/EaC_civics.txt:6798`](../../common/governments/civics/EaC_civics.txt)
> >   - Interaction: +1 [[Jobs/planetary_guard|Planetary Guard]] job per 50 Pops
> > - **[[Civics/civic_stratocracy|Ordered Stratocracy]] → [[Jobs/politician|Politician]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` via `is_pirate_empire`, `is_stratocracy`, `politician_is_commandante`, `politician_is_commandante_pirate` — [`common/pop_jobs/01_ruler_jobs_EaC.txt:429-439`](../../common/pop_jobs/01_ruler_jobs_EaC.txt)
> >   - Interaction: Produces -1 Unity — when Commandante condition **or** Commandante Pirate condition
> >   - Condition: (Commandante condition **or** Commandante Pirate condition)
> > - **[[Civics/civic_stratocracy|Ordered Stratocracy]] → [[Jobs/politician|Politician]] · changes output or upkeep** (`exact`) — conditional job block `triggered_country_modifier` via `is_stratocracy`, `politician_is_commandante` — [`common/pop_jobs/01_ruler_jobs_EaC.txt:582-587`](../../common/pop_jobs/01_ruler_jobs_EaC.txt); conditional job block `triggered_planet_modifier` via `is_stratocracy`, `politician_is_commandante` — [`common/pop_jobs/01_ruler_jobs_EaC.txt:588-595`](../../common/pop_jobs/01_ruler_jobs_EaC.txt)
> >   - Interaction: Planet effects — Orbital Bombardment Damage: -0.075; Stability: +1.5; Defense Armies: +1; Empire effects — Naval Cap: +1.5 — when Commandante condition
> >   - Condition: Commandante condition
> > - **[[Civics/civic_stratocracy|Ordered Stratocracy]] → [[Jobs/Variants/politician--commandante|Commander]] · is part of the variant condition** (`exact`) — swap trigger via `is_stratocracy`, `politician_is_commandante` — [`common/pop_jobs/01_ruler_jobs_EaC.txt:215-223`](../../common/pop_jobs/01_ruler_jobs_EaC.txt)
> >   - Interaction: Part of the activation condition: Stratocracy condition
> >   - Condition: Stratocracy condition
> > - **[[Civics/civic_stratocracy|Ordered Stratocracy]] → [[Jobs/Variants/politician--noble_commandante|Noble Commander]] · is part of the variant condition** (`exact`) — swap trigger via `is_stratocracy`, `politician_is_commandante`, `politician_is_noble` — [`common/pop_jobs/01_ruler_jobs_EaC.txt:252-261`](../../common/pop_jobs/01_ruler_jobs_EaC.txt)
> >   - Interaction: Part of the activation condition: (Noble condition **and** Commandante condition)
> >   - Condition: (Noble condition **and** Commandante condition)

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
