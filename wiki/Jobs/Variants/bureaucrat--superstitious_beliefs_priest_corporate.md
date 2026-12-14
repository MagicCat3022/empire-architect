---
entity_type: "job-variant"
game_id: "superstitious_beliefs_priest_corporate"
variant_id: "bureaucrat--superstitious_beliefs_priest_corporate"
name: "Fortune Teller"
aliases:
  - "Fortune Teller"
  - "Superstitious Beliefs Priest Corporate"
base_job: "[[Jobs/bureaucrat|Bureaucrat]]"
related_civic_count: 4
cover: "[[Assets/Icons/Job Variants/bureaucrat--superstitious_beliefs_priest_corporate.png]]"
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

# Fortune Teller

![[Assets/Icons/Job Variants/bureaucrat--superstitious_beliefs_priest_corporate.png|112]]

> [!summary] At a glance
> [[Jobs/Variants/bureaucrat--superstitious_beliefs_priest_corporate|Fortune Teller]]

## Base job

[[Jobs/bureaucrat|Bureaucrat]]

## Activation condition

- (Superstitious Beliefs Empire condition **and** not Death Cult Empire **and** Megacorp condition)

_Linked civics are parts of the complete expression above; an individual civic is not necessarily sufficient on its own._

## Swap priority

Priority weight: **400**

> [!info]- Technical details and source
> **Variant ID:** `bureaucrat--superstitious_beliefs_priest_corporate`
>
> **Base job:** `bureaucrat`
>
> **Source:** [`common/pop_jobs/02_specialist_jobs_EaC.txt:1667-1677`](../../../common/pop_jobs/02_specialist_jobs_EaC.txt)
>
> **Parsed swap block**
>
> ```stellaris
> trigger = {
> 	bureaucrat_is_superstitious_beliefs_priest_corporate = yes
> }
> name = superstitious_beliefs_priest_corporate
> desc = superstitious_beliefs_priest_corporate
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
