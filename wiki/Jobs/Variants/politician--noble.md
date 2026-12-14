---
entity_type: "job-variant"
game_id: "noble"
variant_id: "politician--noble"
name: "Noble"
aliases:
  - "Noble"
base_job: "[[Jobs/politician|Politician]]"
related_civic_count: 5
cover: "[[Assets/Icons/Job Variants/politician--noble.png]]"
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

# Noble

![[Assets/Icons/Job Variants/politician--noble.png|112]]

> [!summary] At a glance
> Heavy is the burden of the nobility, whose birthright is to rule over their unwashed lessers. Luckily, there are a few financial advantages to the position.

## Base job

[[Jobs/politician|Politician]]

## Activation condition

- ([[Civics/civic_aristocratic_elite|Patrimonial Aristocracy]] **or** [[Civics/civic_aristocratic_elite_corporate|Patrimonial Aristocracy]] **or** [[Civics/civic_harmonious_hierarchy|Harmonious Hierarchy]] **or** [[Civics/civic_harmonious_hierarchy_corporate|Harmony Between Classes]] **or** Heirs of the Khan **or** Civic: [[Civics/PrimPlayer_civic_heirs_of_the_khan|Heirs of the Khan]] **or** [[Civics/civic_heirs_of_the_khan|Heirs of the Khan]])

_Linked civics are parts of the complete expression above; an individual civic is not necessarily sufficient on its own._

## Swap priority

Priority weight: **10**

> [!info]- Technical details and source
> **Variant ID:** `politician--noble`
>
> **Base job:** `politician`
>
> **Source:** [`common/pop_jobs/01_ruler_jobs_EaC.txt:31-39`](../../../common/pop_jobs/01_ruler_jobs_EaC.txt)
>
> **Parsed swap block**
>
> ```stellaris
> trigger = {
> 	politician_is_noble = yes
> }
> name = noble
> icon = noble
> desc = job_noble_desc
> weight = 10
> ```
>
> **Civics referenced anywhere in the resolved condition**
>
> - [[Civics/civic_aristocratic_elite|Patrimonial Aristocracy]]
> - [[Civics/civic_aristocratic_elite_corporate|Patrimonial Aristocracy]]
> - [[Civics/civic_harmonious_hierarchy|Harmonious Hierarchy]]
> - [[Civics/civic_harmonious_hierarchy_corporate|Harmony Between Classes]]
> - [[Civics/civic_heirs_of_the_khan|Heirs of the Khan]]

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
