---
entity_type: "job-variant"
game_id: "soldier_pirate"
variant_id: "soldier--soldier_pirate"
name: "Pirate"
aliases:
  - "Pirate"
  - "Soldier Pirate"
base_job: "[[Jobs/soldier|Soldier]]"
related_civic_count: 3
cover: "[[Assets/Icons/Job Variants/soldier--soldier_pirate.png]]"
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

# Pirate

![[Assets/Icons/Job Variants/soldier--soldier_pirate.png|112]]

> [!summary] At a glance
> [[Jobs/Variants/primitive_warrior_2--soldier_pirate|Pirate]]

## Base job

[[Jobs/soldier|Soldier]]

## Activation condition

- Pirate Empire condition

_Linked civics are parts of the complete expression above; an individual civic is not necessarily sufficient on its own._

## Swap priority

Priority weight: **60**

> [!info]- Technical details and source
> **Variant ID:** `soldier--soldier_pirate`
>
> **Base job:** `soldier`
>
> **Source:** [`common/pop_jobs/02_specialist_jobs_EaC.txt:3049-3058`](../../../common/pop_jobs/02_specialist_jobs_EaC.txt)
>
> **Parsed swap block**
>
> ```stellaris
> trigger = {
> 	soldier_is_pirate = yes
> }
> name = soldier_pirate
> desc = soldier_pirate
> icon = soldier_pirate
> weight = 60
> ```
>
> **Civics referenced anywhere in the resolved condition**
>
> - [[Civics/civic_crusader_spirit_corporate|Letters of Marque]]
> - [[Civics/civic_pirate_mercenary_enclave|Pirate Enclave]]
> - [[Civics/civic_void_reavers|Void Reavers]]

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
