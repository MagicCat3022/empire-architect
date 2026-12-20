---
entity_type: "civic"
game_id: "civic_eager_explorers"
name: "Eager Explorers"
aliases:
  - "Eager Explorers"
source_type: "vanilla-override"
job_count: 2
job_variant_count: 0
council_position_count: 1
cover: "[[Assets/Icons/Civics/civic_eager_explorers.png]]"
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

# Eager Explorers

![[Assets/Icons/Civics/civic_eager_explorers.png|112]]

> [!summary] At a glance
> WARNING: Challenging CivicYearning for the stars, this civilization sped through several stages of development, reaching the age of galactic exploration far earlier than most.

## Civic effects

- Start with 2 Exploration Vessels and an Engineering Vessel equipped with Subspace Drive technology, making them incapable of Hyperlane travel but granting limited jump drive abilities.
- Can start the The Hyperdrive Project which will automatically research various FTL Technologies.

- Capital World has recently made a Prosperous Unification.
- Completing 'Through the Ages' situation gives +1 Civic Capacity.
Adds the Stargazer trait:
- Resettlement Cost: -50%.
- Habitability: +10%.
- The Private Research Enterprises Corporate Building generates additional Trade and adds +200 Trader jobs to our Capital.

### Scripted modifiers

- **Ship Speed:** +15%
- **Science Ship Survey Speed:** +20%
- **Ship Anomaly Generation Chance:** +5%
- **Category Voidcraft Draw Chance:** +50%

## Job interactions

### [[Jobs/low_tech_miner|Prospector]]

- Can make the job eligible when its other requirements are met

### [[Jobs/low_tech_technician|Reactor Engineer]]

- Can make the job eligible when its other requirements are met

## Requirements

### Empire availability

- **Ethics:** not Gestalt Consciousness
- **Authority:** not Corporate

### Selection requirements

- not Nomadic
- **Civics**
  - **None of the following may be true:**
    - [[Civics/civic_privatized_exploration|Privatized Exploration]]
    - [[Civics/civic_inwards_perfection|Isolationism]]
    - [[Civics/civic_sovereign_guardianship|Sovereign Guardianship]]
    - [[Civics/civic_corporate_sovereign_guardianship|Corporate Protectorate]]
    - [[Civics/civic_hive_sovereign_guardianship|Guardian Cluster]]
    - [[Civics/civic_machine_sovereign_guardianship|Guardian Matrix]]
    - Hyperspace Specialty
    - [[Civics/civic_corporate_hyperspace_specialty|Hyperspace Trade]]
    - [[Civics/civic_hive_hyperspace_specialty|Hyperspace Synchronicity]]
    - [[Civics/civic_machine_hyperspace_specialty|Hyperspace Calculations]]
    - [[Civics/civic_guided_sapience|Genesis Guides]]
    - [[Civics/civic_corporate_guided_sapience|Astrogenesis Technologies]]
    - [[Civics/civic_hive_guided_sapience|Genesis Symbiotes]]
    - [[Civics/civic_machine_guided_sapience|Genesis Architects]]
- **Origin**
  - **None of the following may be true:**
    - Payback
    - Broken Shackles
    - Fear of the Dark
    - Synthetic Fertility
    - Hard Reset
    - Pre-Industrial Age
    - Industrial Age
    - Machine Age
    - Atomic Age
    - Early Space Age
- **Graphical Culture**
  - **None of the following may be true:**
    - Biogenesis 01
    - Biogenesis 02

## Council position

### Minister of Exploration

**Eligible leaders:** Scientist

**Per Councilor level**

- **Ship Anomaly Research Speed:** +5%
- **Ship Archaeological Site Excavation Speed:** +5%
- **Ship Ftl Jumpdrive Range:** +3%

_Source: `vanilla:common/governments/councilors/00_councilors.txt:668-682`_

## Alternate versions

- [[Civics/civic_privatized_exploration|Privatized Exploration]]

> [!info]- Technical details and source
> **Game ID:** `civic_eager_explorers`
>
> **Classification:** Vanilla Override
>
> **Effective source:** `Ethics and Civics Classic:common/governments/civics/EaC_civics.txt:8535-8638`
>
> **Definitions in the playset:** 2 (the file that loads last wins)
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_eager_explorers|Eager Explorers]] → [[Jobs/low_tech_miner|Prospector]] · changes eligibility** (`exact`) — conditional job block `possible` via `is_eager_explorer_empire`, `is_low_tech_start` — `Ethics and Civics Classic:common/pop_jobs/PrimPlayer_primitive_jobs.txt:4234-4242`
> >   - Interaction: Can make the job eligible when its other requirements are met
> >   - Condition: (Low Tech Start condition **or** [[Civics/civic_lost_colony|Lost Colony]] **or** Civic: [[Civics/PrimPlayer_civic_lost_colony|Lost Colony]])
> > - **[[Civics/civic_eager_explorers|Eager Explorers]] → [[Jobs/low_tech_technician|Reactor Engineer]] · changes eligibility** (`exact`) — conditional job block `possible` via `is_eager_explorer_empire`, `is_low_tech_start` — `Ethics and Civics Classic:common/pop_jobs/PrimPlayer_primitive_jobs.txt:4285-4293`
> >   - Interaction: Can make the job eligible when its other requirements are met
> >   - Condition: (Low Tech Start condition **or** [[Civics/civic_lost_colony|Lost Colony]] **or** Civic: [[Civics/PrimPlayer_civic_lost_colony|Lost Colony]])

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
