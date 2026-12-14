---
entity_type: "job-variant"
game_id: "corpse_reader"
variant_id: "bureaucrat--corpse_reader"
name: "Corpse Reader"
aliases:
  - "Corpse Reader"
base_job: "[[Jobs/bureaucrat|Bureaucrat]]"
related_civic_count: 6
cover: "[[Assets/Icons/Job Variants/bureaucrat--corpse_reader.png]]"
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

# Corpse Reader

![[Assets/Icons/Job Variants/bureaucrat--corpse_reader.png|112]]

> [!summary] At a glance
> Corpse Reader

## Base job

[[Jobs/bureaucrat|Bureaucrat]]

## Activation condition

- (Superstitious Beliefs Empire condition **and** Death Cult Empire condition **and** not Megacorp)

_Linked civics are parts of the complete expression above; an individual civic is not necessarily sufficient on its own._

## Swap priority

Priority weight: **500**

> [!info]- Technical details and source
> **Variant ID:** `bureaucrat--corpse_reader`
>
> **Base job:** `bureaucrat`
>
> **Source:** [`common/pop_jobs/02_specialist_jobs_EaC.txt:1689-1699`](../../../common/pop_jobs/02_specialist_jobs_EaC.txt)
>
> **Parsed swap block**
>
> ```stellaris
> trigger = {
> 	bureaucrat_is_corpse_reader = yes
> }
> name = corpse_reader
> desc = corpse_reader
> icon = death_priest
> building_icon = building_temple
> condition_string = SPECIALIST_JOB_TRIGGER
> weight = 500
> ```
>
> **Civics referenced anywhere in the resolved condition**
>
> - [[Civics/civic_corporate_superstitious_beliefs|Fortune Enterprise]]
> - [[Civics/civic_death_cult|Death Cult]]
> - [[Civics/civic_death_cult_corporate|Corporate Death Cult]]
> - [[Civics/civic_hive_superstitious_beliefs|Zodiac Nexus]]
> - [[Civics/civic_machine_superstitious_beliefs|Pattern Finders]]
> - [[Civics/civic_superstitious_beliefs|Superstitious Beliefs]]

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
