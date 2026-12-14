---
entity_type: "job-variant"
game_id: "grey_paladin"
variant_id: "soldier--grey_paladin"
name: "Grey Profit Paladin"
aliases:
  - "Grey Paladin"
  - "Grey Profit Paladin"
base_job: "[[Jobs/soldier|Soldier]]"
related_civic_count: 7
cover: "[[Assets/Icons/Job Variants/soldier--grey_paladin.png]]"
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

# Grey Profit Paladin

![[Assets/Icons/Job Variants/soldier--grey_paladin.png|112]]

> [!summary] At a glance
> [[Jobs/Variants/primitive_warrior_2--grey_paladin|Grey Profit Paladin]]

## Base job

[[Jobs/soldier|Soldier]]

## Activation condition

- (Necromancer condition **and** Mercenary condition **and** Templar condition)

_Linked civics are parts of the complete expression above; an individual civic is not necessarily sufficient on its own._

## Swap priority

Priority weight: **150**

> [!info]- Technical details and source
> **Variant ID:** `soldier--grey_paladin`
>
> **Base job:** `soldier`
>
> **Source:** [`common/pop_jobs/02_specialist_jobs_EaC.txt:3034-3045`](../../../common/pop_jobs/02_specialist_jobs_EaC.txt)
>
> **Parsed swap block**
>
> ```stellaris
> trigger = {
> 	soldier_is_necromancer = yes
> 	soldier_is_mercenary = yes
> 	soldier_is_templar = yes
> }
> name = grey_paladin
> desc = grey_paladin
> icon = templar
> building_icon = building_dread_encampment
> weight = 150
> ```
>
> **Civics referenced anywhere in the resolved condition**
>
> - [[Civics/civic_corporate_hired_guns|Asset Protection Specialists]]
> - [[Civics/civic_crusader_spirit|Crusader Spirit]]
> - [[Civics/civic_defenders_faith|Militant Zealots]]
> - [[Civics/civic_hired_guns|Hired Guns]]
> - [[Civics/civic_private_militaries|Private Militaries]]
> - [[Civics/civic_private_military_companies|Private Military Companies]]
> - [[Civics/civic_reanimated_armies|Reanimators]]

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
