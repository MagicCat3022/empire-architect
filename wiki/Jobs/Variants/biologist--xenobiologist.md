---
entity_type: "job-variant"
game_id: "xenobiologist"
variant_id: "biologist--xenobiologist"
name: "Xeno-Biologist"
aliases:
  - "Xeno-Biologist"
  - "Xenobiologist"
base_job: "[[Jobs/biologist|Biologist]]"
related_civic_count: 1
cover: "[[Assets/Icons/Job Variants/biologist--xenobiologist.png]]"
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

# Xeno-Biologist

![[Assets/Icons/Job Variants/biologist--xenobiologist.png|112]]

> [!summary] At a glance
> [[Jobs/Variants/biologist--xenobiologist|Xeno-Biologist]]

## Base job

[[Jobs/biologist|Biologist]]

## Activation condition

- ([[Civics/civic_terraforming|Ecological Engineers]] **and** (Deposit: Dangerous Wildlife **or** Deposit: Dense Jungle **or** Deposit: Toxic Kelp **or** Deposit: Noxious Swamp **or** Deposit: Wandering Forests **or** Deposit: Titanic Lifeforms **or** Deposit: Isolated Valley **or** Deposit: Migrating Forests **or** Deposit: Migrating Forest Reserve **or** Deposit: Savage Wildlands))

## Swap priority

Priority weight: **5**

> [!info]- Technical details and source
> **Variant ID:** `biologist--xenobiologist`
>
> **Base job:** `biologist`
>
> **Source:** [`common/pop_jobs/02_specialist_jobs_EaC.txt:368-377`](../../../common/pop_jobs/02_specialist_jobs_EaC.txt)
>
> **Parsed swap block**
>
> ```stellaris
> trigger = {
> 	biologist_is_xenobiologist = yes
> }
> name = xenobiologist
> desc = xenobiologist
> icon = xenobiologist
> building_icon = building_research_lab_1
> weight = 5
> ```
>
> **Civics referenced anywhere in the resolved condition**
>
> - [[Civics/civic_terraforming|Ecological Engineers]]

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
