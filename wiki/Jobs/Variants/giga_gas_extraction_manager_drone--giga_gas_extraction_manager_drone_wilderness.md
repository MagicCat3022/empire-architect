---
entity_type: "job-variant"
game_id: "giga_gas_extraction_manager_drone_wilderness"
variant_id: "giga_gas_extraction_manager_drone--giga_gas_extraction_manager_drone_wilderness"
name: "Aerosymbiont"
aliases:
  - "Aerosymbiont"
  - "Giga Gas Extraction Manager Drone Wilderness"
base_job: "[[Jobs/giga_gas_extraction_manager_drone|Exotic Gas Extraction Management Cluster]]"
related_civic_count: 0
cover: "[[Assets/Icons/Job Variants/giga_gas_extraction_manager_drone--giga_gas_extraction_manager_drone_wilderness.png]]"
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

# Aerosymbiont

![[Assets/Icons/Job Variants/giga_gas_extraction_manager_drone--giga_gas_extraction_manager_drone_wilderness.png|112]]

> [!summary] At a glance
> These soaring creatures release airborne hormones in response to atmospheric changes, signalling environmental conditions to nearby Photosymbionts.

## Base job

[[Jobs/giga_gas_extraction_manager_drone|Exotic Gas Extraction Management Cluster]]

## Activation condition

- Wilderness

## Swap priority

Priority weight: **100**

> [!info]- Technical details and source
> **Variant ID:** `giga_gas_extraction_manager_drone--giga_gas_extraction_manager_drone_wilderness`
>
> **Base job:** `giga_gas_extraction_manager_drone`
>
> **Source:** `Gigastructural Engineering & More (4.6):common/pop_jobs/giga_jobs.txt:866-876`
>
> **Parsed swap block**
>
> ```stellaris
> trigger = {
> 	owner? = {
> 		is_wilderness_empire = yes
> 	}
> }
> name = giga_gas_extraction_manager_drone_wilderness
> desc = giga_gas_extraction_manager_drone_wilderness_desc
> building_icon = building_gas_extractors
> icon = giga_gas_extraction_manager
> condition_string = DRONE_JOB_TRIGGER
> weight = 100
> ```

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
