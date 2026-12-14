---
entity_type: "job-variant"
game_id: "superstitious_beliefs_high_priest"
variant_id: "politician--superstitious_beliefs_high_priest"
name: "High Astrologist"
aliases:
  - "High Astrologist"
  - "Superstitious Beliefs High Priest"
base_job: "[[Jobs/politician|Politician]]"
related_civic_count: 4
cover: "[[Assets/Icons/Job Variants/politician--superstitious_beliefs_high_priest.png]]"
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

# High Astrologist

![[Assets/Icons/Job Variants/politician--superstitious_beliefs_high_priest.png|112]]

> [!summary] At a glance
> [[Jobs/Variants/politician--superstitious_beliefs_high_priest|High Astrologist]]

## Base job

[[Jobs/politician|Politician]]

## Activation condition

- (Superstitious Beliefs Empire condition **and** not Megacorp)

_Linked civics are parts of the complete expression above; an individual civic is not necessarily sufficient on its own._

## Swap priority

Priority weight: **20**

> [!info]- Technical details and source
> **Variant ID:** `politician--superstitious_beliefs_high_priest`
>
> **Base job:** `politician`
>
> **Source:** [`common/pop_jobs/01_ruler_jobs_EaC.txt:159-167`](../../../common/pop_jobs/01_ruler_jobs_EaC.txt)
>
> **Parsed swap block**
>
> ```stellaris
> trigger = {
> 	politician_is_superstitious_beliefs_high_priest = yes
> }
> name = superstitious_beliefs_high_priest
> desc = superstitious_beliefs_high_priest
> icon = superstitious_beliefs_priest
> weight = 20
> ```
>
> **Civics referenced anywhere in the resolved condition**
>
> - [[Civics/civic_corporate_superstitious_beliefs|Fortune Enterprise]]
> - [[Civics/civic_hive_superstitious_beliefs|Zodiac Nexus]]
> - [[Civics/civic_machine_superstitious_beliefs|Pattern Finders]]
> - [[Civics/civic_superstitious_beliefs|Superstitious Beliefs]]

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
