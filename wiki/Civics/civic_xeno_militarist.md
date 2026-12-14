---
entity_type: "civic"
game_id: "civic_xeno_militarist"
name: "Interventionism"
aliases:
  - "Interventionism"
  - "Xeno Militarist"
source_type: "unresolved-reference"
job_count: 1
job_variant_count: 0
council_position_count: 1
cover: "[[Assets/Icons/Civics/civic_xeno_militarist.png]]"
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

# Interventionism

![[Assets/Icons/Civics/civic_xeno_militarist.png|112]]

> [!summary] At a glance
> While being naturally open to alien cultures, this civilization nevertheless does not neglect to use military force when it seems justified to maintain a global balance of power or to correct perceived injustices.

## Job interactions

### [[Jobs/head_commander|High Commander]]

- Provided through **Interstellar Military Coordination Center** (+100 jobs)

## Council position

### Intelligence Director

**Eligible leaders:** Commander

**Per Councilor level**

- **Intel Encryption:** +0.1
- **Base Country Intel:** +1.5
- **Crime:** -2%

_Source: [`common/governments/councilors/00_ethics_rebuild_councilors.txt:568-584`](../../common/governments/councilors/00_ethics_rebuild_councilors.txt)_

> [!info]- Technical details and source
> **Game ID:** `civic_xeno_militarist`
>
> **Classification:** Unresolved Reference
>
> **Effective source:** `unresolved:civic_xeno_militarist:1`
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_xeno_militarist|Interventionism]] → [[Jobs/head_commander|High Commander]] · provides jobs through a structure** (`derived`) — structure availability in `building_galactic_navy_academy` (scripted triggers followed) — [`common/buildings/ethic_rebuild_buildings.txt:1935`](../../common/buildings/ethic_rebuild_buildings.txt)
> >   - Interaction: Provided through **Interstellar Military Coordination Center** (+100 jobs)
> >   - Condition: ((not Modifier: Thrall-World **and** not Interstellar Military Coordination Center **and** Regular Empire condition **and** [[Civics/civic_xeno_militarist|Interventionism]]) **and** (Has Upgraded Capital condition **and** (Regular Empire condition **and** not Policy Flag: Closed **and** not (Interstellar Military Coordination Center **or** Pan-Galactic Forum **or** Interstellar Trade Center **or** Temple of Galactic Unity))))

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
