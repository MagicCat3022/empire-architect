---
entity_type: "job-variant"
game_id: "maginot_central_command_gestalt_wilderness"
variant_id: "maginot_central_command_gestalt--maginot_central_command_gestalt_wilderness"
name: "Stratosymbiont"
aliases:
  - "Maginot Central Command Gestalt Wilderness"
  - "Stratosymbiont"
base_job: "[[Jobs/maginot_central_command_gestalt|Maginot Central Command Drones]]"
related_civic_count: 0
cover: "[[Assets/Icons/Job Variants/maginot_central_command_gestalt--maginot_central_command_gestalt_wilderness.png]]"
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

# Stratosymbiont

![[Assets/Icons/Job Variants/maginot_central_command_gestalt--maginot_central_command_gestalt_wilderness.png|112]]

> [!summary] At a glance
> Specially selected symbionts especially fit for command duty, set to overseeing the Maginot World. They cultivate the vast array of planetary defenses from the deepest command complexes.

## Base job

[[Jobs/maginot_central_command_gestalt|Maginot Central Command Drones]]

## Activation condition

- Wilderness

## Swap priority

Priority weight: **100**

> [!info]- Technical details and source
> **Variant ID:** `maginot_central_command_gestalt--maginot_central_command_gestalt_wilderness`
>
> **Base job:** `maginot_central_command_gestalt`
>
> **Source:** `Gigastructural Engineering & More (4.6):common/pop_jobs/giga_maginot_jobs.txt:129-139`
>
> **Parsed swap block**
>
> ```stellaris
> trigger = {
> 	owner? = {
> 		is_wilderness_empire = yes
> 	}
> }
> name = maginot_central_command_gestalt_wilderness
> desc = maginot_central_command_gestalt_wilderness_desc
> building_icon = building_imperial_capital
> icon = maginot_central_command_gestalt
> condition_string = DRONE_JOB_TRIGGER
> weight = 100
> ```

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
