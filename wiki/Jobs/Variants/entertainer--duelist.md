---
entity_type: "job-variant"
game_id: "duelist"
variant_id: "entertainer--duelist"
name: "Duelist"
aliases:
  - "Duelist"
base_job: "[[Jobs/entertainer|Entertainer]]"
related_civic_count: 2
cover: "[[Assets/Icons/Job Variants/entertainer--duelist.png]]"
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

# Duelist

![[Assets/Icons/Job Variants/entertainer--duelist.png|112]]

> [!summary] At a glance
> [[Jobs/Variants/entertainer--duelist|Duelist]]

## Base job

[[Jobs/entertainer|Entertainer]]

## Activation condition

- (([[Civics/civic_warrior_culture|Warrior Culture]] **or** Zone: Proving Grounds **or** ([[Civics/civic_eco_warfare|Defenders of Nature]] **and** Deposit: Dangerous Wildlife)) **and** not Entertainer Is Storm Interpreter)

_Linked civics are parts of the complete expression above; an individual civic is not necessarily sufficient on its own._

## Swap priority

Priority weight: **5**

> [!info]- Technical details and source
> **Variant ID:** `entertainer--duelist`
>
> **Base job:** `entertainer`
>
> **Source:** [`common/pop_jobs/02_specialist_jobs_EaC.txt:1104-1114`](../../../common/pop_jobs/02_specialist_jobs_EaC.txt)
>
> **Parsed swap block**
>
> ```stellaris
> trigger = {
> 	entertainer_is_duelist_trigger = yes
> 	entertainer_is_storm_interpreter_trigger = no
> }
> name = duelist
> desc = duelist
> icon = duelist
> condition_string = BATTLE_THRALL_JOB_TRIGGER
> weight = 5
> ```
>
> **Civics referenced anywhere in the resolved condition**
>
> - [[Civics/civic_eco_warfare|Defenders of Nature]]
> - [[Civics/civic_warrior_culture|Warrior Culture]]

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
