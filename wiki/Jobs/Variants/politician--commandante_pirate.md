---
entity_type: "job-variant"
game_id: "commandante_pirate"
variant_id: "politician--commandante_pirate"
name: "Pirate Captain"
aliases:
  - "Commandante Pirate"
  - "Pirate Captain"
base_job: "[[Jobs/politician|Politician]]"
related_civic_count: 3
cover: "[[Assets/Icons/Job Variants/politician--commandante_pirate.png]]"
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

# Pirate Captain

![[Assets/Icons/Job Variants/politician--commandante_pirate.png|112]]

> [!summary] At a glance
> A pirate captain often doubles as a politician; writing doctrine and negotiating policy for their crew.

## Base job

[[Jobs/politician|Politician]]

## Activation condition

- Pirate Empire condition

_Linked civics are parts of the complete expression above; an individual civic is not necessarily sufficient on its own._

## Swap priority

Priority weight: **15**

> [!info]- Technical details and source
> **Variant ID:** `politician--commandante_pirate`
>
> **Base job:** `politician`
>
> **Source:** [`common/pop_jobs/01_ruler_jobs_EaC.txt:224-232`](../../../common/pop_jobs/01_ruler_jobs_EaC.txt)
>
> **Parsed swap block**
>
> ```stellaris
> trigger = {
> 	politician_is_commandante_pirate = yes
> }
> name = commandante_pirate
> icon = commandante_pirate
> desc = job_commandante_pirate_desc
> weight = 15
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
