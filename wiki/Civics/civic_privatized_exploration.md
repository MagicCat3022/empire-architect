---
entity_type: "civic"
game_id: "civic_privatized_exploration"
name: "Privatized Exploration"
aliases:
  - "Privatized Exploration"
source_type: "vanilla-override"
job_count: 2
job_variant_count: 0
council_position_count: 1
cover: "[[Assets/Icons/Civics/civic_privatized_exploration.png]]"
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

# Privatized Exploration

![[Assets/Icons/Civics/civic_privatized_exploration.png|112]]

> [!summary] At a glance
> WARNING: Challenging CivicFor years, this civilization was told that the hyperdrive was almost finished. Patiently they waited, yet all the while, the subsidiary in charge of the project was quietly diverting the funds into their own, private accounts. When the fraud was finally revealed, the Corporation hastened to provide experimental, exploratory vessels.

## Civic effects

- Start with 2 Exploration Vessels and an Engineering Vessel equipped with Subspace Drive technology, making them incapable of Hyperlane travel but granting limited jump drive abilities.
- Can start the The Hyperdrive Project which will automatically research various FTL Technologies.

- Capital World has recently made a Prosperous Unification.
- Completing 'Through the Ages' situation gives +1 Civic Capacity.
Adds the Stargazer trait:
- Resettlement Cost: -50%.
- Habitability: +10%.
- Start with the Starhold technology and a Starhold already built in your home system.- The Private Mining Consortium Corporate Building generates additional Trade and adds +200 Trader jobs to our Capital.

### Scripted modifiers

- **Starbase Building Build Speed:** +30%
- **Starbase Module Build Speed:** +30%
- **Starbase Upgrade Speed:** +30%
- **Station Gatherers Production:** +25%
- **Station Researchers Production:** +25%

## Job interactions

### [[Jobs/low_tech_miner|Prospector]]

- Can make the job eligible when its other requirements are met

### [[Jobs/low_tech_technician|Reactor Engineer]]

- Can make the job eligible when its other requirements are met

## Requirements

### Empire availability

- **One of the following must be true:**
  - Corporate
  - [[Civics/civic_galactic_sovereign_megacorp|Corporate Sovereign]]
- **Ethics:** not Gestalt Consciousness

### Selection requirements

- not Nomadic
- **Ethics**
  - **One of the following must be true:**
    - Competitive
    - Fanatic Competitive
- **Civics**
  - **None of the following may be true:**
    - [[Civics/civic_eager_explorers|Eager Explorers]]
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

### Orbital Development Officer

**Eligible leaders:** Official

**Per Councilor level**

- **Starbase Modules Cost:** -2.5%
- **Starbase Buildings Cost:** -2.5%
- **Stations Cost:** -2.5%

_Source: `vanilla:common/governments/councilors/00_councilors.txt:1645-1659`_

## Alternate versions

- [[Civics/civic_eager_explorers|Eager Explorers]]

> [!info]- Technical details and source
> **Game ID:** `civic_privatized_exploration`
>
> **Classification:** Vanilla Override
>
> **Effective source:** `Ethics and Civics Classic:common/governments/civics/EaC_civics.txt:8640-8740`
>
> **Definitions in the playset:** 2 (the file that loads last wins)
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_privatized_exploration|Privatized Exploration]] → [[Jobs/low_tech_miner|Prospector]] · changes eligibility** (`exact`) — conditional job block `possible` via `is_eager_explorer_empire`, `is_low_tech_start` — `Ethics and Civics Classic:common/pop_jobs/PrimPlayer_primitive_jobs.txt:4234-4242`
> >   - Interaction: Can make the job eligible when its other requirements are met
> >   - Condition: (Low Tech Start condition **or** [[Civics/civic_lost_colony|Lost Colony]] **or** Civic: [[Civics/PrimPlayer_civic_lost_colony|Lost Colony]])
> > - **[[Civics/civic_privatized_exploration|Privatized Exploration]] → [[Jobs/low_tech_technician|Reactor Engineer]] · changes eligibility** (`exact`) — conditional job block `possible` via `is_eager_explorer_empire`, `is_low_tech_start` — `Ethics and Civics Classic:common/pop_jobs/PrimPlayer_primitive_jobs.txt:4285-4293`
> >   - Interaction: Can make the job eligible when its other requirements are met
> >   - Condition: (Low Tech Start condition **or** [[Civics/civic_lost_colony|Lost Colony]] **or** Civic: [[Civics/PrimPlayer_civic_lost_colony|Lost Colony]])

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
