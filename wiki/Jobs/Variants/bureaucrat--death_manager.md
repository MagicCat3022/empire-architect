---
entity_type: "job-variant"
game_id: "death_manager"
variant_id: "bureaucrat--death_manager"
name: "Extinction Manager"
aliases:
  - "Death Manager"
  - "Extinction Manager"
base_job: "[[Jobs/bureaucrat|Bureaucrat]]"
related_civic_count: 2
cover: "[[Assets/Icons/Job Variants/bureaucrat--death_manager.png]]"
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

# Extinction Manager

![[Assets/Icons/Job Variants/bureaucrat--death_manager.png|112]]

> [!summary] At a glance
> Extinction Manager

## Base job

[[Jobs/bureaucrat|Bureaucrat]]

## Activation condition

- (Death Priest condition **and** Manager condition)

_Linked civics are parts of the complete expression above; an individual civic is not necessarily sufficient on its own._

## Swap priority

Priority weight: **300**

> [!info]- Technical details and source
> **Variant ID:** `bureaucrat--death_manager`
>
> **Base job:** `bureaucrat`
>
> **Source:** [`common/pop_jobs/02_specialist_jobs_EaC.txt:1633-1644`](../../../common/pop_jobs/02_specialist_jobs_EaC.txt)
>
> **Parsed swap block**
>
> ```stellaris
> trigger = {
> 	bureaucrat_is_death_priest = yes
> 	bureaucrat_is_manager = yes
> }
> name = death_manager
> desc = death_manager
> icon = manager
> building_icon = building_temple
> condition_string = SPECIALIST_JOB_TRIGGER
> weight = 300
> ```
>
> **Civics referenced anywhere in the resolved condition**
>
> - [[Civics/civic_death_cult|Death Cult]]
> - [[Civics/civic_death_cult_corporate|Corporate Death Cult]]

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
