---
entity_type: "job-variant"
game_id: "memorialist"
variant_id: "bureaucrat--memorialist"
name: "Death Chronicler"
aliases:
  - "Death Chronicler"
  - "Memorialist"
base_job: "[[Jobs/bureaucrat|Bureaucrat]]"
related_civic_count: 3
cover: "[[Assets/Icons/Job Variants/bureaucrat--memorialist.png]]"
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

# Death Chronicler

![[Assets/Icons/Job Variants/bureaucrat--memorialist.png|112]]

> [!summary] At a glance
> Death Chronicler

## Base job

[[Jobs/bureaucrat|Bureaucrat]]

## Activation condition

- Memorialist Empire condition

_Linked civics are parts of the complete expression above; an individual civic is not necessarily sufficient on its own._

## Swap priority

Priority weight: **200**

> [!info]- Technical details and source
> **Variant ID:** `bureaucrat--memorialist`
>
> **Base job:** `bureaucrat`
>
> **Source:** [`common/pop_jobs/02_specialist_jobs_EaC.txt:1622-1632`](../../../common/pop_jobs/02_specialist_jobs_EaC.txt)
>
> **Parsed swap block**
>
> ```stellaris
> trigger = {
> 	bureaucrat_is_memorialist = yes
> }
> name = memorialist
> desc = memorialist
> icon = death_chronicler
> building_icon = building_galactic_memorial_1
> condition_string = SPECIALIST_JOB_TRIGGER
> weight = 200
> ```
>
> **Civics referenced anywhere in the resolved condition**
>
> - [[Civics/civic_hive_memorialist|Memorialist]]
> - [[Civics/civic_machine_memorialist|Memorialist]]
> - [[Civics/civic_memorialist|Memorialists]]

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
