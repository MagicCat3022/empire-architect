---
entity_type: "job-variant"
game_id: "curator"
variant_id: "entertainer--curator"
name: "Museum Curator"
aliases:
  - "Curator"
  - "Museum Curator"
base_job: "[[Jobs/entertainer|Entertainer]]"
related_civic_count: 4
cover: "[[Assets/Icons/Job Variants/entertainer--curator.png]]"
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

# Museum Curator

![[Assets/Icons/Job Variants/entertainer--curator.png|112]]

> [!summary] At a glance
> [[Jobs/Variants/entertainer--curator|Museum Curator]]

## Base job

[[Jobs/entertainer|Entertainer]]

## Activation condition

- (Curator Empire condition **or** Holo-Museum of Geology **or** Holo-Museum of Wonders **or** Holo-Museum of History **or** Golden Museum)

_Linked civics are parts of the complete expression above; an individual civic is not necessarily sufficient on its own._

## Swap priority

Priority weight: **15**

> [!info]- Technical details and source
> **Variant ID:** `entertainer--curator`
>
> **Base job:** `entertainer`
>
> **Source:** [`common/pop_jobs/02_specialist_jobs_EaC.txt:1128-1137`](../../../common/pop_jobs/02_specialist_jobs_EaC.txt)
>
> **Parsed swap block**
>
> ```stellaris
> trigger = {
> 	entertainer_is_curator_trigger = yes
> }
> name = curator
> desc = curator
> icon = historical_curator
> building_icon = aesthetic_wonders_holomuseum
> weight = 15
> ```
>
> **Civics referenced anywhere in the resolved condition**
>
> - [[Civics/civic_corporate_galactic_curators|Antiquarian Expertise]]
> - [[Civics/civic_galactic_curators|Galactic Curators]]
> - [[Civics/civic_hive_galactic_curators|Caretaker Network]]
> - [[Civics/civic_machine_galactic_curators|Caretaker Network]]

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
