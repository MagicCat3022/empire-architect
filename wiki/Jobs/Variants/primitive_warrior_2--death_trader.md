---
entity_type: "job-variant"
game_id: "death_trader"
variant_id: "primitive_warrior_2--death_trader"
name: "Death Trader"
aliases:
  - "Death Trader"
base_job: "[[Jobs/primitive_warrior_2|Soldier]]"
related_civic_count: 5
cover: "[[Assets/Icons/Job Variants/primitive_warrior_2--death_trader.png]]"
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

# Death Trader

![[Assets/Icons/Job Variants/primitive_warrior_2--death_trader.png|112]]

> [!summary] At a glance
> [[Jobs/Variants/primitive_warrior_2--death_trader|Death Trader]]

## Base job

[[Jobs/primitive_warrior_2|Soldier]]

## Activation condition

- (Mercenary condition **and** Necromancer condition)

_Linked civics are parts of the complete expression above; an individual civic is not necessarily sufficient on its own._

## Swap priority

Priority weight: **100**

> [!info]- Technical details and source
> **Variant ID:** `primitive_warrior_2--death_trader`
>
> **Base job:** `primitive_warrior_2`
>
> **Source:** [`common/pop_jobs/PrimPlayer_primitive_jobs.txt:2212-2222`](../../../common/pop_jobs/PrimPlayer_primitive_jobs.txt)
>
> **Parsed swap block**
>
> ```stellaris
> trigger = {
> 	soldier_is_mercenary = yes
> 	soldier_is_necromancer = yes
> }
> name = death_trader
> desc = death_trader
> icon = necromancer
> building_icon = building_dread_encampment
> weight = 100
> ```
>
> **Civics referenced anywhere in the resolved condition**
>
> - [[Civics/civic_corporate_hired_guns|Asset Protection Specialists]]
> - [[Civics/civic_hired_guns|Hired Guns]]
> - [[Civics/civic_private_militaries|Private Militaries]]
> - [[Civics/civic_private_military_companies|Private Military Companies]]
> - [[Civics/civic_reanimated_armies|Reanimators]]

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
