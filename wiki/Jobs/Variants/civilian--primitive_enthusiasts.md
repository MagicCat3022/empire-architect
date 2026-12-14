---
entity_type: "job-variant"
game_id: "primitive_enthusiasts"
variant_id: "civilian--primitive_enthusiasts"
name: "Homesteader"
aliases:
  - "Homesteader"
  - "Primitive Enthusiasts"
base_job: "[[Jobs/civilian|Civilian]]"
related_civic_count: 1
cover: "[[Assets/Icons/Job Variants/civilian--primitive_enthusiasts.png]]"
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

# Homesteader

![[Assets/Icons/Job Variants/civilian--primitive_enthusiasts.png|112]]

> [!summary] At a glance
> [[Jobs/Variants/civilian--primitive_enthusiasts|Homesteader]]

## Base job

[[Jobs/civilian|Civilian]]

## Activation condition

- [[Civics/civic_primitive_enthusiasts|Primitive Enthusiasts]]

## Swap priority

Priority weight: **50**

> [!info]- Technical details and source
> **Variant ID:** `civilian--primitive_enthusiasts`
>
> **Base job:** `civilian`
>
> **Source:** [`common/pop_jobs/ethic_rebuild_jobs.txt:510-520`](../../../common/pop_jobs/ethic_rebuild_jobs.txt)
>
> **Parsed swap block**
>
> ```stellaris
> trigger = {
> 	exists = owner
> 	owner = {
> 		has_valid_civic = civic_primitive_enthusiasts
> 	}
> }
> name = primitive_enthusiasts
> desc = primitive_enthusiasts
> icon = primitive_enthusiasts
> building_icon = building_primitive_farm
> weight = 50
> ```
>
> **Civics referenced anywhere in the resolved condition**
>
> - [[Civics/civic_primitive_enthusiasts|Primitive Enthusiasts]]

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
