---
entity_type: "civic"
game_id: "civic_hive_stargazers"
name: "Stargazers"
aliases:
  - "Hive Stargazers"
  - "Stargazers"
source_type: "vanilla-override"
job_count: 2
job_variant_count: 0
council_position_count: 0
cover: "[[Assets/Icons/Civics/civic_hive_stargazers.png]]"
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

# Stargazers

![[Assets/Icons/Civics/civic_hive_stargazers.png|112]]

> [!summary] At a glance
> WARNING: Challenging CivicGazing with wonder at the night sky, this Hive has always yearned for exploration. In pursuit of this ambition, other forms of development were sidelined, and a small fleet of vessels capable of limited subspace travel was constructed.

## Civic effects

- Start with 2 Exploration Vessels and an Engineering Vessel equipped with Subspace Drive technology, making them incapable of Hyperlane travel but granting limited jump drive abilities.
- Can start the The Hyperdrive Project which will automatically research various FTL Technologies.

- Capital World has recently made a Prosperous Unification.
- Completing 'Through the Ages' situation gives +1 Civic Capacity.
Adds the Stargazer trait:
- Resettlement Cost: -50%.
- Habitability: +10%.
- Begin with low Intel about your starting cluster.

### Scripted modifiers

- **Councilor Gestalt Legion Exp Gain:** `@gestalt_civic_node_xp_rate`
- **Ship Sensor Range:** +1
- **Ship Hyperlane Range:** +2
- **Starbase Influence Cost Distance:** -20%

## Job interactions

### [[Jobs/low_tech_miner|Prospector]]

- Can make the job eligible when its other requirements are met

### [[Jobs/low_tech_technician|Reactor Engineer]]

- Can make the job eligible when its other requirements are met

## Requirements

### Empire availability

- **Authority:** Hive Mind

### Selection requirements

- not Nomadic
- **Civics**
  - **None of the following may be true:**
    - [[Civics/civic_hive_hyperspace_specialty|Hyperspace Synchronicity]]
    - [[Civics/civic_hive_guided_sapience|Genesis Symbiotes]]
- **Origin**
  - **All of the following must be true:**
    - not Wilderness
    - **None of the following may be true:**
      - Pre-Industrial Age
      - Industrial Age
      - Machine Age
      - Atomic Age
      - Early Space Age
- **Graphical Culture**
  - **None of the following may be true:**
    - Biogenesis 01
    - Biogenesis 02

> [!info]- Technical details and source
> **Game ID:** `civic_hive_stargazers`
>
> **Classification:** Vanilla Override
>
> **Effective source:** [`common/governments/civics/EaC_civics.txt:8741-8796`](../../common/governments/civics/EaC_civics.txt)
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_hive_stargazers|Stargazers]] → [[Jobs/low_tech_miner|Prospector]] · changes eligibility** (`exact`) — conditional job block `possible` via `is_eager_explorer_empire`, `is_low_tech_start` — [`common/pop_jobs/PrimPlayer_primitive_jobs.txt:4234-4242`](../../common/pop_jobs/PrimPlayer_primitive_jobs.txt)
> >   - Interaction: Can make the job eligible when its other requirements are met
> >   - Condition: (Low Tech Start condition **or** [[Civics/civic_lost_colony|Lost Colony]] **or** Civic: [[Civics/PrimPlayer_civic_lost_colony|Lost Colony]])
> > - **[[Civics/civic_hive_stargazers|Stargazers]] → [[Jobs/low_tech_technician|Reactor Engineer]] · changes eligibility** (`exact`) — conditional job block `possible` via `is_eager_explorer_empire`, `is_low_tech_start` — [`common/pop_jobs/PrimPlayer_primitive_jobs.txt:4285-4293`](../../common/pop_jobs/PrimPlayer_primitive_jobs.txt)
> >   - Interaction: Can make the job eligible when its other requirements are met
> >   - Condition: (Low Tech Start condition **or** [[Civics/civic_lost_colony|Lost Colony]] **or** Civic: [[Civics/PrimPlayer_civic_lost_colony|Lost Colony]])

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
