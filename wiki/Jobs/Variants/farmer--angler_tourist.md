---
entity_type: "job-variant"
game_id: "angler_tourist"
variant_id: "farmer--angler_tourist"
name: "Angler Tourist"
aliases:
  - "Angler Tourist"
base_job: "[[Jobs/farmer|Farmer]]"
related_civic_count: 4
cover: "[[Assets/Icons/Job Variants/farmer--angler_tourist.png]]"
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

# Angler Tourist

![[Assets/Icons/Job Variants/farmer--angler_tourist.png|112]]

> [!summary] At a glance
> [[Jobs/Variants/farmer--angler_tourist|Angler Tourist]]

## Base job

[[Jobs/farmer|Farmer]]

## Activation condition

- (((Anglers Empire condition **and** Wet condition) **or** Giga Angler Jobs condition) **and** Modifier: Resort World)

_Linked civics are parts of the complete expression above; an individual civic is not necessarily sufficient on its own._

## Swap priority

Priority weight: **50**

> [!info]- Technical details and source
> **Variant ID:** `farmer--angler_tourist`
>
> **Base job:** `farmer`
>
> **Source:** `Ethics and Civics Classic:common/pop_jobs/03_worker_jobs_EaC.txt:444-454`
>
> **Parsed swap block**
>
> ```stellaris
> trigger = {
> 	farmer_is_angler_trigger = yes
> 	has_modifier = resort_colony
> }
> name = angler_tourist
> desc = angler_tourist
> icon = angler
> building_icon = building_paradise_dome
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
