---
entity_type: "civic"
game_id: "civic_pleasure_seekers"
name: "Pleasure Seekers"
aliases:
  - "Pleasure Seekers"
source_type: "vanilla-override"
job_count: 2
job_variant_count: 2
council_position_count: 1
cover: "[[Assets/Icons/Civics/civic_pleasure_seekers.png]]"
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

# Pleasure Seekers

![[Assets/Icons/Civics/civic_pleasure_seekers.png|112]]

> [!summary] At a glance
> This society rejoices in its own perfection. Those who are elevated by their privileged social structure have surrendered to a culture which glorifies pleasure and entertainment, regardless of a cost typically borne by others.

## Civic effects

- Civilians are replaced with Hedonists
- Allows the Decadent Lifestyle Living Standard
- Additional Starting Buildings:
  - building:building_factory_1
  - building:building_holo_theatres

## Job interactions

### [[Jobs/civilian|Civilian]]

**Job variants**

- [[Jobs/Variants/civilian--fe_hedonist|Hedonist]] — replaces [[Jobs/civilian|Civilian]]
  - **One of the following must be true:**
    - [[Civics/civic_pleasure_seekers|Pleasure Seekers]]
    - [[Civics/civic_corporate_hedonism|Corporate Hedonism]]
- [[Jobs/Variants/civilian--transcend_hedonist|Transcendant Hedonist]] — replaces [[Jobs/civilian|Civilian]]
  - **All of the following must be true:**
    - Spiritual Seeker Empire condition
    - Pleasure Seeker Empire condition

### [[Jobs/hedonist|Hedonist]]

- Planet effects — Logistic Growth: +1% — when Pleasure Seeker Empire condition **and** not Individual Machine

### [[Jobs/giga_media_coordinator|Media Mogul]]

- Empire effects — Logistic Growth: +1% — when Pleasure Seeker Empire condition

## Requirements

### Empire availability

- **Ethics:** not Gestalt Consciousness
- **Authority:** not Corporate

### Selection requirements

- **Civics**
  - **None of the following may be true:**
    - [[Civics/civic_warrior_culture|Warrior Culture]]
    - [[Civics/civic_shared_burden|Syndicalism]]
    - [[Civics/civic_corporate_hedonism|Corporate Hedonism]]
    - [[Civics/civic_dystopian_society|Oppressive Autocracy]]
    - [[Civics/civic_divine_order|Caste System]]
- **Origin:** not Hard Reset
- **Ethics**
  - **None of the following may be true:**
    - Ecocentrist
    - Fanatic Ecocentrist

## Council position

### Minister of Extravagance

**Eligible leaders:** Commander, Scientist, Official

**Per Councilor level**

- **Cat Ruler Happiness:** +4%

_Source: `vanilla:common/governments/councilors/00_councilors.txt:959-975`_

> [!info]- Technical details and source
> **Game ID:** `civic_pleasure_seekers`
>
> **Classification:** Vanilla Override
>
> **Effective source:** `Ethics and Civics Classic:common/governments/civics/EaC_civics.txt:2907-2970`
>
> **Definitions in the playset:** 2 (the file that loads last wins)
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_pleasure_seekers|Pleasure Seekers]] → [[Jobs/giga_media_coordinator|Media Mogul]] · changes output or upkeep** (`exact`) — conditional job block `triggered_country_modifier` via `is_pleasure_seeker_empire` — `Gigastructural Engineering & More (4.6):common/pop_jobs/giga_virtual_jobs.txt:84-92`
> >   - Interaction: Empire effects — Logistic Growth: +1% — when Pleasure Seeker Empire condition
> >   - Condition: Pleasure Seeker Empire condition
> > - **[[Civics/civic_pleasure_seekers|Pleasure Seekers]] → [[Jobs/hedonist|Hedonist]] · changes output or upkeep** (`exact`) — conditional job block `triggered_planet_modifier` via `is_pleasure_seeker_empire` — `Ethics and Civics Classic:common/pop_jobs/ethic_rebuild_jobs.txt:3275-3286`
> >   - Interaction: Planet effects — Logistic Growth: +1% — when Pleasure Seeker Empire condition **and** not Individual Machine
> >   - Condition: (Pleasure Seeker Empire condition **and** not Individual Machine)
> > - **[[Civics/civic_pleasure_seekers|Pleasure Seekers]] → [[Jobs/Variants/civilian--fe_hedonist|Hedonist]] · is part of the variant condition** (`exact`) — swap trigger via `is_pleasure_seeker_empire` — `Ethics and Civics Classic:common/pop_jobs/ethic_rebuild_jobs.txt:448-457`
> >   - Interaction: Part of the activation condition: ([[Civics/civic_pleasure_seekers|Pleasure Seekers]] **or** [[Civics/civic_corporate_hedonism|Corporate Hedonism]])
> >   - Condition: ([[Civics/civic_pleasure_seekers|Pleasure Seekers]] **or** [[Civics/civic_corporate_hedonism|Corporate Hedonism]])
> > - **[[Civics/civic_pleasure_seekers|Pleasure Seekers]] → [[Jobs/Variants/civilian--transcend_hedonist|Transcendant Hedonist]] · is part of the variant condition** (`exact`) — swap trigger via `is_pleasure_seeker_empire`, `is_spiritual_seeker_empire` — `Ethics and Civics Classic:common/pop_jobs/ethic_rebuild_jobs.txt:473-486`
> >   - Interaction: Part of the activation condition: (Spiritual Seeker Empire condition **and** Pleasure Seeker Empire condition)
> >   - Condition: (Spiritual Seeker Empire condition **and** Pleasure Seeker Empire condition)

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
