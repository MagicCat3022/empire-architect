---
entity_type: "job-variant"
game_id: "tourist"
variant_id: "civilian--tourist"
name: "Tourist"
aliases:
  - "Tourist"
base_job: "[[Jobs/civilian|Civilian]]"
related_civic_count: 0
cover: "[[Assets/Icons/Job Variants/civilian--tourist.png]]"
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

# Tourist

![[Assets/Icons/Job Variants/civilian--tourist.png|112]]

> [!summary] At a glance
> Citizens embracing the freedom to wander. The colony's indulgences are theirs to explore.

## Base job

[[Jobs/civilian|Civilian]]

## Activation condition

- (Modifier: Resort World **or** Modifier: Resort World Branch Office **or** Modifier: Forever Cruise Port of Call)

## Swap priority

Priority weight: **6**

> [!info]- Technical details and source
> **Variant ID:** `civilian--tourist`
>
> **Base job:** `civilian`
>
> **Source:** [`common/pop_jobs/ethic_rebuild_jobs.txt:424-438`](../../../common/pop_jobs/ethic_rebuild_jobs.txt)
>
> **Parsed swap block**
>
> ```stellaris
> trigger = {
> 	exists = owner
> 	OR = {
> 		has_modifier = resort_colony
> 		has_modifier = resort_colony_branch
> 		has_modifier = forever_cruise_branch
> 	}
> }
> name = tourist
> desc = tourist_desc
> icon = fe_hedonist_tourist
> building_icon = building_amusement_megaplex
> weight = 6
> ```

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
