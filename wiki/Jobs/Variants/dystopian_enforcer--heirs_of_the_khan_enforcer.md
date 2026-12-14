---
entity_type: "job-variant"
game_id: "heirs_of_the_khan_enforcer"
variant_id: "dystopian_enforcer--heirs_of_the_khan_enforcer"
name: "Khan's Enforcer"
aliases:
  - "Heirs Of The Khan Enforcer"
  - "Khan's Enforcer"
base_job: "[[Jobs/dystopian_enforcer|Enforcer]]"
related_civic_count: 1
cover: "[[Assets/Icons/Job Variants/dystopian_enforcer--heirs_of_the_khan_enforcer.png]]"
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

# Khan's Enforcer

![[Assets/Icons/Job Variants/dystopian_enforcer--heirs_of_the_khan_enforcer.png|112]]

> [!summary] At a glance
> [[Jobs/Variants/dystopian_enforcer--heirs_of_the_khan_enforcer|Khan's Enforcer]]

## Base job

[[Jobs/dystopian_enforcer|Enforcer]]

## Activation condition

- (not Enforcer Is Educator **and** (Heirs of the Khan **or** Valid Civic: [[Civics/PrimPlayer_civic_heirs_of_the_khan|Heirs of the Khan]] **or** [[Civics/civic_heirs_of_the_khan|Heirs of the Khan]]))

## Swap priority

Priority weight: **25**

> [!info]- Technical details and source
> **Variant ID:** `dystopian_enforcer--heirs_of_the_khan_enforcer`
>
> **Base job:** `dystopian_enforcer`
>
> **Source:** [`common/pop_jobs/01_ruler_jobs_EaC.txt:832-849`](../../../common/pop_jobs/01_ruler_jobs_EaC.txt)
>
> **Parsed swap block**
>
> ```stellaris
> trigger = {
> 	enforcer_is_educator_trigger = no
> 	OWNER = {
> 		OR = {
> 			has_origin = origin_heirs_of_the_khan
> 			has_valid_civic = PrimPlayer_civic_heirs_of_the_khan
> 			has_valid_civic = civic_heirs_of_the_khan
> 		}
> 	}
> }
> name = heirs_of_the_khan_enforcer
> desc = heirs_of_the_khan_enforcer
> building_icon = building_precinct_house
> condition_string = BATTLE_THRALL_JOB_TRIGGER
> weight = 25
> ```
>
> **Civics referenced anywhere in the resolved condition**
>
> - [[Civics/civic_heirs_of_the_khan|Heirs of the Khan]]

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
