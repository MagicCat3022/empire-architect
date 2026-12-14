---
entity_type: "job-variant"
game_id: "scrap_miner"
variant_id: "miner--scrap_miner"
name: "Scrap Miner"
aliases:
  - "Scrap Miner"
base_job: "[[Jobs/miner|Miner]]"
related_civic_count: 0
cover: "[[Assets/Icons/Job Variants/miner--scrap_miner.png]]"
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

# Scrap Miner

![[Assets/Icons/Job Variants/miner--scrap_miner.png|112]]

> [!summary] At a glance
> [[Jobs/Variants/miner--scrap_miner|Scrap Miner]]

## Base job

[[Jobs/miner|Miner]]

## Activation condition

- (Deposit: Crashed Ships **or** Deposit: Fallen Shipyard **or** Planet Class: Shattered Ring Segment)

## Swap priority

Priority weight: **5**

> [!info]- Technical details and source
> **Variant ID:** `miner--scrap_miner`
>
> **Base job:** `miner`
>
> **Source:** [`common/pop_jobs/03_worker_jobs_EaC.txt:13-20`](../../../common/pop_jobs/03_worker_jobs_EaC.txt)
>
> **Parsed swap block**
>
> ```stellaris
> trigger = {
> 	miner_is_scrap_miner_trigger = yes
> }
> name = scrap_miner
> desc = scrap_miner
> weight = 5
> ```

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
