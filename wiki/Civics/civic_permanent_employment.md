---
entity_type: "civic"
game_id: "civic_permanent_employment"
name: "Permanent Employment"
aliases:
  - "Permanent Employment"
source_type: "vanilla-override"
job_count: 1
job_variant_count: 0
council_position_count: 1
cover: "[[Assets/Icons/Civics/civic_permanent_employment.png]]"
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

# Permanent Employment

![[Assets/Icons/Civics/civic_permanent_employment.png|112]]

> [!summary] At a glance
> This Megacorporation has ensured that its employees will never be out of a job. Ever. After the employee's time is up, they will be repurposed for simpler tasks so that they can still provide for their families and pay off their debts.

## Civic effects

Can build Posthumous Employment Center
Reassigners turn Consumer Goods and Food (or equivalent) into Monthly Organic Pop Growth. All assembled Pops have the Zombie trait.

Grants access to the Reemployment Center Holding.

Some defeated organic Leviathans can be resurrected.
The Fast Food Chain Corporate Building generates additional Trade and adds +200 Trader jobs to our Capital.

## Job interactions

### [[Jobs/reassigner|Reassigner]]

- Provided through **Posthumous Employment Center** (+100 jobs)

## Requirements

### Empire availability

- **One of the following must be true:**
  - Corporate
  - [[Civics/civic_galactic_sovereign_megacorp|Corporate Sovereign]]

### Selection requirements

- **Ethics**
  - **None of the following may be true:**
    - Libertarian
    - Fanatic Libertarian
- **Origin**
  - **None of the following may be true:**
    - Necrophage
    - Mechanist
    - Cybernetic Creed
    - Synthetic Fertility
    - Evolutionary Predators
    - Forever Cruise
- **Civics**
  - **None of the following may be true:**
    - [[Civics/civic_machine_cult_machine|Machine Spirit]]
    - [[Civics/civic_slave_race|Slave Race]]
    - [[Civics/civic_symbiotic_race|Societal Symbionts]]
- **Species Archetype:** not Machine

## Council position

### Workforce Assignment Manager

**Eligible leaders:** Official

**Per Councilor level**

- **Bonus Pop Growth:** +1%

_Source: `vanilla:common/governments/councilors/00_councilors.txt:1601-1613`_

> [!info]- Technical details and source
> **Game ID:** `civic_permanent_employment`
>
> **Classification:** Vanilla Override
>
> **Effective source:** `Ethics and Civics Classic:common/governments/civics/EaC_civics.txt:8171-8258`
>
> **Definitions in the playset:** 2 (the file that loads last wins)
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_permanent_employment|Permanent Employment]] → [[Jobs/reassigner|Reassigner]] · provides jobs through a structure** (`derived`) — structure availability in `building_posthumous_employment_center` (scripted triggers followed) — `Ethics and Civics Classic:common/buildings/ethic_civic_buildings.txt:217`
> >   - Interaction: Provided through **Posthumous Employment Center** (+100 jobs)
> >   - Condition: (not Ai **and** (Regular Empire condition **and** [[Civics/civic_permanent_employment|Permanent Employment]]) **and** (Has Upgraded Capital condition **or** (Regional Capitals **or** Continental Array **or** Continental Nexus)))

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
