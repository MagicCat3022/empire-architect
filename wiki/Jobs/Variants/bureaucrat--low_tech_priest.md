---
entity_type: "job-variant"
game_id: "low_tech_priest"
variant_id: "bureaucrat--low_tech_priest"
name: "Preacher"
aliases:
  - "Low Tech Priest"
  - "Preacher"
base_job: "[[Jobs/bureaucrat|Bureaucrat]]"
related_civic_count: 1
cover: "[[Assets/Icons/Job Variants/bureaucrat--low_tech_priest.png]]"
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

# Preacher

![[Assets/Icons/Job Variants/bureaucrat--low_tech_priest.png|112]]

> [!summary] At a glance
> Primitive Priest

## Base job

[[Jobs/bureaucrat|Bureaucrat]]

## Activation condition

- (Administrative Hub **and** Spiritualist condition **and** not Megacorp)

## Swap priority

Priority weight: **50**

> [!info]- Technical details and source
> **Variant ID:** `bureaucrat--low_tech_priest`
>
> **Base job:** `bureaucrat`
>
> **Source:** [`common/pop_jobs/02_specialist_jobs_EaC.txt:1611-1621`](../../../common/pop_jobs/02_specialist_jobs_EaC.txt)
>
> **Parsed swap block**
>
> ```stellaris
> trigger = {
> 	bureaucrat_is_low_tech_priest = yes
> }
> name = low_tech_priest
> desc = low_tech_priest
> icon = low_tech_priest
> building_icon = building_low_tech_admin_hub
> condition_string = SPECIALIST_JOB_TRIGGER
> weight = 50
> ```
>
> **Civics referenced anywhere in the resolved condition**
>
> - [[Civics/civic_imperial_cult|Imperial Cult]]

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
