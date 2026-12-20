---
entity_type: "civic"
game_id: "civic_police_state"
name: "Police State"
aliases:
  - "Police State"
source_type: "vanilla-override"
job_count: 2
job_variant_count: 0
council_position_count: 1
cover: "[[Assets/Icons/Civics/civic_police_state.png]]"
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

# Police State

![[Assets/Icons/Civics/civic_police_state.png|112]]

> [!summary] At a glance
> To quash any traces of dissent the population in this repressive society is carefully monitored and controlled by a large internal police force.

## Civic effects

- Unity per 100 [[Jobs/enforcer|Enforcers]] +1.
- Crime per 100 [[Jobs/enforcer|Enforcers]] -5.
- The Precinct House and Hall of Judgment have their Energy Credits upkeep increased.
- The Private Security Company Corporate Building generates additional Trade and adds +200 Trader jobs to our Capital.

### Scripted modifiers

- **Counter Espionage:** +15%
- **Enforcers Upkeep:** +15%
- **Stability:** +3
- **Enforcers Unity Production:** +1
- **Enforcer Jobs Bonus Workforce:** +10%
- **Attunement The Instrument Of Desire:** `@civic_attunement1`

## Job interactions

### [[Jobs/maginot_military_police|Maginot Military Police]]

- Produces +1 Unity

> [!info]- Description-only job references (1)
> - [[Jobs/enforcer|Enforcer]]

## Requirements

### Empire availability

- **Ethics:** not Gestalt Consciousness

### Selection requirements

- **Ethics**
  - **None of the following may be true:**
    - Libertarian
    - Fanatic Libertarian
- **Civics**
  - **None of the following may be true:**
    - [[Civics/civic_ultimate_collective|Totalitarian Utopia]]
    - [[Civics/civic_asceticism|Harmonious Collective]]
    - [[Civics/civic_civil_education|Civil Education]]

## Council position

### Supreme Judge

**Eligible leaders:** Commander, Official

**Per Councilor level**

- **Crime:** -1%
- **Edicts Cost:** -1%

_Source: `Ethics and Civics Classic:common/governments/councilors/00_ethics_rebuild_councilors.txt:903-919`_

> [!info]- Technical details and source
> **Game ID:** `civic_police_state`
>
> **Classification:** Vanilla Override
>
> **Effective source:** `Ethics and Civics Classic:common/governments/civics/EaC_civics.txt:748-831`
>
> **Definitions in the playset:** 2 (the file that loads last wins)
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_police_state|Police State]] → [[Jobs/enforcer|Enforcer]] · mentions the job** (`textual`) — localization `civic_tooltip_police_state_effects` — `Ethics and Civics Classic:localisation/english/replace/ethic_rebuild_l_english.yml:3222`
> >   - Interaction: Mentions the job
> > - **[[Civics/civic_police_state|Police State]] → [[Jobs/maginot_military_police|Maginot Military Police]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` — `Gigastructural Engineering & More (4.6):common/pop_jobs/giga_maginot_jobs.txt:682-688`
> >   - Interaction: Produces +1 Unity
> >   - Condition: [[Civics/civic_police_state|Police State]]

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
