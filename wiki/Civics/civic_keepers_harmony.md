---
entity_type: "civic"
game_id: "civic_keepers_harmony"
name: "Keepers of Harmony"
aliases:
  - "Keepers Harmony"
  - "Keepers of Harmony"
source_type: "mod-new"
job_count: 3
job_variant_count: 1
council_position_count: 1
cover: "[[Assets/Icons/Civics/civic_keepers_harmony.png]]"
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

# Keepers of Harmony

![[Assets/Icons/Civics/civic_keepers_harmony.png|112]]

> [!summary] At a glance
> People of this society developed a spiritual cult of nature. In order to achieve genuine harmony with the biosphere, the cult requires significant detachment from worldly pleasures.

## Civic effects

Divine Symbiosis:
- Replaces [[Jobs/bureaucrat|Bureaucrat]] jobs with unique [[Jobs/Variants/bureaucrat--druid|Druid]] jobs.
- [[Jobs/Variants/bureaucrat--druid|Druid]] jobs are more effective on worlds with Natural Blockers, providing additional Housing, and increased Habitability.
- Heavy Planetary Blockers provide more significant bonuses, and Rare planetary Blockers and Features (such as Wandering Forest or Titanic Life) also increase the planet's Unity production.

- Nature Sanctuaries are unique buildings which provide increased local Unity, Happiness, and Ecocentrist attraction per each unique natural blocker on a planet, and require Food for upkeep.

### Scripted modifiers

- **Organics Food Upkeep:** -15%
- **Minerals Upkeep:** -15%
- **Consumer Goods Upkeep:** -15%
- **Amenities Usage:** -15%
- **Max Districts:** -1

## Job interactions

### [[Jobs/biologist|Biologist]]

- Provided through **Garden Sanctuary** (+100 jobs)

### [[Jobs/bureaucrat|Bureaucrat]]

- +1 [[Jobs/bureaucrat|Bureaucrat]] job per 25 Pops
- Provided through **Nature Sanctuary** (+100 jobs)
- Provided through **Garden Sanctuary** (+100 jobs)

**Job variants**

- [[Jobs/Variants/bureaucrat--druid|Druid]] — replaces [[Jobs/bureaucrat|Bureaucrat]] when [[Civics/civic_keepers_harmony|Keepers of Harmony]]

## Requirements

### Empire availability

- **Ethics:** not Gestalt Consciousness

### Selection requirements

- **Ethics**
  - **All of the following must be true:**
    - **One of the following must be true:**
      - Spiritualist
      - Fanatic Spiritualist
    - **One of the following must be true:**
      - Ecocentrist
      - Fanatic Ecocentrist
- **Origin**
  - **None of the following may be true:**
    - Knights of the Toxic God
    - Shattered Ring
    - Voidforged
    - Void Dwellers
- **Civics**
  - **All of the following must be true:**
    - not [[Civics/civic_void_machines|Ancient Voidforged]]
    - not [[Civics/civic_void_dwellers|Ancient Void Dwellers]]
    - not [[Civics/civic_shattered_ring|Ancient Shattered Ring]]

## Council position

### Elder Druid

**Eligible leaders:** Official, Commander, Scientist

**Per Councilor level**

- **Consumer Goods Upkeep:** -2%
- **Spiritualist Ethic Attraction:** +5%

_Source: [`common/governments/councilors/00_ethics_rebuild_councilors.txt:302-319`](../../common/governments/councilors/00_ethics_rebuild_councilors.txt)_

> [!info]- Technical details and source
> **Game ID:** `civic_keepers_harmony`
>
> **Classification:** Mod New
>
> **Effective source:** [`common/governments/civics/EaC_civics.txt:4396-4459`](../../common/governments/civics/EaC_civics.txt)
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_keepers_harmony|Keepers of Harmony]] → [[Jobs/biologist|Biologist]] · provides jobs through a structure** (`derived`) — structure availability in `building_nature_sanctuary_nomad` (scripted triggers followed) — [`common/buildings/ethic_rebuild_buildings.txt:1790`](../../common/buildings/ethic_rebuild_buildings.txt); structure availability in `building_nature_sanctuary_nomad` (scripted triggers followed) — [`common/buildings/ethic_rebuild_buildings.txt:1798`](../../common/buildings/ethic_rebuild_buildings.txt)
> >   - Interaction: Provided through **Garden Sanctuary** (+100 jobs)
> >   - Condition: ((Planet Class: Arkship **and** not Modifier: Thrall-World **and** ([[Civics/civic_keepers_harmony|Keepers of Harmony]] **and** (Regular Empire condition **and** Nomadic)) **and** not Ark Biosphere) **and** Type: Any)
> > - **[[Civics/civic_keepers_harmony|Keepers of Harmony]] → [[Jobs/bureaucrat|Bureaucrat]] · grants jobs** (`exact`) — modifier `job_bureaucrat_per_pop` — [`common/governments/civics/EaC_civics.txt:4444`](../../common/governments/civics/EaC_civics.txt)
> >   - Interaction: +1 [[Jobs/bureaucrat|Bureaucrat]] job per 25 Pops
> > - **[[Civics/civic_keepers_harmony|Keepers of Harmony]] → [[Jobs/bureaucrat|Bureaucrat]] · provides jobs through a structure** (`derived`) — structure availability in `building_nature_sanctuary` (scripted triggers followed) — [`common/buildings/ethic_rebuild_buildings.txt:1692`](../../common/buildings/ethic_rebuild_buildings.txt)
> >   - Interaction: Provided through **Nature Sanctuary** (+100 jobs)
> >   - Condition: ((not Modifier: Thrall-World **and** (Regular Empire condition **and** not Nomadic) **and** [[Civics/civic_keepers_harmony|Keepers of Harmony]]) **and** ((Has Upgraded Capital condition **or** (Regional Capitals **or** Continental Array **or** Continental Nexus)) **and** Has Eco Blocker condition))
> > - **[[Civics/civic_keepers_harmony|Keepers of Harmony]] → [[Jobs/bureaucrat|Bureaucrat]] · provides jobs through a structure** (`derived`) — structure availability in `building_nature_sanctuary_nomad` (scripted triggers followed) — [`common/buildings/ethic_rebuild_buildings.txt:1816`](../../common/buildings/ethic_rebuild_buildings.txt)
> >   - Interaction: Provided through **Garden Sanctuary** (+100 jobs)
> >   - Condition: ((Planet Class: Arkship **and** not Modifier: Thrall-World **and** ([[Civics/civic_keepers_harmony|Keepers of Harmony]] **and** (Regular Empire condition **and** Nomadic)) **and** not Ark Biosphere) **and** Type: Any)
> > - **[[Civics/civic_keepers_harmony|Keepers of Harmony]] → [[Jobs/druid|Druid]] · mentions the job** (`textual`) — localization `civic_tooltip_keepers_harmony_effects` — [`localisation/english/replace/ethic_rebuild_l_english.yml:4610`](../../localisation/english/replace/ethic_rebuild_l_english.yml)
> >   - Interaction: Mentions the job
> > - **[[Civics/civic_keepers_harmony|Keepers of Harmony]] → [[Jobs/Variants/bureaucrat--druid|Druid]] · is part of the variant condition** (`exact`) — swap trigger via `bureaucrat_is_druid` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:1533-1543`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Part of the activation condition: [[Civics/civic_keepers_harmony|Keepers of Harmony]]
> >   - Condition: [[Civics/civic_keepers_harmony|Keepers of Harmony]]

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
