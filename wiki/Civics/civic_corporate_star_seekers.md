---
entity_type: "civic"
game_id: "civic_corporate_star_seekers"
name: "Stellar Encounters Ltd"
aliases:
  - "Corporate Star Seekers"
  - "Stellar Encounters Ltd"
source_type: "vanilla-override"
job_count: 3
job_variant_count: 0
council_position_count: 1
cover: "[[Assets/Icons/Civics/civic_corporate_star_seekers.png]]"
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

# Stellar Encounters Ltd

![[Assets/Icons/Civics/civic_corporate_star_seekers.png|112]]

> [!summary] At a glance
> The finest tour operator in the galaxy! This corporation prides itself on always having something new to offer to their exclusive clientele.

## Civic effects

Available Situation Approach: Celebration
Situation Log Entry: Star Journal
- Starts with Automated Exploration Protocols technology.
- Allowed to construct unique Deep Space Scanner, which adds +1 Research, produces some Unity, increases planetary Sensor Range, increases Physics Research, and Materialist ethics attraction.

### Scripted modifiers

- **Ship Speed:** +20%
- **Ship Armor:** -10%

## Job interactions

### [[Jobs/biologist|Biologist]]

- Provided through **Deep Space Scanner** (+20 jobs)

### [[Jobs/engineer|Engineer]]

- Provided through **Deep Space Scanner** (+30 jobs)

### [[Jobs/physicist|Physicist]]

- Provided through **Deep Space Scanner** (+50 jobs)

## Requirements

### Empire availability

- **One of the following must be true:**
  - Corporate
  - [[Civics/civic_galactic_sovereign_megacorp|Corporate Sovereign]]
- Nomadic

## Council position

### Chief Expeditioneer

**Eligible leaders:** Commander, Scientist

**Per Councilor level**

- **Category New Worlds Research Speed:** +3%
- **Science Ship Survey Speed:** +0.05
- **Ship Anomaly Generation Chance:** +5%
- **Ship Archaeological Site Excavation Speed:** +3%

_Source: [`common/governments/councilors/00_ethics_rebuild_councilors.txt:716-734`](../../common/governments/councilors/00_ethics_rebuild_councilors.txt)_

> [!info]- Technical details and source
> **Game ID:** `civic_corporate_star_seekers`
>
> **Classification:** Vanilla Override
>
> **Effective source:** [`common/governments/civics/EaC_civics.txt:11070-11117`](../../common/governments/civics/EaC_civics.txt)
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_corporate_star_seekers|Stellar Encounters Ltd]] → [[Jobs/biologist|Biologist]] · provides jobs through a structure** (`derived`) — structure availability in `building_deep_space_scanner` (scripted triggers followed) — [`common/buildings/ethic_rebuild_buildings.txt:2377`](../../common/buildings/ethic_rebuild_buildings.txt)
> >   - Interaction: Provided through **Deep Space Scanner** (+20 jobs)
> >   - Condition: ((not Modifier: Thrall-World **and** Regular Empire condition **and** ([[Civics/civic_exploration|To Boldly Go]] **or** [[Civics/civic_star_seekers|Star Seekers]] **or** [[Civics/civic_corporate_star_seekers|Stellar Encounters Ltd]])) **and** (Has Upgraded Capital condition **or** (Regional Capitals **or** Continental Array **or** Continental Nexus)))
> > - **[[Civics/civic_corporate_star_seekers|Stellar Encounters Ltd]] → [[Jobs/engineer|Engineer]] · provides jobs through a structure** (`derived`) — structure availability in `building_deep_space_scanner` (scripted triggers followed) — [`common/buildings/ethic_rebuild_buildings.txt:2378`](../../common/buildings/ethic_rebuild_buildings.txt)
> >   - Interaction: Provided through **Deep Space Scanner** (+30 jobs)
> >   - Condition: ((not Modifier: Thrall-World **and** Regular Empire condition **and** ([[Civics/civic_exploration|To Boldly Go]] **or** [[Civics/civic_star_seekers|Star Seekers]] **or** [[Civics/civic_corporate_star_seekers|Stellar Encounters Ltd]])) **and** (Has Upgraded Capital condition **or** (Regional Capitals **or** Continental Array **or** Continental Nexus)))
> > - **[[Civics/civic_corporate_star_seekers|Stellar Encounters Ltd]] → [[Jobs/physicist|Physicist]] · provides jobs through a structure** (`derived`) — structure availability in `building_deep_space_scanner` (scripted triggers followed) — [`common/buildings/ethic_rebuild_buildings.txt:2376`](../../common/buildings/ethic_rebuild_buildings.txt)
> >   - Interaction: Provided through **Deep Space Scanner** (+50 jobs)
> >   - Condition: ((not Modifier: Thrall-World **and** Regular Empire condition **and** ([[Civics/civic_exploration|To Boldly Go]] **or** [[Civics/civic_star_seekers|Star Seekers]] **or** [[Civics/civic_corporate_star_seekers|Stellar Encounters Ltd]])) **and** (Has Upgraded Capital condition **or** (Regional Capitals **or** Continental Array **or** Continental Nexus)))

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
