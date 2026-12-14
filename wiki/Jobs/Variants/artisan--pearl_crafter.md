---
entity_type: "job-variant"
game_id: "pearl_crafter"
variant_id: "artisan--pearl_crafter"
name: "Pearl Crafter"
aliases:
  - "Pearl Crafter"
base_job: "[[Jobs/artisan|Artisan]]"
related_civic_count: 6
cover: "[[Assets/Icons/Job Variants/artisan--pearl_crafter.png]]"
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

# Pearl Crafter

![[Assets/Icons/Job Variants/artisan--pearl_crafter.png|112]]

> [!summary] At a glance
> [[Jobs/Variants/artisan--pearl_crafter|Pearl Crafter]]

## Base job

[[Jobs/artisan|Artisan]]

## Activation condition

- (Artificer condition **and** Pearl Diver condition)

_Linked civics are parts of the complete expression above; an individual civic is not necessarily sufficient on its own._

## Swap priority

Priority weight: **10**

> [!info]- Technical details and source
> **Variant ID:** `artisan--pearl_crafter`
>
> **Base job:** `artisan`
>
> **Source:** [`common/pop_jobs/02_specialist_jobs_EaC.txt:2564-2574`](../../../common/pop_jobs/02_specialist_jobs_EaC.txt)
>
> **Parsed swap block**
>
> ```stellaris
> trigger = {
> 	artisan_is_artificer_trigger = yes
> 	artisan_is_pearl_diver_trigger = yes
> }
> name = pearl_crafter
> desc = pearl_crafter
> icon = pearl_diver
> building_icon = building_food_processing_facility
> weight = 10
> ```
>
> **Civics referenced anywhere in the resolved condition**
>
> - [[Civics/civic_anglers|Anglers]]
> - [[Civics/civic_corporate_anglers|Trawling Operations]]
> - [[Civics/civic_corporate_crafters|Mastercraft Inc.]]
> - [[Civics/civic_corporate_machine_anglers|Maritime Robotics]]
> - [[Civics/civic_crafters|Masterful Crafters]]
> - [[Civics/civic_machine_anglers|Marine Machines]]

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
