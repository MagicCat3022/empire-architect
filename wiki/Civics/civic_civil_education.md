---
entity_type: "civic"
game_id: "civic_civil_education"
name: "Civil Education"
aliases:
  - "Civil Education"
source_type: "vanilla-override"
job_count: 2
job_variant_count: 4
council_position_count: 1
cover: "[[Assets/Icons/Civics/civic_civil_education.png]]"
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

# Civil Education

![[Assets/Icons/Civics/civic_civil_education.png|112]]

> [!summary] At a glance
> In this empire, education has supplanted law enforcement. Through comprehensive preparation and strict course correction, they ensure that no individual is beyond the reach of learning. After all, there are no bad citizens - only bad educators.

## Civic effects

- Replaces all Enforcers with Educators
- Replaces building:building_precinct_house with building:building_state_academy

## Job interactions

### [[Jobs/enforcer|Enforcer]]

**Job variants**

- [[Jobs/Variants/enforcer--educator|Educator]] — replaces [[Jobs/enforcer|Enforcer]]
  - **One of the following must be true:**
    - [[Civics/civic_civil_education|Civil Education]]
    - [[Civics/civic_anarchy_utopia|Anarchist Utopia]]
    - [[Civics/civic_anarchy_ideals|Anarchist Ideals]]
- [[Jobs/Variants/enforcer--pirate_combat_instructor|Pirate Combat Instructor]] — replaces [[Jobs/enforcer|Enforcer]]
  - **All of the following must be true:**
    - ([[Civics/civic_anarchy_ideals|Anarchist Ideals]] **or** [[Civics/civic_anarchy_utopia|Anarchist Utopia]] **or** [[Civics/civic_civil_education|Civil Education]])
    - Pirate Empire condition

### [[Jobs/telepath|Telepath]]

**Job variants**

- [[Jobs/Variants/telepath--educator_telepath|Psionic Mentor]] — replaces [[Jobs/telepath|Telepath]]
  - **One of the following must be true:**
    - [[Civics/civic_civil_education|Civil Education]]
    - [[Civics/civic_anarchy_utopia|Anarchist Utopia]]
    - [[Civics/civic_anarchy_ideals|Anarchist Ideals]]

## Requirements

### Empire availability

- **Ethics:** not Gestalt Consciousness
- **Authority:** not Corporate

### Selection requirements

- **Civics**
  - **None of the following may be true:**
    - [[Civics/civic_anarchy_utopia|Anarchist Utopia]]
    - [[Civics/civic_anarchy_ideals|Anarchist Ideals]]
    - [[Civics/civic_police_state|Police State]]
    - [[Civics/civic_dystopian_society|Oppressive Autocracy]]

## Council position

### Head of Education

**Eligible leaders:** Scientist, Official

**Per Councilor level**

- **Upkeep:** -0.5%

_Source: `vanilla:common/governments/councilors/05_biogenesis_councilors.txt:69-84`_

> [!info]- Technical details and source
> **Game ID:** `civic_civil_education`
>
> **Classification:** Vanilla Override
>
> **Effective source:** `Ethics and Civics Classic:common/governments/civics/EaC_civics.txt:3685-3707`
>
> **Definitions in the playset:** 2 (the file that loads last wins)
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_civil_education|Civil Education]] → [[Jobs/educator|Educator]] · mentions the job** (`textual`) — localization `civic_civil_education_effects` — `vanilla:localisation/english/biogenesis_l_english.yml:2191`
> >   - Interaction: Mentions the job
> > - **[[Civics/civic_civil_education|Civil Education]] → [[Jobs/enforcer|Enforcer]] · mentions the job** (`textual`) — localization `civic_civil_education_effects` — `vanilla:localisation/english/biogenesis_l_english.yml:2191`
> >   - Interaction: Mentions the job
> > - **[[Civics/civic_civil_education|Civil Education]] → [[Jobs/Variants/dystopian_enforcer--educator|Educator]] · is part of the variant condition** (`exact`) — swap trigger via `enforcer_is_educator_trigger` — `Ethics and Civics Classic:common/pop_jobs/01_ruler_jobs_EaC.txt:769-779`
> >   - Interaction: Part of the activation condition: ([[Civics/civic_civil_education|Civil Education]] **or** [[Civics/civic_anarchy_utopia|Anarchist Utopia]] **or** [[Civics/civic_anarchy_ideals|Anarchist Ideals]])
> >   - Condition: ([[Civics/civic_civil_education|Civil Education]] **or** [[Civics/civic_anarchy_utopia|Anarchist Utopia]] **or** [[Civics/civic_anarchy_ideals|Anarchist Ideals]])
> > - **[[Civics/civic_civil_education|Civil Education]] → [[Jobs/Variants/enforcer--educator|Educator]] · is part of the variant condition** (`exact`) — swap trigger via `enforcer_is_educator_trigger` — `Ethics and Civics Classic:common/pop_jobs/02_specialist_jobs_EaC.txt:823-833`
> >   - Interaction: Part of the activation condition: ([[Civics/civic_civil_education|Civil Education]] **or** [[Civics/civic_anarchy_utopia|Anarchist Utopia]] **or** [[Civics/civic_anarchy_ideals|Anarchist Ideals]])
> >   - Condition: ([[Civics/civic_civil_education|Civil Education]] **or** [[Civics/civic_anarchy_utopia|Anarchist Utopia]] **or** [[Civics/civic_anarchy_ideals|Anarchist Ideals]])
> > - **[[Civics/civic_civil_education|Civil Education]] → [[Jobs/Variants/enforcer--pirate_combat_instructor|Pirate Combat Instructor]] · is part of the variant condition** (`exact`) — swap trigger via `enforcer_is_pirate_combat_instructor`, `is_pirate_empire` — `Ethics and Civics Classic:common/pop_jobs/02_specialist_jobs_EaC.txt:834-844`
> >   - Interaction: Part of the activation condition: (([[Civics/civic_anarchy_ideals|Anarchist Ideals]] **or** [[Civics/civic_anarchy_utopia|Anarchist Utopia]] **or** [[Civics/civic_civil_education|Civil Education]]) **and** Pirate Empire condition)
> >   - Condition: (([[Civics/civic_anarchy_ideals|Anarchist Ideals]] **or** [[Civics/civic_anarchy_utopia|Anarchist Utopia]] **or** [[Civics/civic_civil_education|Civil Education]]) **and** Pirate Empire condition)
> > - **[[Civics/civic_civil_education|Civil Education]] → [[Jobs/Variants/telepath--educator_telepath|Psionic Mentor]] · is part of the variant condition** (`exact`) — swap trigger via `enforcer_is_educator_trigger` — `Ethics and Civics Classic:common/pop_jobs/02_specialist_jobs_EaC.txt:1042-1052`
> >   - Interaction: Part of the activation condition: ([[Civics/civic_civil_education|Civil Education]] **or** [[Civics/civic_anarchy_utopia|Anarchist Utopia]] **or** [[Civics/civic_anarchy_ideals|Anarchist Ideals]])
> >   - Condition: ([[Civics/civic_civil_education|Civil Education]] **or** [[Civics/civic_anarchy_utopia|Anarchist Utopia]] **or** [[Civics/civic_anarchy_ideals|Anarchist Ideals]])

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
