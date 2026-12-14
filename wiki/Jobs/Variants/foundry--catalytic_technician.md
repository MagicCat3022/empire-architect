---
entity_type: "job-variant"
game_id: "catalytic_technician"
variant_id: "foundry--catalytic_technician"
name: "Catalytic Technician"
aliases:
  - "Catalytic Technician"
base_job: "[[Jobs/foundry|Metallurgist]]"
related_civic_count: 4
cover: "[[Assets/Icons/Job Variants/foundry--catalytic_technician.png]]"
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

# Catalytic Technician

![[Assets/Icons/Job Variants/foundry--catalytic_technician.png|112]]

> [!summary] At a glance
> Highly trained workers are needed to turn raw organic matter into durable alloys necessary for advanced construction.

## Base job

[[Jobs/foundry|Metallurgist]]

## Activation condition

- Catalytic Empire condition

_Linked civics are parts of the complete expression above; an individual civic is not necessarily sufficient on its own._

## Swap priority

Priority weight: **5**

> [!info]- Technical details and source
> **Variant ID:** `foundry--catalytic_technician`
>
> **Base job:** `foundry`
>
> **Source:** [`common/pop_jobs/02_specialist_jobs_EaC.txt:2468-2475`](../../../common/pop_jobs/02_specialist_jobs_EaC.txt)
>
> **Parsed swap block**
>
> ```stellaris
> trigger = {
> 	industrial_jobs_are_catalytic_trigger = yes
> }
> name = catalytic_technician
> desc = job_catalytic_technician_desc
> weight = 5
> ```
>
> **Civics referenced anywhere in the resolved condition**
>
> - [[Civics/civic_catalytic_processing|Catalytic Processing]]
> - [[Civics/civic_corporate_catalytic_processing|Catalytic Recyclers]]
> - [[Civics/civic_hive_catalytic_processing|Organic Reprocessing]]
> - [[Civics/civic_machine_catalytic_processing|Organic Retrofitting]]

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
