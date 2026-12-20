---
entity_type: "job"
game_id: "giga_virtual_training_coordination_drone"
name: "Simulation Operator Drone"
aliases:
  - "Giga Virtual Training Coordination Drone"
  - "Simulation Operator Drone"
source_type: "mod-new"
category: "complex_drone"
related_civic_count: 0
variant_count: 0
cover: "[[Assets/Icons/Jobs/giga_virtual_training_coordination_drone.png]]"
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

# Simulation Operator Drone

![[Assets/Icons/Jobs/giga_virtual_training_coordination_drone.png|112]]

> [!summary] Complex Drone job
> These specialized drone clusters sculpt the simulations used for our experiential evaluations.

## Job effects

[[Jobs/giga_virtual_training_coordination_drone|Simulation Operator Drones]] turn Energy Credits and Food (or Minerals) into Leader Experience Gain and empire-wide bonuses to Ship and Army Experience.

### Resources

> [!example]- Conditional production and upkeep (5)
> - **Costs 2 Food** — when (Organic Species **and** not Lithoid)
> - **Costs 2 Energy** — when (Organic Species **and** not Lithoid)
> - **Costs 2 Minerals** — when Lithoid
> - **Costs 2 Energy** — when Lithoid
> - **Costs 4 Energy** — when Robotic Species

### Planet and empire effects

- **Empire** — always
  - **Species Leader Exp Gain:** `@training_default_exp`
  - **Army Starting Experience:** `@training_military_army_exp`
  - **Army Experience Gain:** `@training_military_army_exp_gain`
  - **Ship Starting Experience:** `@training_military_ship_exp`
  - **Ship Experience Gain:** `@training_military_ship_exp_gain`

## Job variants

_No job swap variants._

## Eligibility

- not Trait: Nerve Stapled

> [!info]- Technical details and source
> **Game ID:** `giga_virtual_training_coordination_drone`
>
> **Classification:** Mod New
>
> **Effective source:** `Gigastructural Engineering & More (4.6):common/pop_jobs/giga_virtual_jobs.txt:530-592`

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
