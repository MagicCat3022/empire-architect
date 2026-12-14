---
entity_type: "civic"
game_id: "civic_natural_capitalism"
name: "Natural Capitalism"
aliases:
  - "Natural Capitalism"
source_type: "mod-new"
job_count: 3
job_variant_count: 0
council_position_count: 1
cover: "[[Assets/Icons/Civics/civic_natural_capitalism.png]]"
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

# Natural Capitalism

![[Assets/Icons/Civics/civic_natural_capitalism.png|112]]

> [!summary] At a glance
> The ideology of Natural (or Environmental) Capitalism recognizes the critical interdependence between the production and use of people-made capital and the maintenance and supply of natural capital. It advocates for the development of environmental sustainability in the frame of a market economy, which is characterized by the preservation of the natural goods and services provided by the ecosystem itself.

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
- **Authority:** not Corporate

### Selection requirements

- not Nomadic
- **Ethics**
  - **All of the following must be true:**
    - **One of the following must be true:**
      - Competitive
      - Fanatic Competitive
    - **One of the following must be true:**
      - Ecocentrist
      - Fanatic Ecocentrist
- **Origin**
  - **None of the following may be true:**
    - Shattered Ring
    - Voidforged
    - Void Dwellers
    - Knights of the Toxic God
    - Pre-Industrial Age
    - Industrial Age
- **Civics**
  - **All of the following must be true:**
    - not [[Civics/civic_void_machines|Ancient Voidforged]]
    - not [[Civics/civic_void_dwellers|Ancient Void Dwellers]]
    - not [[Civics/civic_shattered_ring|Ancient Shattered Ring]]

## Council position

### Chief Regulator

**Eligible leaders:** Official, Commander, Scientist

**Per Councilor level**

- **Habitability Ceil:** +0.01

_Source: [`common/governments/councilors/00_ethics_rebuild_councilors.txt:339-355`](../../common/governments/councilors/00_ethics_rebuild_councilors.txt)_

> [!info]- Technical details and source
> **Game ID:** `civic_natural_capitalism`
>
> **Classification:** Mod New
>
> **Effective source:** [`common/governments/civics/EaC_civics.txt:4507-4570`](../../common/governments/civics/EaC_civics.txt)
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_natural_capitalism|Natural Capitalism]] → [[Jobs/biotechnologist|Biotechnologist]] · mentions the job** (`textual`) — localization `civic_tooltip_natural_capitalism_effects` — [`localisation/english/replace/ethic_rebuild_l_english.yml:3997`](../../localisation/english/replace/ethic_rebuild_l_english.yml)
> >   - Interaction: Mentions the job
> > - **[[Civics/civic_natural_capitalism|Natural Capitalism]] → [[Jobs/entrepreneur|Entrepreneur]] · mentions the job** (`textual`) — localization `civic_tooltip_natural_capitalism_effects` — [`localisation/english/replace/ethic_rebuild_l_english.yml:3997`](../../localisation/english/replace/ethic_rebuild_l_english.yml)
> >   - Interaction: Mentions the job
> > - **[[Civics/civic_natural_capitalism|Natural Capitalism]] → [[Jobs/trader|Trader]] · provides jobs through a structure** (`derived`) — structure availability in `building_ecotourism_center` (scripted triggers followed) — [`common/buildings/ethic_rebuild_buildings.txt:2274`](../../common/buildings/ethic_rebuild_buildings.txt)
> >   - Interaction: Provided through **Eco-Tourism Center** (+100 jobs)
> >   - Condition: ((not Modifier: Thrall-World **and** (Regular Empire condition **and** not Nomadic) **and** ([[Civics/civic_natural_capitalism|Natural Capitalism]] **or** [[Civics/civic_natural_capitalism_corporate|Eco-Conscious Market Model]])) **and** ((Has Upgraded Capital condition **or** (Regional Capitals **or** Continental Array **or** Continental Nexus)) **and** Has Eco Blocker condition))

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
