---
entity_type: "job"
game_id: "maginot_bunker_officer_gestalt"
name: "Maginot Defense Command Drone"
aliases:
  - "Maginot Bunker Officer Gestalt"
  - "Maginot Defense Command Drone"
source_type: "mod-new"
category: "complex_drone"
related_civic_count: 0
variant_count: 1
cover: "[[Assets/Icons/Jobs/maginot_bunker_officer_gestalt.png]]"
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

# Maginot Defense Command Drone

![[Assets/Icons/Jobs/maginot_bunker_officer_gestalt.png|112]]

> [!summary] Complex Drone job
> Drones specially created to organize the defense of a whole bunker sector.

## Job effects

[[Jobs/maginot_bunker_officer_gestalt|Maginot Defense Command Drones]] turn Energy Credits and Alloys into Unity, increase Naval Capacity and spawn Defense Armies

### Resources

| | Resource | Amount |
|---|---|---:|
| Produces | Unity | @maginot_bunker_officer_unity |
| Upkeep | Energy | @maginot_specialist_upkeep_energy |
| Upkeep | Alloys | @maginot_specialist_upkeep_alloys |

### Planet and empire effects

- **Planet** — always
  - **Defense Armies:** `@maginot_defence_army_add`
- **Empire** — always
  - **Naval Cap:** `@maginot_specialist_naval_cap`

- **Planet** — when (Modifier: Compliance Protocols **or** Modifier: Hunter-Killer Drones)
  - **Stability:** `@maginot_specialist_stability`
- **Empire** — when Technology: Ground Defense Planning
  - **Naval Cap:** `@maginot_specialist_naval_cap_tech_buff`

## Job variants

- [[Jobs/Variants/maginot_bunker_officer_gestalt--maginot_bunker_officer_gestalt_wilderness|Warrensymbiont]] — replaces Maginot Defense Command Drone when Wilderness

> [!info]- Technical details and source
> **Game ID:** `maginot_bunker_officer_gestalt`
>
> **Classification:** Mod New
>
> **Effective source:** `Gigastructural Engineering & More (4.6):common/pop_jobs/giga_maginot_jobs.txt:572-656`

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
