---
entity_type: "job-variant"
game_id: "pirate_quartermaster"
variant_id: "bureaucrat--pirate_quartermaster"
name: "Quartermaster"
aliases:
  - "Pirate Quartermaster"
  - "Quartermaster"
base_job: "[[Jobs/bureaucrat|Bureaucrat]]"
related_civic_count: 3
cover: "[[Assets/Icons/Job Variants/bureaucrat--pirate_quartermaster.png]]"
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

# Quartermaster

![[Assets/Icons/Job Variants/bureaucrat--pirate_quartermaster.png|112]]

> [!summary] At a glance
> A pirate quartermaster often doubles as a manager; responsible for providing quarters, rations, clothing, and other supplies.

## Base job

[[Jobs/bureaucrat|Bureaucrat]]

## Activation condition

- (Pirate Empire condition **and** not Bureaucrat Is Organizer)

_Linked civics are parts of the complete expression above; an individual civic is not necessarily sufficient on its own._

## Swap priority

Priority weight: **700**

> [!info]- Technical details and source
> **Variant ID:** `bureaucrat--pirate_quartermaster`
>
> **Base job:** `bureaucrat`
>
> **Source:** [`common/pop_jobs/02_specialist_jobs_EaC.txt:1738-1748`](../../../common/pop_jobs/02_specialist_jobs_EaC.txt)
>
> **Parsed swap block**
>
> ```stellaris
> trigger = {
> 	politician_is_commandante_pirate = yes
> 	bureaucrat_is_organizer = no
> }
> name = pirate_quartermaster
> icon = pirate_quartermaster
> desc = job_pirate_quartermaster_desc
> building_icon = building_pirate_haven
> weight = 700
> ```
>
> **Civics referenced anywhere in the resolved condition**
>
> - [[Civics/civic_crusader_spirit_corporate|Letters of Marque]]
> - [[Civics/civic_pirate_mercenary_enclave|Pirate Enclave]]
> - [[Civics/civic_void_reavers|Void Reavers]]

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
