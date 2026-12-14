---
entity_type: "job-variant"
game_id: "ashbroker"
variant_id: "politician--ashbroker"
name: "Ashbroker"
aliases:
  - "Ashbroker"
base_job: "[[Jobs/politician|Politician]]"
related_civic_count: 3
cover: "[[Assets/Icons/Job Variants/politician--ashbroker.png]]"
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

# Ashbroker

![[Assets/Icons/Job Variants/politician--ashbroker.png|112]]

> [!summary] At a glance
> Where fire consumes, Ashbrokers thrive. These profiteers of ruin are skilled in turning devastation into opportunity and ashes into assets.

## Base job

[[Jobs/politician|Politician]]

## Activation condition

- (Fire Oracle condition **and** Merchant condition)

_Linked civics are parts of the complete expression above; an individual civic is not necessarily sufficient on its own._

## Swap priority

Priority weight: **26**

> [!info]- Technical details and source
> **Variant ID:** `politician--ashbroker`
>
> **Base job:** `politician`
>
> **Source:** [`common/pop_jobs/01_ruler_jobs_EaC.txt:103-111`](../../../common/pop_jobs/01_ruler_jobs_EaC.txt)
>
> **Parsed swap block**
>
> ```stellaris
> trigger = {
> 	politician_is_ashbroker = yes
> }
> name = ashbroker
> icon = ashbroker
> desc = job_ashbroker_desc
> weight = 26
> ```
>
> **Civics referenced anywhere in the resolved condition**
>
> - [[Civics/civic_merchant_guilds|Financial Elite]]
> - [[Civics/civic_pyrolatry|Fire Cult]]
> - [[Civics/civic_state_monopoly|Ruthless Capitalism]]

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
