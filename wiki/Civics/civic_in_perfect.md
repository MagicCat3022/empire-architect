---
entity_type: "civic"
game_id: "civic_in_perfect"
name: "Homogeneous Collectivism"
aliases:
  - "Homogeneous Collectivism"
  - "In Perfect"
source_type: "mod-new"
job_count: 1
job_variant_count: 0
council_position_count: 1
cover: "[[Assets/Icons/Civics/civic_in_perfect.png]]"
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

# Homogeneous Collectivism

![[Assets/Icons/Civics/civic_in_perfect.png|112]]

> [!summary] At a glance
> This xenophobic society is imbued with a strong sense of tribal collectivism.

## Civic effects

Tribal Council:
- Allows construction of planetary unique Palace of Tribal Council, which provides a unique Ruler Job, [[Jobs/the_elder|Purity Judge]], which increases local Society Research, Amenities, and Stability, scaling with the number of Pops on the planet.
- The Commercial Forum Corporate Building generates additional Trade and adds +200 Trader jobs to our Capital.

### Scripted modifiers

- **Housing Usage:** -15%
- **Government Ethic Attraction:** +0.2
- **Tradition Cost Empire Size:** -20%
- **Rivalries Influence Production:** +25%
- **Trust Cap:** -50

## Job interactions

### [[Jobs/the_elder|Purity Judge]]

- Provided through **Court of Purity** (+100 jobs)

## Requirements

### Empire availability

- **Ethics:** not Gestalt Consciousness

### Selection requirements

- **Ethics**
  - **All of the following must be true:**
    - **One of the following must be true:**
      - Xenophobe
      - Fanatic Xenophobe
    - **One of the following must be true:**
      - Cooperative
      - Fanatic Cooperative

## Council position

### Purity Magistrate

**Eligible leaders:** Official, Commander, Scientist

**Per Councilor level**

- **Unity Production:** +1%
- **Government Ethic Attraction:** +0.02

_Source: [`common/governments/councilors/00_ethics_rebuild_councilors.txt:1427-1444`](../../common/governments/councilors/00_ethics_rebuild_councilors.txt)_

> [!info]- Technical details and source
> **Game ID:** `civic_in_perfect`
>
> **Classification:** Mod New
>
> **Effective source:** [`common/governments/civics/EaC_civics.txt:6758-6785`](../../common/governments/civics/EaC_civics.txt)
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_in_perfect|Homogeneous Collectivism]] → [[Jobs/the_elder|Purity Judge]] · provides jobs through a structure** (`derived`) — structure availability in `building_tribal_council` (scripted triggers followed) — [`common/buildings/ethic_rebuild_buildings.txt:1426`](../../common/buildings/ethic_rebuild_buildings.txt)
> >   - Interaction: Provided through **Court of Purity** (+100 jobs)
> >   - Condition: ((not Modifier: Thrall-World **and** Regular Empire condition **and** [[Civics/civic_in_perfect|Homogeneous Collectivism]]) **and** (Has Upgraded Capital condition **or** (Regional Capitals **or** Continental Array **or** Continental Nexus)))

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
