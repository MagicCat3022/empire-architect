---
entity_type: "job"
game_id: "low_tech_miner"
name: "Prospector"
aliases:
  - "Low Tech Miner"
  - "Prospector"
source_type: "vanilla-override"
category: "worker"
related_civic_count: 5
variant_count: 1
cover: "[[Assets/Icons/Jobs/low_tech_miner.png]]"
cssclasses:
  - "eac-entry"
  - "eac-job"
tags:
  - "stellaris"
  - "eac-wiki"
  - "job"
---

<!-- BEGIN GENERATED: eac-wiki -->

[[Home|Home]] › [[Jobs/Index|Jobs]]

# Prospector

![[Assets/Icons/Jobs/low_tech_miner.png|112]]

> [!summary] Worker job
> Stubborn, ill-mannered, indomitable; these former indentured miners are as solid as scrap metal.

## Job effects

### Resources

| | Resource | Amount |
|---|---|---:|
| Produces | Minerals | +3 |

## Related civics

### Conditional civic interactions

- [[Civics/civic_eager_explorers|Eager Explorers]] — Can make the job eligible when its other requirements are met
- [[Civics/civic_machine_exploration_protocol|Exploration Protocols]] — Can make the job eligible when its other requirements are met
- [[Civics/civic_lost_colony|Lost Colony]] — Can make the job eligible when its other requirements are met
- [[Civics/civic_privatized_exploration|Privatized Exploration]] — Can make the job eligible when its other requirements are met
- [[Civics/civic_hive_stargazers|Stargazers]] — Can make the job eligible when its other requirements are met

> [!info]- Structure-mediated interactions (1)
> - [[Civics/civic_lost_colony|Lost Colony]] — Provided through **Scrap Refinery** (+200 jobs)

## Job variants

- [[Jobs/Variants/low_tech_miner--low_tech_lost_colony_miner|Prospector]] — replaces Prospector when Deposit: Crashed Colony Ship

## Eligibility

- **Owner**
  - **One of the following must be true:**
    - Low Tech Start
    - [[Civics/civic_lost_colony|Lost Colony]]

> [!info]- Technical details and source
> **Game ID:** `low_tech_miner`
>
> **Classification:** Vanilla Override
>
> **Effective source:** [`common/pop_jobs/PrimPlayer_primitive_jobs.txt:4207-4256`](../../common/pop_jobs/PrimPlayer_primitive_jobs.txt)
>
> > [!info]- Relationship evidence
> > - **5 civics → [[Jobs/low_tech_miner|Prospector]] · changes eligibility** (`exact`) — conditional job block `possible` via `is_eager_explorer_empire`, `is_low_tech_start` — [`common/pop_jobs/PrimPlayer_primitive_jobs.txt:4234-4242`](../../common/pop_jobs/PrimPlayer_primitive_jobs.txt)
> >   - Civics: [[Civics/civic_eager_explorers|Eager Explorers]], [[Civics/civic_machine_exploration_protocol|Exploration Protocols]], [[Civics/civic_lost_colony|Lost Colony]], [[Civics/civic_privatized_exploration|Privatized Exploration]], [[Civics/civic_hive_stargazers|Stargazers]]
> >   - Interaction: Can make the job eligible when its other requirements are met
> >   - Condition: (Low Tech Start condition **or** [[Civics/civic_lost_colony|Lost Colony]] **or** Civic: [[Civics/PrimPlayer_civic_lost_colony|Lost Colony]])
> > - **[[Civics/civic_lost_colony|Lost Colony]] → [[Jobs/low_tech_miner|Prospector]] · provides jobs through a structure** (`derived`) — structure availability in `building_low_tech_scrap_refinery` — [`common/buildings/PrimPlay_buildings.txt:971`](../../common/buildings/PrimPlay_buildings.txt); structure availability in `building_low_tech_scrap_refinery` — [`common/buildings/PrimPlay_buildings.txt:982`](../../common/buildings/PrimPlay_buildings.txt)
> >   - Interaction: Provided through **Scrap Refinery** (+200 jobs)
> >   - Condition: (Can Build **and** ((Broken Shackles **and** Deposit: Crashed Slaver Ship) **or** (([[Civics/civic_lost_colony|Lost Colony]] **or** Civic: [[Civics/PrimPlayer_civic_lost_colony|Lost Colony]]) **and** Deposit: Salvageable Ship Wreckage)))

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
