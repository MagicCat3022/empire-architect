---
entity_type: "job-variant"
game_id: "steward"
variant_id: "bureaucrat--steward"
name: "Steward"
aliases:
  - "Steward"
base_job: "[[Jobs/bureaucrat|Bureaucrat]]"
related_civic_count: 1
cover: "[[Assets/Icons/Job Variants/bureaucrat--steward.png]]"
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

# Steward

![[Assets/Icons/Job Variants/bureaucrat--steward.png|112]]

> [!summary] At a glance
> Steward

## Base job

[[Jobs/bureaucrat|Bureaucrat]]

## Activation condition

- (Megacorp condition **and** Worker Coop Empire condition)

## Swap priority

Priority weight: **10**

> [!info]- Technical details and source
> **Variant ID:** `bureaucrat--steward`
>
> **Base job:** `bureaucrat`
>
> **Source:** [`common/pop_jobs/02_specialist_jobs_EaC.txt:1455-1465`](../../../common/pop_jobs/02_specialist_jobs_EaC.txt)
>
> **Parsed swap block**
>
> ```stellaris
> trigger = {
> 	bureaucrat_is_steward = yes
> }
> name = steward
> desc = steward
> icon = manager
> building_icon = building_bureaucratic_1
> condition_string = SPECIALIST_JOB_TRIGGER
> weight = 10
> ```
>
> **Civics referenced anywhere in the resolved condition**
>
> - [[Civics/civic_worker_coop|Worker Cooperative]]

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
