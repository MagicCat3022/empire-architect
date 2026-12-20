---
entity_type: "civic"
game_id: "civic_environmental_architects_machine"
name: "Gardening Protocols"
aliases:
  - "Environmental Architects Machine"
  - "Gardening Protocols"
source_type: "vanilla-override"
job_count: 0
job_variant_count: 0
council_position_count: 0
cover: "[[Assets/Icons/Civics/civic_environmental_architects_machine.png]]"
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

# Gardening Protocols

![[Assets/Icons/Civics/civic_environmental_architects_machine.png|112]]

> [!summary] At a glance
> While the organic precursors are gone, their machine creations still maintain a preference for the old aesthetics. The natural world is fertile ground for programmed perfectionism.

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

- **Authority:** Machine Intelligence

### Selection requirements

- **Civics**
  - **All of the following must be true:**
    - not [[Civics/civic_void_machines|Ancient Voidforged]]
    - not [[Civics/civic_void_dwellers|Ancient Void Dwellers]]
    - not [[Civics/civic_shattered_ring|Ancient Shattered Ring]]
    - not [[Civics/civic_machine_toxic_baths|Hyper Lubrication Basin]]
- **Origin**
  - **None of the following may be true:**
    - Remnants
    - Radioactive Rovers
    - Calamitous Birth
    - Resource Consolidation
    - Voidforged
    - Void Dwellers
    - Shattered Ring

> [!info]- Technical details and source
> **Game ID:** `civic_environmental_architects_machine`
>
> **Classification:** Vanilla Override
>
> **Effective source:** `Ethics and Civics Classic:common/governments/civics/EaC_gestalt_civics.txt:2193-2252`
>
> **Definitions in the playset:** 2 (the file that loads last wins)

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
