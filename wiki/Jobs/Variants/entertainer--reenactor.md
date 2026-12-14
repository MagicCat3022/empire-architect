---
entity_type: "job-variant"
game_id: "reenactor"
variant_id: "entertainer--reenactor"
name: "Historic Reenactor"
aliases:
  - "Historic Reenactor"
  - "Reenactor"
base_job: "[[Jobs/entertainer|Entertainer]]"
related_civic_count: 6
cover: "[[Assets/Icons/Job Variants/entertainer--reenactor.png]]"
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

# Historic Reenactor

![[Assets/Icons/Job Variants/entertainer--reenactor.png|112]]

> [!summary] At a glance
> [[Jobs/Variants/entertainer--reenactor|Historic Reenactor]]

## Base job

[[Jobs/entertainer|Entertainer]]

## Activation condition

- (Duelist condition **and** Curator condition)

_Linked civics are parts of the complete expression above; an individual civic is not necessarily sufficient on its own._

## Swap priority

Priority weight: **20**

> [!info]- Technical details and source
> **Variant ID:** `entertainer--reenactor`
>
> **Base job:** `entertainer`
>
> **Source:** [`common/pop_jobs/02_specialist_jobs_EaC.txt:1152-1163`](../../../common/pop_jobs/02_specialist_jobs_EaC.txt)
>
> **Parsed swap block**
>
> ```stellaris
> trigger = {
> 	entertainer_is_duelist_trigger = yes
> 	entertainer_is_curator_trigger = yes
> }
> name = reenactor
> desc = reenactor
> icon = duelist
> building_icon = aesthetic_wonders_holomuseum
> condition_string = BATTLE_THRALL_JOB_TRIGGER
> weight = 20
> ```
>
> **Civics referenced anywhere in the resolved condition**
>
> - [[Civics/civic_corporate_galactic_curators|Antiquarian Expertise]]
> - [[Civics/civic_eco_warfare|Defenders of Nature]]
> - [[Civics/civic_galactic_curators|Galactic Curators]]
> - [[Civics/civic_hive_galactic_curators|Caretaker Network]]
> - [[Civics/civic_machine_galactic_curators|Caretaker Network]]
> - [[Civics/civic_warrior_culture|Warrior Culture]]

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
