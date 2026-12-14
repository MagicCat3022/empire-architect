---
entity_type: "job-variant"
game_id: "pirate_combat_instructor"
variant_id: "enforcer--pirate_combat_instructor"
name: "Pirate Combat Instructor"
aliases:
  - "Pirate Combat Instructor"
base_job: "[[Jobs/enforcer|Enforcer]]"
related_civic_count: 6
cover: "[[Assets/Icons/Job Variants/enforcer--pirate_combat_instructor.png]]"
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

# Pirate Combat Instructor

![[Assets/Icons/Job Variants/enforcer--pirate_combat_instructor.png|112]]

> [!summary] At a glance
> [[Jobs/Variants/enforcer--pirate_combat_instructor|Pirate Combat Instructor]]

## Base job

[[Jobs/enforcer|Enforcer]]

## Activation condition

- (([[Civics/civic_anarchy_ideals|Anarchist Ideals]] **or** [[Civics/civic_anarchy_utopia|Anarchist Utopia]] **or** [[Civics/civic_civil_education|Civil Education]]) **and** Pirate Empire condition)

_Linked civics are parts of the complete expression above; an individual civic is not necessarily sufficient on its own._

## Swap priority

Priority weight: **35**

> [!info]- Technical details and source
> **Variant ID:** `enforcer--pirate_combat_instructor`
>
> **Base job:** `enforcer`
>
> **Source:** [`common/pop_jobs/02_specialist_jobs_EaC.txt:835-845`](../../../common/pop_jobs/02_specialist_jobs_EaC.txt)
>
> **Parsed swap block**
>
> ```stellaris
> trigger = {
> 	enforcer_is_pirate_combat_instructor = yes
> }
> name = pirate_combat_instructor
> desc = pirate_combat_instructor
> icon = pirate_combat_instructor
> building_icon = building_state_academy
> condition_string = BATTLE_THRALL_JOB_TRIGGER
> weight = 35
> ```
>
> **Civics referenced anywhere in the resolved condition**
>
> - [[Civics/civic_anarchy_ideals|Anarchist Ideals]]
> - [[Civics/civic_anarchy_utopia|Anarchist Utopia]]
> - [[Civics/civic_civil_education|Civil Education]]
> - [[Civics/civic_crusader_spirit_corporate|Letters of Marque]]
> - [[Civics/civic_pirate_mercenary_enclave|Pirate Enclave]]
> - [[Civics/civic_void_reavers|Void Reavers]]

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
