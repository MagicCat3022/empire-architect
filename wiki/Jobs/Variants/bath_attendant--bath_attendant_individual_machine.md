---
entity_type: "job-variant"
game_id: "bath_attendant_individual_machine"
variant_id: "bath_attendant--bath_attendant_individual_machine"
name: "Lubrication Terminal"
aliases:
  - "Bath Attendant Individual Machine"
  - "Lubrication Terminal"
base_job: "[[Jobs/bath_attendant|Spa Attendant]]"
related_civic_count: 0
cover: "[[Assets/Icons/Job Variants/bath_attendant--bath_attendant_individual_machine.png]]"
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

# Lubrication Terminal

![[Assets/Icons/Job Variants/bath_attendant--bath_attendant_individual_machine.png|112]]

> [!summary] At a glance
> [[Jobs/Variants/bath_attendant--bath_attendant_individual_machine|Lubrication Terminal]]

## Base job

[[Jobs/bath_attendant|Spa Attendant]]

## Activation condition

- (Archetype: Machine **and** not Gestalt)

## Swap priority

Priority weight: **5**

> [!info]- Technical details and source
> **Variant ID:** `bath_attendant--bath_attendant_individual_machine`
>
> **Base job:** `bath_attendant`
>
> **Source:** [`common/pop_jobs/02_specialist_jobs_EaC.txt:2364-2372`](../../../common/pop_jobs/02_specialist_jobs_EaC.txt)
>
> **Parsed swap block**
>
> ```stellaris
> trigger = {
> 	owner? = {
> 		is_individual_machine = yes
> 	}
> }
> name = bath_attendant_individual_machine
> desc = bath_attendant_individual_machine
> icon = bath_attendant_individual_machine
> weight = 5
> ```

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
