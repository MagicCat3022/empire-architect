---
entity_type: "job-variant"
game_id: "geoengineer"
variant_id: "engineer--geoengineer"
name: "Geo-Physicist"
aliases:
  - "Geo-Physicist"
  - "Geoengineer"
base_job: "[[Jobs/engineer|Engineer]]"
related_civic_count: 1
cover: "[[Assets/Icons/Job Variants/engineer--geoengineer.png]]"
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

# Geo-Physicist

![[Assets/Icons/Job Variants/engineer--geoengineer.png|112]]

> [!summary] At a glance
> [[Jobs/Variants/engineer--geoengineer|Geo-Physicist]]

## Base job

[[Jobs/engineer|Engineer]]

## Activation condition

- ([[Civics/civic_terraforming|Ecological Engineers]] **and** Has Geo Blocker condition)

## Swap priority

Priority weight: **5**

> [!info]- Technical details and source
> **Variant ID:** `engineer--geoengineer`
>
> **Base job:** `engineer`
>
> **Source:** [`common/pop_jobs/02_specialist_jobs_EaC.txt:609-618`](../../../common/pop_jobs/02_specialist_jobs_EaC.txt)
>
> **Parsed swap block**
>
> ```stellaris
> trigger = {
> 	engineer_is_geoengineer = yes
> }
> name = geoengineer
> desc = geoengineer
> icon = geoengineer
> building_icon = building_research_lab_1
> weight = 5
> ```
>
> **Civics referenced anywhere in the resolved condition**
>
> - [[Civics/civic_terraforming|Ecological Engineers]]

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
