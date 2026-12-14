---
entity_type: "job-variant"
game_id: "templar_pirate"
variant_id: "primitive_warrior_2--templar_pirate"
name: "Pirate Knight"
aliases:
  - "Pirate Knight"
  - "Templar Pirate"
base_job: "[[Jobs/primitive_warrior_2|Soldier]]"
related_civic_count: 5
cover: "[[Assets/Icons/Job Variants/primitive_warrior_2--templar_pirate.png]]"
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

# Pirate Knight

![[Assets/Icons/Job Variants/primitive_warrior_2--templar_pirate.png|112]]

> [!summary] At a glance
> [[Jobs/Variants/primitive_warrior_2--templar_pirate|Pirate Knight]]

## Base job

[[Jobs/primitive_warrior_2|Soldier]]

## Activation condition

- (Pirate condition **and** Templar condition)

_Linked civics are parts of the complete expression above; an individual civic is not necessarily sufficient on its own._

## Swap priority

Priority weight: **75**

> [!info]- Technical details and source
> **Variant ID:** `primitive_warrior_2--templar_pirate`
>
> **Base job:** `primitive_warrior_2`
>
> **Source:** [`common/pop_jobs/PrimPlayer_primitive_jobs.txt:2289-2298`](../../../common/pop_jobs/PrimPlayer_primitive_jobs.txt)
>
> **Parsed swap block**
>
> ```stellaris
> trigger = {
> 	soldier_is_pirate = yes
> 	soldier_is_templar = yes
> }
> name = templar_pirate
> desc = templar_pirate
> icon = templar_pirate
> weight = 75
> ```
>
> **Civics referenced anywhere in the resolved condition**
>
> - [[Civics/civic_crusader_spirit|Crusader Spirit]]
> - [[Civics/civic_crusader_spirit_corporate|Letters of Marque]]
> - [[Civics/civic_defenders_faith|Militant Zealots]]
> - [[Civics/civic_pirate_mercenary_enclave|Pirate Enclave]]
> - [[Civics/civic_void_reavers|Void Reavers]]

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
