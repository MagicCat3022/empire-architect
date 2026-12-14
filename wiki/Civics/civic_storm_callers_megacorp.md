---
entity_type: "civic"
game_id: "civic_storm_callers_megacorp"
name: "Storm Influencers"
aliases:
  - "Storm Callers Megacorp"
  - "Storm Influencers"
source_type: "vanilla-override"
job_count: 5
job_variant_count: 2
council_position_count: 0
cover: "[[Assets/Icons/Civics/civic_storm_callers_megacorp.png]]"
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

# Storm Influencers

![[Assets/Icons/Civics/civic_storm_callers_megacorp.png|112]]

> [!summary] At a glance
> What started as a simple broadcast of sacred rituals, has since blossomed into a massive media conglomerate. Seers and priests were replaced by charismatic entertainers, all competing to gain a modicum of attention as they appeal to the cosmic storms themselves.

## Civic effects

Available Buildings: building:building_storm_summoning_theater which turns Consumer Goods into Unity, Amenities, and either Society Research or Engineering Research. Also gives Ethic Attraction depending on empire's ethics.

Species Traits: trait:trait_storm_touched
While in a Cosmic Storm:
- Resources from jobs: +10%
- Amenity Usage: -10%
- The Amusement Megaplex Corporate Building generates additional Branch Office Value and adds +50 Merchant jobs to our Capital.

### Scripted modifiers

- **Capital Storm Diplo Weight:** +20%

## Job interactions

### [[Jobs/entertainer|Entertainer]]

- Multiplies Pop priority by 5 — when (Ecocentrist **or** Industrialist) **and** Storm Interpreter condition
- Planet effects — Amenities: -450 — when not Entertainer Is Duelist **and** Storm Interpreter condition
- Costs 1 Alloys; Planet effects — Amenities: -350 — when Duelist condition **and** Storm Interpreter condition
- Produces +1.5 Unity; Costs 0.5 Consumer Goods — when Storm Interpreter condition

**Job variants**

- [[Jobs/Variants/entertainer--storm_duelist|Storm Duelist]] — replaces [[Jobs/entertainer|Entertainer]]
  - **All of the following must be true:**
    - Duelist condition
    - Storm Interpreter condition
- [[Jobs/Variants/entertainer--storm_interpreter|Storm Interpreter]] — replaces [[Jobs/entertainer|Entertainer]]
  - **All of the following must be true:**
    - not Entertainer Is Duelist
    - ((Green condition **or** Industrial condition **or** [[Civics/civic_storm_callers|Storm Callers]] **or** [[Civics/civic_storm_callers_megacorp|Storm Influencers]] **or** Storm Chasers) **and** (Environmental Effects **or** Star Flag: Storm System))

### [[Jobs/storm_chanter|Storm Chanter]]

- Provided through **Grand Storm Complex** (+600 jobs)
- Provided through **Storm Holo Hall** (+400 jobs)
- Provided through **Storm Summoning Center** (+200 jobs)

### [[Jobs/storm_dancer|Storm Dancer]]

- Provided through **Grand Storm Complex** (+600 jobs)
- Provided through **Storm Holo Hall** (+400 jobs)
- Provided through **Storm Summoning Center** (+200 jobs)

### [[Jobs/storm_technician|Storm Technician]]

- Provided through **Grand Storm Complex** (+600 jobs)
- Provided through **Storm Holo Hall** (+400 jobs)
- Provided through **Storm Summoning Center** (+200 jobs)

> [!info]- Description-only job references (1)
> - [[Jobs/merchant|Merchant]]

## Requirements

### Empire availability

- **One of the following must be true:**
  - Corporate
  - [[Civics/civic_galactic_sovereign_megacorp|Corporate Sovereign]]

### Selection requirements

- **Ethics**
  - **One of the following must be true:**
    - Ecocentrist
    - Fanatic Ecocentrist
    - Industrialist
    - Fanatic Industrialist
    - Spiritualist
    - Fanatic Spiritualist
- **Origin:** not Hard Reset
- **Civics:** not [[Civics/civic_storm_callers|Storm Callers]]

## Alternate versions

- [[Civics/civic_storm_callers|Storm Callers]]

> [!info]- Technical details and source
> **Game ID:** `civic_storm_callers_megacorp`
>
> **Classification:** Vanilla Override
>
> **Effective source:** [`common/governments/civics/EaC_civics.txt:10229-10276`](../../common/governments/civics/EaC_civics.txt)
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_storm_callers_megacorp|Storm Influencers]] → [[Jobs/entertainer|Entertainer]] · changes Pop priority** (`exact`) — conditional job block `weight.modifier` via `entertainer_is_storm_interpreter_trigger`, `is_fanatic_green`, `is_fanatic_industrial`, `is_green`, `is_industrial` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:1412-1419`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Multiplies Pop priority by 5 — when (Ecocentrist **or** Industrialist) **and** Storm Interpreter condition
> >   - Condition: ((Ecocentrist **or** Industrialist) **and** Storm Interpreter condition)
> > - **[[Civics/civic_storm_callers_megacorp|Storm Influencers]] → [[Jobs/entertainer|Entertainer]] · changes output or upkeep** (`exact`) — conditional job block `triggered_planet_modifier` via `entertainer_is_storm_interpreter_trigger`, `is_fanatic_green`, `is_fanatic_industrial`, `is_green`, `is_industrial` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:1330-1336`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Planet effects — Amenities: -450 — when not Entertainer Is Duelist **and** Storm Interpreter condition
> >   - Condition: (not Entertainer Is Duelist **and** Storm Interpreter condition)
> > - **[[Civics/civic_storm_callers_megacorp|Storm Influencers]] → [[Jobs/entertainer|Entertainer]] · changes output or upkeep** (`exact`) — conditional job block `resources.upkeep` via `entertainer_is_duelist_trigger`, `entertainer_is_storm_interpreter_trigger`, `is_fanatic_green`, `is_fanatic_industrial`, `is_green`, `is_industrial` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:1249-1255`](../../common/pop_jobs/02_specialist_jobs_EaC.txt); conditional job block `triggered_planet_modifier` via `entertainer_is_duelist_trigger`, `entertainer_is_storm_interpreter_trigger`, `is_fanatic_green`, `is_fanatic_industrial`, `is_green`, `is_industrial` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:1338-1344`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Costs 1 Alloys; Planet effects — Amenities: -350 — when Duelist condition **and** Storm Interpreter condition
> >   - Condition: (Duelist condition **and** Storm Interpreter condition)
> > - **[[Civics/civic_storm_callers_megacorp|Storm Influencers]] → [[Jobs/entertainer|Entertainer]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` via `entertainer_is_storm_interpreter_trigger`, `is_fanatic_green`, `is_fanatic_industrial`, `is_green`, `is_industrial` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:1237-1242`](../../common/pop_jobs/02_specialist_jobs_EaC.txt); conditional job block `resources.upkeep` via `entertainer_is_storm_interpreter_trigger`, `is_fanatic_green`, `is_fanatic_industrial`, `is_green`, `is_industrial` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:1243-1248`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Produces +1.5 Unity; Costs 0.5 Consumer Goods — when Storm Interpreter condition
> >   - Condition: Storm Interpreter condition
> > - **[[Civics/civic_storm_callers_megacorp|Storm Influencers]] → [[Jobs/merchant|Merchant]] · mentions the job** (`textual`) — localization `civic_storm_callers_megacorp_effect_tooltip` — `vanilla:localisation/english/cosmic_storms_l_english.yml:336`
> >   - Interaction: Mentions the job
> > - **[[Civics/civic_storm_callers_megacorp|Storm Influencers]] → [[Jobs/storm_chanter|Storm Chanter]] · provides jobs through a structure** (`derived`) — structure availability in `building_storm_grand_theater` (scripted triggers followed) — [`common/buildings/ethic_19_cosmic_storm_buildings.txt:554`](../../common/buildings/ethic_19_cosmic_storm_buildings.txt)
> >   - Interaction: Provided through **Grand Storm Complex** (+600 jobs)
> >   - Condition: (not Can Build **and** Storm Callers Empire condition **and** (Has Major Upgraded Capital condition **and** Storm Callers Empire condition **and** not System Has Storm Repelling Tech))
> > - **[[Civics/civic_storm_callers_megacorp|Storm Influencers]] → [[Jobs/storm_chanter|Storm Chanter]] · provides jobs through a structure** (`derived`) — structure availability in `building_storm_holo_theater` (scripted triggers followed) — [`common/buildings/ethic_19_cosmic_storm_buildings.txt:427`](../../common/buildings/ethic_19_cosmic_storm_buildings.txt)
> >   - Interaction: Provided through **Storm Holo Hall** (+400 jobs)
> >   - Condition: (not Can Build **and** Storm Callers Empire condition **and** (Has Upgraded Capital condition **and** Storm Callers Empire condition **and** not System Has Storm Repelling Tech))
> > - **[[Civics/civic_storm_callers_megacorp|Storm Influencers]] → [[Jobs/storm_chanter|Storm Chanter]] · provides jobs through a structure** (`derived`) — structure availability in `building_storm_summoning_theater` (scripted triggers followed) — [`common/buildings/ethic_19_cosmic_storm_buildings.txt:299`](../../common/buildings/ethic_19_cosmic_storm_buildings.txt)
> >   - Interaction: Provided through **Storm Summoning Center** (+200 jobs)
> >   - Condition: (Storm Callers Empire condition **and** not System Has Storm Repelling Tech)
> > - **[[Civics/civic_storm_callers_megacorp|Storm Influencers]] → [[Jobs/storm_dancer|Storm Dancer]] · provides jobs through a structure** (`derived`) — structure availability in `building_storm_grand_theater` (scripted triggers followed) — [`common/buildings/ethic_19_cosmic_storm_buildings.txt:543`](../../common/buildings/ethic_19_cosmic_storm_buildings.txt)
> >   - Interaction: Provided through **Grand Storm Complex** (+600 jobs)
> >   - Condition: (not Can Build **and** Storm Callers Empire condition **and** (Has Major Upgraded Capital condition **and** Storm Callers Empire condition **and** not System Has Storm Repelling Tech))
> > - **[[Civics/civic_storm_callers_megacorp|Storm Influencers]] → [[Jobs/storm_dancer|Storm Dancer]] · provides jobs through a structure** (`derived`) — structure availability in `building_storm_holo_theater` (scripted triggers followed) — [`common/buildings/ethic_19_cosmic_storm_buildings.txt:416`](../../common/buildings/ethic_19_cosmic_storm_buildings.txt)
> >   - Interaction: Provided through **Storm Holo Hall** (+400 jobs)
> >   - Condition: (not Can Build **and** Storm Callers Empire condition **and** (Has Upgraded Capital condition **and** Storm Callers Empire condition **and** not System Has Storm Repelling Tech))
> > - **[[Civics/civic_storm_callers_megacorp|Storm Influencers]] → [[Jobs/storm_dancer|Storm Dancer]] · provides jobs through a structure** (`derived`) — structure availability in `building_storm_summoning_theater` (scripted triggers followed) — [`common/buildings/ethic_19_cosmic_storm_buildings.txt:288`](../../common/buildings/ethic_19_cosmic_storm_buildings.txt)
> >   - Interaction: Provided through **Storm Summoning Center** (+200 jobs)
> >   - Condition: (Storm Callers Empire condition **and** not System Has Storm Repelling Tech)
> > - **[[Civics/civic_storm_callers_megacorp|Storm Influencers]] → [[Jobs/storm_technician|Storm Technician]] · provides jobs through a structure** (`derived`) — structure availability in `building_storm_grand_theater` (scripted triggers followed) — [`common/buildings/ethic_19_cosmic_storm_buildings.txt:532`](../../common/buildings/ethic_19_cosmic_storm_buildings.txt)
> >   - Interaction: Provided through **Grand Storm Complex** (+600 jobs)
> >   - Condition: (not Can Build **and** Storm Callers Empire condition **and** (Has Major Upgraded Capital condition **and** Storm Callers Empire condition **and** not System Has Storm Repelling Tech))
> > - **[[Civics/civic_storm_callers_megacorp|Storm Influencers]] → [[Jobs/storm_technician|Storm Technician]] · provides jobs through a structure** (`derived`) — structure availability in `building_storm_holo_theater` (scripted triggers followed) — [`common/buildings/ethic_19_cosmic_storm_buildings.txt:405`](../../common/buildings/ethic_19_cosmic_storm_buildings.txt)
> >   - Interaction: Provided through **Storm Holo Hall** (+400 jobs)
> >   - Condition: (not Can Build **and** Storm Callers Empire condition **and** (Has Upgraded Capital condition **and** Storm Callers Empire condition **and** not System Has Storm Repelling Tech))
> > - **[[Civics/civic_storm_callers_megacorp|Storm Influencers]] → [[Jobs/storm_technician|Storm Technician]] · provides jobs through a structure** (`derived`) — structure availability in `building_storm_summoning_theater` (scripted triggers followed) — [`common/buildings/ethic_19_cosmic_storm_buildings.txt:277`](../../common/buildings/ethic_19_cosmic_storm_buildings.txt)
> >   - Interaction: Provided through **Storm Summoning Center** (+200 jobs)
> >   - Condition: (Storm Callers Empire condition **and** not System Has Storm Repelling Tech)
> > - **[[Civics/civic_storm_callers_megacorp|Storm Influencers]] → [[Jobs/Variants/entertainer--storm_duelist|Storm Duelist]] · is part of the variant condition** (`exact`) — swap trigger via `entertainer_is_duelist_trigger`, `entertainer_is_storm_interpreter_trigger`, `is_fanatic_green`, `is_fanatic_industrial`, `is_green`, `is_industrial` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:1139-1150`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Part of the activation condition: (Duelist condition **and** Storm Interpreter condition)
> >   - Condition: (Duelist condition **and** Storm Interpreter condition)
> > - **[[Civics/civic_storm_callers_megacorp|Storm Influencers]] → [[Jobs/Variants/entertainer--storm_interpreter|Storm Interpreter]] · is part of the variant condition** (`exact`) — swap trigger via `entertainer_is_storm_interpreter_trigger`, `is_fanatic_green`, `is_fanatic_industrial`, `is_green`, `is_industrial` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:1116-1126`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Part of the activation condition: (not Entertainer Is Duelist **and** ((Green condition **or** Industrial condition **or** [[Civics/civic_storm_callers|Storm Callers]] **or** [[Civics/civic_storm_callers_megacorp|Storm Influencers]] **or** Storm Chasers) **and** (Environmental Effects **or** Star Flag: Storm System)))
> >   - Condition: (not Entertainer Is Duelist **and** ((Green condition **or** Industrial condition **or** [[Civics/civic_storm_callers|Storm Callers]] **or** [[Civics/civic_storm_callers_megacorp|Storm Influencers]] **or** Storm Chasers) **and** (Environmental Effects **or** Star Flag: Storm System)))

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
