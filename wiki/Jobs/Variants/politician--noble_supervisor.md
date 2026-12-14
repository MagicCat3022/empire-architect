---
entity_type: "job-variant"
game_id: "noble_supervisor"
variant_id: "politician--noble_supervisor"
name: "Sage Aristocrat"
aliases:
  - "Noble Supervisor"
  - "Sage Aristocrat"
base_job: "[[Jobs/politician|Politician]]"
related_civic_count: 9
cover: "[[Assets/Icons/Job Variants/politician--noble_supervisor.png]]"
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

# Sage Aristocrat

![[Assets/Icons/Job Variants/politician--noble_supervisor.png|112]]

> [!summary] At a glance
> Sage Aristocrats merge inherited authority with a sharp intellect, creating doctrines and negotiating agreements that shape their society.

## Base job

[[Jobs/politician|Politician]]

## Activation condition

- (Noble condition **and** Supervisor condition)

_Linked civics are parts of the complete expression above; an individual civic is not necessarily sufficient on its own._

## Swap priority

Priority weight: **22**

> [!info]- Technical details and source
> **Variant ID:** `politician--noble_supervisor`
>
> **Base job:** `politician`
>
> **Source:** [`common/pop_jobs/01_ruler_jobs_EaC.txt:242-251`](../../../common/pop_jobs/01_ruler_jobs_EaC.txt)
>
> **Parsed swap block**
>
> ```stellaris
> trigger = {
> 	politician_is_noble = yes
> 	politician_is_supervisor = yes
> }
> name = noble_supervisor
> icon = noble
> desc = job_noble_supervisor_desc
> weight = 22
> ```
>
> **Civics referenced anywhere in the resolved condition**
>
> - [[Civics/civic_aristocratic_elite|Patrimonial Aristocracy]]
> - [[Civics/civic_aristocratic_elite_corporate|Patrimonial Aristocracy]]
> - [[Civics/civic_bureaucracy|Enlightened Bureaucracy]]
> - [[Civics/civic_executive_committee|Philosophers Assembly]]
> - [[Civics/civic_harmonious_hierarchy|Harmonious Hierarchy]]
> - [[Civics/civic_harmonious_hierarchy_corporate|Harmony Between Classes]]
> - [[Civics/civic_heirs_of_the_khan|Heirs of the Khan]]
> - [[Civics/civic_peaceful_republic|Utopian Democracy]]
> - [[Civics/civic_philosopher_king|Sage King]]

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
