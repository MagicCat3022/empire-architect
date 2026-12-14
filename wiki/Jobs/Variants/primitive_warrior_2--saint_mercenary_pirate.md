---
entity_type: "job-variant"
game_id: "saint_mercenary_pirate"
variant_id: "primitive_warrior_2--saint_mercenary_pirate"
name: "Privateer Paladin"
aliases:
  - "Privateer Paladin"
  - "Saint Mercenary Pirate"
base_job: "[[Jobs/primitive_warrior_2|Soldier]]"
related_civic_count: 9
cover: "[[Assets/Icons/Job Variants/primitive_warrior_2--saint_mercenary_pirate.png]]"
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

# Privateer Paladin

![[Assets/Icons/Job Variants/primitive_warrior_2--saint_mercenary_pirate.png|112]]

> [!summary] At a glance
> [[Jobs/Variants/primitive_warrior_2--saint_mercenary_pirate|Privateer Paladin]]

## Base job

[[Jobs/primitive_warrior_2|Soldier]]

## Activation condition

- (Pirate condition **and** Mercenary condition **and** Templar condition)

_Linked civics are parts of the complete expression above; an individual civic is not necessarily sufficient on its own._

## Swap priority

Priority weight: **125**

> [!info]- Technical details and source
> **Variant ID:** `primitive_warrior_2--saint_mercenary_pirate`
>
> **Base job:** `primitive_warrior_2`
>
> **Source:** [`common/pop_jobs/PrimPlayer_primitive_jobs.txt:2323-2333`](../../../common/pop_jobs/PrimPlayer_primitive_jobs.txt)
>
> **Parsed swap block**
>
> ```stellaris
> trigger = {
> 	soldier_is_pirate = yes
> 	soldier_is_mercenary = yes
> 	soldier_is_templar = yes
> }
> name = saint_mercenary_pirate
> desc = saint_mercenary_pirate
> icon = templar
> weight = 125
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
> - [[Civics/civic_void_reavers|Void Reavers]]

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
