---
entity_type: "job-variant"
game_id: "mercenary"
variant_id: "primitive_warrior_2--mercenary"
name: "Mercenary"
aliases:
  - "Mercenary"
base_job: "[[Jobs/primitive_warrior_2|Soldier]]"
related_civic_count: 4
cover: "[[Assets/Icons/Job Variants/primitive_warrior_2--mercenary.png]]"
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

# Mercenary

![[Assets/Icons/Job Variants/primitive_warrior_2--mercenary.png|112]]

> [!summary] At a glance
> [[Jobs/Variants/primitive_warrior_2--mercenary|Mercenary]]

## Base job

[[Jobs/primitive_warrior_2|Soldier]]

## Activation condition

- (not Gestalt **and** ([[Civics/civic_private_militaries|Private Militaries]] **or** [[Civics/civic_private_military_companies|Private Military Companies]] **or** [[Civics/civic_hired_guns|Hired Guns]] **or** [[Civics/civic_corporate_hired_guns|Asset Protection Specialists]]))

_Linked civics are parts of the complete expression above; an individual civic is not necessarily sufficient on its own._

## Swap priority

Priority weight: **50**

> [!info]- Technical details and source
> **Variant ID:** `primitive_warrior_2--mercenary`
>
> **Base job:** `primitive_warrior_2`
>
> **Source:** [`common/pop_jobs/PrimPlayer_primitive_jobs.txt:2194-2202`](../../../common/pop_jobs/PrimPlayer_primitive_jobs.txt)
>
> **Parsed swap block**
>
> ```stellaris
> trigger = {
> 	soldier_is_mercenary = yes
> }
> name = mercenary
> desc = mercenary
> icon = mercenary
> weight = 50
> ```
>
> **Civics referenced anywhere in the resolved condition**
>
> - [[Civics/civic_corporate_hired_guns|Asset Protection Specialists]]
> - [[Civics/civic_hired_guns|Hired Guns]]
> - [[Civics/civic_private_militaries|Private Militaries]]
> - [[Civics/civic_private_military_companies|Private Military Companies]]

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
