---
entity_type: "job-variant"
game_id: "mogul"
variant_id: "politician--mogul"
name: "Mogul"
aliases:
  - "Mogul"
base_job: "[[Jobs/politician|Politician]]"
related_civic_count: 2
cover: "[[Assets/Icons/Job Variants/politician--mogul.png]]"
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

# Mogul

![[Assets/Icons/Job Variants/politician--mogul.png|112]]

> [!summary] At a glance
> A prominent and influential member of the financial elite.

## Base job

[[Jobs/politician|Politician]]

## Activation condition

- (Plutocracy condition **or** Galactic Stock Exchange **or** Galactic Commerce Hub **or** Interstellar Commerce Nexus **or** (Branch Office **and** (Holding: Imperial Concession Port **and** Owner: Branch Office Owner)) **or** (Branch Office **and** (Holding: Corporate Embassy **and** Owner: Branch Office Owner)) **or** (Branch Office **and** (Holding: Disinformation Center **and** Owner: Branch Office Owner)))

_Linked civics are parts of the complete expression above; an individual civic is not necessarily sufficient on its own._

## Swap priority

Priority weight: **10**

> [!info]- Technical details and source
> **Variant ID:** `politician--mogul`
>
> **Base job:** `politician`
>
> **Source:** [`common/pop_jobs/01_ruler_jobs_EaC.txt:40-48`](../../../common/pop_jobs/01_ruler_jobs_EaC.txt)
>
> **Parsed swap block**
>
> ```stellaris
> trigger = {
> 	politician_is_merchant = yes
> }
> name = mogul
> icon = merchant
> desc = job_mogul_desc
> weight = 10
> ```
>
> **Civics referenced anywhere in the resolved condition**
>
> - [[Civics/civic_merchant_guilds|Financial Elite]]
> - [[Civics/civic_state_monopoly|Ruthless Capitalism]]

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
