---
entity_type: "civic"
game_id: "civic_corporate_toxic_baths"
name: "Mutagenic Luxury"
aliases:
  - "Corporate Toxic Baths"
  - "Mutagenic Luxury"
source_type: "vanilla-override"
job_count: 2
job_variant_count: 0
council_position_count: 0
cover: "[[Assets/Icons/Civics/civic_corporate_toxic_baths.png]]"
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

# Mutagenic Luxury

![[Assets/Icons/Civics/civic_corporate_toxic_baths.png|112]]

> [!summary] At a glance
> This civilization engages in mutagenic bathing, with professional attendants overseeing the use of highly dangerous substances. This 'invigorating' process is marketed as a necessary step in wellbeing and personal development.

## Civic effects

- Available Buildings: building:building_toxic_bath
- Leaders with the Substance Abuser trait gain +3 Effective Leader Skill Level while governing a Colony with Mutagenic Spas.

## Job interactions

### [[Jobs/corrupt_healthcare|Corrupt Medical Worker]]

- Provided through **Corporate Clinic** (+100 jobs)

### [[Jobs/healthcare|Medical Worker]]

- Provided through **Corporate Clinic** (-100 jobs)
- Provided through **Corporate Clinic** (+100 jobs)

## Requirements

### Empire availability

- **One of the following must be true:**
  - Corporate
  - [[Civics/civic_galactic_sovereign_megacorp|Corporate Sovereign]]
- **Species Archetype:** not Machine

### Selection requirements

- **Ethics**
  - **One of the following must be true:**
    - Industrialist
    - Fanatic Industrialist
- **Origin:** not [[Civics/civic_life_seeded|Life-Seeded]]
- **Civics**
  - **All of the following must be true:**
    - not [[Civics/civic_life_seeded|Life-Seeded]]
    - not [[Civics/civic_toxic_baths|Mutagenic Spas]]

> [!info]- Technical details and source
> **Game ID:** `civic_corporate_toxic_baths`
>
> **Classification:** Vanilla Override
>
> **Effective source:** [`common/governments/civics/EaC_civics.txt:8344-8413`](../../common/governments/civics/EaC_civics.txt)
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_corporate_toxic_baths|Mutagenic Luxury]] → [[Jobs/corrupt_healthcare|Corrupt Medical Worker]] · provides jobs through a structure** (`derived`) — structure availability in `building_corporate_clinics` — [`common/buildings/ethic_branch_office_buildings.txt:6280`](../../common/buildings/ethic_branch_office_buildings.txt)
> >   - Interaction: Provided through **Corporate Clinic** (+100 jobs)
> >   - Condition: ((Branch Office **and** ([[Civics/civic_private_healthcare_corporate|Pharma State]] **or** [[Civics/civic_corporate_toxic_baths|Mutagenic Luxury]] **or** [[Civics/civic_corporate_toxic_baths_individual_machine|Luxury Lubrication Pools]])) **and** (Branch Office **and** (((Country Type: Primplayer Ethic Fanatic Nation **or** Country Type: Primplayer Ethic Fanatic Nation Nomadic) **and** [[Civics/civic_private_healthcare_corporate|Pharma State]]) **and** ([[Civics/civic_private_healthcare_corporate|Pharma State]] **or** [[Civics/civic_corporate_toxic_baths|Mutagenic Luxury]] **or** [[Civics/civic_corporate_toxic_baths_individual_machine|Luxury Lubrication Pools]]))))
> > - **[[Civics/civic_corporate_toxic_baths|Mutagenic Luxury]] → [[Jobs/healthcare|Medical Worker]] · provides jobs through a structure** (`derived`) — structure availability in `building_corporate_clinics` — [`common/buildings/ethic_branch_office_buildings.txt:6279`](../../common/buildings/ethic_branch_office_buildings.txt)
> >   - Interaction: Provided through **Corporate Clinic** (-100 jobs)
> >   - Condition: ((Branch Office **and** ([[Civics/civic_private_healthcare_corporate|Pharma State]] **or** [[Civics/civic_corporate_toxic_baths|Mutagenic Luxury]] **or** [[Civics/civic_corporate_toxic_baths_individual_machine|Luxury Lubrication Pools]])) **and** (Branch Office **and** (((Country Type: Primplayer Ethic Fanatic Nation **or** Country Type: Primplayer Ethic Fanatic Nation Nomadic) **and** [[Civics/civic_private_healthcare_corporate|Pharma State]]) **and** ([[Civics/civic_private_healthcare_corporate|Pharma State]] **or** [[Civics/civic_corporate_toxic_baths|Mutagenic Luxury]] **or** [[Civics/civic_corporate_toxic_baths_individual_machine|Luxury Lubrication Pools]]))))
> > - **[[Civics/civic_corporate_toxic_baths|Mutagenic Luxury]] → [[Jobs/healthcare|Medical Worker]] · provides jobs through a structure** (`derived`) — structure availability in `building_corporate_clinics` — [`common/buildings/ethic_branch_office_buildings.txt:6252`](../../common/buildings/ethic_branch_office_buildings.txt); structure availability in `building_corporate_clinics` — [`common/buildings/ethic_branch_office_buildings.txt:6253`](../../common/buildings/ethic_branch_office_buildings.txt); structure availability in `building_corporate_clinics` — [`common/buildings/ethic_branch_office_buildings.txt:6269`](../../common/buildings/ethic_branch_office_buildings.txt)
> >   - Interaction: Provided through **Corporate Clinic** (+100 jobs)
> >   - Condition: ((Branch Office **and** ([[Civics/civic_private_healthcare_corporate|Pharma State]] **or** [[Civics/civic_corporate_toxic_baths|Mutagenic Luxury]] **or** [[Civics/civic_corporate_toxic_baths_individual_machine|Luxury Lubrication Pools]])) **and** (Branch Office **and** (((Country Type: Primplayer Ethic Fanatic Nation **or** Country Type: Primplayer Ethic Fanatic Nation Nomadic) **and** [[Civics/civic_private_healthcare_corporate|Pharma State]]) **and** ([[Civics/civic_private_healthcare_corporate|Pharma State]] **or** [[Civics/civic_corporate_toxic_baths|Mutagenic Luxury]] **or** [[Civics/civic_corporate_toxic_baths_individual_machine|Luxury Lubrication Pools]]))))

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
