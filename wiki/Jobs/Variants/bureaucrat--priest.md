---
entity_type: "job-variant"
game_id: "priest"
variant_id: "bureaucrat--priest"
name: "Priest"
aliases:
  - "Priest"
base_job: "[[Jobs/bureaucrat|Bureaucrat]]"
related_civic_count: 1
cover: "[[Assets/Icons/Job Variants/bureaucrat--priest.png]]"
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

# Priest

![[Assets/Icons/Job Variants/bureaucrat--priest.png|112]]

> [!summary] At a glance
> Priest

## Base job

[[Jobs/bureaucrat|Bureaucrat]]

## Activation condition

- (not Megacorp **and** Spiritualist condition)

## Swap priority

Priority weight: **5**

> [!info]- Technical details and source
> **Variant ID:** `bureaucrat--priest`
>
> **Base job:** `bureaucrat`
>
> **Source:** [`common/pop_jobs/02_specialist_jobs_EaC.txt:1444-1454`](../../../common/pop_jobs/02_specialist_jobs_EaC.txt)
>
> **Parsed swap block**
>
> ```stellaris
> trigger = {
> 	bureaucrat_is_priest = yes
> }
> name = priest
> desc = priest
> icon = priest
> building_icon = building_temple
> condition_string = SPECIALIST_JOB_TRIGGER
> weight = 5
> ```
>
> **Civics referenced anywhere in the resolved condition**
>
> - [[Civics/civic_imperial_cult|Imperial Cult]]

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
