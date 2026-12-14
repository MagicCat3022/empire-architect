---
entity_type: "job-variant"
game_id: "criminal_smuggler"
variant_id: "criminal--criminal_smuggler"
name: "Pirate Smuggler"
aliases:
  - "Criminal Smuggler"
  - "Pirate Smuggler"
base_job: "[[Jobs/criminal|Criminal]]"
related_civic_count: 0
cover: "[[Assets/Icons/Job Variants/criminal--criminal_smuggler.png]]"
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

# Pirate Smuggler

![[Assets/Icons/Job Variants/criminal--criminal_smuggler.png|112]]

> [!summary] At a glance
> [[Jobs/Variants/criminal--criminal_smuggler|Pirate Smuggler]]

## Base job

[[Jobs/criminal|Criminal]]

## Activation condition

- (Branch Office **and** Agreement Preset: Pirate Vassal)

## Swap priority

Priority weight: **5**

> [!info]- Technical details and source
> **Variant ID:** `criminal--criminal_smuggler`
>
> **Base job:** `criminal`
>
> **Source:** [`common/pop_jobs/ethic_rebuild_jobs.txt:4122-4135`](../../../common/pop_jobs/ethic_rebuild_jobs.txt)
>
> **Parsed swap block**
>
> ```stellaris
> trigger = {
> 	exists = owner
> 	has_branch_office = yes
> 	branch_office_owner = {
> 		any_agreement = {
> 			agreement_preset = preset_pirate_enclave
> 		}
> 	}
> }
> name = criminal_smuggler
> desc = criminal_smuggler
> icon = criminal_smuggler
> building_icon = building_pirate_haven
> weight = 5
> ```

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
