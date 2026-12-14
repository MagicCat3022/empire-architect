---
entity_type: "job-variant"
game_id: "grey_paladin_pirate"
variant_id: "primitive_warrior_2--grey_paladin_pirate"
name: "Dread Privateer Knight"
aliases:
  - "Dread Privateer Knight"
  - "Grey Paladin Pirate"
base_job: "[[Jobs/primitive_warrior_2|Soldier]]"
related_civic_count: 10
cover: "[[Assets/Icons/Job Variants/primitive_warrior_2--grey_paladin_pirate.png]]"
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

# Dread Privateer Knight

![[Assets/Icons/Job Variants/primitive_warrior_2--grey_paladin_pirate.png|112]]

> [!summary] At a glance
> [[Jobs/Variants/primitive_warrior_2--grey_paladin_pirate|Dread Privateer Knight]]

## Base job

[[Jobs/primitive_warrior_2|Soldier]]

## Activation condition

- (Pirate condition **and** Necromancer condition **and** Mercenary condition **and** Templar condition)

_Linked civics are parts of the complete expression above; an individual civic is not necessarily sufficient on its own._

## Swap priority

Priority weight: **175**

> [!info]- Technical details and source
> **Variant ID:** `primitive_warrior_2--grey_paladin_pirate`
>
> **Base job:** `primitive_warrior_2`
>
> **Source:** [`common/pop_jobs/PrimPlayer_primitive_jobs.txt:2334-2346`](../../../common/pop_jobs/PrimPlayer_primitive_jobs.txt)
>
> **Parsed swap block**
>
> ```stellaris
> trigger = {
> 	soldier_is_pirate = yes
> 	soldier_is_necromancer = yes
> 	soldier_is_mercenary = yes
> 	soldier_is_templar = yes
> }
> name = grey_paladin_pirate
> desc = grey_paladin_pirate
> icon = templar
> building_icon = building_dread_encampment
> weight = 175
> ```
>
> **Civics referenced anywhere in the resolved condition**
>
> - [[Civics/civic_corporate_hired_guns|Asset Protection Specialists]]
> - [[Civics/civic_crusader_spirit|Crusader Spirit]]
> - [[Civics/civic_crusader_spirit_corporate|Letters of Marque]]
> - [[Civics/civic_defenders_faith|Militant Zealots]]
> - [[Civics/civic_hired_guns|Hired Guns]]
> - [[Civics/civic_pirate_mercenary_enclave|Pirate Enclave]]
> - [[Civics/civic_private_militaries|Private Militaries]]
> - [[Civics/civic_private_military_companies|Private Military Companies]]
> - [[Civics/civic_reanimated_armies|Reanimators]]
> - [[Civics/civic_void_reavers|Void Reavers]]

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
