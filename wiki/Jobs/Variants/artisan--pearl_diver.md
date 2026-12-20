---
entity_type: "job-variant"
game_id: "pearl_diver"
variant_id: "artisan--pearl_diver"
name: "Pearl Diver"
aliases:
  - "Pearl Diver"
base_job: "[[Jobs/artisan|Artisan]]"
related_civic_count: 4
cover: "[[Assets/Icons/Job Variants/artisan--pearl_diver.png]]"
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

# Pearl Diver

![[Assets/Icons/Job Variants/artisan--pearl_diver.png|112]]

> [!summary] At a glance
> [[Jobs/Variants/artisan--pearl_diver|Pearl Diver]]

## Base job

[[Jobs/artisan|Artisan]]

## Activation condition

- ((Anglers Empire condition **and** Wet condition) **or** Giga Angler Jobs condition)

_Linked civics are parts of the complete expression above; an individual civic is not necessarily sufficient on its own._

## Swap priority

Priority weight: **5**

> [!info]- Technical details and source
> **Variant ID:** `artisan--pearl_diver`
>
> **Base job:** `artisan`
>
> **Source:** `Ethics and Civics Classic:common/pop_jobs/02_specialist_jobs_EaC.txt:2553-2562`
>
> **Parsed swap block**
>
> ```stellaris
> trigger = {
> 	artisan_is_pearl_diver_trigger = yes
> }
> name = pearl_diver
> desc = pearl_diver
> icon = pearl_diver
> building_icon = building_food_processing_facility
> weight = 5
> ```
>
> **Civics referenced anywhere in the resolved condition**
>
> - [[Civics/civic_anglers|Anglers]]
> - [[Civics/civic_corporate_anglers|Trawling Operations]]
> - [[Civics/civic_corporate_machine_anglers|Maritime Robotics]]
> - [[Civics/civic_machine_anglers|Marine Machines]]

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
