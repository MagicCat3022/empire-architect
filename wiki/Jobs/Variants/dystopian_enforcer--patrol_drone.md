---
entity_type: "job-variant"
game_id: "patrol_drone"
variant_id: "dystopian_enforcer--patrol_drone"
name: "Hunter-Seeker Drone"
aliases:
  - "Hunter-Seeker Drone"
  - "Patrol Drone"
base_job: "[[Jobs/dystopian_enforcer|Enforcer]]"
related_civic_count: 0
cover: "[[Assets/Icons/Job Variants/dystopian_enforcer--patrol_drone.png]]"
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

# Hunter-Seeker Drone

![[Assets/Icons/Job Variants/dystopian_enforcer--patrol_drone.png|112]]

> [!summary] At a glance
> Deviancy and function corruption that threatens the stability of the collective must be remedied.

## Base job

[[Jobs/dystopian_enforcer|Enforcer]]

## Activation condition

- (Hive Mind **and** not Wilderness Empire)

## Swap priority

Priority weight: **30**

> [!info]- Technical details and source
> **Variant ID:** `dystopian_enforcer--patrol_drone`
>
> **Base job:** `dystopian_enforcer`
>
> **Source:** [`common/pop_jobs/01_ruler_jobs_EaC.txt:850-864`](../../../common/pop_jobs/01_ruler_jobs_EaC.txt)
>
> **Parsed swap block**
>
> ```stellaris
> trigger = {
> 	exists = owner
> 	OWNER = {
> 		is_hive_empire = yes
> 		is_wilderness_empire = no
> 	}
> }
> name = patrol_drone
> desc = patrol_drone
> icon = patrol_drone
> building_icon = building_stronghold
> condition_string = DRONE_JOB_TRIGGER
> weight = 30
> ```

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
