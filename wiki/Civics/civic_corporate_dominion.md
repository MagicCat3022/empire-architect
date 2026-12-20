---
entity_type: "civic"
game_id: "civic_corporate_dominion"
name: "Peaceful Traders"
aliases:
  - "Corporate Dominion"
  - "Peaceful Traders"
source_type: "vanilla-override"
job_count: 1
job_variant_count: 0
council_position_count: 1
cover: "[[Assets/Icons/Civics/civic_corporate_dominion.png]]"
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

# Peaceful Traders

![[Assets/Icons/Civics/civic_corporate_dominion.png|112]]

> [!summary] At a glance
> This society operates on a simple rule: peace is good for business. To that end, a significant portion of the government is administered, controlled, or at the very least influenced by a loose alliance of independent merchants and traders, working together to achieve mutual prosperity.

## Civic effects

### Scripted modifiers

- **Station Gatherers Production:** +5%
- **Resource Max:** +7500
- **Naval Cap:** -20%
- **Attunement The Instrument Of Desire:** `@civic_attunement1`

## Job interactions

### [[Jobs/entrepreneur|Entrepreneur]]

- +1 [[Jobs/entrepreneur|Entrepreneur]] job per 25 Pops
- Multiplies Pop priority by 1.25 — when Brain Slug Host
- Multiplies Pop priority by 1.125 — when Natural Intellectuals
- Multiplies Pop priority by 1.125 — when Robust
- Costs 1 Consumer Goods; Planet effects — Trade Production: +5%; Rare Crystals Production: +4%; Volatile Motes Production: +4%; Exotic Gases Production: +4%

## Requirements

### Empire availability

- **Ethics:** not Gestalt Consciousness

### Selection requirements

- **Ethics**
  - **All of the following must be true:**
    - **One of the following must be true:**
      - Competitive
      - Fanatic Competitive
    - **One of the following must be true:**
      - Pacifist
      - Fanatic Pacifist
- **Origin**
  - **None of the following may be true:**
    - Pre-Industrial Age
    - Industrial Age

## Council position

### Chief Trade Officer

**Eligible leaders:** Official

The Offworld Trading Company produces +1 Trade and +1 Unity

_Source: `Ethics and Civics Classic:common/governments/councilors/00_ethics_rebuild_councilors.txt:1481-1493`_

> [!info]- Technical details and source
> **Game ID:** `civic_corporate_dominion`
>
> **Classification:** Vanilla Override
>
> **Effective source:** `Ethics and Civics Classic:common/governments/civics/EaC_civics.txt:1600-1697`
>
> **Definitions in the playset:** 2 (the file that loads last wins)
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_corporate_dominion|Peaceful Traders]] → [[Jobs/entrepreneur|Entrepreneur]] · grants jobs** (`exact`) — modifier `job_entrepreneur_per_pop` — `Ethics and Civics Classic:common/governments/civics/EaC_civics.txt:1671`
> >   - Interaction: +1 [[Jobs/entrepreneur|Entrepreneur]] job per 25 Pops
> > - **[[Civics/civic_corporate_dominion|Peaceful Traders]] → [[Jobs/entrepreneur|Entrepreneur]] · changes Pop priority** (`exact`) — conditional job block `weight.modifier` — `Ethics and Civics Classic:common/pop_jobs/ethic_rebuild_jobs.txt:3183-3187`
> >   - Interaction: Multiplies Pop priority by 1.25 — when Brain Slug Host
> >   - Condition: ([[Civics/civic_corporate_dominion|Peaceful Traders]] **and** Brain Slug Host)
> > - **[[Civics/civic_corporate_dominion|Peaceful Traders]] → [[Jobs/entrepreneur|Entrepreneur]] · changes Pop priority** (`exact`) — conditional job block `weight.modifier` — `Ethics and Civics Classic:common/pop_jobs/ethic_rebuild_jobs.txt:3188-3192`
> >   - Interaction: Multiplies Pop priority by 1.125 — when Natural Intellectuals
> >   - Condition: ([[Civics/civic_corporate_dominion|Peaceful Traders]] **and** Natural Intellectuals)
> > - **[[Civics/civic_corporate_dominion|Peaceful Traders]] → [[Jobs/entrepreneur|Entrepreneur]] · changes Pop priority** (`exact`) — conditional job block `weight.modifier` — `Ethics and Civics Classic:common/pop_jobs/ethic_rebuild_jobs.txt:3193-3197`
> >   - Interaction: Multiplies Pop priority by 1.125 — when Robust
> >   - Condition: ([[Civics/civic_corporate_dominion|Peaceful Traders]] **and** Robust)
> > - **[[Civics/civic_corporate_dominion|Peaceful Traders]] → [[Jobs/entrepreneur|Entrepreneur]] · changes output or upkeep** (`exact`) — conditional job block `resources.upkeep` — `Ethics and Civics Classic:common/pop_jobs/ethic_rebuild_jobs.txt:3093-3101`; conditional job block `triggered_planet_modifier` — `Ethics and Civics Classic:common/pop_jobs/ethic_rebuild_jobs.txt:3127-3138`
> >   - Interaction: Costs 1 Consumer Goods; Planet effects — Trade Production: +5%; Rare Crystals Production: +4%; Volatile Motes Production: +4%; Exotic Gases Production: +4%
> >   - Condition: [[Civics/civic_corporate_dominion|Peaceful Traders]]

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
