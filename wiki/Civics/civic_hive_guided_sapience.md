---
entity_type: "civic"
game_id: "civic_hive_guided_sapience"
name: "Genesis Symbiotes"
aliases:
  - "Genesis Symbiotes"
  - "Hive Guided Sapience"
source_type: "vanilla-override"
job_count: 0
job_variant_count: 0
council_position_count: 0
cover: "[[Assets/Icons/Civics/civic_hive_guided_sapience.png]]"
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

# Genesis Symbiotes

![[Assets/Icons/Civics/civic_hive_guided_sapience.png|112]]

> [!summary] At a glance
> This collective focuses on engineering the emergence of new species. As the overseers of evolution's power, they designate portions of their worlds to ensure the progression of pre-sapient life forms.

## Civic effects

- Epigenetic Triggers research option
- Available Colony Ships: Genesis Ark
- Planets Colonized with Genesis Arks:
  - Pre-Sapient Pops: +300
  - Planetary Features: Genesis Preserve
  - Epigenetic Triggers can uplift Pre-Sapients into the Stone Age
  - Gains Unity from uplifting Pre-Sapient Species

### Scripted modifiers

- **Councilor Gestalt Cognitive Exp Gain:** `@gestalt_civic_node_xp_rate`
- **Terraforming Cost:** -25%
- **Terraform Speed:** +25%
- **Attunement The Composer Of Strands:** `@civic_attunement1`

## Job interactions

_No job interaction was inferred._

## Requirements

### Empire availability

- **Species Archetype:** not Machine
- **Authority**
  - **All of the following must be true:**
    - Hive Mind
    - **None of the following may be true:**
      - Corporate
      - Machine Intelligence

### Selection requirements

- **Ethics**
  - **None of the following may be true:**
    - Xenophobe
    - Fanatic Xenophobe
- **Origin**
  - **None of the following may be true:**
    - [[Civics/civic_life_seeded|Life-Seeded]]
    - Wilderness
- **Civics**
  - **All of the following must be true:**
    - not [[Civics/civic_life_seeded|Life-Seeded]]
    - **None of the following may be true:**
      - [[Civics/civic_hive_stargazers|Stargazers]]
      - [[Civics/civic_hive_natural_design|Innate Design]]
      - [[Civics/civic_hive_bodysnatcher|Bodysnatcher]]

> [!info]- Technical details and source
> **Game ID:** `civic_hive_guided_sapience`
>
> **Classification:** Vanilla Override
>
> **Effective source:** `Ethics and Civics Classic:common/governments/civics/EaC_gestalt_civics.txt:738-791`
>
> **Definitions in the playset:** 2 (the file that loads last wins)

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
