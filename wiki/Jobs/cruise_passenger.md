---
entity_type: "job"
game_id: "cruise_passenger"
name: "First Class Passenger"
aliases:
  - "Cruise Passenger"
  - "First Class Passenger"
source_type: "vanilla-override"
category: "cruise_passenger"
related_civic_count: 2
variant_count: 1
cover: "[[Assets/Icons/Jobs/cruise_passenger.png]]"
cssclasses:
  - "eac-entry"
  - "eac-job"
tags:
  - "stellaris"
  - "eac-wiki"
  - "job"
---

<!-- BEGIN GENERATED: eac-wiki -->

[[Home|Home]] › [[Jobs/Index|Jobs]]

# First Class Passenger

![[Assets/Icons/Jobs/cruise_passenger.png|112]]

> [!summary] Cruise Passenger job
> First Class Passengers enjoy the highest level of comfort and service.

## Job effects

### Resources

| | Resource | Amount |
|---|---|---:|
| Produces | Unity | +2 |

> [!example]- Conditional production and upkeep (2)
> - **Costs 1.5 Consumer Goods** — when (not Hospitality Servitor Empire **or** not Hospitality Machine Cult Machine Empire)
> - **Costs 1 Consumer Goods** — when (Hospitality Servitor Empire **or** Hospitality Machine Cult Machine Empire)

### Planet and empire effects

- **Planet** — when not Gestalt
  - **Cat Specialist Bonus Workforce:** +1%
- **Planet** — when Gestalt
  - **Cat Complex Drone Bonus Workforce:** +1%
- **Planet** — when Hospitality Servitor Empire
  - **Cat Complex Drone Bonus Workforce:** +1%
- **Planet** — when Hospitality Machine Cult Machine Empire
  - **Cat Specialist Bonus Workforce:** +1%

## Related civics

### Conditional civic interactions

- [[Civics/civic_machine_cult_machine|Machine Spirit]]
  - Costs 1 Consumer Goods — when Hospitality Servitor Empire condition **or** Hospitality Machine Cult Machine Empire condition
  - Planet effects — Cat Specialist Bonus Workforce: +1% — when Hospitality Machine Cult Machine Empire condition
- [[Civics/civic_machine_servitor|Rogue Servitor]]
  - Costs 1 Consumer Goods — when Hospitality Servitor Empire condition **or** Hospitality Machine Cult Machine Empire condition
  - Planet effects — Cat Complex Drone Bonus Workforce: +1% — when Hospitality Servitor Empire condition

## Job variants

- [[Jobs/Variants/cruise_passenger--cruise_passenger_bio_trophy|Bio-Trophy Passenger]] — replaces First Class Passenger when (Hospitality Servitor Empire condition **or** Hospitality Machine Cult Machine Empire condition)

## Eligibility

- **Owner:** Forever Cruise
- **One of the following must be true:**
  - **All of the following must be true:**
    - Type: All Inclusive
    - Country: Owner
  - **All of the following must be true:**
    - Type: Mandatory Pampering
    - Country: Owner

> [!info]- Technical details and source
> **Game ID:** `cruise_passenger`
>
> **Classification:** Vanilla Override
>
> **Effective source:** [`common/pop_jobs/17_nomads_jobs_EaC.txt:3-108`](../../common/pop_jobs/17_nomads_jobs_EaC.txt)
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_machine_cult_machine|Machine Spirit]] / [[Civics/civic_machine_servitor|Rogue Servitor]] → [[Jobs/cruise_passenger|First Class Passenger]] · changes output or upkeep** (`exact`) — conditional job block `resources.upkeep` via `is_hospitality_machine_cult_machine_empire`, `is_hospitality_servitor_empire` — [`common/pop_jobs/17_nomads_jobs_EaC.txt:56-66`](../../common/pop_jobs/17_nomads_jobs_EaC.txt)
> >   - Interaction: Costs 1 Consumer Goods — when Hospitality Servitor Empire condition **or** Hospitality Machine Cult Machine Empire condition
> >   - Condition: (Hospitality Servitor Empire condition **or** Hospitality Machine Cult Machine Empire condition)
> > - **[[Civics/civic_machine_cult_machine|Machine Spirit]] → [[Jobs/cruise_passenger|First Class Passenger]] · changes output or upkeep** (`exact`) — conditional job block `triggered_planet_modifier` via `is_hospitality_machine_cult_machine_empire` — [`common/pop_jobs/17_nomads_jobs_EaC.txt:92-99`](../../common/pop_jobs/17_nomads_jobs_EaC.txt)
> >   - Interaction: Planet effects — Cat Specialist Bonus Workforce: +1% — when Hospitality Machine Cult Machine Empire condition
> >   - Condition: Hospitality Machine Cult Machine Empire condition
> > - **[[Civics/civic_machine_servitor|Rogue Servitor]] → [[Jobs/cruise_passenger|First Class Passenger]] · changes output or upkeep** (`exact`) — conditional job block `triggered_planet_modifier` via `is_hospitality_servitor_empire` — [`common/pop_jobs/17_nomads_jobs_EaC.txt:86-91`](../../common/pop_jobs/17_nomads_jobs_EaC.txt)
> >   - Interaction: Planet effects — Cat Complex Drone Bonus Workforce: +1% — when Hospitality Servitor Empire condition
> >   - Condition: Hospitality Servitor Empire condition

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
