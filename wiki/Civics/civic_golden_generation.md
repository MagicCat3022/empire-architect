---
entity_type: "civic"
game_id: "civic_golden_generation"
name: "Golden Generation"
aliases:
  - "Golden Generation"
source_type: "mod-new"
job_count: 1
job_variant_count: 0
council_position_count: 0
cover: "[[Assets/Icons/Civics/civic_golden_generation.png]]"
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

# Golden Generation

![[Assets/Icons/Civics/civic_golden_generation.png|112]]

> [!summary] At a glance
> This civilization has established an elite educational program to ensure its survival through effective leadership. Young students at their Golden Academy are trained by elite pedagogues who will use any means or method to fully realize each generation's potential.

## Civic effects

- Provides the Golden Generation Event Chain, with events and opportunities to mold a cadre of talented ['concept_leaders',leaders] for later recruitment
- Provides access to leaders with the Golden Generation trait
- Homeworld: building:building_golden_academy

## Job interactions

### [[Jobs/professor|Professor]]

- Provided through **Elite Academy** (`@building_static_jobs_low`)
- Provided through **Golden Academy** (`@building_static_jobs`)

## Requirements

### Empire availability

- **Civics:** [[Civics/civic_golden_generation|Golden Generation]]

### Selection requirements

- **Ethics:** not Gestalt Consciousness
- **Species Archetype:** not Machine
- not Nomadic

> [!info]- Technical details and source
> **Game ID:** `civic_golden_generation`
>
> **Classification:** Mod New
>
> **Effective source:** [`common/governments/civics/EaC_PrimPlayer_civics.txt:1340-1363`](../../common/governments/civics/EaC_PrimPlayer_civics.txt)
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
