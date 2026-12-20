---
entity_type: "civic"
game_id: "civic_machine_guided_sapience"
name: "Genesis Architects"
aliases:
  - "Genesis Architects"
  - "Machine Guided Sapience"
source_type: "vanilla-override"
job_count: 0
job_variant_count: 0
council_position_count: 0
cover: "[[Assets/Icons/Civics/civic_machine_guided_sapience.png]]"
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

# Genesis Architects

![[Assets/Icons/Civics/civic_machine_guided_sapience.png|112]]

> [!summary] At a glance
> This machine intelligence employs precision-crafted algorithms for the generation of novel species. As overseers of the untapped potential within the process of evolution, they allocate planetary sectors to guarantee the advancement of pre-sapient life forms.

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

- **Authority**
  - **All of the following must be true:**
    - Machine Intelligence
    - **None of the following may be true:**
      - Corporate
      - Hive Mind
- **Ethics**
  - **All of the following must be true:**
    - Gestalt Consciousness
    - **None of the following may be true:**
      - Xenophobe
      - Fanatic Xenophobe

### Selection requirements

- **Origin**
  - **All of the following must be true:**
    - not Resource Consolidation
    - not [[Civics/civic_life_seeded|Life-Seeded]]
- **Civics**
  - **All of the following must be true:**
    - not [[Civics/civic_life_seeded|Life-Seeded]]
    - **None of the following may be true:**
      - [[Civics/civic_machine_exploration_protocol|Exploration Protocols]]
      - [[Civics/civic_machine_terminator|Determined Exterminator]]

> [!info]- Technical details and source
> **Game ID:** `civic_machine_guided_sapience`
>
> **Classification:** Vanilla Override
>
> **Effective source:** `Ethics and Civics Classic:common/governments/civics/EaC_gestalt_civics.txt:2006-2060`
>
> **Definitions in the playset:** 2 (the file that loads last wins)

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
