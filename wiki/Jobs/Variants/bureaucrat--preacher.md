---
entity_type: "job-variant"
game_id: "preacher"
variant_id: "bureaucrat--preacher"
name: "Prosperity Preacher"
aliases:
  - "Preacher"
  - "Prosperity Preacher"
base_job: "[[Jobs/bureaucrat|Bureaucrat]]"
related_civic_count: 1
cover: "[[Assets/Icons/Job Variants/bureaucrat--preacher.png]]"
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

# Prosperity Preacher

![[Assets/Icons/Job Variants/bureaucrat--preacher.png|112]]

> [!summary] At a glance
> [[Jobs/Variants/bureaucrat--preacher|Prosperity Preacher]]

## Base job

[[Jobs/bureaucrat|Bureaucrat]]

## Activation condition

- (Megacorp condition **and** Spiritualist condition)

## Swap priority

Priority weight: **15**

> [!info]- Technical details and source
> **Variant ID:** `bureaucrat--preacher`
>
> **Base job:** `bureaucrat`
>
> **Source:** [`common/pop_jobs/02_specialist_jobs_EaC.txt:1466-1476`](../../../common/pop_jobs/02_specialist_jobs_EaC.txt)
>
> **Parsed swap block**
>
> ```stellaris
> trigger = {
> 	bureaucrat_is_preacher = yes
> }
> name = preacher
> desc = preacher
> icon = numistic_priest
> building_icon = building_temple
> condition_string = SPECIALIST_JOB_TRIGGER
> weight = 15
> ```
>
> **Civics referenced anywhere in the resolved condition**
>
> - [[Civics/civic_imperial_cult|Imperial Cult]]

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
