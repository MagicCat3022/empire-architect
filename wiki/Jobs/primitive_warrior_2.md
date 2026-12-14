---
entity_type: "job"
game_id: "primitive_warrior_2"
name: "Soldier"
aliases:
  - "Primitive Warrior 2"
  - "Soldier"
source_type: "vanilla-override"
category: "specialist"
related_civic_count: 8
variant_count: 15
cover: "[[Assets/Icons/Jobs/primitive_warrior_2.png]]"
cssclasses:
  - "eac-entry"
  - "eac-job"
tags:
  - "stellaris"
  - "eac-wiki"
  - "job"
---

<!-- BEGIN GENERATED: eac-wiki -->

[[Home|Home]] › [[Jobs/Index|Jobs]]

# Soldier

![[Assets/Icons/Jobs/primitive_warrior_2.png|112]]

> [!summary] Specialist job
> Professional soldiers, typically armed with early projectile weapons powered by exothermic combustion.

## Job effects

### Resources

| | Resource | Amount |
|---|---|---:|
| Upkeep | Energy | 0.5 |
| Upkeep | Minerals | 0.5 |

> [!example]- Conditional production and upkeep (8)
> - **Produces +2 Unity** — when [[Civics/civic_martial_brotherhood|Martial Brotherhood]]
> - **Produces +2 Physics Research** — when Soldier Is Necromancer
> - **Produces +2 Society Research** — when Soldier Is Necromancer
> - **Produces +2 Trade** — when Soldier Is Mercenary
> - **Produces +2 Unity** — when Soldier Is Templar
> - **Produces +2 Unity** — when (Soldier Is Templar **and** Modifier: Witch Hunt)
> - **Costs 1 Consumer Goods** — when Soldier Is Necromancer
> - **Costs 0.5 Consumer Goods** — when Soldier Is Mercenary

### Planet and empire effects

- **Planet** — always
  - **Stability:** +0.25
  - **Defense Armies:** +3
  - **Stability:** +1 _(scales with Soldier Stability)_

- **Planet** — when Tradition: Pacification Modules
  - **Stability:** +0.25
- **Planet** — when (Soldier Is Templar **and** Modifier: Witch Hunt)
  - **Stability:** +2
- **Planet** — when Councilor: Public Security Chief
  - **Stability:** `@councilor_private_military_companies_stability` _(scales with Private Military Companies councilor level)_

## Related civics

> [!info]- Conditional civic interactions (8)
> - [[Civics/civic_corporate_hired_guns|Asset Protection Specialists]] — Produces +2 Trade; Costs 0.5 Consumer Goods — when Mercenary condition
> - [[Civics/civic_crusader_spirit|Crusader Spirit]]
>   - Produces +2 Unity; Planet effects — Stability: +2 — when Templar condition **and** Modifier: Witch Hunt
>   - Produces +2 Unity — when Templar condition
> - [[Civics/civic_hired_guns|Hired Guns]] — Produces +2 Trade; Costs 0.5 Consumer Goods — when Mercenary condition
> - [[Civics/civic_martial_brotherhood|Martial Brotherhood]] — Produces +2 Unity
> - [[Civics/civic_defenders_faith|Militant Zealots]]
>   - Produces +2 Unity; Planet effects — Stability: +2 — when Templar condition **and** Modifier: Witch Hunt
>   - Produces +2 Unity — when Templar condition
> - [[Civics/civic_private_militaries|Private Militaries]] — Produces +2 Trade; Costs 0.5 Consumer Goods — when Mercenary condition
> - [[Civics/civic_private_military_companies|Private Military Companies]] — Produces +2 Trade; Costs 0.5 Consumer Goods — when Mercenary condition
> - [[Civics/civic_reanimated_armies|Reanimators]] — Produces +2 Physics Research; Produces +2 Society Research; Costs 1 Consumer Goods — when Necromancer condition

## Job variants

> [!example]- Available variants (15)
> - [[Jobs/Variants/primitive_warrior_2--death_knight|Death Knight]] — replaces Soldier when (Necromancer condition **and** Templar condition)
> - [[Jobs/Variants/primitive_warrior_2--death_knight_pirate|Dread Pirate Knight]] — replaces Soldier when (Pirate condition **and** Necromancer condition **and** Templar condition)
> - [[Jobs/Variants/primitive_warrior_2--death_trader|Death Trader]] — replaces Soldier when (Mercenary condition **and** Necromancer condition)
> - [[Jobs/Variants/primitive_warrior_2--death_trader_pirate|Dread Privateer]] — replaces Soldier when (Pirate condition **and** Mercenary condition **and** Necromancer condition)
> - [[Jobs/Variants/primitive_warrior_2--grey_paladin|Grey Profit Paladin]] — replaces Soldier when (Necromancer condition **and** Mercenary condition **and** Templar condition)
> - [[Jobs/Variants/primitive_warrior_2--grey_paladin_pirate|Dread Privateer Knight]] — replaces Soldier when (Pirate condition **and** Necromancer condition **and** Mercenary condition **and** Templar condition)
> - [[Jobs/Variants/primitive_warrior_2--mercenary|Mercenary]] — replaces Soldier when (not Gestalt **and** ([[Civics/civic_private_militaries|Private Militaries]] **or** [[Civics/civic_private_military_companies|Private Military Companies]] **or** [[Civics/civic_hired_guns|Hired Guns]] **or** [[Civics/civic_corporate_hired_guns|Asset Protection Specialists]]))
> - [[Jobs/Variants/primitive_warrior_2--mercenary_pirate|Privateer]] — replaces Soldier when (Pirate condition **and** Mercenary condition)
> - [[Jobs/Variants/primitive_warrior_2--necromancer|Necromancer]] — replaces Soldier when [[Civics/civic_reanimated_armies|Reanimators]]
> - [[Jobs/Variants/primitive_warrior_2--necromancer_pirate|Dread Pirate]] — replaces Soldier when (Pirate condition **and** Necromancer condition)
> - [[Jobs/Variants/primitive_warrior_2--saint_mercenary|Mercenary Paladin]] — replaces Soldier when (Mercenary condition **and** Templar condition)
> - [[Jobs/Variants/primitive_warrior_2--saint_mercenary_pirate|Privateer Paladin]] — replaces Soldier when (Pirate condition **and** Mercenary condition **and** Templar condition)
> - [[Jobs/Variants/primitive_warrior_2--soldier_pirate|Pirate]] — replaces Soldier when Pirate Empire condition
> - [[Jobs/Variants/primitive_warrior_2--templar|Templar]] — replaces Soldier when ([[Civics/civic_defenders_faith|Militant Zealots]] **or** [[Civics/civic_crusader_spirit|Crusader Spirit]])
> - [[Jobs/Variants/primitive_warrior_2--templar_pirate|Pirate Knight]] — replaces Soldier when (Pirate condition **and** Templar condition)

## Eligibility

- **Owner**
  - **One of the following must be true:**
    - Situation Type: Through the Ages
    - **All of the following must be true:**
      - Primitive
      - **One of the following must be true:**
        - Country Flag: Machine Age
        - Country Flag: Industrial Age
        - Country Flag: Atomic Age
        - Country Flag: Early Space Age

> [!info]- Technical details and source
> **Game ID:** `primitive_warrior_2`
>
> **Classification:** Vanilla Override
>
> **Effective source:** [`common/pop_jobs/PrimPlayer_primitive_jobs.txt:2176-2500`](../../common/pop_jobs/PrimPlayer_primitive_jobs.txt)
>
> > [!info]- Relationship evidence
> > - **4 civics → [[Jobs/primitive_warrior_2|Soldier]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` via `soldier_is_mercenary` — [`common/pop_jobs/PrimPlayer_primitive_jobs.txt:2450-2455`](../../common/pop_jobs/PrimPlayer_primitive_jobs.txt); conditional job block `resources.upkeep` via `soldier_is_mercenary` — [`common/pop_jobs/PrimPlayer_primitive_jobs.txt:2480-2485`](../../common/pop_jobs/PrimPlayer_primitive_jobs.txt)
> >   - Civics: [[Civics/civic_corporate_hired_guns|Asset Protection Specialists]], [[Civics/civic_hired_guns|Hired Guns]], [[Civics/civic_private_militaries|Private Militaries]], [[Civics/civic_private_military_companies|Private Military Companies]]
> >   - Interaction: Produces +2 Trade; Costs 0.5 Consumer Goods — when Mercenary condition
> >   - Condition: Mercenary condition
> > - **[[Civics/civic_crusader_spirit|Crusader Spirit]] / [[Civics/civic_defenders_faith|Militant Zealots]] → [[Jobs/primitive_warrior_2|Soldier]] · changes output or upkeep** (`exact`) — conditional job block `triggered_planet_modifier` via `soldier_is_templar` — [`common/pop_jobs/PrimPlayer_primitive_jobs.txt:2405-2414`](../../common/pop_jobs/PrimPlayer_primitive_jobs.txt); conditional job block `resources.produces` via `soldier_is_templar` — [`common/pop_jobs/PrimPlayer_primitive_jobs.txt:2462-2469`](../../common/pop_jobs/PrimPlayer_primitive_jobs.txt)
> >   - Interaction: Produces +2 Unity; Planet effects — Stability: +2 — when Templar condition **and** Modifier: Witch Hunt
> >   - Condition: (Templar condition **and** Modifier: Witch Hunt)
> > - **[[Civics/civic_crusader_spirit|Crusader Spirit]] / [[Civics/civic_defenders_faith|Militant Zealots]] → [[Jobs/primitive_warrior_2|Soldier]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` via `soldier_is_templar` — [`common/pop_jobs/PrimPlayer_primitive_jobs.txt:2456-2461`](../../common/pop_jobs/PrimPlayer_primitive_jobs.txt)
> >   - Interaction: Produces +2 Unity — when Templar condition
> >   - Condition: Templar condition
> > - **[[Civics/civic_martial_brotherhood|Martial Brotherhood]] → [[Jobs/primitive_warrior_2|Soldier]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` — [`common/pop_jobs/PrimPlayer_primitive_jobs.txt:2435-2442`](../../common/pop_jobs/PrimPlayer_primitive_jobs.txt)
> >   - Interaction: Produces +2 Unity
> >   - Condition: [[Civics/civic_martial_brotherhood|Martial Brotherhood]]
> > - **[[Civics/civic_reanimated_armies|Reanimators]] → [[Jobs/primitive_warrior_2|Soldier]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` via `soldier_is_necromancer` — [`common/pop_jobs/PrimPlayer_primitive_jobs.txt:2443-2449`](../../common/pop_jobs/PrimPlayer_primitive_jobs.txt); conditional job block `resources.upkeep` via `soldier_is_necromancer` — [`common/pop_jobs/PrimPlayer_primitive_jobs.txt:2474-2479`](../../common/pop_jobs/PrimPlayer_primitive_jobs.txt)
> >   - Interaction: Produces +2 Physics Research; Produces +2 Society Research; Costs 1 Consumer Goods — when Necromancer condition
> >   - Condition: Necromancer condition

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
