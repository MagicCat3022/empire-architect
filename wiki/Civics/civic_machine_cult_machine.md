---
entity_type: "civic"
game_id: "civic_machine_cult_machine"
name: "Machine Spirit"
aliases:
  - "Machine Cult Machine"
  - "Machine Spirit"
source_type: "mod-new"
job_count: 8
job_variant_count: 3
council_position_count: 1
cover: "[[Assets/Icons/Civics/civic_machine_cult_machine.png]]"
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

# Machine Spirit

![[Assets/Icons/Civics/civic_machine_cult_machine.png|112]]

> [!summary] At a glance
> These machines are thought to have psionic qualities, using the vigor of faith to power their Machine Spirit.

## Civic effects

- Additional Starting Building: Mecha-Monastery
- Unlocks Latent Machine Spirit trait
- Available buildings:
  - Mecha-Monastery
  - Colossal Robot Monument

Psionic Symbiosis:
- Can modify Organic Species to be Cybernetic
- Start the game with 2K Organic Pops with Bio-Trophy citizenship and Mandatory Pampering living standard
- Available Buildings: building:building_organic_sanctuary
- Available Holdings: building:holding_organic_sanctuary

Can be combined with:
- Theocracy or other ['concept_ethics_rebuild_theocracy',Spiritualist themed government civics]

### Scripted modifiers

- **Organic Trust Cap:** +50
- **Pop Assembly:** +25%

## Job interactions

### [[Jobs/bio_trophy|Bio-Trophy]]

- Provided through **Organic Paradise** (+3000 jobs)
- Provided through **Organic Sanctuary** (+1500 jobs)

### [[Jobs/bureaucrat|Bureaucrat]]

- Provided through **Mecha-Monastery** (+200 jobs)

### [[Jobs/cruise_passenger_unemployment|Economy Class Passenger]]

**Job variants**

- [[Jobs/Variants/cruise_passenger_unemployment--cruise_passenger_unemployment_bio_trophy|Neglected Bio-Trophy]] — replaces [[Jobs/cruise_passenger_unemployment|Economy Class Passenger]]
  - **One of the following must be true:**
    - Hospitality Servitor Empire condition
    - Hospitality Machine Cult Machine Empire condition

### [[Jobs/cruise_passenger|First Class Passenger]]

- Costs 1 Consumer Goods — when Hospitality Servitor Empire condition **or** Hospitality Machine Cult Machine Empire condition
- Planet effects — Cat Specialist Bonus Workforce: +1% — when Hospitality Machine Cult Machine Empire condition

**Job variants**

- [[Jobs/Variants/cruise_passenger--cruise_passenger_bio_trophy|Bio-Trophy Passenger]] — replaces [[Jobs/cruise_passenger|First Class Passenger]]
  - **One of the following must be true:**
    - Hospitality Servitor Empire condition
    - Hospitality Machine Cult Machine Empire condition

### [[Jobs/overlord_bio_trophy|Overlord Bio-Trophy]]

- Provided through **Organic Haven** (+500 jobs)

### [[Jobs/overlord_bio_trophy_drone|Overlord Bio-Trophy Drone]]

- Provided through **Organic Haven** (+500 jobs)

### [[Jobs/politician|Politician]]

- Planet effects — Engineering Research Production: +3%; Robotic Pop Cat Specialist Bonus Workforce: +2%; Robotic Pop Cat Worker Bonus Workforce: +2%; Robotic Pop Cat Civilian Bonus Workforce: +2% — when [[Civics/civic_machine_cult|Machine Cult]] **or** [[Civics/civic_machine_cult_machine|Machine Spirit]]

**Job variants**

- [[Jobs/Variants/politician--high_techno_priest|High Technopriest]] — replaces [[Jobs/politician|Politician]]
  - **All of the following must be true:**
    - High Priest condition
    - ([[Civics/civic_machine_cult|Machine Cult]] **or** [[Civics/civic_machine_cult_machine|Machine Spirit]])

### [[Jobs/bio_trophy_processing|Prospective Bio-Trophy]]

- Can make the job eligible when its other requirements are met

### [[Jobs/machine_spirit_techno_priest|Techno Priest]]

- +1 [[Jobs/machine_spirit_techno_priest|Techno Priest]] job per 33.333 Pops
- Multiplies Pop priority by 2
- Can make the job eligible when its other requirements are met
- Provided through **Mecha-Monastery** (+200 jobs)

## Requirements

### Empire availability

- **Ethics:** not Gestalt Consciousness
- **Species Archetype:** Machine

### Selection requirements

- **Ethics**
  - **All of the following must be true:**
    - **One of the following must be true:**
      - Spiritualist
      - Fanatic Spiritualist
    - **None of the following may be true:**
      - Ecocentrist
      - Fanatic Ecocentrist
- **Origin**
  - **None of the following may be true:**
    - [[Civics/civic_syncretic_evolution|Syncretic Evolution]]
    - Voidforged
    - Void Dwellers
    - Knights of the Toxic God
    - Shattered Ring
    - Pre-Industrial Age
    - Industrial Age
    - Machine Age
    - Atomic Age
- **Civics**
  - **All of the following must be true:**
    - not [[Civics/civic_void_machines|Ancient Voidforged]]
    - not [[Civics/civic_void_dwellers|Ancient Void Dwellers]]
    - **None of the following may be true:**
      - [[Civics/civic_slaver_guilds|Slaver Guilds]]
      - [[Civics/civic_indentured_assets|Indentured Assets]]
      - [[Civics/civic_divine_order|Caste System]]
      - [[Civics/civic_barbaric_despoilers|Barbaric Despoilers]]
      - [[Civics/civic_barbaric_despoilers_khan|The Great Khan's Plan]]
      - [[Civics/civic_heirs_of_the_khan|Heirs of the Khan]]
      - [[Civics/civic_symbiotic_race|Societal Symbionts]]
      - [[Civics/civic_slave_race|Slave Race]]
    - not [[Civics/civic_syncretic_evolution|Syncretic Evolution]]

## Council position

### Mechpope

**Eligible leaders:** Official, Commander, Scientist

**Per Councilor level**

- **Industrial Ethic Attraction:** +5%
- **Spiritualist Ethic Attraction:** +5%
- **Unity Production:** +1%

_Source: [`common/governments/councilors/00_ethics_rebuild_councilors.txt:1010-1030`](../../common/governments/councilors/00_ethics_rebuild_councilors.txt)_

## Alternate versions

- [[Civics/civic_machine_cult|Machine Cult]]

> [!info]- Technical details and source
> **Game ID:** `civic_machine_cult_machine`
>
> **Classification:** Mod New
>
> **Effective source:** [`common/governments/civics/EaC_civics.txt:6108-6204`](../../common/governments/civics/EaC_civics.txt)
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_machine_cult_machine|Machine Spirit]] → [[Jobs/bio_trophy|Bio-Trophy]] · provides jobs through a structure** (`derived`) — structure availability in `building_organic_paradise` — [`common/buildings/ethic_08_unity_buildings.txt:672`](../../common/buildings/ethic_08_unity_buildings.txt)
> >   - Interaction: Provided through **Organic Paradise** (+3000 jobs)
> >   - Condition: (not Can Build **and** (([[Civics/civic_machine_servitor|Rogue Servitor]] **or** [[Civics/civic_machine_cult_machine|Machine Spirit]]) **and** not Hospitality Servitor Empire **and** not Hospitality Machine Cult Machine Empire) **and** ([[Civics/civic_machine_servitor|Rogue Servitor]] **or** [[Civics/civic_machine_cult_machine|Machine Spirit]]))
> > - **[[Civics/civic_machine_cult_machine|Machine Spirit]] → [[Jobs/bio_trophy|Bio-Trophy]] · provides jobs through a structure** (`derived`) — structure availability in `building_organic_sanctuary` — [`common/buildings/ethic_08_unity_buildings.txt:536`](../../common/buildings/ethic_08_unity_buildings.txt)
> >   - Interaction: Provided through **Organic Sanctuary** (+1500 jobs)
> >   - Condition: (([[Civics/civic_machine_servitor|Rogue Servitor]] **or** [[Civics/civic_machine_cult_machine|Machine Spirit]]) **and** not Hospitality Servitor Empire **and** not Hospitality Machine Cult Machine Empire)
> > - **[[Civics/civic_machine_cult_machine|Machine Spirit]] → [[Jobs/bio_trophy_processing|Prospective Bio-Trophy]] · changes eligibility** (`exact`) — conditional job block `possible` — [`common/pop_jobs/ethic_rebuild_jobs.txt:188-229`](../../common/pop_jobs/ethic_rebuild_jobs.txt)
> >   - Interaction: Can make the job eligible when its other requirements are met
> >   - Condition: (not Robotic Species **and** ((([[Civics/civic_machine_servitor|Rogue Servitor]] **or** [[Civics/civic_machine_cult_machine|Machine Spirit]]) **and** Cybernetic Cult) **and** not Pop Category: Specialist) **and** not (Pop Category: [[Jobs/Variants/bio_trophy--bio_trophy|Bio-Trophy]] **or** Pop Category: [[Jobs/Variants/bio_trophy_unemployment--bio_trophy_unemployment|Neglected Bio-Trophy]]) **and** ((Type: Bio-Trophy **and** Country: Owner) **or** (Type: Bio-Civilian Autonomy **and** Country: Owner)) **and** not Planet Class: Synaptic Lathe)
> > - **[[Civics/civic_machine_cult_machine|Machine Spirit]] → [[Jobs/bureaucrat|Bureaucrat]] · provides jobs through a structure** (`derived`) — structure availability in `building_mecha_monastery` (scripted triggers followed) — [`common/buildings/ethic_rebuild_buildings.txt:2941`](../../common/buildings/ethic_rebuild_buildings.txt)
> >   - Interaction: Provided through **Mecha-Monastery** (+200 jobs)
> >   - Condition: ((not Modifier: Thrall-World **and** ([[Civics/civic_machine_cult|Machine Cult]] **or** [[Civics/civic_machine_cult_machine|Machine Spirit]])) **and** (Has Upgraded Capital condition **or** (Regional Capitals **or** Continental Array **or** Continental Nexus)))
> > - **[[Civics/civic_machine_cult_machine|Machine Spirit]] → [[Jobs/cruise_passenger|First Class Passenger]] · changes output or upkeep** (`exact`) — conditional job block `resources.upkeep` via `is_hospitality_machine_cult_machine_empire`, `is_hospitality_servitor_empire` — [`common/pop_jobs/17_nomads_jobs_EaC.txt:56-66`](../../common/pop_jobs/17_nomads_jobs_EaC.txt)
> >   - Interaction: Costs 1 Consumer Goods — when Hospitality Servitor Empire condition **or** Hospitality Machine Cult Machine Empire condition
> >   - Condition: (Hospitality Servitor Empire condition **or** Hospitality Machine Cult Machine Empire condition)
> > - **[[Civics/civic_machine_cult_machine|Machine Spirit]] → [[Jobs/cruise_passenger|First Class Passenger]] · changes output or upkeep** (`exact`) — conditional job block `triggered_planet_modifier` via `is_hospitality_machine_cult_machine_empire` — [`common/pop_jobs/17_nomads_jobs_EaC.txt:92-99`](../../common/pop_jobs/17_nomads_jobs_EaC.txt)
> >   - Interaction: Planet effects — Cat Specialist Bonus Workforce: +1% — when Hospitality Machine Cult Machine Empire condition
> >   - Condition: Hospitality Machine Cult Machine Empire condition
> > - **[[Civics/civic_machine_cult_machine|Machine Spirit]] → [[Jobs/machine_spirit_techno_priest|Techno Priest]] · grants jobs** (`exact`) — modifier `job_machine_spirit_techno_priest_per_pop` — [`common/governments/civics/EaC_civics.txt:6183`](../../common/governments/civics/EaC_civics.txt)
> >   - Interaction: +1 [[Jobs/machine_spirit_techno_priest|Techno Priest]] job per 33.333 Pops
> > - **[[Civics/civic_machine_cult_machine|Machine Spirit]] → [[Jobs/machine_spirit_techno_priest|Techno Priest]] · changes Pop priority** (`exact`) — conditional job block `weight.modifier` — [`common/pop_jobs/ethic_rebuild_jobs.txt:4075-4080`](../../common/pop_jobs/ethic_rebuild_jobs.txt)
> >   - Interaction: Multiplies Pop priority by 2
> >   - Condition: [[Civics/civic_machine_cult_machine|Machine Spirit]]
> > - **[[Civics/civic_machine_cult_machine|Machine Spirit]] → [[Jobs/machine_spirit_techno_priest|Techno Priest]] · changes eligibility** (`exact`) — conditional job block `possible` via `can_fill_specialist_job_trigger`, `can_think`, `complex_specialist_job_check_trigger`, `divinity_right_to_work_job_check_trigger_specialist`, `is_individual_machine` — [`common/pop_jobs/ethic_rebuild_jobs.txt:4000-4018`](../../common/pop_jobs/ethic_rebuild_jobs.txt)
> >   - Interaction: Can make the job eligible when its other requirements are met
> >   - Condition: (Can Fill Specialist Job condition **and** [[Civics/civic_machine_cult_machine|Machine Spirit]] **and** Cybernetic Cult **and** (Pop Category: [[Jobs/Variants/bio_trophy--bio_trophy|Bio-Trophy]] **or** Pop Category: [[Jobs/Variants/bio_trophy_unemployment--bio_trophy_unemployment|Neglected Bio-Trophy]]) **and** ((Type: Bio-Trophy **and** Country: Owner) **or** (Type: Bio-Civilian Autonomy **and** Country: Owner)) **and** not Planet Class: Synaptic Lathe **and** Complex Specialist Job Check condition **and** (not Robot Pop **or** Individual Machine condition))
> > - **[[Civics/civic_machine_cult_machine|Machine Spirit]] → [[Jobs/machine_spirit_techno_priest|Techno Priest]] · provides jobs through a structure** (`derived`) — structure availability in `building_mecha_monastery` (scripted triggers followed) — [`common/buildings/ethic_rebuild_buildings.txt:2931`](../../common/buildings/ethic_rebuild_buildings.txt)
> >   - Interaction: Provided through **Mecha-Monastery** (+200 jobs)
> >   - Condition: ((not Modifier: Thrall-World **and** ([[Civics/civic_machine_cult|Machine Cult]] **or** [[Civics/civic_machine_cult_machine|Machine Spirit]])) **and** (Has Upgraded Capital condition **or** (Regional Capitals **or** Continental Array **or** Continental Nexus)))
> > - **[[Civics/civic_machine_cult_machine|Machine Spirit]] → [[Jobs/overlord_bio_trophy|Overlord Bio-Trophy]] · provides jobs through a structure** (`derived`) — structure availability in `holding_organic_sanctuary` — [`common/buildings/ethic_15_overlord_holdings.txt:345`](../../common/buildings/ethic_15_overlord_holdings.txt)
> >   - Interaction: Provided through **Organic Haven** (+500 jobs)
> >   - Condition: (((([[Civics/civic_machine_servitor|Rogue Servitor]] **or** [[Civics/civic_machine_cult_machine|Machine Spirit]]) **and** not Hospitality Servitor Empire **and** not Hospitality Machine Cult Machine Empire) **and** not Machine Empire) **and** (Fail Text: The Wilderness is unfit for long-term habitation by [[Jobs/bio_trophy|Bio-Trophies]]. **and** not Wilderness Empire))
> > - **[[Civics/civic_machine_cult_machine|Machine Spirit]] → [[Jobs/overlord_bio_trophy_drone|Overlord Bio-Trophy Drone]] · provides jobs through a structure** (`derived`) — structure availability in `holding_organic_sanctuary` — [`common/buildings/ethic_15_overlord_holdings.txt:353`](../../common/buildings/ethic_15_overlord_holdings.txt)
> >   - Interaction: Provided through **Organic Haven** (+500 jobs)
> >   - Condition: (((([[Civics/civic_machine_servitor|Rogue Servitor]] **or** [[Civics/civic_machine_cult_machine|Machine Spirit]]) **and** not Hospitality Servitor Empire **and** not Hospitality Machine Cult Machine Empire) **and** not Machine Empire) **and** (Fail Text: The Wilderness is unfit for long-term habitation by [[Jobs/bio_trophy|Bio-Trophies]]. **and** not Wilderness Empire))
> > - **[[Civics/civic_machine_cult_machine|Machine Spirit]] → [[Jobs/politician|Politician]] · changes output or upkeep** (`exact`) — conditional job block `triggered_planet_modifier` — [`common/pop_jobs/01_ruler_jobs_EaC.txt:690-703`](../../common/pop_jobs/01_ruler_jobs_EaC.txt)
> >   - Interaction: Planet effects — Engineering Research Production: +3%; Robotic Pop Cat Specialist Bonus Workforce: +2%; Robotic Pop Cat Worker Bonus Workforce: +2%; Robotic Pop Cat Civilian Bonus Workforce: +2% — when [[Civics/civic_machine_cult|Machine Cult]] **or** [[Civics/civic_machine_cult_machine|Machine Spirit]]
> >   - Condition: ([[Civics/civic_machine_cult|Machine Cult]] **or** [[Civics/civic_machine_cult_machine|Machine Spirit]])
> > - **[[Civics/civic_machine_cult_machine|Machine Spirit]] → [[Jobs/Variants/cruise_passenger--cruise_passenger_bio_trophy|Bio-Trophy Passenger]] · is part of the variant condition** (`exact`) — swap trigger via `is_hospitality_machine_cult_machine_empire`, `is_hospitality_servitor_empire` — [`common/pop_jobs/17_nomads_jobs_EaC.txt:11-22`](../../common/pop_jobs/17_nomads_jobs_EaC.txt)
> >   - Interaction: Part of the activation condition: (Hospitality Servitor Empire condition **or** Hospitality Machine Cult Machine Empire condition)
> >   - Condition: (Hospitality Servitor Empire condition **or** Hospitality Machine Cult Machine Empire condition)
> > - **[[Civics/civic_machine_cult_machine|Machine Spirit]] → [[Jobs/Variants/cruise_passenger_unemployment--cruise_passenger_unemployment_bio_trophy|Neglected Bio-Trophy]] · is part of the variant condition** (`exact`) — swap trigger via `is_hospitality_machine_cult_machine_empire`, `is_hospitality_servitor_empire` — [`common/pop_jobs/17_nomads_jobs_EaC.txt:118-129`](../../common/pop_jobs/17_nomads_jobs_EaC.txt)
> >   - Interaction: Part of the activation condition: (Hospitality Servitor Empire condition **or** Hospitality Machine Cult Machine Empire condition)
> >   - Condition: (Hospitality Servitor Empire condition **or** Hospitality Machine Cult Machine Empire condition)
> > - **[[Civics/civic_machine_cult_machine|Machine Spirit]] → [[Jobs/Variants/politician--high_techno_priest|High Technopriest]] · is part of the variant condition** (`exact`) — swap trigger via `is_theocracy`, `is_transcendent_authority`, `politician_is_high_priest`, `politician_is_high_techno_priest` — [`common/pop_jobs/01_ruler_jobs_EaC.txt:233-241`](../../common/pop_jobs/01_ruler_jobs_EaC.txt)
> >   - Interaction: Part of the activation condition: (High Priest condition **and** ([[Civics/civic_machine_cult|Machine Cult]] **or** [[Civics/civic_machine_cult_machine|Machine Spirit]]))
> >   - Condition: (High Priest condition **and** ([[Civics/civic_machine_cult|Machine Cult]] **or** [[Civics/civic_machine_cult_machine|Machine Spirit]]))

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
