---
entity_type: "job-variant"
game_id: "death_seller"
variant_id: "gladiator--death_seller"
name: "Death Seller"
aliases:
  - "Death Seller"
base_job: "[[Jobs/gladiator|Gladiator]]"
related_civic_count: 5
cover: "[[Assets/Icons/Job Variants/gladiator--death_seller.png]]"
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

# Death Seller

![[Assets/Icons/Job Variants/gladiator--death_seller.png|112]]

> [!summary] At a glance
> [[Jobs/Variants/gladiator--death_seller|Death Seller]]

## Base job

[[Jobs/gladiator|Gladiator]]

## Activation condition

- (Necromancer condition **and** Mercenary condition)

_Linked civics are parts of the complete expression above; an individual civic is not necessarily sufficient on its own._

## Swap priority

Priority weight: **50**

> [!info]- Technical details and source
> **Variant ID:** `gladiator--death_seller`
>
> **Base job:** `gladiator`
>
> **Source:** [`common/pop_jobs/ethic_rebuild_jobs.txt:3653-3663`](../../../common/pop_jobs/ethic_rebuild_jobs.txt)
>
> **Parsed swap block**
>
> ```stellaris
> trigger = {
> 	soldier_is_necromancer = yes
> 	soldier_is_mercenary = yes
> }
> name = death_seller
> desc = death_seller
> icon = death_seller
> building_icon = building_colosseum
> weight = 50
> ```
>
> **Civics referenced anywhere in the resolved condition**
>
> - [[Civics/civic_corporate_hired_guns|Asset Protection Specialists]]
> - [[Civics/civic_hired_guns|Hired Guns]]
> - [[Civics/civic_private_militaries|Private Militaries]]
> - [[Civics/civic_private_military_companies|Private Military Companies]]
> - [[Civics/civic_reanimated_armies|Reanimators]]

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
