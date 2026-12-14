---
entity_type: "civic"
game_id: "civic_welfare_state"
name: "Social State"
aliases:
  - "Social State"
  - "Welfare State"
source_type: "mod-new"
job_count: 4
job_variant_count: 0
council_position_count: 1
cover: "[[Assets/Icons/Civics/civic_welfare_state.png]]"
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

# Social State

![[Assets/Icons/Civics/civic_welfare_state.png|112]]

> [!summary] At a glance
> In this society the state traditionally holds significant authority as it plays a key role in the protection and promotion of its citizens' economic and social equality and well-being.

## Civic effects

- Public Healthcare policy will always be available.
- City Districts provide +100 Housing.
- Capital Buildings provide +100 [[Jobs/healthcare|Medical Worker]] Jobs.
- Amenities per 100 [[Jobs/healthcare|Medical Workers]] +200.
- Amenities per 100 [[Jobs/politician|Politicians]] +200.
- The Xeno-Outreach Agency Corporate Building generates additional Trade and adds +200 Trader jobs to our Capital.

### Scripted modifiers

- **Society Tech Research Speed:** +0.05
- **Growth:** +15%
- **Leaders Upkeep:** -20%
- **Unemployed Consumer Goods Upkeep:** +1
- **Districts Cities Upkeep:** +10%

## Job interactions

### [[Jobs/corrupt_healthcare|Corrupt Medical Worker]]

- Planet effects — Amenities: +200 (scales with Job Amenities modifiers) — when [[Civics/civic_private_healthcare_corporate|Pharma State]] **or** [[Civics/civic_welfare_state|Social State]]
- Planet effects — Amenities: +100 — when Modifier: Revolutionary Medi-Gel

### [[Jobs/head_commander|High Commander]]

- Planet effects — Amenities: +200 (scales with Job Amenities modifiers)

### [[Jobs/healthcare|Medical Worker]]

- Multiplies Pop priority by 2 — when [[Civics/civic_private_healthcare_corporate|Pharma State]] **or** [[Civics/civic_welfare_state|Social State]]
- Provided through **Gene Clinics** (+200 jobs)
- Provided through **Cyto-Revitalization Centers** (+300 jobs)
- Provided through **Cyto-Revitalization Centers** (`@building_medical_3_organics_upkeep`)

### [[Jobs/politician|Politician]]

- Planet effects — Amenities: +200 (scales with Job Amenities modifiers)

## Requirements

### Empire availability

- **Ethics:** not Gestalt Consciousness

### Selection requirements

- **Ethics**
  - **None of the following may be true:**
    - Fanatic Libertarian
    - Fanatic Competitive
- **Civics**
  - **None of the following may be true:**
    - [[Civics/civic_shared_burden|Syndicalism]]
    - [[Civics/civic_beacon_of_liberty|Spirit of Freedom]]
    - [[Civics/civic_private_healthcare_corporate|Pharma State]]
    - [[Civics/civic_slaver_guilds|Slaver Guilds]]
    - [[Civics/civic_indentured_assets|Indentured Assets]]
    - [[Civics/civic_divine_order|Caste System]]
    - [[Civics/civic_barbaric_despoilers|Barbaric Despoilers]]
    - [[Civics/civic_barbaric_despoilers_khan|The Great Khan's Plan]]
    - [[Civics/civic_heirs_of_the_khan|Heirs of the Khan]]
- **Origin:** not Heirs of the Khan

## Council position

### Minister of Health and Welfare

**Eligible leaders:** Scientist, Official

**Per Councilor level**

- **Growth:** +1%

_Source: [`common/governments/councilors/00_ethics_rebuild_councilors.txt:974-989`](../../common/governments/councilors/00_ethics_rebuild_councilors.txt)_

## Alternate versions

- [[Civics/civic_private_healthcare_corporate|Pharma State]]

> [!info]- Technical details and source
> **Game ID:** `civic_welfare_state`
>
> **Classification:** Mod New
>
> **Effective source:** [`common/governments/civics/EaC_civics.txt:5981-6027`](../../common/governments/civics/EaC_civics.txt)
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_welfare_state|Social State]] → [[Jobs/corrupt_healthcare|Corrupt Medical Worker]] · changes output or upkeep** (`exact`) — conditional job block `triggered_planet_modifier` — [`common/pop_jobs/heritage_criminal_jobs.txt:140-152`](../../common/pop_jobs/heritage_criminal_jobs.txt)
> >   - Interaction: Planet effects — Amenities: +200 (scales with Job Amenities modifiers) — when [[Civics/civic_private_healthcare_corporate|Pharma State]] **or** [[Civics/civic_welfare_state|Social State]]
> >   - Condition: ([[Civics/civic_private_healthcare_corporate|Pharma State]] **or** [[Civics/civic_welfare_state|Social State]])
> > - **[[Civics/civic_welfare_state|Social State]] → [[Jobs/corrupt_healthcare|Corrupt Medical Worker]] · changes output or upkeep** (`exact`) — conditional job block `triggered_planet_modifier` — [`common/pop_jobs/heritage_criminal_jobs.txt:182-191`](../../common/pop_jobs/heritage_criminal_jobs.txt)
> >   - Interaction: Planet effects — Amenities: +100 — when Modifier: Revolutionary Medi-Gel
> >   - Condition: (Modifier: Revolutionary Medi-Gel **and** [[Civics/civic_welfare_state|Social State]])
> > - **[[Civics/civic_welfare_state|Social State]] → [[Jobs/head_commander|High Commander]] · changes output or upkeep** (`exact`) — conditional job block `triggered_planet_modifier` — [`common/pop_jobs/ethic_rebuild_jobs.txt:1556-1563`](../../common/pop_jobs/ethic_rebuild_jobs.txt)
> >   - Interaction: Planet effects — Amenities: +200 (scales with Job Amenities modifiers)
> >   - Condition: [[Civics/civic_welfare_state|Social State]]
> > - **[[Civics/civic_welfare_state|Social State]] → [[Jobs/healthcare|Medical Worker]] · changes Pop priority** (`exact`) — conditional job block `weight.modifier` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:2307-2315`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Multiplies Pop priority by 2 — when [[Civics/civic_private_healthcare_corporate|Pharma State]] **or** [[Civics/civic_welfare_state|Social State]]
> >   - Condition: ([[Civics/civic_private_healthcare_corporate|Pharma State]] **or** [[Civics/civic_welfare_state|Social State]])
> > - **[[Civics/civic_welfare_state|Social State]] → [[Jobs/healthcare|Medical Worker]] · provides jobs through a structure** (`derived`) — structure availability in `building_medical_2` (scripted triggers followed) — [`common/buildings/ethic_07_amenity_buildings.txt:776`](../../common/buildings/ethic_07_amenity_buildings.txt)
> >   - Interaction: Provided through **Gene Clinics** (+200 jobs)
> >   - Condition: (not Can Build **and** (not Individual Machine **and** (Regular Empire condition **or** (Fear of the Dark **and** Country Type: Primitive)) **and** (not Ai **or** [[Civics/civic_private_healthcare_corporate|Pharma State]] **or** [[Civics/civic_welfare_state|Social State]] **or** (Branch Office **and** [[Civics/civic_private_healthcare_corporate|Pharma State]]) **or** (not Available Jobs: Entertainer **and** not Forbidden Jobs: Entertainer))))
> > - **[[Civics/civic_welfare_state|Social State]] → [[Jobs/healthcare|Medical Worker]] · provides jobs through a structure** (`derived`) — structure availability in `building_medical_3` (scripted triggers followed) — [`common/buildings/ethic_07_amenity_buildings.txt:1042`](../../common/buildings/ethic_07_amenity_buildings.txt)
> >   - Interaction: Provided through **Cyto-Revitalization Centers** (+300 jobs)
> >   - Condition: (not Can Build **and** (Has Upgraded Capital condition **and** (([[Civics/civic_private_healthcare_corporate|Pharma State]] **or** [[Civics/civic_welfare_state|Social State]] **or** not Ai) **or** (not Available Jobs: Entertainer **and** not Forbidden Jobs: Entertainer) **or** (Branch Office **and** [[Civics/civic_private_healthcare_corporate|Pharma State]]))) **and** Regular Empire condition)
> > - **[[Civics/civic_welfare_state|Social State]] → [[Jobs/healthcare|Medical Worker]] · provides jobs through a structure** (`derived`) — structure availability in `building_medical_3` (scripted triggers followed) — [`common/buildings/ethic_07_amenity_buildings.txt:980`](../../common/buildings/ethic_07_amenity_buildings.txt)
> >   - Interaction: Provided through **Cyto-Revitalization Centers** (`@building_medical_3_organics_upkeep`)
> >   - Condition: (not Can Build **and** (Has Upgraded Capital condition **and** (([[Civics/civic_private_healthcare_corporate|Pharma State]] **or** [[Civics/civic_welfare_state|Social State]] **or** not Ai) **or** (not Available Jobs: Entertainer **and** not Forbidden Jobs: Entertainer) **or** (Branch Office **and** [[Civics/civic_private_healthcare_corporate|Pharma State]]))) **and** Regular Empire condition)
> > - **[[Civics/civic_welfare_state|Social State]] → [[Jobs/politician|Politician]] · changes output or upkeep** (`exact`) — conditional job block `triggered_planet_modifier` — [`common/pop_jobs/01_ruler_jobs_EaC.txt:657-663`](../../common/pop_jobs/01_ruler_jobs_EaC.txt)
> >   - Interaction: Planet effects — Amenities: +200 (scales with Job Amenities modifiers)
> >   - Condition: [[Civics/civic_welfare_state|Social State]]

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
