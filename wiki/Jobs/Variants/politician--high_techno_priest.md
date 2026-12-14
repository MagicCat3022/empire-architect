---
entity_type: "job-variant"
game_id: "high_techno_priest"
variant_id: "politician--high_techno_priest"
name: "High Technopriest"
aliases:
  - "High Techno Priest"
  - "High Technopriest"
base_job: "[[Jobs/politician|Politician]]"
related_civic_count: 6
cover: "[[Assets/Icons/Job Variants/politician--high_techno_priest.png]]"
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

# High Technopriest

![[Assets/Icons/Job Variants/politician--high_techno_priest.png|112]]

> [!summary] At a glance
> High Technopriests manage the complex workings of technological ruling systems across the empire, ensuring their continuous function and integration.

## Base job

[[Jobs/politician|Politician]]

## Activation condition

- (High Priest condition **and** ([[Civics/civic_machine_cult|Machine Cult]] **or** [[Civics/civic_machine_cult_machine|Machine Spirit]]))

_Linked civics are parts of the complete expression above; an individual civic is not necessarily sufficient on its own._

## Swap priority

Priority weight: **15**

> [!info]- Technical details and source
> **Variant ID:** `politician--high_techno_priest`
>
> **Base job:** `politician`
>
> **Source:** [`common/pop_jobs/01_ruler_jobs_EaC.txt:233-241`](../../../common/pop_jobs/01_ruler_jobs_EaC.txt)
>
> **Parsed swap block**
>
> ```stellaris
> trigger = {
> 	politician_is_high_techno_priest = yes
> }
> name = high_techno_priest
> icon = techno_priest
> desc = job_high_techno_priest_desc
> weight = 15
> ```
>
> **Civics referenced anywhere in the resolved condition**
>
> - [[Civics/civic_divine_council|Divine Council]]
> - [[Civics/civic_exalted_priesthood|Theocracy]]
> - [[Civics/civic_imperial_cult|Imperial Cult]]
> - [[Civics/civic_machine_cult|Machine Cult]]
> - [[Civics/civic_machine_cult_machine|Machine Spirit]]
> - [[Civics/civic_spiritual_democracy|Theocratic Republic]]

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
