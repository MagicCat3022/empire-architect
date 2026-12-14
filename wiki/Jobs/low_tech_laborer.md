---
entity_type: "job"
game_id: "low_tech_laborer"
name: "Laborer"
aliases:
  - "Laborer"
  - "Low Tech Laborer"
source_type: "vanilla-override"
category: "worker"
related_civic_count: 1
variant_count: 1
cover: "[[Assets/Icons/Jobs/low_tech_laborer.png]]"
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

# Laborer

![[Assets/Icons/Jobs/low_tech_laborer.png|112]]

> [!summary] Worker job
> As assets they were worked to the bone. With freedom has come renewed purpose, and a vigor that no slave could ever hope to match.

## Job effects

### Resources

| | Resource | Amount |
|---|---|---:|
| Produces | Consumer Goods | +3 |
| Produces | Alloys | +1.5 |

## Related civics

> [!info]- Structure-mediated interactions (1)
> - [[Civics/civic_lost_colony|Lost Colony]] — Provided through **Scrap Refinery** (+200 jobs)

## Job variants

- [[Jobs/Variants/low_tech_laborer--low_tech_lost_colony_laborer|Colonial Laborer]] — replaces Laborer when Deposit: Crashed Colony Ship

> [!info]- Technical details and source
> **Game ID:** `low_tech_laborer`
>
> **Classification:** Vanilla Override
>
> **Effective source:** [`common/pop_jobs/PrimPlayer_primitive_jobs.txt:4159-4205`](../../common/pop_jobs/PrimPlayer_primitive_jobs.txt)
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_lost_colony|Lost Colony]] → [[Jobs/low_tech_laborer|Laborer]] · provides jobs through a structure** (`derived`) — structure availability in `building_low_tech_scrap_refinery` — [`common/buildings/PrimPlay_buildings.txt:981`](../../common/buildings/PrimPlay_buildings.txt)
> >   - Interaction: Provided through **Scrap Refinery** (+200 jobs)
> >   - Condition: (Can Build **and** ((Broken Shackles **and** Deposit: Crashed Slaver Ship) **or** (([[Civics/civic_lost_colony|Lost Colony]] **or** Civic: [[Civics/PrimPlayer_civic_lost_colony|Lost Colony]]) **and** Deposit: Salvageable Ship Wreckage)))

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
