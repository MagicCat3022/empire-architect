---
entity_type: "job-variant"
game_id: "steward_anarchy"
variant_id: "bureaucrat--steward_anarchy"
name: "Labor Organizer"
aliases:
  - "Labor Organizer"
  - "Steward Anarchy"
base_job: "[[Jobs/bureaucrat|Bureaucrat]]"
related_civic_count: 4
cover: "[[Assets/Icons/Job Variants/bureaucrat--steward_anarchy.png]]"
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

# Labor Organizer

![[Assets/Icons/Job Variants/bureaucrat--steward_anarchy.png|112]]

> [!summary] At a glance
> [[Jobs/steward_anarchy|In an egalitarian work environment, labor organizers mediate conflicts between workers and coordinate the distribution of raw materials and supplies.]]

## Base job

[[Jobs/bureaucrat|Bureaucrat]]

## Activation condition

- (Organizer condition **and** Steward condition)

_Linked civics are parts of the complete expression above; an individual civic is not necessarily sufficient on its own._

## Swap priority

Priority weight: **600**

> [!info]- Technical details and source
> **Variant ID:** `bureaucrat--steward_anarchy`
>
> **Base job:** `bureaucrat`
>
> **Source:** [`common/pop_jobs/02_specialist_jobs_EaC.txt:1725-1736`](../../../common/pop_jobs/02_specialist_jobs_EaC.txt)
>
> **Parsed swap block**
>
> ```stellaris
> trigger = {
> 	bureaucrat_is_organizer = yes
> 	bureaucrat_is_steward = yes
> }
> name = steward_anarchy
> desc = steward_anarchy_desc
> icon = manager
> building_icon = building_residence
> condition_string = SPECIALIST_JOB_TRIGGER
> weight = 600
> ```
>
> **Civics referenced anywhere in the resolved condition**
>
> - [[Civics/civic_anarchy_ideals|Anarchist Ideals]]
> - [[Civics/civic_anarchy_utopia|Anarchist Utopia]]
> - [[Civics/civic_primitive_enthusiasts|Primitive Enthusiasts]]
> - [[Civics/civic_worker_coop|Worker Cooperative]]

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
