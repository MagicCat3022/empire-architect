---
entity_type: "job-variant"
game_id: "mercenary"
variant_id: "soldier--mercenary"
name: "Mercenary"
aliases:
  - "Mercenary"
base_job: "[[Jobs/soldier|Soldier]]"
related_civic_count: 4
cover: "[[Assets/Icons/Job Variants/soldier--mercenary.png]]"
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

![[Assets/Icons/Job Variants/soldier--mercenary.png|112]]

> [!summary] At a glance
> [[Jobs/Variants/primitive_warrior_2--mercenary|Mercenary]]

## Base job

[[Jobs/soldier|Soldier]]

## Activation condition

- (not Gestalt **and** ([[Civics/civic_private_militaries|Private Militaries]] **or** [[Civics/civic_private_military_companies|Private Military Companies]] **or** [[Civics/civic_hired_guns|Hired Guns]] **or** [[Civics/civic_corporate_hired_guns|Asset Protection Specialists]]))

_Linked civics are parts of the complete expression above; an individual civic is not necessarily sufficient on its own._

## Swap priority

Priority weight: **50**

> [!info]- Technical details and source
> **Variant ID:** `soldier--mercenary`
>
> **Base job:** `soldier`
>
> **Source:** [`common/pop_jobs/02_specialist_jobs_EaC.txt:2984-2992`](../../../common/pop_jobs/02_specialist_jobs_EaC.txt)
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
