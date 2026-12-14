---
entity_type: "job-variant"
game_id: "ranger"
variant_id: "biologist--ranger"
name: "Ranger"
aliases:
  - "Ranger"
base_job: "[[Jobs/biologist|Biologist]]"
related_civic_count: 1
cover: "[[Assets/Icons/Job Variants/biologist--ranger.png]]"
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

# Ranger

![[Assets/Icons/Job Variants/biologist--ranger.png|112]]

> [!summary] At a glance
> [[Jobs/Variants/biologist--ranger|Ranger]]

## Base job

[[Jobs/biologist|Biologist]]

## Activation condition

- ((Ranger Lodge **or** Conservatory **or** Ark Biosphere **or** Garden Sanctuary **or** ([[Civics/civic_eco_warfare|Defenders of Nature]] **and** Has Eco Blocker condition)) **and** not Nomadic)

## Swap priority

Priority weight: **5**

> [!info]- Technical details and source
> **Variant ID:** `biologist--ranger`
>
> **Base job:** `biologist`
>
> **Source:** [`common/pop_jobs/02_specialist_jobs_EaC.txt:356-366`](../../../common/pop_jobs/02_specialist_jobs_EaC.txt)
>
> **Parsed swap block**
>
> ```stellaris
> trigger = {
> 	biologist_is_ranger_trigger = yes
> 	OWNER = {
> 		is_nomadic = no
> 	}
> }
> name = ranger
> desc = ranger
> icon = ranger
> building_icon = holding_park_ranger_lodge
> weight = 5
> ```
>
> **Civics referenced anywhere in the resolved condition**
>
> - [[Civics/civic_eco_warfare|Defenders of Nature]]

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
