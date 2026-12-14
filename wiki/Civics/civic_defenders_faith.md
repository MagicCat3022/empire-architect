---
entity_type: "civic"
game_id: "civic_defenders_faith"
name: "Militant Zealots"
aliases:
  - "Defenders Faith"
  - "Militant Zealots"
source_type: "mod-new"
job_count: 4
job_variant_count: 20
council_position_count: 1
cover: "[[Assets/Icons/Civics/civic_defenders_faith.png]]"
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

# Militant Zealots

![[Assets/Icons/Civics/civic_defenders_faith.png|112]]

> [!summary] At a glance
> Religious fundamentalists whose army maintains a strong tradition of intense martial training, both physical and spiritual. Everyone must always be ready to protect their religious beliefs from infidels.

## Civic effects

- Temples replace Soldiers with [[Jobs/Variants/primitive_warrior_2--templar|Templar]] Jobs.
- Special Unity Ambition: Divine Crusade
- Can use a special planetary decision, Witch Hunt, which makes [[Jobs/templar|Templars]] produce additional Unity, Stability and increased Spiritualist ethics attraction, while local Research suffers heavily.
- The Mercenary Liaison Office Corporate Building generates additional Trade and adds +200 Trader jobs to our Capital.
- The Temple of Prosperity Corporate Building generates additional Trade and adds +200 Trader jobs to our Capital.

### Scripted modifiers

- **Rivalries Influence Production:** +25%
- **Army Attack Morale:** +25%
- **Army Attack Damage:** +25%
- **Army Morale Damage:** +25%
- **Army Collateral Damage:** +25%
- **Army Attack Health:** +25%
- **Army Disengage Chance:** -33%
- **Trust Growth:** -0.5

## Job interactions

### [[Jobs/gladiator|Gladiator]]

- Planet effects — Spiritualist Ethic Attraction: +0.1% — when not Gestalt **and** Templar condition
- Produces +0.25 Unity — when Templar condition

**Job variants**

- [[Jobs/Variants/gladiator--holy_gladiator|Holy Gladiator]] — replaces [[Jobs/gladiator|Gladiator]]
  - **One of the following must be true:**
    - [[Civics/civic_defenders_faith|Militant Zealots]]
    - [[Civics/civic_crusader_spirit|Crusader Spirit]]
- [[Jobs/Variants/gladiator--independent_paladin|Independent Paladins]] — replaces [[Jobs/gladiator|Gladiator]]
  - **All of the following must be true:**
    - Mercenary condition
    - Templar condition
- [[Jobs/Variants/gladiator--red_death_knight|Red Death Knight]] — replaces [[Jobs/gladiator|Gladiator]]
  - **All of the following must be true:**
    - Necromancer condition
    - Templar condition
- [[Jobs/Variants/gladiator--yellow_death_knight|Yellow Death Knight]] — replaces [[Jobs/gladiator|Gladiator]]
  - **All of the following must be true:**
    - Necromancer condition
    - Mercenary condition
    - Templar condition

### [[Jobs/soldier|Soldier]]

- Produces +2 Unity; Planet effects — Stability: +2 — when Templar condition **and** Modifier: Witch Hunt
- Produces +2 Unity — when Templar condition
- +1 [[Jobs/soldier|Soldier]] job per 25 Pops
- Produces +1 Unity — when Templar condition **and** Modifier: Witch Hunt
- Produces +0.5 Unity — when Templar condition

**Job variants**

- [[Jobs/Variants/soldier--death_knight|Death Knight]] — replaces [[Jobs/soldier|Soldier]]
  - **All of the following must be true:**
    - Necromancer condition
    - Templar condition
- [[Jobs/Variants/soldier--death_knight_pirate|Dread Pirate Knight]] — replaces [[Jobs/soldier|Soldier]]
  - **All of the following must be true:**
    - Pirate condition
    - Necromancer condition
    - Templar condition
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
- [[Jobs/Variants/soldier--saint_mercenary|Mercenary Paladin]] — replaces [[Jobs/soldier|Soldier]]
  - **All of the following must be true:**
    - Mercenary condition
    - Templar condition
- [[Jobs/Variants/soldier--templar_pirate|Pirate Knight]] — replaces [[Jobs/soldier|Soldier]]
  - **All of the following must be true:**
    - Pirate condition
    - Templar condition
- [[Jobs/Variants/soldier--saint_mercenary_pirate|Privateer Paladin]] — replaces [[Jobs/soldier|Soldier]]
  - **All of the following must be true:**
    - Pirate condition
    - Mercenary condition
    - Templar condition
- [[Jobs/Variants/soldier--templar|Templar]] — replaces [[Jobs/soldier|Soldier]]
  - **One of the following must be true:**
    - [[Civics/civic_defenders_faith|Militant Zealots]]
    - [[Civics/civic_crusader_spirit|Crusader Spirit]]

## Requirements

### Empire availability

- **Ethics:** not Gestalt Consciousness
- **Authority:** not Corporate

### Selection requirements

- **Ethics**
  - **All of the following must be true:**
    - **One of the following must be true:**
      - Spiritualist
      - Fanatic Spiritualist
    - **One of the following must be true:**
      - Militarist
      - Fanatic Militarist
- **Civics**
  - **None of the following may be true:**
    - [[Civics/civic_evangelism|Evangelism]]
    - [[Civics/civic_death_cult|Death Cult]]

## Council position

### Crusader Order Marshal

**Eligible leaders:** Commander

**Per Councilor level**

- **Spiritualist Ethic Attraction:** +5%
- **Army Morale:** +0.05
- **Army Attack Damage:** +4%

_Source: [`common/governments/councilors/00_ethics_rebuild_councilors.txt:791-807`](../../common/governments/councilors/00_ethics_rebuild_councilors.txt)_

> [!info]- Technical details and source
> **Game ID:** `civic_defenders_faith`
>
> **Classification:** Mod New
>
> **Effective source:** [`common/governments/civics/EaC_civics.txt:5553-5591`](../../common/governments/civics/EaC_civics.txt)
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_defenders_faith|Militant Zealots]] → [[Jobs/gladiator|Gladiator]] · changes output or upkeep** (`exact`) — conditional job block `triggered_planet_modifier` via `soldier_is_templar` — [`common/pop_jobs/ethic_rebuild_jobs.txt:3744-3750`](../../common/pop_jobs/ethic_rebuild_jobs.txt)
> >   - Interaction: Planet effects — Spiritualist Ethic Attraction: +0.1% — when not Gestalt **and** Templar condition
> >   - Condition: (not Gestalt **and** Templar condition)
> > - **[[Civics/civic_defenders_faith|Militant Zealots]] → [[Jobs/gladiator|Gladiator]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` via `soldier_is_templar` — [`common/pop_jobs/ethic_rebuild_jobs.txt:3722-3727`](../../common/pop_jobs/ethic_rebuild_jobs.txt)
> >   - Interaction: Produces +0.25 Unity — when Templar condition
> >   - Condition: Templar condition
> > - **[[Civics/civic_defenders_faith|Militant Zealots]] → [[Jobs/primitive_warrior_2|Soldier]] · changes output or upkeep** (`exact`) — conditional job block `triggered_planet_modifier` via `soldier_is_templar` — [`common/pop_jobs/PrimPlayer_primitive_jobs.txt:2405-2414`](../../common/pop_jobs/PrimPlayer_primitive_jobs.txt); conditional job block `resources.produces` via `soldier_is_templar` — [`common/pop_jobs/PrimPlayer_primitive_jobs.txt:2462-2469`](../../common/pop_jobs/PrimPlayer_primitive_jobs.txt)
> >   - Interaction: Produces +2 Unity; Planet effects — Stability: +2 — when Templar condition **and** Modifier: Witch Hunt
> >   - Condition: (Templar condition **and** Modifier: Witch Hunt)
> > - **[[Civics/civic_defenders_faith|Militant Zealots]] → [[Jobs/primitive_warrior_2|Soldier]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` via `soldier_is_templar` — [`common/pop_jobs/PrimPlayer_primitive_jobs.txt:2456-2461`](../../common/pop_jobs/PrimPlayer_primitive_jobs.txt)
> >   - Interaction: Produces +2 Unity — when Templar condition
> >   - Condition: Templar condition
> > - **[[Civics/civic_defenders_faith|Militant Zealots]] → [[Jobs/soldier|Soldier]] · grants jobs** (`exact`) — modifier `job_soldier_per_pop` — [`common/governments/civics/EaC_civics.txt:5581`](../../common/governments/civics/EaC_civics.txt)
> >   - Interaction: +1 [[Jobs/soldier|Soldier]] job per 25 Pops
> > - **[[Civics/civic_defenders_faith|Militant Zealots]] → [[Jobs/soldier|Soldier]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` via `soldier_is_templar` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:3179-3186`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Produces +1 Unity — when Templar condition **and** Modifier: Witch Hunt
> >   - Condition: (Templar condition **and** Modifier: Witch Hunt)
> > - **[[Civics/civic_defenders_faith|Militant Zealots]] → [[Jobs/soldier|Soldier]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` via `soldier_is_templar` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:3173-3178`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Produces +0.5 Unity — when Templar condition
> >   - Condition: Templar condition
> > - **[[Civics/civic_defenders_faith|Militant Zealots]] → [[Jobs/templar|Templar]] · mentions the job** (`textual`) — localization `civic_tooltip_defenders_faith_effects` — [`localisation/english/replace/ethic_rebuild_l_english.yml:3358`](../../localisation/english/replace/ethic_rebuild_l_english.yml)
> >   - Interaction: Mentions the job
> > - **[[Civics/civic_defenders_faith|Militant Zealots]] → [[Jobs/Variants/gladiator--holy_gladiator|Holy Gladiator]] · is part of the variant condition** (`exact`) — swap trigger via `soldier_is_templar` — [`common/pop_jobs/ethic_rebuild_jobs.txt:3621-3630`](../../common/pop_jobs/ethic_rebuild_jobs.txt)
> >   - Interaction: Part of the activation condition: ([[Civics/civic_defenders_faith|Militant Zealots]] **or** [[Civics/civic_crusader_spirit|Crusader Spirit]])
> >   - Condition: ([[Civics/civic_defenders_faith|Militant Zealots]] **or** [[Civics/civic_crusader_spirit|Crusader Spirit]])
> > - **[[Civics/civic_defenders_faith|Militant Zealots]] → [[Jobs/Variants/gladiator--independent_paladin|Independent Paladins]] · is part of the variant condition** (`exact`) — swap trigger via `soldier_is_mercenary`, `soldier_is_templar` — [`common/pop_jobs/ethic_rebuild_jobs.txt:3631-3641`](../../common/pop_jobs/ethic_rebuild_jobs.txt)
> >   - Interaction: Part of the activation condition: (Mercenary condition **and** Templar condition)
> >   - Condition: (Mercenary condition **and** Templar condition)
> > - **[[Civics/civic_defenders_faith|Militant Zealots]] → [[Jobs/Variants/gladiator--red_death_knight|Red Death Knight]] · is part of the variant condition** (`exact`) — swap trigger via `soldier_is_necromancer`, `soldier_is_templar` — [`common/pop_jobs/ethic_rebuild_jobs.txt:3642-3652`](../../common/pop_jobs/ethic_rebuild_jobs.txt)
> >   - Interaction: Part of the activation condition: (Necromancer condition **and** Templar condition)
> >   - Condition: (Necromancer condition **and** Templar condition)
> > - **[[Civics/civic_defenders_faith|Militant Zealots]] → [[Jobs/Variants/gladiator--yellow_death_knight|Yellow Death Knight]] · is part of the variant condition** (`exact`) — swap trigger via `soldier_is_mercenary`, `soldier_is_necromancer`, `soldier_is_templar` — [`common/pop_jobs/ethic_rebuild_jobs.txt:3664-3675`](../../common/pop_jobs/ethic_rebuild_jobs.txt)
> >   - Interaction: Part of the activation condition: (Necromancer condition **and** Mercenary condition **and** Templar condition)
> >   - Condition: (Necromancer condition **and** Mercenary condition **and** Templar condition)
> > - **[[Civics/civic_defenders_faith|Militant Zealots]] → [[Jobs/Variants/primitive_warrior_2--death_knight|Death Knight]] · is part of the variant condition** (`exact`) — swap trigger via `soldier_is_necromancer`, `soldier_is_templar` — [`common/pop_jobs/PrimPlayer_primitive_jobs.txt:2233-2243`](../../common/pop_jobs/PrimPlayer_primitive_jobs.txt)
> >   - Interaction: Part of the activation condition: (Necromancer condition **and** Templar condition)
> >   - Condition: (Necromancer condition **and** Templar condition)
> > - **[[Civics/civic_defenders_faith|Militant Zealots]] → [[Jobs/Variants/primitive_warrior_2--death_knight_pirate|Dread Pirate Knight]] · is part of the variant condition** (`exact`) — swap trigger via `is_pirate_empire`, `soldier_is_necromancer`, `soldier_is_pirate`, `soldier_is_templar` — [`common/pop_jobs/PrimPlayer_primitive_jobs.txt:2311-2322`](../../common/pop_jobs/PrimPlayer_primitive_jobs.txt)
> >   - Interaction: Part of the activation condition: (Pirate condition **and** Necromancer condition **and** Templar condition)
> >   - Condition: (Pirate condition **and** Necromancer condition **and** Templar condition)
> > - **[[Civics/civic_defenders_faith|Militant Zealots]] → [[Jobs/Variants/primitive_warrior_2--grey_paladin|Grey Profit Paladin]] · is part of the variant condition** (`exact`) — swap trigger via `soldier_is_mercenary`, `soldier_is_necromancer`, `soldier_is_templar` — [`common/pop_jobs/PrimPlayer_primitive_jobs.txt:2244-2255`](../../common/pop_jobs/PrimPlayer_primitive_jobs.txt)
> >   - Interaction: Part of the activation condition: (Necromancer condition **and** Mercenary condition **and** Templar condition)
> >   - Condition: (Necromancer condition **and** Mercenary condition **and** Templar condition)
> > - **[[Civics/civic_defenders_faith|Militant Zealots]] → [[Jobs/Variants/primitive_warrior_2--grey_paladin_pirate|Dread Privateer Knight]] · is part of the variant condition** (`exact`) — swap trigger via `is_pirate_empire`, `soldier_is_mercenary`, `soldier_is_necromancer`, `soldier_is_pirate`, `soldier_is_templar` — [`common/pop_jobs/PrimPlayer_primitive_jobs.txt:2334-2346`](../../common/pop_jobs/PrimPlayer_primitive_jobs.txt)
> >   - Interaction: Part of the activation condition: (Pirate condition **and** Necromancer condition **and** Mercenary condition **and** Templar condition)
> >   - Condition: (Pirate condition **and** Necromancer condition **and** Mercenary condition **and** Templar condition)
> > - **[[Civics/civic_defenders_faith|Militant Zealots]] → [[Jobs/Variants/primitive_warrior_2--saint_mercenary|Mercenary Paladin]] · is part of the variant condition** (`exact`) — swap trigger via `soldier_is_mercenary`, `soldier_is_templar` — [`common/pop_jobs/PrimPlayer_primitive_jobs.txt:2223-2232`](../../common/pop_jobs/PrimPlayer_primitive_jobs.txt)
> >   - Interaction: Part of the activation condition: (Mercenary condition **and** Templar condition)
> >   - Condition: (Mercenary condition **and** Templar condition)
> > - **[[Civics/civic_defenders_faith|Militant Zealots]] → [[Jobs/Variants/primitive_warrior_2--saint_mercenary_pirate|Privateer Paladin]] · is part of the variant condition** (`exact`) — swap trigger via `is_pirate_empire`, `soldier_is_mercenary`, `soldier_is_pirate`, `soldier_is_templar` — [`common/pop_jobs/PrimPlayer_primitive_jobs.txt:2323-2333`](../../common/pop_jobs/PrimPlayer_primitive_jobs.txt)
> >   - Interaction: Part of the activation condition: (Pirate condition **and** Mercenary condition **and** Templar condition)
> >   - Condition: (Pirate condition **and** Mercenary condition **and** Templar condition)
> > - **[[Civics/civic_defenders_faith|Militant Zealots]] → [[Jobs/Variants/primitive_warrior_2--templar|Templar]] · is part of the variant condition** (`exact`) — swap trigger via `soldier_is_templar` — [`common/pop_jobs/PrimPlayer_primitive_jobs.txt:2203-2211`](../../common/pop_jobs/PrimPlayer_primitive_jobs.txt)
> >   - Interaction: Part of the activation condition: ([[Civics/civic_defenders_faith|Militant Zealots]] **or** [[Civics/civic_crusader_spirit|Crusader Spirit]])
> >   - Condition: ([[Civics/civic_defenders_faith|Militant Zealots]] **or** [[Civics/civic_crusader_spirit|Crusader Spirit]])
> > - **[[Civics/civic_defenders_faith|Militant Zealots]] → [[Jobs/Variants/primitive_warrior_2--templar_pirate|Pirate Knight]] · is part of the variant condition** (`exact`) — swap trigger via `is_pirate_empire`, `soldier_is_pirate`, `soldier_is_templar` — [`common/pop_jobs/PrimPlayer_primitive_jobs.txt:2289-2298`](../../common/pop_jobs/PrimPlayer_primitive_jobs.txt)
> >   - Interaction: Part of the activation condition: (Pirate condition **and** Templar condition)
> >   - Condition: (Pirate condition **and** Templar condition)
> > - **[[Civics/civic_defenders_faith|Militant Zealots]] → [[Jobs/Variants/soldier--death_knight|Death Knight]] · is part of the variant condition** (`exact`) — swap trigger via `soldier_is_necromancer`, `soldier_is_templar` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:3023-3033`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Part of the activation condition: (Necromancer condition **and** Templar condition)
> >   - Condition: (Necromancer condition **and** Templar condition)
> > - **[[Civics/civic_defenders_faith|Militant Zealots]] → [[Jobs/Variants/soldier--death_knight_pirate|Dread Pirate Knight]] · is part of the variant condition** (`exact`) — swap trigger via `is_pirate_empire`, `soldier_is_necromancer`, `soldier_is_pirate`, `soldier_is_templar` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:3101-3112`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Part of the activation condition: (Pirate condition **and** Necromancer condition **and** Templar condition)
> >   - Condition: (Pirate condition **and** Necromancer condition **and** Templar condition)
> > - **[[Civics/civic_defenders_faith|Militant Zealots]] → [[Jobs/Variants/soldier--grey_paladin|Grey Profit Paladin]] · is part of the variant condition** (`exact`) — swap trigger via `soldier_is_mercenary`, `soldier_is_necromancer`, `soldier_is_templar` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:3034-3045`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Part of the activation condition: (Necromancer condition **and** Mercenary condition **and** Templar condition)
> >   - Condition: (Necromancer condition **and** Mercenary condition **and** Templar condition)
> > - **[[Civics/civic_defenders_faith|Militant Zealots]] → [[Jobs/Variants/soldier--grey_paladin_pirate|Dread Privateer Knight]] · is part of the variant condition** (`exact`) — swap trigger via `is_pirate_empire`, `soldier_is_mercenary`, `soldier_is_necromancer`, `soldier_is_pirate`, `soldier_is_templar` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:3124-3136`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Part of the activation condition: (Pirate condition **and** Necromancer condition **and** Mercenary condition **and** Templar condition)
> >   - Condition: (Pirate condition **and** Necromancer condition **and** Mercenary condition **and** Templar condition)
> > - **[[Civics/civic_defenders_faith|Militant Zealots]] → [[Jobs/Variants/soldier--saint_mercenary|Mercenary Paladin]] · is part of the variant condition** (`exact`) — swap trigger via `soldier_is_mercenary`, `soldier_is_templar` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:3013-3022`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Part of the activation condition: (Mercenary condition **and** Templar condition)
> >   - Condition: (Mercenary condition **and** Templar condition)
> > - **[[Civics/civic_defenders_faith|Militant Zealots]] → [[Jobs/Variants/soldier--saint_mercenary_pirate|Privateer Paladin]] · is part of the variant condition** (`exact`) — swap trigger via `is_pirate_empire`, `soldier_is_mercenary`, `soldier_is_pirate`, `soldier_is_templar` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:3113-3123`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Part of the activation condition: (Pirate condition **and** Mercenary condition **and** Templar condition)
> >   - Condition: (Pirate condition **and** Mercenary condition **and** Templar condition)
> > - **[[Civics/civic_defenders_faith|Militant Zealots]] → [[Jobs/Variants/soldier--templar|Templar]] · is part of the variant condition** (`exact`) — swap trigger via `soldier_is_templar` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:2993-3001`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Part of the activation condition: ([[Civics/civic_defenders_faith|Militant Zealots]] **or** [[Civics/civic_crusader_spirit|Crusader Spirit]])
> >   - Condition: ([[Civics/civic_defenders_faith|Militant Zealots]] **or** [[Civics/civic_crusader_spirit|Crusader Spirit]])
> > - **[[Civics/civic_defenders_faith|Militant Zealots]] → [[Jobs/Variants/soldier--templar_pirate|Pirate Knight]] · is part of the variant condition** (`exact`) — swap trigger via `is_pirate_empire`, `soldier_is_pirate`, `soldier_is_templar` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:3079-3088`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Part of the activation condition: (Pirate condition **and** Templar condition)
> >   - Condition: (Pirate condition **and** Templar condition)

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
