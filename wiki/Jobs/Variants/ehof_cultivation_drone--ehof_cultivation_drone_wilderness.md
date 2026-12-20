---
entity_type: "job-variant"
game_id: "ehof_cultivation_drone_wilderness"
variant_id: "ehof_cultivation_drone--ehof_cultivation_drone_wilderness"
name: "Metallosymbiont"
aliases:
  - "Ehof Cultivation Drone Wilderness"
  - "Metallosymbiont"
base_job: "[[Jobs/ehof_cultivation_drone|Cultivation Drone]]"
related_civic_count: 0
cover: "[[Assets/Icons/Job Variants/ehof_cultivation_drone--ehof_cultivation_drone_wilderness.png]]"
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

# Metallosymbiont

![[Assets/Icons/Job Variants/ehof_cultivation_drone--ehof_cultivation_drone_wilderness.png|112]]

> [!summary] At a glance
> Hormonal-energistic translators can integrate sentient metal replicatory processes into the broader growth of the ecosystem.

## Base job

[[Jobs/ehof_cultivation_drone|Cultivation Drone]]

## Activation condition

- Wilderness

## Swap priority

Priority weight: **100**

> [!info]- Technical details and source
> **Variant ID:** `ehof_cultivation_drone--ehof_cultivation_drone_wilderness`
>
> **Base job:** `ehof_cultivation_drone`
>
> **Source:** `Gigastructural Engineering & More (4.6):common/pop_jobs/giga_jobs.txt:375-385`
>
> **Parsed swap block**
>
> ```stellaris
> trigger = {
> 	owner? = {
> 		is_wilderness_empire = yes
> 	}
> }
> name = ehof_cultivation_drone_wilderness
> desc = ehof_cultivation_drone_wilderness_desc
> building_icon = building_ehof_sm_forge_1
> icon = ehof_cultivator
> condition_string = DRONE_JOB_TRIGGER
> weight = 100
> ```

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
