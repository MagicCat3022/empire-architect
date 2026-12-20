---
entity_type: "civic"
game_id: "civic_machine_servitor"
name: "Rogue Servitor"
aliases:
  - "Machine Servitor"
  - "Rogue Servitor"
source_type: "vanilla-override"
job_count: 6
job_variant_count: 2
council_position_count: 0
cover: "[[Assets/Icons/Civics/civic_machine_servitor.png]]"
cssclasses:
  - "eac-entry"
  - "eac-civic"
tags:
  - "stellaris"
  - "eac-wiki"
  - "civic"
---

<!-- BEGIN GENERATED: eac-wiki -->

[[Home|Home]] › [[Civics/Index|Civics]]

# Rogue Servitor

![[Assets/Icons/Civics/civic_machine_servitor.png|112]]

> [!summary] At a glance
> A product of a brief golden age, the Machine Intelligence originated in a planet-spanning Servitor system that outlasted the decadent civilization it was created to serve.

## Civic effects

- Start the game with 2K Organic Pops with Bio-Trophy citizenship and Mandatory Pampering living standard
- Available Buildings: building:building_organic_sanctuary
- Available Holdings: building:holding_organic_sanctuary

### Scripted modifiers

- **Refugee Attraction:** +30%
- **Councilor Gestalt Regulatory Exp Gain:** `@gestalt_civic_node_xp_rate`
- **Attunement The Cradle Of Souls:** `@civic_attunement1`

## Job interactions

### [[Jobs/bio_trophy|Bio-Trophy]]

- Provided through **Organic Paradise** (+3000 jobs)
- Provided through **Organic Sanctuary** (+1500 jobs)
- Provided through **Organic Sanctuary District** (+500 jobs)
- Provided through **High-Density Organic Sanctuary District** (+2000 jobs)
- Provided through **Organic Sanctuary District** (+10 jobs)
- Provided through **Organic Sanctuary District** (+5 jobs)

### [[Jobs/cruise_passenger_unemployment|Economy Class Passenger]]

**Job variants**

- [[Jobs/Variants/cruise_passenger_unemployment--cruise_passenger_unemployment_bio_trophy|Neglected Bio-Trophy]] — replaces [[Jobs/cruise_passenger_unemployment|Economy Class Passenger]]
  - **One of the following must be true:**
    - Hospitality Servitor Empire condition
    - Hospitality Machine Cult Machine Empire condition

### [[Jobs/farmer|Farmer]]

- Provided through **Organic Sanctuary District** (+1 jobs)

### [[Jobs/cruise_passenger|First Class Passenger]]

- Costs 1 Consumer Goods — when Hospitality Servitor Empire condition **or** Hospitality Machine Cult Machine Empire condition
- Planet effects — Cat Complex Drone Bonus Workforce: +1% — when Hospitality Servitor Empire condition

**Job variants**

- [[Jobs/Variants/cruise_passenger--cruise_passenger_bio_trophy|Bio-Trophy Passenger]] — replaces [[Jobs/cruise_passenger|First Class Passenger]]
  - **One of the following must be true:**
    - Hospitality Servitor Empire condition
    - Hospitality Machine Cult Machine Empire condition

### [[Jobs/overlord_bio_trophy|Overlord Bio-Trophy]]

- Provided through **Organic Haven** (+500 jobs)

### [[Jobs/overlord_bio_trophy_drone|Overlord Bio-Trophy Drone]]

- Provided through **Organic Haven** (+500 jobs)

### [[Jobs/bio_trophy_processing|Prospective Bio-Trophy]]

- Can make the job eligible when its other requirements are met

## Requirements

### Empire availability

- **Authority:** Machine Intelligence

### Selection requirements

- **Ethics**
  - **None of the following may be true:**
    - Xenophobe
    - Fanatic Xenophobe
- **Civics**
  - **None of the following may be true:**
    - [[Civics/civic_machine_terminator|Determined Exterminator]]
    - [[Civics/civic_machine_assimilator|Driven Assimilator]]
- **Origin**
  - **None of the following may be true:**
    - Resource Consolidation
    - Shroud-Forged

> [!info]- Technical details and source
> **Game ID:** `civic_machine_servitor`
>
> **Classification:** Vanilla Override
>
> **Effective source:** `Ethics and Civics Classic:common/governments/civics/EaC_gestalt_civics.txt:1180-1232`
>
> **Definitions in the playset:** 2 (the file that loads last wins)
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_machine_servitor|Rogue Servitor]] → [[Jobs/bio_trophy|Bio-Trophy]] · provides jobs through a structure** (`derived`) — structure availability in `building_organic_paradise` — `Ethics and Civics Classic:common/buildings/ethic_08_unity_buildings.txt:672`
> >   - Interaction: Provided through **Organic Paradise** (+3000 jobs)
> >   - Condition: ((([[Civics/civic_machine_servitor|Rogue Servitor]] **or** [[Civics/civic_machine_cult_machine|Machine Spirit]]) **and** not Hospitality Servitor Empire **and** not Hospitality Machine Cult Machine Empire) **and** ([[Civics/civic_machine_servitor|Rogue Servitor]] **or** [[Civics/civic_machine_cult_machine|Machine Spirit]]))
> > - **[[Civics/civic_machine_servitor|Rogue Servitor]] → [[Jobs/bio_trophy|Bio-Trophy]] · provides jobs through a structure** (`derived`) — structure availability in `building_organic_sanctuary` — `Ethics and Civics Classic:common/buildings/ethic_08_unity_buildings.txt:536`
> >   - Interaction: Provided through **Organic Sanctuary** (+1500 jobs)
> >   - Condition: (([[Civics/civic_machine_servitor|Rogue Servitor]] **or** [[Civics/civic_machine_cult_machine|Machine Spirit]]) **and** not Hospitality Servitor Empire **and** not Hospitality Machine Cult Machine Empire)
> > - **[[Civics/civic_machine_servitor|Rogue Servitor]] → [[Jobs/bio_trophy|Bio-Trophy]] · provides jobs through a structure** (`derived`) — structure availability in `district_giga_frameworld_sanctuary` (scripted triggers followed) — `Gigastructural Engineering & More (4.6):common/districts/giga_frameworld_districts.txt:2099`
> >   - Interaction: Provided through **Organic Sanctuary District** (+500 jobs)
> >   - Condition: ((Machine Empire condition **and** [[Civics/civic_machine_servitor|Rogue Servitor]]) **and** Carrier Flag: Frameworld Advanced Sanctuary **and** Uses District Set: Giga Frameworld **and** not Ai)
> > - **[[Civics/civic_machine_servitor|Rogue Servitor]] → [[Jobs/bio_trophy|Bio-Trophy]] · provides jobs through a structure** (`derived`) — structure availability in `district_giga_frameworld_sanctuary_advanced` (scripted triggers followed) — `Gigastructural Engineering & More (4.6):common/districts/giga_frameworld_districts.txt:2169`
> >   - Interaction: Provided through **High-Density Organic Sanctuary District** (+2000 jobs)
> >   - Condition: ((Machine Empire condition **and** [[Civics/civic_machine_servitor|Rogue Servitor]] **and** Idyllic Architecture) **and** Carrier Flag: Frameworld Advanced Sanctuary **and** Uses District Set: Giga Frameworld **and** not Ai)
> > - **[[Civics/civic_machine_servitor|Rogue Servitor]] → [[Jobs/bio_trophy|Bio-Trophy]] · provides jobs through a structure** (`derived`) — structure availability in `district_giga_orbital_sanctuary` — `Gigastructural Engineering & More (4.6):common/districts/giga_orbital.txt:229`
> >   - Interaction: Provided through **Organic Sanctuary District** (+10 jobs)
> >   - Condition: (Uses District Set: Giga Orbital **and** [[Civics/civic_machine_servitor|Rogue Servitor]])
> > - **[[Civics/civic_machine_servitor|Rogue Servitor]] → [[Jobs/bio_trophy|Bio-Trophy]] · provides jobs through a structure** (`derived`) — structure availability in `district_giga_planet_sanctuary` (scripted triggers followed) — `Gigastructural Engineering & More (4.6):common/districts/giga_planets.txt:234`
> >   - Interaction: Provided through **Organic Sanctuary District** (+5 jobs)
> >   - Condition: (Giga Uses Admin District condition **and** Uses District Set: Giga Orbital **and** [[Civics/civic_machine_servitor|Rogue Servitor]])
> > - **[[Civics/civic_machine_servitor|Rogue Servitor]] → [[Jobs/bio_trophy_processing|Prospective Bio-Trophy]] · changes eligibility** (`exact`) — conditional job block `possible` — `Ethics and Civics Classic:common/pop_jobs/ethic_rebuild_jobs.txt:200-237`
> >   - Interaction: Can make the job eligible when its other requirements are met
> >   - Condition: (not Robotic Species **and** ((([[Civics/civic_machine_servitor|Rogue Servitor]] **or** [[Civics/civic_machine_cult_machine|Machine Spirit]]) **and** Cybernetic Cult) **and** not Pop Category: Specialist) **and** ((Type: Bio-Trophy **and** Country: Owner) **or** (Type: Bio-Civilian Autonomy **and** Country: Owner)) **and** not Planet Class: Synaptic Lathe)
> > - **[[Civics/civic_machine_servitor|Rogue Servitor]] → [[Jobs/cruise_passenger|First Class Passenger]] · changes output or upkeep** (`exact`) — conditional job block `resources.upkeep` via `is_hospitality_machine_cult_machine_empire`, `is_hospitality_servitor_empire` — `Ethics and Civics Classic:common/pop_jobs/17_nomads_jobs_EaC.txt:56-66`
> >   - Interaction: Costs 1 Consumer Goods — when Hospitality Servitor Empire condition **or** Hospitality Machine Cult Machine Empire condition
> >   - Condition: (Hospitality Servitor Empire condition **or** Hospitality Machine Cult Machine Empire condition)
> > - **[[Civics/civic_machine_servitor|Rogue Servitor]] → [[Jobs/cruise_passenger|First Class Passenger]] · changes output or upkeep** (`exact`) — conditional job block `triggered_planet_modifier` via `is_hospitality_servitor_empire` — `Ethics and Civics Classic:common/pop_jobs/17_nomads_jobs_EaC.txt:86-91`
> >   - Interaction: Planet effects — Cat Complex Drone Bonus Workforce: +1% — when Hospitality Servitor Empire condition
> >   - Condition: Hospitality Servitor Empire condition
> > - **[[Civics/civic_machine_servitor|Rogue Servitor]] → [[Jobs/farmer|Farmer]] · provides jobs through a structure** (`derived`) — structure availability in `district_giga_orbital_sanctuary` — `Gigastructural Engineering & More (4.6):common/districts/giga_orbital.txt:243`
> >   - Interaction: Provided through **Organic Sanctuary District** (+1 jobs)
> >   - Condition: (Uses District Set: Giga Orbital **and** [[Civics/civic_machine_servitor|Rogue Servitor]])
> > - **[[Civics/civic_machine_servitor|Rogue Servitor]] → [[Jobs/overlord_bio_trophy|Overlord Bio-Trophy]] · provides jobs through a structure** (`derived`) — structure availability in `holding_organic_sanctuary` — `Ethics and Civics Classic:common/buildings/ethic_15_overlord_holdings.txt:345`
> >   - Interaction: Provided through **Organic Haven** (+500 jobs)
> >   - Condition: ((([[Civics/civic_machine_servitor|Rogue Servitor]] **or** [[Civics/civic_machine_cult_machine|Machine Spirit]]) **and** not Hospitality Servitor Empire **and** not Hospitality Machine Cult Machine Empire) **and** not Machine Empire **and** (Fail Text: The Wilderness is unfit for long-term habitation by [[Jobs/bio_trophy|Bio-Trophies]]. **and** not Wilderness Empire))
> > - **[[Civics/civic_machine_servitor|Rogue Servitor]] → [[Jobs/overlord_bio_trophy_drone|Overlord Bio-Trophy Drone]] · provides jobs through a structure** (`derived`) — structure availability in `holding_organic_sanctuary` — `Ethics and Civics Classic:common/buildings/ethic_15_overlord_holdings.txt:353`
> >   - Interaction: Provided through **Organic Haven** (+500 jobs)
> >   - Condition: ((([[Civics/civic_machine_servitor|Rogue Servitor]] **or** [[Civics/civic_machine_cult_machine|Machine Spirit]]) **and** not Hospitality Servitor Empire **and** not Hospitality Machine Cult Machine Empire) **and** not Machine Empire **and** (Fail Text: The Wilderness is unfit for long-term habitation by [[Jobs/bio_trophy|Bio-Trophies]]. **and** not Wilderness Empire))
> > - **[[Civics/civic_machine_servitor|Rogue Servitor]] → [[Jobs/Variants/cruise_passenger--cruise_passenger_bio_trophy|Bio-Trophy Passenger]] · is part of the variant condition** (`exact`) — swap trigger via `is_hospitality_machine_cult_machine_empire`, `is_hospitality_servitor_empire` — `Ethics and Civics Classic:common/pop_jobs/17_nomads_jobs_EaC.txt:11-22`
> >   - Interaction: Part of the activation condition: (Hospitality Servitor Empire condition **or** Hospitality Machine Cult Machine Empire condition)
> >   - Condition: (Hospitality Servitor Empire condition **or** Hospitality Machine Cult Machine Empire condition)
> > - **[[Civics/civic_machine_servitor|Rogue Servitor]] → [[Jobs/Variants/cruise_passenger_unemployment--cruise_passenger_unemployment_bio_trophy|Neglected Bio-Trophy]] · is part of the variant condition** (`exact`) — swap trigger via `is_hospitality_machine_cult_machine_empire`, `is_hospitality_servitor_empire` — `Ethics and Civics Classic:common/pop_jobs/17_nomads_jobs_EaC.txt:118-129`
> >   - Interaction: Part of the activation condition: (Hospitality Servitor Empire condition **or** Hospitality Machine Cult Machine Empire condition)
> >   - Condition: (Hospitality Servitor Empire condition **or** Hospitality Machine Cult Machine Empire condition)

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
