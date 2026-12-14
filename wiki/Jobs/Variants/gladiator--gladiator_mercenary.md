---
entity_type: "job-variant"
game_id: "gladiator_mercenary"
variant_id: "gladiator--gladiator_mercenary"
name: "Gladiator Mercenary"
aliases:
  - "Gladiator Mercenary"
base_job: "[[Jobs/gladiator|Gladiator]]"
related_civic_count: 4
cover: "[[Assets/Icons/Job Variants/gladiator--gladiator_mercenary.png]]"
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

# Gladiator Mercenary

![[Assets/Icons/Job Variants/gladiator--gladiator_mercenary.png|112]]

> [!summary] At a glance
> [[Jobs/Variants/gladiator--gladiator_mercenary|Gladiator Mercenary]]

## Base job

[[Jobs/gladiator|Gladiator]]

## Activation condition

- (not Gestalt **and** ([[Civics/civic_private_militaries|Private Militaries]] **or** [[Civics/civic_private_military_companies|Private Military Companies]] **or** [[Civics/civic_hired_guns|Hired Guns]] **or** [[Civics/civic_corporate_hired_guns|Asset Protection Specialists]]))

_Linked civics are parts of the complete expression above; an individual civic is not necessarily sufficient on its own._

## Swap priority

Priority weight: **25**

> [!info]- Technical details and source
> **Variant ID:** `gladiator--gladiator_mercenary`
>
> **Base job:** `gladiator`
>
> **Source:** [`common/pop_jobs/ethic_rebuild_jobs.txt:3601-3610`](../../../common/pop_jobs/ethic_rebuild_jobs.txt)
>
> **Parsed swap block**
>
> ```stellaris
> trigger = {
> 	soldier_is_mercenary = yes
> }
> name = gladiator_mercenary
> desc = gladiator_mercenary
> icon = gladiator_mercenary
> building_icon = building_colosseum
> weight = 25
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
