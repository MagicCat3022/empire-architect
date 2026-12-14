---
entity_type: "civic"
game_id: "civic_private_military_companies"
name: "Private Military Companies"
aliases:
  - "Private Military Companies"
source_type: "vanilla-override"
job_count: 4
job_variant_count: 20
council_position_count: 1
cover: "[[Assets/Icons/Civics/civic_private_military_companies.png]]"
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

# Private Military Companies

![[Assets/Icons/Civics/civic_private_military_companies.png|112]]

> [!summary] At a glance
> This Megacorporation has a large number of powerful private military companies on its payroll. These mercenary contractors augment its ground forces.

## Civic effects

- Strongholds and Fortresses provide [[Jobs/Variants/primitive_warrior_2--mercenary|Mercenary]] Jobs instead of [[Jobs/soldier|Soldiers]].
- [[Jobs/mercenary|Mercenaries]] act mostly like [[Jobs/soldier|Soldiers]], but also produce some Trade and require Consumer Goods for upkeep.
- The Mercenary Liaison Office Corporate Building generates additional Trade and adds +200 Trader jobs to our Capital.

### Scripted modifiers

- **Army Starting Experience:** +100
- **Army Build Speed:** +50%
- **Armies Upkeep:** +5%
- **Commander Initial Skill:** +1
- **Army Damage:** +15%
- **Attunement The Eater Of Worlds:** `@civic_attunement1`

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
- +1 [[Jobs/soldier|Soldier]] job per 16.667 Pops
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

- **One of the following must be true:**
  - Corporate
  - [[Civics/civic_galactic_sovereign_megacorp|Corporate Sovereign]]

### Selection requirements

- **Ethics**
  - **All of the following must be true:**
    - **One of the following must be true:**
      - Militarist
      - Fanatic Militarist
    - **One of the following must be true:**
      - Competitive
      - Fanatic Competitive
- **Civics**
  - **None of the following may be true:**
    - [[Civics/civic_warrior_culture|Warrior Culture]]
    - [[Civics/civic_private_militaries|Private Militaries]]
    - [[Civics/civic_tankbound|Tankbound]]
    - [[Civics/civic_tankbound_corporate|Corporate Thinktank]]

## Council position

### Public Security Chief

**Eligible leaders:** Commander

- Stability per 100 Soldiers: +$@councilor_private_military_companies_stability$

**Per Councilor level**

- **Army Starting Experience:** +50
- **Armies Upkeep:** +2%
- **Army Morale:** +0.05

_Source: [`common/governments/councilors/00_ethics_rebuild_councilors.txt:774-789`](../../common/governments/councilors/00_ethics_rebuild_councilors.txt)_

> [!info]- Technical details and source
> **Game ID:** `civic_private_military_companies`
>
> **Classification:** Vanilla Override
>
> **Effective source:** [`common/governments/civics/EaC_civics.txt:7483-7562`](../../common/governments/civics/EaC_civics.txt)
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_private_military_companies|Private Military Companies]] → [[Jobs/gladiator|Gladiator]] · changes output or upkeep** (`exact`) — conditional job block `triggered_planet_modifier` via `is_pirate_empire`, `soldier_is_mercenary`, `soldier_is_pirate` — [`common/pop_jobs/ethic_rebuild_jobs.txt:3752-3761`](../../common/pop_jobs/ethic_rebuild_jobs.txt)
> >   - Interaction: Planet effects — Capitalism Ethic Attraction: +0.1% — when not Gestalt **and** (Mercenary condition **or** Pirate condition)
> >   - Condition: (not Gestalt **and** (Mercenary condition **or** Pirate condition))
> > - **[[Civics/civic_private_military_companies|Private Military Companies]] → [[Jobs/gladiator|Gladiator]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` via `soldier_is_mercenary` — [`common/pop_jobs/ethic_rebuild_jobs.txt:3716-3721`](../../common/pop_jobs/ethic_rebuild_jobs.txt)
> >   - Interaction: Produces +0.25 Trade — when Mercenary condition
> >   - Condition: Mercenary condition
> > - **[[Civics/civic_private_military_companies|Private Military Companies]] → [[Jobs/mercenary|Mercenary]] · mentions the job** (`textual`) — localization `civic_tooltip_private_military_companies_effects` — [`localisation/english/replace/ethic_rebuild_l_english.yml:3537`](../../localisation/english/replace/ethic_rebuild_l_english.yml)
> >   - Interaction: Mentions the job
> > - **[[Civics/civic_private_military_companies|Private Military Companies]] → [[Jobs/primitive_warrior_2|Soldier]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` via `soldier_is_mercenary` — [`common/pop_jobs/PrimPlayer_primitive_jobs.txt:2450-2455`](../../common/pop_jobs/PrimPlayer_primitive_jobs.txt); conditional job block `resources.upkeep` via `soldier_is_mercenary` — [`common/pop_jobs/PrimPlayer_primitive_jobs.txt:2480-2485`](../../common/pop_jobs/PrimPlayer_primitive_jobs.txt)
> >   - Interaction: Produces +2 Trade; Costs 0.5 Consumer Goods — when Mercenary condition
> >   - Condition: Mercenary condition
> > - **[[Civics/civic_private_military_companies|Private Military Companies]] → [[Jobs/soldier|Soldier]] · grants jobs** (`exact`) — modifier `job_soldier_per_pop` — [`common/governments/civics/EaC_civics.txt:7545`](../../common/governments/civics/EaC_civics.txt)
> >   - Interaction: +1 [[Jobs/soldier|Soldier]] job per 16.667 Pops
> > - **[[Civics/civic_private_military_companies|Private Military Companies]] → [[Jobs/soldier|Soldier]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` via `soldier_is_mercenary` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:3167-3172`](../../common/pop_jobs/02_specialist_jobs_EaC.txt); conditional job block `resources.upkeep` via `soldier_is_mercenary` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:3193-3198`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Produces +2 Trade; Costs 0.25 Consumer Goods — when Mercenary condition
> >   - Condition: Mercenary condition
> > - **[[Civics/civic_private_military_companies|Private Military Companies]] → [[Jobs/Variants/gladiator--death_seller|Death Seller]] · is part of the variant condition** (`exact`) — swap trigger via `soldier_is_mercenary`, `soldier_is_necromancer` — [`common/pop_jobs/ethic_rebuild_jobs.txt:3653-3663`](../../common/pop_jobs/ethic_rebuild_jobs.txt)
> >   - Interaction: Part of the activation condition: (Necromancer condition **and** Mercenary condition)
> >   - Condition: (Necromancer condition **and** Mercenary condition)
> > - **[[Civics/civic_private_military_companies|Private Military Companies]] → [[Jobs/Variants/gladiator--gladiator_mercenary|Gladiator Mercenary]] · is part of the variant condition** (`exact`) — swap trigger via `soldier_is_mercenary` — [`common/pop_jobs/ethic_rebuild_jobs.txt:3601-3610`](../../common/pop_jobs/ethic_rebuild_jobs.txt)
> >   - Interaction: Part of the activation condition: (not Gestalt **and** ([[Civics/civic_private_militaries|Private Militaries]] **or** [[Civics/civic_private_military_companies|Private Military Companies]] **or** [[Civics/civic_hired_guns|Hired Guns]] **or** [[Civics/civic_corporate_hired_guns|Asset Protection Specialists]]))
> >   - Condition: (not Gestalt **and** ([[Civics/civic_private_militaries|Private Militaries]] **or** [[Civics/civic_private_military_companies|Private Military Companies]] **or** [[Civics/civic_hired_guns|Hired Guns]] **or** [[Civics/civic_corporate_hired_guns|Asset Protection Specialists]]))
> > - **[[Civics/civic_private_military_companies|Private Military Companies]] → [[Jobs/Variants/gladiator--independent_paladin|Independent Paladins]] · is part of the variant condition** (`exact`) — swap trigger via `soldier_is_mercenary`, `soldier_is_templar` — [`common/pop_jobs/ethic_rebuild_jobs.txt:3631-3641`](../../common/pop_jobs/ethic_rebuild_jobs.txt)
> >   - Interaction: Part of the activation condition: (Mercenary condition **and** Templar condition)
> >   - Condition: (Mercenary condition **and** Templar condition)
> > - **[[Civics/civic_private_military_companies|Private Military Companies]] → [[Jobs/Variants/gladiator--yellow_death_knight|Yellow Death Knight]] · is part of the variant condition** (`exact`) — swap trigger via `soldier_is_mercenary`, `soldier_is_necromancer`, `soldier_is_templar` — [`common/pop_jobs/ethic_rebuild_jobs.txt:3664-3675`](../../common/pop_jobs/ethic_rebuild_jobs.txt)
> >   - Interaction: Part of the activation condition: (Necromancer condition **and** Mercenary condition **and** Templar condition)
> >   - Condition: (Necromancer condition **and** Mercenary condition **and** Templar condition)
> > - **[[Civics/civic_private_military_companies|Private Military Companies]] → [[Jobs/Variants/primitive_warrior_2--death_trader|Death Trader]] · is part of the variant condition** (`exact`) — swap trigger via `soldier_is_mercenary`, `soldier_is_necromancer` — [`common/pop_jobs/PrimPlayer_primitive_jobs.txt:2212-2222`](../../common/pop_jobs/PrimPlayer_primitive_jobs.txt)
> >   - Interaction: Part of the activation condition: (Mercenary condition **and** Necromancer condition)
> >   - Condition: (Mercenary condition **and** Necromancer condition)
> > - **[[Civics/civic_private_military_companies|Private Military Companies]] → [[Jobs/Variants/primitive_warrior_2--death_trader_pirate|Dread Privateer]] · is part of the variant condition** (`exact`) — swap trigger via `is_pirate_empire`, `soldier_is_mercenary`, `soldier_is_necromancer`, `soldier_is_pirate` — [`common/pop_jobs/PrimPlayer_primitive_jobs.txt:2299-2310`](../../common/pop_jobs/PrimPlayer_primitive_jobs.txt)
> >   - Interaction: Part of the activation condition: (Pirate condition **and** Mercenary condition **and** Necromancer condition)
> >   - Condition: (Pirate condition **and** Mercenary condition **and** Necromancer condition)
> > - **[[Civics/civic_private_military_companies|Private Military Companies]] → [[Jobs/Variants/primitive_warrior_2--grey_paladin|Grey Profit Paladin]] · is part of the variant condition** (`exact`) — swap trigger via `soldier_is_mercenary`, `soldier_is_necromancer`, `soldier_is_templar` — [`common/pop_jobs/PrimPlayer_primitive_jobs.txt:2244-2255`](../../common/pop_jobs/PrimPlayer_primitive_jobs.txt)
> >   - Interaction: Part of the activation condition: (Necromancer condition **and** Mercenary condition **and** Templar condition)
> >   - Condition: (Necromancer condition **and** Mercenary condition **and** Templar condition)
> > - **[[Civics/civic_private_military_companies|Private Military Companies]] → [[Jobs/Variants/primitive_warrior_2--grey_paladin_pirate|Dread Privateer Knight]] · is part of the variant condition** (`exact`) — swap trigger via `is_pirate_empire`, `soldier_is_mercenary`, `soldier_is_necromancer`, `soldier_is_pirate`, `soldier_is_templar` — [`common/pop_jobs/PrimPlayer_primitive_jobs.txt:2334-2346`](../../common/pop_jobs/PrimPlayer_primitive_jobs.txt)
> >   - Interaction: Part of the activation condition: (Pirate condition **and** Necromancer condition **and** Mercenary condition **and** Templar condition)
> >   - Condition: (Pirate condition **and** Necromancer condition **and** Mercenary condition **and** Templar condition)
> > - **[[Civics/civic_private_military_companies|Private Military Companies]] → [[Jobs/Variants/primitive_warrior_2--mercenary|Mercenary]] · is part of the variant condition** (`exact`) — swap trigger via `soldier_is_mercenary` — [`common/pop_jobs/PrimPlayer_primitive_jobs.txt:2194-2202`](../../common/pop_jobs/PrimPlayer_primitive_jobs.txt)
> >   - Interaction: Part of the activation condition: (not Gestalt **and** ([[Civics/civic_private_militaries|Private Militaries]] **or** [[Civics/civic_private_military_companies|Private Military Companies]] **or** [[Civics/civic_hired_guns|Hired Guns]] **or** [[Civics/civic_corporate_hired_guns|Asset Protection Specialists]]))
> >   - Condition: (not Gestalt **and** ([[Civics/civic_private_militaries|Private Militaries]] **or** [[Civics/civic_private_military_companies|Private Military Companies]] **or** [[Civics/civic_hired_guns|Hired Guns]] **or** [[Civics/civic_corporate_hired_guns|Asset Protection Specialists]]))
> > - **[[Civics/civic_private_military_companies|Private Military Companies]] → [[Jobs/Variants/primitive_warrior_2--mercenary_pirate|Privateer]] · is part of the variant condition** (`exact`) — swap trigger via `is_pirate_empire`, `soldier_is_mercenary`, `soldier_is_pirate` — [`common/pop_jobs/PrimPlayer_primitive_jobs.txt:2279-2288`](../../common/pop_jobs/PrimPlayer_primitive_jobs.txt)
> >   - Interaction: Part of the activation condition: (Pirate condition **and** Mercenary condition)
> >   - Condition: (Pirate condition **and** Mercenary condition)
> > - **[[Civics/civic_private_military_companies|Private Military Companies]] → [[Jobs/Variants/primitive_warrior_2--saint_mercenary|Mercenary Paladin]] · is part of the variant condition** (`exact`) — swap trigger via `soldier_is_mercenary`, `soldier_is_templar` — [`common/pop_jobs/PrimPlayer_primitive_jobs.txt:2223-2232`](../../common/pop_jobs/PrimPlayer_primitive_jobs.txt)
> >   - Interaction: Part of the activation condition: (Mercenary condition **and** Templar condition)
> >   - Condition: (Mercenary condition **and** Templar condition)
> > - **[[Civics/civic_private_military_companies|Private Military Companies]] → [[Jobs/Variants/primitive_warrior_2--saint_mercenary_pirate|Privateer Paladin]] · is part of the variant condition** (`exact`) — swap trigger via `is_pirate_empire`, `soldier_is_mercenary`, `soldier_is_pirate`, `soldier_is_templar` — [`common/pop_jobs/PrimPlayer_primitive_jobs.txt:2323-2333`](../../common/pop_jobs/PrimPlayer_primitive_jobs.txt)
> >   - Interaction: Part of the activation condition: (Pirate condition **and** Mercenary condition **and** Templar condition)
> >   - Condition: (Pirate condition **and** Mercenary condition **and** Templar condition)
> > - **[[Civics/civic_private_military_companies|Private Military Companies]] → [[Jobs/Variants/soldier--death_trader|Death Trader]] · is part of the variant condition** (`exact`) — swap trigger via `soldier_is_mercenary`, `soldier_is_necromancer` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:3002-3012`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Part of the activation condition: (Mercenary condition **and** Necromancer condition)
> >   - Condition: (Mercenary condition **and** Necromancer condition)
> > - **[[Civics/civic_private_military_companies|Private Military Companies]] → [[Jobs/Variants/soldier--death_trader_pirate|Dread Privateer]] · is part of the variant condition** (`exact`) — swap trigger via `is_pirate_empire`, `soldier_is_mercenary`, `soldier_is_necromancer`, `soldier_is_pirate` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:3089-3100`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Part of the activation condition: (Pirate condition **and** Mercenary condition **and** Necromancer condition)
> >   - Condition: (Pirate condition **and** Mercenary condition **and** Necromancer condition)
> > - **[[Civics/civic_private_military_companies|Private Military Companies]] → [[Jobs/Variants/soldier--grey_paladin|Grey Profit Paladin]] · is part of the variant condition** (`exact`) — swap trigger via `soldier_is_mercenary`, `soldier_is_necromancer`, `soldier_is_templar` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:3034-3045`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Part of the activation condition: (Necromancer condition **and** Mercenary condition **and** Templar condition)
> >   - Condition: (Necromancer condition **and** Mercenary condition **and** Templar condition)
> > - **[[Civics/civic_private_military_companies|Private Military Companies]] → [[Jobs/Variants/soldier--grey_paladin_pirate|Dread Privateer Knight]] · is part of the variant condition** (`exact`) — swap trigger via `is_pirate_empire`, `soldier_is_mercenary`, `soldier_is_necromancer`, `soldier_is_pirate`, `soldier_is_templar` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:3124-3136`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Part of the activation condition: (Pirate condition **and** Necromancer condition **and** Mercenary condition **and** Templar condition)
> >   - Condition: (Pirate condition **and** Necromancer condition **and** Mercenary condition **and** Templar condition)
> > - **[[Civics/civic_private_military_companies|Private Military Companies]] → [[Jobs/Variants/soldier--mercenary|Mercenary]] · is part of the variant condition** (`exact`) — swap trigger via `soldier_is_mercenary` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:2984-2992`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Part of the activation condition: (not Gestalt **and** ([[Civics/civic_private_militaries|Private Militaries]] **or** [[Civics/civic_private_military_companies|Private Military Companies]] **or** [[Civics/civic_hired_guns|Hired Guns]] **or** [[Civics/civic_corporate_hired_guns|Asset Protection Specialists]]))
> >   - Condition: (not Gestalt **and** ([[Civics/civic_private_militaries|Private Militaries]] **or** [[Civics/civic_private_military_companies|Private Military Companies]] **or** [[Civics/civic_hired_guns|Hired Guns]] **or** [[Civics/civic_corporate_hired_guns|Asset Protection Specialists]]))
> > - **[[Civics/civic_private_military_companies|Private Military Companies]] → [[Jobs/Variants/soldier--mercenary_pirate|Privateer]] · is part of the variant condition** (`exact`) — swap trigger via `is_pirate_empire`, `soldier_is_mercenary`, `soldier_is_pirate` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:3069-3078`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Part of the activation condition: (Pirate condition **and** Mercenary condition)
> >   - Condition: (Pirate condition **and** Mercenary condition)
> > - **[[Civics/civic_private_military_companies|Private Military Companies]] → [[Jobs/Variants/soldier--saint_mercenary|Mercenary Paladin]] · is part of the variant condition** (`exact`) — swap trigger via `soldier_is_mercenary`, `soldier_is_templar` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:3013-3022`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Part of the activation condition: (Mercenary condition **and** Templar condition)
> >   - Condition: (Mercenary condition **and** Templar condition)
> > - **[[Civics/civic_private_military_companies|Private Military Companies]] → [[Jobs/Variants/soldier--saint_mercenary_pirate|Privateer Paladin]] · is part of the variant condition** (`exact`) — swap trigger via `is_pirate_empire`, `soldier_is_mercenary`, `soldier_is_pirate`, `soldier_is_templar` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:3113-3123`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Part of the activation condition: (Pirate condition **and** Mercenary condition **and** Templar condition)
> >   - Condition: (Pirate condition **and** Mercenary condition **and** Templar condition)

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
