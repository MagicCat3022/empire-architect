---
entity_type: "civic"
game_id: "civic_void_reavers"
name: "Void Reavers"
aliases:
  - "Void Reavers"
source_type: "vanilla-override"
job_count: 8
job_variant_count: 22
council_position_count: 1
cover: "[[Assets/Icons/Civics/civic_void_reavers.png]]"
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

# Void Reavers

![[Assets/Icons/Civics/civic_void_reavers.png|112]]

> [!summary] At a glance
> Freebooters of the stars, this society has only vague notions of property. They respect the right of the strong and the cunning to seize ill-protected riches for themselves.

## Civic effects

- Unlocks the Plundering bombardment stance, which allows us to steal resources produced on a planet.
- Additional Waystation Modules: Defenses and Piracy Modules.- Can build special Pirate Haven Buildings
Criminal Heritage & Pirate Lord civics both unlock Pirate Enclaves
Pirate Enclaves are a special type of Mercenary Enclave that cause every in-system Criminal Job to produce a small amount of Trade instead of Crime.

- Starts with Pirate Leadership technology.

### Scripted modifiers

- **Ship Military Alloys Cost:** -5%
- **Ship Military Energy Upkeep:** +5%
- **Attunement The Eater Of Worlds:** `@civic_attunement1`

## Job interactions

### [[Jobs/bureaucrat|Bureaucrat]]

- Provided through **Pirate Haven** (+100 jobs)

**Job variants**

- [[Jobs/Variants/bureaucrat--pirate_quartermaster|Quartermaster]] — replaces [[Jobs/bureaucrat|Bureaucrat]]
  - **All of the following must be true:**
    - Pirate Empire condition
    - not Bureaucrat Is Organizer
- [[Jobs/Variants/bureaucrat--steward_pirate|Steward Captain]] — replaces [[Jobs/bureaucrat|Bureaucrat]]
  - **All of the following must be true:**
    - (Pirate Empire condition **and** Worker Coop Empire condition)
    - not Bureaucrat Is Organizer
- [[Jobs/Variants/bureaucrat--steward_pirate_anarchy|Syndicalist Officer]] — replaces [[Jobs/bureaucrat|Bureaucrat]]
  - **All of the following must be true:**
    - (Steward Pirate condition **or** Commandante Pirate condition)
    - Organizer condition

### [[Jobs/criminal|Criminal]]

- Provided through **Pirate Haven** (+100 jobs)

### [[Jobs/enforcer|Enforcer]]

- Provided through **Pirate Haven** (+100 jobs)

**Job variants**

- [[Jobs/Variants/enforcer--pirate_combat_instructor|Pirate Combat Instructor]] — replaces [[Jobs/enforcer|Enforcer]]
  - **All of the following must be true:**
    - ([[Civics/civic_anarchy_ideals|Anarchist Ideals]] **or** [[Civics/civic_anarchy_utopia|Anarchist Utopia]] **or** [[Civics/civic_civil_education|Civil Education]])
    - Pirate Empire condition

### [[Jobs/gladiator|Gladiator]]

- Planet effects — Capitalism Ethic Attraction: +0.1% — when not Gestalt **and** (Mercenary condition **or** Pirate condition)

### [[Jobs/commandante_pirate_offworld|Offworld Pirate Captain]]

- Provided through **Pirate Haven** (-100 jobs)
- Provided through **Pirate Haven** (+100 jobs)

### [[Jobs/steward_pirate_offworld|Offworld Steward Captain]]

- Provided through **Pirate Haven** (-100 jobs)
- Provided through **Pirate Haven** (+100 jobs)

### [[Jobs/politician|Politician]]

- Produces -1 Unity — when Commandante condition **or** Commandante Pirate condition
- Produces +3 Trade; Planet effects — Orbital Bombardment Damage: -10%; Stability: +3; Defense Armies: +1; Empire effects — Naval Cap: +2; Government Ethic Attraction: -1.5% — when Commandante Pirate condition
- Provided through **Pirate Haven** (+100 jobs)

**Job variants**

- [[Jobs/Variants/politician--commandante_pirate|Pirate Captain]] — replaces [[Jobs/politician|Politician]] when Pirate Empire condition
- [[Jobs/Variants/politician--noble_commandante_pirate|Pirate Noble]] — replaces [[Jobs/politician|Politician]]
  - **All of the following must be true:**
    - Noble condition
    - Commandante Pirate condition

### [[Jobs/soldier|Soldier]]

- Provided through **Pirate Haven** (+100 jobs)
- Provided through **Pirate Haven** (+0.03 jobs)

**Job variants**

- [[Jobs/Variants/soldier--necromancer_pirate|Dread Pirate]] — replaces [[Jobs/soldier|Soldier]]
  - **All of the following must be true:**
    - Pirate condition
    - Necromancer condition
- [[Jobs/Variants/soldier--death_knight_pirate|Dread Pirate Knight]] — replaces [[Jobs/soldier|Soldier]]
  - **All of the following must be true:**
    - Pirate condition
    - Necromancer condition
    - Templar condition
- [[Jobs/Variants/soldier--death_trader_pirate|Dread Privateer]] — replaces [[Jobs/soldier|Soldier]]
  - **All of the following must be true:**
    - Pirate condition
    - Mercenary condition
    - Necromancer condition
- [[Jobs/Variants/soldier--grey_paladin_pirate|Dread Privateer Knight]] — replaces [[Jobs/soldier|Soldier]]
  - **All of the following must be true:**
    - Pirate condition
    - Necromancer condition
    - Mercenary condition
    - Templar condition
- [[Jobs/Variants/soldier--soldier_pirate|Pirate]] — replaces [[Jobs/soldier|Soldier]] when Pirate Empire condition
- [[Jobs/Variants/soldier--templar_pirate|Pirate Knight]] — replaces [[Jobs/soldier|Soldier]]
  - **All of the following must be true:**
    - Pirate condition
    - Templar condition
- [[Jobs/Variants/soldier--mercenary_pirate|Privateer]] — replaces [[Jobs/soldier|Soldier]]
  - **All of the following must be true:**
    - Pirate condition
    - Mercenary condition
- [[Jobs/Variants/soldier--saint_mercenary_pirate|Privateer Paladin]] — replaces [[Jobs/soldier|Soldier]]
  - **All of the following must be true:**
    - Pirate condition
    - Mercenary condition
    - Templar condition

## Requirements

### Empire availability

- **Ethics:** not Gestalt Consciousness

### Selection requirements

- Nomadic
- **Ethics**
  - **All of the following must be true:**
    - **One of the following must be true:**
      - Competitive
      - Fanatic Competitive
      - Fanatic Militarist
      - Militarist
    - **None of the following may be true:**
      - Xenophile
      - Fanatic Xenophile
      - Pacifist
      - Fanatic Pacifist
- **Civics**
  - **None of the following may be true:**
    - [[Civics/civic_fanatic_purifiers|Fanatic Purifiers]]
    - [[Civics/civic_scorched_earth|Scorched World Heralds]]
- **Origin:** not Forever Cruise

## Council position

### Master Gunner

**Eligible leaders:** Commander, Official

**Per Councilor level**

- **Shipclass Starbase Hull:** +5%
- **Shipclass Starbase Damage:** +5%

_Source: `vanilla:common/governments/councilors/08_nomads_councilors.txt:47-67`_

> [!info]- Technical details and source
> **Game ID:** `civic_void_reavers`
>
> **Classification:** Vanilla Override
>
> **Effective source:** `Ethics and Civics Classic:common/governments/civics/EaC_civics.txt:10852-10947`
>
> **Definitions in the playset:** 2 (the file that loads last wins)
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_void_reavers|Void Reavers]] → [[Jobs/bureaucrat|Bureaucrat]] · provides jobs through a structure** (`derived`) — structure availability in `building_pirate_haven` (scripted triggers followed) — `Ethics and Civics Classic:common/buildings/ethic_branch_office_buildings.txt:4017`
> >   - Interaction: Provided through **Pirate Haven** (+100 jobs)
> >   - Condition: (Branch Office **and** (Pirate Empire condition **or** Illegal Criminal condition) **and** (Overlord: Prev.branch Office Owner **or** (Commercial Pact: Prev.owner **or** In Federation With: Prev.owner **or** Criminal Syndicate **or** [[Civics/civic_ruthless_competition|Ruthless Competition]]) **or** (Fail Text: Trade Pact **and** (Observation Outpost **and** Modifier: Trade Pact))))
> > - **[[Civics/civic_void_reavers|Void Reavers]] → [[Jobs/bureaucrat|Bureaucrat]] · provides jobs through a structure** (`derived`) — structure availability in `building_pirate_haven_2` (scripted triggers followed) — `Ethics and Civics Classic:common/buildings/ethic_rebuild_buildings.txt:923`; structure availability in `building_pirate_haven_2` (scripted triggers followed) — `Ethics and Civics Classic:common/buildings/ethic_rebuild_buildings.txt:943`
> >   - Interaction: Provided through **Pirate Haven** (+100 jobs)
> >   - Condition: Pirate Empire condition
> > - **[[Civics/civic_void_reavers|Void Reavers]] → [[Jobs/commandante_pirate_offworld|Offworld Pirate Captain]] · provides jobs through a structure** (`derived`) — structure availability in `building_pirate_haven` (scripted triggers followed) — `Ethics and Civics Classic:common/buildings/ethic_branch_office_buildings.txt:3992`
> >   - Interaction: Provided through **Pirate Haven** (-100 jobs)
> >   - Condition: (Branch Office **and** (Pirate Empire condition **or** Illegal Criminal condition) **and** (Overlord: Prev.branch Office Owner **or** (Commercial Pact: Prev.owner **or** In Federation With: Prev.owner **or** Criminal Syndicate **or** [[Civics/civic_ruthless_competition|Ruthless Competition]]) **or** (Fail Text: Trade Pact **and** (Observation Outpost **and** Modifier: Trade Pact))))
> > - **[[Civics/civic_void_reavers|Void Reavers]] → [[Jobs/commandante_pirate_offworld|Offworld Pirate Captain]] · provides jobs through a structure** (`derived`) — structure availability in `building_pirate_haven` (scripted triggers followed) — `Ethics and Civics Classic:common/buildings/ethic_branch_office_buildings.txt:3981`
> >   - Interaction: Provided through **Pirate Haven** (+100 jobs)
> >   - Condition: (Branch Office **and** (Pirate Empire condition **or** Illegal Criminal condition) **and** (Overlord: Prev.branch Office Owner **or** (Commercial Pact: Prev.owner **or** In Federation With: Prev.owner **or** Criminal Syndicate **or** [[Civics/civic_ruthless_competition|Ruthless Competition]]) **or** (Fail Text: Trade Pact **and** (Observation Outpost **and** Modifier: Trade Pact))))
> > - **[[Civics/civic_void_reavers|Void Reavers]] → [[Jobs/criminal|Criminal]] · provides jobs through a structure** (`derived`) — structure availability in `building_pirate_haven` (scripted triggers followed) — `Ethics and Civics Classic:common/buildings/ethic_branch_office_buildings.txt:3970`
> >   - Interaction: Provided through **Pirate Haven** (+100 jobs)
> >   - Condition: (Branch Office **and** (Pirate Empire condition **or** Illegal Criminal condition) **and** (Overlord: Prev.branch Office Owner **or** (Commercial Pact: Prev.owner **or** In Federation With: Prev.owner **or** Criminal Syndicate **or** [[Civics/civic_ruthless_competition|Ruthless Competition]]) **or** (Fail Text: Trade Pact **and** (Observation Outpost **and** Modifier: Trade Pact))))
> > - **[[Civics/civic_void_reavers|Void Reavers]] → [[Jobs/enforcer|Enforcer]] · provides jobs through a structure** (`derived`) — structure availability in `building_pirate_haven_2` (scripted triggers followed) — `Ethics and Civics Classic:common/buildings/ethic_rebuild_buildings.txt:942`
> >   - Interaction: Provided through **Pirate Haven** (+100 jobs)
> >   - Condition: Pirate Empire condition
> > - **[[Civics/civic_void_reavers|Void Reavers]] → [[Jobs/gladiator|Gladiator]] · changes output or upkeep** (`exact`) — conditional job block `triggered_planet_modifier` via `is_pirate_empire`, `soldier_is_mercenary`, `soldier_is_pirate` — `Ethics and Civics Classic:common/pop_jobs/ethic_rebuild_jobs.txt:3760-3769`
> >   - Interaction: Planet effects — Capitalism Ethic Attraction: +0.1% — when not Gestalt **and** (Mercenary condition **or** Pirate condition)
> >   - Condition: (not Gestalt **and** (Mercenary condition **or** Pirate condition))
> > - **[[Civics/civic_void_reavers|Void Reavers]] → [[Jobs/politician|Politician]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` via `is_pirate_empire`, `is_stratocracy`, `politician_is_commandante`, `politician_is_commandante_pirate` — `Ethics and Civics Classic:common/pop_jobs/01_ruler_jobs_EaC.txt:429-439`
> >   - Interaction: Produces -1 Unity — when Commandante condition **or** Commandante Pirate condition
> >   - Condition: (Commandante condition **or** Commandante Pirate condition)
> > - **[[Civics/civic_void_reavers|Void Reavers]] → [[Jobs/politician|Politician]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` via `is_pirate_empire`, `politician_is_commandante_pirate` — `Ethics and Civics Classic:common/pop_jobs/01_ruler_jobs_EaC.txt:441-450`; conditional job block `triggered_country_modifier` via `is_pirate_empire`, `politician_is_commandante_pirate` — `Ethics and Civics Classic:common/pop_jobs/01_ruler_jobs_EaC.txt:597-604`; conditional job block `triggered_planet_modifier` via `is_pirate_empire`, `politician_is_commandante_pirate` — `Ethics and Civics Classic:common/pop_jobs/01_ruler_jobs_EaC.txt:605-612`
> >   - Interaction: Produces +3 Trade; Planet effects — Orbital Bombardment Damage: -10%; Stability: +3; Defense Armies: +1; Empire effects — Naval Cap: +2; Government Ethic Attraction: -1.5% — when Commandante Pirate condition
> >   - Condition: Commandante Pirate condition
> > - **[[Civics/civic_void_reavers|Void Reavers]] → [[Jobs/politician|Politician]] · provides jobs through a structure** (`derived`) — structure availability in `building_pirate_haven` (scripted triggers followed) — `Ethics and Civics Classic:common/buildings/ethic_branch_office_buildings.txt:3993`
> >   - Interaction: Provided through **Pirate Haven** (+100 jobs)
> >   - Condition: (Branch Office **and** (Pirate Empire condition **or** Illegal Criminal condition) **and** (Overlord: Prev.branch Office Owner **or** (Commercial Pact: Prev.owner **or** In Federation With: Prev.owner **or** Criminal Syndicate **or** [[Civics/civic_ruthless_competition|Ruthless Competition]]) **or** (Fail Text: Trade Pact **and** (Observation Outpost **and** Modifier: Trade Pact))))
> > - **[[Civics/civic_void_reavers|Void Reavers]] → [[Jobs/politician|Politician]] · provides jobs through a structure** (`derived`) — structure availability in `building_pirate_haven_2` (scripted triggers followed) — `Ethics and Civics Classic:common/buildings/ethic_rebuild_buildings.txt:935`
> >   - Interaction: Provided through **Pirate Haven** (+100 jobs)
> >   - Condition: Pirate Empire condition
> > - **[[Civics/civic_void_reavers|Void Reavers]] → [[Jobs/soldier|Soldier]] · provides jobs through a structure** (`derived`) — structure availability in `building_pirate_haven` (scripted triggers followed) — `Ethics and Civics Classic:common/buildings/ethic_branch_office_buildings.txt:4005`
> >   - Interaction: Provided through **Pirate Haven** (+100 jobs)
> >   - Condition: (Branch Office **and** (Pirate Empire condition **or** Illegal Criminal condition) **and** (Overlord: Prev.branch Office Owner **or** (Commercial Pact: Prev.owner **or** In Federation With: Prev.owner **or** Criminal Syndicate **or** [[Civics/civic_ruthless_competition|Ruthless Competition]]) **or** (Fail Text: Trade Pact **and** (Observation Outpost **and** Modifier: Trade Pact))))
> > - **[[Civics/civic_void_reavers|Void Reavers]] → [[Jobs/soldier|Soldier]] · provides jobs through a structure** (`derived`) — structure availability in `building_pirate_haven_2` (scripted triggers followed) — `Ethics and Civics Classic:common/buildings/ethic_rebuild_buildings.txt:922`
> >   - Interaction: Provided through **Pirate Haven** (+0.03 jobs)
> >   - Condition: Pirate Empire condition
> > - **[[Civics/civic_void_reavers|Void Reavers]] → [[Jobs/steward_pirate_offworld|Offworld Steward Captain]] · provides jobs through a structure** (`derived`) — structure availability in `building_pirate_haven` (scripted triggers followed) — `Ethics and Civics Classic:common/buildings/ethic_branch_office_buildings.txt:4016`
> >   - Interaction: Provided through **Pirate Haven** (-100 jobs)
> >   - Condition: (Branch Office **and** (Pirate Empire condition **or** Illegal Criminal condition) **and** (Overlord: Prev.branch Office Owner **or** (Commercial Pact: Prev.owner **or** In Federation With: Prev.owner **or** Criminal Syndicate **or** [[Civics/civic_ruthless_competition|Ruthless Competition]]) **or** (Fail Text: Trade Pact **and** (Observation Outpost **and** Modifier: Trade Pact))))
> > - **[[Civics/civic_void_reavers|Void Reavers]] → [[Jobs/steward_pirate_offworld|Offworld Steward Captain]] · provides jobs through a structure** (`derived`) — structure availability in `building_pirate_haven` (scripted triggers followed) — `Ethics and Civics Classic:common/buildings/ethic_branch_office_buildings.txt:4004`
> >   - Interaction: Provided through **Pirate Haven** (+100 jobs)
> >   - Condition: (Branch Office **and** (Pirate Empire condition **or** Illegal Criminal condition) **and** (Overlord: Prev.branch Office Owner **or** (Commercial Pact: Prev.owner **or** In Federation With: Prev.owner **or** Criminal Syndicate **or** [[Civics/civic_ruthless_competition|Ruthless Competition]]) **or** (Fail Text: Trade Pact **and** (Observation Outpost **and** Modifier: Trade Pact))))
> > - **[[Civics/civic_void_reavers|Void Reavers]] → [[Jobs/Variants/bureaucrat--pirate_quartermaster|Quartermaster]] · is part of the variant condition** (`exact`) — swap trigger via `is_pirate_empire`, `politician_is_commandante_pirate` — `Ethics and Civics Classic:common/pop_jobs/02_specialist_jobs_EaC.txt:1737-1747`
> >   - Interaction: Part of the activation condition: (Pirate Empire condition **and** not Bureaucrat Is Organizer)
> >   - Condition: (Pirate Empire condition **and** not Bureaucrat Is Organizer)
> > - **[[Civics/civic_void_reavers|Void Reavers]] → [[Jobs/Variants/bureaucrat--steward_pirate|Steward Captain]] · is part of the variant condition** (`exact`) — swap trigger via `bureaucrat_is_steward_pirate`, `is_pirate_empire`, `is_worker_coop_empire` — `Ethics and Civics Classic:common/pop_jobs/02_specialist_jobs_EaC.txt:1749-1760`
> >   - Interaction: Part of the activation condition: ((Pirate Empire condition **and** Worker Coop Empire condition) **and** not Bureaucrat Is Organizer)
> >   - Condition: ((Pirate Empire condition **and** Worker Coop Empire condition) **and** not Bureaucrat Is Organizer)
> > - **[[Civics/civic_void_reavers|Void Reavers]] → [[Jobs/Variants/bureaucrat--steward_pirate_anarchy|Syndicalist Officer]] · is part of the variant condition** (`exact`) — swap trigger via `bureaucrat_is_organizer`, `bureaucrat_is_steward_pirate`, `is_anarchist_empire`, `is_egalitarian`, `is_fanatic_egalitarian`, `is_fanatic_socialism`, `is_pirate_empire`, `is_socialism`, `is_worker_coop_empire`, `politician_is_commandante_pirate` — `Ethics and Civics Classic:common/pop_jobs/02_specialist_jobs_EaC.txt:1762-1776`
> >   - Interaction: Part of the activation condition: ((Steward Pirate condition **or** Commandante Pirate condition) **and** Organizer condition)
> >   - Condition: ((Steward Pirate condition **or** Commandante Pirate condition) **and** Organizer condition)
> > - **[[Civics/civic_void_reavers|Void Reavers]] → [[Jobs/Variants/enforcer--pirate_combat_instructor|Pirate Combat Instructor]] · is part of the variant condition** (`exact`) — swap trigger via `enforcer_is_pirate_combat_instructor`, `is_pirate_empire` — `Ethics and Civics Classic:common/pop_jobs/02_specialist_jobs_EaC.txt:834-844`
> >   - Interaction: Part of the activation condition: (([[Civics/civic_anarchy_ideals|Anarchist Ideals]] **or** [[Civics/civic_anarchy_utopia|Anarchist Utopia]] **or** [[Civics/civic_civil_education|Civil Education]]) **and** Pirate Empire condition)
> >   - Condition: (([[Civics/civic_anarchy_ideals|Anarchist Ideals]] **or** [[Civics/civic_anarchy_utopia|Anarchist Utopia]] **or** [[Civics/civic_civil_education|Civil Education]]) **and** Pirate Empire condition)
> > - **[[Civics/civic_void_reavers|Void Reavers]] → [[Jobs/Variants/politician--commandante_pirate|Pirate Captain]] · is part of the variant condition** (`exact`) — swap trigger via `is_pirate_empire`, `politician_is_commandante_pirate` — `Ethics and Civics Classic:common/pop_jobs/01_ruler_jobs_EaC.txt:224-232`
> >   - Interaction: Part of the activation condition: Pirate Empire condition
> >   - Condition: Pirate Empire condition
> > - **[[Civics/civic_void_reavers|Void Reavers]] → [[Jobs/Variants/politician--noble_commandante_pirate|Pirate Noble]] · is part of the variant condition** (`exact`) — swap trigger via `is_pirate_empire`, `politician_is_commandante_pirate`, `politician_is_noble` — `Ethics and Civics Classic:common/pop_jobs/01_ruler_jobs_EaC.txt:262-271`
> >   - Interaction: Part of the activation condition: (Noble condition **and** Commandante Pirate condition)
> >   - Condition: (Noble condition **and** Commandante Pirate condition)
> > - **[[Civics/civic_void_reavers|Void Reavers]] → [[Jobs/Variants/primitive_warrior_2--death_knight_pirate|Dread Pirate Knight]] · is part of the variant condition** (`exact`) — swap trigger via `is_pirate_empire`, `soldier_is_necromancer`, `soldier_is_pirate`, `soldier_is_templar` — `Ethics and Civics Classic:common/pop_jobs/PrimPlayer_primitive_jobs.txt:2311-2322`
> >   - Interaction: Part of the activation condition: (Pirate condition **and** Necromancer condition **and** Templar condition)
> >   - Condition: (Pirate condition **and** Necromancer condition **and** Templar condition)
> > - **[[Civics/civic_void_reavers|Void Reavers]] → [[Jobs/Variants/primitive_warrior_2--death_trader_pirate|Dread Privateer]] · is part of the variant condition** (`exact`) — swap trigger via `is_pirate_empire`, `soldier_is_mercenary`, `soldier_is_necromancer`, `soldier_is_pirate` — `Ethics and Civics Classic:common/pop_jobs/PrimPlayer_primitive_jobs.txt:2299-2310`
> >   - Interaction: Part of the activation condition: (Pirate condition **and** Mercenary condition **and** Necromancer condition)
> >   - Condition: (Pirate condition **and** Mercenary condition **and** Necromancer condition)
> > - **[[Civics/civic_void_reavers|Void Reavers]] → [[Jobs/Variants/primitive_warrior_2--grey_paladin_pirate|Dread Privateer Knight]] · is part of the variant condition** (`exact`) — swap trigger via `is_pirate_empire`, `soldier_is_mercenary`, `soldier_is_necromancer`, `soldier_is_pirate`, `soldier_is_templar` — `Ethics and Civics Classic:common/pop_jobs/PrimPlayer_primitive_jobs.txt:2334-2346`
> >   - Interaction: Part of the activation condition: (Pirate condition **and** Necromancer condition **and** Mercenary condition **and** Templar condition)
> >   - Condition: (Pirate condition **and** Necromancer condition **and** Mercenary condition **and** Templar condition)
> > - **[[Civics/civic_void_reavers|Void Reavers]] → [[Jobs/Variants/primitive_warrior_2--mercenary_pirate|Privateer]] · is part of the variant condition** (`exact`) — swap trigger via `is_pirate_empire`, `soldier_is_mercenary`, `soldier_is_pirate` — `Ethics and Civics Classic:common/pop_jobs/PrimPlayer_primitive_jobs.txt:2279-2288`
> >   - Interaction: Part of the activation condition: (Pirate condition **and** Mercenary condition)
> >   - Condition: (Pirate condition **and** Mercenary condition)
> > - **[[Civics/civic_void_reavers|Void Reavers]] → [[Jobs/Variants/primitive_warrior_2--necromancer_pirate|Dread Pirate]] · is part of the variant condition** (`exact`) — swap trigger via `is_pirate_empire`, `soldier_is_necromancer`, `soldier_is_pirate` — `Ethics and Civics Classic:common/pop_jobs/PrimPlayer_primitive_jobs.txt:2269-2278`
> >   - Interaction: Part of the activation condition: (Pirate condition **and** Necromancer condition)
> >   - Condition: (Pirate condition **and** Necromancer condition)
> > - **[[Civics/civic_void_reavers|Void Reavers]] → [[Jobs/Variants/primitive_warrior_2--saint_mercenary_pirate|Privateer Paladin]] · is part of the variant condition** (`exact`) — swap trigger via `is_pirate_empire`, `soldier_is_mercenary`, `soldier_is_pirate`, `soldier_is_templar` — `Ethics and Civics Classic:common/pop_jobs/PrimPlayer_primitive_jobs.txt:2323-2333`
> >   - Interaction: Part of the activation condition: (Pirate condition **and** Mercenary condition **and** Templar condition)
> >   - Condition: (Pirate condition **and** Mercenary condition **and** Templar condition)
> > - **[[Civics/civic_void_reavers|Void Reavers]] → [[Jobs/Variants/primitive_warrior_2--soldier_pirate|Pirate]] · is part of the variant condition** (`exact`) — swap trigger via `is_pirate_empire`, `soldier_is_pirate` — `Ethics and Civics Classic:common/pop_jobs/PrimPlayer_primitive_jobs.txt:2259-2268`
> >   - Interaction: Part of the activation condition: Pirate Empire condition
> >   - Condition: Pirate Empire condition
> > - **[[Civics/civic_void_reavers|Void Reavers]] → [[Jobs/Variants/primitive_warrior_2--templar_pirate|Pirate Knight]] · is part of the variant condition** (`exact`) — swap trigger via `is_pirate_empire`, `soldier_is_pirate`, `soldier_is_templar` — `Ethics and Civics Classic:common/pop_jobs/PrimPlayer_primitive_jobs.txt:2289-2298`
> >   - Interaction: Part of the activation condition: (Pirate condition **and** Templar condition)
> >   - Condition: (Pirate condition **and** Templar condition)
> > - **[[Civics/civic_void_reavers|Void Reavers]] → [[Jobs/Variants/soldier--death_knight_pirate|Dread Pirate Knight]] · is part of the variant condition** (`exact`) — swap trigger via `is_pirate_empire`, `soldier_is_necromancer`, `soldier_is_pirate`, `soldier_is_templar` — `Ethics and Civics Classic:common/pop_jobs/02_specialist_jobs_EaC.txt:3100-3111`
> >   - Interaction: Part of the activation condition: (Pirate condition **and** Necromancer condition **and** Templar condition)
> >   - Condition: (Pirate condition **and** Necromancer condition **and** Templar condition)
> > - **[[Civics/civic_void_reavers|Void Reavers]] → [[Jobs/Variants/soldier--death_trader_pirate|Dread Privateer]] · is part of the variant condition** (`exact`) — swap trigger via `is_pirate_empire`, `soldier_is_mercenary`, `soldier_is_necromancer`, `soldier_is_pirate` — `Ethics and Civics Classic:common/pop_jobs/02_specialist_jobs_EaC.txt:3088-3099`
> >   - Interaction: Part of the activation condition: (Pirate condition **and** Mercenary condition **and** Necromancer condition)
> >   - Condition: (Pirate condition **and** Mercenary condition **and** Necromancer condition)
> > - **[[Civics/civic_void_reavers|Void Reavers]] → [[Jobs/Variants/soldier--grey_paladin_pirate|Dread Privateer Knight]] · is part of the variant condition** (`exact`) — swap trigger via `is_pirate_empire`, `soldier_is_mercenary`, `soldier_is_necromancer`, `soldier_is_pirate`, `soldier_is_templar` — `Ethics and Civics Classic:common/pop_jobs/02_specialist_jobs_EaC.txt:3123-3135`
> >   - Interaction: Part of the activation condition: (Pirate condition **and** Necromancer condition **and** Mercenary condition **and** Templar condition)
> >   - Condition: (Pirate condition **and** Necromancer condition **and** Mercenary condition **and** Templar condition)
> > - **[[Civics/civic_void_reavers|Void Reavers]] → [[Jobs/Variants/soldier--mercenary_pirate|Privateer]] · is part of the variant condition** (`exact`) — swap trigger via `is_pirate_empire`, `soldier_is_mercenary`, `soldier_is_pirate` — `Ethics and Civics Classic:common/pop_jobs/02_specialist_jobs_EaC.txt:3068-3077`
> >   - Interaction: Part of the activation condition: (Pirate condition **and** Mercenary condition)
> >   - Condition: (Pirate condition **and** Mercenary condition)
> > - **[[Civics/civic_void_reavers|Void Reavers]] → [[Jobs/Variants/soldier--necromancer_pirate|Dread Pirate]] · is part of the variant condition** (`exact`) — swap trigger via `is_pirate_empire`, `soldier_is_necromancer`, `soldier_is_pirate` — `Ethics and Civics Classic:common/pop_jobs/02_specialist_jobs_EaC.txt:3058-3067`
> >   - Interaction: Part of the activation condition: (Pirate condition **and** Necromancer condition)
> >   - Condition: (Pirate condition **and** Necromancer condition)
> > - **[[Civics/civic_void_reavers|Void Reavers]] → [[Jobs/Variants/soldier--saint_mercenary_pirate|Privateer Paladin]] · is part of the variant condition** (`exact`) — swap trigger via `is_pirate_empire`, `soldier_is_mercenary`, `soldier_is_pirate`, `soldier_is_templar` — `Ethics and Civics Classic:common/pop_jobs/02_specialist_jobs_EaC.txt:3112-3122`
> >   - Interaction: Part of the activation condition: (Pirate condition **and** Mercenary condition **and** Templar condition)
> >   - Condition: (Pirate condition **and** Mercenary condition **and** Templar condition)
> > - **[[Civics/civic_void_reavers|Void Reavers]] → [[Jobs/Variants/soldier--soldier_pirate|Pirate]] · is part of the variant condition** (`exact`) — swap trigger via `is_pirate_empire`, `soldier_is_pirate` — `Ethics and Civics Classic:common/pop_jobs/02_specialist_jobs_EaC.txt:3048-3057`
> >   - Interaction: Part of the activation condition: Pirate Empire condition
> >   - Condition: Pirate Empire condition
> > - **[[Civics/civic_void_reavers|Void Reavers]] → [[Jobs/Variants/soldier--templar_pirate|Pirate Knight]] · is part of the variant condition** (`exact`) — swap trigger via `is_pirate_empire`, `soldier_is_pirate`, `soldier_is_templar` — `Ethics and Civics Classic:common/pop_jobs/02_specialist_jobs_EaC.txt:3078-3087`
> >   - Interaction: Part of the activation condition: (Pirate condition **and** Templar condition)
> >   - Condition: (Pirate condition **and** Templar condition)

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
