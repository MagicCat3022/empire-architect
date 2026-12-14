---
entity_type: "job-variant"
game_id: "independent_paladin"
variant_id: "gladiator--independent_paladin"
name: "Independent Paladins"
aliases:
  - "Independent Paladin"
  - "Independent Paladins"
base_job: "[[Jobs/gladiator|Gladiator]]"
related_civic_count: 6
cover: "[[Assets/Icons/Job Variants/gladiator--independent_paladin.png]]"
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

# Independent Paladins

![[Assets/Icons/Job Variants/gladiator--independent_paladin.png|112]]

> [!summary] At a glance
> [[Jobs/Variants/gladiator--independent_paladin|Independent Paladins]]

## Base job

[[Jobs/gladiator|Gladiator]]

## Activation condition

- (Mercenary condition **and** Templar condition)

_Linked civics are parts of the complete expression above; an individual civic is not necessarily sufficient on its own._

## Swap priority

Priority weight: **50**

> [!info]- Technical details and source
> **Variant ID:** `gladiator--independent_paladin`
>
> **Base job:** `gladiator`
>
> **Source:** [`common/pop_jobs/ethic_rebuild_jobs.txt:3631-3641`](../../../common/pop_jobs/ethic_rebuild_jobs.txt)
>
> **Parsed swap block**
>
> ```stellaris
> trigger = {
> 	soldier_is_mercenary = yes
> 	soldier_is_templar = yes
> }
> name = independent_paladin
> desc = independent_paladin
> icon = independent_paladin
> building_icon = building_colosseum
> weight = 50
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
