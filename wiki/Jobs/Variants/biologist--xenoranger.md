---
entity_type: "job-variant"
game_id: "xenoranger"
variant_id: "biologist--xenoranger"
name: "Xeno-Ranger"
aliases:
  - "Xeno-Ranger"
  - "Xenoranger"
base_job: "[[Jobs/biologist|Biologist]]"
related_civic_count: 2
cover: "[[Assets/Icons/Job Variants/biologist--xenoranger.png]]"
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

# Xeno-Ranger

![[Assets/Icons/Job Variants/biologist--xenoranger.png|112]]

> [!summary] At a glance
> [[Jobs/Variants/biologist--xenoranger|Xeno-Ranger]]

## Base job

[[Jobs/biologist|Biologist]]

## Activation condition

- (Ranger condition **and** Xenobiologist condition)

_Linked civics are parts of the complete expression above; an individual civic is not necessarily sufficient on its own._

## Swap priority

Priority weight: **10**

> [!info]- Technical details and source
> **Variant ID:** `biologist--xenoranger`
>
> **Base job:** `biologist`
>
> **Source:** [`common/pop_jobs/02_specialist_jobs_EaC.txt:379-389`](../../../common/pop_jobs/02_specialist_jobs_EaC.txt)
>
> **Parsed swap block**
>
> ```stellaris
> trigger = {
> 	biologist_is_ranger_trigger = yes
> 	biologist_is_xenobiologist = yes
> }
> name = xenoranger
> desc = xenoranger
> icon = xenoranger
> building_icon = holding_park_ranger_lodge
> weight = 10
> ```
>
> **Civics referenced anywhere in the resolved condition**
>
> - [[Civics/civic_eco_warfare|Defenders of Nature]]
> - [[Civics/civic_terraforming|Ecological Engineers]]

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
