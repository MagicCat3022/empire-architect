---
entity_type: "job-variant"
game_id: "sacred_noble"
variant_id: "politician--sacred_noble"
name: "Sacred Noble"
aliases:
  - "Sacred Noble"
base_job: "[[Jobs/politician|Politician]]"
related_civic_count: 9
cover: "[[Assets/Icons/Job Variants/politician--sacred_noble.png]]"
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

# Sacred Noble

![[Assets/Icons/Job Variants/politician--sacred_noble.png|112]]

> [!summary] At a glance
> Divinity by Inheritance is the way. Inheritance by Divinity is the means. Thus we are blessed with nobility.

## Base job

[[Jobs/politician|Politician]]

## Activation condition

- (Noble condition **and** High Priest condition)

_Linked civics are parts of the complete expression above; an individual civic is not necessarily sufficient on its own._

## Swap priority

Priority weight: **20**

> [!info]- Technical details and source
> **Variant ID:** `politician--sacred_noble`
>
> **Base job:** `politician`
>
> **Source:** [`common/pop_jobs/01_ruler_jobs_EaC.txt:140-149`](../../../common/pop_jobs/01_ruler_jobs_EaC.txt)
>
> **Parsed swap block**
>
> ```stellaris
> trigger = {
> 	politician_is_noble = yes
> 	politician_is_high_priest = yes
> }
> name = sacred_noble
> icon = noble
> desc = job_sacred_noble_desc
> weight = 20
> ```
>
> **Civics referenced anywhere in the resolved condition**
>
> - [[Civics/civic_aristocratic_elite|Patrimonial Aristocracy]]
> - [[Civics/civic_aristocratic_elite_corporate|Patrimonial Aristocracy]]
> - [[Civics/civic_divine_council|Divine Council]]
> - [[Civics/civic_exalted_priesthood|Theocracy]]
> - [[Civics/civic_harmonious_hierarchy|Harmonious Hierarchy]]
> - [[Civics/civic_harmonious_hierarchy_corporate|Harmony Between Classes]]
> - [[Civics/civic_heirs_of_the_khan|Heirs of the Khan]]
> - [[Civics/civic_imperial_cult|Imperial Cult]]
> - [[Civics/civic_spiritual_democracy|Theocratic Republic]]

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
