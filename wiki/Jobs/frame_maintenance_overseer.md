---
entity_type: "job"
game_id: "frame_maintenance_overseer"
name: "Maintenance Overseer"
aliases:
  - "Frame Maintenance Overseer"
  - "Maintenance Overseer"
source_type: "mod-new"
category: "complex_drone"
related_civic_count: 1
variant_count: 0
cover: "[[Assets/Icons/Jobs/frame_maintenance_overseer.png]]"
cssclasses:
  - "eac-entry"
  - "eac-job"
tags:
  - "stellaris"
  - "eac-wiki"
  - "job"
---

<!-- BEGIN GENERATED: eac-wiki -->

[[Home|Home]] › [[Jobs/Index|Jobs]]

# Maintenance Overseer

![[Assets/Icons/Jobs/frame_maintenance_overseer.png|112]]

> [!summary] Complex Drone job
> These specialized drones direct and coordinate their subordinates to ensure peak operational efficiency.

## Job effects

[[Jobs/frame_maintenance_overseer|Maintenance Overseers]] increase Amenities and Menial Drone Output

### Resources

| | Resource | Amount |
|---|---|---:|
| Upkeep | Energy | 4 |

> [!example]- Conditional production and upkeep (1)
> - **Produces +3 Unity** — when [[Civics/civic_machine_maintenance_protocols|Maintenance Protocols]]

### Planet and empire effects

- **Planet** — always
  - **Simple Drone Production:** +1%
  - **Amenities No Happiness:** +1200 _(scales with Job Amenities modifiers)_

## Related civics

### Conditional civic interactions

- [[Civics/civic_machine_maintenance_protocols|Maintenance Protocols]] — Produces +3 Unity

## Job variants

_No job swap variants._

## Eligibility

- not Trait: Nerve Stapled

> [!info]- Technical details and source
> **Game ID:** `frame_maintenance_overseer`
>
> **Classification:** Mod New
>
> **Effective source:** `Gigastructural Engineering & More (4.6):common/pop_jobs/giga_frameworld_jobs.txt:4-63`
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_machine_maintenance_protocols|Maintenance Protocols]] → [[Jobs/frame_maintenance_overseer|Maintenance Overseer]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` — `Gigastructural Engineering & More (4.6):common/pop_jobs/giga_frameworld_jobs.txt:26-34`
> >   - Interaction: Produces +3 Unity
> >   - Condition: [[Civics/civic_machine_maintenance_protocols|Maintenance Protocols]]

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
