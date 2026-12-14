---
entity_type: "job-variant"
game_id: "sacred_path_specialist"
variant_id: "bureaucrat--sacred_path_specialist"
name: "Devoted Adept"
aliases:
  - "Devoted Adept"
  - "Sacred Path Specialist"
base_job: "[[Jobs/bureaucrat|Bureaucrat]]"
related_civic_count: 0
cover: "[[Assets/Icons/Job Variants/bureaucrat--sacred_path_specialist.png]]"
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

# Devoted Adept

![[Assets/Icons/Job Variants/bureaucrat--sacred_path_specialist.png|112]]

> [!summary] At a glance
> These crew members provide goods and services, in devotion to the Pilgrimage.

## Base job

[[Jobs/bureaucrat|Bureaucrat]]

## Activation condition

- Zone: Consecrated Community

## Swap priority

Priority weight: **500**

> [!info]- Technical details and source
> **Variant ID:** `bureaucrat--sacred_path_specialist`
>
> **Base job:** `bureaucrat`
>
> **Source:** [`common/pop_jobs/02_specialist_jobs_EaC.txt:1678-1688`](../../../common/pop_jobs/02_specialist_jobs_EaC.txt)
>
> **Parsed swap block**
>
> ```stellaris
> trigger = {
> 	bureaucrat_is_sacred_path_specialist = yes
> }
> name = sacred_path_specialist
> desc = job_sacred_path_specialist_desc
> icon = sacred_path_specialist
> building_icon = building_temple
> condition_string = SPECIALIST_JOB_TRIGGER
> weight = 500
> ```

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
