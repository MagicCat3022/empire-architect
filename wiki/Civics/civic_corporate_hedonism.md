---
entity_type: "civic"
game_id: "civic_corporate_hedonism"
name: "Corporate Hedonism"
aliases:
  - "Corporate Hedonism"
source_type: "vanilla-override"
job_count: 3
job_variant_count: 2
council_position_count: 1
cover: "[[Assets/Icons/Civics/civic_corporate_hedonism.png]]"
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

# Corporate Hedonism

![[Assets/Icons/Civics/civic_corporate_hedonism.png|112]]

> [!summary] At a glance
> Work is where you want to be. The citizens of this Megacorporation happily pledge allegiance - and all their free time - to their employers in exchange for lavish corporate comforts.

## Civic effects

- Civilians are replaced with Hedonists
- Allows the Decadent Lifestyle Living Standard
- Additional Starting Buildings:
  - building:building_factory_1
  - building:building_holo_theatres
  - The Amusement Megaplex Corporate Building generates additional Trade and adds +200 Trader jobs to our Capital.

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

### [[Jobs/corrupt_entertainer|Corrupt Entertainer]]

- Provided through **High Society Clubs** (+100 jobs)

### [[Jobs/hedonist|Hedonist]]

- Planet effects — Logistic Growth: +1% — when Pleasure Seeker Empire condition **and** not Individual Machine

### [[Jobs/giga_media_coordinator|Media Mogul]]

- Empire effects — Logistic Growth: +1% — when Pleasure Seeker Empire condition

## Requirements

### Empire availability

- **Ethics:** not Gestalt Consciousness
- **One of the following must be true:**
  - Corporate
  - [[Civics/civic_galactic_sovereign_megacorp|Corporate Sovereign]]

### Selection requirements

- **Ethics**
  - **None of the following may be true:**
    - Ecocentrist
    - Fanatic Ecocentrist
- **Civics**
  - **All of the following must be true:**
    - not [[Civics/civic_pleasure_seekers|Pleasure Seekers]]
    - **None of the following may be true:**
      - [[Civics/civic_indentured_assets|Indentured Assets]]
      - [[Civics/civic_divine_order|Caste System]]
      - [[Civics/civic_barbaric_despoilers|Barbaric Despoilers]]
      - [[Civics/civic_barbaric_despoilers_khan|The Great Khan's Plan]]
      - [[Civics/civic_heirs_of_the_khan|Heirs of the Khan]]

## Council position

### Chief Morale Officer

**Eligible leaders:** Commander, Scientist, Official

**Per Councilor level**

- **Entertainer Bonus Workforce:** +1%

_Source: `vanilla:common/governments/councilors/00_councilors.txt:1424-1440`_

> [!info]- Technical details and source
> **Game ID:** `civic_corporate_hedonism`
>
> **Classification:** Vanilla Override
>
> **Effective source:** `Ethics and Civics Classic:common/governments/civics/EaC_civics.txt:7886-7948`
>
> **Definitions in the playset:** 2 (the file that loads last wins)
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_corporate_hedonism|Corporate Hedonism]] → [[Jobs/corrupt_entertainer|Corrupt Entertainer]] · provides jobs through a structure** (`derived`) — structure availability in `building_high_society_clubs` — `Ethics and Civics Classic:common/buildings/expanded_branch_office_buildings.txt:111`
> >   - Interaction: Provided through **High Society Clubs** (+100 jobs)
> >   - Condition: (Branch Office **and** (([[Civics/civic_corporate_hedonism|Corporate Hedonism]] **or** [[Civics/civic_secret_societies_corporate|Influential Cartel]]) **and** ([[Civics/civic_criminal_heritage|Criminal Heritage]] **or** [[Civics/civic_ruthless_competition|Ruthless Competition]])) **and** (Fail Text: cannot form High Society Clubs! **and** not (Worker Coop Empire condition **and** Anarchist Empire condition **and** [[Civics/civic_shared_burden|Syndicalism]])) **and** (Fail Text: Requires Planetary Capital on colony. **and** (Planetary Capital **or** System Capital-Complex **or** Imperial Palace)))
> > - **[[Civics/civic_corporate_hedonism|Corporate Hedonism]] → [[Jobs/giga_media_coordinator|Media Mogul]] · changes output or upkeep** (`exact`) — conditional job block `triggered_country_modifier` via `is_pleasure_seeker_empire` — `Gigastructural Engineering & More (4.6):common/pop_jobs/giga_virtual_jobs.txt:84-92`
> >   - Interaction: Empire effects — Logistic Growth: +1% — when Pleasure Seeker Empire condition
> >   - Condition: Pleasure Seeker Empire condition
> > - **[[Civics/civic_corporate_hedonism|Corporate Hedonism]] → [[Jobs/hedonist|Hedonist]] · changes output or upkeep** (`exact`) — conditional job block `triggered_planet_modifier` via `is_pleasure_seeker_empire` — `Ethics and Civics Classic:common/pop_jobs/ethic_rebuild_jobs.txt:3275-3286`
> >   - Interaction: Planet effects — Logistic Growth: +1% — when Pleasure Seeker Empire condition **and** not Individual Machine
> >   - Condition: (Pleasure Seeker Empire condition **and** not Individual Machine)
> > - **[[Civics/civic_corporate_hedonism|Corporate Hedonism]] → [[Jobs/Variants/civilian--fe_hedonist|Hedonist]] · is part of the variant condition** (`exact`) — swap trigger via `is_pleasure_seeker_empire` — `Ethics and Civics Classic:common/pop_jobs/ethic_rebuild_jobs.txt:448-457`
> >   - Interaction: Part of the activation condition: ([[Civics/civic_pleasure_seekers|Pleasure Seekers]] **or** [[Civics/civic_corporate_hedonism|Corporate Hedonism]])
> >   - Condition: ([[Civics/civic_pleasure_seekers|Pleasure Seekers]] **or** [[Civics/civic_corporate_hedonism|Corporate Hedonism]])
> > - **[[Civics/civic_corporate_hedonism|Corporate Hedonism]] → [[Jobs/Variants/civilian--transcend_hedonist|Transcendant Hedonist]] · is part of the variant condition** (`exact`) — swap trigger via `is_pleasure_seeker_empire`, `is_spiritual_seeker_empire` — `Ethics and Civics Classic:common/pop_jobs/ethic_rebuild_jobs.txt:473-486`
> >   - Interaction: Part of the activation condition: (Spiritual Seeker Empire condition **and** Pleasure Seeker Empire condition)
> >   - Condition: (Spiritual Seeker Empire condition **and** Pleasure Seeker Empire condition)

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
