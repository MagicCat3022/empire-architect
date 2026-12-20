---
entity_type: "civic"
game_id: "civic_dystopian_society"
name: "Oppressive Autocracy"
aliases:
  - "Dystopian Society"
  - "Oppressive Autocracy"
source_type: "vanilla-override"
job_count: 2
job_variant_count: 0
council_position_count: 1
cover: "[[Assets/Icons/Civics/civic_dystopian_society.png]]"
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

# Oppressive Autocracy

![[Assets/Icons/Civics/civic_dystopian_society.png|112]]

> [!summary] At a glance
> Only the elite of the elite deserve the best of the best. Everyone else is expected to provide for the ruling class and their lackeys.

## Civic effects

- [[Jobs/enforcer|Enforcers]] are Elites instead of Specialists
- Only Elites can produce Amenities and have Amenities Upkeep
- Forces Dystopian Society Living Standard, under which non-Elite Pops have decreased Consumer Goods Upkeep
- Non-Elite Pops generate additional Crime
- Cannot build Holo-Theatres

## Job interactions

### [[Jobs/politician|Politician]]

- Provided through **Elite Resort District** (+50 jobs)
- Provided through **Elite Resort District Expansion** (+50 jobs)

> [!info]- Description-only job references (1)
> - [[Jobs/enforcer|Enforcer]]

## Requirements

### Empire availability

- **Ethics:** not Gestalt Consciousness
- **Civics:** not [[Civics/civic_civil_education|Civil Education]]

### Selection requirements

- **Civics**
  - **None of the following may be true:**
    - [[Civics/civic_pleasure_seekers|Pleasure Seekers]]
    - [[Civics/civic_free_haven|Free Haven]]
    - [[Civics/civic_warrior_culture|Warrior Culture]]
    - [[Civics/civic_agrarian_idyll|Agrarian Idyll]]
    - [[Civics/civic_environmentalist|Natural Heritage]]
- **Ethics**
  - **All of the following must be true:**
    - **None of the following may be true:**
      - Libertarian
      - Fanatic Libertarian
    - not Cooperative
- **One of the following must be true:**
  - Fanatic Authoritarian
  - Fanatic Competitive
  - **All of the following must be true:**
    - Corporate
    - **One of the following must be true:**
      - [[Civics/civic_military_dictatorship_corporate|Pirate Lord]]
      - [[Civics/civic_criminal_heritage|Criminal Heritage]]

## Council position

### Primary Overseer

**Eligible leaders:** Official, Commander

**Per Councilor level**

- **Cat Ruler Happiness:** +1%
- **Dystopian Enforcer Bonus Workforce:** +1%

_Source: `vanilla:common/governments/councilors/00_councilors.txt:1211-1227`_

> [!info]- Technical details and source
> **Game ID:** `civic_dystopian_society`
>
> **Classification:** Vanilla Override
>
> **Effective source:** `Ethics and Civics Classic:common/governments/civics/EaC_civics.txt:172-254`
>
> **Definitions in the playset:** 2 (the file that loads last wins)
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_dystopian_society|Oppressive Autocracy]] → [[Jobs/enforcer|Enforcer]] · mentions the job** (`textual`) — localization `civic_tooltip_dystopian_society_effects` — `vanilla:localisation/english/paragon_2_l_english.yml:1671`
> >   - Interaction: Mentions the job
> > - **[[Civics/civic_dystopian_society|Oppressive Autocracy]] → [[Jobs/politician|Politician]] · provides jobs through a structure** (`derived`) — structure availability in `district_giga_frameworld_amenities_dystopian` (scripted triggers followed) — `Gigastructural Engineering & More (4.6):common/districts/giga_frameworld_districts.txt:2945`
> >   - Interaction: Provided through **Elite Resort District** (+50 jobs)
> >   - Condition: ((not Gestalt **and** [[Civics/civic_dystopian_society|Oppressive Autocracy]] **and** Colonial Centralization) **and** Uses District Set: Giga Frameworld **and** Giga Has Frameworld Origin condition **and** not Gestalt **and** [[Civics/civic_dystopian_society|Oppressive Autocracy]])
> > - **[[Civics/civic_dystopian_society|Oppressive Autocracy]] → [[Jobs/politician|Politician]] · provides jobs through a structure** (`derived`) — structure availability in `zone_giga_frameworld_amenities_dystopian` — `Gigastructural Engineering & More (4.6):common/zones/giga_frame_zones.txt:329`
> >   - Interaction: Provided through **Elite Resort District Expansion** (+50 jobs)
> >   - Condition: [[Civics/civic_dystopian_society|Oppressive Autocracy]]

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
