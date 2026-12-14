---
entity_type: "job-variant"
game_id: "organizer"
variant_id: "bureaucrat--organizer"
name: "Community Organizer"
aliases:
  - "Community Organizer"
  - "Organizer"
base_job: "[[Jobs/bureaucrat|Bureaucrat]]"
related_civic_count: 3
cover: "[[Assets/Icons/Job Variants/bureaucrat--organizer.png]]"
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

# Community Organizer

![[Assets/Icons/Job Variants/bureaucrat--organizer.png|112]]

> [!summary] At a glance
> [[Jobs/organizer|In a non-hierarchical society, the needs of our neighbors are met by community organizers. They distribute daily necessities and coordinate during emergencies.]]

## Base job

[[Jobs/bureaucrat|Bureaucrat]]

## Activation condition

- (Anarchist Empire condition **and** not Bureaucrat Is Steward)

_Linked civics are parts of the complete expression above; an individual civic is not necessarily sufficient on its own._

## Swap priority

Priority weight: **600**

> [!info]- Technical details and source
> **Variant ID:** `bureaucrat--organizer`
>
> **Base job:** `bureaucrat`
>
> **Source:** [`common/pop_jobs/02_specialist_jobs_EaC.txt:1712-1723`](../../../common/pop_jobs/02_specialist_jobs_EaC.txt)
>
> **Parsed swap block**
>
> ```stellaris
> trigger = {
> 	bureaucrat_is_organizer = yes
> 	bureaucrat_is_steward = no
> }
> name = organizer
> desc = organizer_desc
> icon = organizer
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

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
