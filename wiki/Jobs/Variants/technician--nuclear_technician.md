---
entity_type: "job-variant"
game_id: "nuclear_technician"
variant_id: "technician--nuclear_technician"
name: "Nuclear Technician"
aliases:
  - "Nuclear Technician"
base_job: "[[Jobs/technician|Technician]]"
related_civic_count: 0
cover: "[[Assets/Icons/Job Variants/technician--nuclear_technician.png]]"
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

# Nuclear Technician

![[Assets/Icons/Job Variants/technician--nuclear_technician.png|112]]

> [!summary] At a glance
> [[Jobs/Variants/technician--nuclear_technician|Nuclear Technician]]

## Base job

[[Jobs/technician|Technician]]

## Activation condition

- (Country Flag: Atomic Ascension **or** not Fusion Power)

## Swap priority

Priority weight: **5**

> [!info]- Technical details and source
> **Variant ID:** `technician--nuclear_technician`
>
> **Base job:** `technician`
>
> **Source:** [`common/pop_jobs/03_worker_jobs_EaC.txt:239-248`](../../../common/pop_jobs/03_worker_jobs_EaC.txt)
>
> **Parsed swap block**
>
> ```stellaris
> trigger = {
> 	technician_is_nuclear_trigger = yes
> }
> icon = nuclear_technician
> name = nuclear_technician
> desc = nuclear_technician
> building_icon = building_primitive_nuclear_plant
> weight = 5
> ```

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
