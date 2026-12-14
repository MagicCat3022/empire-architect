---
entity_type: "civic"
game_id: "civic_natural_capitalism_corporate"
name: "Eco-Conscious Market Model"
aliases:
  - "Eco-Conscious Market Model"
  - "Natural Capitalism Corporate"
source_type: "mod-new"
job_count: 3
job_variant_count: 0
council_position_count: 1
cover: "[[Assets/Icons/Civics/civic_natural_capitalism_corporate.png]]"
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

# Eco-Conscious Market Model

![[Assets/Icons/Civics/civic_natural_capitalism_corporate.png|112]]

> [!summary] At a glance
> Our consumer base deems ecological impact a primary concern in how they spend their money. As such, we are committed to reducing our footprint galactically and producing goods and services in a sustainable manner. Our company has chosen an integrative approach rather than an antagonistic one in regards to environmental protection and bringing our goods to market.
>
> - Commercialized Ecosystem: Natural planetary blockers provide Trader Jobs with an appropriate level of Housing, and a minor resource bonus (, or ). Heavy environmental Blockers (such as Active Volcano, Impassable Mountains or Dangerous Wildlife) also provide Entrepreneur Jobs. Rare natural blockers (such as Titanic Life or Wandering Forests) provide appropriate bonuses as well.
>
> - Commercial Biotechnology: [[Jobs/biotechnologist|Biotechnologists]] also produce Trade
>
> - Developed Eco-Tourism: Allows construction of planetary unique Eco-Tourism Center, which provide Entrepreneur Jobs, and increased local Trade and Amenities per each unique natural blocker.

## Civic effects

Commercialized Ecosystem:
- Natural Planetary Blockers provide Trader Jobs with an appropriate level of Housing, and a minor resource bonus (Food, Minerals, or Energy Credits).
- Heavy Planetary Blockers also provide Entrepreneur Jobs.
- Rare planetary Blockers and Features (such as Wandering Forest or Titanic Life) provide appropriate bonuses as well.

Commercial Biotechnology:
- [[Jobs/biotechnologist|Biotechnologists]] also produce Trade.

Developed Eco-Tourism:
- Allows construction of planetary unique Eco-Tourism Center, which provide Entrepreneur jobs, and increased local Trade and Amenities per each unique Natural Planetary Blockers.

## Job interactions

### [[Jobs/trader|Trader]]

- Provided through **Eco-Tourism Center** (+100 jobs)

> [!info]- Description-only job references (2)
> - [[Jobs/biotechnologist|Biotechnologist]]
> - [[Jobs/entrepreneur|Entrepreneur]]

## Requirements

### Empire availability

- **Ethics:** not Gestalt Consciousness
- **Authority:** Corporate

### Selection requirements

- **Authority:** Corporate
- not Nomadic
- **Ethics**
  - **One of the following must be true:**
    - Ecocentrist
    - Fanatic Ecocentrist
- **Origin**
  - **All of the following must be true:**
    - not Knights of the Toxic God
    - **None of the following may be true:**
      - [[Civics/civic_life_seeded|Life-Seeded]]
      - Shattered Ring
      - Voidforged
      - Void Dwellers
    - not Pre-Industrial Age
- **Civics**
  - **All of the following must be true:**
    - not [[Civics/civic_life_seeded|Life-Seeded]]
    - not [[Civics/civic_void_machines|Ancient Voidforged]]
    - not [[Civics/civic_void_dwellers|Ancient Void Dwellers]]
    - not [[Civics/civic_shattered_ring|Ancient Shattered Ring]]

## Council position

### Chief Regulator

**Eligible leaders:** Official, Commander, Scientist

**Per Councilor level**

- **Habitability Ceil:** +0.01

_Source: [`common/governments/councilors/00_ethics_rebuild_councilors.txt:357-373`](../../common/governments/councilors/00_ethics_rebuild_councilors.txt)_

> [!info]- Technical details and source
> **Game ID:** `civic_natural_capitalism_corporate`
>
> **Classification:** Mod New
>
> **Effective source:** [`common/governments/civics/EaC_civics.txt:4573-4638`](../../common/governments/civics/EaC_civics.txt)
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_natural_capitalism_corporate|Eco-Conscious Market Model]] → [[Jobs/biotechnologist|Biotechnologist]] · mentions the job** (`textual`) — localization `civic_natural_capitalism_corporate_desc` — [`localisation/english/replace/ethic_rebuild_l_english.yml:4000`](../../localisation/english/replace/ethic_rebuild_l_english.yml); localization `civic_tooltip_natural_capitalism_effects` — [`localisation/english/replace/ethic_rebuild_l_english.yml:3997`](../../localisation/english/replace/ethic_rebuild_l_english.yml)
> >   - Interaction: Mentions the job
> > - **[[Civics/civic_natural_capitalism_corporate|Eco-Conscious Market Model]] → [[Jobs/entrepreneur|Entrepreneur]] · mentions the job** (`textual`) — localization `civic_natural_capitalism_corporate_desc` — [`localisation/english/replace/ethic_rebuild_l_english.yml:4000`](../../localisation/english/replace/ethic_rebuild_l_english.yml); localization `civic_tooltip_natural_capitalism_effects` — [`localisation/english/replace/ethic_rebuild_l_english.yml:3997`](../../localisation/english/replace/ethic_rebuild_l_english.yml)
> >   - Interaction: Mentions the job
> > - **[[Civics/civic_natural_capitalism_corporate|Eco-Conscious Market Model]] → [[Jobs/trader|Trader]] · provides jobs through a structure** (`derived`) — structure availability in `building_ecotourism_center` (scripted triggers followed) — [`common/buildings/ethic_rebuild_buildings.txt:2274`](../../common/buildings/ethic_rebuild_buildings.txt)
> >   - Interaction: Provided through **Eco-Tourism Center** (+100 jobs)
> >   - Condition: ((not Modifier: Thrall-World **and** (Regular Empire condition **and** not Nomadic) **and** ([[Civics/civic_natural_capitalism|Natural Capitalism]] **or** [[Civics/civic_natural_capitalism_corporate|Eco-Conscious Market Model]])) **and** ((Has Upgraded Capital condition **or** (Regional Capitals **or** Continental Array **or** Continental Nexus)) **and** Has Eco Blocker condition))

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
