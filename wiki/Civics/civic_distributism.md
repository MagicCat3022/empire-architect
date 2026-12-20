---
entity_type: "civic"
game_id: "civic_distributism"
name: "Distributism"
aliases:
  - "Distributism"
source_type: "mod-new"
job_count: 21
job_variant_count: 0
council_position_count: 1
cover: "[[Assets/Icons/Civics/civic_distributism.png]]"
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

# Distributism

![[Assets/Icons/Civics/civic_distributism.png|112]]

> [!summary] At a glance
> An ideology that makes the case that ethics has a place in market economics. While advocating fundamental rights of private property ownership, it asserts that the means of production should be widely owned and distributed, rather than concentrated in the hands of few individuals or corporations. Thus, it generally favors small-scale entrepreneurs and family businesses, as well as serious anti-monopolist regulations.

## Civic effects

- Most Specialists Jobs additionally produce some Trade.
- Unlocks unique Specialist job: [[Jobs/wealth_preacher|Wealth Preacher]], who produce Unity and multiplies local Trade from Jobs.

### Scripted modifiers

- **Cat Specialist Happiness:** +10%
- **Cat Specialist Political Power:** +50%
- **Cat Worker Happiness:** +5%
- **Cat Ruler Political Power:** -50%

## Job interactions

### [[Jobs/artisan|Artisan]]

- Produces +1 Trade

### [[Jobs/biologist|Biologist]]

- Produces +1 Trade

### [[Jobs/biotechnologist|Biotechnologist]]

- Produces +1 Trade

### [[Jobs/chemist|Chemist]]

- Produces +1 Trade

### [[Jobs/corporate_researcher|Corporate Researcher]]

- Produces +1 Trade

### [[Jobs/deep_miner|Deep Core Engineer]]

- Produces +1 Trade

### [[Jobs/engineer|Engineer]]

- Produces +1 Trade

### [[Jobs/entertainer|Entertainer]]

- Produces +1 Trade; Produces +1.5 Unity

### [[Jobs/entrepreneur|Entrepreneur]]

- Produces +1 Trade

### [[Jobs/gas_refiner|Gas Refiner]]

- Produces +1 Trade

### [[Jobs/hedonist|Hedonist]]

- Produces +1 Trade

### [[Jobs/healthcare|Medical Worker]]

- Produces +1 Trade

### [[Jobs/physicist|Physicist]]

- Produces +1 Trade

### [[Jobs/storm_chanter|Storm Chanter]]

- Produces +1 Trade

### [[Jobs/storm_technician|Storm Technician]]

- Produces +1 Trade

### [[Jobs/machine_spirit_techno_priest|Techno Priest]]

- Produces +1 Trade

### [[Jobs/trader|Trader]]

- Produces +1 Trade

### [[Jobs/translucer|Translucer]]

- Produces +1 Trade

### [[Jobs/uav_dispatcher|UAV Dispatcher]]

- Produces +1 Trade

### [[Jobs/urban_engineer|Urban Engineer]]

- Produces +1 Trade

### [[Jobs/wealth_preacher|Wealth Preacher]]

- +1 [[Jobs/wealth_preacher|Wealth Preacher]] job per 25 Pops

## Requirements

### Empire availability

- **Ethics:** not Gestalt Consciousness
- **Authority:** not Corporate

### Selection requirements

- **Ethics**
  - **All of the following must be true:**
    - Competitive
    - **One of the following must be true:**
      - Spiritualist
      - Fanatic Spiritualist
- **Civics**
  - **None of the following may be true:**
    - [[Civics/civic_consumerism|Wasteful Consumerism]]
    - [[Civics/civic_consumerism_corporate|Dark Pattern Marketing]]
    - [[Civics/civic_merchant_guilds|Financial Elite]]

## Council position

### Televangelist Prime

**Eligible leaders:** Official, Commander, Scientist

**Per Councilor level**

- **Capitalism Ethic Attraction:** +10%
- **Spiritualist Ethic Attraction:** +10%

_Source: `Ethics and Civics Classic:common/governments/councilors/00_ethics_rebuild_councilors.txt:606-623`_

> [!info]- Technical details and source
> **Game ID:** `civic_distributism`
>
> **Classification:** Mod New
>
> **Effective source:** `Ethics and Civics Classic:common/governments/civics/EaC_civics.txt:5145-5176`
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_distributism|Distributism]] → [[Jobs/artisan|Artisan]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` — `Ethics and Civics Classic:common/pop_jobs/02_specialist_jobs_EaC.txt:2600-2605`
> >   - Interaction: Produces +1 Trade
> >   - Condition: [[Civics/civic_distributism|Distributism]]
> > - **[[Civics/civic_distributism|Distributism]] → [[Jobs/biologist|Biologist]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` — `Ethics and Civics Classic:common/pop_jobs/02_specialist_jobs_EaC.txt:458-463`
> >   - Interaction: Produces +1 Trade
> >   - Condition: [[Civics/civic_distributism|Distributism]]
> > - **[[Civics/civic_distributism|Distributism]] → [[Jobs/biotechnologist|Biotechnologist]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` — `Ethics and Civics Classic:common/pop_jobs/ethic_rebuild_jobs.txt:3409-3414`
> >   - Interaction: Produces +1 Trade
> >   - Condition: [[Civics/civic_distributism|Distributism]]
> > - **[[Civics/civic_distributism|Distributism]] → [[Jobs/chemist|Chemist]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` — `Ethics and Civics Classic:common/pop_jobs/02_specialist_jobs_EaC.txt:1908-1913`
> >   - Interaction: Produces +1 Trade
> >   - Condition: [[Civics/civic_distributism|Distributism]]
> > - **[[Civics/civic_distributism|Distributism]] → [[Jobs/corporate_researcher|Corporate Researcher]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` — `Ethics and Civics Classic:common/pop_jobs/ethic_rebuild_jobs.txt:2921-2926`
> >   - Interaction: Produces +1 Trade
> >   - Condition: [[Civics/civic_distributism|Distributism]]
> > - **[[Civics/civic_distributism|Distributism]] → [[Jobs/deep_miner|Deep Core Engineer]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` — `Ethics and Civics Classic:common/pop_jobs/ethic_rebuild_jobs.txt:3540-3545`
> >   - Interaction: Produces +1 Trade
> >   - Condition: [[Civics/civic_distributism|Distributism]]
> > - **[[Civics/civic_distributism|Distributism]] → [[Jobs/engineer|Engineer]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` — `Ethics and Civics Classic:common/pop_jobs/02_specialist_jobs_EaC.txt:701-706`
> >   - Interaction: Produces +1 Trade
> >   - Condition: [[Civics/civic_distributism|Distributism]]
> > - **[[Civics/civic_distributism|Distributism]] → [[Jobs/entertainer|Entertainer]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` — `Ethics and Civics Classic:common/pop_jobs/02_specialist_jobs_EaC.txt:1256-1262`
> >   - Interaction: Produces +1 Trade; Produces +1.5 Unity
> >   - Condition: [[Civics/civic_distributism|Distributism]]
> > - **[[Civics/civic_distributism|Distributism]] → [[Jobs/entrepreneur|Entrepreneur]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` — `Ethics and Civics Classic:common/pop_jobs/ethic_rebuild_jobs.txt:3103-3108`
> >   - Interaction: Produces +1 Trade
> >   - Condition: [[Civics/civic_distributism|Distributism]]
> > - **[[Civics/civic_distributism|Distributism]] → [[Jobs/gas_refiner|Gas Refiner]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` — `Ethics and Civics Classic:common/pop_jobs/02_specialist_jobs_EaC.txt:2098-2103`
> >   - Interaction: Produces +1 Trade
> >   - Condition: [[Civics/civic_distributism|Distributism]]
> > - **[[Civics/civic_distributism|Distributism]] → [[Jobs/healthcare|Medical Worker]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` — `Ethics and Civics Classic:common/pop_jobs/02_specialist_jobs_EaC.txt:2233-2238`
> >   - Interaction: Produces +1 Trade
> >   - Condition: [[Civics/civic_distributism|Distributism]]
> > - **[[Civics/civic_distributism|Distributism]] → [[Jobs/hedonist|Hedonist]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` — `Ethics and Civics Classic:common/pop_jobs/ethic_rebuild_jobs.txt:3267-3272`
> >   - Interaction: Produces +1 Trade
> >   - Condition: [[Civics/civic_distributism|Distributism]]
> > - **[[Civics/civic_distributism|Distributism]] → [[Jobs/machine_spirit_techno_priest|Techno Priest]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` — `Ethics and Civics Classic:common/pop_jobs/ethic_rebuild_jobs.txt:4053-4058`
> >   - Interaction: Produces +1 Trade
> >   - Condition: [[Civics/civic_distributism|Distributism]]
> > - **[[Civics/civic_distributism|Distributism]] → [[Jobs/physicist|Physicist]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` — `Ethics and Civics Classic:common/pop_jobs/02_specialist_jobs_EaC.txt:118-123`
> >   - Interaction: Produces +1 Trade
> >   - Condition: [[Civics/civic_distributism|Distributism]]
> > - **[[Civics/civic_distributism|Distributism]] → [[Jobs/storm_chanter|Storm Chanter]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` — `Ethics and Civics Classic:common/pop_jobs/12_cosmic_storm_jobs_EaC.txt:228-233`
> >   - Interaction: Produces +1 Trade
> >   - Condition: [[Civics/civic_distributism|Distributism]]
> > - **[[Civics/civic_distributism|Distributism]] → [[Jobs/storm_technician|Storm Technician]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` — `Ethics and Civics Classic:common/pop_jobs/12_cosmic_storm_jobs_EaC.txt:134-139`
> >   - Interaction: Produces +1 Trade
> >   - Condition: [[Civics/civic_distributism|Distributism]]
> > - **[[Civics/civic_distributism|Distributism]] → [[Jobs/trader|Trader]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` — `Ethics and Civics Classic:common/pop_jobs/02_specialist_jobs_EaC.txt:2833-2838`
> >   - Interaction: Produces +1 Trade
> >   - Condition: [[Civics/civic_distributism|Distributism]]
> > - **[[Civics/civic_distributism|Distributism]] → [[Jobs/translucer|Translucer]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` — `Ethics and Civics Classic:common/pop_jobs/02_specialist_jobs_EaC.txt:2000-2005`
> >   - Interaction: Produces +1 Trade
> >   - Condition: [[Civics/civic_distributism|Distributism]]
> > - **[[Civics/civic_distributism|Distributism]] → [[Jobs/uav_dispatcher|UAV Dispatcher]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` — `Ethics and Civics Classic:common/pop_jobs/ethic_rebuild_jobs.txt:665-670`
> >   - Interaction: Produces +1 Trade
> >   - Condition: [[Civics/civic_distributism|Distributism]]
> > - **[[Civics/civic_distributism|Distributism]] → [[Jobs/urban_engineer|Urban Engineer]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` — `Ethics and Civics Classic:common/pop_jobs/ethic_rebuild_jobs.txt:2626-2631`
> >   - Interaction: Produces +1 Trade
> >   - Condition: [[Civics/civic_distributism|Distributism]]
> > - **[[Civics/civic_distributism|Distributism]] → [[Jobs/wealth_preacher|Wealth Preacher]] · grants jobs** (`exact`) — modifier `job_wealth_preacher_per_pop` — `Ethics and Civics Classic:common/governments/civics/EaC_civics.txt:5170`
> >   - Interaction: +1 [[Jobs/wealth_preacher|Wealth Preacher]] job per 25 Pops

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
