---
entity_type: "civic"
game_id: "civic_agrarian_idyll"
name: "Agrarian Idyll"
aliases:
  - "Agrarian Idyll"
source_type: "vanilla-override"
job_count: 3
job_variant_count: 0
council_position_count: 1
cover: "[[Assets/Icons/Civics/civic_agrarian_idyll.png]]"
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

# Agrarian Idyll

![[Assets/Icons/Civics/civic_agrarian_idyll.png|112]]

> [!summary] At a glance
> A simple and peaceful life can often be the most rewarding. This agrarian society has, to a large extent, managed to avoid large-scale urbanization.

## Civic effects

- Agriculture Districts provide 400 more Housing and 100 more Farmers.
- City Districts provide 200 less Housing.
- Starts with Agriculture Consortium tech unlocked.
- Farmers also produce Amenities and Unity.
- The buildings Food Processing Facility and Food Processing Centers make Farmers produce more Unity.

## Job interactions

### [[Jobs/artisan|Artisan]]

- Planet effects — Amenities: +200 (scales with Job Amenities modifiers)

### [[Jobs/farmer|Farmer]]

- Multiplies Pop priority by 1.1; Pop priority scales with Job Amenities modifiers
- Planet effects — Amenities: +200 (scales with Job Amenities modifiers) — when not [[Civics/civic_dystopian_society|Oppressive Autocracy]]
- Produces +1 Unity
- Provided through **Coastal Hamlets** (-25 jobs)

### [[Jobs/resort_worker|Resort Worker]]

- Provided through **Coastal Hamlets** (+25 jobs)

## Requirements

### Empire availability

- **Ethics:** not Gestalt Consciousness
- **Authority:** not Corporate

### Selection requirements

- **Ethics**
  - **All of the following must be true:**
    - **One of the following must be true:**
      - Pacifist
      - Fanatic Pacifist
    - **None of the following may be true:**
      - Fanatic Ecocentrist
      - Fanatic Industrialist
- **Origin**
  - **None of the following may be true:**
    - Post-Apocalyptic
    - Radioactive Rovers
    - Remnants
    - Voidforged
    - Void Dwellers
    - Shattered Ring
- **Civics**
  - **All of the following must be true:**
    - not [[Civics/civic_void_machines|Ancient Voidforged]]
    - not [[Civics/civic_void_dwellers|Ancient Void Dwellers]]
    - not [[Civics/civic_shattered_ring|Ancient Shattered Ring]]
    - **None of the following may be true:**
      - [[Civics/civic_dystopian_society|Oppressive Autocracy]]
      - [[Civics/civic_tankbound|Tankbound]]
      - [[Civics/civic_tankbound_corporate|Corporate Thinktank]]
      - [[Civics/civic_industrial_automation|Industrial Automation]]
      - [[Civics/civic_relentless_industrialists|Relentless Industrialists]]
      - [[Civics/civic_relentless_industrialists_machine_cult|Relentless Industrial Cult]]
      - [[Civics/civic_corporate_relentless_industrialists|Shareholder Values]]
      - Megacity Architects
      - Megacity Industries
- **Preferred Planet Class:** not Volcanic World

## Council position

### Elder Farmer

**Eligible leaders:** Commander, Official

**Per Councilor level**

- **Farmers Production:** +5%

_Source: `vanilla:common/governments/councilors/00_councilors.txt:407-422`_

> [!info]- Technical details and source
> **Game ID:** `civic_agrarian_idyll`
>
> **Classification:** Vanilla Override
>
> **Effective source:** `Ethics and Civics Classic:common/governments/civics/EaC_civics.txt:1699-1814`
>
> **Definitions in the playset:** 2 (the file that loads last wins)
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_agrarian_idyll|Agrarian Idyll]] → [[Jobs/artisan|Artisan]] · changes output or upkeep** (`exact`) — conditional job block `triggered_planet_modifier` via `artisan_is_pearl_diver_trigger`, `giga_angler_jobs_trigger`, `is_anglers_empire`, `is_wet` — `Ethics and Civics Classic:common/pop_jobs/02_specialist_jobs_EaC.txt:2750-2762`
> >   - Interaction: Planet effects — Amenities: +200 (scales with Job Amenities modifiers)
> >   - Condition: (Pearl Diver condition **and** ([[Civics/civic_agrarian_idyll|Agrarian Idyll]] **and** not [[Civics/civic_dystopian_society|Oppressive Autocracy]]))
> > - **[[Civics/civic_agrarian_idyll|Agrarian Idyll]] → [[Jobs/farmer|Farmer]] · changes Pop priority** (`exact`) — conditional job block `weight.modifier` — `Ethics and Civics Classic:common/pop_jobs/03_worker_jobs_EaC.txt:582-585`; conditional job block `weight.modifier` — `Ethics and Civics Classic:common/pop_jobs/03_worker_jobs_EaC.txt:614-617`
> >   - Interaction: Multiplies Pop priority by 1.1; Pop priority scales with Job Amenities modifiers
> >   - Condition: [[Civics/civic_agrarian_idyll|Agrarian Idyll]]
> > - **[[Civics/civic_agrarian_idyll|Agrarian Idyll]] → [[Jobs/farmer|Farmer]] · changes output or upkeep** (`exact`) — conditional job block `triggered_planet_modifier` — `Ethics and Civics Classic:common/pop_jobs/03_worker_jobs_EaC.txt:553-564`
> >   - Interaction: Planet effects — Amenities: +200 (scales with Job Amenities modifiers) — when not [[Civics/civic_dystopian_society|Oppressive Autocracy]]
> >   - Condition: ([[Civics/civic_agrarian_idyll|Agrarian Idyll]] **and** not [[Civics/civic_dystopian_society|Oppressive Autocracy]])
> > - **[[Civics/civic_agrarian_idyll|Agrarian Idyll]] → [[Jobs/farmer|Farmer]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` — `Ethics and Civics Classic:common/pop_jobs/03_worker_jobs_EaC.txt:529-536`
> >   - Interaction: Produces +1 Unity
> >   - Condition: [[Civics/civic_agrarian_idyll|Agrarian Idyll]]
> > - **[[Civics/civic_agrarian_idyll|Agrarian Idyll]] → [[Jobs/farmer|Farmer]] · provides jobs through a structure** (`derived`) — structure availability in `zone_agrarian_anglers` (scripted triggers followed) — `Ethics and Civics Classic:common/zones/ethic_rebuild_zones.txt:2040`
> >   - Interaction: Provided through **Coastal Hamlets** (-25 jobs)
> >   - Condition: (([[Civics/civic_agrarian_idyll|Agrarian Idyll]] **and** Anglers Empire condition) **and** Wet condition)
> > - **[[Civics/civic_agrarian_idyll|Agrarian Idyll]] → [[Jobs/resort_worker|Resort Worker]] · provides jobs through a structure** (`derived`) — structure availability in `zone_agrarian_anglers` (scripted triggers followed) — `Ethics and Civics Classic:common/zones/ethic_rebuild_zones.txt:2041`
> >   - Interaction: Provided through **Coastal Hamlets** (+25 jobs)
> >   - Condition: (([[Civics/civic_agrarian_idyll|Agrarian Idyll]] **and** Anglers Empire condition) **and** Wet condition)

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
