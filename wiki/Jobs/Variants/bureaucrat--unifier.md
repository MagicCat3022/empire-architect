---
entity_type: "job-variant"
game_id: "unifier"
variant_id: "bureaucrat--unifier"
name: "Unification Officer"
aliases:
  - "Unification Officer"
  - "Unifier"
base_job: "[[Jobs/bureaucrat|Bureaucrat]]"
related_civic_count: 0
cover: "[[Assets/Icons/Job Variants/bureaucrat--unifier.png]]"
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

# Unification Officer

![[Assets/Icons/Job Variants/bureaucrat--unifier.png|112]]

> [!summary] At a glance
> Unification Officer

## Base job

[[Jobs/bureaucrat|Bureaucrat]]

## Activation condition

- Modifier: Unified Purpose

## Swap priority

Priority weight: **25**

> [!info]- Technical details and source
> **Variant ID:** `bureaucrat--unifier`
>
> **Base job:** `bureaucrat`
>
> **Source:** [`common/pop_jobs/02_specialist_jobs_EaC.txt:1488-1498`](../../../common/pop_jobs/02_specialist_jobs_EaC.txt)
>
> **Parsed swap block**
>
> ```stellaris
> trigger = {
> 	bureaucrat_is_unifier = yes
> }
> name = unifier
> desc = unifier
> icon = overlord_propagandist
> building_icon = building_capital
> condition_string = SPECIALIST_JOB_TRIGGER
> weight = 25
> ```

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
