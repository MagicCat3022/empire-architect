---
entity_type: "civic"
game_id: "civic_land_of_plenty"
name: "Land of Plenty"
aliases:
  - "Land Of Plenty"
  - "Land of Plenty"
source_type: "mod-new"
job_count: 2
job_variant_count: 0
council_position_count: 1
cover: "[[Assets/Icons/Civics/civic_land_of_plenty.png]]"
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

# Land of Plenty

![[Assets/Icons/Civics/civic_land_of_plenty.png|112]]

> [!summary] At a glance
> This society follows the concept of industrial development serving the public, creates a comfortable working and living environment, and meets the material needs of the people as much as possible.
>
> UAV network covers all areas from densely populated to uninhabited. Undertook a large number of works of transportation, maintenance, patrol and so on. Controlling this system requires the all-weather management of many UAV dispatchers. These dispatchers increase the production of most resources multiplicatively making densely populated planets progressively more productive.
> - The Industrial Subsidiary Corporate Building generates additional Trade and adds +200 Trader jobs to our Capital.

## Civic effects

### Scripted modifiers

- **Amenities:** +10%
- **Consumer Goods Production:** +10%
- **Food Production:** +10%
- **Resource Max:** +5000
- **Energy Production:** -3%

## Job interactions

### [[Jobs/hedonist|Hedonist]]

- Produces +2 Society Research

### [[Jobs/uav_dispatcher|UAV Dispatcher]]

- +1 [[Jobs/uav_dispatcher|UAV Dispatcher]] job per 20 Pops

## Requirements

### Empire availability

- **Ethics:** not Gestalt Consciousness

### Selection requirements

- **Ethics**
  - **All of the following must be true:**
    - **One of the following must be true:**
      - Cooperative
      - Fanatic Cooperative
    - **One of the following must be true:**
      - Industrialist
      - Fanatic Industrialist
- **Origin**
  - **None of the following may be true:**
    - Pre-Industrial Age
    - Industrial Age
    - Machine Age

## Council position

### Production Minister

**Eligible leaders:** Scientist, Official

**Per Councilor level**

- **Amenities:** +3%
- **Consumer Goods Production:** +1%

_Source: [`common/governments/councilors/00_ethics_rebuild_councilors.txt:415-431`](../../common/governments/councilors/00_ethics_rebuild_councilors.txt)_

> [!info]- Technical details and source
> **Game ID:** `civic_land_of_plenty`
>
> **Classification:** Mod New
>
> **Effective source:** [`common/governments/civics/EaC_civics.txt:4746-4783`](../../common/governments/civics/EaC_civics.txt)
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_land_of_plenty|Land of Plenty]] → [[Jobs/hedonist|Hedonist]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` — [`common/pop_jobs/ethic_rebuild_jobs.txt:3251-3257`](../../common/pop_jobs/ethic_rebuild_jobs.txt)
> >   - Interaction: Produces +2 Society Research
> >   - Condition: [[Civics/civic_land_of_plenty|Land of Plenty]]
> > - **[[Civics/civic_land_of_plenty|Land of Plenty]] → [[Jobs/uav_dispatcher|UAV Dispatcher]] · grants jobs** (`exact`) — modifier `job_uav_dispatcher_per_pop` — [`common/governments/civics/EaC_civics.txt:4776`](../../common/governments/civics/EaC_civics.txt)
> >   - Interaction: +1 [[Jobs/uav_dispatcher|UAV Dispatcher]] job per 20 Pops

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
