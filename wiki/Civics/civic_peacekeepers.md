---
entity_type: "civic"
game_id: "civic_peacekeepers"
name: "Universalism"
aliases:
  - "Peacekeepers"
  - "Universalism"
source_type: "mod-new"
job_count: 1
job_variant_count: 0
council_position_count: 1
cover: "[[Assets/Icons/Civics/civic_peacekeepers.png]]"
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

# Universalism

![[Assets/Icons/Civics/civic_peacekeepers.png|112]]

> [!summary] At a glance
> This civilization is driven into space by the spirit of hope and a belief in the peaceful cooperation of all sentient life in the galaxy.
>
> Considered an advanced version of the civic:civic_diplomatic_corps civic

## Civic effects

- Being in Federations, Non-Aggression Pacts, and Research Agreements does not cost Influence to maintain.
The Xenoist faction provides additional approval for being in a Federation.
Allows construction of the empire unique Pan-Galactic Forum, which provides an empire-wide bonus to Diplomatic Weight, Society Research, Unity, and Trade.
- The Corporate Embassy Corporate Building generates additional Trade and adds +200 Trader jobs to our Capital.

### Scripted modifiers

- **Diplomacy Upkeep:** -15%
- **Diplo Weight:** +20%
- **First Contact Speed:** +20%
- **Spy Network Daily Value:** +20%
- **Envoys:** +3
- **Envoy Improve Relations:** +25%
- **Official Exp Gain:** +0.1
- **Border Friction:** -25%
- **Ship Weapon Damage:** -0.15

## Job interactions

### [[Jobs/head_ambassador|General Ambassador]]

- Provided through **Pan-Galactic Forum** (+100 jobs)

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
      - Xenophile
      - Fanatic Xenophile
- **Civics**
  - **None of the following may be true:**
    - Diplomatic Corps
    - [[Civics/civic_public_relations_specialists|Public Relations Specialists]]

## Council position

### Peacekeeper-Marshal

**Eligible leaders:** Commander

**Per Councilor level**

- **Army Morale:** +0.05
- **Army Collateral Damage:** -5%
- **Trust Cap:** +2
- **Trust Growth:** +0.05

_Source: [`common/governments/councilors/00_ethics_rebuild_councilors.txt:549-566`](../../common/governments/councilors/00_ethics_rebuild_councilors.txt)_

> [!info]- Technical details and source
> **Game ID:** `civic_peacekeepers`
>
> **Classification:** Mod New
>
> **Effective source:** [`common/governments/civics/EaC_civics.txt:5053-5092`](../../common/governments/civics/EaC_civics.txt)
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_peacekeepers|Universalism]] → [[Jobs/head_ambassador|General Ambassador]] · provides jobs through a structure** (`derived`) — structure availability in `building_pan_galactic_forum` (scripted triggers followed) — [`common/buildings/ethic_rebuild_buildings.txt:2191`](../../common/buildings/ethic_rebuild_buildings.txt)
> >   - Interaction: Provided through **Pan-Galactic Forum** (+100 jobs)
> >   - Condition: ((not Modifier: Thrall-World **and** (Regular Empire condition **and** [[Civics/civic_peacekeepers|Universalism]])) **and** (Has Upgraded Capital condition **and** (Regular Empire condition **and** not Policy Flag: Closed **and** not (Pan-Galactic Forum **or** Interstellar Trade Center **or** Temple of Galactic Unity **or** Interstellar Military Coordination Center))))

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
