---
entity_type: "job-variant"
game_id: "noble_merchant"
variant_id: "politician--noble_merchant"
name: "High Magnate"
aliases:
  - "High Magnate"
  - "Noble Merchant"
base_job: "[[Jobs/politician|Politician]]"
related_civic_count: 7
cover: "[[Assets/Icons/Job Variants/politician--noble_merchant.png]]"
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

# High Magnate

![[Assets/Icons/Job Variants/politician--noble_merchant.png|112]]

> [!summary] At a glance
> A influential figure, whose authority stands on both their noble birth and immense riches.

## Base job

[[Jobs/politician|Politician]]

## Activation condition

- (Noble condition **and** Merchant condition)

_Linked civics are parts of the complete expression above; an individual civic is not necessarily sufficient on its own._

## Swap priority

Priority weight: **20**

> [!info]- Technical details and source
> **Variant ID:** `politician--noble_merchant`
>
> **Base job:** `politician`
>
> **Source:** [`common/pop_jobs/01_ruler_jobs_EaC.txt:186-195`](../../../common/pop_jobs/01_ruler_jobs_EaC.txt)
>
> **Parsed swap block**
>
> ```stellaris
> trigger = {
> 	politician_is_noble = yes
> 	politician_is_merchant = yes
> }
> name = noble_merchant
> icon = noble
> desc = job_noble_merchant_desc
> weight = 20
> ```
>
> **Civics referenced anywhere in the resolved condition**
>
> - [[Civics/civic_aristocratic_elite|Patrimonial Aristocracy]]
> - [[Civics/civic_aristocratic_elite_corporate|Patrimonial Aristocracy]]
> - [[Civics/civic_harmonious_hierarchy|Harmonious Hierarchy]]
> - [[Civics/civic_harmonious_hierarchy_corporate|Harmony Between Classes]]
> - [[Civics/civic_heirs_of_the_khan|Heirs of the Khan]]
> - [[Civics/civic_merchant_guilds|Financial Elite]]
> - [[Civics/civic_state_monopoly|Ruthless Capitalism]]

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
