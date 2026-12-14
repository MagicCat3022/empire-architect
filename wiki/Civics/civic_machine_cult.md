---
entity_type: "civic"
game_id: "civic_machine_cult"
name: "Machine Cult"
aliases:
  - "Machine Cult"
source_type: "mod-new"
job_count: 3
job_variant_count: 1
council_position_count: 1
cover: "[[Assets/Icons/Civics/civic_machine_cult.png]]"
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

# Machine Cult

![[Assets/Icons/Civics/civic_machine_cult.png|112]]

> [!summary] At a glance
> They worship machines like gods, using the vigor of their faith to power Robots.

## Civic effects

Starts with Robotic Workers technology, 400 Latent Psionic Robots, and Mecha-Monastery and Robot Assembly Plant buildings

- The Spiritualist faction is tolerant towards robots.
- Available buildings:
  - Mecha-Monastery
  - Colossal Robot Monument

Can be combined with:
- Theocracy or other ['concept_ethics_rebuild_theocracy',Spiritualist themed government civics].

### Scripted modifiers

- **Pop Assemblers Upkeep:** -10%
- **Synthetic Trust Cap:** +100
- **Pop Assembly:** +25%

## Job interactions

### [[Jobs/bureaucrat|Bureaucrat]]

- Sets Pop priority to zero — when Mechanical
- Provided through **Mecha-Monastery** (+200 jobs)

### [[Jobs/politician|Politician]]

- Planet effects — Engineering Research Production: +3%; Robotic Pop Cat Specialist Bonus Workforce: +2%; Robotic Pop Cat Worker Bonus Workforce: +2%; Robotic Pop Cat Civilian Bonus Workforce: +2% — when [[Civics/civic_machine_cult|Machine Cult]] **or** [[Civics/civic_machine_cult_machine|Machine Spirit]]

**Job variants**

- [[Jobs/Variants/politician--high_techno_priest|High Technopriest]] — replaces [[Jobs/politician|Politician]]
  - **All of the following must be true:**
    - High Priest condition
    - ([[Civics/civic_machine_cult|Machine Cult]] **or** [[Civics/civic_machine_cult_machine|Machine Spirit]])

### [[Jobs/machine_spirit_techno_priest|Techno Priest]]

- Provided through **Mecha-Monastery** (+200 jobs)

## Requirements

### Empire availability

- **Ethics:** not Gestalt Consciousness
- **Species Archetype:** not Machine

### Selection requirements

- **Ethics**
  - **All of the following must be true:**
    - **One of the following must be true:**
      - Spiritualist
      - Fanatic Spiritualist
    - **One of the following must be true:**
      - Industrialist
      - Fanatic Industrialist
- **Origin**
  - **None of the following may be true:**
    - [[Civics/civic_syncretic_evolution|Syncretic Evolution]]
    - Necrophage
    - Voidforged
    - Void Dwellers
    - Knights of the Toxic God
    - Synthetic Fertility
    - Endbringers
    - Teachers of the Shroud
    - Pre-Industrial Age
    - Industrial Age
    - Machine Age
- **Civics**
  - **All of the following must be true:**
    - not [[Civics/civic_void_machines|Ancient Voidforged]]
    - not [[Civics/civic_void_dwellers|Ancient Void Dwellers]]
    - **None of the following may be true:**
      - [[Civics/civic_symbiotic_race|Societal Symbionts]]
      - [[Civics/civic_slave_race|Slave Race]]
      - [[Civics/civic_reanimated_armies|Reanimators]]
      - [[Civics/civic_death_cult|Death Cult]]
      - [[Civics/civic_death_cult_corporate|Corporate Death Cult]]
      - Chosen
      - Entropy Drinkers
      - Corporate Vampires
    - not [[Civics/civic_syncretic_evolution|Syncretic Evolution]]

## Council position

### Mechpope

**Eligible leaders:** Official, Commander, Scientist

**Per Councilor level**

- **Industrial Ethic Attraction:** +5%
- **Spiritualist Ethic Attraction:** +5%

_Source: [`common/governments/councilors/00_ethics_rebuild_councilors.txt:991-1008`](../../common/governments/councilors/00_ethics_rebuild_councilors.txt)_

## Alternate versions

- [[Civics/civic_machine_cult_machine|Machine Spirit]]

> [!info]- Technical details and source
> **Game ID:** `civic_machine_cult`
>
> **Classification:** Mod New
>
> **Effective source:** [`common/governments/civics/EaC_civics.txt:6030-6105`](../../common/governments/civics/EaC_civics.txt)
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_machine_cult|Machine Cult]] → [[Jobs/bureaucrat|Bureaucrat]] · changes Pop priority** (`exact`) — conditional job block `weight.modifier` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:1859-1865`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Sets Pop priority to zero — when Mechanical
> >   - Condition: (Mechanical **and** [[Civics/civic_machine_cult|Machine Cult]])
> > - **[[Civics/civic_machine_cult|Machine Cult]] → [[Jobs/bureaucrat|Bureaucrat]] · provides jobs through a structure** (`derived`) — structure availability in `building_mecha_monastery` (scripted triggers followed) — [`common/buildings/ethic_rebuild_buildings.txt:2941`](../../common/buildings/ethic_rebuild_buildings.txt)
> >   - Interaction: Provided through **Mecha-Monastery** (+200 jobs)
> >   - Condition: ((not Modifier: Thrall-World **and** ([[Civics/civic_machine_cult|Machine Cult]] **or** [[Civics/civic_machine_cult_machine|Machine Spirit]])) **and** (Has Upgraded Capital condition **or** (Regional Capitals **or** Continental Array **or** Continental Nexus)))
> > - **[[Civics/civic_machine_cult|Machine Cult]] → [[Jobs/machine_spirit_techno_priest|Techno Priest]] · provides jobs through a structure** (`derived`) — structure availability in `building_mecha_monastery` (scripted triggers followed) — [`common/buildings/ethic_rebuild_buildings.txt:2931`](../../common/buildings/ethic_rebuild_buildings.txt)
> >   - Interaction: Provided through **Mecha-Monastery** (+200 jobs)
> >   - Condition: ((not Modifier: Thrall-World **and** ([[Civics/civic_machine_cult|Machine Cult]] **or** [[Civics/civic_machine_cult_machine|Machine Spirit]])) **and** (Has Upgraded Capital condition **or** (Regional Capitals **or** Continental Array **or** Continental Nexus)))
> > - **[[Civics/civic_machine_cult|Machine Cult]] → [[Jobs/politician|Politician]] · changes output or upkeep** (`exact`) — conditional job block `triggered_planet_modifier` — [`common/pop_jobs/01_ruler_jobs_EaC.txt:690-703`](../../common/pop_jobs/01_ruler_jobs_EaC.txt)
> >   - Interaction: Planet effects — Engineering Research Production: +3%; Robotic Pop Cat Specialist Bonus Workforce: +2%; Robotic Pop Cat Worker Bonus Workforce: +2%; Robotic Pop Cat Civilian Bonus Workforce: +2% — when [[Civics/civic_machine_cult|Machine Cult]] **or** [[Civics/civic_machine_cult_machine|Machine Spirit]]
> >   - Condition: ([[Civics/civic_machine_cult|Machine Cult]] **or** [[Civics/civic_machine_cult_machine|Machine Spirit]])
> > - **[[Civics/civic_machine_cult|Machine Cult]] → [[Jobs/Variants/politician--high_techno_priest|High Technopriest]] · is part of the variant condition** (`exact`) — swap trigger via `is_theocracy`, `is_transcendent_authority`, `politician_is_high_priest`, `politician_is_high_techno_priest` — [`common/pop_jobs/01_ruler_jobs_EaC.txt:233-241`](../../common/pop_jobs/01_ruler_jobs_EaC.txt)
> >   - Interaction: Part of the activation condition: (High Priest condition **and** ([[Civics/civic_machine_cult|Machine Cult]] **or** [[Civics/civic_machine_cult_machine|Machine Spirit]]))
> >   - Condition: (High Priest condition **and** ([[Civics/civic_machine_cult|Machine Cult]] **or** [[Civics/civic_machine_cult_machine|Machine Spirit]]))

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
