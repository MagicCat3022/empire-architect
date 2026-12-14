---
entity_type: "civic"
game_id: "civic_research_cooperatives"
name: "Research Cooperatives"
aliases:
  - "Research Cooperatives"
source_type: "mod-new"
job_count: 3
job_variant_count: 0
council_position_count: 1
cover: "[[Assets/Icons/Civics/civic_research_cooperatives.png]]"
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

# Research Cooperatives

![[Assets/Icons/Civics/civic_research_cooperatives.png|112]]

> [!summary] At a glance
> The cooperative basis of this society generally encourages the same collective approach to scientific progress. Being traditionally organized into government funded cooperatives helps the empire's scientists with sharing their findings and realizing their full potential.

## Civic effects

- The Research Institute building increases local Unity output and provides +300 Housing.
- The Private Research Enterprises Corporate Building generates additional Trade and adds +200 Trader jobs to our Capital.

### Scripted modifiers

- **Number of Alternatives:** +1
- **Researchers Production:** +5%
- **Researchers Upkeep:** +10%
- **Unity Production:** -10%

## Job interactions

### [[Jobs/biologist|Biologist]]

- +1 [[Jobs/biologist|Biologist]] job per 20 Pops

### [[Jobs/engineer|Engineer]]

- +1 [[Jobs/engineer|Engineer]] job per 20 Pops

### [[Jobs/physicist|Physicist]]

- +1 [[Jobs/physicist|Physicist]] job per 20 Pops

## Requirements

### Empire availability

- **Ethics:** not Gestalt Consciousness

### Selection requirements

- **Ethics**
  - **All of the following must be true:**
    - **One of the following must be true:**
      - Materialist
      - Fanatic Materialist
    - **One of the following must be true:**
      - Cooperative
      - Fanatic Cooperative

## Council position

### Cooperative Representative

**Eligible leaders:** Scientist

**Per Councilor level**

- **All Technology Research Speed:** +0.01
- **Researchers Upkeep:** +1%

_Source: [`common/governments/councilors/00_ethics_rebuild_councilors.txt:1341-1356`](../../common/governments/councilors/00_ethics_rebuild_councilors.txt)_

> [!info]- Technical details and source
> **Game ID:** `civic_research_cooperatives`
>
> **Classification:** Mod New
>
> **Effective source:** [`common/governments/civics/EaC_civics.txt:6572-6602`](../../common/governments/civics/EaC_civics.txt)
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_research_cooperatives|Research Cooperatives]] → [[Jobs/biologist|Biologist]] · grants jobs** (`exact`) — modifier `job_biologist_per_pop` — [`common/governments/civics/EaC_civics.txt:6596`](../../common/governments/civics/EaC_civics.txt)
> >   - Interaction: +1 [[Jobs/biologist|Biologist]] job per 20 Pops
> > - **[[Civics/civic_research_cooperatives|Research Cooperatives]] → [[Jobs/engineer|Engineer]] · grants jobs** (`exact`) — modifier `job_engineer_per_pop` — [`common/governments/civics/EaC_civics.txt:6597`](../../common/governments/civics/EaC_civics.txt)
> >   - Interaction: +1 [[Jobs/engineer|Engineer]] job per 20 Pops
> > - **[[Civics/civic_research_cooperatives|Research Cooperatives]] → [[Jobs/physicist|Physicist]] · grants jobs** (`exact`) — modifier `job_physicist_per_pop` — [`common/governments/civics/EaC_civics.txt:6595`](../../common/governments/civics/EaC_civics.txt)
> >   - Interaction: +1 [[Jobs/physicist|Physicist]] job per 20 Pops

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
