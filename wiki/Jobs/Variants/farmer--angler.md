---
entity_type: "job-variant"
game_id: "angler"
variant_id: "farmer--angler"
name: "Angler"
aliases:
  - "Angler"
base_job: "[[Jobs/farmer|Farmer]]"
related_civic_count: 4
cover: "[[Assets/Icons/Job Variants/farmer--angler.png]]"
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

# Angler

![[Assets/Icons/Job Variants/farmer--angler.png|112]]

> [!summary] At a glance
> [[Jobs/Variants/farmer--angler|Angler]]

## Base job

[[Jobs/farmer|Farmer]]

## Activation condition

- (((Anglers Empire condition **and** Wet condition) **or** Giga Angler Jobs condition) **and** not Modifier: Resort World)

_Linked civics are parts of the complete expression above; an individual civic is not necessarily sufficient on its own._

## Swap priority

Priority weight: **50**

> [!info]- Technical details and source
> **Variant ID:** `farmer--angler`
>
> **Base job:** `farmer`
>
> **Source:** `Ethics and Civics Classic:common/pop_jobs/03_worker_jobs_EaC.txt:434-443`
>
> **Parsed swap block**
>
> ```stellaris
> trigger = {
> 	farmer_is_angler_trigger = yes
> 	NOT = {
> 		has_modifier = resort_colony
> 	}
> }
> name = angler
> desc = angler
> icon = angler
> weight = 50
> ```
>
> **Civics referenced anywhere in the resolved condition**
>
> - [[Civics/civic_anglers|Anglers]]
> - [[Civics/civic_corporate_anglers|Trawling Operations]]
> - [[Civics/civic_corporate_machine_anglers|Maritime Robotics]]
> - [[Civics/civic_machine_anglers|Marine Machines]]

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
