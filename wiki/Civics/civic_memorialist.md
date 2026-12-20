---
entity_type: "civic"
game_id: "civic_memorialist"
name: "Memorialists"
aliases:
  - "Memorialist"
  - "Memorialists"
source_type: "vanilla-reference"
job_count: 0
job_variant_count: 1
council_position_count: 1
cover: "[[Assets/Icons/Civics/civic_memorialist.png]]"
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

# Memorialists

![[Assets/Icons/Civics/civic_memorialist.png|112]]

> [!summary] At a glance
> This empire pays tribute to memories and sapients of the past, deriving greater stability and insight from the continuous cycles of death, rebirth and legacy.

## Civic effects

- Can build Sanctuary of Repose.
- Sanctuaries of Repose improve Governing Ethics Attraction on Tomb Worlds, Relic Worlds, and Relic Arkships.
- Death Chroniclers turn Consumer Goods into Unity and Stability, and inherit the Ethics-based modifiers of Civilians.

Has Vault of Knowledge Civic:
- Rulers in Dictorial and Imperial empires will have their Skill Levels match the Previous Ruler if lower.

## Job interactions

### [[Jobs/bureaucrat|Bureaucrat]]

**Job variants**

- [[Jobs/Variants/bureaucrat--memorialist|Death Chronicler]] — replaces [[Jobs/bureaucrat|Bureaucrat]] when Memorialist Empire condition

## Requirements

### Empire availability

- **Ethics:** not Gestalt Consciousness
- **Authority:** not Corporate

### Selection requirements

- **Civics**
  - **None of the following may be true:**
    - [[Civics/civic_fanatic_purifiers|Fanatic Purifiers]]
    - [[Civics/civic_scorched_earth|Scorched World Heralds]]
    - Entropy Drinkers
    - [[Civics/civic_relentless_industrialists|Relentless Industrialists]]
    - [[Civics/civic_corporate_relentless_industrialists|Shareholder Values]]

## Council position

### High Curator

**Eligible leaders:** Official

**Per Councilor level**

- **Unity Production:** +2%

_Source: `vanilla:common/governments/councilors/00_councilors.txt:841-853`_

> [!info]- Technical details and source
> **Game ID:** `civic_memorialist`
>
> **Classification:** Vanilla Reference
>
> **Effective source:** `vanilla:common/governments/civics/00_civics.txt:2142-2202`
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_memorialist|Memorialists]] → [[Jobs/Variants/bureaucrat--memorialist|Death Chronicler]] · is part of the variant condition** (`exact`) — swap trigger via `bureaucrat_is_memorialist`, `is_memorialist_empire` — `Ethics and Civics Classic:common/pop_jobs/02_specialist_jobs_EaC.txt:1621-1631`
> >   - Interaction: Part of the activation condition: Memorialist Empire condition
> >   - Condition: Memorialist Empire condition

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
