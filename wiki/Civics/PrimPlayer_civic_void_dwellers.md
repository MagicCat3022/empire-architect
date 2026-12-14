---
entity_type: "civic"
game_id: "PrimPlayer_civic_void_dwellers"
name: "Ancient Void Dwellers"
aliases:
  - "Ancient Void Dwellers"
  - "Primplayer Civic Void Dwellers"
source_type: "mod-new"
job_count: 1
job_variant_count: 0
council_position_count: 0
cover: "[[Assets/Icons/Civics/PrimPlayer_civic_void_dwellers.png]]"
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

# Ancient Void Dwellers

![[Assets/Icons/Civics/PrimPlayer_civic_void_dwellers.png|112]]

> [!summary] At a glance
> This civilization was forced to abandon its original homeowrld eons ago due to a runaway greenhouse effect. Countless generations have passed down maybe a fraction of the orbital habitat's ancient technology, making it a relic of a bygone era.
>
> The archaeologists of today have much to learn from the scattered LosTech schematics that reside within this Relic, leading to new digsites popping up frequently.

## Civic effects

Homeworld:
- Becomes a modifier:primitive_habitat_planet_modifier with [[Jobs/archaeoengineers|Archaeo-Engineer]] jobs

Guarantees Research:
- Archaeostudies
- Ancient Driller Drones

- Species Traits:
  - Void Dweller
  - Habitat Preference
  - Can construct advanced housing buildings on Habitats
  - Waives Technology requirements for Basic District Specialization on Habitats

### Scripted modifiers

- **Habitat Max Districts:** +2
- **Megastructures Habitat Cost:** -25%
- **Districts Hab Cost:** -25%
- **Habitat Districts Minor:** +0.25
- **Habitat District Jobs:** +50%

## Job interactions

> [!info]- Description-only job references (1)
> - [[Jobs/archaeoengineers|Archaeo-Engineer]]

## Requirements

### Empire availability

- **Origin**
  - **One of the following must be true:**
    - Pre-Industrial Age
    - Industrial Age
    - Machine Age
    - Atomic Age
    - Early Space Age
- **Species Archetype:** not Machine

### Selection requirements

- **Species Archetype:** not Machine
- **Civics**
  - **All of the following must be true:**
    - **None of the following may be true:**
      - [[Civics/civic_idyllic_bloom|Idyllic Bloom]]
      - [[Civics/civic_hive_idyllic_bloom|Mycorrhizal Ideal]]
      - [[Civics/civic_agrarian_idyll|Agrarian Idyll]]
      - [[Civics/PrimPlayer_civic_lost_colony|Lost Colony]]
      - [[Civics/PrimPlayer_civic_shattered_ring|Ancient Shattered Ring]]
      - [[Civics/civic_anglers|Anglers]]
      - [[Civics/civic_corporate_anglers|Trawling Operations]]
      - [[Civics/civic_machine_anglers|Marine Machines]]
      - [[Civics/civic_corporate_machine_anglers|Maritime Robotics]]
    - not [[Civics/PrimPlayer_civic_here_be_dragons|Here Be Dragons]]
- not Nomadic

> [!info]- Technical details and source
> **Game ID:** `PrimPlayer_civic_void_dwellers`
>
> **Classification:** Mod New
>
> **Effective source:** [`common/governments/civics/EaC_PrimPlayer_civics.txt:1062-1139`](../../common/governments/civics/EaC_PrimPlayer_civics.txt)
>
> > [!info]- Relationship evidence
> > - **[[Civics/PrimPlayer_civic_void_dwellers|Ancient Void Dwellers]] → [[Jobs/archaeoengineers|Archaeo-Engineer]] · mentions the job** (`textual`) — localization `PrimPlayer_civic_tooltip_void_dwellers_effects` — [`localisation/english/replace/primitive_players_l_english.yml:1092`](../../localisation/english/replace/primitive_players_l_english.yml)
> >   - Interaction: Mentions the job

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
