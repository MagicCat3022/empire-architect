---
entity_type: "job-variant"
game_id: "superstitious_beliefs_priest"
variant_id: "bureaucrat--superstitious_beliefs_priest"
name: "Spirit Medium"
aliases:
  - "Spirit Medium"
  - "Superstitious Beliefs Priest"
base_job: "[[Jobs/bureaucrat|Bureaucrat]]"
related_civic_count: 4
cover: "[[Assets/Icons/Job Variants/bureaucrat--superstitious_beliefs_priest.png]]"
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

# Spirit Medium

![[Assets/Icons/Job Variants/bureaucrat--superstitious_beliefs_priest.png|112]]

> [!summary] At a glance
> [[Jobs/Variants/bureaucrat--superstitious_beliefs_priest|Spirit Medium]]

## Base job

[[Jobs/bureaucrat|Bureaucrat]]

## Activation condition

- (Superstitious Beliefs Empire condition **and** not Death Cult Empire **and** not Megacorp)

_Linked civics are parts of the complete expression above; an individual civic is not necessarily sufficient on its own._

## Swap priority

Priority weight: **400**

> [!info]- Technical details and source
> **Variant ID:** `bureaucrat--superstitious_beliefs_priest`
>
> **Base job:** `bureaucrat`
>
> **Source:** [`common/pop_jobs/02_specialist_jobs_EaC.txt:1656-1666`](../../../common/pop_jobs/02_specialist_jobs_EaC.txt)
>
> **Parsed swap block**
>
> ```stellaris
> trigger = {
> 	bureaucrat_is_superstitious_beliefs_priest = yes
> }
> name = superstitious_beliefs_priest
> desc = superstitious_beliefs_priest
> icon = superstitious_beliefs_priest
> building_icon = building_temple
> condition_string = SPECIALIST_JOB_TRIGGER
> weight = 400
> ```
>
> **Civics referenced anywhere in the resolved condition**
>
> - [[Civics/civic_corporate_superstitious_beliefs|Fortune Enterprise]]
> - [[Civics/civic_hive_superstitious_beliefs|Zodiac Nexus]]
> - [[Civics/civic_machine_superstitious_beliefs|Pattern Finders]]
> - [[Civics/civic_superstitious_beliefs|Superstitious Beliefs]]

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
