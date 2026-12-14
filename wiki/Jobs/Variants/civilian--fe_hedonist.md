---
entity_type: "job-variant"
game_id: "fe_hedonist"
variant_id: "civilian--fe_hedonist"
name: "Hedonist"
aliases:
  - "Fe Hedonist"
  - "Hedonist"
base_job: "[[Jobs/civilian|Civilian]]"
related_civic_count: 2
cover: "[[Assets/Icons/Job Variants/civilian--fe_hedonist.png]]"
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

# Hedonist

![[Assets/Icons/Job Variants/civilian--fe_hedonist.png|112]]

> [!summary] At a glance
> [[Jobs/Variants/civilian--fe_hedonist|Hedonist]]

## Base job

[[Jobs/civilian|Civilian]]

## Activation condition

- ([[Civics/civic_pleasure_seekers|Pleasure Seekers]] **or** [[Civics/civic_corporate_hedonism|Corporate Hedonism]])

_Linked civics are parts of the complete expression above; an individual civic is not necessarily sufficient on its own._

## Swap priority

Priority weight: **5**

> [!info]- Technical details and source
> **Variant ID:** `civilian--fe_hedonist`
>
> **Base job:** `civilian`
>
> **Source:** [`common/pop_jobs/ethic_rebuild_jobs.txt:440-449`](../../../common/pop_jobs/ethic_rebuild_jobs.txt)
>
> **Parsed swap block**
>
> ```stellaris
> trigger = {
> 	owner? = {
> 		is_pleasure_seeker_empire = yes
> 	}
> }
> name = fe_hedonist
> desc = fe_hedonist
> icon = fe_hedonist
> building_icon = building_holo_theatres
> weight = 5
> ```
>
> **Civics referenced anywhere in the resolved condition**
>
> - [[Civics/civic_corporate_hedonism|Corporate Hedonism]]
> - [[Civics/civic_pleasure_seekers|Pleasure Seekers]]

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
