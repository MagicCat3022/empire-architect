---
entity_type: "job-variant"
game_id: "haruspex"
variant_id: "bureaucrat--haruspex"
name: "Haruspex"
aliases:
  - "Haruspex"
base_job: "[[Jobs/bureaucrat|Bureaucrat]]"
related_civic_count: 1
cover: "[[Assets/Icons/Job Variants/bureaucrat--haruspex.png]]"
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

# Haruspex

![[Assets/Icons/Job Variants/bureaucrat--haruspex.png|112]]

> [!summary] At a glance
> Haruspex

## Base job

[[Jobs/bureaucrat|Bureaucrat]]

## Activation condition

- (Cybernetic Creed **and** Spiritualist condition)

## Swap priority

Priority weight: **500**

> [!info]- Technical details and source
> **Variant ID:** `bureaucrat--haruspex`
>
> **Base job:** `bureaucrat`
>
> **Source:** [`common/pop_jobs/02_specialist_jobs_EaC.txt:1645-1655`](../../../common/pop_jobs/02_specialist_jobs_EaC.txt)
>
> **Parsed swap block**
>
> ```stellaris
> trigger = {
> 	bureaucrat_is_haruspex = yes
> }
> name = haruspex
> desc = haruspex
> icon = haruspex
> building_icon = building_the_sanctum_of_augmentation
> condition_string = SPECIALIST_JOB_TRIGGER
> weight = 500
> ```
>
> **Civics referenced anywhere in the resolved condition**
>
> - [[Civics/civic_imperial_cult|Imperial Cult]]

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
