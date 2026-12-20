---
entity_type: "civic"
game_id: "civic_corporate_hired_guns"
name: "Asset Protection Specialists"
aliases:
  - "Asset Protection Specialists"
  - "Corporate Hired Guns"
source_type: "vanilla-reference"
job_count: 3
job_variant_count: 20
council_position_count: 1
cover: "[[Assets/Icons/Civics/civic_corporate_hired_guns.png]]"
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

# Asset Protection Specialists

![[Assets/Icons/Civics/civic_corporate_hired_guns.png|112]]

> [!summary] At a glance
> This Megacorporation offers top of the line security services. For the right price, their expertise in violent escalation is sure to turn the tide of any conflict.

## Civic effects

- Trade reward from Military Contracts: +50%
- Ship Fire Rate while under Military Contract: +15%
- Ship Upkeep while under Military Contract: -15%
- Ships in orbit of Hostile colonies have -10% Upkeep.
- Strongholds and Fortresses provide Mercenary Jobs instead of Soldiers.
- Mercenaries act mostly like Soldiers, but also produce some Trade and require Consumer Goods for upkeep.
- The Mercenary Liaison Office Corporate Building generates additional Trade and adds +200 Trader jobs to our Capital.
- Strongholds and Fortresses provide [[Jobs/Variants/primitive_warrior_2--mercenary|Mercenary]] Jobs instead of [[Jobs/soldier|Soldiers]].
- [[Jobs/mercenary|Mercenaries]] act mostly like [[Jobs/soldier|Soldiers]], but also produce some Trade and require Consumer Goods for upkeep.

## Job interactions

### [[Jobs/gladiator|Gladiator]]

- Planet effects — Capitalism Ethic Attraction: +0.1% — when not Gestalt **and** (Mercenary condition **or** Pirate condition)
- Produces +0.25 Trade — when Mercenary condition

**Job variants**

- [[Jobs/Variants/gladiator--death_seller|Death Seller]] — replaces [[Jobs/gladiator|Gladiator]]
  - **All of the following must be true:**
    - Necromancer condition
    - Mercenary condition
- [[Jobs/Variants/gladiator--gladiator_mercenary|Gladiator Mercenary]] — replaces [[Jobs/gladiator|Gladiator]]
  - **All of the following must be true:**
    - not Gestalt
    - ([[Civics/civic_private_militaries|Private Militaries]] **or** [[Civics/civic_private_military_companies|Private Military Companies]] **or** [[Civics/civic_hired_guns|Hired Guns]] **or** [[Civics/civic_corporate_hired_guns|Asset Protection Specialists]])
- [[Jobs/Variants/gladiator--independent_paladin|Independent Paladins]] — replaces [[Jobs/gladiator|Gladiator]]
  - **All of the following must be true:**
    - Mercenary condition
    - Templar condition
- [[Jobs/Variants/gladiator--yellow_death_knight|Yellow Death Knight]] — replaces [[Jobs/gladiator|Gladiator]]
  - **All of the following must be true:**
    - Necromancer condition
    - Mercenary condition
    - Templar condition

### [[Jobs/soldier|Soldier]]

- Produces +2 Trade; Costs 0.5 Consumer Goods — when Mercenary condition
- Produces +2 Trade; Costs 0.25 Consumer Goods — when Mercenary condition

**Job variants**

- [[Jobs/Variants/soldier--death_trader|Death Trader]] — replaces [[Jobs/soldier|Soldier]]
  - **All of the following must be true:**
    - Mercenary condition
    - Necromancer condition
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
- [[Jobs/Variants/soldier--grey_paladin|Grey Profit Paladin]] — replaces [[Jobs/soldier|Soldier]]
  - **All of the following must be true:**
    - Necromancer condition
    - Mercenary condition
    - Templar condition
- [[Jobs/Variants/soldier--mercenary|Mercenary]] — replaces [[Jobs/soldier|Soldier]]
  - **All of the following must be true:**
    - not Gestalt
    - ([[Civics/civic_private_militaries|Private Militaries]] **or** [[Civics/civic_private_military_companies|Private Military Companies]] **or** [[Civics/civic_hired_guns|Hired Guns]] **or** [[Civics/civic_corporate_hired_guns|Asset Protection Specialists]])
- [[Jobs/Variants/soldier--saint_mercenary|Mercenary Paladin]] — replaces [[Jobs/soldier|Soldier]]
  - **All of the following must be true:**
    - Mercenary condition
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
- **Authority:** Corporate
- **Civics:** not [[Civics/civic_hired_guns|Hired Guns]]

### Selection requirements

- Nomadic
- **Ethics**
  - **One of the following must be true:**
    - Militarist
    - Fanatic Militarist
    - Absolute Militarist
- **Civics**
  - **None of the following may be true:**
    - [[Civics/civic_warrior_culture|Warrior Culture]]
    - [[Civics/civic_tankbound_corporate|Corporate Thinktank]]

## Council position

### Asset Security Manager

**Eligible leaders:** Commander, Official

**Per Councilor level**

- **Ship Military Upkeep:** -0.75%

_Source: `vanilla:common/governments/councilors/08_nomads_councilors.txt:154-173`_

## Alternate versions

- [[Civics/civic_hired_guns|Hired Guns]]

> [!info]- Technical details and source
> **Game ID:** `civic_corporate_hired_guns`
>
> **Classification:** Vanilla Reference
>
> **Effective source:** `vanilla:common/governments/civics/03_corporate_civics.txt:2885-2933`
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_corporate_hired_guns|Asset Protection Specialists]] → [[Jobs/gladiator|Gladiator]] · changes output or upkeep** (`exact`) — conditional job block `triggered_planet_modifier` via `is_pirate_empire`, `soldier_is_mercenary`, `soldier_is_pirate` — `Ethics and Civics Classic:common/pop_jobs/ethic_rebuild_jobs.txt:3760-3769`
> >   - Interaction: Planet effects — Capitalism Ethic Attraction: +0.1% — when not Gestalt **and** (Mercenary condition **or** Pirate condition)
> >   - Condition: (not Gestalt **and** (Mercenary condition **or** Pirate condition))
> > - **[[Civics/civic_corporate_hired_guns|Asset Protection Specialists]] → [[Jobs/gladiator|Gladiator]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` via `soldier_is_mercenary` — `Ethics and Civics Classic:common/pop_jobs/ethic_rebuild_jobs.txt:3724-3729`
> >   - Interaction: Produces +0.25 Trade — when Mercenary condition
> >   - Condition: Mercenary condition
> > - **[[Civics/civic_corporate_hired_guns|Asset Protection Specialists]] → [[Jobs/primitive_warrior_2|Soldier]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` via `soldier_is_mercenary` — `Ethics and Civics Classic:common/pop_jobs/PrimPlayer_primitive_jobs.txt:2450-2455`; conditional job block `resources.upkeep` via `soldier_is_mercenary` — `Ethics and Civics Classic:common/pop_jobs/PrimPlayer_primitive_jobs.txt:2480-2485`
> >   - Interaction: Produces +2 Trade; Costs 0.5 Consumer Goods — when Mercenary condition
> >   - Condition: Mercenary condition
> > - **[[Civics/civic_corporate_hired_guns|Asset Protection Specialists]] → [[Jobs/soldier|Soldier]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` via `soldier_is_mercenary` — `Ethics and Civics Classic:common/pop_jobs/02_specialist_jobs_EaC.txt:3166-3171`; conditional job block `resources.upkeep` via `soldier_is_mercenary` — `Ethics and Civics Classic:common/pop_jobs/02_specialist_jobs_EaC.txt:3192-3197`
> >   - Interaction: Produces +2 Trade; Costs 0.25 Consumer Goods — when Mercenary condition
> >   - Condition: Mercenary condition
> > - **[[Civics/civic_corporate_hired_guns|Asset Protection Specialists]] → [[Jobs/Variants/gladiator--death_seller|Death Seller]] · is part of the variant condition** (`exact`) — swap trigger via `soldier_is_mercenary`, `soldier_is_necromancer` — `Ethics and Civics Classic:common/pop_jobs/ethic_rebuild_jobs.txt:3661-3671`
> >   - Interaction: Part of the activation condition: (Necromancer condition **and** Mercenary condition)
> >   - Condition: (Necromancer condition **and** Mercenary condition)
> > - **[[Civics/civic_corporate_hired_guns|Asset Protection Specialists]] → [[Jobs/Variants/gladiator--gladiator_mercenary|Gladiator Mercenary]] · is part of the variant condition** (`exact`) — swap trigger via `soldier_is_mercenary` — `Ethics and Civics Classic:common/pop_jobs/ethic_rebuild_jobs.txt:3609-3618`
> >   - Interaction: Part of the activation condition: (not Gestalt **and** ([[Civics/civic_private_militaries|Private Militaries]] **or** [[Civics/civic_private_military_companies|Private Military Companies]] **or** [[Civics/civic_hired_guns|Hired Guns]] **or** [[Civics/civic_corporate_hired_guns|Asset Protection Specialists]]))
> >   - Condition: (not Gestalt **and** ([[Civics/civic_private_militaries|Private Militaries]] **or** [[Civics/civic_private_military_companies|Private Military Companies]] **or** [[Civics/civic_hired_guns|Hired Guns]] **or** [[Civics/civic_corporate_hired_guns|Asset Protection Specialists]]))
> > - **[[Civics/civic_corporate_hired_guns|Asset Protection Specialists]] → [[Jobs/Variants/gladiator--independent_paladin|Independent Paladins]] · is part of the variant condition** (`exact`) — swap trigger via `soldier_is_mercenary`, `soldier_is_templar` — `Ethics and Civics Classic:common/pop_jobs/ethic_rebuild_jobs.txt:3639-3649`
> >   - Interaction: Part of the activation condition: (Mercenary condition **and** Templar condition)
> >   - Condition: (Mercenary condition **and** Templar condition)
> > - **[[Civics/civic_corporate_hired_guns|Asset Protection Specialists]] → [[Jobs/Variants/gladiator--yellow_death_knight|Yellow Death Knight]] · is part of the variant condition** (`exact`) — swap trigger via `soldier_is_mercenary`, `soldier_is_necromancer`, `soldier_is_templar` — `Ethics and Civics Classic:common/pop_jobs/ethic_rebuild_jobs.txt:3672-3683`
> >   - Interaction: Part of the activation condition: (Necromancer condition **and** Mercenary condition **and** Templar condition)
> >   - Condition: (Necromancer condition **and** Mercenary condition **and** Templar condition)
> > - **[[Civics/civic_corporate_hired_guns|Asset Protection Specialists]] → [[Jobs/Variants/primitive_warrior_2--death_trader|Death Trader]] · is part of the variant condition** (`exact`) — swap trigger via `soldier_is_mercenary`, `soldier_is_necromancer` — `Ethics and Civics Classic:common/pop_jobs/PrimPlayer_primitive_jobs.txt:2212-2222`
> >   - Interaction: Part of the activation condition: (Mercenary condition **and** Necromancer condition)
> >   - Condition: (Mercenary condition **and** Necromancer condition)
> > - **[[Civics/civic_corporate_hired_guns|Asset Protection Specialists]] → [[Jobs/Variants/primitive_warrior_2--death_trader_pirate|Dread Privateer]] · is part of the variant condition** (`exact`) — swap trigger via `is_pirate_empire`, `soldier_is_mercenary`, `soldier_is_necromancer`, `soldier_is_pirate` — `Ethics and Civics Classic:common/pop_jobs/PrimPlayer_primitive_jobs.txt:2299-2310`
> >   - Interaction: Part of the activation condition: (Pirate condition **and** Mercenary condition **and** Necromancer condition)
> >   - Condition: (Pirate condition **and** Mercenary condition **and** Necromancer condition)
> > - **[[Civics/civic_corporate_hired_guns|Asset Protection Specialists]] → [[Jobs/Variants/primitive_warrior_2--grey_paladin|Grey Profit Paladin]] · is part of the variant condition** (`exact`) — swap trigger via `soldier_is_mercenary`, `soldier_is_necromancer`, `soldier_is_templar` — `Ethics and Civics Classic:common/pop_jobs/PrimPlayer_primitive_jobs.txt:2244-2255`
> >   - Interaction: Part of the activation condition: (Necromancer condition **and** Mercenary condition **and** Templar condition)
> >   - Condition: (Necromancer condition **and** Mercenary condition **and** Templar condition)
> > - **[[Civics/civic_corporate_hired_guns|Asset Protection Specialists]] → [[Jobs/Variants/primitive_warrior_2--grey_paladin_pirate|Dread Privateer Knight]] · is part of the variant condition** (`exact`) — swap trigger via `is_pirate_empire`, `soldier_is_mercenary`, `soldier_is_necromancer`, `soldier_is_pirate`, `soldier_is_templar` — `Ethics and Civics Classic:common/pop_jobs/PrimPlayer_primitive_jobs.txt:2334-2346`
> >   - Interaction: Part of the activation condition: (Pirate condition **and** Necromancer condition **and** Mercenary condition **and** Templar condition)
> >   - Condition: (Pirate condition **and** Necromancer condition **and** Mercenary condition **and** Templar condition)
> > - **[[Civics/civic_corporate_hired_guns|Asset Protection Specialists]] → [[Jobs/Variants/primitive_warrior_2--mercenary|Mercenary]] · is part of the variant condition** (`exact`) — swap trigger via `soldier_is_mercenary` — `Ethics and Civics Classic:common/pop_jobs/PrimPlayer_primitive_jobs.txt:2194-2202`
> >   - Interaction: Part of the activation condition: (not Gestalt **and** ([[Civics/civic_private_militaries|Private Militaries]] **or** [[Civics/civic_private_military_companies|Private Military Companies]] **or** [[Civics/civic_hired_guns|Hired Guns]] **or** [[Civics/civic_corporate_hired_guns|Asset Protection Specialists]]))
> >   - Condition: (not Gestalt **and** ([[Civics/civic_private_militaries|Private Militaries]] **or** [[Civics/civic_private_military_companies|Private Military Companies]] **or** [[Civics/civic_hired_guns|Hired Guns]] **or** [[Civics/civic_corporate_hired_guns|Asset Protection Specialists]]))
> > - **[[Civics/civic_corporate_hired_guns|Asset Protection Specialists]] → [[Jobs/Variants/primitive_warrior_2--mercenary_pirate|Privateer]] · is part of the variant condition** (`exact`) — swap trigger via `is_pirate_empire`, `soldier_is_mercenary`, `soldier_is_pirate` — `Ethics and Civics Classic:common/pop_jobs/PrimPlayer_primitive_jobs.txt:2279-2288`
> >   - Interaction: Part of the activation condition: (Pirate condition **and** Mercenary condition)
> >   - Condition: (Pirate condition **and** Mercenary condition)
> > - **[[Civics/civic_corporate_hired_guns|Asset Protection Specialists]] → [[Jobs/Variants/primitive_warrior_2--saint_mercenary|Mercenary Paladin]] · is part of the variant condition** (`exact`) — swap trigger via `soldier_is_mercenary`, `soldier_is_templar` — `Ethics and Civics Classic:common/pop_jobs/PrimPlayer_primitive_jobs.txt:2223-2232`
> >   - Interaction: Part of the activation condition: (Mercenary condition **and** Templar condition)
> >   - Condition: (Mercenary condition **and** Templar condition)
> > - **[[Civics/civic_corporate_hired_guns|Asset Protection Specialists]] → [[Jobs/Variants/primitive_warrior_2--saint_mercenary_pirate|Privateer Paladin]] · is part of the variant condition** (`exact`) — swap trigger via `is_pirate_empire`, `soldier_is_mercenary`, `soldier_is_pirate`, `soldier_is_templar` — `Ethics and Civics Classic:common/pop_jobs/PrimPlayer_primitive_jobs.txt:2323-2333`
> >   - Interaction: Part of the activation condition: (Pirate condition **and** Mercenary condition **and** Templar condition)
> >   - Condition: (Pirate condition **and** Mercenary condition **and** Templar condition)
> > - **[[Civics/civic_corporate_hired_guns|Asset Protection Specialists]] → [[Jobs/Variants/soldier--death_trader|Death Trader]] · is part of the variant condition** (`exact`) — swap trigger via `soldier_is_mercenary`, `soldier_is_necromancer` — `Ethics and Civics Classic:common/pop_jobs/02_specialist_jobs_EaC.txt:3001-3011`
> >   - Interaction: Part of the activation condition: (Mercenary condition **and** Necromancer condition)
> >   - Condition: (Mercenary condition **and** Necromancer condition)
> > - **[[Civics/civic_corporate_hired_guns|Asset Protection Specialists]] → [[Jobs/Variants/soldier--death_trader_pirate|Dread Privateer]] · is part of the variant condition** (`exact`) — swap trigger via `is_pirate_empire`, `soldier_is_mercenary`, `soldier_is_necromancer`, `soldier_is_pirate` — `Ethics and Civics Classic:common/pop_jobs/02_specialist_jobs_EaC.txt:3088-3099`
> >   - Interaction: Part of the activation condition: (Pirate condition **and** Mercenary condition **and** Necromancer condition)
> >   - Condition: (Pirate condition **and** Mercenary condition **and** Necromancer condition)
> > - **[[Civics/civic_corporate_hired_guns|Asset Protection Specialists]] → [[Jobs/Variants/soldier--grey_paladin|Grey Profit Paladin]] · is part of the variant condition** (`exact`) — swap trigger via `soldier_is_mercenary`, `soldier_is_necromancer`, `soldier_is_templar` — `Ethics and Civics Classic:common/pop_jobs/02_specialist_jobs_EaC.txt:3033-3044`
> >   - Interaction: Part of the activation condition: (Necromancer condition **and** Mercenary condition **and** Templar condition)
> >   - Condition: (Necromancer condition **and** Mercenary condition **and** Templar condition)
> > - **[[Civics/civic_corporate_hired_guns|Asset Protection Specialists]] → [[Jobs/Variants/soldier--grey_paladin_pirate|Dread Privateer Knight]] · is part of the variant condition** (`exact`) — swap trigger via `is_pirate_empire`, `soldier_is_mercenary`, `soldier_is_necromancer`, `soldier_is_pirate`, `soldier_is_templar` — `Ethics and Civics Classic:common/pop_jobs/02_specialist_jobs_EaC.txt:3123-3135`
> >   - Interaction: Part of the activation condition: (Pirate condition **and** Necromancer condition **and** Mercenary condition **and** Templar condition)
> >   - Condition: (Pirate condition **and** Necromancer condition **and** Mercenary condition **and** Templar condition)
> > - **[[Civics/civic_corporate_hired_guns|Asset Protection Specialists]] → [[Jobs/Variants/soldier--mercenary|Mercenary]] · is part of the variant condition** (`exact`) — swap trigger via `soldier_is_mercenary` — `Ethics and Civics Classic:common/pop_jobs/02_specialist_jobs_EaC.txt:2983-2991`
> >   - Interaction: Part of the activation condition: (not Gestalt **and** ([[Civics/civic_private_militaries|Private Militaries]] **or** [[Civics/civic_private_military_companies|Private Military Companies]] **or** [[Civics/civic_hired_guns|Hired Guns]] **or** [[Civics/civic_corporate_hired_guns|Asset Protection Specialists]]))
> >   - Condition: (not Gestalt **and** ([[Civics/civic_private_militaries|Private Militaries]] **or** [[Civics/civic_private_military_companies|Private Military Companies]] **or** [[Civics/civic_hired_guns|Hired Guns]] **or** [[Civics/civic_corporate_hired_guns|Asset Protection Specialists]]))
> > - **[[Civics/civic_corporate_hired_guns|Asset Protection Specialists]] → [[Jobs/Variants/soldier--mercenary_pirate|Privateer]] · is part of the variant condition** (`exact`) — swap trigger via `is_pirate_empire`, `soldier_is_mercenary`, `soldier_is_pirate` — `Ethics and Civics Classic:common/pop_jobs/02_specialist_jobs_EaC.txt:3068-3077`
> >   - Interaction: Part of the activation condition: (Pirate condition **and** Mercenary condition)
> >   - Condition: (Pirate condition **and** Mercenary condition)
> > - **[[Civics/civic_corporate_hired_guns|Asset Protection Specialists]] → [[Jobs/Variants/soldier--saint_mercenary|Mercenary Paladin]] · is part of the variant condition** (`exact`) — swap trigger via `soldier_is_mercenary`, `soldier_is_templar` — `Ethics and Civics Classic:common/pop_jobs/02_specialist_jobs_EaC.txt:3012-3021`
> >   - Interaction: Part of the activation condition: (Mercenary condition **and** Templar condition)
> >   - Condition: (Mercenary condition **and** Templar condition)
> > - **[[Civics/civic_corporate_hired_guns|Asset Protection Specialists]] → [[Jobs/Variants/soldier--saint_mercenary_pirate|Privateer Paladin]] · is part of the variant condition** (`exact`) — swap trigger via `is_pirate_empire`, `soldier_is_mercenary`, `soldier_is_pirate`, `soldier_is_templar` — `Ethics and Civics Classic:common/pop_jobs/02_specialist_jobs_EaC.txt:3112-3122`
> >   - Interaction: Part of the activation condition: (Pirate condition **and** Mercenary condition **and** Templar condition)
> >   - Condition: (Pirate condition **and** Mercenary condition **and** Templar condition)

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
