---
entity_type: "job-variant"
game_id: "archaeo_strike_crafts_miner"
variant_id: "miner--archaeo_strike_crafts_miner"
name: "Ancient Driller Drone"
aliases:
  - "Ancient Driller Drone"
  - "Archaeo Strike Crafts Miner"
base_job: "[[Jobs/miner|Miner]]"
related_civic_count: 0
cover: "[[Assets/Icons/Job Variants/miner--archaeo_strike_crafts_miner.png]]"
cssclasses:
  - "eac-entry"
  - "eac-job-variant"
tags:
  - "stellaris"
  - "eac-wiki"
  - "job-variant"
---

<!-- BEGIN GENERATED: eac-wiki -->

[[Home|Home]] › [[Jobs/Index|Jobs]] › [[Jobs/Variants/Index|Variants]]

# Ancient Driller Drone

![[Assets/Icons/Job Variants/miner--archaeo_strike_crafts_miner.png|112]]

> [!summary] At a glance
> These remote controlled drones come equipt with antique mining lasers capable of melting any armor, making astro-mining a breeze!

## Base job

[[Jobs/miner|Miner]]

## Activation condition

- (Modifier: Relic Arkship **or** Modifier: Relic Ring World **or** Modifier: Relic Orbital Habitat **or** Modifier: Relic Artifical World)

## Swap priority

Priority weight: **40**

> [!info]- Technical details and source
> **Variant ID:** `miner--archaeo_strike_crafts_miner`
>
> **Base job:** `miner`
>
> **Source:** [`common/pop_jobs/03_worker_jobs_EaC.txt:56-63`](../../../common/pop_jobs/03_worker_jobs_EaC.txt)
>
> **Parsed swap block**
>
> ```stellaris
> trigger = {
> 	has_primitive_artificial_planet_modifier = yes
> }
> name = archaeo_strike_crafts_miner
> desc = archaeo_strike_crafts_miner
> weight = 40
> ```

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
