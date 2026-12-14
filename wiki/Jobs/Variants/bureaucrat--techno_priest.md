---
entity_type: "job-variant"
game_id: "techno_priest"
variant_id: "bureaucrat--techno_priest"
name: "Techno Priest"
aliases:
  - "Techno Priest"
base_job: "[[Jobs/bureaucrat|Bureaucrat]]"
related_civic_count: 1
cover: "[[Assets/Icons/Job Variants/bureaucrat--techno_priest.png]]"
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

# Techno Priest

![[Assets/Icons/Job Variants/bureaucrat--techno_priest.png|112]]

> [!summary] At a glance
> [[Jobs/Variants/bureaucrat--techno_priest|Techno Priest]]

## Base job

[[Jobs/bureaucrat|Bureaucrat]]

## Activation condition

- ((Mecha-Monastery **and** not [[Civics/civic_machine_cult_machine|Machine Spirit]]) **and** Spiritualist condition)

## Swap priority

Priority weight: **45**

> [!info]- Technical details and source
> **Variant ID:** `bureaucrat--techno_priest`
>
> **Base job:** `bureaucrat`
>
> **Source:** [`common/pop_jobs/02_specialist_jobs_EaC.txt:1545-1555`](../../../common/pop_jobs/02_specialist_jobs_EaC.txt)
>
> **Parsed swap block**
>
> ```stellaris
> trigger = {
> 	bureaucrat_is_techno_priest = yes
> }
> name = techno_priest
> desc = techno_priest
> icon = techno_priest
> building_icon = building_mecha_monastery
> condition_string = SPECIALIST_JOB_TRIGGER
> weight = 45
> ```
>
> **Civics referenced anywhere in the resolved condition**
>
> - [[Civics/civic_imperial_cult|Imperial Cult]]

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
