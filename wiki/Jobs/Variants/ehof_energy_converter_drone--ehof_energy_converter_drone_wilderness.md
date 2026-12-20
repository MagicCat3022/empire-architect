---
entity_type: "job-variant"
game_id: "ehof_energy_converter_drone_wilderness"
variant_id: "ehof_energy_converter_drone--ehof_energy_converter_drone_wilderness"
name: "Electrosymbiont"
aliases:
  - "Ehof Energy Converter Drone Wilderness"
  - "Electrosymbiont"
base_job: "[[Jobs/ehof_energy_converter_drone|Energy Converter Drone]]"
related_civic_count: 0
cover: "[[Assets/Icons/Job Variants/ehof_energy_converter_drone--ehof_energy_converter_drone_wilderness.png]]"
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

# Electrosymbiont

![[Assets/Icons/Job Variants/ehof_energy_converter_drone--ehof_energy_converter_drone_wilderness.png|112]]

> [!summary] At a glance
> Electrosymbionts turn positive Energy Credits into Quasi-Negative Mass, which has a multitude of uses in all fields of our collective.

## Base job

[[Jobs/ehof_energy_converter_drone|Energy Converter Drone]]

## Activation condition

- Wilderness

## Swap priority

Priority weight: **100**

> [!info]- Technical details and source
> **Variant ID:** `ehof_energy_converter_drone--ehof_energy_converter_drone_wilderness`
>
> **Base job:** `ehof_energy_converter_drone`
>
> **Source:** `Gigastructural Engineering & More (4.6):common/pop_jobs/giga_jobs.txt:463-473`
>
> **Parsed swap block**
>
> ```stellaris
> trigger = {
> 	owner? = {
> 		is_wilderness_empire = yes
> 	}
> }
> name = ehof_energy_converter_drone_wilderness
> desc = ehof_energy_converter_drone_wilderness_desc
> building_icon = building_negative_mass_factory_1
> icon = ehof_energy_converter
> condition_string = DRONE_JOB_TRIGGER
> weight = 100
> ```

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
