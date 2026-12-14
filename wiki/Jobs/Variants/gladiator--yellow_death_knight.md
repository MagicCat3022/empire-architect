---
entity_type: "job-variant"
game_id: "yellow_death_knight"
variant_id: "gladiator--yellow_death_knight"
name: "Yellow Death Knight"
aliases:
  - "Yellow Death Knight"
base_job: "[[Jobs/gladiator|Gladiator]]"
related_civic_count: 7
cover: "[[Assets/Icons/Job Variants/gladiator--yellow_death_knight.png]]"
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

# Yellow Death Knight

![[Assets/Icons/Job Variants/gladiator--yellow_death_knight.png|112]]

> [!summary] At a glance
> [[Jobs/Variants/gladiator--yellow_death_knight|Yellow Death Knight]]

## Base job

[[Jobs/gladiator|Gladiator]]

## Activation condition

- (Necromancer condition **and** Mercenary condition **and** Templar condition)

_Linked civics are parts of the complete expression above; an individual civic is not necessarily sufficient on its own._

## Swap priority

Priority weight: **100**

> [!info]- Technical details and source
> **Variant ID:** `gladiator--yellow_death_knight`
>
> **Base job:** `gladiator`
>
> **Source:** [`common/pop_jobs/ethic_rebuild_jobs.txt:3664-3675`](../../../common/pop_jobs/ethic_rebuild_jobs.txt)
>
> **Parsed swap block**
>
> ```stellaris
> trigger = {
> 	soldier_is_necromancer = yes
> 	soldier_is_mercenary = yes
> 	soldier_is_templar = yes
> }
> name = yellow_death_knight
> desc = yellow_death_knight
> icon = yellow_death_knight
> building_icon = building_colosseum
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
> - [[Civics/civic_reanimated_armies|Reanimators]]

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
