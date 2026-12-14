---
entity_type: "job-variant"
game_id: "pirate_lord_enforcer"
variant_id: "dystopian_enforcer--pirate_lord_enforcer"
name: "Pirate Lord's Enforcer"
aliases:
  - "Pirate Lord Enforcer"
  - "Pirate Lord's Enforcer"
base_job: "[[Jobs/dystopian_enforcer|Enforcer]]"
related_civic_count: 1
cover: "[[Assets/Icons/Job Variants/dystopian_enforcer--pirate_lord_enforcer.png]]"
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

# Pirate Lord's Enforcer

![[Assets/Icons/Job Variants/dystopian_enforcer--pirate_lord_enforcer.png|112]]

> [!summary] At a glance
> [[Jobs/Variants/dystopian_enforcer--pirate_lord_enforcer|Pirate Lord's Enforcer]]

## Base job

[[Jobs/dystopian_enforcer|Enforcer]]

## Activation condition

- (not Enforcer Is Educator **and** [[Civics/civic_military_dictatorship_corporate|Pirate Lord]])

## Swap priority

Priority weight: **20**

> [!info]- Technical details and source
> **Variant ID:** `dystopian_enforcer--pirate_lord_enforcer`
>
> **Base job:** `dystopian_enforcer`
>
> **Source:** [`common/pop_jobs/01_ruler_jobs_EaC.txt:789-800`](../../../common/pop_jobs/01_ruler_jobs_EaC.txt)
>
> **Parsed swap block**
>
> ```stellaris
> trigger = {
> 	enforcer_is_educator_trigger = no
> 	OWNER = {
> 		has_civic = civic_military_dictatorship_corporate
> 	}
> }
> name = pirate_lord_enforcer
> desc = pirate_lord_enforcer
> icon = pirate_lord_enforcer
> building_icon = building_precinct_house
> condition_string = BATTLE_THRALL_JOB_TRIGGER
> weight = 20
> ```
>
> **Civics referenced anywhere in the resolved condition**
>
> - [[Civics/civic_military_dictatorship_corporate|Pirate Lord]]

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
