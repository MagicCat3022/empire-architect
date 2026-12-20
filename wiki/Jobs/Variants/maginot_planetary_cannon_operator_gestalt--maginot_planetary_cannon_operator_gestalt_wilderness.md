---
entity_type: "job-variant"
game_id: "maginot_planetary_cannon_operator_gestalt_wilderness"
variant_id: "maginot_planetary_cannon_operator_gestalt--maginot_planetary_cannon_operator_gestalt_wilderness"
name: "Sentinelsymbiont"
aliases:
  - "Maginot Planetary Cannon Operator Gestalt Wilderness"
  - "Sentinelsymbiont"
base_job: "[[Jobs/maginot_planetary_cannon_operator_gestalt|Defense Grid Operator Drone]]"
related_civic_count: 0
cover: "[[Assets/Icons/Job Variants/maginot_planetary_cannon_operator_gestalt--maginot_planetary_cannon_operator_gestalt_wilderness.png]]"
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

# Sentinelsymbiont

![[Assets/Icons/Job Variants/maginot_planetary_cannon_operator_gestalt--maginot_planetary_cannon_operator_gestalt_wilderness.png|112]]

> [!summary] At a glance
> Engineering and combat symbionts with a primal urge to protect the herd from danger. They oversee both an orbital canopy of SD platforms, and a planetside understory of ballistic projectors.

## Base job

[[Jobs/maginot_planetary_cannon_operator_gestalt|Defense Grid Operator Drone]]

## Activation condition

- Wilderness

## Swap priority

Priority weight: **100**

> [!info]- Technical details and source
> **Variant ID:** `maginot_planetary_cannon_operator_gestalt--maginot_planetary_cannon_operator_gestalt_wilderness`
>
> **Base job:** `maginot_planetary_cannon_operator_gestalt`
>
> **Source:** `Gigastructural Engineering & More (4.6):common/pop_jobs/giga_maginot_jobs.txt:427-437`
>
> **Parsed swap block**
>
> ```stellaris
> trigger = {
> 	owner? = {
> 		is_wilderness_empire = yes
> 	}
> }
> name = maginot_planetary_cannon_operator_gestalt_wilderness
> desc = maginot_planetary_cannon_operator_gestalt_wilderness_desc
> building_icon = building_maintenance_depot
> icon = maginot_planetary_cannon_operator_gestalt
> condition_string = DRONE_JOB_TRIGGER
> weight = 100
> ```

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
