---
entity_type: "civic"
game_id: "civic_philosopher_king"
name: "Sage King"
aliases:
  - "Philosopher King"
  - "Sage King"
source_type: "vanilla-override"
job_count: 1
job_variant_count: 2
council_position_count: 1
cover: "[[Assets/Icons/Civics/civic_philosopher_king.png]]"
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

# Sage King

![[Assets/Icons/Civics/civic_philosopher_king.png|112]]

> [!summary] At a glance
> It is not enough to simply rule. The Ship of State must be guided by a king who wields enough wisdom and knowledge to steer it true.

## Civic effects

- Capital Buildings replace [[Jobs/politician|Politician]] jobs with Thinkers, who produce Unity, Society Research, and increase Amenities.

### Scripted modifiers

- **Ruler Skill:** +5
- **Edicts Cost:** -15%
- **Edicts Upkeep:** -15%

## Job interactions

### [[Jobs/politician|Politician]]

- Produces +0.5 Unity; Produces +1.5 Society Research; Planet effects — Amenities: +200 (scales with Job Amenities modifiers) — when Supervisor condition

**Job variants**

- [[Jobs/Variants/politician--noble_supervisor|Sage Aristocrat]] — replaces [[Jobs/politician|Politician]]
  - **All of the following must be true:**
    - Noble condition
    - Supervisor condition
- [[Jobs/Variants/politician--supervisor|Thinker]] — replaces [[Jobs/politician|Politician]] when Utopic Gov condition

## Requirements

### Empire availability

- **Ethics:** not Gestalt Consciousness

### Selection requirements

- **Ethics:** Fanatic Pacifist
- **Authority**
  - **One of the following must be true:**
    - Imperial
    - Dictatorial
- **Civics**
  - **None of the following may be true:**
    - [[Civics/civic_imperial_cult|Imperial Cult]]
    - [[Civics/civic_cyber_dictatorship|Cyber Dictatorship]]
    - [[Civics/civic_merchant_guilds|Financial Elite]]
    - [[Civics/civic_state_monopoly|Ruthless Capitalism]]
    - [[Civics/civic_exalted_priesthood|Theocracy]]
    - [[Civics/civic_technocracy|Technocracy]]
    - [[Civics/civic_bureaucracy|Enlightened Bureaucracy]]

## Council position

### Lord Chancellor

**Eligible leaders:** Commander, Scientist, Official

**Per Councilor level**

- **Councilor Exp Gain:** +3%

_Source: `vanilla:common/governments/councilors/00_councilors.txt:941-957`_

> [!info]- Technical details and source
> **Game ID:** `civic_philosopher_king`
>
> **Classification:** Vanilla Override
>
> **Effective source:** `Ethics and Civics Classic:common/governments/civics/EaC_civics.txt:519-579`
>
> **Definitions in the playset:** 2 (the file that loads last wins)
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_philosopher_king|Sage King]] → [[Jobs/politician|Politician]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` via `is_utopic_gov`, `politician_is_supervisor` — `Ethics and Civics Classic:common/pop_jobs/01_ruler_jobs_EaC.txt:452-460`; conditional job block `triggered_planet_modifier` via `is_utopic_gov`, `politician_is_supervisor` — `Ethics and Civics Classic:common/pop_jobs/01_ruler_jobs_EaC.txt:614-620`
> >   - Interaction: Produces +0.5 Unity; Produces +1.5 Society Research; Planet effects — Amenities: +200 (scales with Job Amenities modifiers) — when Supervisor condition
> >   - Condition: Supervisor condition
> > - **[[Civics/civic_philosopher_king|Sage King]] → [[Jobs/Variants/politician--noble_supervisor|Sage Aristocrat]] · is part of the variant condition** (`exact`) — swap trigger via `is_utopic_gov`, `politician_is_noble`, `politician_is_supervisor` — `Ethics and Civics Classic:common/pop_jobs/01_ruler_jobs_EaC.txt:242-251`
> >   - Interaction: Part of the activation condition: (Noble condition **and** Supervisor condition)
> >   - Condition: (Noble condition **and** Supervisor condition)
> > - **[[Civics/civic_philosopher_king|Sage King]] → [[Jobs/Variants/politician--supervisor|Thinker]] · is part of the variant condition** (`exact`) — swap trigger via `is_utopic_gov`, `politician_is_supervisor` — `Ethics and Civics Classic:common/pop_jobs/01_ruler_jobs_EaC.txt:206-214`
> >   - Interaction: Part of the activation condition: Utopic Gov condition
> >   - Condition: Utopic Gov condition

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
