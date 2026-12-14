---
entity_type: "job-variant"
game_id: "fire_seer"
variant_id: "bureaucrat--fire_seer"
name: "Fire Seer"
aliases:
  - "Fire Seer"
base_job: "[[Jobs/bureaucrat|Bureaucrat]]"
related_civic_count: 5
cover: "[[Assets/Icons/Job Variants/bureaucrat--fire_seer.png]]"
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

# Fire Seer

![[Assets/Icons/Job Variants/bureaucrat--fire_seer.png|112]]

> [!summary] At a glance
> [[Jobs/Variants/bureaucrat--fire_seer|Fire Seer]]

## Base job

[[Jobs/bureaucrat|Bureaucrat]]

## Activation condition

- (Fire Dancer condition **and** Superstitious Beliefs Empire condition)

_Linked civics are parts of the complete expression above; an individual civic is not necessarily sufficient on its own._

## Swap priority

Priority weight: **450**

> [!info]- Technical details and source
> **Variant ID:** `bureaucrat--fire_seer`
>
> **Base job:** `bureaucrat`
>
> **Source:** [`common/pop_jobs/02_specialist_jobs_EaC.txt:1556-1566`](../../../common/pop_jobs/02_specialist_jobs_EaC.txt)
>
> **Parsed swap block**
>
> ```stellaris
> trigger = {
> 	bureaucrat_is_fire_seer = yes
> }
> name = fire_seer
> desc = fire_seer
> icon = fire_seer
> building_icon = building_temple
> condition_string = SPECIALIST_JOB_TRIGGER
> weight = 450
> ```
>
> **Civics referenced anywhere in the resolved condition**
>
> - [[Civics/civic_corporate_superstitious_beliefs|Fortune Enterprise]]
> - [[Civics/civic_hive_superstitious_beliefs|Zodiac Nexus]]
> - [[Civics/civic_machine_superstitious_beliefs|Pattern Finders]]
> - [[Civics/civic_pyrolatry|Fire Cult]]
> - [[Civics/civic_superstitious_beliefs|Superstitious Beliefs]]

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
