---
entity_type: "job-variant"
game_id: "steward_pirate_anarchy"
variant_id: "bureaucrat--steward_pirate_anarchy"
name: "Syndicalist Officer"
aliases:
  - "Steward Pirate Anarchy"
  - "Syndicalist Officer"
base_job: "[[Jobs/bureaucrat|Bureaucrat]]"
related_civic_count: 7
cover: "[[Assets/Icons/Job Variants/bureaucrat--steward_pirate_anarchy.png]]"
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

# Syndicalist Officer

![[Assets/Icons/Job Variants/bureaucrat--steward_pirate_anarchy.png|112]]

> [!summary] At a glance
> [[Jobs/steward_pirate_anarchy|The demands of captaining a vessel and organizing work require an officer of many talents. Most importantly, they must be someone willing to rise to the challenge, and then cede power when their time is done. They will not be respected by their crew otherwise.]]

## Base job

[[Jobs/bureaucrat|Bureaucrat]]

## Activation condition

- ((Steward Pirate condition **or** Commandante Pirate condition) **and** Organizer condition)

_Linked civics are parts of the complete expression above; an individual civic is not necessarily sufficient on its own._

## Swap priority

Priority weight: **900**

> [!info]- Technical details and source
> **Variant ID:** `bureaucrat--steward_pirate_anarchy`
>
> **Base job:** `bureaucrat`
>
> **Source:** [`common/pop_jobs/02_specialist_jobs_EaC.txt:1763-1777`](../../../common/pop_jobs/02_specialist_jobs_EaC.txt)
>
> **Parsed swap block**
>
> ```stellaris
> trigger = {
> 	OR = {
> 		bureaucrat_is_steward_pirate = yes
> 		politician_is_commandante_pirate = yes
> 	}
> 	bureaucrat_is_organizer = yes
> }
> name = steward_pirate_anarchy
> desc = steward_pirate_anarchy_desc
> icon = pirate_quartermaster
> building_icon = building_pirate_haven
> condition_string = SPECIALIST_JOB_TRIGGER
> weight = 900
> ```
>
> **Civics referenced anywhere in the resolved condition**
>
> - [[Civics/civic_anarchy_ideals|Anarchist Ideals]]
> - [[Civics/civic_anarchy_utopia|Anarchist Utopia]]
> - [[Civics/civic_crusader_spirit_corporate|Letters of Marque]]
> - [[Civics/civic_pirate_mercenary_enclave|Pirate Enclave]]
> - [[Civics/civic_primitive_enthusiasts|Primitive Enthusiasts]]
> - [[Civics/civic_void_reavers|Void Reavers]]
> - [[Civics/civic_worker_coop|Worker Cooperative]]

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
