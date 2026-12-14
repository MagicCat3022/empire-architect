---
entity_type: "job-variant"
game_id: "necromancer_pirate"
variant_id: "soldier--necromancer_pirate"
name: "Dread Pirate"
aliases:
  - "Dread Pirate"
  - "Necromancer Pirate"
base_job: "[[Jobs/soldier|Soldier]]"
related_civic_count: 4
cover: "[[Assets/Icons/Job Variants/soldier--necromancer_pirate.png]]"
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

# Dread Pirate

![[Assets/Icons/Job Variants/soldier--necromancer_pirate.png|112]]

> [!summary] At a glance
> [[Jobs/Variants/primitive_warrior_2--necromancer_pirate|Dread Pirate]]

## Base job

[[Jobs/soldier|Soldier]]

## Activation condition

- (Pirate condition **and** Necromancer condition)

_Linked civics are parts of the complete expression above; an individual civic is not necessarily sufficient on its own._

## Swap priority

Priority weight: **100**

> [!info]- Technical details and source
> **Variant ID:** `soldier--necromancer_pirate`
>
> **Base job:** `soldier`
>
> **Source:** [`common/pop_jobs/02_specialist_jobs_EaC.txt:3059-3068`](../../../common/pop_jobs/02_specialist_jobs_EaC.txt)
>
> **Parsed swap block**
>
> ```stellaris
> trigger = {
> 	soldier_is_pirate = yes
> 	soldier_is_necromancer = yes
> }
> name = necromancer_pirate
> desc = necromancer_pirate
> icon = necromancer_pirate
> weight = 100
> ```
>
> **Civics referenced anywhere in the resolved condition**
>
> - [[Civics/civic_crusader_spirit_corporate|Letters of Marque]]
> - [[Civics/civic_pirate_mercenary_enclave|Pirate Enclave]]
> - [[Civics/civic_reanimated_armies|Reanimators]]
> - [[Civics/civic_void_reavers|Void Reavers]]

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
