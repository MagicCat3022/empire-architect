---
entity_type: "civic"
game_id: "civic_corporate_toxic_baths_individual_machine"
name: "Luxury Lubrication Pools"
aliases:
  - "Corporate Toxic Baths Individual Machine"
  - "Luxury Lubrication Pools"
source_type: "vanilla-override"
job_count: 2
job_variant_count: 0
council_position_count: 0
cover: "[[Assets/Icons/Civics/civic_corporate_toxic_baths_individual_machine.png]]"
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

# Luxury Lubrication Pools

![[Assets/Icons/Civics/civic_corporate_toxic_baths_individual_machine.png|112]]

> [!summary] At a glance
> Thank the maker! The luxurious, addictively soft texture of these lubricants are essential to reduce the signs of wear and tear on an aging chassis. A specially crafted infusion of premium, heat-activated oils keeps the population of this machine empire looking and feeling "factory new." Works beautifully for all models and purpose types.

## Civic effects

- Available Buildings: building:building_toxic_bath_machine
- Leaders with the Substance Abuser trait gain +3 Effective Leader Skill Level while governing a Colony with Hyper Lubrication Basin.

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
- **Species Archetype:** Machine

### Selection requirements

- **Ethics**
  - **One of the following must be true:**
    - Industrialist
    - Fanatic Industrialist
- **Origin:** not [[Civics/civic_life_seeded|Life-Seeded]]
- **Civics**
  - **All of the following must be true:**
    - not [[Civics/civic_life_seeded|Life-Seeded]]
    - not Lubrication Tanks

> [!info]- Technical details and source
> **Game ID:** `civic_corporate_toxic_baths_individual_machine`
>
> **Classification:** Vanilla Override
>
> **Effective source:** [`common/governments/civics/EaC_civics.txt:10023-10092`](../../common/governments/civics/EaC_civics.txt)
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_corporate_toxic_baths_individual_machine|Luxury Lubrication Pools]] → [[Jobs/corrupt_healthcare|Corrupt Medical Worker]] · provides jobs through a structure** (`derived`) — structure availability in `building_corporate_clinics` — [`common/buildings/ethic_branch_office_buildings.txt:6280`](../../common/buildings/ethic_branch_office_buildings.txt)
> >   - Interaction: Provided through **Corporate Clinic** (+100 jobs)
> >   - Condition: ((Branch Office **and** ([[Civics/civic_private_healthcare_corporate|Pharma State]] **or** [[Civics/civic_corporate_toxic_baths|Mutagenic Luxury]] **or** [[Civics/civic_corporate_toxic_baths_individual_machine|Luxury Lubrication Pools]])) **and** (Branch Office **and** (((Country Type: Primplayer Ethic Fanatic Nation **or** Country Type: Primplayer Ethic Fanatic Nation Nomadic) **and** [[Civics/civic_private_healthcare_corporate|Pharma State]]) **and** ([[Civics/civic_private_healthcare_corporate|Pharma State]] **or** [[Civics/civic_corporate_toxic_baths|Mutagenic Luxury]] **or** [[Civics/civic_corporate_toxic_baths_individual_machine|Luxury Lubrication Pools]]))))
> > - **[[Civics/civic_corporate_toxic_baths_individual_machine|Luxury Lubrication Pools]] → [[Jobs/healthcare|Medical Worker]] · provides jobs through a structure** (`derived`) — structure availability in `building_corporate_clinics` — [`common/buildings/ethic_branch_office_buildings.txt:6279`](../../common/buildings/ethic_branch_office_buildings.txt)
> >   - Interaction: Provided through **Corporate Clinic** (-100 jobs)
> >   - Condition: ((Branch Office **and** ([[Civics/civic_private_healthcare_corporate|Pharma State]] **or** [[Civics/civic_corporate_toxic_baths|Mutagenic Luxury]] **or** [[Civics/civic_corporate_toxic_baths_individual_machine|Luxury Lubrication Pools]])) **and** (Branch Office **and** (((Country Type: Primplayer Ethic Fanatic Nation **or** Country Type: Primplayer Ethic Fanatic Nation Nomadic) **and** [[Civics/civic_private_healthcare_corporate|Pharma State]]) **and** ([[Civics/civic_private_healthcare_corporate|Pharma State]] **or** [[Civics/civic_corporate_toxic_baths|Mutagenic Luxury]] **or** [[Civics/civic_corporate_toxic_baths_individual_machine|Luxury Lubrication Pools]]))))
> > - **[[Civics/civic_corporate_toxic_baths_individual_machine|Luxury Lubrication Pools]] → [[Jobs/healthcare|Medical Worker]] · provides jobs through a structure** (`derived`) — structure availability in `building_corporate_clinics` — [`common/buildings/ethic_branch_office_buildings.txt:6252`](../../common/buildings/ethic_branch_office_buildings.txt); structure availability in `building_corporate_clinics` — [`common/buildings/ethic_branch_office_buildings.txt:6253`](../../common/buildings/ethic_branch_office_buildings.txt); structure availability in `building_corporate_clinics` — [`common/buildings/ethic_branch_office_buildings.txt:6269`](../../common/buildings/ethic_branch_office_buildings.txt)
> >   - Interaction: Provided through **Corporate Clinic** (+100 jobs)
> >   - Condition: ((Branch Office **and** ([[Civics/civic_private_healthcare_corporate|Pharma State]] **or** [[Civics/civic_corporate_toxic_baths|Mutagenic Luxury]] **or** [[Civics/civic_corporate_toxic_baths_individual_machine|Luxury Lubrication Pools]])) **and** (Branch Office **and** (((Country Type: Primplayer Ethic Fanatic Nation **or** Country Type: Primplayer Ethic Fanatic Nation Nomadic) **and** [[Civics/civic_private_healthcare_corporate|Pharma State]]) **and** ([[Civics/civic_private_healthcare_corporate|Pharma State]] **or** [[Civics/civic_corporate_toxic_baths|Mutagenic Luxury]] **or** [[Civics/civic_corporate_toxic_baths_individual_machine|Luxury Lubrication Pools]]))))

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
