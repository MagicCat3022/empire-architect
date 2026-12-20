---
entity_type: "job"
game_id: "maginot_central_command_gestalt"
name: "Maginot Central Command Drones"
aliases:
  - "Maginot Central Command Drones"
  - "Maginot Central Command Gestalt"
source_type: "mod-new"
category: "complex_drone"
related_civic_count: 0
variant_count: 1
cover: "[[Assets/Icons/Jobs/maginot_central_command_gestalt.png]]"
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

# Maginot Central Command Drones

![[Assets/Icons/Jobs/maginot_central_command_gestalt.png|112]]

> [!summary] Complex Drone job
> Specially selected drones especially fit for command duty, set to overseeing the Maginot World. They command the vast array of planetary defenses from the deepest command complexes.

## Job effects

[[Jobs/maginot_central_command_gestalt|Maginot Central Command Drones]] decrease Crime, increase Stability, spawn Defense Armies, increase Naval Capacity, and produce Unity and Influence

### Resources

| | Resource | Amount |
|---|---|---:|
| Produces | Unity | @maginot_central_command_unity |
| Produces | Influence | @maginot_central_command_influence |
| Upkeep | Energy | @maginot_ruler_gestalt_upkeep_energy |
| Upkeep | Alloys | @maginot_ruler_gestalt_upkeep_alloys |

### Planet and empire effects

- **Planet** — always
  - **Crime No Happiness:** `@maginot_central_command_crime_reduction`
  - **Stability:** `@maginot_central_command_stability`
  - **Defense Armies:** `@maginot_defence_army_add`
- **Empire** — always
  - **Naval Cap:** `@maginot_central_command_naval_cap`
  - **Power Projection Influence Production:** `@maginot_central_command_power_projection`

- **Planet** — when (Modifier: Compliance Protocols **or** Modifier: Hunter-Killer Drones)
  - **Stability:** `@maginot_central_command_stability_martial_law`

## Job variants

- [[Jobs/Variants/maginot_central_command_gestalt--maginot_central_command_gestalt_wilderness|Stratosymbiont]] — replaces Maginot Central Command Drones when Wilderness

## Eligibility

- Can Think

> [!info]- Technical details and source
> **Game ID:** `maginot_central_command_gestalt`
>
> **Classification:** Mod New
>
> **Effective source:** `Gigastructural Engineering & More (4.6):common/pop_jobs/giga_maginot_jobs.txt:122-215`

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
