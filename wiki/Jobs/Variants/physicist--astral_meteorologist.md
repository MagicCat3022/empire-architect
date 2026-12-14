---
entity_type: "job-variant"
game_id: "astral_meteorologist"
variant_id: "physicist--astral_meteorologist"
name: "Astral-Meteorologist"
aliases:
  - "Astral Meteorologist"
  - "Astral-Meteorologist"
base_job: "[[Jobs/physicist|Physicist]]"
related_civic_count: 0
cover: "[[Assets/Icons/Job Variants/physicist--astral_meteorologist.png]]"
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

# Astral-Meteorologist

![[Assets/Icons/Job Variants/physicist--astral_meteorologist.png|112]]

> [!summary] At a glance
> [[Jobs/Variants/physicist--astral_meteorologist|Astral-Meteorologist]]

## Base job

[[Jobs/physicist|Physicist]]

## Activation condition

- (Astral Researcher condition **and** Astrometeorologist condition)

## Swap priority

Priority weight: **20**

> [!info]- Technical details and source
> **Variant ID:** `physicist--astral_meteorologist`
>
> **Base job:** `physicist`
>
> **Source:** [`common/pop_jobs/02_specialist_jobs_EaC.txt:53-63`](../../../common/pop_jobs/02_specialist_jobs_EaC.txt)
>
> **Parsed swap block**
>
> ```stellaris
> trigger = {
> 	physicist_is_astral_researcher_trigger = yes
> 	physicist_is_astrometeorologist_trigger = yes
> }
> name = astral_meteorologist
> desc = astral_meteorologist
> icon = astrometeorologist
> building_icon = building_astral_siphon_1
> weight = 20
> ```

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
