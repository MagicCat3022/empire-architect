---
entity_type: "job-variant"
game_id: "loyalty_enforcer"
variant_id: "dystopian_enforcer--loyalty_enforcer"
name: "Loyalty Enforcer"
aliases:
  - "Loyalty Enforcer"
base_job: "[[Jobs/dystopian_enforcer|Enforcer]]"
related_civic_count: 1
cover: "[[Assets/Icons/Job Variants/dystopian_enforcer--loyalty_enforcer.png]]"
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

# Loyalty Enforcer

![[Assets/Icons/Job Variants/dystopian_enforcer--loyalty_enforcer.png|112]]

> [!summary] At a glance
> [[Jobs/Variants/dystopian_enforcer--loyalty_enforcer|Loyalty Enforcer]]

## Base job

[[Jobs/dystopian_enforcer|Enforcer]]

## Activation condition

- (not Enforcer Is Educator **and** ([[Civics/civic_brand_loyalty|Brand Loyalty]] **and** (Authoritarian **or** Fanatic Authoritarian condition) **and** not ([[Civics/civic_military_dictatorship_corporate|Pirate Lord]] **or** [[Civics/civic_criminal_heritage|Criminal Heritage]])))

## Swap priority

Priority weight: **20**

> [!info]- Technical details and source
> **Variant ID:** `dystopian_enforcer--loyalty_enforcer`
>
> **Base job:** `dystopian_enforcer`
>
> **Source:** [`common/pop_jobs/01_ruler_jobs_EaC.txt:813-831`](../../../common/pop_jobs/01_ruler_jobs_EaC.txt)
>
> **Parsed swap block**
>
> ```stellaris
> trigger = {
> 	enforcer_is_educator_trigger = no
> 	OWNER = {
> 		has_civic = civic_brand_loyalty
> 		is_authoritarian = yes
> 		NOR = {
> 			has_civic = civic_military_dictatorship_corporate
> 			has_civic = civic_criminal_heritage
> 		}
> 	}
> }
> name = loyalty_enforcer
> desc = loyalty_enforcer
> icon = loyalty_enforcer
> condition_string = BATTLE_THRALL_JOB_TRIGGER
> weight = 20
> ```
>
> **Civics referenced anywhere in the resolved condition**
>
> - [[Civics/civic_brand_loyalty|Brand Loyalty]]

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
