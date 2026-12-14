---
entity_type: "job-variant"
game_id: "culture_worker"
variant_id: "bureaucrat--culture_worker"
name: "Culture Worker"
aliases:
  - "Culture Worker"
base_job: "[[Jobs/bureaucrat|Bureaucrat]]"
related_civic_count: 1
cover: "[[Assets/Icons/Job Variants/bureaucrat--culture_worker.png]]"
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

# Culture Worker

![[Assets/Icons/Job Variants/bureaucrat--culture_worker.png|112]]

> [!summary] At a glance
> Maintaining the arts is the realm of these workers, vital for the inner development and social expression of citizens.

## Base job

[[Jobs/bureaucrat|Bureaucrat]]

## Activation condition

- (Ministry of Culture **or** [[Civics/civic_naturalism|Ecotopia]] **or** Type: Unshackled Memorial **or** Zone: Memory Hall)

## Swap priority

Priority weight: **30**

> [!info]- Technical details and source
> **Variant ID:** `bureaucrat--culture_worker`
>
> **Base job:** `bureaucrat`
>
> **Source:** [`common/pop_jobs/02_specialist_jobs_EaC.txt:1499-1509`](../../../common/pop_jobs/02_specialist_jobs_EaC.txt)
>
> **Parsed swap block**
>
> ```stellaris
> trigger = {
> 	bureaucrat_is_culture_worker = yes
> }
> name = culture_worker
> desc = culture_worker
> icon = culture_worker
> building_icon = building_artist_patron
> condition_string = SPECIALIST_JOB_TRIGGER
> weight = 30
> ```
>
> **Civics referenced anywhere in the resolved condition**
>
> - [[Civics/civic_naturalism|Ecotopia]]

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
