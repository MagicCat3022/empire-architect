---
entity_type: "job-variant"
game_id: "steward_pirate"
variant_id: "bureaucrat--steward_pirate"
name: "Steward Captain"
aliases:
  - "Steward Captain"
  - "Steward Pirate"
base_job: "[[Jobs/bureaucrat|Bureaucrat]]"
related_civic_count: 4
cover: "[[Assets/Icons/Job Variants/bureaucrat--steward_pirate.png]]"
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

# Steward Captain

![[Assets/Icons/Job Variants/bureaucrat--steward_pirate.png|112]]

> [!summary] At a glance
> [[Jobs/steward_pirate|As a labor union of cooperative privateer fleets, the charter under which a pirate captain may fly our flag requires on-planet duties as well as in space.]]

## Base job

[[Jobs/bureaucrat|Bureaucrat]]

## Activation condition

- ((Pirate Empire condition **and** Worker Coop Empire condition) **and** not Bureaucrat Is Organizer)

_Linked civics are parts of the complete expression above; an individual civic is not necessarily sufficient on its own._

## Swap priority

Priority weight: **800**

> [!info]- Technical details and source
> **Variant ID:** `bureaucrat--steward_pirate`
>
> **Base job:** `bureaucrat`
>
> **Source:** [`common/pop_jobs/02_specialist_jobs_EaC.txt:1750-1761`](../../../common/pop_jobs/02_specialist_jobs_EaC.txt)
>
> **Parsed swap block**
>
> ```stellaris
> trigger = {
> 	bureaucrat_is_steward_pirate = yes
> 	bureaucrat_is_organizer = no
> }
> name = steward_pirate
> desc = steward_pirate_desc
> icon = pirate_quartermaster
> building_icon = building_pirate_haven
> condition_string = SPECIALIST_JOB_TRIGGER
> weight = 800
> ```
>
> **Civics referenced anywhere in the resolved condition**
>
> - [[Civics/civic_crusader_spirit_corporate|Letters of Marque]]
> - [[Civics/civic_pirate_mercenary_enclave|Pirate Enclave]]
> - [[Civics/civic_void_reavers|Void Reavers]]
> - [[Civics/civic_worker_coop|Worker Cooperative]]

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
