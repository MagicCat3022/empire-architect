---
entity_type: "civic"
game_id: "civic_reanimated_armies"
name: "Reanimators"
aliases:
  - "Reanimated Armies"
  - "Reanimators"
source_type: "vanilla-override"
job_count: 3
job_variant_count: 20
council_position_count: 0
cover: "[[Assets/Icons/Civics/civic_reanimated_armies.png]]"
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

# Reanimators

![[Assets/Icons/Civics/civic_reanimated_armies.png|112]]

> [!summary] At a glance
> Within this society, death is no bar to the call to arms. Masters of the art of necromancy reanimate corpses to raise dread hosts and guardians, striking fear into the hearts of lesser mortals.

## Civic effects

- Soldiers are replaced with Necromancers
- Available Buildings: building:building_dread_encampment
- Available Holdings: building:holding_dread_outpost
- Defeated Organic Armies are sometimes resurrected as Undead Armies
- Defeated organic Leviathans can sometimes be resurrected
- Controlled cloned organic Space Fauna can be reanimated

### Scripted modifiers

- **Attunement The Eater Of Worlds:** `@civic_attunement1`
- **Soldier Bonus Workforce:** +10%

## Job interactions

### [[Jobs/gladiator|Gladiator]]

- Produces +0.25 Physics Research; Produces +0.25 Society Research — when Necromancer condition

**Job variants**

- [[Jobs/Variants/gladiator--death_seller|Death Seller]] — replaces [[Jobs/gladiator|Gladiator]]
  - **All of the following must be true:**
    - Necromancer condition
    - Mercenary condition
- [[Jobs/Variants/gladiator--red_death_knight|Red Death Knight]] — replaces [[Jobs/gladiator|Gladiator]]
  - **All of the following must be true:**
    - Necromancer condition
    - Templar condition
- [[Jobs/Variants/gladiator--undead_gladiator|Undead Gladiator]] — replaces [[Jobs/gladiator|Gladiator]] when [[Civics/civic_reanimated_armies|Reanimators]]
- [[Jobs/Variants/gladiator--yellow_death_knight|Yellow Death Knight]] — replaces [[Jobs/gladiator|Gladiator]]
  - **All of the following must be true:**
    - Necromancer condition
    - Mercenary condition
    - Templar condition

### [[Jobs/soldier|Soldier]]

- Produces +2 Physics Research; Produces +2 Society Research; Costs 1 Consumer Goods — when Necromancer condition
- Produces +0.5 Society Research; Produces +0.5 Engineering Research; Costs 0.5 Consumer Goods — when Necromancer condition

**Job variants**

- [[Jobs/Variants/soldier--death_knight|Death Knight]] — replaces [[Jobs/soldier|Soldier]]
  - **All of the following must be true:**
    - Necromancer condition
    - Templar condition
- [[Jobs/Variants/soldier--death_trader|Death Trader]] — replaces [[Jobs/soldier|Soldier]]
  - **All of the following must be true:**
    - Mercenary condition
    - Necromancer condition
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
- [[Jobs/Variants/soldier--grey_paladin|Grey Profit Paladin]] — replaces [[Jobs/soldier|Soldier]]
  - **All of the following must be true:**
    - Necromancer condition
    - Mercenary condition
    - Templar condition
- [[Jobs/Variants/soldier--necromancer|Necromancer]] — replaces [[Jobs/soldier|Soldier]] when [[Civics/civic_reanimated_armies|Reanimators]]

## Requirements

### Empire availability

- **Ethics:** not Gestalt Consciousness
- **Authority:** not Corporate

### Selection requirements

- **Ethics**
  - **None of the following may be true:**
    - Gestalt Consciousness
    - Fanatic Libertarian
    - Pacifist
    - Fanatic Pacifist
- **Civics**
  - **None of the following may be true:**
    - [[Civics/civic_citizen_service|Stratocratic Republic]]
    - [[Civics/civic_machine_cult|Machine Cult]]
    - [[Civics/civic_sovereign_guardianship|Sovereign Guardianship]]
    - [[Civics/civic_corporate_sovereign_guardianship|Corporate Protectorate]]
    - [[Civics/civic_hive_sovereign_guardianship|Guardian Cluster]]
    - [[Civics/civic_machine_sovereign_guardianship|Guardian Matrix]]
- **Origin**
  - **None of the following may be true:**
    - Synthetic Fertility
    - Forever Cruise
- **Species Archetype:** not Mechanical
- **Species Archetype:** not Machine

> [!info]- Technical details and source
> **Game ID:** `civic_reanimated_armies`
>
> **Classification:** Vanilla Override
>
> **Effective source:** [`common/governments/civics/EaC_civics.txt:87-170`](../../common/governments/civics/EaC_civics.txt)
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_reanimated_armies|Reanimators]] → [[Jobs/gladiator|Gladiator]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` via `soldier_is_necromancer` — [`common/pop_jobs/ethic_rebuild_jobs.txt:3709-3715`](../../common/pop_jobs/ethic_rebuild_jobs.txt)
> >   - Interaction: Produces +0.25 Physics Research; Produces +0.25 Society Research — when Necromancer condition
> >   - Condition: Necromancer condition
> > - **[[Civics/civic_reanimated_armies|Reanimators]] → [[Jobs/primitive_warrior_2|Soldier]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` via `soldier_is_necromancer` — [`common/pop_jobs/PrimPlayer_primitive_jobs.txt:2443-2449`](../../common/pop_jobs/PrimPlayer_primitive_jobs.txt); conditional job block `resources.upkeep` via `soldier_is_necromancer` — [`common/pop_jobs/PrimPlayer_primitive_jobs.txt:2474-2479`](../../common/pop_jobs/PrimPlayer_primitive_jobs.txt)
> >   - Interaction: Produces +2 Physics Research; Produces +2 Society Research; Costs 1 Consumer Goods — when Necromancer condition
> >   - Condition: Necromancer condition
> > - **[[Civics/civic_reanimated_armies|Reanimators]] → [[Jobs/soldier|Soldier]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` via `soldier_is_necromancer` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:3160-3166`](../../common/pop_jobs/02_specialist_jobs_EaC.txt); conditional job block `resources.upkeep` via `soldier_is_necromancer` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:3187-3192`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Produces +0.5 Society Research; Produces +0.5 Engineering Research; Costs 0.5 Consumer Goods — when Necromancer condition
> >   - Condition: Necromancer condition
> > - **[[Civics/civic_reanimated_armies|Reanimators]] → [[Jobs/Variants/gladiator--death_seller|Death Seller]] · is part of the variant condition** (`exact`) — swap trigger via `soldier_is_mercenary`, `soldier_is_necromancer` — [`common/pop_jobs/ethic_rebuild_jobs.txt:3653-3663`](../../common/pop_jobs/ethic_rebuild_jobs.txt)
> >   - Interaction: Part of the activation condition: (Necromancer condition **and** Mercenary condition)
> >   - Condition: (Necromancer condition **and** Mercenary condition)
> > - **[[Civics/civic_reanimated_armies|Reanimators]] → [[Jobs/Variants/gladiator--red_death_knight|Red Death Knight]] · is part of the variant condition** (`exact`) — swap trigger via `soldier_is_necromancer`, `soldier_is_templar` — [`common/pop_jobs/ethic_rebuild_jobs.txt:3642-3652`](../../common/pop_jobs/ethic_rebuild_jobs.txt)
> >   - Interaction: Part of the activation condition: (Necromancer condition **and** Templar condition)
> >   - Condition: (Necromancer condition **and** Templar condition)
> > - **[[Civics/civic_reanimated_armies|Reanimators]] → [[Jobs/Variants/gladiator--undead_gladiator|Undead Gladiator]] · is part of the variant condition** (`exact`) — swap trigger via `soldier_is_necromancer` — [`common/pop_jobs/ethic_rebuild_jobs.txt:3611-3620`](../../common/pop_jobs/ethic_rebuild_jobs.txt)
> >   - Interaction: Part of the activation condition: [[Civics/civic_reanimated_armies|Reanimators]]
> >   - Condition: [[Civics/civic_reanimated_armies|Reanimators]]
> > - **[[Civics/civic_reanimated_armies|Reanimators]] → [[Jobs/Variants/gladiator--yellow_death_knight|Yellow Death Knight]] · is part of the variant condition** (`exact`) — swap trigger via `soldier_is_mercenary`, `soldier_is_necromancer`, `soldier_is_templar` — [`common/pop_jobs/ethic_rebuild_jobs.txt:3664-3675`](../../common/pop_jobs/ethic_rebuild_jobs.txt)
> >   - Interaction: Part of the activation condition: (Necromancer condition **and** Mercenary condition **and** Templar condition)
> >   - Condition: (Necromancer condition **and** Mercenary condition **and** Templar condition)
> > - **[[Civics/civic_reanimated_armies|Reanimators]] → [[Jobs/Variants/primitive_warrior_2--death_knight|Death Knight]] · is part of the variant condition** (`exact`) — swap trigger via `soldier_is_necromancer`, `soldier_is_templar` — [`common/pop_jobs/PrimPlayer_primitive_jobs.txt:2233-2243`](../../common/pop_jobs/PrimPlayer_primitive_jobs.txt)
> >   - Interaction: Part of the activation condition: (Necromancer condition **and** Templar condition)
> >   - Condition: (Necromancer condition **and** Templar condition)
> > - **[[Civics/civic_reanimated_armies|Reanimators]] → [[Jobs/Variants/primitive_warrior_2--death_knight_pirate|Dread Pirate Knight]] · is part of the variant condition** (`exact`) — swap trigger via `is_pirate_empire`, `soldier_is_necromancer`, `soldier_is_pirate`, `soldier_is_templar` — [`common/pop_jobs/PrimPlayer_primitive_jobs.txt:2311-2322`](../../common/pop_jobs/PrimPlayer_primitive_jobs.txt)
> >   - Interaction: Part of the activation condition: (Pirate condition **and** Necromancer condition **and** Templar condition)
> >   - Condition: (Pirate condition **and** Necromancer condition **and** Templar condition)
> > - **[[Civics/civic_reanimated_armies|Reanimators]] → [[Jobs/Variants/primitive_warrior_2--death_trader|Death Trader]] · is part of the variant condition** (`exact`) — swap trigger via `soldier_is_mercenary`, `soldier_is_necromancer` — [`common/pop_jobs/PrimPlayer_primitive_jobs.txt:2212-2222`](../../common/pop_jobs/PrimPlayer_primitive_jobs.txt)
> >   - Interaction: Part of the activation condition: (Mercenary condition **and** Necromancer condition)
> >   - Condition: (Mercenary condition **and** Necromancer condition)
> > - **[[Civics/civic_reanimated_armies|Reanimators]] → [[Jobs/Variants/primitive_warrior_2--death_trader_pirate|Dread Privateer]] · is part of the variant condition** (`exact`) — swap trigger via `is_pirate_empire`, `soldier_is_mercenary`, `soldier_is_necromancer`, `soldier_is_pirate` — [`common/pop_jobs/PrimPlayer_primitive_jobs.txt:2299-2310`](../../common/pop_jobs/PrimPlayer_primitive_jobs.txt)
> >   - Interaction: Part of the activation condition: (Pirate condition **and** Mercenary condition **and** Necromancer condition)
> >   - Condition: (Pirate condition **and** Mercenary condition **and** Necromancer condition)
> > - **[[Civics/civic_reanimated_armies|Reanimators]] → [[Jobs/Variants/primitive_warrior_2--grey_paladin|Grey Profit Paladin]] · is part of the variant condition** (`exact`) — swap trigger via `soldier_is_mercenary`, `soldier_is_necromancer`, `soldier_is_templar` — [`common/pop_jobs/PrimPlayer_primitive_jobs.txt:2244-2255`](../../common/pop_jobs/PrimPlayer_primitive_jobs.txt)
> >   - Interaction: Part of the activation condition: (Necromancer condition **and** Mercenary condition **and** Templar condition)
> >   - Condition: (Necromancer condition **and** Mercenary condition **and** Templar condition)
> > - **[[Civics/civic_reanimated_armies|Reanimators]] → [[Jobs/Variants/primitive_warrior_2--grey_paladin_pirate|Dread Privateer Knight]] · is part of the variant condition** (`exact`) — swap trigger via `is_pirate_empire`, `soldier_is_mercenary`, `soldier_is_necromancer`, `soldier_is_pirate`, `soldier_is_templar` — [`common/pop_jobs/PrimPlayer_primitive_jobs.txt:2334-2346`](../../common/pop_jobs/PrimPlayer_primitive_jobs.txt)
> >   - Interaction: Part of the activation condition: (Pirate condition **and** Necromancer condition **and** Mercenary condition **and** Templar condition)
> >   - Condition: (Pirate condition **and** Necromancer condition **and** Mercenary condition **and** Templar condition)
> > - **[[Civics/civic_reanimated_armies|Reanimators]] → [[Jobs/Variants/primitive_warrior_2--necromancer|Necromancer]] · is part of the variant condition** (`exact`) — swap trigger via `soldier_is_necromancer` — [`common/pop_jobs/PrimPlayer_primitive_jobs.txt:2184-2193`](../../common/pop_jobs/PrimPlayer_primitive_jobs.txt)
> >   - Interaction: Part of the activation condition: [[Civics/civic_reanimated_armies|Reanimators]]
> >   - Condition: [[Civics/civic_reanimated_armies|Reanimators]]
> > - **[[Civics/civic_reanimated_armies|Reanimators]] → [[Jobs/Variants/primitive_warrior_2--necromancer_pirate|Dread Pirate]] · is part of the variant condition** (`exact`) — swap trigger via `is_pirate_empire`, `soldier_is_necromancer`, `soldier_is_pirate` — [`common/pop_jobs/PrimPlayer_primitive_jobs.txt:2269-2278`](../../common/pop_jobs/PrimPlayer_primitive_jobs.txt)
> >   - Interaction: Part of the activation condition: (Pirate condition **and** Necromancer condition)
> >   - Condition: (Pirate condition **and** Necromancer condition)
> > - **[[Civics/civic_reanimated_armies|Reanimators]] → [[Jobs/Variants/soldier--death_knight|Death Knight]] · is part of the variant condition** (`exact`) — swap trigger via `soldier_is_necromancer`, `soldier_is_templar` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:3023-3033`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Part of the activation condition: (Necromancer condition **and** Templar condition)
> >   - Condition: (Necromancer condition **and** Templar condition)
> > - **[[Civics/civic_reanimated_armies|Reanimators]] → [[Jobs/Variants/soldier--death_knight_pirate|Dread Pirate Knight]] · is part of the variant condition** (`exact`) — swap trigger via `is_pirate_empire`, `soldier_is_necromancer`, `soldier_is_pirate`, `soldier_is_templar` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:3101-3112`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Part of the activation condition: (Pirate condition **and** Necromancer condition **and** Templar condition)
> >   - Condition: (Pirate condition **and** Necromancer condition **and** Templar condition)
> > - **[[Civics/civic_reanimated_armies|Reanimators]] → [[Jobs/Variants/soldier--death_trader|Death Trader]] · is part of the variant condition** (`exact`) — swap trigger via `soldier_is_mercenary`, `soldier_is_necromancer` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:3002-3012`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Part of the activation condition: (Mercenary condition **and** Necromancer condition)
> >   - Condition: (Mercenary condition **and** Necromancer condition)
> > - **[[Civics/civic_reanimated_armies|Reanimators]] → [[Jobs/Variants/soldier--death_trader_pirate|Dread Privateer]] · is part of the variant condition** (`exact`) — swap trigger via `is_pirate_empire`, `soldier_is_mercenary`, `soldier_is_necromancer`, `soldier_is_pirate` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:3089-3100`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Part of the activation condition: (Pirate condition **and** Mercenary condition **and** Necromancer condition)
> >   - Condition: (Pirate condition **and** Mercenary condition **and** Necromancer condition)
> > - **[[Civics/civic_reanimated_armies|Reanimators]] → [[Jobs/Variants/soldier--grey_paladin|Grey Profit Paladin]] · is part of the variant condition** (`exact`) — swap trigger via `soldier_is_mercenary`, `soldier_is_necromancer`, `soldier_is_templar` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:3034-3045`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Part of the activation condition: (Necromancer condition **and** Mercenary condition **and** Templar condition)
> >   - Condition: (Necromancer condition **and** Mercenary condition **and** Templar condition)
> > - **[[Civics/civic_reanimated_armies|Reanimators]] → [[Jobs/Variants/soldier--grey_paladin_pirate|Dread Privateer Knight]] · is part of the variant condition** (`exact`) — swap trigger via `is_pirate_empire`, `soldier_is_mercenary`, `soldier_is_necromancer`, `soldier_is_pirate`, `soldier_is_templar` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:3124-3136`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Part of the activation condition: (Pirate condition **and** Necromancer condition **and** Mercenary condition **and** Templar condition)
> >   - Condition: (Pirate condition **and** Necromancer condition **and** Mercenary condition **and** Templar condition)
> > - **[[Civics/civic_reanimated_armies|Reanimators]] → [[Jobs/Variants/soldier--necromancer|Necromancer]] · is part of the variant condition** (`exact`) — swap trigger via `soldier_is_necromancer` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:2974-2983`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Part of the activation condition: [[Civics/civic_reanimated_armies|Reanimators]]
> >   - Condition: [[Civics/civic_reanimated_armies|Reanimators]]
> > - **[[Civics/civic_reanimated_armies|Reanimators]] → [[Jobs/Variants/soldier--necromancer_pirate|Dread Pirate]] · is part of the variant condition** (`exact`) — swap trigger via `is_pirate_empire`, `soldier_is_necromancer`, `soldier_is_pirate` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:3059-3068`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Part of the activation condition: (Pirate condition **and** Necromancer condition)
> >   - Condition: (Pirate condition **and** Necromancer condition)

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
