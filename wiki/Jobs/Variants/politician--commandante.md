---
entity_type: "job-variant"
game_id: "commandante"
variant_id: "politician--commandante"
name: "Commander"
aliases:
  - "Commandante"
  - "Commander"
base_job: "[[Jobs/politician|Politician]]"
related_civic_count: 5
cover: "[[Assets/Icons/Job Variants/politician--commandante.png]]"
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

# Commander

![[Assets/Icons/Job Variants/politician--commandante.png|112]]

> [!summary] At a glance
> An experienced military officer, either active or honorably discharged.

## Base job

[[Jobs/politician|Politician]]

## Activation condition

- Stratocracy condition

_Linked civics are parts of the complete expression above; an individual civic is not necessarily sufficient on its own._

## Swap priority

Priority weight: **10**

> [!info]- Technical details and source
> **Variant ID:** `politician--commandante`
>
> **Base job:** `politician`
>
> **Source:** [`common/pop_jobs/01_ruler_jobs_EaC.txt:215-223`](../../../common/pop_jobs/01_ruler_jobs_EaC.txt)
>
> **Parsed swap block**
>
> ```stellaris
> trigger = {
> 	politician_is_commandante = yes
> }
> name = commandante
> icon = commandante
> desc = job_commandante_desc
> weight = 10
> ```
>
> **Civics referenced anywhere in the resolved condition**
>
> - [[Civics/civic_citizen_service|Stratocratic Republic]]
> - [[Civics/civic_military_dictatorship|War Lord]]
> - [[Civics/civic_military_dictatorship_corporate|Pirate Lord]]
> - [[Civics/civic_military_junta|Military Council]]
> - [[Civics/civic_stratocracy|Ordered Stratocracy]]

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
