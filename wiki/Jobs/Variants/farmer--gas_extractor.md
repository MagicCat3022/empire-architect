---
entity_type: "job-variant"
game_id: "gas_extractor"
variant_id: "farmer--gas_extractor"
name: "Gas Extractor"
aliases:
  - "Gas Extractor"
base_job: "[[Jobs/farmer|Farmer]]"
related_civic_count: 0
cover: "[[Assets/Icons/Job Variants/farmer--gas_extractor.png]]"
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

# Gas Extractor

![[Assets/Icons/Job Variants/farmer--gas_extractor.png|112]]

> [!summary] At a glance
> [[Jobs/Variants/farmer--gas_extractor|Gas Extractor]]

## Base job

[[Jobs/farmer|Farmer]]

## Activation condition

- Has Any Exotic Gases Zone condition

## Swap priority

Priority weight: **20**

> [!info]- Technical details and source
> **Variant ID:** `farmer--gas_extractor`
>
> **Base job:** `farmer`
>
> **Source:** [`common/pop_jobs/03_worker_jobs_EaC.txt:424-433`](../../../common/pop_jobs/03_worker_jobs_EaC.txt)
>
> **Parsed swap block**
>
> ```stellaris
> trigger = {
> 	farmer_is_gas_extractor_trigger = yes
> }
> name = gas_extractor
> desc = gas_extractor
> icon = gas_extractor
> building_icon = building_gas_extractors
> weight = 20
> ```

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
