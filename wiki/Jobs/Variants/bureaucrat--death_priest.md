---
entity_type: "job-variant"
game_id: "death_priest"
variant_id: "bureaucrat--death_priest"
name: "Death Priest"
aliases:
  - "Death Priest"
base_job: "[[Jobs/bureaucrat|Bureaucrat]]"
related_civic_count: 2
cover: "[[Assets/Icons/Job Variants/bureaucrat--death_priest.png]]"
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

# Death Priest

![[Assets/Icons/Job Variants/bureaucrat--death_priest.png|112]]

> [!summary] At a glance
> Death Priest

## Base job

[[Jobs/bureaucrat|Bureaucrat]]

## Activation condition

- (Death Cult Empire condition **and** not Superstitious Beliefs Empire)

_Linked civics are parts of the complete expression above; an individual civic is not necessarily sufficient on its own._

## Swap priority

Priority weight: **35**

> [!info]- Technical details and source
> **Variant ID:** `bureaucrat--death_priest`
>
> **Base job:** `bureaucrat`
>
> **Source:** [`common/pop_jobs/02_specialist_jobs_EaC.txt:1510-1520`](../../../common/pop_jobs/02_specialist_jobs_EaC.txt)
>
> **Parsed swap block**
>
> ```stellaris
> trigger = {
> 	bureaucrat_is_death_priest = yes
> }
> name = death_priest
> desc = death_priest
> icon = death_priest
> building_icon = building_sacrificial_temple_1
> condition_string = SPECIALIST_JOB_TRIGGER
> weight = 35
> ```
>
> **Civics referenced anywhere in the resolved condition**
>
> - [[Civics/civic_death_cult|Death Cult]]
> - [[Civics/civic_death_cult_corporate|Corporate Death Cult]]

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
