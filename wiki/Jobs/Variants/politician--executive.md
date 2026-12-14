---
entity_type: "job-variant"
game_id: "executive"
variant_id: "politician--executive"
name: "Executive"
aliases:
  - "Executive"
base_job: "[[Jobs/politician|Politician]]"
related_civic_count: 1
cover: "[[Assets/Icons/Job Variants/politician--executive.png]]"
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

# Executive

![[Assets/Icons/Job Variants/politician--executive.png|112]]

> [!summary] At a glance
> Only an executive has the power to drive leading-edge initiatives and synergistically benchmark dynamically conceptualized deliverables.

## Base job

[[Jobs/politician|Politician]]

## Activation condition

- Has Corporate Government condition

## Swap priority

Priority weight: **5**

> [!info]- Technical details and source
> **Variant ID:** `politician--executive`
>
> **Base job:** `politician`
>
> **Source:** [`common/pop_jobs/01_ruler_jobs_EaC.txt:13-21`](../../../common/pop_jobs/01_ruler_jobs_EaC.txt)
>
> **Parsed swap block**
>
> ```stellaris
> trigger = {
> 	politician_is_executive = yes
> }
> name = executive
> icon = executive
> desc = job_executive_desc
> weight = 5
> ```
>
> **Civics referenced anywhere in the resolved condition**
>
> - [[Civics/civic_galactic_sovereign_megacorp|Corporate Sovereign]]

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
