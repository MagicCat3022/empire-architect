---
entity_type: "civic"
game_id: "civic_peaceful_urbanism"
name: "Peaceful Urbanism"
aliases:
  - "Peaceful Urbanism"
source_type: "mod-new"
job_count: 1
job_variant_count: 0
council_position_count: 1
cover: "[[Assets/Icons/Civics/civic_peaceful_urbanism.png]]"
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

# Peaceful Urbanism

![[Assets/Icons/Civics/civic_peaceful_urbanism.png|112]]

> [!summary] At a glance
> This civilization traditionally channels its industrial passion and activity into the peaceful direction of architecture and construction development.

## Civic effects

- Urban Districts provide +500 Amenities.
- Unlocks unique Specialist job: [[Jobs/urban_engineer|Urban Engineer]], which produce Engineering Research, Unity, reduce local City District Upkeep by 5%, and reduce Habitat Industrial District Cost by 10%.
- The Industrial Subsidiary Corporate Building generates additional Trade and adds +200 Trader jobs to our Capital.

### Scripted modifiers

- **Housing:** +15%
- **Max Districts:** +1
- **Max Buildings:** +1
- **District City Build Speed:** +50%
- **Structures Cost:** +10%

## Job interactions

### [[Jobs/urban_engineer|Urban Engineer]]

- +1 [[Jobs/urban_engineer|Urban Engineer]] job per 12.5 Pops

## Requirements

### Empire availability

- **Ethics:** not Gestalt Consciousness

### Selection requirements

- **Ethics**
  - **All of the following must be true:**
    - **One of the following must be true:**
      - Pacifist
      - Fanatic Pacifist
    - **One of the following must be true:**
      - Industrialist
      - Fanatic Industrialist

## Council position

### Serene Urban Planner

**Eligible leaders:** Scientist, Official

**Per Councilor level**

- **Housing:** +2%
- **District City Build Speed:** +10%

_Source: [`common/governments/councilors/00_ethics_rebuild_councilors.txt:247-263`](../../common/governments/councilors/00_ethics_rebuild_councilors.txt)_

> [!info]- Technical details and source
> **Game ID:** `civic_peaceful_urbanism`
>
> **Classification:** Mod New
>
> **Effective source:** [`common/governments/civics/EaC_civics.txt:4247-4278`](../../common/governments/civics/EaC_civics.txt)
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_peaceful_urbanism|Peaceful Urbanism]] → [[Jobs/urban_engineer|Urban Engineer]] · grants jobs** (`exact`) — modifier `job_urban_engineer_per_pop` — [`common/governments/civics/EaC_civics.txt:4270`](../../common/governments/civics/EaC_civics.txt)
> >   - Interaction: +1 [[Jobs/urban_engineer|Urban Engineer]] job per 12.5 Pops

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
