---
entity_type: "job-variant"
game_id: "transcend"
variant_id: "civilian--transcend"
name: "Transcendant"
aliases:
  - "Transcend"
  - "Transcendant"
base_job: "[[Jobs/civilian|Civilian]]"
related_civic_count: 1
cover: "[[Assets/Icons/Job Variants/civilian--transcend.png]]"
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

# Transcendant

![[Assets/Icons/Job Variants/civilian--transcend.png|112]]

> [!summary] At a glance
> [[Jobs/Variants/civilian--transcend|Transcendant]]

## Base job

[[Jobs/civilian|Civilian]]

## Activation condition

- [[Civics/civic_spiritual_seekers|Spiritual Seekers]]

## Swap priority

Priority weight: **5**

> [!info]- Technical details and source
> **Variant ID:** `civilian--transcend`
>
> **Base job:** `civilian`
>
> **Source:** [`common/pop_jobs/ethic_rebuild_jobs.txt:451-463`](../../../common/pop_jobs/ethic_rebuild_jobs.txt)
>
> **Parsed swap block**
>
> ```stellaris
> trigger = {
> 	exists = owner
> 	owner = {
> 		is_spiritual_seeker_empire = yes
> 	}
> }
> name = transcend
> desc = transcend
> icon = transcend
> building_icon = building_psi_corps
> weight = 5
> ```
>
> **Civics referenced anywhere in the resolved condition**
>
> - [[Civics/civic_spiritual_seekers|Spiritual Seekers]]

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
