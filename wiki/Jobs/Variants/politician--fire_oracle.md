---
entity_type: "job-variant"
game_id: "fire_oracle"
variant_id: "politician--fire_oracle"
name: "Fire Oracle"
aliases:
  - "Fire Oracle"
base_job: "[[Jobs/politician|Politician]]"
related_civic_count: 1
cover: "[[Assets/Icons/Job Variants/politician--fire_oracle.png]]"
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

# Fire Oracle

![[Assets/Icons/Job Variants/politician--fire_oracle.png|112]]

> [!summary] At a glance
> A visionary to guide the people safely through the darkest times, promoting virtues of endurance and survival in the face of death.

## Base job

[[Jobs/politician|Politician]]

## Activation condition

- ([[Civics/civic_pyrolatry|Fire Cult]] **and** Who: Owner Main Species)

## Swap priority

Priority weight: **25**

> [!info]- Technical details and source
> **Variant ID:** `politician--fire_oracle`
>
> **Base job:** `politician`
>
> **Source:** [`common/pop_jobs/01_ruler_jobs_EaC.txt:67-75`](../../../common/pop_jobs/01_ruler_jobs_EaC.txt)
>
> **Parsed swap block**
>
> ```stellaris
> trigger = {
> 	politician_is_fire_oracle = yes
> }
> name = fire_oracle
> icon = fire_oracle
> desc = job_fire_oracle_desc
> weight = 25
> ```
>
> **Civics referenced anywhere in the resolved condition**
>
> - [[Civics/civic_pyrolatry|Fire Cult]]

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
