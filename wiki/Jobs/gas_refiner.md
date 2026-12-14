---
entity_type: "job"
game_id: "gas_refiner"
name: "Gas Refiner"
aliases:
  - "Gas Refiner"
source_type: "vanilla-override"
category: "specialist"
related_civic_count: 7
variant_count: 0
cover: "[[Assets/Icons/Jobs/gas_refiner.png]]"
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

# Gas Refiner

![[Assets/Icons/Jobs/gas_refiner.png|112]]

> [!summary] Specialist job
> Managing the complex chain of reactions required to refine gas from minerals effectively requires advanced machinery and highly-trained experts.

## Job effects

### Resources

> [!example]- Conditional production and upkeep (6)
> - **Produces +2 Exotic Gases** — when not Catalytic Empire
> - **Produces +2.5 Exotic Gases** — when Catalytic Empire
> - **Produces +1 Trade** — when [[Civics/civic_distributism|Distributism]]
> - **Costs 10 Minerals** — when not Catalytic Empire
> - **Costs 15 Food** — when Catalytic Empire
> - **Costs -1 Minerals** — when ([[Civics/civic_circular_economy|Circular Economy]] **or** ([[Civics/civic_machine_zero_waste_protocols|Zero-Waste Protocols]] **and** (Ecocentrist **or** Fanatic Ecocentrist)))

## Related civics

> [!info]- Conditional civic interactions (7)
> - [[Civics/civic_catalytic_processing|Catalytic Processing]] — Produces +2.5 Exotic Gases; Costs 15 Food — when Catalytic Empire condition
> - [[Civics/civic_corporate_catalytic_processing|Catalytic Recyclers]] — Produces +2.5 Exotic Gases; Costs 15 Food — when Catalytic Empire condition
> - [[Civics/civic_circular_economy|Circular Economy]] — Costs -1 Minerals
> - [[Civics/civic_distributism|Distributism]] — Produces +1 Trade
> - [[Civics/civic_hive_catalytic_processing|Organic Reprocessing]] — Produces +2.5 Exotic Gases; Costs 15 Food — when Catalytic Empire condition
> - [[Civics/civic_machine_catalytic_processing|Organic Retrofitting]] — Produces +2.5 Exotic Gases; Costs 15 Food — when Catalytic Empire condition
> - [[Civics/civic_machine_zero_waste_protocols|Zero-Waste Protocols]] — Costs -1 Minerals

## Job variants

_No job swap variants._

> [!info]- Technical details and source
> **Game ID:** `gas_refiner`
>
> **Classification:** Vanilla Override
>
> **Effective source:** [`common/pop_jobs/02_specialist_jobs_EaC.txt:2061-2157`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
>
> > [!info]- Relationship evidence
> > - **4 civics → [[Jobs/gas_refiner|Gas Refiner]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` via `is_catalytic_empire` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:2092-2097`](../../common/pop_jobs/02_specialist_jobs_EaC.txt); conditional job block `resources.upkeep` via `is_catalytic_empire` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:2111-2116`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Civics: [[Civics/civic_catalytic_processing|Catalytic Processing]], [[Civics/civic_corporate_catalytic_processing|Catalytic Recyclers]], [[Civics/civic_hive_catalytic_processing|Organic Reprocessing]], [[Civics/civic_machine_catalytic_processing|Organic Retrofitting]]
> >   - Interaction: Produces +2.5 Exotic Gases; Costs 15 Food — when Catalytic Empire condition
> >   - Condition: Catalytic Empire condition
> > - **[[Civics/civic_circular_economy|Circular Economy]] / [[Civics/civic_machine_zero_waste_protocols|Zero-Waste Protocols]] → [[Jobs/gas_refiner|Gas Refiner]] · changes output or upkeep** (`exact`) — conditional job block `resources.upkeep` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:2117-2132`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Costs -1 Minerals
> >   - Condition: ([[Civics/civic_circular_economy|Circular Economy]] **or** ([[Civics/civic_machine_zero_waste_protocols|Zero-Waste Protocols]] **and** (Ecocentrist **or** Fanatic Ecocentrist)))
> > - **[[Civics/civic_distributism|Distributism]] → [[Jobs/gas_refiner|Gas Refiner]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:2099-2104`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Produces +1 Trade
> >   - Condition: [[Civics/civic_distributism|Distributism]]

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
