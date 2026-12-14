---
entity_type: "civic"
game_id: "civic_naturalism"
name: "Ecotopia"
aliases:
  - "Ecotopia"
  - "Naturalism"
source_type: "mod-new"
job_count: 8
job_variant_count: 1
council_position_count: 1
cover: "[[Assets/Icons/Civics/civic_naturalism.png]]"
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

# Ecotopia

![[Assets/Icons/Civics/civic_naturalism.png|112]]

> [!summary] At a glance
> Being genuinely close to nature makes one, by itself, more calm and peaceful. The people of this utopian society consider natural environments an essential part of their culture.

## Civic effects

One With Nature: Benefits from Natural planetary Blockers and Features
- Natural Blockers provide +100 [[Jobs/naturalist|Nature Guides]] and increase Housing.
- Heavy Blockers provide +200 [[Jobs/bureaucrat|Bureaucrats]] and change all [[Jobs/bureaucrat|Bureaucrats]] on the planet into [[Jobs/culture_worker|Culture Workers]].
- Heavy Blockers also add either [[Jobs/artisan|Artisans]] OR [[Jobs/entertainer|Entertainers]].
- Rare planetary Blockers and Features (such as Wandering Forest or Titanic Life) also provide appropriate jobs and bonuses.

Inspired By Nature:
- [[Jobs/culture_worker|Culture Workers]] require less upkeep and have increased productivity on planets with natural anomalies.
- Allows unique Worker job: [[Jobs/naturalist|Nature Guides]], who produce a small amount of Society Research, Unity, Amenities, and Trade.

Eco Settlements:
- Regular natural Blockers provide +300 Housing, and Heavy Blockers provide +600 Housing.

Reduced Urbanization:
- City District are 20% less effective, providing 20% less Housing, but respectively cost 20% less to build and require 25% less upkeep.

Civilian Biotechnology:
- Minerals upkeep per 100 [[Jobs/artisan|Artisans]] -1.
- Food upkeep per 100 [[Jobs/artisan|Artisans]] +1.
- Food upkeep per 100 [[Jobs/biotechnologist|Biotechnologists]] +1.
- Consumer Goods produced per 100 [[Jobs/biotechnologist|Biotechnologists]] +0.5.

National Eco-Park: allows construction of a planetary unique building, the National Eco-Park, which provides +1 [[Jobs/naturalist|Nature Guides]] per 17 pops, and produces Unity and Society Research per each unique natural Blocker.
- Once built, clearing natural blockers will require additional Influence.

### Scripted modifiers

- **Districts Cities Cost:** -25%
- **Districts Cities Upkeep:** -25%

## Job interactions

### [[Jobs/artisan|Artisan]]

- Costs -1 Minerals; Costs 1 Food

### [[Jobs/biologist|Biologist]]

- Provided through **Ark Biosphere** (+100 jobs)

### [[Jobs/biotechnologist|Biotechnologist]]

- Produces +0.5 Consumer Goods; Costs 1 Food

### [[Jobs/bureaucrat|Bureaucrat]]

**Job variants**

- [[Jobs/Variants/bureaucrat--culture_worker|Culture Worker]] — replaces [[Jobs/bureaucrat|Bureaucrat]]
  - **One of the following must be true:**
    - Ministry of Culture
    - [[Civics/civic_naturalism|Ecotopia]]
    - Type: Unshackled Memorial
    - Zone: Memory Hall

### [[Jobs/naturalist|Nature Guide]]

- Provided through **National Eco-Park** (+0.06 jobs)
- Provided through **Ark Biosphere** (+0.06 jobs)

### [[Jobs/overlord_naturalist|Overlord Nature Guide]]

- Provided through **Overlord National Park** (+100 jobs)

> [!info]- Description-only job references (1)
> - [[Jobs/entertainer|Entertainer]]

## Requirements

### Empire availability

- **Ethics:** not Gestalt Consciousness

### Selection requirements

- **Ethics**
  - **All of the following must be true:**
    - **One of the following must be true:**
      - Pacifist
      - Fanatic Pacifist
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

### Perpetual District Planner

**Eligible leaders:** Scientist, Official

**Per Councilor level**

- **Districts Cities Upkeep:** -2%
- **Housing Usage:** -2%

_Source: [`common/governments/councilors/00_ethics_rebuild_councilors.txt:228-245`](../../common/governments/councilors/00_ethics_rebuild_councilors.txt)_

> [!info]- Technical details and source
> **Game ID:** `civic_naturalism`
>
> **Classification:** Mod New
>
> **Effective source:** [`common/governments/civics/EaC_civics.txt:4185-4244`](../../common/governments/civics/EaC_civics.txt)
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_naturalism|Ecotopia]] → [[Jobs/artisan|Artisan]] · changes output or upkeep** (`exact`) — conditional job block `resources.upkeep` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:2717-2723`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Costs -1 Minerals; Costs 1 Food
> >   - Condition: [[Civics/civic_naturalism|Ecotopia]]
> > - **[[Civics/civic_naturalism|Ecotopia]] → [[Jobs/biologist|Biologist]] · provides jobs through a structure** (`derived`) — structure availability in `building_national_park_nomad` (scripted triggers followed) — [`common/buildings/ethic_rebuild_buildings.txt:1240`](../../common/buildings/ethic_rebuild_buildings.txt); structure availability in `building_national_park_nomad` (scripted triggers followed) — [`common/buildings/ethic_rebuild_buildings.txt:1248`](../../common/buildings/ethic_rebuild_buildings.txt)
> >   - Interaction: Provided through **Ark Biosphere** (+100 jobs)
> >   - Condition: ((Planet Class: Arkship **and** not Modifier: Thrall-World **and** ([[Civics/civic_naturalism|Ecotopia]] **and** (Regular Empire condition **and** Nomadic)) **and** not Garden Sanctuary) **and** Type: Any)
> > - **[[Civics/civic_naturalism|Ecotopia]] → [[Jobs/biotechnologist|Biotechnologist]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` — [`common/pop_jobs/ethic_rebuild_jobs.txt:3365-3371`](../../common/pop_jobs/ethic_rebuild_jobs.txt); conditional job block `resources.upkeep` — [`common/pop_jobs/ethic_rebuild_jobs.txt:3386-3392`](../../common/pop_jobs/ethic_rebuild_jobs.txt)
> >   - Interaction: Produces +0.5 Consumer Goods; Costs 1 Food
> >   - Condition: [[Civics/civic_naturalism|Ecotopia]]
> > - **[[Civics/civic_naturalism|Ecotopia]] → [[Jobs/bureaucrat|Bureaucrat]] · mentions the job** (`textual`) — localization `civic_tooltip_naturalism_effects` — [`localisation/english/replace/ethic_rebuild_l_english.yml:4480`](../../localisation/english/replace/ethic_rebuild_l_english.yml)
> >   - Interaction: Mentions the job
> > - **[[Civics/civic_naturalism|Ecotopia]] → [[Jobs/culture_worker|Culture Worker]] · mentions the job** (`textual`) — localization `civic_tooltip_naturalism_effects` — [`localisation/english/replace/ethic_rebuild_l_english.yml:4480`](../../localisation/english/replace/ethic_rebuild_l_english.yml)
> >   - Interaction: Mentions the job
> > - **[[Civics/civic_naturalism|Ecotopia]] → [[Jobs/entertainer|Entertainer]] · mentions the job** (`textual`) — localization `civic_tooltip_naturalism_effects` — [`localisation/english/replace/ethic_rebuild_l_english.yml:4480`](../../localisation/english/replace/ethic_rebuild_l_english.yml)
> >   - Interaction: Mentions the job
> > - **[[Civics/civic_naturalism|Ecotopia]] → [[Jobs/naturalist|Nature Guide]] · provides jobs through a structure** (`derived`) — structure availability in `building_national_park` (scripted triggers followed) — [`common/buildings/ethic_rebuild_buildings.txt:1126`](../../common/buildings/ethic_rebuild_buildings.txt)
> >   - Interaction: Provided through **National Eco-Park** (+0.06 jobs)
> >   - Condition: ((not Modifier: Thrall-World **and** [[Civics/civic_naturalism|Ecotopia]] **and** (Regular Empire condition **and** not Nomadic)) **and** ((Has Upgraded Capital condition **or** (Regional Capitals **or** Continental Array **or** Continental Nexus)) **and** Has Eco Blocker condition))
> > - **[[Civics/civic_naturalism|Ecotopia]] → [[Jobs/naturalist|Nature Guide]] · provides jobs through a structure** (`derived`) — structure availability in `building_national_park_nomad` (scripted triggers followed) — [`common/buildings/ethic_rebuild_buildings.txt:1235`](../../common/buildings/ethic_rebuild_buildings.txt)
> >   - Interaction: Provided through **Ark Biosphere** (+0.06 jobs)
> >   - Condition: ((Planet Class: Arkship **and** not Modifier: Thrall-World **and** ([[Civics/civic_naturalism|Ecotopia]] **and** (Regular Empire condition **and** Nomadic)) **and** not Garden Sanctuary) **and** Type: Any)
> > - **[[Civics/civic_naturalism|Ecotopia]] → [[Jobs/overlord_naturalist|Overlord Nature Guide]] · provides jobs through a structure** (`derived`) — structure availability in `holding_national_park` — [`common/buildings/ethic_15_overlord_holdings.txt:709`](../../common/buildings/ethic_15_overlord_holdings.txt)
> >   - Interaction: Provided through **Overlord National Park** (+100 jobs)
> >   - Condition: (((not [[Civics/civic_naturalism|Ecotopia]] **and** [[Civics/civic_naturalism|Ecotopia]]) **and** not (Planet Class: Hive World **or** Planet Class: Machine World **or** Modifier: Thrall-World) **and** not Artificial **and** not Urban Planet) **and** ((Fail Text: No Free District For National Park **and** Type: Any) **and** (Fail Text: No National Park Wilderness **and** not Wilderness Empire)))
> > - **[[Civics/civic_naturalism|Ecotopia]] → [[Jobs/Variants/bureaucrat--culture_worker|Culture Worker]] · is part of the variant condition** (`exact`) — swap trigger via `bureaucrat_is_culture_worker` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:1499-1509`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Part of the activation condition: (Ministry of Culture **or** [[Civics/civic_naturalism|Ecotopia]] **or** Type: Unshackled Memorial **or** Zone: Memory Hall)
> >   - Condition: (Ministry of Culture **or** [[Civics/civic_naturalism|Ecotopia]] **or** Type: Unshackled Memorial **or** Zone: Memory Hall)

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
