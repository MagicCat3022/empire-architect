---
entity_type: "job"
game_id: "artisan"
name: "Artisan"
aliases:
  - "Artisan"
source_type: "vanilla-override"
category: "specialist"
related_civic_count: 17
variant_count: 3
cover: "[[Assets/Icons/Jobs/artisan.png]]"
cssclasses:
  - "eac-entry"
  - "eac-job"
tags:
  - "stellaris"
  - "eac-wiki"
  - "job"
---

<!-- BEGIN GENERATED: eac-wiki -->

[[Home|Home]] › [[Jobs/Index|Jobs]]

# Artisan

![[Assets/Icons/Jobs/artisan.png|112]]

> [!summary] Specialist job
> Skilled craft workers that manufacture domestic and luxury goods of various types.

## Job effects

Artisans turn Minerals into Consumer Goods

### Resources

| | Resource | Amount |
|---|---|---:|
| Produces | Consumer Goods | +6 |

> [!example]- Conditional production and upkeep (21)
> - **Produces +1 Trade** — when [[Civics/civic_distributism|Distributism]]
> - **Produces +2 Consumer Goods** — when Artisan Is Artificer
> - **Produces +2 Trade** — when Artisan Is Artificer
> - **Produces +2 Trade** — when Artisan Is Pearl Diver
> - **Produces +1.5 Consumer Goods** — when Industrial Jobs Are Catalytic
> - **Costs 6 Minerals** — when not Industrial Jobs Are Catalytic
> - **Costs -2 Minerals** — when (not Industrial Jobs Are Catalytic **and** Artisan Is Pearl Diver)
> - **Costs 3 Food** — when (not Industrial Jobs Are Catalytic **and** Artisan Is Pearl Diver)
> - **Costs 9 Food** — when Industrial Jobs Are Catalytic
> - **Costs -3 Minerals** — when (Industrial Jobs Are Catalytic **and** Artisan Is Pearl Diver)
> - **Costs 4 Food** — when (Industrial Jobs Are Catalytic **and** Artisan Is Pearl Diver)
> - **Produces @requisitorium_consumer_goods_reduction Consumer Goods** — when (Carrier Flag: Has Produce Requisitorium **and** Uses Consumer Goods)
> - **Costs 1 Minerals** — when (Carrier Flag: Has Produce Requisitorium **and** Uses Consumer Goods)
> - **Costs 1.5 Food** — when (Industrial Jobs Are Catalytic **and** Carrier Flag: Has Produce Requisitorium **and** Uses Consumer Goods)
> - **Produces +1 Consumer Goods** — when ([[Civics/civic_consumerism|Wasteful Consumerism]] **or** [[Civics/civic_consumerism_corporate|Dark Pattern Marketing]])
> - **Costs 1 Energy** — when Edict: Industrial Subsidies
> - **Costs -1 Minerals** — when Green
> - **Costs -1 Minerals** — when [[Civics/civic_naturalism|Ecotopia]]
> - **Costs 1 Food** — when [[Civics/civic_naturalism|Ecotopia]]
> - **Costs -1 Minerals** — when (not Lithoid Empire **and** Technology: Industrial Biotechnology)
> - **Costs 1 Food** — when (not Lithoid Empire **and** Technology: Industrial Biotechnology)

### Planet and empire effects

- **Planet** — when (Artisan Is Pearl Diver **and** ([[Civics/civic_agrarian_idyll|Agrarian Idyll]] **and** not [[Civics/civic_dystopian_society|Oppressive Autocracy]]))
  - **Amenities:** +200 _(scales with Job Amenities modifiers)_

## Related civics

### Civics that grant or remove this job

- [[Civics/civic_consumerism|Wasteful Consumerism]] — +1 Artisan job per 33.333 Pops
- [[Civics/civic_consumerism_corporate|Dark Pattern Marketing]] — +1 Artisan job per 33.333 Pops
- [[Civics/civic_enlightment|Peaceful Commonwealth]] — +1 Artisan job per 16.667 Pops

> [!info]- Conditional civic interactions (16)
> - [[Civics/civic_agrarian_idyll|Agrarian Idyll]] — Planet effects — Amenities: +200 (scales with Job Amenities modifiers)
> - [[Civics/civic_anglers|Anglers]]
>   - Costs -2 Minerals; Costs 3 Food — when not Industrial Jobs Are Catalytic **and** Pearl Diver condition
>   - Planet effects — Amenities: +200 (scales with Job Amenities modifiers)
>   - Costs -3 Minerals; Costs 4 Food — when Industrial Jobs Are Catalytic condition **and** Pearl Diver condition
>   - Produces +2 Trade — when Pearl Diver condition
> - [[Civics/civic_catalytic_processing|Catalytic Processing]]
>   - Costs 1.5 Food — when Industrial Jobs Are Catalytic condition **and** Carrier Flag: Has Produce Requisitorium **and** Country Uses Consumer Goods condition
>   - Costs -3 Minerals; Costs 4 Food — when Industrial Jobs Are Catalytic condition **and** Pearl Diver condition
>   - Produces +1.5 Consumer Goods; Costs 9 Food — when Industrial Jobs Are Catalytic condition
> - [[Civics/civic_corporate_catalytic_processing|Catalytic Recyclers]]
>   - Costs 1.5 Food — when Industrial Jobs Are Catalytic condition **and** Carrier Flag: Has Produce Requisitorium **and** Country Uses Consumer Goods condition
>   - Costs -3 Minerals; Costs 4 Food — when Industrial Jobs Are Catalytic condition **and** Pearl Diver condition
>   - Produces +1.5 Consumer Goods; Costs 9 Food — when Industrial Jobs Are Catalytic condition
> - [[Civics/civic_consumerism_corporate|Dark Pattern Marketing]] — Produces +1 Consumer Goods — when [[Civics/civic_consumerism|Wasteful Consumerism]] **or** [[Civics/civic_consumerism_corporate|Dark Pattern Marketing]]
> - [[Civics/civic_distributism|Distributism]] — Produces +1 Trade
> - [[Civics/civic_naturalism|Ecotopia]] — Costs -1 Minerals; Costs 1 Food
> - [[Civics/civic_machine_anglers|Marine Machines]]
>   - Costs -2 Minerals; Costs 3 Food — when not Industrial Jobs Are Catalytic **and** Pearl Diver condition
>   - Planet effects — Amenities: +200 (scales with Job Amenities modifiers)
>   - Costs -3 Minerals; Costs 4 Food — when Industrial Jobs Are Catalytic condition **and** Pearl Diver condition
>   - Produces +2 Trade — when Pearl Diver condition
> - [[Civics/civic_corporate_machine_anglers|Maritime Robotics]]
>   - Costs -2 Minerals; Costs 3 Food — when not Industrial Jobs Are Catalytic **and** Pearl Diver condition
>   - Planet effects — Amenities: +200 (scales with Job Amenities modifiers)
>   - Costs -3 Minerals; Costs 4 Food — when Industrial Jobs Are Catalytic condition **and** Pearl Diver condition
>   - Produces +2 Trade — when Pearl Diver condition
> - [[Civics/civic_corporate_crafters|Mastercraft Inc.]] — Produces +2 Consumer Goods; Produces +2 Trade — when Artificer condition
> - [[Civics/civic_crafters|Masterful Crafters]] — Produces +2 Consumer Goods; Produces +2 Trade — when Artificer condition
> - [[Civics/civic_machine_obsessional_directive|Obsessional Directive]]
>   - Produces `@requisitorium_consumer_goods_reduction` Consumer Goods; Costs 1 Minerals; Produces `@requisitorium_consumer_goods_overlord` Consumer Goods — when Carrier Flag: Has Produce Requisitorium **and** Country Uses Consumer Goods condition
>   - Costs 1.5 Food — when Industrial Jobs Are Catalytic condition **and** Carrier Flag: Has Produce Requisitorium **and** Country Uses Consumer Goods condition
> - [[Civics/civic_hive_catalytic_processing|Organic Reprocessing]]
>   - Costs 1.5 Food — when Industrial Jobs Are Catalytic condition **and** Carrier Flag: Has Produce Requisitorium **and** Country Uses Consumer Goods condition
>   - Costs -3 Minerals; Costs 4 Food — when Industrial Jobs Are Catalytic condition **and** Pearl Diver condition
>   - Produces +1.5 Consumer Goods; Costs 9 Food — when Industrial Jobs Are Catalytic condition
> - [[Civics/civic_machine_catalytic_processing|Organic Retrofitting]]
>   - Costs 1.5 Food — when Industrial Jobs Are Catalytic condition **and** Carrier Flag: Has Produce Requisitorium **and** Country Uses Consumer Goods condition
>   - Costs -3 Minerals; Costs 4 Food — when Industrial Jobs Are Catalytic condition **and** Pearl Diver condition
>   - Produces +1.5 Consumer Goods; Costs 9 Food — when Industrial Jobs Are Catalytic condition
> - [[Civics/civic_corporate_anglers|Trawling Operations]]
>   - Costs -2 Minerals; Costs 3 Food — when not Industrial Jobs Are Catalytic **and** Pearl Diver condition
>   - Planet effects — Amenities: +200 (scales with Job Amenities modifiers)
>   - Costs -3 Minerals; Costs 4 Food — when Industrial Jobs Are Catalytic condition **and** Pearl Diver condition
>   - Produces +2 Trade — when Pearl Diver condition
> - [[Civics/civic_consumerism|Wasteful Consumerism]] — Produces +1 Consumer Goods — when [[Civics/civic_consumerism|Wasteful Consumerism]] **or** [[Civics/civic_consumerism_corporate|Dark Pattern Marketing]]

## Job variants

- [[Jobs/Variants/artisan--artificer|Artificer]] — replaces Artisan when Crafter Empire condition
- [[Jobs/Variants/artisan--pearl_crafter|Pearl Crafter]] — replaces Artisan when (Artificer condition **and** Pearl Diver condition)
- [[Jobs/Variants/artisan--pearl_diver|Pearl Diver]] — replaces Artisan when ((Anglers Empire condition **and** Wet condition) **or** Giga Angler Jobs condition)

## Eligibility

- **Owner:** not Gestalt

> [!info]- Technical details and source
> **Game ID:** `artisan`
>
> **Classification:** Vanilla Override
>
> **Effective source:** `Ethics and Civics Classic:common/pop_jobs/02_specialist_jobs_EaC.txt:2536-2777`
>
> **Definitions in the playset:** 2 (the file that loads last wins)
>
> > [!info]- Relationship evidence
> > - **5 civics → [[Jobs/artisan|Artisan]] · changes output or upkeep** (`exact`) — conditional job block `triggered_planet_modifier` via `artisan_is_pearl_diver_trigger`, `giga_angler_jobs_trigger`, `is_anglers_empire`, `is_wet` — `Ethics and Civics Classic:common/pop_jobs/02_specialist_jobs_EaC.txt:2750-2762`
> >   - Civics: [[Civics/civic_agrarian_idyll|Agrarian Idyll]], [[Civics/civic_anglers|Anglers]], [[Civics/civic_machine_anglers|Marine Machines]], [[Civics/civic_corporate_machine_anglers|Maritime Robotics]], [[Civics/civic_corporate_anglers|Trawling Operations]]
> >   - Interaction: Planet effects — Amenities: +200 (scales with Job Amenities modifiers)
> >   - Condition: (Pearl Diver condition **and** ([[Civics/civic_agrarian_idyll|Agrarian Idyll]] **and** not [[Civics/civic_dystopian_society|Oppressive Autocracy]]))
> > - **4 civics → [[Jobs/artisan|Artisan]] · changes output or upkeep** (`exact`) — conditional job block `resources.upkeep` via `artisan_is_pearl_diver_trigger`, `giga_angler_jobs_trigger`, `is_anglers_empire`, `is_wet` — `Ethics and Civics Classic:common/pop_jobs/02_specialist_jobs_EaC.txt:2638-2647`
> >   - Civics: [[Civics/civic_anglers|Anglers]], [[Civics/civic_machine_anglers|Marine Machines]], [[Civics/civic_corporate_machine_anglers|Maritime Robotics]], [[Civics/civic_corporate_anglers|Trawling Operations]]
> >   - Interaction: Costs -2 Minerals; Costs 3 Food — when not Industrial Jobs Are Catalytic **and** Pearl Diver condition
> >   - Condition: (not Industrial Jobs Are Catalytic **and** Pearl Diver condition)
> > - **8 civics → [[Jobs/artisan|Artisan]] · changes output or upkeep** (`exact`) — conditional job block `resources.upkeep` via `artisan_is_pearl_diver_trigger`, `giga_angler_jobs_trigger`, `industrial_jobs_are_catalytic_trigger`, `is_anglers_empire`, `is_catalytic_empire`, `is_wet` — `Ethics and Civics Classic:common/pop_jobs/02_specialist_jobs_EaC.txt:2655-2664`
> >   - Civics: [[Civics/civic_anglers|Anglers]], [[Civics/civic_catalytic_processing|Catalytic Processing]], [[Civics/civic_corporate_catalytic_processing|Catalytic Recyclers]], [[Civics/civic_machine_anglers|Marine Machines]], [[Civics/civic_corporate_machine_anglers|Maritime Robotics]], [[Civics/civic_hive_catalytic_processing|Organic Reprocessing]]
> >   - Civics continued: [[Civics/civic_machine_catalytic_processing|Organic Retrofitting]], [[Civics/civic_corporate_anglers|Trawling Operations]]
> >   - Interaction: Costs -3 Minerals; Costs 4 Food — when Industrial Jobs Are Catalytic condition **and** Pearl Diver condition
> >   - Condition: (Industrial Jobs Are Catalytic condition **and** Pearl Diver condition)
> > - **4 civics → [[Jobs/artisan|Artisan]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` via `artisan_is_pearl_diver_trigger`, `giga_angler_jobs_trigger`, `is_anglers_empire`, `is_wet` — `Ethics and Civics Classic:common/pop_jobs/02_specialist_jobs_EaC.txt:2615-2622`
> >   - Civics: [[Civics/civic_anglers|Anglers]], [[Civics/civic_machine_anglers|Marine Machines]], [[Civics/civic_corporate_machine_anglers|Maritime Robotics]], [[Civics/civic_corporate_anglers|Trawling Operations]]
> >   - Interaction: Produces +2 Trade — when Pearl Diver condition
> >   - Condition: Pearl Diver condition
> > - **5 civics → [[Jobs/artisan|Artisan]] · changes output or upkeep** (`exact`) — conditional job block `resources.upkeep` via `country_uses_consumer_goods`, `industrial_jobs_are_catalytic_trigger`, `is_catalytic_empire` — `Ethics and Civics Classic:common/pop_jobs/02_specialist_jobs_EaC.txt:2681-2689`
> >   - Civics: [[Civics/civic_catalytic_processing|Catalytic Processing]], [[Civics/civic_corporate_catalytic_processing|Catalytic Recyclers]], [[Civics/civic_machine_obsessional_directive|Obsessional Directive]], [[Civics/civic_hive_catalytic_processing|Organic Reprocessing]], [[Civics/civic_machine_catalytic_processing|Organic Retrofitting]]
> >   - Interaction: Costs 1.5 Food — when Industrial Jobs Are Catalytic condition **and** Carrier Flag: Has Produce Requisitorium **and** Country Uses Consumer Goods condition
> >   - Condition: (Industrial Jobs Are Catalytic condition **and** Carrier Flag: Has Produce Requisitorium **and** Country Uses Consumer Goods condition)
> > - **4 civics → [[Jobs/artisan|Artisan]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` via `industrial_jobs_are_catalytic_trigger`, `is_catalytic_empire` — `Ethics and Civics Classic:common/pop_jobs/02_specialist_jobs_EaC.txt:2624-2629`; conditional job block `resources.upkeep` via `industrial_jobs_are_catalytic_trigger`, `is_catalytic_empire` — `Ethics and Civics Classic:common/pop_jobs/02_specialist_jobs_EaC.txt:2649-2654`
> >   - Civics: [[Civics/civic_catalytic_processing|Catalytic Processing]], [[Civics/civic_corporate_catalytic_processing|Catalytic Recyclers]], [[Civics/civic_hive_catalytic_processing|Organic Reprocessing]], [[Civics/civic_machine_catalytic_processing|Organic Retrofitting]]
> >   - Interaction: Produces +1.5 Consumer Goods; Costs 9 Food — when Industrial Jobs Are Catalytic condition
> >   - Condition: Industrial Jobs Are Catalytic condition
> > - **[[Civics/civic_consumerism|Wasteful Consumerism]] → [[Jobs/artisan|Artisan]] · grants jobs** (`exact`) — modifier `job_artisan_per_pop` — `Ethics and Civics Classic:common/governments/civics/EaC_civics.txt:4674`
> >   - Interaction: +1 [[Jobs/artisan|Artisan]] job per 33.333 Pops
> > - **[[Civics/civic_consumerism_corporate|Dark Pattern Marketing]] / [[Civics/civic_consumerism|Wasteful Consumerism]] → [[Jobs/artisan|Artisan]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` — `Ethics and Civics Classic:common/pop_jobs/02_specialist_jobs_EaC.txt:2690-2701`
> >   - Interaction: Produces +1 Consumer Goods — when [[Civics/civic_consumerism|Wasteful Consumerism]] **or** [[Civics/civic_consumerism_corporate|Dark Pattern Marketing]]
> >   - Condition: ([[Civics/civic_consumerism|Wasteful Consumerism]] **or** [[Civics/civic_consumerism_corporate|Dark Pattern Marketing]])
> > - **[[Civics/civic_consumerism_corporate|Dark Pattern Marketing]] → [[Jobs/artisan|Artisan]] · grants jobs** (`exact`) — modifier `job_artisan_per_pop` — `Ethics and Civics Classic:common/governments/civics/EaC_civics.txt:4722`
> >   - Interaction: +1 [[Jobs/artisan|Artisan]] job per 33.333 Pops
> > - **[[Civics/civic_corporate_crafters|Mastercraft Inc.]] / [[Civics/civic_crafters|Masterful Crafters]] → [[Jobs/artisan|Artisan]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` via `artisan_is_artificer_trigger`, `is_crafter_empire` — `Ethics and Civics Classic:common/pop_jobs/02_specialist_jobs_EaC.txt:2607-2613`
> >   - Interaction: Produces +2 Consumer Goods; Produces +2 Trade — when Artificer condition
> >   - Condition: Artificer condition
> > - **[[Civics/civic_distributism|Distributism]] → [[Jobs/artisan|Artisan]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` — `Ethics and Civics Classic:common/pop_jobs/02_specialist_jobs_EaC.txt:2600-2605`
> >   - Interaction: Produces +1 Trade
> >   - Condition: [[Civics/civic_distributism|Distributism]]
> > - **[[Civics/civic_enlightment|Peaceful Commonwealth]] → [[Jobs/artisan|Artisan]] · grants jobs** (`exact`) — modifier `job_artisan_per_pop` — `Ethics and Civics Classic:common/governments/civics/EaC_civics.txt:4930`
> >   - Interaction: +1 [[Jobs/artisan|Artisan]] job per 16.667 Pops
> > - **[[Civics/civic_machine_obsessional_directive|Obsessional Directive]] → [[Jobs/artisan|Artisan]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` via `country_uses_consumer_goods` — `Ethics and Civics Classic:common/pop_jobs/02_specialist_jobs_EaC.txt:2665-2672`; conditional job block `resources.upkeep` via `country_uses_consumer_goods` — `Ethics and Civics Classic:common/pop_jobs/02_specialist_jobs_EaC.txt:2673-2680`; conditional job block `overlord_resources.produces` via `country_uses_consumer_goods` — `Ethics and Civics Classic:common/pop_jobs/02_specialist_jobs_EaC.txt:2738-2747`
> >   - Interaction: Produces `@requisitorium_consumer_goods_reduction` Consumer Goods; Costs 1 Minerals; Produces `@requisitorium_consumer_goods_overlord` Consumer Goods — when Carrier Flag: Has Produce Requisitorium **and** Country Uses Consumer Goods condition
> >   - Condition: (Carrier Flag: Has Produce Requisitorium **and** Country Uses Consumer Goods condition)
> > - **[[Civics/civic_naturalism|Ecotopia]] → [[Jobs/artisan|Artisan]] · changes output or upkeep** (`exact`) — conditional job block `resources.upkeep` — `Ethics and Civics Classic:common/pop_jobs/02_specialist_jobs_EaC.txt:2716-2722`
> >   - Interaction: Costs -1 Minerals; Costs 1 Food
> >   - Condition: [[Civics/civic_naturalism|Ecotopia]]

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
