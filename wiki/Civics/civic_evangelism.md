---
entity_type: "civic"
game_id: "civic_evangelism"
name: "Evangelism"
aliases:
  - "Evangelism"
source_type: "mod-new"
job_count: 1
job_variant_count: 0
council_position_count: 1
cover: "[[Assets/Icons/Civics/civic_evangelism.png]]"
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

# Evangelism

![[Assets/Icons/Civics/civic_evangelism.png|112]]

> [!summary] At a glance
> People of this civilization truly believe that all sentient life in the universe is bonded by a higher spirit. Now they are eager to spread their faith across the galaxy.

## Civic effects

- Allows construction of empire unique Temple of Galactic Unity, which provides an empire-wide bonus to Unity, Diplomatic Weight from Pops, Happiness, Immigration Attraction and Xenophile Ethic Attraction, depending on the number of Unique Species in the empire.
- The Corporate Embassy Corporate Building generates additional Trade and adds +200 Trader jobs to our Capital.
- The Temple of Prosperity Corporate Building generates additional Trade and adds +200 Trader jobs to our Capital.

### Scripted modifiers

- **Trust Growth:** +0.5
- **Trust Cap:** +50
- **Diplo Weight Pops:** +15%
- **Diplo Weight Delegate:** +15%
- **Resettlement Unemployed:** +15%

## Job interactions

### [[Jobs/head_preacher|High Preacher]]

- Provided through **Temple of Galactic Unity** (+100 jobs)

## Requirements

### Empire availability

- **Ethics:** not Gestalt Consciousness

### Selection requirements

- **Ethics**
  - **All of the following must be true:**
    - **One of the following must be true:**
      - Xenophile
      - Fanatic Xenophile
    - **One of the following must be true:**
      - Spiritualist
      - Fanatic Spiritualist
- **Civics:** not [[Civics/civic_defenders_faith|Militant Zealots]]

## Council position

### Proselytizer Prime

**Eligible leaders:** Official, Commander, Scientist

**Per Councilor level**

- **Spiritualist Ethic Attraction:** +10%
- **Government Ethic Attraction:** +0.03

_Source: [`common/governments/councilors/00_ethics_rebuild_councilors.txt:530-547`](../../common/governments/councilors/00_ethics_rebuild_councilors.txt)_

> [!info]- Technical details and source
> **Game ID:** `civic_evangelism`
>
> **Classification:** Mod New
>
> **Effective source:** [`common/governments/civics/EaC_civics.txt:5022-5050`](../../common/governments/civics/EaC_civics.txt)
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_evangelism|Evangelism]] → [[Jobs/head_preacher|High Preacher]] · provides jobs through a structure** (`derived`) — structure availability in `building_galactic_temple` (scripted triggers followed) — [`common/buildings/ethic_rebuild_buildings.txt:2018`](../../common/buildings/ethic_rebuild_buildings.txt)
> >   - Interaction: Provided through **Temple of Galactic Unity** (+100 jobs)
> >   - Condition: ((not Modifier: Thrall-World **and** not Temple of Galactic Unity **and** Regular Empire condition **and** [[Civics/civic_evangelism|Evangelism]]) **and** (Has Upgraded Capital condition **and** (Regular Empire condition **and** not Policy Flag: Closed **and** not (Temple of Galactic Unity **or** Pan-Galactic Forum **or** Interstellar Trade Center **or** Interstellar Military Coordination Center))))

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
