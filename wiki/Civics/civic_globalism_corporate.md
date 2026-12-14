---
entity_type: "civic"
game_id: "civic_globalism_corporate"
name: "Globalism"
aliases:
  - "Globalism"
  - "Globalism Corporate"
source_type: "mod-new"
job_count: 1
job_variant_count: 0
council_position_count: 1
cover: "[[Assets/Icons/Civics/civic_globalism_corporate.png]]"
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

# Globalism

![[Assets/Icons/Civics/civic_globalism_corporate.png|112]]

> [!summary] At a glance
> It is not just the fascination for the unknown and unfamiliar that drives us into space, but also the profitable deals we can get out of it.

## Civic effects

Trade First Policy:
- Planets get an increased chance of being nominated to host the Galactic Market through Boosting.
- Decisions for Market Nomination do not cost Influence to invoke.
- Commercial Pacts do not cost Influence to maintain.
- Increased opinion from Trade Conglomerate enclaves.
- The Entrepreneurs faction will provide additional approval for being in a Trade Federation.

Trade First Infrastructure:
- Allows construction of the empire unique Interstellar Trade Center
- The building improves Empire-wide Trade , Diplomatic Weight from Economy, Station Capacity, and Consumer Goods production, depending on the number of Unique Species in the empire.
- The Commercial Forum Corporate Building generates additional Trade and adds +200 Trader jobs to our Capital.

### Scripted modifiers

- **Trade Attractiveness:** +0.25
- **Trade Fee:** -0.1
- **Diplo Weight Economy:** +25%
- **Diplo Weight Technology:** +15%

## Job interactions

### [[Jobs/head_trader|Trade Coordinator]]

- Provided through **Interstellar Trade Center** (+100 jobs)

## Requirements

### Empire availability

- **Ethics:** not Gestalt Consciousness
- **Authority:** Corporate

### Selection requirements

- **Authority:** Corporate
- **Ethics**
  - **One of the following must be true:**
    - Xenophile
    - Fanatic Xenophile
- **Origin**
  - **None of the following may be true:**
    - Pre-Industrial Age
    - Industrial Age
    - Machine Age
    - Atomic Age

## Council position

### Commission Chairman

**Eligible leaders:** Official

**Per Councilor level**

- **Trade Fee:** -0.003

_Source: [`common/governments/councilors/00_ethics_rebuild_councilors.txt:1411-1425`](../../common/governments/councilors/00_ethics_rebuild_councilors.txt)_

> [!info]- Technical details and source
> **Game ID:** `civic_globalism_corporate`
>
> **Classification:** Mod New
>
> **Effective source:** [`common/governments/civics/EaC_civics.txt:6723-6755`](../../common/governments/civics/EaC_civics.txt)
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_globalism_corporate|Globalism]] → [[Jobs/head_trader|Trade Coordinator]] · provides jobs through a structure** (`derived`) — structure availability in `building_galactic_trade_center` (scripted triggers followed) — [`common/buildings/ethic_rebuild_buildings.txt:2112`](../../common/buildings/ethic_rebuild_buildings.txt)
> >   - Interaction: Provided through **Interstellar Trade Center** (+100 jobs)
> >   - Condition: ((not Modifier: Thrall-World **and** not Interstellar Trade Center **and** Regular Empire condition **and** ([[Civics/civic_globalism|Globalism]] **or** [[Civics/civic_globalism_corporate|Globalism]])) **and** (Has Upgraded Capital condition **and** not (Interstellar Trade Center **or** Pan-Galactic Forum **or** Temple of Galactic Unity **or** Interstellar Military Coordination Center) **and** (Regular Empire condition **and** not Policy Flag: Closed)))

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
