---
entity_type: "civic"
game_id: "civic_twisted_experimenters_hive_mind"
name: "Corrective Consciousness"
aliases:
  - "Corrective Consciousness"
  - "Twisted Experimenters Hive Mind"
source_type: "vanilla-reference"
job_count: 1
job_variant_count: 0
council_position_count: 0
cover: "[[Assets/Icons/Civics/civic_twisted_experimenters_hive_mind.png]]"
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

# Corrective Consciousness

![[Assets/Icons/Civics/civic_twisted_experimenters_hive_mind.png|112]]

> [!summary] At a glance
> Deviants from this collective are used as test subjects in pioneering scientific research with no restrictions on methods used. This allows problematic drones to retain some value as expendable assets.

## Civic effects

Starts with Experimental Testing situation, which grants technology insight upon completion.
Can construct and starts with: building:building_experimentation_chambers_1.

### Scripted modifiers

- **Crime Experiment Engineer Bonus Workforce:** +10%
- **Councilor Gestalt Cognitive Exp Gain:** `@gestalt_civic_node_xp_rate`

## Job interactions

### [[Jobs/giga_virtual_hell_inmate|Virtual Damned]]

- Costs 3 Energy; Planet effects — Experiment Engineer Production: +5%; Test Subjects Production: +5% — when Twisted Experimenters Empire condition

## Requirements

### Empire availability

- **Authority:** Hive Mind
- **Species Archetype:** not Machine

### Selection requirements

- **Origin:** not Wilderness

> [!info]- Technical details and source
> **Game ID:** `civic_twisted_experimenters_hive_mind`
>
> **Classification:** Vanilla Reference
>
> **Effective source:** `vanilla:common/governments/civics/02_gestalt_civics.txt:1235-1271`
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_twisted_experimenters_hive_mind|Corrective Consciousness]] → [[Jobs/giga_virtual_hell_inmate|Virtual Damned]] · changes output or upkeep** (`exact`) — conditional job block `resources.upkeep` via `is_twisted_experimenters_empire` — `Gigastructural Engineering & More (4.6):common/pop_jobs/giga_virtual_jobs.txt:307-315`; conditional job block `triggered_planet_modifier` via `is_twisted_experimenters_empire` — `Gigastructural Engineering & More (4.6):common/pop_jobs/giga_virtual_jobs.txt:334-343`
> >   - Interaction: Costs 3 Energy; Planet effects — Experiment Engineer Production: +5%; Test Subjects Production: +5% — when Twisted Experimenters Empire condition
> >   - Condition: Twisted Experimenters Empire condition

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
