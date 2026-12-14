---
entity_type: "job-variant"
game_id: "educator"
variant_id: "dystopian_enforcer--educator"
name: "Educator"
aliases:
  - "Educator"
base_job: "[[Jobs/dystopian_enforcer|Enforcer]]"
related_civic_count: 3
cover: "[[Assets/Icons/Job Variants/dystopian_enforcer--educator.png]]"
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

# Educator

![[Assets/Icons/Job Variants/dystopian_enforcer--educator.png|112]]

> [!summary] At a glance
> [[Jobs/Variants/dystopian_enforcer--educator|Educator]]

## Base job

[[Jobs/dystopian_enforcer|Enforcer]]

## Activation condition

- ([[Civics/civic_civil_education|Civil Education]] **or** [[Civics/civic_anarchy_utopia|Anarchist Utopia]] **or** [[Civics/civic_anarchy_ideals|Anarchist Ideals]])

_Linked civics are parts of the complete expression above; an individual civic is not necessarily sufficient on its own._

## Swap priority

Priority weight: **10**

> [!info]- Technical details and source
> **Variant ID:** `dystopian_enforcer--educator`
>
> **Base job:** `dystopian_enforcer`
>
> **Source:** [`common/pop_jobs/01_ruler_jobs_EaC.txt:769-779`](../../../common/pop_jobs/01_ruler_jobs_EaC.txt)
>
> **Parsed swap block**
>
> ```stellaris
> trigger = {
> 	enforcer_is_educator_trigger = yes
> }
> name = educator
> desc = educator
> icon = educator
> building_icon = building_state_academy
> condition_string = BATTLE_THRALL_JOB_TRIGGER
> weight = 10
> ```
>
> **Civics referenced anywhere in the resolved condition**
>
> - [[Civics/civic_anarchy_ideals|Anarchist Ideals]]
> - [[Civics/civic_anarchy_utopia|Anarchist Utopia]]
> - [[Civics/civic_civil_education|Civil Education]]

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
