---
entity_type: "job-variant"
game_id: "giga_megaengineer_drone_wilderness"
variant_id: "giga_megaengineer_drone--giga_megaengineer_drone_wilderness"
name: "Tensilesymbiont"
aliases:
  - "Giga Megaengineer Drone Wilderness"
  - "Tensilesymbiont"
base_job: "[[Jobs/giga_megaengineer_drone|Supertensiles Drone]]"
related_civic_count: 0
cover: "[[Assets/Icons/Job Variants/giga_megaengineer_drone--giga_megaengineer_drone_wilderness.png]]"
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

# Tensilesymbiont

![[Assets/Icons/Job Variants/giga_megaengineer_drone--giga_megaengineer_drone_wilderness.png|112]]

> [!summary] At a glance
> The webs weaved by these industrious animals have remarkable tensile properties, suited to the growth of monumental extra-atmospheric structures.

## Base job

[[Jobs/giga_megaengineer_drone|Supertensiles Drone]]

## Activation condition

- Wilderness

## Swap priority

Priority weight: **100**

> [!info]- Technical details and source
> **Variant ID:** `giga_megaengineer_drone--giga_megaengineer_drone_wilderness`
>
> **Base job:** `giga_megaengineer_drone`
>
> **Source:** `Gigastructural Engineering & More (4.6):common/pop_jobs/giga_amb_jobs.txt:125-135`
>
> **Parsed swap block**
>
> ```stellaris
> trigger = {
> 	owner? = {
> 		is_wilderness_empire = yes
> 	}
> }
> name = giga_megaengineer_drone_wilderness
> desc = giga_megaengineer_drone_wilderness_desc
> building_icon = building_giga_megaworkshop
> icon = giga_megaengineer
> condition_string = DRONE_JOB_TRIGGER
> weight = 100
> ```

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
