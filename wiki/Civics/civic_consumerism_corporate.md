---
entity_type: "civic"
game_id: "civic_consumerism_corporate"
name: "Dark Pattern Marketing"
aliases:
  - "Consumerism Corporate"
  - "Dark Pattern Marketing"
source_type: "mod-new"
job_count: 5
job_variant_count: 0
council_position_count: 1
cover: "[[Assets/Icons/Civics/civic_consumerism_corporate.png]]"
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

# Dark Pattern Marketing

![[Assets/Icons/Civics/civic_consumerism_corporate.png|112]]

> [!summary] At a glance
> This megacorporation has all but perfected the art of targeted advertising. They flawlessly deliver irresistable, addictive calls-to-action to a captive market. Buy, buy, buy!

## Civic effects

- Trade per 100 Traders +1.
- Amenities per 100 Traders +100.
- Consumer Goods per 100 Artisans +1.
- Amenities per 100 Entertainers +200.
- Commercial Zones, Commercial Megaplexes, City Districts and Ringworld Commercial Districts provide additional Trader and Entrepreneur Jobs.
- Commercial Megaplexes produce Unity.
- Entrepreneur Jobs improve local Amenities and Consumer Goods production.
- The Entrepreneurs faction will provide additional approval for the Consumer Benefits trade policy.
- The Virtual Entertainment Studios Corporate Building generates additional Trade and adds +200 Trader jobs to our Capital.
- The Amusement Megaplex Corporate Building generates additional Trade and adds +200 Trader jobs to our Capital.

### Scripted modifiers

- **Consumer Goods Upkeep:** +10%
- **Amenities Usage:** +10%
- **Organics Food Upkeep:** +10%
- **Minerals Upkeep:** +10%

## Job interactions

### [[Jobs/artisan|Artisan]]

- +1 [[Jobs/artisan|Artisan]] job per 33.333 Pops
- Produces +1 Consumer Goods — when [[Civics/civic_consumerism|Wasteful Consumerism]] **or** [[Civics/civic_consumerism_corporate|Dark Pattern Marketing]]

### [[Jobs/entertainer|Entertainer]]

- +1 [[Jobs/entertainer|Entertainer]] job per 33.333 Pops
- Planet effects — Amenities: +200 (scales with Job Amenities modifiers) — when [[Civics/civic_consumerism|Wasteful Consumerism]] **or** [[Civics/civic_consumerism_corporate|Dark Pattern Marketing]]

### [[Jobs/entrepreneur|Entrepreneur]]

- Pop priority scales with Job Amenities modifiers — when [[Civics/civic_consumerism|Wasteful Consumerism]] **or** [[Civics/civic_consumerism_corporate|Dark Pattern Marketing]]
- Planet effects — Amenities: +2%; Consumer Goods Production: +2% — when [[Civics/civic_consumerism|Wasteful Consumerism]] **or** [[Civics/civic_consumerism_corporate|Dark Pattern Marketing]]

### [[Jobs/hedonist|Hedonist]]

- +1 [[Jobs/hedonist|Hedonist]] job per 33.333 Pops

### [[Jobs/trader|Trader]]

- Planet effects — Amenities: +100 (scales with Job Amenities modifiers)
- Produces +1 Trade — when [[Civics/civic_consumerism|Wasteful Consumerism]] **or** [[Civics/civic_consumerism_corporate|Dark Pattern Marketing]]

## Requirements

### Empire availability

- **Ethics:** not Gestalt Consciousness
- **Authority:** Corporate

### Selection requirements

- **Authority:** Corporate
- **Ethics**
  - **One of the following must be true:**
    - Industrialist
    - Fanatic Industrialist
- **Origin:** not Pre-Industrial Age

## Council position

### C.M.O.

**Eligible leaders:** Scientist, Official

**Per Councilor level**

- **Consumer Goods Upkeep:** +2%
- **Unity Production:** +1%
- **Capitalism Ethic Attraction:** +5%
- **Industrial Ethic Attraction:** +5%

_Source: `Ethics and Civics Classic:common/governments/councilors/00_ethics_rebuild_councilors.txt:395-413`_

> [!info]- Technical details and source
> **Game ID:** `civic_consumerism_corporate`
>
> **Classification:** Mod New
>
> **Effective source:** `Ethics and Civics Classic:common/governments/civics/EaC_civics.txt:4694-4744`
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_consumerism_corporate|Dark Pattern Marketing]] → [[Jobs/artisan|Artisan]] · grants jobs** (`exact`) — modifier `job_artisan_per_pop` — `Ethics and Civics Classic:common/governments/civics/EaC_civics.txt:4722`
> >   - Interaction: +1 [[Jobs/artisan|Artisan]] job per 33.333 Pops
> > - **[[Civics/civic_consumerism_corporate|Dark Pattern Marketing]] → [[Jobs/artisan|Artisan]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` — `Ethics and Civics Classic:common/pop_jobs/02_specialist_jobs_EaC.txt:2690-2701`
> >   - Interaction: Produces +1 Consumer Goods — when [[Civics/civic_consumerism|Wasteful Consumerism]] **or** [[Civics/civic_consumerism_corporate|Dark Pattern Marketing]]
> >   - Condition: ([[Civics/civic_consumerism|Wasteful Consumerism]] **or** [[Civics/civic_consumerism_corporate|Dark Pattern Marketing]])
> > - **[[Civics/civic_consumerism_corporate|Dark Pattern Marketing]] → [[Jobs/entertainer|Entertainer]] · grants jobs** (`exact`) — modifier `job_entertainer_per_pop` — `Ethics and Civics Classic:common/governments/civics/EaC_civics.txt:4723`
> >   - Interaction: +1 [[Jobs/entertainer|Entertainer]] job per 33.333 Pops
> > - **[[Civics/civic_consumerism_corporate|Dark Pattern Marketing]] → [[Jobs/entertainer|Entertainer]] · changes output or upkeep** (`exact`) — conditional job block `triggered_planet_modifier` — `Ethics and Civics Classic:common/pop_jobs/02_specialist_jobs_EaC.txt:1355-1366`
> >   - Interaction: Planet effects — Amenities: +200 (scales with Job Amenities modifiers) — when [[Civics/civic_consumerism|Wasteful Consumerism]] **or** [[Civics/civic_consumerism_corporate|Dark Pattern Marketing]]
> >   - Condition: ([[Civics/civic_consumerism|Wasteful Consumerism]] **or** [[Civics/civic_consumerism_corporate|Dark Pattern Marketing]])
> > - **[[Civics/civic_consumerism_corporate|Dark Pattern Marketing]] → [[Jobs/entrepreneur|Entrepreneur]] · changes Pop priority** (`exact`) — conditional job block `weight.modifier` — `Ethics and Civics Classic:common/pop_jobs/ethic_rebuild_jobs.txt:3166-3174`
> >   - Interaction: Pop priority scales with Job Amenities modifiers — when [[Civics/civic_consumerism|Wasteful Consumerism]] **or** [[Civics/civic_consumerism_corporate|Dark Pattern Marketing]]
> >   - Condition: ([[Civics/civic_consumerism|Wasteful Consumerism]] **or** [[Civics/civic_consumerism_corporate|Dark Pattern Marketing]])
> > - **[[Civics/civic_consumerism_corporate|Dark Pattern Marketing]] → [[Jobs/entrepreneur|Entrepreneur]] · changes output or upkeep** (`exact`) — conditional job block `triggered_planet_modifier` — `Ethics and Civics Classic:common/pop_jobs/ethic_rebuild_jobs.txt:3111-3125`
> >   - Interaction: Planet effects — Amenities: +2%; Consumer Goods Production: +2% — when [[Civics/civic_consumerism|Wasteful Consumerism]] **or** [[Civics/civic_consumerism_corporate|Dark Pattern Marketing]]
> >   - Condition: ([[Civics/civic_consumerism|Wasteful Consumerism]] **or** [[Civics/civic_consumerism_corporate|Dark Pattern Marketing]])
> > - **[[Civics/civic_consumerism_corporate|Dark Pattern Marketing]] → [[Jobs/hedonist|Hedonist]] · grants jobs** (`exact`) — modifier `job_hedonist_per_pop` — `Ethics and Civics Classic:common/governments/civics/EaC_civics.txt:4721`
> >   - Interaction: +1 [[Jobs/hedonist|Hedonist]] job per 33.333 Pops
> > - **[[Civics/civic_consumerism_corporate|Dark Pattern Marketing]] → [[Jobs/trader|Trader]] · changes output or upkeep** (`exact`) — conditional job block `triggered_planet_modifier` — `Ethics and Civics Classic:common/pop_jobs/02_specialist_jobs_EaC.txt:2922-2934`
> >   - Interaction: Planet effects — Amenities: +100 (scales with Job Amenities modifiers)
> >   - Condition: (([[Civics/civic_consumerism|Wasteful Consumerism]] **or** [[Civics/civic_consumerism_corporate|Dark Pattern Marketing]]) **and** not [[Civics/civic_dystopian_society|Oppressive Autocracy]])
> > - **[[Civics/civic_consumerism_corporate|Dark Pattern Marketing]] → [[Jobs/trader|Trader]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` — `Ethics and Civics Classic:common/pop_jobs/02_specialist_jobs_EaC.txt:2840-2850`
> >   - Interaction: Produces +1 Trade — when [[Civics/civic_consumerism|Wasteful Consumerism]] **or** [[Civics/civic_consumerism_corporate|Dark Pattern Marketing]]
> >   - Condition: ([[Civics/civic_consumerism|Wasteful Consumerism]] **or** [[Civics/civic_consumerism_corporate|Dark Pattern Marketing]])

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
