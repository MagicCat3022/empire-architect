---
entity_type: "job-variant"
game_id: "supervisor"
variant_id: "politician--supervisor"
name: "Thinker"
aliases:
  - "Supervisor"
  - "Thinker"
base_job: "[[Jobs/politician|Politician]]"
related_civic_count: 4
cover: "[[Assets/Icons/Job Variants/politician--supervisor.png]]"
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

# Thinker

![[Assets/Icons/Job Variants/politician--supervisor.png|112]]

> [!summary] At a glance
> Philosophers and intellectuals charged with articulating and examining the very principles by which their society operates.

## Base job

[[Jobs/politician|Politician]]

## Activation condition

- Utopic Gov condition

_Linked civics are parts of the complete expression above; an individual civic is not necessarily sufficient on its own._

## Swap priority

Priority weight: **10**

> [!info]- Technical details and source
> **Variant ID:** `politician--supervisor`
>
> **Base job:** `politician`
>
> **Source:** [`common/pop_jobs/01_ruler_jobs_EaC.txt:206-214`](../../../common/pop_jobs/01_ruler_jobs_EaC.txt)
>
> **Parsed swap block**
>
> ```stellaris
> trigger = {
> 	politician_is_supervisor = yes
> }
> name = supervisor
> icon = supervisor
> desc = job_supervisor_desc
> weight = 10
> ```
>
> **Civics referenced anywhere in the resolved condition**
>
> - [[Civics/civic_bureaucracy|Enlightened Bureaucracy]]
> - [[Civics/civic_executive_committee|Philosophers Assembly]]
> - [[Civics/civic_peaceful_republic|Utopian Democracy]]
> - [[Civics/civic_philosopher_king|Sage King]]

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
