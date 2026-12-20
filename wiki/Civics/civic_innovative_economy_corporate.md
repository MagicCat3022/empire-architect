---
entity_type: "civic"
game_id: "civic_innovative_economy_corporate"
name: "Innovative Economy"
aliases:
  - "Innovative Economy"
  - "Innovative Economy Corporate"
source_type: "mod-new"
job_count: 3
job_variant_count: 0
council_position_count: 1
cover: "[[Assets/Icons/Civics/civic_innovative_economy_corporate.png]]"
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

# Innovative Economy

![[Assets/Icons/Civics/civic_innovative_economy_corporate.png|112]]

> [!summary] At a glance
> civic_innovative_economy_desc$

## Civic effects

Corporate Research:
- Researcher Jobs provide additional Trade.
- Starts with the Innovation and Progress trade paradigm.
- The Entrepreneurs Faction Faction will provide additional approval for enacting the Innovation and Progress trade policy.
- The Private Research Enterprises Corporate Building generates additional Trade and adds +200 Trader jobs to our Capital.

### Scripted modifiers

- **Robot Species Trait Points:** +1
- **Robotics Upkeep:** -10%
- **Biological Species Trait Points:** +1
- **Modify Species Cost:** -15%
- **Category Industry Research Speed:** +10%
- **Category Computing Research Speed:** +10%
- **Category Biology Research Speed:** +10%
- **Unity Production:** -15%

## Job interactions

### [[Jobs/biologist|Biologist]]

- Planet effects — Trade Production: +3 (scales with Trader Bonus Workforce modifiers) — when [[Civics/civic_innovative_economy|Innovative Economy]] **or** [[Civics/civic_innovative_economy_corporate|Innovative Economy]]

### [[Jobs/engineer|Engineer]]

- Planet effects — Trade Production: +3 (scales with Trader Bonus Workforce modifiers) — when [[Civics/civic_innovative_economy|Innovative Economy]] **or** [[Civics/civic_innovative_economy_corporate|Innovative Economy]]

### [[Jobs/physicist|Physicist]]

- Planet effects — Trade Production: +3 (scales with Trader Bonus Workforce modifiers) — when [[Civics/civic_innovative_economy|Innovative Economy]] **or** [[Civics/civic_innovative_economy_corporate|Innovative Economy]]

## Requirements

### Empire availability

- **Ethics:** not Gestalt Consciousness
- **Authority:** Corporate

### Selection requirements

- **Authority:** Corporate
- **Ethics**
  - **One of the following must be true:**
    - Materialist
    - Fanatic Materialist
- **Origin**
  - **None of the following may be true:**
    - Pre-Industrial Age
    - Industrial Age

## Council position

### Tech Mogul

**Eligible leaders:** Commander, Scientist, Official

**Per Councilor level**

- **Category Industry Research Speed:** +3%
- **Category Computing Research Speed:** +6%
- **Category Biology Research Speed:** +2%

_Source: `Ethics and Civics Classic:common/governments/councilors/00_ethics_rebuild_councilors.txt:472-490`_

> [!info]- Technical details and source
> **Game ID:** `civic_innovative_economy_corporate`
>
> **Classification:** Mod New
>
> **Effective source:** `Ethics and Civics Classic:common/governments/civics/EaC_civics.txt:4861-4896`
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_innovative_economy_corporate|Innovative Economy]] → [[Jobs/biologist|Biologist]] · changes output or upkeep** (`exact`) — conditional job block `triggered_planet_modifier` — `Ethics and Civics Classic:common/pop_jobs/02_specialist_jobs_EaC.txt:536-547`
> >   - Interaction: Planet effects — Trade Production: +3 (scales with Trader Bonus Workforce modifiers) — when [[Civics/civic_innovative_economy|Innovative Economy]] **or** [[Civics/civic_innovative_economy_corporate|Innovative Economy]]
> >   - Condition: ([[Civics/civic_innovative_economy|Innovative Economy]] **or** [[Civics/civic_innovative_economy_corporate|Innovative Economy]])
> > - **[[Civics/civic_innovative_economy_corporate|Innovative Economy]] → [[Jobs/engineer|Engineer]] · changes output or upkeep** (`exact`) — conditional job block `triggered_planet_modifier` — `Ethics and Civics Classic:common/pop_jobs/02_specialist_jobs_EaC.txt:771-782`
> >   - Interaction: Planet effects — Trade Production: +3 (scales with Trader Bonus Workforce modifiers) — when [[Civics/civic_innovative_economy|Innovative Economy]] **or** [[Civics/civic_innovative_economy_corporate|Innovative Economy]]
> >   - Condition: ([[Civics/civic_innovative_economy|Innovative Economy]] **or** [[Civics/civic_innovative_economy_corporate|Innovative Economy]])
> > - **[[Civics/civic_innovative_economy_corporate|Innovative Economy]] → [[Jobs/physicist|Physicist]] · changes output or upkeep** (`exact`) — conditional job block `triggered_planet_modifier` — `Ethics and Civics Classic:common/pop_jobs/02_specialist_jobs_EaC.txt:214-225`
> >   - Interaction: Planet effects — Trade Production: +3 (scales with Trader Bonus Workforce modifiers) — when [[Civics/civic_innovative_economy|Innovative Economy]] **or** [[Civics/civic_innovative_economy_corporate|Innovative Economy]]
> >   - Condition: ([[Civics/civic_innovative_economy|Innovative Economy]] **or** [[Civics/civic_innovative_economy_corporate|Innovative Economy]])

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
