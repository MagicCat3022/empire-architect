---
entity_type: "civic"
game_id: "civic_martial_brotherhood"
name: "Martial Brotherhood"
aliases:
  - "Martial Brotherhood"
source_type: "mod-new"
job_count: 4
job_variant_count: 0
council_position_count: 1
cover: "[[Assets/Icons/Civics/civic_martial_brotherhood.png]]"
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

# Martial Brotherhood

![[Assets/Icons/Civics/civic_martial_brotherhood.png|112]]

> [!summary] At a glance
> The armed forces are considered to be an integral part of this society - a symbol of its unity and collectivism. To serve is an honor rather than an a debt or an obligation.

## Civic effects

- Unity per 100 [[Jobs/soldier|Soldiers]] +2.
- Military Academies provide an additional +200 Housing and produce Unity.
- The Militarist faction provides additional approval.

### Scripted modifiers

- **Army Morale:** +0.25
- **Armies Upkeep:** -15%
- **Category Military Theory Research Speed:** +40%

## Job interactions

### [[Jobs/gladiator|Gladiator]]

- Produces +0.25 Unity

### [[Jobs/planetary_guard|Planetary Guard]]

- Produces +1 Unity

### [[Jobs/soldier|Soldier]]

- Produces +2 Unity
- +1 [[Jobs/soldier|Soldier]] job per 25 Pops

## Requirements

### Empire availability

- **Ethics:** not Gestalt Consciousness
- **Authority:** not Corporate

### Selection requirements

- **Ethics**
  - **All of the following must be true:**
    - **One of the following must be true:**
      - Militarist
      - Fanatic Militarist
    - **One of the following must be true:**
      - Cooperative
      - Fanatic Cooperative

## Council position

### Military Theorist

**Eligible leaders:** Commander

**Per Councilor level**

- **Category Military Theory Research Speed:** +10%

_Source: [`common/governments/councilors/00_ethics_rebuild_councilors.txt:625-639`](../../common/governments/councilors/00_ethics_rebuild_councilors.txt)_

> [!info]- Technical details and source
> **Game ID:** `civic_martial_brotherhood`
>
> **Classification:** Mod New
>
> **Effective source:** [`common/governments/civics/EaC_civics.txt:5177-5204`](../../common/governments/civics/EaC_civics.txt)
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_martial_brotherhood|Martial Brotherhood]] → [[Jobs/gladiator|Gladiator]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` — [`common/pop_jobs/ethic_rebuild_jobs.txt:3700-3708`](../../common/pop_jobs/ethic_rebuild_jobs.txt)
> >   - Interaction: Produces +0.25 Unity
> >   - Condition: [[Civics/civic_martial_brotherhood|Martial Brotherhood]]
> > - **[[Civics/civic_martial_brotherhood|Martial Brotherhood]] → [[Jobs/planetary_guard|Planetary Guard]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` — [`common/pop_jobs/ethic_rebuild_jobs.txt:774-781`](../../common/pop_jobs/ethic_rebuild_jobs.txt)
> >   - Interaction: Produces +1 Unity
> >   - Condition: [[Civics/civic_martial_brotherhood|Martial Brotherhood]]
> > - **[[Civics/civic_martial_brotherhood|Martial Brotherhood]] → [[Jobs/primitive_warrior_2|Soldier]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` — [`common/pop_jobs/PrimPlayer_primitive_jobs.txt:2435-2442`](../../common/pop_jobs/PrimPlayer_primitive_jobs.txt)
> >   - Interaction: Produces +2 Unity
> >   - Condition: [[Civics/civic_martial_brotherhood|Martial Brotherhood]]
> > - **[[Civics/civic_martial_brotherhood|Martial Brotherhood]] → [[Jobs/soldier|Soldier]] · grants jobs** (`exact`) — modifier `job_soldier_per_pop` — [`common/governments/civics/EaC_civics.txt:5199`](../../common/governments/civics/EaC_civics.txt)
> >   - Interaction: +1 [[Jobs/soldier|Soldier]] job per 25 Pops
> > - **[[Civics/civic_martial_brotherhood|Martial Brotherhood]] → [[Jobs/soldier|Soldier]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:3151-3159`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Produces +2 Unity
> >   - Condition: [[Civics/civic_martial_brotherhood|Martial Brotherhood]]

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
