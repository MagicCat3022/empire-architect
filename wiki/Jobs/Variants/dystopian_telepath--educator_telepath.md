---
entity_type: "job-variant"
game_id: "educator_telepath"
variant_id: "dystopian_telepath--educator_telepath"
name: "Psionic Mentor"
aliases:
  - "Educator Telepath"
  - "Psionic Mentor"
base_job: "[[Jobs/dystopian_telepath|Telepath]]"
related_civic_count: 3
cover: "[[Assets/Icons/Job Variants/dystopian_telepath--educator_telepath.png]]"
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

# Psionic Mentor

![[Assets/Icons/Job Variants/dystopian_telepath--educator_telepath.png|112]]

> [!summary] At a glance
> [[Jobs/Variants/dystopian_telepath--educator_telepath|Psionic Mentor]]

## Base job

[[Jobs/dystopian_telepath|Telepath]]

## Activation condition

- ([[Civics/civic_civil_education|Civil Education]] **or** [[Civics/civic_anarchy_utopia|Anarchist Utopia]] **or** [[Civics/civic_anarchy_ideals|Anarchist Ideals]])

_Linked civics are parts of the complete expression above; an individual civic is not necessarily sufficient on its own._

## Swap priority

Priority weight: **10**

> [!info]- Technical details and source
> **Variant ID:** `dystopian_telepath--educator_telepath`
>
> **Base job:** `dystopian_telepath`
>
> **Source:** [`common/pop_jobs/01_ruler_jobs_EaC.txt:2180-2190`](../../../common/pop_jobs/01_ruler_jobs_EaC.txt)
>
> **Parsed swap block**
>
> ```stellaris
> trigger = {
> 	enforcer_is_educator_trigger = yes
> }
> name = educator_telepath
> desc = educator_telepath
> icon = telepath
> building_icon = building_psi_corps
> condition_string = RULER_JOB_TRIGGER
> weight = 10
> ```
>
> **Civics referenced anywhere in the resolved condition**
>
> - [[Civics/civic_anarchy_ideals|Anarchist Ideals]]
> - [[Civics/civic_anarchy_utopia|Anarchist Utopia]]
> - [[Civics/civic_civil_education|Civil Education]]

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
