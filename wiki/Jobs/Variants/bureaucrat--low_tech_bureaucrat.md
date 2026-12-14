---
entity_type: "job-variant"
game_id: "low_tech_bureaucrat"
variant_id: "bureaucrat--low_tech_bureaucrat"
name: "Administrator"
aliases:
  - "Administrator"
  - "Low Tech Bureaucrat"
base_job: "[[Jobs/bureaucrat|Bureaucrat]]"
related_civic_count: 0
cover: "[[Assets/Icons/Job Variants/bureaucrat--low_tech_bureaucrat.png]]"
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

# Administrator

![[Assets/Icons/Job Variants/bureaucrat--low_tech_bureaucrat.png|112]]

> [!summary] At a glance
> Primitive Bureaucrat

## Base job

[[Jobs/bureaucrat|Bureaucrat]]

## Activation condition

- (Administrative Hub **and** not Bureaucrat Is Spiritualist **and** not Megacorp)

## Swap priority

Priority weight: **40**

> [!info]- Technical details and source
> **Variant ID:** `bureaucrat--low_tech_bureaucrat`
>
> **Base job:** `bureaucrat`
>
> **Source:** [`common/pop_jobs/02_specialist_jobs_EaC.txt:1589-1599`](../../../common/pop_jobs/02_specialist_jobs_EaC.txt)
>
> **Parsed swap block**
>
> ```stellaris
> trigger = {
> 	bureaucrat_is_low_tech = yes
> }
> name = low_tech_bureaucrat
> desc = low_tech_bureaucrat
> icon = low_tech_bureaucrat
> building_icon = building_low_tech_admin_hub
> condition_string = SPECIALIST_JOB_TRIGGER
> weight = 40
> ```

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
