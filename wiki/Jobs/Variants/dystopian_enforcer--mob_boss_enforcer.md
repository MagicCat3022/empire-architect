---
entity_type: "job-variant"
game_id: "mob_boss_enforcer"
variant_id: "dystopian_enforcer--mob_boss_enforcer"
name: "Mob Boss Enforcer"
aliases:
  - "Mob Boss Enforcer"
base_job: "[[Jobs/dystopian_enforcer|Enforcer]]"
related_civic_count: 1
cover: "[[Assets/Icons/Job Variants/dystopian_enforcer--mob_boss_enforcer.png]]"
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

# Mob Boss Enforcer

![[Assets/Icons/Job Variants/dystopian_enforcer--mob_boss_enforcer.png|112]]

> [!summary] At a glance
> [[Jobs/Variants/dystopian_enforcer--mob_boss_enforcer|Mob Boss Enforcer]]

## Base job

[[Jobs/dystopian_enforcer|Enforcer]]

## Activation condition

- (not Enforcer Is Educator **and** [[Civics/civic_criminal_heritage|Criminal Heritage]])

## Swap priority

Priority weight: **20**

> [!info]- Technical details and source
> **Variant ID:** `dystopian_enforcer--mob_boss_enforcer`
>
> **Base job:** `dystopian_enforcer`
>
> **Source:** [`common/pop_jobs/01_ruler_jobs_EaC.txt:801-812`](../../../common/pop_jobs/01_ruler_jobs_EaC.txt)
>
> **Parsed swap block**
>
> ```stellaris
> trigger = {
> 	enforcer_is_educator_trigger = no
> 	OWNER = {
> 		has_civic = civic_criminal_heritage
> 	}
> }
> name = mob_boss_enforcer
> desc = mob_boss_enforcer
> icon = mob_boss_enforcer
> building_icon = building_precinct_house
> condition_string = BATTLE_THRALL_JOB_TRIGGER
> weight = 20
> ```
>
> **Civics referenced anywhere in the resolved condition**
>
> - [[Civics/civic_criminal_heritage|Criminal Heritage]]

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
