---
entity_type: "job"
game_id: "professor"
name: "Professor"
aliases:
  - "Professor"
source_type: "vanilla-reference"
category: "ruler"
related_civic_count: 1
variant_count: 0
cover: "[[Assets/Icons/Jobs/professor.png]]"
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

# Professor

![[Assets/Icons/Jobs/professor.png|112]]

> [!summary] Ruler job
> These specialized pedagogues are charged with sculpting the next generation of young minds for major roles in future leadership.

## Job effects

### Resources

| | Resource | Amount |
|---|---|---:|
| Produces | Unity | +4 |
| Produces | Society Research | +4 |
| Upkeep | Consumer Goods | 2 |

### Planet and empire effects

- **Planet** — always
  - **Government Ethic Attraction:** +0.1
- **Empire** — always
  - **Species Leader Exp Gain:** +0.05

## Related civics

> [!info]- Structure-mediated interactions (1)
> - [[Civics/civic_golden_generation|Golden Generation]]
>   - Provided through **Elite Academy** (`@building_static_jobs_low`)
>   - Provided through **Golden Academy** (`@building_static_jobs`)

## Job variants

_No job swap variants._

## Eligibility

- **Owner:** not Gestalt

> [!info]- Technical details and source
> **Game ID:** `professor`
>
> **Classification:** Vanilla Reference
>
> **Effective source:** `vanilla:common/pop_jobs/18_force_of_will_jobs.txt:1-57`
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_golden_generation|Golden Generation]] → [[Jobs/professor|Professor]] · provides jobs through a structure** (`derived`) — structure availability in `building_elite_academy` — [`common/buildings/ethic_25_forceofwill_buildings.txt:94`](../../common/buildings/ethic_25_forceofwill_buildings.txt)
> >   - Interaction: Provided through **Elite Academy** (`@building_static_jobs_low`)
> >   - Condition: ((Golden Generation **or** Civic: [[Civics/PrimPlayer_civic_golden_generation|Golden Generation]] **or** [[Civics/civic_golden_generation|Golden Generation]]) **and** Country Flag: Golden Academy Reformed)
> > - **[[Civics/civic_golden_generation|Golden Generation]] → [[Jobs/professor|Professor]] · provides jobs through a structure** (`derived`) — structure availability in `building_golden_academy` — [`common/buildings/ethic_25_forceofwill_buildings.txt:39`](../../common/buildings/ethic_25_forceofwill_buildings.txt)
> >   - Interaction: Provided through **Golden Academy** (`@building_static_jobs`)
> >   - Condition: (not Can Build **and** (Golden Generation **or** Civic: [[Civics/PrimPlayer_civic_golden_generation|Golden Generation]] **or** [[Civics/civic_golden_generation|Golden Generation]]))

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
