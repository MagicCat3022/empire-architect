---
entity_type: "civic"
game_id: "civic_private_healthcare_corporate"
name: "Pharma State"
aliases:
  - "Pharma State"
  - "Private Healthcare Corporate"
source_type: "vanilla-override"
job_count: 2
job_variant_count: 0
council_position_count: 0
cover: "[[Assets/Icons/Civics/civic_private_healthcare_corporate.png]]"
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

# Pharma State

![[Assets/Icons/Civics/civic_private_healthcare_corporate.png|112]]

> [!summary] At a glance
> A strong nation is a healthy nation. This megacorporation maintains a robust economy through experimental drugs, highly privatized clinics, and aggressive marketing campaigns.

## Civic effects

- Obligated to have Private Healthcare policy.

- Low cost Experimental Drugs provide only a slightly sedative Chemical Bliss living standard that only slightly impacts Job Production and guarantees research for it.

- Capital Buildings provide +100 [[Jobs/healthcare|Medical Worker]] Jobs.
- Amenities per 100 [[Jobs/healthcare|Medical Workers]] +200.
- Trade per 100 [[Jobs/healthcare|Medical Workers]] +4.

- Can build Corporate Clinic Corporate Building and when combined with Criminal Civics, produces [[Jobs/corrupt_healthcare|Corrupt Medical Workers]].
- The Corporate Clinic Corporate Building generates additional Trade and adds +200 Trader jobs to our Capital.

### Scripted modifiers

- **Lifespan:** +10
- **Doctors Trade Production:** +4
- **Attunement The Instrument Of Desire:** `@civic_attunement1`

## Job interactions

### [[Jobs/corrupt_healthcare|Corrupt Medical Worker]]

- Planet effects — Amenities: +200 (scales with Job Amenities modifiers) — when [[Civics/civic_private_healthcare_corporate|Pharma State]] **or** [[Civics/civic_welfare_state|Social State]]
- Produces +2 Trade; Planet effects — Amenities: +100 — when Modifier: Revolutionary Medi-Gel
- Provided through **Corporate Clinic** (+100 jobs)

### [[Jobs/healthcare|Medical Worker]]

- Multiplies Pop priority by 2 — when [[Civics/civic_private_healthcare_corporate|Pharma State]] **or** [[Civics/civic_welfare_state|Social State]]
- Multiplies Pop priority by 1.5 — when Branch Office
- Produces +2 Trade — when Modifier: Revolutionary Medi-Gel
- Provided through **Corporate Clinic** (-100 jobs)
- Provided through **Corporate Clinic** (+100 jobs)
- Provided through **Gene Clinics** (+200 jobs)
- Provided through **Cyto-Revitalization Centers** (+300 jobs)
- Provided through **Cyto-Revitalization Centers** (`@building_medical_3_organics_upkeep`)

## Requirements

### Empire availability

- **One of the following must be true:**
  - Corporate
  - [[Civics/civic_galactic_sovereign_megacorp|Corporate Sovereign]]
- **Ethics:** not Gestalt Consciousness
- **Origin**
  - **None of the following may be true:**
    - Broken Shackles
    - Payback
    - Pre-Industrial Age

### Selection requirements

- **Ethics**
  - **At least one of the following must be false:**
    - Fanatic Libertarian
    - Fanatic Cooperative
- **Civics:** not [[Civics/civic_welfare_state|Social State]]
- **Species Archetype:** not Machine

## Alternate versions

- [[Civics/civic_welfare_state|Social State]]

> [!info]- Technical details and source
> **Game ID:** `civic_private_healthcare_corporate`
>
> **Classification:** Vanilla Override
>
> **Effective source:** [`common/governments/civics/EaC_civics.txt:9631-9673`](../../common/governments/civics/EaC_civics.txt)
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_private_healthcare_corporate|Pharma State]] → [[Jobs/corrupt_healthcare|Corrupt Medical Worker]] · changes output or upkeep** (`exact`) — conditional job block `triggered_planet_modifier` — [`common/pop_jobs/heritage_criminal_jobs.txt:140-152`](../../common/pop_jobs/heritage_criminal_jobs.txt)
> >   - Interaction: Planet effects — Amenities: +200 (scales with Job Amenities modifiers) — when [[Civics/civic_private_healthcare_corporate|Pharma State]] **or** [[Civics/civic_welfare_state|Social State]]
> >   - Condition: ([[Civics/civic_private_healthcare_corporate|Pharma State]] **or** [[Civics/civic_welfare_state|Social State]])
> > - **[[Civics/civic_private_healthcare_corporate|Pharma State]] → [[Jobs/corrupt_healthcare|Corrupt Medical Worker]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` — [`common/pop_jobs/heritage_criminal_jobs.txt:78-87`](../../common/pop_jobs/heritage_criminal_jobs.txt); conditional job block `triggered_planet_modifier` — [`common/pop_jobs/heritage_criminal_jobs.txt:170-180`](../../common/pop_jobs/heritage_criminal_jobs.txt)
> >   - Interaction: Produces +2 Trade; Planet effects — Amenities: +100 — when Modifier: Revolutionary Medi-Gel
> >   - Condition: (Modifier: Revolutionary Medi-Gel **and** [[Civics/civic_private_healthcare_corporate|Pharma State]])
> > - **[[Civics/civic_private_healthcare_corporate|Pharma State]] → [[Jobs/corrupt_healthcare|Corrupt Medical Worker]] · provides jobs through a structure** (`derived`) — structure availability in `building_corporate_clinics` — [`common/buildings/ethic_branch_office_buildings.txt:6280`](../../common/buildings/ethic_branch_office_buildings.txt)
> >   - Interaction: Provided through **Corporate Clinic** (+100 jobs)
> >   - Condition: ((Branch Office **and** ([[Civics/civic_private_healthcare_corporate|Pharma State]] **or** [[Civics/civic_corporate_toxic_baths|Mutagenic Luxury]] **or** [[Civics/civic_corporate_toxic_baths_individual_machine|Luxury Lubrication Pools]])) **and** (Branch Office **and** (((Country Type: Primplayer Ethic Fanatic Nation **or** Country Type: Primplayer Ethic Fanatic Nation Nomadic) **and** [[Civics/civic_private_healthcare_corporate|Pharma State]]) **and** ([[Civics/civic_private_healthcare_corporate|Pharma State]] **or** [[Civics/civic_corporate_toxic_baths|Mutagenic Luxury]] **or** [[Civics/civic_corporate_toxic_baths_individual_machine|Luxury Lubrication Pools]]))))
> > - **[[Civics/civic_private_healthcare_corporate|Pharma State]] → [[Jobs/healthcare|Medical Worker]] · changes Pop priority** (`exact`) — conditional job block `weight.modifier` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:2307-2315`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Multiplies Pop priority by 2 — when [[Civics/civic_private_healthcare_corporate|Pharma State]] **or** [[Civics/civic_welfare_state|Social State]]
> >   - Condition: ([[Civics/civic_private_healthcare_corporate|Pharma State]] **or** [[Civics/civic_welfare_state|Social State]])
> > - **[[Civics/civic_private_healthcare_corporate|Pharma State]] → [[Jobs/healthcare|Medical Worker]] · changes Pop priority** (`exact`) — conditional job block `weight.modifier` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:2316-2324`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Multiplies Pop priority by 1.5 — when Branch Office
> >   - Condition: (Branch Office **and** [[Civics/civic_private_healthcare_corporate|Pharma State]])
> > - **[[Civics/civic_private_healthcare_corporate|Pharma State]] → [[Jobs/healthcare|Medical Worker]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:2240-2248`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Produces +2 Trade — when Modifier: Revolutionary Medi-Gel
> >   - Condition: (Modifier: Revolutionary Medi-Gel **and** [[Civics/civic_private_healthcare_corporate|Pharma State]])
> > - **[[Civics/civic_private_healthcare_corporate|Pharma State]] → [[Jobs/healthcare|Medical Worker]] · provides jobs through a structure** (`derived`) — structure availability in `building_corporate_clinics` — [`common/buildings/ethic_branch_office_buildings.txt:6279`](../../common/buildings/ethic_branch_office_buildings.txt)
> >   - Interaction: Provided through **Corporate Clinic** (-100 jobs)
> >   - Condition: ((Branch Office **and** ([[Civics/civic_private_healthcare_corporate|Pharma State]] **or** [[Civics/civic_corporate_toxic_baths|Mutagenic Luxury]] **or** [[Civics/civic_corporate_toxic_baths_individual_machine|Luxury Lubrication Pools]])) **and** (Branch Office **and** (((Country Type: Primplayer Ethic Fanatic Nation **or** Country Type: Primplayer Ethic Fanatic Nation Nomadic) **and** [[Civics/civic_private_healthcare_corporate|Pharma State]]) **and** ([[Civics/civic_private_healthcare_corporate|Pharma State]] **or** [[Civics/civic_corporate_toxic_baths|Mutagenic Luxury]] **or** [[Civics/civic_corporate_toxic_baths_individual_machine|Luxury Lubrication Pools]]))))
> > - **[[Civics/civic_private_healthcare_corporate|Pharma State]] → [[Jobs/healthcare|Medical Worker]] · provides jobs through a structure** (`derived`) — structure availability in `building_corporate_clinics` — [`common/buildings/ethic_branch_office_buildings.txt:6252`](../../common/buildings/ethic_branch_office_buildings.txt); structure availability in `building_corporate_clinics` — [`common/buildings/ethic_branch_office_buildings.txt:6253`](../../common/buildings/ethic_branch_office_buildings.txt); structure availability in `building_corporate_clinics` — [`common/buildings/ethic_branch_office_buildings.txt:6269`](../../common/buildings/ethic_branch_office_buildings.txt)
> >   - Interaction: Provided through **Corporate Clinic** (+100 jobs)
> >   - Condition: ((Branch Office **and** ([[Civics/civic_private_healthcare_corporate|Pharma State]] **or** [[Civics/civic_corporate_toxic_baths|Mutagenic Luxury]] **or** [[Civics/civic_corporate_toxic_baths_individual_machine|Luxury Lubrication Pools]])) **and** (Branch Office **and** (((Country Type: Primplayer Ethic Fanatic Nation **or** Country Type: Primplayer Ethic Fanatic Nation Nomadic) **and** [[Civics/civic_private_healthcare_corporate|Pharma State]]) **and** ([[Civics/civic_private_healthcare_corporate|Pharma State]] **or** [[Civics/civic_corporate_toxic_baths|Mutagenic Luxury]] **or** [[Civics/civic_corporate_toxic_baths_individual_machine|Luxury Lubrication Pools]]))))
> > - **[[Civics/civic_private_healthcare_corporate|Pharma State]] → [[Jobs/healthcare|Medical Worker]] · provides jobs through a structure** (`derived`) — structure availability in `building_medical_2` (scripted triggers followed) — [`common/buildings/ethic_07_amenity_buildings.txt:776`](../../common/buildings/ethic_07_amenity_buildings.txt)
> >   - Interaction: Provided through **Gene Clinics** (+200 jobs)
> >   - Condition: (not Can Build **and** (not Individual Machine **and** (Regular Empire condition **or** (Fear of the Dark **and** Country Type: Primitive)) **and** (not Ai **or** [[Civics/civic_private_healthcare_corporate|Pharma State]] **or** [[Civics/civic_welfare_state|Social State]] **or** (Branch Office **and** [[Civics/civic_private_healthcare_corporate|Pharma State]]) **or** (not Available Jobs: Entertainer **and** not Forbidden Jobs: Entertainer))))
> > - **[[Civics/civic_private_healthcare_corporate|Pharma State]] → [[Jobs/healthcare|Medical Worker]] · provides jobs through a structure** (`derived`) — structure availability in `building_medical_3` (scripted triggers followed) — [`common/buildings/ethic_07_amenity_buildings.txt:1042`](../../common/buildings/ethic_07_amenity_buildings.txt)
> >   - Interaction: Provided through **Cyto-Revitalization Centers** (+300 jobs)
> >   - Condition: (not Can Build **and** (Has Upgraded Capital condition **and** (([[Civics/civic_private_healthcare_corporate|Pharma State]] **or** [[Civics/civic_welfare_state|Social State]] **or** not Ai) **or** (not Available Jobs: Entertainer **and** not Forbidden Jobs: Entertainer) **or** (Branch Office **and** [[Civics/civic_private_healthcare_corporate|Pharma State]]))) **and** Regular Empire condition)
> > - **[[Civics/civic_private_healthcare_corporate|Pharma State]] → [[Jobs/healthcare|Medical Worker]] · provides jobs through a structure** (`derived`) — structure availability in `building_medical_3` (scripted triggers followed) — [`common/buildings/ethic_07_amenity_buildings.txt:980`](../../common/buildings/ethic_07_amenity_buildings.txt)
> >   - Interaction: Provided through **Cyto-Revitalization Centers** (`@building_medical_3_organics_upkeep`)
> >   - Condition: (not Can Build **and** (Has Upgraded Capital condition **and** (([[Civics/civic_private_healthcare_corporate|Pharma State]] **or** [[Civics/civic_welfare_state|Social State]] **or** not Ai) **or** (not Available Jobs: Entertainer **and** not Forbidden Jobs: Entertainer) **or** (Branch Office **and** [[Civics/civic_private_healthcare_corporate|Pharma State]]))) **and** Regular Empire condition)

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
