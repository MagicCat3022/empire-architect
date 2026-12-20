---
entity_type: "job-variant"
game_id: "maginot_shield_generator_operator_gestalt_wilderness"
variant_id: "maginot_shield_generator_operator_gestalt--maginot_shield_generator_operator_gestalt_wilderness"
name: "Aegisymbiont"
aliases:
  - "Aegisymbiont"
  - "Maginot Shield Generator Operator Gestalt Wilderness"
base_job: "[[Jobs/maginot_shield_generator_operator_gestalt|Shield Generator Operator Drone]]"
related_civic_count: 0
cover: "[[Assets/Icons/Job Variants/maginot_shield_generator_operator_gestalt--maginot_shield_generator_operator_gestalt_wilderness.png]]"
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

# Aegisymbiont

![[Assets/Icons/Job Variants/maginot_shield_generator_operator_gestalt--maginot_shield_generator_operator_gestalt_wilderness.png|112]]

> [!summary] At a glance
> Trained to tend to field-sized shield canopy growths, and otherwise ensure the Maginot World remains quite safe from any threat of ballistic predation.

## Base job

[[Jobs/maginot_shield_generator_operator_gestalt|Shield Generator Operator Drone]]

## Activation condition

- Wilderness

## Swap priority

Priority weight: **100**

> [!info]- Technical details and source
> **Variant ID:** `maginot_shield_generator_operator_gestalt--maginot_shield_generator_operator_gestalt_wilderness`
>
> **Base job:** `maginot_shield_generator_operator_gestalt`
>
> **Source:** `Gigastructural Engineering & More (4.6):common/pop_jobs/giga_maginot_jobs.txt:292-302`
>
> **Parsed swap block**
>
> ```stellaris
> trigger = {
> 	owner? = {
> 		is_wilderness_empire = yes
> 	}
> }
> name = maginot_shield_generator_operator_gestalt_wilderness
> desc = maginot_shield_generator_operator_gestalt_wilderness_desc
> building_icon = building_planetary_shield_generator
> icon = maginot_shield_generator_operator_gestalt
> condition_string = DRONE_JOB_TRIGGER
> weight = 100
> ```

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
