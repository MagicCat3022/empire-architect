---
entity_type: "job-variant"
game_id: "storm_interpreter"
variant_id: "entertainer--storm_interpreter"
name: "Storm Interpreter"
aliases:
  - "Storm Interpreter"
base_job: "[[Jobs/entertainer|Entertainer]]"
related_civic_count: 2
cover: "[[Assets/Icons/Job Variants/entertainer--storm_interpreter.png]]"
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

# Storm Interpreter

![[Assets/Icons/Job Variants/entertainer--storm_interpreter.png|112]]

> [!summary] At a glance
> [[Jobs/Variants/entertainer--storm_interpreter|Storm Interpreter]]

## Base job

[[Jobs/entertainer|Entertainer]]

## Activation condition

- (not Entertainer Is Duelist **and** ((Green condition **or** Industrial condition **or** [[Civics/civic_storm_callers|Storm Callers]] **or** [[Civics/civic_storm_callers_megacorp|Storm Influencers]] **or** Storm Chasers) **and** (Environmental Effects **or** Star Flag: Storm System)))

_Linked civics are parts of the complete expression above; an individual civic is not necessarily sufficient on its own._

## Swap priority

Priority weight: **5**

> [!info]- Technical details and source
> **Variant ID:** `entertainer--storm_interpreter`
>
> **Base job:** `entertainer`
>
> **Source:** [`common/pop_jobs/02_specialist_jobs_EaC.txt:1116-1126`](../../../common/pop_jobs/02_specialist_jobs_EaC.txt)
>
> **Parsed swap block**
>
> ```stellaris
> trigger = {
> 	entertainer_is_duelist_trigger = no
> 	entertainer_is_storm_interpreter_trigger = yes
> }
> name = storm_interpreter
> desc = storm_interpreter
> icon = storm_dancer
> building_icon = building_astrometeorology_observation_center
> weight = 5
> ```
>
> **Civics referenced anywhere in the resolved condition**
>
> - [[Civics/civic_storm_callers|Storm Callers]]
> - [[Civics/civic_storm_callers_megacorp|Storm Influencers]]

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
