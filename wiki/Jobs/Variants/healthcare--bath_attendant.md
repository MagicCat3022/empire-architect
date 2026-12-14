---
entity_type: "job-variant"
game_id: "bath_attendant"
variant_id: "healthcare--bath_attendant"
name: "Spa Attendant"
aliases:
  - "Bath Attendant"
  - "Spa Attendant"
base_job: "[[Jobs/healthcare|Medical Worker]]"
related_civic_count: 0
cover: "[[Assets/Icons/Job Variants/healthcare--bath_attendant.png]]"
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

# Spa Attendant

![[Assets/Icons/Job Variants/healthcare--bath_attendant.png|112]]

> [!summary] At a glance
> [[Jobs/Variants/healthcare--bath_attendant|Spa Attendant]]

## Base job

[[Jobs/healthcare|Medical Worker]]

## Activation condition

- Mutagenic Spas

## Swap priority

Priority weight: **5**

> [!info]- Technical details and source
> **Variant ID:** `healthcare--bath_attendant`
>
> **Base job:** `healthcare`
>
> **Source:** [`common/pop_jobs/02_specialist_jobs_EaC.txt:2951-2961`](../../../common/pop_jobs/02_specialist_jobs_EaC.txt)
>
> **Parsed swap block**
>
> ```stellaris
> trigger = {
> 	healthcare_is_mutagenic_trigger = yes
> }
> name = bath_attendant
> desc = bath_attendant
> icon = bath_attendant
> building_icon = building_toxic_bath
> condition_string = SPECIALIST_JOB_TRIGGER
> weight = 5
> ```

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
