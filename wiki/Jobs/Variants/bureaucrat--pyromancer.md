---
entity_type: "job-variant"
game_id: "pyromancer"
variant_id: "bureaucrat--pyromancer"
name: "Pyromancer"
aliases:
  - "Pyromancer"
base_job: "[[Jobs/bureaucrat|Bureaucrat]]"
related_civic_count: 2
cover: "[[Assets/Icons/Job Variants/bureaucrat--pyromancer.png]]"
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

# Pyromancer

![[Assets/Icons/Job Variants/bureaucrat--pyromancer.png|112]]

> [!summary] At a glance
> [[Jobs/Variants/bureaucrat--pyromancer|Pyromancer]]

## Base job

[[Jobs/bureaucrat|Bureaucrat]]

## Activation condition

- (Fire Dancer condition **and** ([[Civics/civic_aristocratic_elite|Patrimonial Aristocracy]] **or** Cyber Imperial condition))

_Linked civics are parts of the complete expression above; an individual civic is not necessarily sufficient on its own._

## Swap priority

Priority weight: **450**

> [!info]- Technical details and source
> **Variant ID:** `bureaucrat--pyromancer`
>
> **Base job:** `bureaucrat`
>
> **Source:** [`common/pop_jobs/02_specialist_jobs_EaC.txt:1567-1577`](../../../common/pop_jobs/02_specialist_jobs_EaC.txt)
>
> **Parsed swap block**
>
> ```stellaris
> trigger = {
> 	bureaucrat_is_pyromancer = yes
> }
> name = pyromancer
> desc = pyromancer
> icon = fire_dancer
> building_icon = building_temple
> condition_string = SPECIALIST_JOB_TRIGGER
> weight = 450
> ```
>
> **Civics referenced anywhere in the resolved condition**
>
> - [[Civics/civic_aristocratic_elite|Patrimonial Aristocracy]]
> - [[Civics/civic_pyrolatry|Fire Cult]]

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
