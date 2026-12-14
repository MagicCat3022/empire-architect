---
entity_type: "job-variant"
game_id: "visionary"
variant_id: "politician--visionary"
name: "Tech Visionary"
aliases:
  - "Tech Visionary"
  - "Visionary"
base_job: "[[Jobs/politician|Politician]]"
related_civic_count: 6
cover: "[[Assets/Icons/Job Variants/politician--visionary.png]]"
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

# Tech Visionary

![[Assets/Icons/Job Variants/politician--visionary.png|112]]

> [!summary] At a glance
> [[Jobs/Variants/politician--visionary|Tech Visionary]]

## Base job

[[Jobs/politician|Politician]]

## Activation condition

- (Merchant condition **and** Science Director condition)

_Linked civics are parts of the complete expression above; an individual civic is not necessarily sufficient on its own._

## Swap priority

Priority weight: **20**

> [!info]- Technical details and source
> **Variant ID:** `politician--visionary`
>
> **Base job:** `politician`
>
> **Source:** [`common/pop_jobs/01_ruler_jobs_EaC.txt:177-185`](../../../common/pop_jobs/01_ruler_jobs_EaC.txt)
>
> **Parsed swap block**
>
> ```stellaris
> trigger = {
> 	politician_is_visionary = yes
> }
> name = visionary
> desc = visionary
> icon = executive
> weight = 20
> ```
>
> **Civics referenced anywhere in the resolved condition**
>
> - [[Civics/civic_cyber_demos_cratos|Cyber Democracy]]
> - [[Civics/civic_cyber_dictatorship|Cyber Dictatorship]]
> - [[Civics/civic_merchant_guilds|Financial Elite]]
> - [[Civics/civic_science_directorate|Science Directorate]]
> - [[Civics/civic_state_monopoly|Ruthless Capitalism]]
> - [[Civics/civic_technocracy|Technocracy]]

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
