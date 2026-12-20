---
entity_type: "job"
game_id: "maginot_bunker_officer"
name: "Maginot Defense Commander"
aliases:
  - "Maginot Bunker Officer"
  - "Maginot Defense Commander"
source_type: "mod-new"
category: "specialist"
related_civic_count: 0
variant_count: 0
cover: "[[Assets/Icons/Jobs/maginot_bunker_officer.png]]"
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

# Maginot Defense Commander

![[Assets/Icons/Jobs/maginot_bunker_officer.png|112]]

> [!summary] Specialist job
> Officers charged with organizing the defense of a whole bunker sector.

## Job effects

[[Jobs/maginot_bunker_officer|Maginot Defense Commanders]] turn Energy Credits and Alloys into Unity, increase Naval Capacity and spawn Defense Armies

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

- **Planet** — when Modifier: Martial Law
  - **Stability:** `@maginot_specialist_stability`
- **Empire** — when Technology: Ground Defense Planning
  - **Naval Cap:** `@maginot_specialist_naval_cap_tech_buff`

## Job variants

_No job swap variants._

> [!info]- Technical details and source
> **Game ID:** `maginot_bunker_officer`
>
> **Classification:** Mod New
>
> **Effective source:** `Gigastructural Engineering & More (4.6):common/pop_jobs/giga_maginot_jobs.txt:493-570`

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
