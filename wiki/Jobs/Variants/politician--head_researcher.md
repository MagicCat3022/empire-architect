---
entity_type: "job-variant"
game_id: "head_researcher"
variant_id: "politician--head_researcher"
name: "Science Director"
aliases:
  - "Head Researcher"
  - "Science Director"
base_job: "[[Jobs/politician|Politician]]"
related_civic_count: 4
cover: "[[Assets/Icons/Job Variants/politician--head_researcher.png]]"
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

# Science Director

![[Assets/Icons/Job Variants/politician--head_researcher.png|112]]

> [!summary] At a glance
> These specialists coordinate and manage the research and development of new technologies.

## Base job

[[Jobs/politician|Politician]]

## Activation condition

- (Technocracy condition **or** Research Institute **or** Vultaum Reality Computer **or** Quantum Innovation Nexus **or** Transcendental Innovation Department)

_Linked civics are parts of the complete expression above; an individual civic is not necessarily sufficient on its own._

## Swap priority

Priority weight: **5**

> [!info]- Technical details and source
> **Variant ID:** `politician--head_researcher`
>
> **Base job:** `politician`
>
> **Source:** [`common/pop_jobs/01_ruler_jobs_EaC.txt:22-30`](../../../common/pop_jobs/01_ruler_jobs_EaC.txt)
>
> **Parsed swap block**
>
> ```stellaris
> trigger = {
> 	politician_is_science_director = yes
> }
> name = head_researcher
> icon = researcher
> desc = job_head_researcher_desc
> weight = 5
> ```
>
> **Civics referenced anywhere in the resolved condition**
>
> - [[Civics/civic_cyber_demos_cratos|Cyber Democracy]]
> - [[Civics/civic_cyber_dictatorship|Cyber Dictatorship]]
> - [[Civics/civic_science_directorate|Science Directorate]]
> - [[Civics/civic_technocracy|Technocracy]]

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
