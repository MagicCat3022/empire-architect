---
entity_type: "job-variant"
game_id: "undead_gladiator"
variant_id: "gladiator--undead_gladiator"
name: "Undead Gladiator"
aliases:
  - "Undead Gladiator"
base_job: "[[Jobs/gladiator|Gladiator]]"
related_civic_count: 1
cover: "[[Assets/Icons/Job Variants/gladiator--undead_gladiator.png]]"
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

# Undead Gladiator

![[Assets/Icons/Job Variants/gladiator--undead_gladiator.png|112]]

> [!summary] At a glance
> [[Jobs/Variants/gladiator--undead_gladiator|Undead Gladiator]]

## Base job

[[Jobs/gladiator|Gladiator]]

## Activation condition

- [[Civics/civic_reanimated_armies|Reanimators]]

## Swap priority

Priority weight: **25**

> [!info]- Technical details and source
> **Variant ID:** `gladiator--undead_gladiator`
>
> **Base job:** `gladiator`
>
> **Source:** [`common/pop_jobs/ethic_rebuild_jobs.txt:3611-3620`](../../../common/pop_jobs/ethic_rebuild_jobs.txt)
>
> **Parsed swap block**
>
> ```stellaris
> trigger = {
> 	soldier_is_necromancer = yes
> }
> name = undead_gladiator
> desc = undead_gladiator
> icon = undead_gladiator
> building_icon = building_colosseum
> weight = 25
> ```
>
> **Civics referenced anywhere in the resolved condition**
>
> - [[Civics/civic_reanimated_armies|Reanimators]]

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
