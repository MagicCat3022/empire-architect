---
entity_type: "job-variant"
game_id: "sacred_path_civilian"
variant_id: "civilian--sacred_path_civilian"
name: "Faithful Acolyte"
aliases:
  - "Faithful Acolyte"
  - "Sacred Path Civilian"
base_job: "[[Jobs/civilian|Civilian]]"
related_civic_count: 0
cover: "[[Assets/Icons/Job Variants/civilian--sacred_path_civilian.png]]"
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

# Faithful Acolyte

![[Assets/Icons/Job Variants/civilian--sacred_path_civilian.png|112]]

> [!summary] At a glance
> The masses yearn for sacred knowledge. In time they will establish themselves in the faith. And it will nourish them.

## Base job

[[Jobs/civilian|Civilian]]

## Activation condition

- Zone: Consecrated Community

## Swap priority

Priority weight: **10**

> [!info]- Technical details and source
> **Variant ID:** `civilian--sacred_path_civilian`
>
> **Base job:** `civilian`
>
> **Source:** [`common/pop_jobs/ethic_rebuild_jobs.txt:480-489`](../../../common/pop_jobs/ethic_rebuild_jobs.txt)
>
> **Parsed swap block**
>
> ```stellaris
> trigger = {
> 	civilian_is_sacred_path_civilian = yes
> }
> name = sacred_path_civilian
> desc = job_sacred_path_civilian_desc
> icon = sacred_path_civilian
> building_icon = building_temple
> weight = 10
> ```

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
