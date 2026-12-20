---
entity_type: "civic"
game_id: "civic_corporate_sovereign_guardianship"
name: "Corporate Protectorate"
aliases:
  - "Corporate Protectorate"
  - "Corporate Sovereign Guardianship"
source_type: "vanilla-override"
job_count: 0
job_variant_count: 0
council_position_count: 1
cover: "[[Assets/Icons/Civics/civic_corporate_sovereign_guardianship.png]]"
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

# Corporate Protectorate

![[Assets/Icons/Civics/civic_corporate_sovereign_guardianship.png|112]]

> [!summary] At a glance
> This society of competing industries has learned that the best protection for their investments is a strong defensive posturing. Now united, they are prepared to bring this philosophy to the stars, aiming to keep their borders solid and tensions low.

## Civic effects

Unlocks Fanatic Guardians as defense armies.
Allows building a Reloading Bay in starbases.
Enables Inner Focus Edict, converting Influence into Unity.
- The Mercenary Liaison Office Corporate Building generates additional Trade and adds +200 Trader jobs to our Capital.

### Scripted modifiers

- **Empire Size Colonies:** +100%
- **Empire Size Branch Office:** +100%
- **Empire Size Systems:** +150%
- **Empire Size Pops:** -50%
- **Empire Size Districts:** -50%
- **Diplo Weight:** +20%
- **Soldiers Unity Production:** `@sovereign_guardianship_soldier_unity`
- **Attunement The Cradle Of Souls:** `@civic_attunement1`

## Job interactions

_No job interaction was inferred._

## Requirements

### Empire availability

- **One of the following must be true:**
  - Corporate
  - [[Civics/civic_galactic_sovereign_megacorp|Corporate Sovereign]]
- **Ethics:** not Gestalt Consciousness

### Selection requirements

- not Nomadic
- **Ethics**
  - **One of the following must be true:**
    - Militarist
    - Fanatic Militarist
- **Origin**
  - **None of the following may be true:**
    - Fear of the Dark
    - Payback
    - Broken Shackles
- **Civics**
  - **None of the following may be true:**
    - [[Civics/civic_sovereign_guardianship|Sovereign Guardianship]]
    - [[Civics/civic_inwards_perfection|Isolationism]]
    - [[Civics/civic_fanatic_purifiers|Fanatic Purifiers]]
    - [[Civics/civic_scorched_earth|Scorched World Heralds]]
    - [[Civics/civic_eager_explorers|Eager Explorers]]
    - [[Civics/civic_privatized_exploration|Privatized Exploration]]
    - [[Civics/civic_hive_stargazers|Stargazers]]
    - [[Civics/civic_machine_exploration_protocol|Exploration Protocols]]

## Council position

### Secretary of Defense

**Eligible leaders:** Commander

**Per Councilor level**

- **Army Defense Damage:** +10%
- **Shipclass Starbase Hull:** +5%
- **Shipclass Starbase Armor:** +5%
- **Ship Friendly Territory Shield:** +5%
- **Ship Friendly Territory Fire Rate:** +5%
- **Ship Friendly Territory Accuracy:** +5%

_Source: `vanilla:common/governments/councilors/01_astral_planes_councilors.txt:122-139`_

## Alternate versions

- [[Civics/civic_sovereign_guardianship|Sovereign Guardianship]]

> [!info]- Technical details and source
> **Game ID:** `civic_corporate_sovereign_guardianship`
>
> **Classification:** Vanilla Override
>
> **Effective source:** `Ethics and Civics Classic:common/governments/civics/EaC_civics.txt:9883-9954`
>
> **Definitions in the playset:** 3 (the file that loads last wins)

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
