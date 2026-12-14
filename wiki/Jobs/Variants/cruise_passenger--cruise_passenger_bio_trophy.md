---
entity_type: "job-variant"
game_id: "cruise_passenger_bio_trophy"
variant_id: "cruise_passenger--cruise_passenger_bio_trophy"
name: "Bio-Trophy Passenger"
aliases:
  - "Bio-Trophy Passenger"
  - "Cruise Passenger Bio Trophy"
base_job: "[[Jobs/cruise_passenger|First Class Passenger]]"
related_civic_count: 2
cover: "[[Assets/Icons/Job Variants/cruise_passenger--cruise_passenger_bio_trophy.png]]"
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

# Bio-Trophy Passenger

![[Assets/Icons/Job Variants/cruise_passenger--cruise_passenger_bio_trophy.png|112]]

> [!summary] At a glance
> Pampered organic passengers, cared for at the highest level the Servitors can provide.

## Base job

[[Jobs/cruise_passenger|First Class Passenger]]

## Activation condition

- (Hospitality Servitor Empire condition **or** Hospitality Machine Cult Machine Empire condition)

_Linked civics are parts of the complete expression above; an individual civic is not necessarily sufficient on its own._

> [!info]- Technical details and source
> **Variant ID:** `cruise_passenger--cruise_passenger_bio_trophy`
>
> **Base job:** `cruise_passenger`
>
> **Source:** [`common/pop_jobs/17_nomads_jobs_EaC.txt:11-22`](../../../common/pop_jobs/17_nomads_jobs_EaC.txt)
>
> **Parsed swap block**
>
> ```stellaris
> trigger = {
> 	owner? = {
> 		OR = {
> 			is_hospitality_servitor_empire = yes
> 			is_hospitality_machine_cult_machine_empire = yes
> 		}
> 	}
> }
> name = cruise_passenger_bio_trophy
> building_icon = building_organic_sanctuary
> ```
>
> **Civics referenced anywhere in the resolved condition**
>
> - [[Civics/civic_machine_cult_machine|Machine Spirit]]
> - [[Civics/civic_machine_servitor|Rogue Servitor]]

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
