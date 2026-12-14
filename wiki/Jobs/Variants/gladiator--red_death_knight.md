---
entity_type: "job-variant"
game_id: "red_death_knight"
variant_id: "gladiator--red_death_knight"
name: "Red Death Knight"
aliases:
  - "Red Death Knight"
base_job: "[[Jobs/gladiator|Gladiator]]"
related_civic_count: 3
cover: "[[Assets/Icons/Job Variants/gladiator--red_death_knight.png]]"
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

# Red Death Knight

![[Assets/Icons/Job Variants/gladiator--red_death_knight.png|112]]

> [!summary] At a glance
> [[Jobs/Variants/gladiator--red_death_knight|Red Death Knight]]

## Base job

[[Jobs/gladiator|Gladiator]]

## Activation condition

- (Necromancer condition **and** Templar condition)

_Linked civics are parts of the complete expression above; an individual civic is not necessarily sufficient on its own._

## Swap priority

Priority weight: **50**

> [!info]- Technical details and source
> **Variant ID:** `gladiator--red_death_knight`
>
> **Base job:** `gladiator`
>
> **Source:** [`common/pop_jobs/ethic_rebuild_jobs.txt:3642-3652`](../../../common/pop_jobs/ethic_rebuild_jobs.txt)
>
> **Parsed swap block**
>
> ```stellaris
> trigger = {
> 	soldier_is_necromancer = yes
> 	soldier_is_templar = yes
> }
> name = red_death_knight
> desc = red_death_knight
> icon = red_death_knight
> building_icon = building_colosseum
> weight = 50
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
