---
entity_type: "civic"
game_id: "civic_citizen_service"
name: "Stratocratic Republic"
aliases:
  - "Citizen Service"
  - "Stratocratic Republic"
source_type: "vanilla-override"
job_count: 4
job_variant_count: 2
council_position_count: 0
cover: "[[Assets/Icons/Civics/civic_citizen_service.png]]"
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

# Stratocratic Republic

![[Assets/Icons/Civics/civic_citizen_service.png|112]]

> [!summary] At a glance
> Full citizenship and the political responsibility that comes with it is limited to those who have served a tour of duty in the military. Service guarantees citizenship and rights to elect and govern.

## Civic effects

- Capital Buildings replace [[Jobs/politician|Politician]] Jobs with [[Jobs/commandante|Commanders]], who increase Naval Capacity, spawn Defense Armies, increase planetary Stability and reduce damage from Bombardment.
- [[Jobs/commandante|Commanders]] provide additional Unity and Amenities.

- Allows to invoke empire Edict: Patriotic Call.

### Scripted modifiers

- **Naval Cap:** +25%
- **War Exhaustion:** -15%
- **Armies Upkeep:** +10%
- **Attunement The Eater Of Worlds:** `@civic_attunement1`

## Job interactions

### [[Jobs/commandante_pirate_offworld|Offworld Pirate Captain]]

- Pop priority scales with Job Amenities modifiers
- Produces +1 Unity; Planet effects — Amenities: +300 (scales with Job Amenities modifiers)

### [[Jobs/steward_pirate_offworld|Offworld Steward Captain]]

- Pop priority scales with Job Amenities modifiers
- Produces +1 Unity; Planet effects — Amenities: +300 (scales with Job Amenities modifiers)

### [[Jobs/politician|Politician]]

- Produces -1 Unity — when Commandante condition **or** Commandante Pirate condition
- Produces +1 Unity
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

### Selection requirements

- **Ethics:** Fanatic Militarist
- **Authority**
  - **One of the following must be true:**
    - Indirect Democracy
    - Direct Democracy
- **Civics**
  - **All of the following must be true:**
    - not [[Civics/civic_reanimated_armies|Reanimators]]
    - **None of the following may be true:**
      - [[Civics/civic_spiritual_democracy|Theocratic Republic]]
      - [[Civics/civic_cyber_demos_cratos|Cyber Democracy]]
      - [[Civics/civic_merchant_guilds|Financial Elite]]
      - [[Civics/civic_state_monopoly|Ruthless Capitalism]]
      - [[Civics/civic_exalted_priesthood|Theocracy]]
      - [[Civics/civic_technocracy|Technocracy]]
      - [[Civics/civic_stratocracy|Ordered Stratocracy]]

> [!info]- Technical details and source
> **Game ID:** `civic_citizen_service`
>
> **Classification:** Vanilla Override
>
> **Effective source:** [`common/governments/civics/EaC_civics.txt:672-746`](../../common/governments/civics/EaC_civics.txt)
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_citizen_service|Stratocratic Republic]] → [[Jobs/commandante|Commander]] · mentions the job** (`textual`) — localization `civic_tooltip_citizen_service_effects` — [`localisation/english/replace/ethic_rebuild_l_english.yml:2449`](../../localisation/english/replace/ethic_rebuild_l_english.yml)
> >   - Interaction: Mentions the job
> > - **[[Civics/civic_citizen_service|Stratocratic Republic]] → [[Jobs/commandante_pirate_offworld|Offworld Pirate Captain]] · changes Pop priority** (`exact`) — conditional job block `weight.modifier` — [`common/pop_jobs/01_ruler_jobs_EaC.txt:1056-1059`](../../common/pop_jobs/01_ruler_jobs_EaC.txt)
> >   - Interaction: Pop priority scales with Job Amenities modifiers
> >   - Condition: [[Civics/civic_citizen_service|Stratocratic Republic]]
> > - **[[Civics/civic_citizen_service|Stratocratic Republic]] → [[Jobs/commandante_pirate_offworld|Offworld Pirate Captain]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` — [`common/pop_jobs/01_ruler_jobs_EaC.txt:984-990`](../../common/pop_jobs/01_ruler_jobs_EaC.txt); conditional job block `triggered_planet_modifier` — [`common/pop_jobs/01_ruler_jobs_EaC.txt:1030-1037`](../../common/pop_jobs/01_ruler_jobs_EaC.txt)
> >   - Interaction: Produces +1 Unity; Planet effects — Amenities: +300 (scales with Job Amenities modifiers)
> >   - Condition: [[Civics/civic_citizen_service|Stratocratic Republic]]
> > - **[[Civics/civic_citizen_service|Stratocratic Republic]] → [[Jobs/politician|Politician]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` via `is_pirate_empire`, `is_stratocracy`, `politician_is_commandante`, `politician_is_commandante_pirate` — [`common/pop_jobs/01_ruler_jobs_EaC.txt:429-439`](../../common/pop_jobs/01_ruler_jobs_EaC.txt)
> >   - Interaction: Produces -1 Unity — when Commandante condition **or** Commandante Pirate condition
> >   - Condition: (Commandante condition **or** Commandante Pirate condition)
> > - **[[Civics/civic_citizen_service|Stratocratic Republic]] → [[Jobs/politician|Politician]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` — [`common/pop_jobs/01_ruler_jobs_EaC.txt:476-482`](../../common/pop_jobs/01_ruler_jobs_EaC.txt)
> >   - Interaction: Produces +1 Unity
> >   - Condition: [[Civics/civic_citizen_service|Stratocratic Republic]]
> > - **[[Civics/civic_citizen_service|Stratocratic Republic]] → [[Jobs/politician|Politician]] · changes output or upkeep** (`exact`) — conditional job block `triggered_country_modifier` via `is_stratocracy`, `politician_is_commandante` — [`common/pop_jobs/01_ruler_jobs_EaC.txt:582-587`](../../common/pop_jobs/01_ruler_jobs_EaC.txt); conditional job block `triggered_planet_modifier` via `is_stratocracy`, `politician_is_commandante` — [`common/pop_jobs/01_ruler_jobs_EaC.txt:588-595`](../../common/pop_jobs/01_ruler_jobs_EaC.txt)
> >   - Interaction: Planet effects — Orbital Bombardment Damage: -0.075; Stability: +1.5; Defense Armies: +1; Empire effects — Naval Cap: +1.5 — when Commandante condition
> >   - Condition: Commandante condition
> > - **[[Civics/civic_citizen_service|Stratocratic Republic]] → [[Jobs/steward_pirate_offworld|Offworld Steward Captain]] · changes Pop priority** (`exact`) — conditional job block `weight.modifier` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:3397-3400`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Pop priority scales with Job Amenities modifiers
> >   - Condition: [[Civics/civic_citizen_service|Stratocratic Republic]]
> > - **[[Civics/civic_citizen_service|Stratocratic Republic]] → [[Jobs/steward_pirate_offworld|Offworld Steward Captain]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:3331-3337`](../../common/pop_jobs/02_specialist_jobs_EaC.txt); conditional job block `triggered_planet_modifier` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:3373-3379`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Produces +1 Unity; Planet effects — Amenities: +300 (scales with Job Amenities modifiers)
> >   - Condition: [[Civics/civic_citizen_service|Stratocratic Republic]]
> > - **[[Civics/civic_citizen_service|Stratocratic Republic]] → [[Jobs/Variants/politician--commandante|Commander]] · is part of the variant condition** (`exact`) — swap trigger via `is_stratocracy`, `politician_is_commandante` — [`common/pop_jobs/01_ruler_jobs_EaC.txt:215-223`](../../common/pop_jobs/01_ruler_jobs_EaC.txt)
> >   - Interaction: Part of the activation condition: Stratocracy condition
> >   - Condition: Stratocracy condition
> > - **[[Civics/civic_citizen_service|Stratocratic Republic]] → [[Jobs/Variants/politician--noble_commandante|Noble Commander]] · is part of the variant condition** (`exact`) — swap trigger via `is_stratocracy`, `politician_is_commandante`, `politician_is_noble` — [`common/pop_jobs/01_ruler_jobs_EaC.txt:252-261`](../../common/pop_jobs/01_ruler_jobs_EaC.txt)
> >   - Interaction: Part of the activation condition: (Noble condition **and** Commandante condition)
> >   - Condition: (Noble condition **and** Commandante condition)

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
