---
entity_type: "civic"
game_id: "civic_exploration"
name: "To Boldly Go"
aliases:
  - "Exploration"
  - "To Boldly Go"
source_type: "mod-new"
job_count: 3
job_variant_count: 0
council_position_count: 1
cover: "[[Assets/Icons/Civics/civic_exploration.png]]"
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

# To Boldly Go

![[Assets/Icons/Civics/civic_exploration.png|112]]

> [!summary] At a glance
> This civilization is driven into space by a true pioneer's spirit and a pure sense of undiscovered mystery, rather than mere imperialistic or economical ambition.

## Civic effects

- Starts with Automated Exploration Protocols technology.
- Allowed to construct unique Deep Space Scanner, which adds +1 Research, produces some Unity, increases planetary Sensor Range, increases Physics Research, and Materialist ethics attraction.

### Scripted modifiers

- **Science Ship Survey Speed:** +0.15
- **Ship Anomaly Generation Chance:** +15%
- **Ship Anomaly Research Speed:** +20%
- **Ship Archaeological Site Excavation Speed:** +25%
- **Ship Archaeological Site Clues:** +1
- **Station Researchers Production:** +10%
- **Ship Hyperlane Range:** +1
- **Station Researchers Upkeep:** +10%
- **Ship Armor:** -15%

## Job interactions

### [[Jobs/biologist|Biologist]]

- Provided through **Deep Space Scanner** (+20 jobs)

### [[Jobs/engineer|Engineer]]

- Provided through **Deep Space Scanner** (+30 jobs)

### [[Jobs/physicist|Physicist]]

- Provided through **Deep Space Scanner** (+50 jobs)

## Requirements

### Empire availability

- **Ethics:** not Gestalt Consciousness

### Selection requirements

- not Nomadic
- **Ethics**
  - **All of the following must be true:**
    - **One of the following must be true:**
      - Materialist
      - Fanatic Materialist
    - **One of the following must be true:**
      - Pacifist
      - Fanatic Pacifist
- **Origin**
  - **None of the following may be true:**
    - Pre-Industrial Age
    - Industrial Age
    - Machine Age
    - Atomic Age

## Council position

### Great Expeditioneer

**Eligible leaders:** Commander, Scientist

**Per Councilor level**

- **Category New Worlds Research Speed:** +3%
- **Science Ship Survey Speed:** +0.05
- **Ship Anomaly Generation Chance:** +5%
- **Ship Archaeological Site Excavation Speed:** +3%

_Source: [`common/governments/councilors/00_ethics_rebuild_councilors.txt:676-694`](../../common/governments/councilors/00_ethics_rebuild_councilors.txt)_

> [!info]- Technical details and source
> **Game ID:** `civic_exploration`
>
> **Classification:** Mod New
>
> **Effective source:** [`common/governments/civics/EaC_civics.txt:5397-5439`](../../common/governments/civics/EaC_civics.txt)
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_exploration|To Boldly Go]] → [[Jobs/biologist|Biologist]] · provides jobs through a structure** (`derived`) — structure availability in `building_deep_space_scanner` (scripted triggers followed) — [`common/buildings/ethic_rebuild_buildings.txt:2377`](../../common/buildings/ethic_rebuild_buildings.txt)
> >   - Interaction: Provided through **Deep Space Scanner** (+20 jobs)
> >   - Condition: ((not Modifier: Thrall-World **and** Regular Empire condition **and** ([[Civics/civic_exploration|To Boldly Go]] **or** [[Civics/civic_star_seekers|Star Seekers]] **or** [[Civics/civic_corporate_star_seekers|Stellar Encounters Ltd]])) **and** (Has Upgraded Capital condition **or** (Regional Capitals **or** Continental Array **or** Continental Nexus)))
> > - **[[Civics/civic_exploration|To Boldly Go]] → [[Jobs/engineer|Engineer]] · provides jobs through a structure** (`derived`) — structure availability in `building_deep_space_scanner` (scripted triggers followed) — [`common/buildings/ethic_rebuild_buildings.txt:2378`](../../common/buildings/ethic_rebuild_buildings.txt)
> >   - Interaction: Provided through **Deep Space Scanner** (+30 jobs)
> >   - Condition: ((not Modifier: Thrall-World **and** Regular Empire condition **and** ([[Civics/civic_exploration|To Boldly Go]] **or** [[Civics/civic_star_seekers|Star Seekers]] **or** [[Civics/civic_corporate_star_seekers|Stellar Encounters Ltd]])) **and** (Has Upgraded Capital condition **or** (Regional Capitals **or** Continental Array **or** Continental Nexus)))
> > - **[[Civics/civic_exploration|To Boldly Go]] → [[Jobs/physicist|Physicist]] · provides jobs through a structure** (`derived`) — structure availability in `building_deep_space_scanner` (scripted triggers followed) — [`common/buildings/ethic_rebuild_buildings.txt:2376`](../../common/buildings/ethic_rebuild_buildings.txt)
> >   - Interaction: Provided through **Deep Space Scanner** (+50 jobs)
> >   - Condition: ((not Modifier: Thrall-World **and** Regular Empire condition **and** ([[Civics/civic_exploration|To Boldly Go]] **or** [[Civics/civic_star_seekers|Star Seekers]] **or** [[Civics/civic_corporate_star_seekers|Stellar Encounters Ltd]])) **and** (Has Upgraded Capital condition **or** (Regional Capitals **or** Continental Array **or** Continental Nexus)))

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
