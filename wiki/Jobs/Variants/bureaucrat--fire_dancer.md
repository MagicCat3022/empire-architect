---
entity_type: "job-variant"
game_id: "fire_dancer"
variant_id: "bureaucrat--fire_dancer"
name: "Fire Dancer"
aliases:
  - "Fire Dancer"
base_job: "[[Jobs/bureaucrat|Bureaucrat]]"
related_civic_count: 1
cover: "[[Assets/Icons/Job Variants/bureaucrat--fire_dancer.png]]"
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

# Fire Dancer

![[Assets/Icons/Job Variants/bureaucrat--fire_dancer.png|112]]

> [!summary] At a glance
> [[Jobs/Variants/bureaucrat--fire_dancer|Fire Dancer]]

## Base job

[[Jobs/bureaucrat|Bureaucrat]]

## Activation condition

- [[Civics/civic_pyrolatry|Fire Cult]]

## Swap priority

Priority weight: **40**

> [!info]- Technical details and source
> **Variant ID:** `bureaucrat--fire_dancer`
>
> **Base job:** `bureaucrat`
>
> **Source:** [`common/pop_jobs/02_specialist_jobs_EaC.txt:1521-1531`](../../../common/pop_jobs/02_specialist_jobs_EaC.txt)
>
> **Parsed swap block**
>
> ```stellaris
> trigger = {
> 	bureaucrat_is_fire_dancer = yes
> }
> name = fire_dancer
> desc = fire_dancer
> icon = fire_dancer
> building_icon = building_temple
> condition_string = SPECIALIST_JOB_TRIGGER
> weight = 40
> ```
>
> **Civics referenced anywhere in the resolved condition**
>
> - [[Civics/civic_pyrolatry|Fire Cult]]

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
