---
entity_type: "civic"
game_id: "civic_lost_colony"
name: "Lost Colony"
aliases:
  - "Lost Colony"
source_type: "mod-new"
job_count: 3
job_variant_count: 0
council_position_count: 0
cover: "[[Assets/Icons/Civics/civic_lost_colony.png]]"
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

# Lost Colony

![[Assets/Icons/Civics/civic_lost_colony.png|112]]

> [!summary] At a glance
> This society departed from their homeworld to colonize a new system. Hailing from Eager Explorers who focused soley on interstellar travel research. Due to a Calibration Failure on highly experimental Subspace Drives , the colony ship dropped out of subspace in an unsynchronized matter. Without notice, the flight deck was spliced from the colony lander.
>
> Allows research of Subspace Drives if Hyperspace Theory is researchedStarting Colony does not have any Fractured Nation States and starts with a building:building_colony_shelter.

## Civic effects

Starting Planet:
- Colonial Spirit Planetary Modifier
- Crashed Colony Ship Planetary Modifier
- Salvageable Ship Wreckage Planetary Blocker

- An Eager Explorer Empire of the same species is present in the galaxy.

## Job interactions

### [[Jobs/low_tech_laborer|Laborer]]

- Provided through **Scrap Refinery** (+200 jobs)

### [[Jobs/low_tech_miner|Prospector]]

- Can make the job eligible when its other requirements are met
- Provided through **Scrap Refinery** (+200 jobs)

### [[Jobs/low_tech_technician|Reactor Engineer]]

- Can make the job eligible when its other requirements are met
- Provided through **Power Plant** (+200 jobs)

## Requirements

### Empire availability

- **Civics:** [[Civics/civic_lost_colony|Lost Colony]]

> [!info]- Technical details and source
> **Game ID:** `civic_lost_colony`
>
> **Classification:** Mod New
>
> **Effective source:** [`common/governments/civics/EaC_PrimPlayer_civics.txt:457-484`](../../common/governments/civics/EaC_PrimPlayer_civics.txt)
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_lost_colony|Lost Colony]] → [[Jobs/low_tech_laborer|Laborer]] · provides jobs through a structure** (`derived`) — structure availability in `building_low_tech_scrap_refinery` — [`common/buildings/PrimPlay_buildings.txt:981`](../../common/buildings/PrimPlay_buildings.txt)
> >   - Interaction: Provided through **Scrap Refinery** (+200 jobs)
> >   - Condition: (Can Build **and** ((Broken Shackles **and** Deposit: Crashed Slaver Ship) **or** (([[Civics/civic_lost_colony|Lost Colony]] **or** Civic: [[Civics/PrimPlayer_civic_lost_colony|Lost Colony]]) **and** Deposit: Salvageable Ship Wreckage)))
> > - **[[Civics/civic_lost_colony|Lost Colony]] → [[Jobs/low_tech_miner|Prospector]] · changes eligibility** (`exact`) — conditional job block `possible` via `is_eager_explorer_empire`, `is_low_tech_start` — [`common/pop_jobs/PrimPlayer_primitive_jobs.txt:4234-4242`](../../common/pop_jobs/PrimPlayer_primitive_jobs.txt)
> >   - Interaction: Can make the job eligible when its other requirements are met
> >   - Condition: (Low Tech Start condition **or** [[Civics/civic_lost_colony|Lost Colony]] **or** Civic: [[Civics/PrimPlayer_civic_lost_colony|Lost Colony]])
> > - **[[Civics/civic_lost_colony|Lost Colony]] → [[Jobs/low_tech_miner|Prospector]] · provides jobs through a structure** (`derived`) — structure availability in `building_low_tech_scrap_refinery` — [`common/buildings/PrimPlay_buildings.txt:971`](../../common/buildings/PrimPlay_buildings.txt); structure availability in `building_low_tech_scrap_refinery` — [`common/buildings/PrimPlay_buildings.txt:982`](../../common/buildings/PrimPlay_buildings.txt)
> >   - Interaction: Provided through **Scrap Refinery** (+200 jobs)
> >   - Condition: (Can Build **and** ((Broken Shackles **and** Deposit: Crashed Slaver Ship) **or** (([[Civics/civic_lost_colony|Lost Colony]] **or** Civic: [[Civics/PrimPlayer_civic_lost_colony|Lost Colony]]) **and** Deposit: Salvageable Ship Wreckage)))
> > - **[[Civics/civic_lost_colony|Lost Colony]] → [[Jobs/low_tech_technician|Reactor Engineer]] · changes eligibility** (`exact`) — conditional job block `possible` via `is_eager_explorer_empire`, `is_low_tech_start` — [`common/pop_jobs/PrimPlayer_primitive_jobs.txt:4285-4293`](../../common/pop_jobs/PrimPlayer_primitive_jobs.txt)
> >   - Interaction: Can make the job eligible when its other requirements are met
> >   - Condition: (Low Tech Start condition **or** [[Civics/civic_lost_colony|Lost Colony]] **or** Civic: [[Civics/PrimPlayer_civic_lost_colony|Lost Colony]])
> > - **[[Civics/civic_lost_colony|Lost Colony]] → [[Jobs/low_tech_technician|Reactor Engineer]] · provides jobs through a structure** (`derived`) — structure availability in `building_low_tech_power_plant` — [`common/buildings/PrimPlay_buildings.txt:2479`](../../common/buildings/PrimPlay_buildings.txt)
> >   - Interaction: Provided through **Power Plant** (+200 jobs)
> >   - Condition: (Can Build **and** ((Broken Shackles **and** Deposit: Crashed Slaver Ship) **or** (([[Civics/civic_lost_colony|Lost Colony]] **or** Civic: [[Civics/PrimPlayer_civic_lost_colony|Lost Colony]]) **and** Deposit: Salvageable Ship Wreckage)))

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
