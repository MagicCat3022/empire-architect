---
entity_type: "job-variant"
game_id: "radiant_priest"
variant_id: "politician--radiant_priest"
name: "Radiant Priest"
aliases:
  - "Radiant Priest"
base_job: "[[Jobs/politician|Politician]]"
related_civic_count: 5
cover: "[[Assets/Icons/Job Variants/politician--radiant_priest.png]]"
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

# Radiant Priest

![[Assets/Icons/Job Variants/politician--radiant_priest.png|112]]

> [!summary] At a glance
> To keep burning the flames of faith, this society's ruling priesthood embodies the radiant light of holy fire, lighting the way for their followers and cleansing evil from society.

## Base job

[[Jobs/politician|Politician]]

## Activation condition

- (Fire Oracle condition **and** High Priest condition)

_Linked civics are parts of the complete expression above; an individual civic is not necessarily sufficient on its own._

## Swap priority

Priority weight: **26**

> [!info]- Technical details and source
> **Variant ID:** `politician--radiant_priest`
>
> **Base job:** `politician`
>
> **Source:** [`common/pop_jobs/01_ruler_jobs_EaC.txt:85-93`](../../../common/pop_jobs/01_ruler_jobs_EaC.txt)
>
> **Parsed swap block**
>
> ```stellaris
> trigger = {
> 	politician_is_radiant_priest = yes
> }
> name = radiant_priest
> icon = radiant_priest
> desc = job_radiant_priest_desc
> weight = 26
> ```
>
> **Civics referenced anywhere in the resolved condition**
>
> - [[Civics/civic_divine_council|Divine Council]]
> - [[Civics/civic_exalted_priesthood|Theocracy]]
> - [[Civics/civic_imperial_cult|Imperial Cult]]
> - [[Civics/civic_pyrolatry|Fire Cult]]
> - [[Civics/civic_spiritual_democracy|Theocratic Republic]]

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
