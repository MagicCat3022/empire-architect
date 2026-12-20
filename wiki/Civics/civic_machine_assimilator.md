---
entity_type: "civic"
game_id: "civic_machine_assimilator"
name: "Driven Assimilator"
aliases:
  - "Driven Assimilator"
  - "Machine Assimilator"
source_type: "vanilla-override"
job_count: 1
job_variant_count: 0
council_position_count: 0
cover: "[[Assets/Icons/Civics/civic_machine_assimilator.png]]"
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

# Driven Assimilator

![[Assets/Icons/Civics/civic_machine_assimilator.png|112]]

> [!summary] At a glance
> Obsessed with survival through diversification, the Machine Intelligence seeks to erase the line between itself and everything - and everyone - else.

## Civic effects

- Start the game with 1K Cyborg Pops and the ability to Assimilate organics as cyborgs
- Assimilating Organic Pops generates a small amount of Unity and Society Research
- Non-assimilating Organic Pops are automatically Purged over time
- Has the 'Assimilation' casus belli on all other empires
- Decreased Opinion for most other empires
- Allows access to the Cybernetic Ascension Path.

### Scripted modifiers

- **Councilor Gestalt Growth Exp Gain:** `@gestalt_civic_node_xp_rate`
- **Attunement The Eater Of Worlds:** `@civic_attunement1`

## Job interactions

### [[Jobs/giga_supertensiles_extractor_drone|Supertensiles Extractor Drone]]

- Multiplies Pop priority by 0.9 — when Cybernetic

## Requirements

### Empire availability

- **Authority:** Machine Intelligence

### Selection requirements

- **Ethics**
  - **None of the following may be true:**
    - Libertarian
    - Fanatic Libertarian
- **Civics**
  - **None of the following may be true:**
    - [[Civics/civic_machine_servitor|Rogue Servitor]]
    - [[Civics/civic_machine_terminator|Determined Exterminator]]
    - [[Civics/civic_machine_cult_machine|Machine Spirit]]
    - [[Civics/civic_machine_memorialist|Memorialist]]
    - [[Civics/civic_machine_exploration_protocol|Exploration Protocols]]
- **Origin:** not Shroud-Forged

> [!info]- Technical details and source
> **Game ID:** `civic_machine_assimilator`
>
> **Classification:** Vanilla Override
>
> **Effective source:** `Ethics and Civics Classic:common/governments/civics/EaC_gestalt_civics.txt:1316-1365`
>
> **Definitions in the playset:** 2 (the file that loads last wins)
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_machine_assimilator|Driven Assimilator]] → [[Jobs/giga_supertensiles_extractor_drone|Supertensiles Extractor Drone]] · changes Pop priority** (`exact`) — conditional job block `weight.modifier` — `Gigastructural Engineering & More (4.6):common/pop_jobs/giga_amb_jobs.txt:519-525`
> >   - Interaction: Multiplies Pop priority by 0.9 — when Cybernetic
> >   - Condition: ([[Civics/civic_machine_assimilator|Driven Assimilator]] **and** Cybernetic)

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
