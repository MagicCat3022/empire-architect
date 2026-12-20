---
entity_type: "civic"
game_id: "civic_tankbound_corporate"
name: "Corporate Thinktank"
aliases:
  - "Corporate Thinktank"
  - "Tankbound Corporate"
source_type: "vanilla-override"
job_count: 3
job_variant_count: 0
council_position_count: 1
cover: "[[Assets/Icons/Civics/civic_tankbound_corporate.png]]"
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

# Corporate Thinktank

![[Assets/Icons/Civics/civic_tankbound_corporate.png|112]]

> [!summary] At a glance
> This society universally adopted an experimental product in the form of specialized habitation vats. As a result, they are heavily reliant on assistive equipment and incapable of engaging directly in physical work.

## Civic effects

- Homeworld:
  - ['concept_generator_district', Generator Districts]: +1
  - Species Traits: trait:trait_tankbound
  - Colonist Jobs are pop_cat_specialist
  - Urban Districts have additional Production Overseers Jobs
  - The Virtual Entertainment Studios Corporate Building generates additional Trade and adds +200 Trader jobs to our Capital.

### Scripted modifiers

- **Automated Jobs Upkeep:** `@civic_tankbound_job_upkeep`

## Job interactions

### [[Jobs/farmer|Farmer]]

- Automated Workforce: +100%

### [[Jobs/miner|Miner]]

- Automated Workforce: +100%

### [[Jobs/technician|Technician]]

- Automated Workforce: +100%

## Requirements

### Empire availability

- **Ethics:** not Gestalt Consciousness
- **One of the following must be true:**
  - Corporate
  - [[Civics/civic_galactic_sovereign_megacorp|Corporate Sovereign]]
- **Civics:** not [[Civics/civic_tankbound|Tankbound]]

### Selection requirements

- **Origin**
  - **None of the following may be true:**
    - Broken Shackles
    - Payback
    - Knights of the Toxic God
    - Clone Army
    - Primal Calling
    - [[Civics/civic_syncretic_evolution|Syncretic Evolution]]
    - Hard Reset
- **Civics**
  - **All of the following must be true:**
    - **None of the following may be true:**
      - [[Civics/civic_corporate_anglers|Trawling Operations]]
      - [[Civics/civic_barbaric_despoilers_khan|The Great Khan's Plan]]
      - [[Civics/civic_indentured_assets|Indentured Assets]]
      - [[Civics/civic_private_military_companies|Private Military Companies]]
      - [[Civics/civic_tankbound|Tankbound]]
    - not [[Civics/civic_syncretic_evolution|Syncretic Evolution]]
- **Species Class**
  - **One of the following must be true:**
    - Necroid
    - Toxoid
    - Aquatic
    - Thermophile

## Council position

### Executive Vessel

**Eligible leaders:** Scientist, Official

**Per Councilor level**

- **Bonus Automated Workforce:** +1%

_Source: `vanilla:common/governments/councilors/06_shroud_councilors.txt:257-276`_

## Alternate versions

- [[Civics/civic_tankbound|Tankbound]]

> [!info]- Technical details and source
> **Game ID:** `civic_tankbound_corporate`
>
> **Classification:** Vanilla Override
>
> **Effective source:** `Ethics and Civics Classic:common/governments/civics/EaC_civics.txt:10559-10636`
>
> **Definitions in the playset:** 2 (the file that loads last wins)
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_tankbound_corporate|Corporate Thinktank]] → [[Jobs/farmer|Farmer]] · modifies the job** (`exact`) — modifier `job_farmer_automated_workforce_mult` — `Ethics and Civics Classic:common/governments/civics/EaC_civics.txt:10630`
> >   - Interaction: Automated Workforce: +100%
> > - **[[Civics/civic_tankbound_corporate|Corporate Thinktank]] → [[Jobs/miner|Miner]] · modifies the job** (`exact`) — modifier `job_miner_automated_workforce_mult` — `Ethics and Civics Classic:common/governments/civics/EaC_civics.txt:10631`
> >   - Interaction: Automated Workforce: +100%
> > - **[[Civics/civic_tankbound_corporate|Corporate Thinktank]] → [[Jobs/technician|Technician]] · modifies the job** (`exact`) — modifier `job_technician_automated_workforce_mult` — `Ethics and Civics Classic:common/governments/civics/EaC_civics.txt:10632`
> >   - Interaction: Automated Workforce: +100%

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
