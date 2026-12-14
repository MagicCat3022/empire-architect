---
entity_type: "job-variant"
game_id: "ancient_nuclear_technician"
variant_id: "nuclear_technician--ancient_nuclear_technician"
name: "Archeo-Nuclear Technician"
aliases:
  - "Ancient Nuclear Technician"
  - "Archeo-Nuclear Technician"
base_job: "[[Jobs/nuclear_technician|Nuclear Technician]]"
related_civic_count: 0
cover: "[[Assets/Icons/Job Variants/nuclear_technician--ancient_nuclear_technician.png]]"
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

# Archeo-Nuclear Technician

![[Assets/Icons/Job Variants/nuclear_technician--ancient_nuclear_technician.png|112]]

> [!summary] At a glance
> [[Jobs/Variants/nuclear_technician--ancient_nuclear_technician|Archeo-Nuclear Technician]]

## Base job

[[Jobs/nuclear_technician|Nuclear Technician]]

## Activation condition

- ((Modifier: Relic Arkship **or** Modifier: Relic Ring World **or** Modifier: Relic Orbital Habitat **or** Modifier: Relic Artifical World) **and** not Fission Power)

## Swap priority

Priority weight: **5**

> [!info]- Technical details and source
> **Variant ID:** `nuclear_technician--ancient_nuclear_technician`
>
> **Base job:** `nuclear_technician`
>
> **Source:** [`common/pop_jobs/PrimPlayer_primitive_jobs.txt:1774-1783`](../../../common/pop_jobs/PrimPlayer_primitive_jobs.txt)
>
> **Parsed swap block**
>
> ```stellaris
> trigger = {
> 	has_primitive_artificial_planet_modifier = yes
> 	owner = {
> 		NOT = {
> 			has_technology = "tech_fission_power"
> 		}
> 	}
> }
> name = ancient_nuclear_technician
> desc = ancient_nuclear_technician
> icon = nuclear_technician
> weight = 5
> ```

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
