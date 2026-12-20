---
entity_type: "civic"
game_id: "civic_hive_devouring_swarm"
name: "Devouring Swarm"
aliases:
  - "Devouring Swarm"
  - "Hive Devouring Swarm"
source_type: "vanilla-override"
job_count: 0
job_variant_count: 0
council_position_count: 0
cover: "[[Assets/Icons/Civics/civic_hive_devouring_swarm.png]]"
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

# Devouring Swarm

![[Assets/Icons/Civics/civic_hive_devouring_swarm.png|112]]

> [!summary] At a glance
> Our Hive Mind exists only to consume and grow stronger. We will collect all available bio-matter and evolve to consume the galaxy!

## Civic effects

Cannot engage in Diplomacy with other empires!
Cannot access the Galactic Market
Has the 'Hunger' casus belli on all other empires
Xeno Pops will always be eaten
Gains Society Research from eating Xeno Pops

### Scripted modifiers

- **Councilor Gestalt Legion Exp Gain:** `@gestalt_civic_node_xp_rate`
- **Starbase Influence Cost:** -50%
- **Ship Hull:** +25%
- **Ship Hull Regen Perc:** +5%
- **Ship Armor Regen Perc:** +5%
- **Army Damage:** +40%
- **Category Biology Research Speed:** +20%
- **Starbase Shipyard Build Cost:** -25%
- **Naval Cap:** +33%
- **Attunement The Eater Of Worlds:** `@civic_attunement1`
- **The Cradle Of Souls Attunement:** -25%

## Job interactions

_No job interaction was inferred._

## Requirements

### Empire availability

- **Authority:** Hive Mind

### Selection requirements

- **Ethics**
  - **None of the following may be true:**
    - Xenophile
    - Fanatic Xenophile
    - Pacifist
    - Fanatic Pacifist
- **Origin**
  - **None of the following may be true:**
    - Common Ground
    - Hegemon
    - Tree of Life
- **Civics**
  - **All of the following must be true:**
    - **None of the following may be true:**
      - [[Civics/civic_guided_sapience|Genesis Guides]]
      - [[Civics/civic_corporate_guided_sapience|Astrogenesis Technologies]]
      - [[Civics/civic_hive_guided_sapience|Genesis Symbiotes]]
      - [[Civics/civic_machine_guided_sapience|Genesis Architects]]
    - not [[Civics/civic_hive_bodysnatcher|Bodysnatcher]]

> [!info]- Technical details and source
> **Game ID:** `civic_hive_devouring_swarm`
>
> **Classification:** Vanilla Override
>
> **Effective source:** `Ethics and Civics Classic:common/governments/civics/EaC_gestalt_civics.txt:250-327`
>
> **Definitions in the playset:** 2 (the file that loads last wins)

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
