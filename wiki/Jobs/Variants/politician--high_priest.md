---
entity_type: "job-variant"
game_id: "high_priest"
variant_id: "politician--high_priest"
name: "High Priest"
aliases:
  - "High Priest"
base_job: "[[Jobs/politician|Politician]]"
related_civic_count: 4
cover: "[[Assets/Icons/Job Variants/politician--high_priest.png]]"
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

# High Priest

![[Assets/Icons/Job Variants/politician--high_priest.png|112]]

> [!summary] At a glance
> To whom do guides turn when they themselves seek guidance? Another, more experienced guide.
>
> ! Job requires Spiritualist

## Base job

[[Jobs/politician|Politician]]

## Activation condition

- ((Theocracy condition **or** (Dictatorial **and** Transcendent Authority condition)) **or** Citadel of Faith)

_Linked civics are parts of the complete expression above; an individual civic is not necessarily sufficient on its own._

## Swap priority

Priority weight: **10**

> [!info]- Technical details and source
> **Variant ID:** `politician--high_priest`
>
> **Base job:** `politician`
>
> **Source:** [`common/pop_jobs/01_ruler_jobs_EaC.txt:49-57`](../../../common/pop_jobs/01_ruler_jobs_EaC.txt)
>
> **Parsed swap block**
>
> ```stellaris
> trigger = {
> 	politician_is_high_priest = yes
> }
> name = high_priest
> icon = high_priest
> desc = job_high_priest_desc
> weight = 10
> ```
>
> **Civics referenced anywhere in the resolved condition**
>
> - [[Civics/civic_divine_council|Divine Council]]
> - [[Civics/civic_exalted_priesthood|Theocracy]]
> - [[Civics/civic_imperial_cult|Imperial Cult]]
> - [[Civics/civic_spiritual_democracy|Theocratic Republic]]

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
