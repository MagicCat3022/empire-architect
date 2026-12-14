---
entity_type: "civic"
game_id: "civic_worker_coop"
name: "Worker Cooperative"
aliases:
  - "Worker Coop"
  - "Worker Cooperative"
source_type: "vanilla-override"
job_count: 7
job_variant_count: 4
council_position_count: 1
cover: "[[Assets/Icons/Civics/civic_worker_coop.png]]"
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

# Worker Cooperative

![[Assets/Icons/Civics/civic_worker_coop.png|112]]

> [!summary] At a glance
> Members of this society enjoy an equal share in the labors, profits and aspirations of the cooperative's ventures.
>
> Can build special slavery resisting Corporate Buildings
>
> Underground Railroad:
> Can build Branch Offices on any planet that has slavery as long as the owner empire has no war or active truce.
> Can build a special Underground Railroad that decreases Stability and encourage Slave Rebellions.
> Effectiveness increased with Breaker of Shackles origin.

## Civic effects

Allows Employee Ownership Living Standard, under which all Pops have high Consumer Goods Upkeep regardless of Strata

Disables the use of most other Living Standards

Allows the Mutual Aid Trade Policy, which converts Trade to Energy Credits, Minerals and Food.

Replaces [[Jobs/Variants/politician--executive|Executive]] and [[Jobs/Variants/bureaucrat--manager|Manager]] Jobs with [[Jobs/Variants/bureaucrat--steward|Steward]] Jobs, which turns Consumer Goods into Unity, Trade, and Amenities.

Branch Office Planets can create General Strike jobs from libertarian or cooperative whenever species rights are inadequate.

Branch Offices force Labor Right Factions if able.

### Scripted modifiers

- **Election Term Years:** -50%
- **Egalitarian Ethic Attraction:** +50%
- **Attunement The Cradle Of Souls:** `@civic_attunement1`

## Job interactions

### [[Jobs/bureaucrat|Bureaucrat]]

**Job variants**

- [[Jobs/Variants/bureaucrat--steward_anarchy|Labor Organizer]] — replaces [[Jobs/bureaucrat|Bureaucrat]]
  - **All of the following must be true:**
    - Organizer condition
    - Steward condition
- [[Jobs/Variants/bureaucrat--steward|Steward]] — replaces [[Jobs/bureaucrat|Bureaucrat]]
  - **All of the following must be true:**
    - Megacorp condition
    - Worker Coop Empire condition
- [[Jobs/Variants/bureaucrat--steward_pirate|Steward Captain]] — replaces [[Jobs/bureaucrat|Bureaucrat]]
  - **All of the following must be true:**
    - (Pirate Empire condition **and** Worker Coop Empire condition)
    - not Bureaucrat Is Organizer
- [[Jobs/Variants/bureaucrat--steward_pirate_anarchy|Syndicalist Officer]] — replaces [[Jobs/bureaucrat|Bureaucrat]]
  - **All of the following must be true:**
    - (Steward Pirate condition **or** Commandante Pirate condition)
    - Organizer condition

### [[Jobs/general_striker|General Strike]]

- Provided through **Local Union Office** (+100 jobs)
- Provided through **Underground Railroad** (+100 jobs)

### [[Jobs/miner|Miner]]

- Provided through **Underground Railroad** (+500 jobs)

### [[Jobs/bath_attendant|Spa Attendant]]

- Planet effects — Bureaucrat Bonus Workforce: +2.5% — when Non Hierarchical condition **and** (not Forever Cruise **or** Country Flag: Forever Cruise Over)

### [[Jobs/underground_railroad_conductor|Underground Railroad Conductor]]

- Provided through **Underground Railroad** (+100 jobs)

> [!info]- Description-only job references (2)
> - [[Jobs/executive|Executive]]
> - [[Jobs/manager|Manager]]

## Requirements

### Empire availability

- **One of the following must be true:**
  - Corporate
  - [[Civics/civic_galactic_sovereign_megacorp|Corporate Sovereign]]

### Selection requirements

- **Ethics**
  - **All of the following must be true:**
    - **One of the following must be true:**
      - Libertarian
      - Fanatic Libertarian
    - **One of the following must be true:**
      - Cooperative
      - Fanatic Cooperative
    - **None of the following may be true:**
      - Xenophobe
      - Fanatic Xenophobe
- **Civics**
  - **None of the following may be true:**
    - [[Civics/civic_corporate_hedonism|Corporate Hedonism]]
    - [[Civics/civic_ruthless_competition|Ruthless Competition]]
    - [[Civics/civic_cutthroat_politics|Cutthroat Politics]]
    - [[Civics/civic_police_state|Police State]]
    - [[Civics/civic_criminal_heritage|Criminal Heritage]]
    - [[Civics/civic_military_dictatorship_corporate|Pirate Lord]]
    - [[Civics/civic_labour_unions|Labor Unions]]
- **Origin:** not Pre-Industrial Age

## Council position

### General Secretary of Unions

**Eligible leaders:** Commander, Official

- Trade per 100 Stewards: +0.25
- Amenities per 100 Stewards: 25
- Ethics Shift Chance from Local Union Office: +20%
- Ethics Shift Chance from Underground Railroad: +20%

**Per Councilor level**

- **Bureaucrats Trade Production:** +0.25

_Source: [`common/governments/councilors/00_ethics_rebuild_councilors.txt:12-28`](../../common/governments/councilors/00_ethics_rebuild_councilors.txt)_

> [!info]- Technical details and source
> **Game ID:** `civic_worker_coop`
>
> **Classification:** Vanilla Override
>
> **Effective source:** [`common/governments/civics/EaC_civics.txt:9708-9781`](../../common/governments/civics/EaC_civics.txt)
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_worker_coop|Worker Cooperative]] → [[Jobs/bath_attendant|Spa Attendant]] · changes output or upkeep** (`exact`) — conditional job block `triggered_planet_modifier` via `is_egalitarian`, `is_fanatic_egalitarian`, `is_fanatic_socialism`, `is_non_hierarchical`, `is_socialism` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:2415-2426`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Planet effects — Bureaucrat Bonus Workforce: +2.5% — when Non Hierarchical condition **and** (not Forever Cruise **or** Country Flag: Forever Cruise Over)
> >   - Condition: (Non Hierarchical condition **and** (not Forever Cruise **or** Country Flag: Forever Cruise Over))
> > - **[[Civics/civic_worker_coop|Worker Cooperative]] → [[Jobs/executive|Executive]] · mentions the job** (`textual`) — localization `civic_tooltip_worker_coop_effects` — [`localisation/english/replace/ethic_rebuild_l_english.yml:930`](../../localisation/english/replace/ethic_rebuild_l_english.yml)
> >   - Interaction: Mentions the job
> > - **[[Civics/civic_worker_coop|Worker Cooperative]] → [[Jobs/general_striker|General Strike]] · provides jobs through a structure** (`derived`) — structure availability in `building_local_union_headquaters` (scripted triggers followed) — [`common/buildings/ethic_branch_office_buildings.txt:52`](../../common/buildings/ethic_branch_office_buildings.txt)
> >   - Interaction: Provided through **Local Union Office** (+100 jobs)
> >   - Condition: (Branch Office **and** (((Country Type: Primplayer Ethic Fanatic Nation **or** Country Type: Primplayer Ethic Fanatic Nation Nomadic) **and** [[Civics/civic_worker_coop|Worker Cooperative]]) **and** Worker Coop Empire condition))
> > - **[[Civics/civic_worker_coop|Worker Cooperative]] → [[Jobs/general_striker|General Strike]] · provides jobs through a structure** (`derived`) — structure availability in `building_underground_railroad_office` (scripted triggers followed) — [`common/buildings/ethic_branch_office_buildings.txt:200`](../../common/buildings/ethic_branch_office_buildings.txt)
> >   - Interaction: Provided through **Underground Railroad** (+100 jobs)
> >   - Condition: (Branch Office **and** Worker Coop Empire condition **and** (Policy Flag: Allowed **or** Type: Stratified Economy))
> > - **[[Civics/civic_worker_coop|Worker Cooperative]] → [[Jobs/manager|Manager]] · mentions the job** (`textual`) — localization `civic_tooltip_worker_coop_effects` — [`localisation/english/replace/ethic_rebuild_l_english.yml:930`](../../localisation/english/replace/ethic_rebuild_l_english.yml)
> >   - Interaction: Mentions the job
> > - **[[Civics/civic_worker_coop|Worker Cooperative]] → [[Jobs/miner|Miner]] · provides jobs through a structure** (`derived`) — structure availability in `building_underground_railroad_office` (scripted triggers followed) — [`common/buildings/ethic_branch_office_buildings.txt:214`](../../common/buildings/ethic_branch_office_buildings.txt)
> >   - Interaction: Provided through **Underground Railroad** (+500 jobs)
> >   - Condition: (Branch Office **and** Worker Coop Empire condition **and** (Policy Flag: Allowed **or** Type: Stratified Economy))
> > - **[[Civics/civic_worker_coop|Worker Cooperative]] → [[Jobs/steward|Steward]] · mentions the job** (`textual`) — localization `civic_tooltip_worker_coop_effects` — [`localisation/english/replace/ethic_rebuild_l_english.yml:930`](../../localisation/english/replace/ethic_rebuild_l_english.yml)
> >   - Interaction: Mentions the job
> > - **[[Civics/civic_worker_coop|Worker Cooperative]] → [[Jobs/underground_railroad_conductor|Underground Railroad Conductor]] · provides jobs through a structure** (`derived`) — structure availability in `building_underground_railroad_office` (scripted triggers followed) — [`common/buildings/ethic_branch_office_buildings.txt:191`](../../common/buildings/ethic_branch_office_buildings.txt)
> >   - Interaction: Provided through **Underground Railroad** (+100 jobs)
> >   - Condition: (Branch Office **and** Worker Coop Empire condition **and** (Policy Flag: Allowed **or** Type: Stratified Economy))
> > - **[[Civics/civic_worker_coop|Worker Cooperative]] → [[Jobs/Variants/bureaucrat--steward|Steward]] · is part of the variant condition** (`exact`) — swap trigger via `bureaucrat_is_steward`, `is_megacorp`, `is_worker_coop_empire` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:1455-1465`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Part of the activation condition: (Megacorp condition **and** Worker Coop Empire condition)
> >   - Condition: (Megacorp condition **and** Worker Coop Empire condition)
> > - **[[Civics/civic_worker_coop|Worker Cooperative]] → [[Jobs/Variants/bureaucrat--steward_anarchy|Labor Organizer]] · is part of the variant condition** (`exact`) — swap trigger via `bureaucrat_is_organizer`, `bureaucrat_is_steward`, `is_anarchist_empire`, `is_egalitarian`, `is_fanatic_egalitarian`, `is_fanatic_socialism`, `is_megacorp`, `is_socialism`, `is_worker_coop_empire` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:1725-1736`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Part of the activation condition: (Organizer condition **and** Steward condition)
> >   - Condition: (Organizer condition **and** Steward condition)
> > - **[[Civics/civic_worker_coop|Worker Cooperative]] → [[Jobs/Variants/bureaucrat--steward_pirate|Steward Captain]] · is part of the variant condition** (`exact`) — swap trigger via `bureaucrat_is_steward_pirate`, `is_pirate_empire`, `is_worker_coop_empire` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:1750-1761`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Part of the activation condition: ((Pirate Empire condition **and** Worker Coop Empire condition) **and** not Bureaucrat Is Organizer)
> >   - Condition: ((Pirate Empire condition **and** Worker Coop Empire condition) **and** not Bureaucrat Is Organizer)
> > - **[[Civics/civic_worker_coop|Worker Cooperative]] → [[Jobs/Variants/bureaucrat--steward_pirate_anarchy|Syndicalist Officer]] · is part of the variant condition** (`exact`) — swap trigger via `bureaucrat_is_organizer`, `bureaucrat_is_steward_pirate`, `is_anarchist_empire`, `is_egalitarian`, `is_fanatic_egalitarian`, `is_fanatic_socialism`, `is_pirate_empire`, `is_socialism`, `is_worker_coop_empire`, `politician_is_commandante_pirate` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:1763-1777`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Part of the activation condition: ((Steward Pirate condition **or** Commandante Pirate condition) **and** Organizer condition)
> >   - Condition: ((Steward Pirate condition **or** Commandante Pirate condition) **and** Organizer condition)

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
