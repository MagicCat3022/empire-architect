---
entity_type: "civic"
game_id: "civic_corporate_hedonism"
name: "Corporate Hedonism"
aliases:
  - "Corporate Hedonism"
source_type: "vanilla-override"
job_count: 2
job_variant_count: 2
council_position_count: 0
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

> [!info]- Technical details and source
> **Game ID:** `civic_corporate_hedonism`
>
> **Classification:** Vanilla Override
>
> **Effective source:** [`common/governments/civics/EaC_civics.txt:7885-7947`](../../common/governments/civics/EaC_civics.txt)
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_corporate_hedonism|Corporate Hedonism]] → [[Jobs/corrupt_entertainer|Corrupt Entertainer]] · provides jobs through a structure** (`derived`) — structure availability in `building_high_society_clubs` — [`common/buildings/expanded_branch_office_buildings.txt:111`](../../common/buildings/expanded_branch_office_buildings.txt)
> >   - Interaction: Provided through **High Society Clubs** (+100 jobs)
> >   - Condition: ((Branch Office **and** (([[Civics/civic_corporate_hedonism|Corporate Hedonism]] **or** [[Civics/civic_secret_societies_corporate|Influential Cartel]]) **and** ([[Civics/civic_criminal_heritage|Criminal Heritage]] **or** [[Civics/civic_ruthless_competition|Ruthless Competition]]))) **and** ((Fail Text: cannot form High Society Clubs! **and** not (Worker Coop Empire condition **and** Anarchist Empire condition **and** [[Civics/civic_shared_burden|Syndicalism]])) **and** (Fail Text: Requires Planetary Capital on colony. **and** (Planetary Capital **or** System Capital-Complex **or** Imperial Palace))))
> > - **[[Civics/civic_corporate_hedonism|Corporate Hedonism]] → [[Jobs/hedonist|Hedonist]] · changes output or upkeep** (`exact`) — conditional job block `triggered_planet_modifier` via `is_pleasure_seeker_empire` — [`common/pop_jobs/ethic_rebuild_jobs.txt:3267-3278`](../../common/pop_jobs/ethic_rebuild_jobs.txt)
> >   - Interaction: Planet effects — Logistic Growth: +1% — when Pleasure Seeker Empire condition **and** not Individual Machine
> >   - Condition: (Pleasure Seeker Empire condition **and** not Individual Machine)
> > - **[[Civics/civic_corporate_hedonism|Corporate Hedonism]] → [[Jobs/Variants/civilian--fe_hedonist|Hedonist]] · is part of the variant condition** (`exact`) — swap trigger via `is_pleasure_seeker_empire` — [`common/pop_jobs/ethic_rebuild_jobs.txt:440-449`](../../common/pop_jobs/ethic_rebuild_jobs.txt)
> >   - Interaction: Part of the activation condition: ([[Civics/civic_pleasure_seekers|Pleasure Seekers]] **or** [[Civics/civic_corporate_hedonism|Corporate Hedonism]])
> >   - Condition: ([[Civics/civic_pleasure_seekers|Pleasure Seekers]] **or** [[Civics/civic_corporate_hedonism|Corporate Hedonism]])
> > - **[[Civics/civic_corporate_hedonism|Corporate Hedonism]] → [[Jobs/Variants/civilian--transcend_hedonist|Transcendant Hedonist]] · is part of the variant condition** (`exact`) — swap trigger via `is_pleasure_seeker_empire`, `is_spiritual_seeker_empire` — [`common/pop_jobs/ethic_rebuild_jobs.txt:465-478`](../../common/pop_jobs/ethic_rebuild_jobs.txt)
> >   - Interaction: Part of the activation condition: (Spiritual Seeker Empire condition **and** Pleasure Seeker Empire condition)
> >   - Condition: (Spiritual Seeker Empire condition **and** Pleasure Seeker Empire condition)

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
