---
entity_type: "job-variant"
game_id: "saint_mercenary"
variant_id: "primitive_warrior_2--saint_mercenary"
name: "Mercenary Paladin"
aliases:
  - "Mercenary Paladin"
  - "Saint Mercenary"
base_job: "[[Jobs/primitive_warrior_2|Soldier]]"
related_civic_count: 6
cover: "[[Assets/Icons/Job Variants/primitive_warrior_2--saint_mercenary.png]]"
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

# Mercenary Paladin

![[Assets/Icons/Job Variants/primitive_warrior_2--saint_mercenary.png|112]]

> [!summary] At a glance
> [[Jobs/Variants/primitive_warrior_2--saint_mercenary|Mercenary Paladin]]

## Base job

[[Jobs/primitive_warrior_2|Soldier]]

## Activation condition

- (Mercenary condition **and** Templar condition)

_Linked civics are parts of the complete expression above; an individual civic is not necessarily sufficient on its own._

## Swap priority

Priority weight: **100**

> [!info]- Technical details and source
> **Variant ID:** `primitive_warrior_2--saint_mercenary`
>
> **Base job:** `primitive_warrior_2`
>
> **Source:** [`common/pop_jobs/PrimPlayer_primitive_jobs.txt:2223-2232`](../../../common/pop_jobs/PrimPlayer_primitive_jobs.txt)
>
> **Parsed swap block**
>
> ```stellaris
> trigger = {
> 	soldier_is_mercenary = yes
> 	soldier_is_templar = yes
> }
> name = saint_mercenary
> desc = saint_mercenary
> icon = templar
> weight = 100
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

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
