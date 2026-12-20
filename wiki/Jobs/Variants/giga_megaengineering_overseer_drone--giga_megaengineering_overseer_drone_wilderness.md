---
entity_type: "job-variant"
game_id: "giga_megaengineering_overseer_drone_wilderness"
variant_id: "giga_megaengineering_overseer_drone--giga_megaengineering_overseer_drone_wilderness"
name: "Neurotensilesymbiont"
aliases:
  - "Giga Megaengineering Overseer Drone Wilderness"
  - "Neurotensilesymbiont"
base_job: "[[Jobs/giga_megaengineering_overseer_drone|Megaconstruction Overseer]]"
related_civic_count: 0
cover: "[[Assets/Icons/Job Variants/giga_megaengineering_overseer_drone--giga_megaengineering_overseer_drone_wilderness.png]]"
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

# Neurotensilesymbiont

![[Assets/Icons/Job Variants/giga_megaengineering_overseer_drone--giga_megaengineering_overseer_drone_wilderness.png|112]]

> [!summary] At a glance
> Mutualistic neural cysts optimise the transfer of nutrients and products among tensilesymbiont communities.

## Base job

[[Jobs/giga_megaengineering_overseer_drone|Megaconstruction Overseer]]

## Activation condition

- Wilderness

## Swap priority

Priority weight: **100**

> [!info]- Technical details and source
> **Variant ID:** `giga_megaengineering_overseer_drone--giga_megaengineering_overseer_drone_wilderness`
>
> **Base job:** `giga_megaengineering_overseer_drone`
>
> **Source:** `Gigastructural Engineering & More (4.6):common/pop_jobs/giga_amb_jobs.txt:199-209`
>
> **Parsed swap block**
>
> ```stellaris
> trigger = {
> 	owner? = {
> 		is_wilderness_empire = yes
> 	}
> }
> name = giga_megaengineering_overseer_drone_wilderness
> desc = giga_megaengineering_overseer_drone_wilderness_desc
> building_icon = building_giga_megaworkshop_hub
> icon = giga_megaengineering_overseer
> condition_string = DRONE_JOB_TRIGGER
> weight = 100
> ```

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
