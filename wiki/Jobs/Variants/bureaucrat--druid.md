---
entity_type: "job-variant"
game_id: "druid"
variant_id: "bureaucrat--druid"
name: "Druid"
aliases:
  - "Druid"
base_job: "[[Jobs/bureaucrat|Bureaucrat]]"
related_civic_count: 1
cover: "[[Assets/Icons/Job Variants/bureaucrat--druid.png]]"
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

# Druid

![[Assets/Icons/Job Variants/bureaucrat--druid.png|112]]

> [!summary] At a glance
> [[Jobs/Variants/bureaucrat--druid|Druid]]

## Base job

[[Jobs/bureaucrat|Bureaucrat]]

## Activation condition

- [[Civics/civic_keepers_harmony|Keepers of Harmony]]

## Swap priority

Priority weight: **45**

> [!info]- Technical details and source
> **Variant ID:** `bureaucrat--druid`
>
> **Base job:** `bureaucrat`
>
> **Source:** [`common/pop_jobs/02_specialist_jobs_EaC.txt:1533-1543`](../../../common/pop_jobs/02_specialist_jobs_EaC.txt)
>
> **Parsed swap block**
>
> ```stellaris
> trigger = {
> 	bureaucrat_is_druid = yes
> }
> name = druid
> desc = druid
> icon = druid
> building_icon = building_nature_sanctuary
> condition_string = SPECIALIST_JOB_TRIGGER
> weight = 45
> ```
>
> **Civics referenced anywhere in the resolved condition**
>
> - [[Civics/civic_keepers_harmony|Keepers of Harmony]]

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
