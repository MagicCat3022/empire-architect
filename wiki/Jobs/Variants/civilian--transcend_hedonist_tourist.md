---
entity_type: "job-variant"
game_id: "transcend_hedonist_tourist"
variant_id: "civilian--transcend_hedonist_tourist"
name: "Transcend Hedonist Tourist"
aliases:
  - "Transcend Hedonist Tourist"
base_job: "[[Jobs/civilian|Civilian]]"
related_civic_count: 1
cover: "[[Assets/Icons/Job Variants/civilian--transcend_hedonist_tourist.png]]"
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

# Transcend Hedonist Tourist

![[Assets/Icons/Job Variants/civilian--transcend_hedonist_tourist.png|112]]

> [!summary] At a glance
> [[Jobs/Variants/civilian--transcend_hedonist|Transcendant Hedonist]]

## Base job

[[Jobs/civilian|Civilian]]

## Activation condition

- ([[Civics/civic_spiritual_seekers|Spiritual Seekers]] **and** (Modifier: Resort World **or** Modifier: Resort World Branch Office **or** Modifier: Forever Cruise Port of Call))

## Swap priority

Priority weight: **25**

> [!info]- Technical details and source
> **Variant ID:** `civilian--transcend_hedonist_tourist`
>
> **Base job:** `civilian`
>
> **Source:** [`common/pop_jobs/ethic_rebuild_jobs.txt:491-508`](../../../common/pop_jobs/ethic_rebuild_jobs.txt)
>
> **Parsed swap block**
>
> ```stellaris
> trigger = {
> 	exists = owner
> 	owner = {
> 		is_spiritual_seeker_empire = yes
> 	}
> 	planet = {
> 		OR = {
> 			has_modifier = resort_colony
> 			has_modifier = resort_colony_branch
> 			has_modifier = forever_cruise_branch
> 		}
> 	}
> }
> name = transcend_hedonist_tourist
> desc = transcend_hedonist
> icon = fe_hedonist_tourist
> building_icon = building_amusement_megaplex
> weight = 25
> ```
>
> **Civics referenced anywhere in the resolved condition**
>
> - [[Civics/civic_spiritual_seekers|Spiritual Seekers]]

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
