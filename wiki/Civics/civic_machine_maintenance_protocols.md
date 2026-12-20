---
entity_type: "civic"
game_id: "civic_machine_maintenance_protocols"
name: "Maintenance Protocols"
aliases:
  - "Machine Maintenance Protocols"
  - "Maintenance Protocols"
source_type: "vanilla-override"
job_count: 1
job_variant_count: 0
council_position_count: 0
cover: "[[Assets/Icons/Civics/civic_machine_maintenance_protocols.png]]"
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

# Maintenance Protocols

![[Assets/Icons/Civics/civic_machine_maintenance_protocols.png|112]]

> [!summary] At a glance
> Our machine intelligence prioritizes regular maintenance of our units. Maintenance Drones regularly upgrade and adjust our units for maximum efficiency and compatibility.

## Civic effects

### Scripted modifiers

- **Maintenance Drones Unity Production:** +1
- **Simple Drone Production:** +5%
- **Councilor Gestalt Growth Exp Gain:** `@gestalt_civic_node_xp_rate`

## Job interactions

### [[Jobs/frame_maintenance_overseer|Maintenance Overseer]]

- Produces +3 Unity

## Requirements

### Empire availability

- **Authority:** Machine Intelligence

> [!info]- Technical details and source
> **Game ID:** `civic_machine_maintenance_protocols`
>
> **Classification:** Vanilla Override
>
> **Effective source:** `Ethics and Civics Classic:common/governments/civics/EaC_gestalt_civics.txt:1650-1664`
>
> **Definitions in the playset:** 2 (the file that loads last wins)
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_machine_maintenance_protocols|Maintenance Protocols]] → [[Jobs/frame_maintenance_overseer|Maintenance Overseer]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` — `Gigastructural Engineering & More (4.6):common/pop_jobs/giga_frameworld_jobs.txt:26-34`
> >   - Interaction: Produces +3 Unity
> >   - Condition: [[Civics/civic_machine_maintenance_protocols|Maintenance Protocols]]

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
