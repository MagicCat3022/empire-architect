---
entity_type: "civic"
game_id: "civic_terraforming"
name: "Ecological Engineers"
aliases:
  - "Ecological Engineers"
  - "Terraforming"
source_type: "mod-new"
job_count: 2
job_variant_count: 1
council_position_count: 1
cover: "[[Assets/Icons/Civics/civic_terraforming.png]]"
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

# Ecological Engineers

![[Assets/Icons/Civics/civic_terraforming.png|112]]

> [!summary] At a glance
> This civilization traditionally relies on science in order to deal with with environmental issues. It uses technology to design sustainable ecosystems that integrate society with its natural environment for the benefit of both.

## Civic effects

Landscape Engineering: Benefits from various Natural Planetary Features and Blockers
- Enables the creation of Natural Blockers on owned planets.
- Enables Ecocentric Engineer Job Swaps and Ecocentric Biologist Job Swaps.

Environmental Restoration:
- Clearing planetary Blockers may provide various one-time resource gains.
- Once the tech for clearing any Blocker is researched, enables a decision to Create the it on appropriate planets.

Advanced terraforming options:
- Starts with the Atmospheric Filtering and Terrestrial Sculpting technologies.
- Increased chance to pick up the Tomb World Adaptation research option.
- can learn the high-level Atmospheric Purifying technology, which allows the terraforming of Toxic worlds.
- Allows construction of the planetary-unique Climate Control Facility, which provides +15% Habitability, produces Physics Research and Society Research, and requires a steep upkeep of 10 Energy Credits.
- The Private Research Enterprises Corporate Building generates additional Trade and adds +200 Trader jobs to our Capital.

### Scripted modifiers

- **Category New Worlds Research Speed:** +20%
- **Category Biology Research Speed:** +20%
- **Deposit Blockers Cost:** -25%
- **Terraforming Cost:** -15%

## Job interactions

### [[Jobs/engineer|Engineer]]

- Produces +1 Physics Research; Produces -0.5 Engineering Research; Costs 0.5 Consumer Goods — when Geoengineer condition

**Job variants**

- [[Jobs/Variants/engineer--geoengineer|Geo-Physicist]] — replaces [[Jobs/engineer|Engineer]]
  - **All of the following must be true:**
    - [[Civics/civic_terraforming|Ecological Engineers]]
    - Has Geo Blocker condition

> [!info]- Description-only job references (1)
> - [[Jobs/biologist|Biologist]]

## Requirements

### Empire availability

- **Ethics:** not Gestalt Consciousness

### Selection requirements

- not Nomadic
- **Ethics**
  - **All of the following must be true:**
    - **One of the following must be true:**
      - Ecocentrist
      - Fanatic Ecocentrist
    - **One of the following must be true:**
      - Fanatic Materialist
      - Materialist
- **Origin**
  - **All of the following must be true:**
    - not Knights of the Toxic God
    - **None of the following may be true:**
      - [[Civics/civic_life_seeded|Life-Seeded]]
      - Shattered Ring
      - Voidforged
      - Void Dwellers
      - Pre-Industrial Age
      - Industrial Age
      - Machine Age
      - Atomic Age
- **Civics**
  - **All of the following must be true:**
    - not [[Civics/civic_life_seeded|Life-Seeded]]
    - not [[Civics/civic_void_machines|Ancient Voidforged]]
    - not [[Civics/civic_void_dwellers|Ancient Void Dwellers]]
    - not [[Civics/civic_shattered_ring|Ancient Shattered Ring]]

## Council position

### Terrasculptor

**Eligible leaders:** Scientist, Official

**Per Councilor level**

- **Category New Worlds Research Speed:** +5%
- **Category Biology Research Speed:** +2%
- **Deposit Blockers Cost:** -3%
- **Terraform Speed:** +10%

_Source: [`common/governments/councilors/00_ethics_rebuild_councilors.txt:510-528`](../../common/governments/councilors/00_ethics_rebuild_councilors.txt)_

> [!info]- Technical details and source
> **Game ID:** `civic_terraforming`
>
> **Classification:** Mod New
>
> **Effective source:** [`common/governments/civics/EaC_civics.txt:4952-5020`](../../common/governments/civics/EaC_civics.txt)
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_terraforming|Ecological Engineers]] → [[Jobs/biologist|Biologist]] · mentions the job** (`textual`) — localization `civic_terraforming_effects` — [`localisation/english/replace/ethic_rebuild_l_english.yml:4715`](../../localisation/english/replace/ethic_rebuild_l_english.yml)
> >   - Interaction: Mentions the job
> > - **[[Civics/civic_terraforming|Ecological Engineers]] → [[Jobs/engineer|Engineer]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` via `engineer_is_geoengineer`, `has_geo_blocker` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:709-715`](../../common/pop_jobs/02_specialist_jobs_EaC.txt); conditional job block `resources.upkeep` via `engineer_is_geoengineer`, `has_geo_blocker` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:716-721`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Produces +1 Physics Research; Produces -0.5 Engineering Research; Costs 0.5 Consumer Goods — when Geoengineer condition
> >   - Condition: Geoengineer condition
> > - **[[Civics/civic_terraforming|Ecological Engineers]] → [[Jobs/Variants/engineer--geoengineer|Geo-Physicist]] · is part of the variant condition** (`exact`) — swap trigger via `engineer_is_geoengineer`, `has_geo_blocker` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:609-618`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Part of the activation condition: ([[Civics/civic_terraforming|Ecological Engineers]] **and** Has Geo Blocker condition)
> >   - Condition: ([[Civics/civic_terraforming|Ecological Engineers]] **and** Has Geo Blocker condition)

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
