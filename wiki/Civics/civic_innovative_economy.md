---
entity_type: "civic"
game_id: "civic_innovative_economy"
name: "Innovative Economy"
aliases:
  - "Innovative Economy"
source_type: "mod-new"
job_count: 4
job_variant_count: 0
council_position_count: 1
cover: "[[Assets/Icons/Civics/civic_innovative_economy.png]]"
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

![[Assets/Icons/Civics/civic_innovative_economy.png|112]]

> [!summary] At a glance
> An economic paradigm, according to which the key factor driving self-sustained economic growth is continuous technological innovation. However, such obsession with hi-tech progress may have a disruptive effect on the civilization's culture.

## Civic effects

Corporate Research:
- [[Jobs/researcher|Researcher]] Jobs provide additional Trade.
- Starts with the Innovation and Progress trade paradigm.
- The Entrepreneurs Faction Faction will provide additional approval for enacting the Innovation and Progress trade policy.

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

> [!info]- Description-only job references (1)
> - [[Jobs/researcher|Researcher]]

## Requirements

### Empire availability

- **Ethics:** not Gestalt Consciousness
- **Authority:** not Corporate

### Selection requirements

- **Ethics**
  - **All of the following must be true:**
    - **One of the following must be true:**
      - Competitive
      - Fanatic Competitive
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

_Source: `Ethics and Civics Classic:common/governments/councilors/00_ethics_rebuild_councilors.txt:452-470`_

> [!info]- Technical details and source
> **Game ID:** `civic_innovative_economy`
>
> **Classification:** Mod New
>
> **Effective source:** `Ethics and Civics Classic:common/governments/civics/EaC_civics.txt:4819-4858`
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_innovative_economy|Innovative Economy]] → [[Jobs/biologist|Biologist]] · changes output or upkeep** (`exact`) — conditional job block `triggered_planet_modifier` — `Ethics and Civics Classic:common/pop_jobs/02_specialist_jobs_EaC.txt:536-547`
> >   - Interaction: Planet effects — Trade Production: +3 (scales with Trader Bonus Workforce modifiers) — when [[Civics/civic_innovative_economy|Innovative Economy]] **or** [[Civics/civic_innovative_economy_corporate|Innovative Economy]]
> >   - Condition: ([[Civics/civic_innovative_economy|Innovative Economy]] **or** [[Civics/civic_innovative_economy_corporate|Innovative Economy]])
> > - **[[Civics/civic_innovative_economy|Innovative Economy]] → [[Jobs/engineer|Engineer]] · changes output or upkeep** (`exact`) — conditional job block `triggered_planet_modifier` — `Ethics and Civics Classic:common/pop_jobs/02_specialist_jobs_EaC.txt:771-782`
> >   - Interaction: Planet effects — Trade Production: +3 (scales with Trader Bonus Workforce modifiers) — when [[Civics/civic_innovative_economy|Innovative Economy]] **or** [[Civics/civic_innovative_economy_corporate|Innovative Economy]]
> >   - Condition: ([[Civics/civic_innovative_economy|Innovative Economy]] **or** [[Civics/civic_innovative_economy_corporate|Innovative Economy]])
> > - **[[Civics/civic_innovative_economy|Innovative Economy]] → [[Jobs/physicist|Physicist]] · changes output or upkeep** (`exact`) — conditional job block `triggered_planet_modifier` — `Ethics and Civics Classic:common/pop_jobs/02_specialist_jobs_EaC.txt:214-225`
> >   - Interaction: Planet effects — Trade Production: +3 (scales with Trader Bonus Workforce modifiers) — when [[Civics/civic_innovative_economy|Innovative Economy]] **or** [[Civics/civic_innovative_economy_corporate|Innovative Economy]]
> >   - Condition: ([[Civics/civic_innovative_economy|Innovative Economy]] **or** [[Civics/civic_innovative_economy_corporate|Innovative Economy]])
> > - **[[Civics/civic_innovative_economy|Innovative Economy]] → [[Jobs/researcher|Researcher]] · mentions the job** (`textual`) — localization `civic_tooltip_innovative_economy_effects` — `Ethics and Civics Classic:localisation/english/replace/ethic_rebuild_l_english.yml:4427`
> >   - Interaction: Mentions the job

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
