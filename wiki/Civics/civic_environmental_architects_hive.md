---
entity_type: "civic"
game_id: "civic_environmental_architects_hive"
name: "Cultivation Drones"
aliases:
  - "Cultivation Drones"
  - "Environmental Architects Hive"
source_type: "vanilla-override"
job_count: 0
job_variant_count: 0
council_position_count: 0
cover: "[[Assets/Icons/Civics/civic_environmental_architects_hive.png]]"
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

# Cultivation Drones

![[Assets/Icons/Civics/civic_environmental_architects_hive.png|112]]

> [!summary] At a glance
> Being a part of a great organism allows these drones to recognize opportunities inside the greatest organism of all: nature. They seek to control and shape natural systems to the collective's desires.

## Civic effects

- Additional Starting Technologies: Technologies to remove Natural Blockers on the Homeworld
- Technologies to remove Natural Blockers are granted as Permanent Research Options upon Colonization
- Mastery of Nature Ascension Perk replaced with Cultivated Worldscaping Planetary Decision
- For each Natural Blocker on Colonized Planets:
  - Resources from Jobs: -10%
  - Pop Assembly: -10%
  - Pop Upkeep: +15%

### Scripted modifiers

- **Councilor Gestalt Growth Exp Gain:** `@gestalt_civic_node_xp_rate`
- **Production:** +10%
- **Growth:** +10%
- **Upkeep:** -15%
- **Clear Blocker Speed:** +25%
- **Attunement The Instrument Of Desire:** `@civic_attunement1`

## Job interactions

_No job interaction was inferred._

## Requirements

### Empire availability

- **Authority:** Hive Mind

### Selection requirements

- **Civics**
  - **All of the following must be true:**
    - not [[Civics/civic_void_machines|Ancient Voidforged]]
    - not [[Civics/civic_void_dwellers|Ancient Void Dwellers]]
    - not [[Civics/civic_shattered_ring|Ancient Shattered Ring]]
    - not [[Civics/civic_hive_toxic_baths|Permutation Pools]]
- **Origin**
  - **None of the following may be true:**
    - Remnants
    - Post-Apocalyptic
    - Calamitous Birth
    - Resource Consolidation
    - Wilderness
    - Voidforged
    - Void Dwellers
    - Shattered Ring

> [!info]- Technical details and source
> **Game ID:** `civic_environmental_architects_hive`
>
> **Classification:** Vanilla Override
>
> **Effective source:** `Ethics and Civics Classic:common/governments/civics/EaC_gestalt_civics.txt:888-948`
>
> **Definitions in the playset:** 2 (the file that loads last wins)

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
