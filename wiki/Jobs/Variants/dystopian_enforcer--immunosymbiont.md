---
entity_type: "job-variant"
game_id: "immunosymbiont"
variant_id: "dystopian_enforcer--immunosymbiont"
name: "Immunosymbiont"
aliases:
  - "Immunosymbiont"
base_job: "[[Jobs/dystopian_enforcer|Enforcer]]"
related_civic_count: 0
cover: "[[Assets/Icons/Job Variants/dystopian_enforcer--immunosymbiont.png]]"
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

# Immunosymbiont

![[Assets/Icons/Job Variants/dystopian_enforcer--immunosymbiont.png|112]]

> [!summary] At a glance
> [[Jobs/Variants/dystopian_enforcer--immunosymbiont|Immunosymbiont]]

## Base job

[[Jobs/dystopian_enforcer|Enforcer]]

## Activation condition

- Wilderness

## Swap priority

Priority weight: **40**

> [!info]- Technical details and source
> **Variant ID:** `dystopian_enforcer--immunosymbiont`
>
> **Base job:** `dystopian_enforcer`
>
> **Source:** [`common/pop_jobs/01_ruler_jobs_EaC.txt:929-940`](../../../common/pop_jobs/01_ruler_jobs_EaC.txt)
>
> **Parsed swap block**
>
> ```stellaris
> trigger = {
> 	exists = owner
> 	owner = {
> 		is_wilderness_empire = yes
> 	}
> }
> name = immunosymbiont
> desc = immunosymbiont
> icon = patrol_drone
> building_icon = capital_wilderness_3
> condition_string = DRONE_JOB_TRIGGER
> weight = 40
> ```

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
