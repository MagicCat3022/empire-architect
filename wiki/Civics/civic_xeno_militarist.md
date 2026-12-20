---
entity_type: "civic"
game_id: "civic_xeno_militarist"
name: "Interventionism"
aliases:
  - "Interventionism"
  - "Xeno Militarist"
source_type: "mod-new"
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

## Civic effects

- The Militarist Faction:
  - Approves of Defensive Pacts.
  - Will not demand Agressive Diplomacy.
  - Will approve of the Liberation Wars warfare policy.
  - Will approve being in Military Federations.

- Defensive and Guarantee Independence Diplomatic Pacts do not cost Influence to maintain.

- Allows construction of the empire unique Interstellar Military Coordination Center, which provides an empire-wide bonus to Naval Capacity, Diplomatic Weight from Fleet, Trade Production, and Spynetwork Size; depending on the number of Unique Species in the empire.
- The Mercenary Liaison Office Corporate Building generates additional Trade and adds +200 Trader jobs to our Capital.- The Corporate Embassy Corporate Building generates additional Trade and adds +200 Trader jobs to our Capital.

### Scripted modifiers

- **Federation Naval Cap Contribution:** +100%
- **Ship Federation Territory Speed:** +20%
- **Federation Fleet Cap:** +25
- **Diplo Weight Naval:** +25%
- **Spy Network Daily Value:** +15%
- **Spy Network Value:** +15%
- **Espionage Operation Skill:** +15%
- **Claim Influence Cost:** +30%

## Job interactions

### [[Jobs/head_commander|High Commander]]

- Provided through **Interstellar Military Coordination Center** (+100 jobs)

## Requirements

### Empire availability

- **Ethics:** not Gestalt Consciousness

### Selection requirements

- **Ethics**
  - **All of the following must be true:**
    - **One of the following must be true:**
      - Xenophile
      - Fanatic Xenophile
    - Militarist
- **Civics:** not [[Civics/civic_nationalistic_zeal|Imperialism]]

## Council position

### Intelligence Director

**Eligible leaders:** Commander

**Per Councilor level**

- **Intel Encryption:** +0.1
- **Base Country Intel:** +1.5
- **Crime:** -2%

_Source: `Ethics and Civics Classic:common/governments/councilors/00_ethics_rebuild_councilors.txt:568-584`_

> [!info]- Technical details and source
> **Game ID:** `civic_xeno_militarist`
>
> **Classification:** Mod New
>
> **Effective source:** `Ethics and Civics Classic:common/governments/civics/EaC_civics.txt:11121-11149`
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_xeno_militarist|Interventionism]] → [[Jobs/head_commander|High Commander]] · provides jobs through a structure** (`derived`) — structure availability in `building_galactic_navy_academy` (scripted triggers followed) — `Ethics and Civics Classic:common/buildings/ethic_rebuild_buildings.txt:1935`
> >   - Interaction: Provided through **Interstellar Military Coordination Center** (+100 jobs)
> >   - Condition: ((not Modifier: Thrall-World **and** not Interstellar Military Coordination Center **and** Regular Empire condition **and** [[Civics/civic_xeno_militarist|Interventionism]]) **and** (Has Upgraded Capital condition **and** (Regular Empire condition **and** not Policy Flag: Closed **and** not (Interstellar Military Coordination Center **or** Pan-Galactic Forum **or** Interstellar Trade Center **or** Temple of Galactic Unity))))

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
