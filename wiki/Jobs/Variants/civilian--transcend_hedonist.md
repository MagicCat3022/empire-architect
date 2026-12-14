---
entity_type: "job-variant"
game_id: "transcend_hedonist"
variant_id: "civilian--transcend_hedonist"
name: "Transcendant Hedonist"
aliases:
  - "Transcend Hedonist"
  - "Transcendant Hedonist"
base_job: "[[Jobs/civilian|Civilian]]"
related_civic_count: 3
cover: "[[Assets/Icons/Job Variants/civilian--transcend_hedonist.png]]"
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

# Transcendant Hedonist

![[Assets/Icons/Job Variants/civilian--transcend_hedonist.png|112]]

> [!summary] At a glance
> [[Jobs/Variants/civilian--transcend_hedonist|Transcendant Hedonist]]

## Base job

[[Jobs/civilian|Civilian]]

## Activation condition

- (Spiritual Seeker Empire condition **and** Pleasure Seeker Empire condition)

_Linked civics are parts of the complete expression above; an individual civic is not necessarily sufficient on its own._

## Swap priority

Priority weight: **10**

> [!info]- Technical details and source
> **Variant ID:** `civilian--transcend_hedonist`
>
> **Base job:** `civilian`
>
> **Source:** [`common/pop_jobs/ethic_rebuild_jobs.txt:465-478`](../../../common/pop_jobs/ethic_rebuild_jobs.txt)
>
> **Parsed swap block**
>
> ```stellaris
> trigger = {
> 	exists = owner
> 	owner = {
> 		is_spiritual_seeker_empire = yes
> 		is_pleasure_seeker_empire = yes
> 	}
> }
> name = transcend_hedonist
> desc = transcend_hedonist
> icon = transcend
> building_icon = building_holo_theatres
> weight = 10
> ```
>
> **Civics referenced anywhere in the resolved condition**
>
> - [[Civics/civic_corporate_hedonism|Corporate Hedonism]]
> - [[Civics/civic_pleasure_seekers|Pleasure Seekers]]
> - [[Civics/civic_spiritual_seekers|Spiritual Seekers]]

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
