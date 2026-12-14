---
entity_type: "job-variant"
game_id: "storm_duelist"
variant_id: "entertainer--storm_duelist"
name: "Storm Duelist"
aliases:
  - "Storm Duelist"
base_job: "[[Jobs/entertainer|Entertainer]]"
related_civic_count: 4
cover: "[[Assets/Icons/Job Variants/entertainer--storm_duelist.png]]"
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

# Storm Duelist

![[Assets/Icons/Job Variants/entertainer--storm_duelist.png|112]]

> [!summary] At a glance
> [[Jobs/Variants/entertainer--storm_duelist|Storm Duelist]]

## Base job

[[Jobs/entertainer|Entertainer]]

## Activation condition

- (Duelist condition **and** Storm Interpreter condition)

_Linked civics are parts of the complete expression above; an individual civic is not necessarily sufficient on its own._

## Swap priority

Priority weight: **20**

> [!info]- Technical details and source
> **Variant ID:** `entertainer--storm_duelist`
>
> **Base job:** `entertainer`
>
> **Source:** [`common/pop_jobs/02_specialist_jobs_EaC.txt:1139-1150`](../../../common/pop_jobs/02_specialist_jobs_EaC.txt)
>
> **Parsed swap block**
>
> ```stellaris
> trigger = {
> 	entertainer_is_duelist_trigger = yes
> 	entertainer_is_storm_interpreter_trigger = yes
> }
> name = storm_duelist
> desc = storm_duelist
> icon = duelist
> building_icon = building_storm_summoning_theater
> condition_string = BATTLE_THRALL_JOB_TRIGGER
> weight = 20
> ```
>
> **Civics referenced anywhere in the resolved condition**
>
> - [[Civics/civic_eco_warfare|Defenders of Nature]]
> - [[Civics/civic_storm_callers|Storm Callers]]
> - [[Civics/civic_storm_callers_megacorp|Storm Influencers]]
> - [[Civics/civic_warrior_culture|Warrior Culture]]

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
