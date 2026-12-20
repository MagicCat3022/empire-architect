---
entity_type: "civic"
game_id: "civic_feudal_realm"
name: "Feudal Society"
aliases:
  - "Feudal Realm"
  - "Feudal Society"
source_type: "vanilla-override"
job_count: 0
job_variant_count: 0
council_position_count: 1
cover: "[[Assets/Icons/Civics/civic_feudal_realm.png]]"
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

# Feudal Society

![[Assets/Icons/Civics/civic_feudal_realm.png|112]]

> [!summary] At a glance
> This society is organized in a feudal manner, with a monarch whose rule relies on powerful vassals that govern their territories with considerable autonomy.

## Civic effects

- Ignore Diplomatic Requirements when proposing Subjugation
- Your Subjects cannot have the following Agreement Terms:
Expansion Prohibited
Do not join subject wars
Limited Diplomacy

### Scripted modifiers

- **Naval Capacity Contribution From Subjects:** +5%
- **Divided Patrongage Max Subjects:** +1
- **Subject Acceptance:** +25
- **Cat Ruler Political Power:** +100%
- **Cat Specialist Political Power:** +50%
- **Attunement The Eater Of Worlds:** `@civic_attunement1`

## Job interactions

_No job interaction was inferred._

## Requirements

### Empire availability

- **Ethics:** not Gestalt Consciousness

### Selection requirements

- **Authority**
  - **One of the following must be true:**
    - Imperial
    - Corporate
- **Ethics**
  - **All of the following must be true:**
    - **One of the following must be true:**
      - Authoritarian
      - Fanatic Authoritarian
    - **None of the following may be true:**
      - Cooperative
      - Fanatic Cooperative
- **Civics**
  - **None of the following may be true:**
    - [[Civics/civic_nationalistic_zeal|Imperialism]]
    - [[Civics/civic_franchising|Franchising]]

## Council position

### Chief Herald of Arms

**Eligible leaders:** Commander

**Per Councilor level**

- **Subjects Unity Production:** +5

_Source: `vanilla:common/governments/councilors/00_councilors.txt:743-755`_

> [!info]- Technical details and source
> **Game ID:** `civic_feudal_realm`
>
> **Classification:** Vanilla Override
>
> **Effective source:** `Ethics and Civics Classic:common/governments/civics/EaC_civics.txt:2120-2188`
>
> **Definitions in the playset:** 2 (the file that loads last wins)

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
