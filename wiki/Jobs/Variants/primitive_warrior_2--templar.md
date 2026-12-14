---
entity_type: "job-variant"
game_id: "templar"
variant_id: "primitive_warrior_2--templar"
name: "Templar"
aliases:
  - "Templar"
base_job: "[[Jobs/primitive_warrior_2|Soldier]]"
related_civic_count: 2
cover: "[[Assets/Icons/Job Variants/primitive_warrior_2--templar.png]]"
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

# Templar

![[Assets/Icons/Job Variants/primitive_warrior_2--templar.png|112]]

> [!summary] At a glance
> [[Jobs/Variants/primitive_warrior_2--templar|Templar]]

## Base job

[[Jobs/primitive_warrior_2|Soldier]]

## Activation condition

- ([[Civics/civic_defenders_faith|Militant Zealots]] **or** [[Civics/civic_crusader_spirit|Crusader Spirit]])

_Linked civics are parts of the complete expression above; an individual civic is not necessarily sufficient on its own._

## Swap priority

Priority weight: **50**

> [!info]- Technical details and source
> **Variant ID:** `primitive_warrior_2--templar`
>
> **Base job:** `primitive_warrior_2`
>
> **Source:** [`common/pop_jobs/PrimPlayer_primitive_jobs.txt:2203-2211`](../../../common/pop_jobs/PrimPlayer_primitive_jobs.txt)
>
> **Parsed swap block**
>
> ```stellaris
> trigger = {
> 	soldier_is_templar = yes
> }
> name = templar
> desc = templar
> icon = templar
> weight = 50
> ```
>
> **Civics referenced anywhere in the resolved condition**
>
> - [[Civics/civic_crusader_spirit|Crusader Spirit]]
> - [[Civics/civic_defenders_faith|Militant Zealots]]

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
