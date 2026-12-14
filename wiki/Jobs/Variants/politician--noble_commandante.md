---
entity_type: "job-variant"
game_id: "noble_commandante"
variant_id: "politician--noble_commandante"
name: "Noble Commander"
aliases:
  - "Noble Commandante"
  - "Noble Commander"
base_job: "[[Jobs/politician|Politician]]"
related_civic_count: 10
cover: "[[Assets/Icons/Job Variants/politician--noble_commandante.png]]"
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

# Noble Commander

![[Assets/Icons/Job Variants/politician--noble_commandante.png|112]]

> [!summary] At a glance
> A high-ranking military officer of noble lineage, whose command is backed by both aristocratic influence and deep tactical knowledge.

## Base job

[[Jobs/politician|Politician]]

## Activation condition

- (Noble condition **and** Commandante condition)

_Linked civics are parts of the complete expression above; an individual civic is not necessarily sufficient on its own._

## Swap priority

Priority weight: **23**

> [!info]- Technical details and source
> **Variant ID:** `politician--noble_commandante`
>
> **Base job:** `politician`
>
> **Source:** [`common/pop_jobs/01_ruler_jobs_EaC.txt:252-261`](../../../common/pop_jobs/01_ruler_jobs_EaC.txt)
>
> **Parsed swap block**
>
> ```stellaris
> trigger = {
> 	politician_is_noble = yes
> 	politician_is_commandante = yes
> }
> name = noble_commandante
> icon = noble
> desc = job_noble_commandante_desc
> weight = 23
> ```
>
> **Civics referenced anywhere in the resolved condition**
>
> - [[Civics/civic_aristocratic_elite|Patrimonial Aristocracy]]
> - [[Civics/civic_aristocratic_elite_corporate|Patrimonial Aristocracy]]
> - [[Civics/civic_citizen_service|Stratocratic Republic]]
> - [[Civics/civic_harmonious_hierarchy|Harmonious Hierarchy]]
> - [[Civics/civic_harmonious_hierarchy_corporate|Harmony Between Classes]]
> - [[Civics/civic_heirs_of_the_khan|Heirs of the Khan]]
> - [[Civics/civic_military_dictatorship|War Lord]]
> - [[Civics/civic_military_dictatorship_corporate|Pirate Lord]]
> - [[Civics/civic_military_junta|Military Council]]
> - [[Civics/civic_stratocracy|Ordered Stratocracy]]

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
