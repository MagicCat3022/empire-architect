---
entity_type: "job-variant"
game_id: "manager"
variant_id: "bureaucrat--manager"
name: "Manager"
aliases:
  - "Manager"
base_job: "[[Jobs/bureaucrat|Bureaucrat]]"
related_civic_count: 0
cover: "[[Assets/Icons/Job Variants/bureaucrat--manager.png]]"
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

# Manager

![[Assets/Icons/Job Variants/bureaucrat--manager.png|112]]

> [!summary] At a glance
> Manager

## Base job

[[Jobs/bureaucrat|Bureaucrat]]

## Activation condition

- (Megacorp condition **and** not Worker Coop Empire)

## Swap priority

Priority weight: **2**

> [!info]- Technical details and source
> **Variant ID:** `bureaucrat--manager`
>
> **Base job:** `bureaucrat`
>
> **Source:** [`common/pop_jobs/02_specialist_jobs_EaC.txt:1433-1443`](../../../common/pop_jobs/02_specialist_jobs_EaC.txt)
>
> **Parsed swap block**
>
> ```stellaris
> trigger = {
> 	bureaucrat_is_manager = yes
> }
> name = manager
> desc = manager
> icon = manager
> building_icon = building_bureaucratic_1
> condition_string = SPECIALIST_JOB_TRIGGER
> weight = 2
> ```

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
