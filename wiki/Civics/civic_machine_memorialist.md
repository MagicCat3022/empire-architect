---
entity_type: "civic"
game_id: "civic_machine_memorialist"
name: "Memorialist"
aliases:
  - "Machine Memorialist"
  - "Memorialist"
source_type: "vanilla-override"
job_count: 1
job_variant_count: 1
council_position_count: 0
cover: "[[Assets/Icons/Civics/civic_machine_memorialist.png]]"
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

# Memorialist

![[Assets/Icons/Civics/civic_machine_memorialist.png|112]]

> [!summary] At a glance
> The Machine Intelligence fine-tunes its understanding of core protocols through careful analysis of entropy in the wider universe. Redundancy is data, on the path to greater resilience.

## Civic effects

- Can build Sanctuary of Repose
- Sanctuaries of Repose decrease Deviancy on Tomb Worlds, Relic Worlds, and Relic Arkships
- [[Jobs/chronicle_drone|Chronicle Drones turn Energy Credits (or Food) into Unity and Stability]]

### Scripted modifiers

- **Councilor Gestalt Cognitive Exp Gain:** `@gestalt_civic_node_xp_rate`
- **Attunement The Composer Of Strands:** `@civic_attunement1`

## Job interactions

### [[Jobs/bureaucrat|Bureaucrat]]

**Job variants**

- [[Jobs/Variants/bureaucrat--memorialist|Death Chronicler]] — replaces [[Jobs/bureaucrat|Bureaucrat]] when Memorialist Empire condition

> [!info]- Description-only job references (1)
> - [[Jobs/chronicle_drone|Chronicle Drone]]

## Requirements

### Empire availability

- **Authority:** Machine Intelligence

### Selection requirements

- **Civics**
  - **None of the following may be true:**
    - [[Civics/civic_machine_terminator|Determined Exterminator]]
    - [[Civics/civic_machine_assimilator|Driven Assimilator]]
    - Energy Extractors

> [!info]- Technical details and source
> **Game ID:** `civic_machine_memorialist`
>
> **Classification:** Vanilla Override
>
> **Effective source:** `Ethics and Civics Classic:common/governments/civics/EaC_gestalt_civics.txt:1666-1687`
>
> **Definitions in the playset:** 2 (the file that loads last wins)
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_machine_memorialist|Memorialist]] → [[Jobs/chronicle_drone|Chronicle Drone]] · mentions the job** (`textual`) — localization `civic_tooltip_memorialist_gestalt_effects` — `vanilla:localisation/english/main_2_l_english.yml:5621`
> >   - Interaction: Mentions the job
> > - **[[Civics/civic_machine_memorialist|Memorialist]] → [[Jobs/Variants/bureaucrat--memorialist|Death Chronicler]] · is part of the variant condition** (`exact`) — swap trigger via `bureaucrat_is_memorialist`, `is_memorialist_empire` — `Ethics and Civics Classic:common/pop_jobs/02_specialist_jobs_EaC.txt:1621-1631`
> >   - Interaction: Part of the activation condition: Memorialist Empire condition
> >   - Condition: Memorialist Empire condition

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
