---
entity_type: "job-variant"
game_id: "low_tech_manager"
variant_id: "bureaucrat--low_tech_manager"
name: "Supervisor"
aliases:
  - "Low Tech Manager"
  - "Supervisor"
base_job: "[[Jobs/bureaucrat|Bureaucrat]]"
related_civic_count: 0
cover: "[[Assets/Icons/Job Variants/bureaucrat--low_tech_manager.png]]"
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

# Supervisor

![[Assets/Icons/Job Variants/bureaucrat--low_tech_manager.png|112]]

> [!summary] At a glance
> Primitive Manager

## Base job

[[Jobs/bureaucrat|Bureaucrat]]

## Activation condition

- (Administrative Hub **and** not Bureaucrat Is Spiritualist **and** Megacorp condition)

## Swap priority

Priority weight: **45**

> [!info]- Technical details and source
> **Variant ID:** `bureaucrat--low_tech_manager`
>
> **Base job:** `bureaucrat`
>
> **Source:** [`common/pop_jobs/02_specialist_jobs_EaC.txt:1600-1610`](../../../common/pop_jobs/02_specialist_jobs_EaC.txt)
>
> **Parsed swap block**
>
> ```stellaris
> trigger = {
> 	bureaucrat_is_low_tech_manager = yes
> }
> name = low_tech_manager
> desc = low_tech_manager
> icon = manager
> building_icon = building_low_tech_admin_hub
> condition_string = SPECIALIST_JOB_TRIGGER
> weight = 45
> ```

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
