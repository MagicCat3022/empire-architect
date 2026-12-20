---
entity_type: "job-variant"
game_id: "maginot_bunker_officer_gestalt_wilderness"
variant_id: "maginot_bunker_officer_gestalt--maginot_bunker_officer_gestalt_wilderness"
name: "Warrensymbiont"
aliases:
  - "Maginot Bunker Officer Gestalt Wilderness"
  - "Warrensymbiont"
base_job: "[[Jobs/maginot_bunker_officer_gestalt|Maginot Defense Command Drone]]"
related_civic_count: 0
cover: "[[Assets/Icons/Job Variants/maginot_bunker_officer_gestalt--maginot_bunker_officer_gestalt_wilderness.png]]"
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

# Warrensymbiont

![[Assets/Icons/Job Variants/maginot_bunker_officer_gestalt--maginot_bunker_officer_gestalt_wilderness.png|112]]

> [!summary] At a glance
> Symbionts specially adapted to maintain deep refuges for the planet's population.

## Base job

[[Jobs/maginot_bunker_officer_gestalt|Maginot Defense Command Drone]]

## Activation condition

- Wilderness

## Swap priority

Priority weight: **100**

> [!info]- Technical details and source
> **Variant ID:** `maginot_bunker_officer_gestalt--maginot_bunker_officer_gestalt_wilderness`
>
> **Base job:** `maginot_bunker_officer_gestalt`
>
> **Source:** `Gigastructural Engineering & More (4.6):common/pop_jobs/giga_maginot_jobs.txt:579-589`
>
> **Parsed swap block**
>
> ```stellaris
> trigger = {
> 	owner? = {
> 		is_wilderness_empire = yes
> 	}
> }
> name = maginot_bunker_officer_gestalt_wilderness
> desc = maginot_bunker_officer_gestalt_wilderness_desc
> building_icon = building_dread_encampment
> icon = maginot_bunker_officer_gestalt
> condition_string = DRONE_JOB_TRIGGER
> weight = 100
> ```

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
