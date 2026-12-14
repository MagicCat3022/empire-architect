---
entity_type: "job-variant"
game_id: "death_knight"
variant_id: "soldier--death_knight"
name: "Death Knight"
aliases:
  - "Death Knight"
base_job: "[[Jobs/soldier|Soldier]]"
related_civic_count: 3
cover: "[[Assets/Icons/Job Variants/soldier--death_knight.png]]"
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

# Death Knight

![[Assets/Icons/Job Variants/soldier--death_knight.png|112]]

> [!summary] At a glance
> [[Jobs/Variants/primitive_warrior_2--death_knight|Death Knight]]

## Base job

[[Jobs/soldier|Soldier]]

## Activation condition

- (Necromancer condition **and** Templar condition)

_Linked civics are parts of the complete expression above; an individual civic is not necessarily sufficient on its own._

## Swap priority

Priority weight: **100**

> [!info]- Technical details and source
> **Variant ID:** `soldier--death_knight`
>
> **Base job:** `soldier`
>
> **Source:** [`common/pop_jobs/02_specialist_jobs_EaC.txt:3023-3033`](../../../common/pop_jobs/02_specialist_jobs_EaC.txt)
>
> **Parsed swap block**
>
> ```stellaris
> trigger = {
> 	soldier_is_necromancer = yes
> 	soldier_is_templar = yes
> }
> name = death_knight
> desc = death_knight
> icon = templar
> building_icon = building_dread_encampment
> weight = 100
> ```
>
> **Civics referenced anywhere in the resolved condition**
>
> - [[Civics/civic_crusader_spirit|Crusader Spirit]]
> - [[Civics/civic_defenders_faith|Militant Zealots]]
> - [[Civics/civic_reanimated_armies|Reanimators]]

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
