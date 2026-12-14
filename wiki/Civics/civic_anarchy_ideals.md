---
entity_type: "civic"
game_id: "civic_anarchy_ideals"
name: "Anarchist Ideals"
aliases:
  - "Anarchist Ideals"
  - "Anarchy Ideals"
source_type: "mod-new"
job_count: 4
job_variant_count: 7
council_position_count: 1
cover: "[[Assets/Icons/Civics/civic_anarchy_ideals.png]]"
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

# Anarchist Ideals

![[Assets/Icons/Civics/civic_anarchy_ideals.png|112]]

> [!summary] At a glance
> This society is based upon ideals of rejection of any form of unjust political or sociological hierarchy.

## Civic effects

- Replaces all Enforcers with Educators
- Replaces building:building_precinct_house with building:building_state_academy
- Available Policies: Mutual Aid
- Replaces [[Jobs/politician|Politician]] and [[Jobs/bureaucrat|Bureaucrat]] Jobs with ['concept_organizer', [[Jobs/Variants/bureaucrat--organizer|Community Organizer]]] Jobs
- Unlocks the Liberate Slaves bombardment stance.

### Scripted modifiers

- **Citizen Happiness:** +0.2
- **Empire Size:** -20%
- **Base Influence Production:** -15%
- **Cat Ruler Political Power:** -1
- **Attunement The Cradle Of Souls:** `@civic_attunement1`

## Job interactions

### [[Jobs/bureaucrat|Bureaucrat]]

**Job variants**

- [[Jobs/Variants/bureaucrat--organizer|Community Organizer]] — replaces [[Jobs/bureaucrat|Bureaucrat]]
  - **All of the following must be true:**
    - Anarchist Empire condition
    - not Bureaucrat Is Steward
- [[Jobs/Variants/bureaucrat--steward_anarchy|Labor Organizer]] — replaces [[Jobs/bureaucrat|Bureaucrat]]
  - **All of the following must be true:**
    - Organizer condition
    - Steward condition
- [[Jobs/Variants/bureaucrat--steward_pirate_anarchy|Syndicalist Officer]] — replaces [[Jobs/bureaucrat|Bureaucrat]]
  - **All of the following must be true:**
    - (Steward Pirate condition **or** Commandante Pirate condition)
    - Organizer condition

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

### [[Jobs/bath_attendant|Spa Attendant]]

- Planet effects — Bureaucrat Bonus Workforce: +2.5% — when Non Hierarchical condition **and** (not Forever Cruise **or** Country Flag: Forever Cruise Over)

### [[Jobs/telepath|Telepath]]

**Job variants**

- [[Jobs/Variants/telepath--educator_telepath|Psionic Mentor]] — replaces [[Jobs/telepath|Telepath]]
  - **One of the following must be true:**
    - [[Civics/civic_civil_education|Civil Education]]
    - [[Civics/civic_anarchy_utopia|Anarchist Utopia]]
    - [[Civics/civic_anarchy_ideals|Anarchist Ideals]]

> [!info]- Description-only job references (1)
> - [[Jobs/politician|Politician]]

## Requirements

### Empire availability

- **Ethics:** not Gestalt Consciousness

### Selection requirements

- **Ethics**
  - **All of the following must be true:**
    - Fanatic Libertarian
    - not Fanatic Competitive
- **Authority**
  - **One of the following must be true:**
    - Direct Democracy
    - Corporate
- **Civics**
  - **None of the following may be true:**
    - [[Civics/civic_idealistic_foundation|Idealistic Foundation]]
    - [[Civics/civic_anarchy_utopia|Anarchist Utopia]]
    - [[Civics/civic_civil_education|Civil Education]]
    - [[Civics/civic_police_state|Police State]]
    - [[Civics/civic_dystopian_society|Oppressive Autocracy]]
    - [[Civics/civic_citizen_service|Stratocratic Republic]]

## Council position

### Decentralized Representative

**Eligible leaders:** Official, Commander, Scientist

**Per Councilor level**

- **Edicts Unity Cost:** -2%
- **Edicts Energy Cost:** -2%
- **Upkeep:** -0.5%

_Source: [`common/governments/councilors/00_ethics_rebuild_councilors.txt:109-127`](../../common/governments/councilors/00_ethics_rebuild_councilors.txt)_

## Alternate versions

- [[Civics/civic_anarchy_utopia|Anarchist Utopia]]

> [!info]- Technical details and source
> **Game ID:** `civic_anarchy_ideals`
>
> **Classification:** Mod New
>
> **Effective source:** [`common/governments/civics/EaC_civics.txt:3989-4029`](../../common/governments/civics/EaC_civics.txt)
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_anarchy_ideals|Anarchist Ideals]] → [[Jobs/bath_attendant|Spa Attendant]] · changes output or upkeep** (`exact`) — conditional job block `triggered_planet_modifier` via `is_egalitarian`, `is_fanatic_egalitarian`, `is_fanatic_socialism`, `is_non_hierarchical`, `is_socialism` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:2415-2426`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Planet effects — Bureaucrat Bonus Workforce: +2.5% — when Non Hierarchical condition **and** (not Forever Cruise **or** Country Flag: Forever Cruise Over)
> >   - Condition: (Non Hierarchical condition **and** (not Forever Cruise **or** Country Flag: Forever Cruise Over))
> > - **[[Civics/civic_anarchy_ideals|Anarchist Ideals]] → [[Jobs/bureaucrat|Bureaucrat]] · mentions the job** (`textual`) — localization `civic_anarchy_ideals_effects` — [`localisation/english/EaC_l_english.yml:459`](../../localisation/english/EaC_l_english.yml)
> >   - Interaction: Mentions the job
> > - **[[Civics/civic_anarchy_ideals|Anarchist Ideals]] → [[Jobs/organizer|Community Organizer]] · mentions the job** (`textual`) — localization `civic_anarchy_ideals_effects` — [`localisation/english/EaC_l_english.yml:459`](../../localisation/english/EaC_l_english.yml)
> >   - Interaction: Mentions the job
> > - **[[Civics/civic_anarchy_ideals|Anarchist Ideals]] → [[Jobs/politician|Politician]] · mentions the job** (`textual`) — localization `civic_anarchy_ideals_effects` — [`localisation/english/EaC_l_english.yml:459`](../../localisation/english/EaC_l_english.yml)
> >   - Interaction: Mentions the job
> > - **[[Civics/civic_anarchy_ideals|Anarchist Ideals]] → [[Jobs/Variants/bureaucrat--organizer|Community Organizer]] · is part of the variant condition** (`exact`) — swap trigger via `bureaucrat_is_organizer`, `is_anarchist_empire`, `is_egalitarian`, `is_fanatic_egalitarian`, `is_fanatic_socialism`, `is_socialism` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:1712-1723`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Part of the activation condition: (Anarchist Empire condition **and** not Bureaucrat Is Steward)
> >   - Condition: (Anarchist Empire condition **and** not Bureaucrat Is Steward)
> > - **[[Civics/civic_anarchy_ideals|Anarchist Ideals]] → [[Jobs/Variants/bureaucrat--steward_anarchy|Labor Organizer]] · is part of the variant condition** (`exact`) — swap trigger via `bureaucrat_is_organizer`, `bureaucrat_is_steward`, `is_anarchist_empire`, `is_egalitarian`, `is_fanatic_egalitarian`, `is_fanatic_socialism`, `is_megacorp`, `is_socialism`, `is_worker_coop_empire` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:1725-1736`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Part of the activation condition: (Organizer condition **and** Steward condition)
> >   - Condition: (Organizer condition **and** Steward condition)
> > - **[[Civics/civic_anarchy_ideals|Anarchist Ideals]] → [[Jobs/Variants/bureaucrat--steward_pirate_anarchy|Syndicalist Officer]] · is part of the variant condition** (`exact`) — swap trigger via `bureaucrat_is_organizer`, `bureaucrat_is_steward_pirate`, `is_anarchist_empire`, `is_egalitarian`, `is_fanatic_egalitarian`, `is_fanatic_socialism`, `is_pirate_empire`, `is_socialism`, `is_worker_coop_empire`, `politician_is_commandante_pirate` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:1763-1777`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Part of the activation condition: ((Steward Pirate condition **or** Commandante Pirate condition) **and** Organizer condition)
> >   - Condition: ((Steward Pirate condition **or** Commandante Pirate condition) **and** Organizer condition)
> > - **[[Civics/civic_anarchy_ideals|Anarchist Ideals]] → [[Jobs/Variants/dystopian_enforcer--educator|Educator]] · is part of the variant condition** (`exact`) — swap trigger via `enforcer_is_educator_trigger` — [`common/pop_jobs/01_ruler_jobs_EaC.txt:769-779`](../../common/pop_jobs/01_ruler_jobs_EaC.txt)
> >   - Interaction: Part of the activation condition: ([[Civics/civic_civil_education|Civil Education]] **or** [[Civics/civic_anarchy_utopia|Anarchist Utopia]] **or** [[Civics/civic_anarchy_ideals|Anarchist Ideals]])
> >   - Condition: ([[Civics/civic_civil_education|Civil Education]] **or** [[Civics/civic_anarchy_utopia|Anarchist Utopia]] **or** [[Civics/civic_anarchy_ideals|Anarchist Ideals]])
> > - **[[Civics/civic_anarchy_ideals|Anarchist Ideals]] → [[Jobs/Variants/enforcer--educator|Educator]] · is part of the variant condition** (`exact`) — swap trigger via `enforcer_is_educator_trigger` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:824-834`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Part of the activation condition: ([[Civics/civic_civil_education|Civil Education]] **or** [[Civics/civic_anarchy_utopia|Anarchist Utopia]] **or** [[Civics/civic_anarchy_ideals|Anarchist Ideals]])
> >   - Condition: ([[Civics/civic_civil_education|Civil Education]] **or** [[Civics/civic_anarchy_utopia|Anarchist Utopia]] **or** [[Civics/civic_anarchy_ideals|Anarchist Ideals]])
> > - **[[Civics/civic_anarchy_ideals|Anarchist Ideals]] → [[Jobs/Variants/enforcer--pirate_combat_instructor|Pirate Combat Instructor]] · is part of the variant condition** (`exact`) — swap trigger via `enforcer_is_pirate_combat_instructor`, `is_pirate_empire` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:835-845`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Part of the activation condition: (([[Civics/civic_anarchy_ideals|Anarchist Ideals]] **or** [[Civics/civic_anarchy_utopia|Anarchist Utopia]] **or** [[Civics/civic_civil_education|Civil Education]]) **and** Pirate Empire condition)
> >   - Condition: (([[Civics/civic_anarchy_ideals|Anarchist Ideals]] **or** [[Civics/civic_anarchy_utopia|Anarchist Utopia]] **or** [[Civics/civic_civil_education|Civil Education]]) **and** Pirate Empire condition)
> > - **[[Civics/civic_anarchy_ideals|Anarchist Ideals]] → [[Jobs/Variants/telepath--educator_telepath|Psionic Mentor]] · is part of the variant condition** (`exact`) — swap trigger via `enforcer_is_educator_trigger` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:1043-1053`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Part of the activation condition: ([[Civics/civic_civil_education|Civil Education]] **or** [[Civics/civic_anarchy_utopia|Anarchist Utopia]] **or** [[Civics/civic_anarchy_ideals|Anarchist Ideals]])
> >   - Condition: ([[Civics/civic_civil_education|Civil Education]] **or** [[Civics/civic_anarchy_utopia|Anarchist Utopia]] **or** [[Civics/civic_anarchy_ideals|Anarchist Ideals]])

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
