---
entity_type: "job-variant"
game_id: "holy_gladiator"
variant_id: "gladiator--holy_gladiator"
name: "Holy Gladiator"
aliases:
  - "Holy Gladiator"
base_job: "[[Jobs/gladiator|Gladiator]]"
related_civic_count: 2
cover: "[[Assets/Icons/Job Variants/gladiator--holy_gladiator.png]]"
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

# Holy Gladiator

![[Assets/Icons/Job Variants/gladiator--holy_gladiator.png|112]]

> [!summary] At a glance
> [[Jobs/Variants/gladiator--holy_gladiator|Holy Gladiator]]

## Base job

[[Jobs/gladiator|Gladiator]]

## Activation condition

- ([[Civics/civic_defenders_faith|Militant Zealots]] **or** [[Civics/civic_crusader_spirit|Crusader Spirit]])

_Linked civics are parts of the complete expression above; an individual civic is not necessarily sufficient on its own._

## Swap priority

Priority weight: **25**

> [!info]- Technical details and source
> **Variant ID:** `gladiator--holy_gladiator`
>
> **Base job:** `gladiator`
>
> **Source:** [`common/pop_jobs/ethic_rebuild_jobs.txt:3621-3630`](../../../common/pop_jobs/ethic_rebuild_jobs.txt)
>
> **Parsed swap block**
>
> ```stellaris
> trigger = {
> 	soldier_is_templar = yes
> }
> name = holy_gladiator
> desc = holy_gladiator
> icon = holy_gladiator
> building_icon = building_colosseum
> weight = 25
> ```
>
> **Civics referenced anywhere in the resolved condition**
>
> - [[Civics/civic_crusader_spirit|Crusader Spirit]]
> - [[Civics/civic_defenders_faith|Militant Zealots]]

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
