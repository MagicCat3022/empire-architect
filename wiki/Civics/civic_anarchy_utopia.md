---
entity_type: "civic"
game_id: "civic_anarchy_utopia"
name: "Anarchist Utopia"
aliases:
  - "Anarchist Utopia"
  - "Anarchy Utopia"
source_type: "mod-new"
job_count: 1
job_variant_count: 7
council_position_count: 3
cover: "[[Assets/Icons/Civics/civic_anarchy_utopia.png]]"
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

# Anarchist Utopia

![[Assets/Icons/Civics/civic_anarchy_utopia.png|112]]

> [!summary] At a glance
> This autonomous collective organizes itself upon principles of mutual aid, restorative justice, and free association. Without the burden of hierarchy, they are truly the freest people in the galaxy.

## Civic effects

- Allows Community Labor Living Standard, under which all Pops have high Consumer Goods Upkeep regardless of Strata
- Disables the use of most other Living Standards
- - Factions will form in your empire shortly after the game starts.
- Unlocks Crowdsourcing Initiative edict.
- Factions will split their production output into Research and Unity.
- Replaces all Enforcers with Educators
- Replaces building:building_precinct_house with building:building_state_academy
- Available Policies: Mutual Aid
- Replaces Politician and Bureaucrat Jobs with ['concept_organizer', Community Organizer] Jobs
- Unlocks the Liberate Slaves bombardment stance.

### Scripted modifiers

- **Resettlement Unemployed:** +15%
- **Resettlement Unemployed Destination:** +100%
- **Citizen Happiness:** +10%
- **Refugee Attraction:** +10%
- **Empire Size:** -10%
- **Egalitarian Ethic Attraction:** +35%
- **Government Ethic Attraction:** -35%
- **Base Influence Production:** -15%
- **Claim Influence Cost:** +50%
- **Cat Ruler Political Power:** -100%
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

## Requirements

### Empire availability

- **Ethics:** not Gestalt Consciousness

### Selection requirements

- **Ethics**
  - **All of the following must be true:**
    - Fanatic Libertarian
    - **One of the following must be true:**
      - Xenophile
      - Fanatic Xenophile
    - **One of the following must be true:**
      - Cooperative
      - Fanatic Cooperative
- **Authority**
  - **One of the following must be true:**
    - Direct Democracy
    - Corporate
- **Civics**
  - **None of the following may be true:**
    - [[Civics/civic_free_haven|Free Haven]]
    - [[Civics/civic_idealistic_foundation|Idealistic Foundation]]
    - [[Civics/civic_anarchy_ideals|Anarchist Ideals]]
    - [[Civics/civic_crowdsourcing|Crowdsourcing]]
    - [[Civics/civic_civil_education|Civil Education]]
    - [[Civics/civic_corporate_crowdsourcing|Decentralized R&D]]
    - [[Civics/civic_police_state|Police State]]
    - [[Civics/civic_dystopian_society|Oppressive Autocracy]]
    - [[Civics/civic_citizen_service|Stratocratic Republic]]

## Council position

### Innovation Coordinator

**Eligible leaders:** Scientist

**Per Councilor level**

- **Factions Production:** +4%
- **Government Ethic Attraction:** -1%

_Source: `Ethics and Civics Classic:common/governments/councilors/00_ethics_rebuild_councilors.txt:144-157`_

### Integration Facilitator

**Eligible leaders:** Official

**Per Councilor level**

- **Empire Size Districts:** -3.5%
- **Districts Upkeep:** -3%

_Source: `Ethics and Civics Classic:common/governments/councilors/00_ethics_rebuild_councilors.txt:129-142`_

### Head of Education

**Eligible leaders:** Scientist, Official

**Per Councilor level**

- **Upkeep:** -0.5%

_Source: `Ethics and Civics Classic:common/governments/councilors/00_ethics_rebuild_councilors.txt:159-172`_

## Alternate versions

- [[Civics/civic_anarchy_ideals|Anarchist Ideals]]

> [!info]- Technical details and source
> **Game ID:** `civic_anarchy_utopia`
>
> **Classification:** Mod New
>
> **Effective source:** `Ethics and Civics Classic:common/governments/civics/EaC_civics.txt:3928-3986`
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_anarchy_utopia|Anarchist Utopia]] → [[Jobs/bath_attendant|Spa Attendant]] · changes output or upkeep** (`exact`) — conditional job block `triggered_planet_modifier` via `is_egalitarian`, `is_fanatic_egalitarian`, `is_fanatic_socialism`, `is_non_hierarchical`, `is_socialism` — `Ethics and Civics Classic:common/pop_jobs/02_specialist_jobs_EaC.txt:2414-2425`
> >   - Interaction: Planet effects — Bureaucrat Bonus Workforce: +2.5% — when Non Hierarchical condition **and** (not Forever Cruise **or** Country Flag: Forever Cruise Over)
> >   - Condition: (Non Hierarchical condition **and** (not Forever Cruise **or** Country Flag: Forever Cruise Over))
> > - **[[Civics/civic_anarchy_utopia|Anarchist Utopia]] → [[Jobs/Variants/bureaucrat--organizer|Community Organizer]] · is part of the variant condition** (`exact`) — swap trigger via `bureaucrat_is_organizer`, `is_anarchist_empire`, `is_egalitarian`, `is_fanatic_egalitarian`, `is_fanatic_socialism`, `is_socialism` — `Ethics and Civics Classic:common/pop_jobs/02_specialist_jobs_EaC.txt:1711-1722`
> >   - Interaction: Part of the activation condition: (Anarchist Empire condition **and** not Bureaucrat Is Steward)
> >   - Condition: (Anarchist Empire condition **and** not Bureaucrat Is Steward)
> > - **[[Civics/civic_anarchy_utopia|Anarchist Utopia]] → [[Jobs/Variants/bureaucrat--steward_anarchy|Labor Organizer]] · is part of the variant condition** (`exact`) — swap trigger via `bureaucrat_is_organizer`, `bureaucrat_is_steward`, `is_anarchist_empire`, `is_egalitarian`, `is_fanatic_egalitarian`, `is_fanatic_socialism`, `is_megacorp`, `is_socialism`, `is_worker_coop_empire` — `Ethics and Civics Classic:common/pop_jobs/02_specialist_jobs_EaC.txt:1724-1735`
> >   - Interaction: Part of the activation condition: (Organizer condition **and** Steward condition)
> >   - Condition: (Organizer condition **and** Steward condition)
> > - **[[Civics/civic_anarchy_utopia|Anarchist Utopia]] → [[Jobs/Variants/bureaucrat--steward_pirate_anarchy|Syndicalist Officer]] · is part of the variant condition** (`exact`) — swap trigger via `bureaucrat_is_organizer`, `bureaucrat_is_steward_pirate`, `is_anarchist_empire`, `is_egalitarian`, `is_fanatic_egalitarian`, `is_fanatic_socialism`, `is_pirate_empire`, `is_socialism`, `is_worker_coop_empire`, `politician_is_commandante_pirate` — `Ethics and Civics Classic:common/pop_jobs/02_specialist_jobs_EaC.txt:1762-1776`
> >   - Interaction: Part of the activation condition: ((Steward Pirate condition **or** Commandante Pirate condition) **and** Organizer condition)
> >   - Condition: ((Steward Pirate condition **or** Commandante Pirate condition) **and** Organizer condition)
> > - **[[Civics/civic_anarchy_utopia|Anarchist Utopia]] → [[Jobs/Variants/dystopian_enforcer--educator|Educator]] · is part of the variant condition** (`exact`) — swap trigger via `enforcer_is_educator_trigger` — `Ethics and Civics Classic:common/pop_jobs/01_ruler_jobs_EaC.txt:769-779`
> >   - Interaction: Part of the activation condition: ([[Civics/civic_civil_education|Civil Education]] **or** [[Civics/civic_anarchy_utopia|Anarchist Utopia]] **or** [[Civics/civic_anarchy_ideals|Anarchist Ideals]])
> >   - Condition: ([[Civics/civic_civil_education|Civil Education]] **or** [[Civics/civic_anarchy_utopia|Anarchist Utopia]] **or** [[Civics/civic_anarchy_ideals|Anarchist Ideals]])
> > - **[[Civics/civic_anarchy_utopia|Anarchist Utopia]] → [[Jobs/Variants/enforcer--educator|Educator]] · is part of the variant condition** (`exact`) — swap trigger via `enforcer_is_educator_trigger` — `Ethics and Civics Classic:common/pop_jobs/02_specialist_jobs_EaC.txt:823-833`
> >   - Interaction: Part of the activation condition: ([[Civics/civic_civil_education|Civil Education]] **or** [[Civics/civic_anarchy_utopia|Anarchist Utopia]] **or** [[Civics/civic_anarchy_ideals|Anarchist Ideals]])
> >   - Condition: ([[Civics/civic_civil_education|Civil Education]] **or** [[Civics/civic_anarchy_utopia|Anarchist Utopia]] **or** [[Civics/civic_anarchy_ideals|Anarchist Ideals]])
> > - **[[Civics/civic_anarchy_utopia|Anarchist Utopia]] → [[Jobs/Variants/enforcer--pirate_combat_instructor|Pirate Combat Instructor]] · is part of the variant condition** (`exact`) — swap trigger via `enforcer_is_pirate_combat_instructor`, `is_pirate_empire` — `Ethics and Civics Classic:common/pop_jobs/02_specialist_jobs_EaC.txt:834-844`
> >   - Interaction: Part of the activation condition: (([[Civics/civic_anarchy_ideals|Anarchist Ideals]] **or** [[Civics/civic_anarchy_utopia|Anarchist Utopia]] **or** [[Civics/civic_civil_education|Civil Education]]) **and** Pirate Empire condition)
> >   - Condition: (([[Civics/civic_anarchy_ideals|Anarchist Ideals]] **or** [[Civics/civic_anarchy_utopia|Anarchist Utopia]] **or** [[Civics/civic_civil_education|Civil Education]]) **and** Pirate Empire condition)
> > - **[[Civics/civic_anarchy_utopia|Anarchist Utopia]] → [[Jobs/Variants/telepath--educator_telepath|Psionic Mentor]] · is part of the variant condition** (`exact`) — swap trigger via `enforcer_is_educator_trigger` — `Ethics and Civics Classic:common/pop_jobs/02_specialist_jobs_EaC.txt:1042-1052`
> >   - Interaction: Part of the activation condition: ([[Civics/civic_civil_education|Civil Education]] **or** [[Civics/civic_anarchy_utopia|Anarchist Utopia]] **or** [[Civics/civic_anarchy_ideals|Anarchist Ideals]])
> >   - Condition: ([[Civics/civic_civil_education|Civil Education]] **or** [[Civics/civic_anarchy_utopia|Anarchist Utopia]] **or** [[Civics/civic_anarchy_ideals|Anarchist Ideals]])

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
