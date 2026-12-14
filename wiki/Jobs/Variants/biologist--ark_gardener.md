---
entity_type: "job-variant"
game_id: "ark_gardener"
variant_id: "biologist--ark_gardener"
name: "Ark Gardener"
aliases:
  - "Ark Gardener"
base_job: "[[Jobs/biologist|Biologist]]"
related_civic_count: 1
cover: "[[Assets/Icons/Job Variants/biologist--ark_gardener.png]]"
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

# Ark Gardener

![[Assets/Icons/Job Variants/biologist--ark_gardener.png|112]]

> [!summary] At a glance
> [[Jobs/Variants/biologist--ark_gardener|Ark Gardener]]

## Base job

[[Jobs/biologist|Biologist]]

## Activation condition

- ((Ranger Lodge **or** Conservatory **or** Ark Biosphere **or** Garden Sanctuary **or** ([[Civics/civic_eco_warfare|Defenders of Nature]] **and** Has Eco Blocker condition)) **and** Nomadic)

## Swap priority

Priority weight: **5**

> [!info]- Technical details and source
> **Variant ID:** `biologist--ark_gardener`
>
> **Base job:** `biologist`
>
> **Source:** [`common/pop_jobs/02_specialist_jobs_EaC.txt:344-354`](../../../common/pop_jobs/02_specialist_jobs_EaC.txt)
>
> **Parsed swap block**
>
> ```stellaris
> trigger = {
> 	biologist_is_ranger_trigger = yes
> 	OWNER = {
> 		is_nomadic = yes
> 	}
> }
> name = ark_gardener
> desc = ark_gardener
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
