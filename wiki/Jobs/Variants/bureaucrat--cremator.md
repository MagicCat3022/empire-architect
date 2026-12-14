---
entity_type: "job-variant"
game_id: "cremator"
variant_id: "bureaucrat--cremator"
name: "Cremator"
aliases:
  - "Cremator"
base_job: "[[Jobs/bureaucrat|Bureaucrat]]"
related_civic_count: 3
cover: "[[Assets/Icons/Job Variants/bureaucrat--cremator.png]]"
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

# Cremator

![[Assets/Icons/Job Variants/bureaucrat--cremator.png|112]]

> [!summary] At a glance
> [[Jobs/Variants/bureaucrat--cremator|Cremator]]

## Base job

[[Jobs/bureaucrat|Bureaucrat]]

## Activation condition

- (Fire Dancer condition **and** Death Cult Empire condition)

_Linked civics are parts of the complete expression above; an individual civic is not necessarily sufficient on its own._

## Swap priority

Priority weight: **450**

> [!info]- Technical details and source
> **Variant ID:** `bureaucrat--cremator`
>
> **Base job:** `bureaucrat`
>
> **Source:** [`common/pop_jobs/02_specialist_jobs_EaC.txt:1578-1588`](../../../common/pop_jobs/02_specialist_jobs_EaC.txt)
>
> **Parsed swap block**
>
> ```stellaris
> trigger = {
> 	bureaucrat_is_cremator = yes
> }
> name = cremator
> desc = cremator
> icon = cremator
> building_icon = building_sacrificial_temple_1
> condition_string = SPECIALIST_JOB_TRIGGER
> weight = 450
> ```
>
> **Civics referenced anywhere in the resolved condition**
>
> - [[Civics/civic_death_cult|Death Cult]]
> - [[Civics/civic_death_cult_corporate|Corporate Death Cult]]
> - [[Civics/civic_pyrolatry|Fire Cult]]

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
