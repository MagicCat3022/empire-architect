---
entity_type: "job-variant"
game_id: "low_tech_lost_colony_miner"
variant_id: "low_tech_miner--low_tech_lost_colony_miner"
name: "Prospector"
aliases:
  - "Low Tech Lost Colony Miner"
  - "Prospector"
base_job: "[[Jobs/low_tech_miner|Prospector]]"
related_civic_count: 0
cover: "[[Assets/Icons/Job Variants/low_tech_miner--low_tech_lost_colony_miner.png]]"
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

# Prospector

![[Assets/Icons/Job Variants/low_tech_miner--low_tech_lost_colony_miner.png|112]]

> [!summary] At a glance
> These prospectors mine the ruins of the Crashed Colony Ship for any metal of value.

## Base job

[[Jobs/low_tech_miner|Prospector]]

## Activation condition

- Deposit: Crashed Colony Ship

## Swap priority

Priority weight: **5**

> [!info]- Technical details and source
> **Variant ID:** `low_tech_miner--low_tech_lost_colony_miner`
>
> **Base job:** `low_tech_miner`
>
> **Source:** [`common/pop_jobs/PrimPlayer_primitive_jobs.txt:4217-4224`](../../../common/pop_jobs/PrimPlayer_primitive_jobs.txt)
>
> **Parsed swap block**
>
> ```stellaris
> trigger = {
> 	has_deposit = d_crashed_colony_ship
> }
> name = low_tech_lost_colony_miner
> desc = low_tech_lost_colony_miner
> weight = 5
> ```

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
