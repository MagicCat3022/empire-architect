---
entity_type: "job-variant"
game_id: "giga_supertensiles_extractor_drone_wilderness"
variant_id: "giga_supertensiles_extractor_drone--giga_supertensiles_extractor_drone_wilderness"
name: "Accumulosymbiont"
aliases:
  - "Accumulosymbiont"
  - "Giga Supertensiles Extractor Drone Wilderness"
base_job: "[[Jobs/giga_supertensiles_extractor_drone|Supertensiles Extractor Drone]]"
related_civic_count: 0
cover: "[[Assets/Icons/Job Variants/giga_supertensiles_extractor_drone--giga_supertensiles_extractor_drone_wilderness.png]]"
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

# Accumulosymbiont

![[Assets/Icons/Job Variants/giga_supertensiles_extractor_drone--giga_supertensiles_extractor_drone_wilderness.png|112]]

> [!summary] At a glance
> Niche chemical processing adaptations enable the synthesis of supertensile materials in places where its building blocks can be found naturally.

## Base job

[[Jobs/giga_supertensiles_extractor_drone|Supertensiles Extractor Drone]]

## Activation condition

- Wilderness

## Swap priority

Priority weight: **100**

> [!info]- Technical details and source
> **Variant ID:** `giga_supertensiles_extractor_drone--giga_supertensiles_extractor_drone_wilderness`
>
> **Base job:** `giga_supertensiles_extractor_drone`
>
> **Source:** `Gigastructural Engineering & More (4.6):common/pop_jobs/giga_amb_jobs.txt:480-490`
>
> **Parsed swap block**
>
> ```stellaris
> trigger = {
> 	owner? = {
> 		is_wilderness_empire = yes
> 	}
> }
> name = giga_supertensiles_extractor_drone_wilderness
> desc = giga_supertensiles_extractor_drone_wilderness_desc
> building_icon = building_giga_supertensiles_mines
> icon = giga_supertensiles_extractor
> condition_string = DRONE_JOB_TRIGGER
> weight = 100
> ```

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
