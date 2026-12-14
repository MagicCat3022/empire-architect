---
entity_type: "job-variant"
game_id: "corpse_broker"
variant_id: "bureaucrat--corpse_broker"
name: "Corpse Broker"
aliases:
  - "Corpse Broker"
base_job: "[[Jobs/bureaucrat|Bureaucrat]]"
related_civic_count: 6
cover: "[[Assets/Icons/Job Variants/bureaucrat--corpse_broker.png]]"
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

# Corpse Broker

![[Assets/Icons/Job Variants/bureaucrat--corpse_broker.png|112]]

> [!summary] At a glance
> Corpse Broker

## Base job

[[Jobs/bureaucrat|Bureaucrat]]

## Activation condition

- (Superstitious Beliefs Empire condition **and** Death Cult Empire condition **and** Megacorp condition)

_Linked civics are parts of the complete expression above; an individual civic is not necessarily sufficient on its own._

## Swap priority

Priority weight: **600**

> [!info]- Technical details and source
> **Variant ID:** `bureaucrat--corpse_broker`
>
> **Base job:** `bureaucrat`
>
> **Source:** [`common/pop_jobs/02_specialist_jobs_EaC.txt:1700-1710`](../../../common/pop_jobs/02_specialist_jobs_EaC.txt)
>
> **Parsed swap block**
>
> ```stellaris
> trigger = {
> 	bureaucrat_is_corpse_broker = yes
> }
> name = corpse_broker
> desc = corpse_broker
> icon = death_priest
> building_icon = building_temple
> condition_string = SPECIALIST_JOB_TRIGGER
> weight = 600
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
