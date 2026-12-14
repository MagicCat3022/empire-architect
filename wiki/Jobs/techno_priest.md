---
entity_type: "job"
game_id: "techno_priest"
name: "Techno Priest"
aliases:
  - "Techno Priest"
source_type: "mod-new"
category: "specialist"
related_civic_count: 7
variant_count: 0
cover: "[[Assets/Icons/Jobs/techno_priest.png]]"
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

# Techno Priest

![[Assets/Icons/Jobs/techno_priest.png|112]]

> [!summary] Specialist job
> It is the power of our faith that keeps these machines up and running.

## Job effects

[[Jobs/techno_priest|Techno Priests]] produce Engineering Research and Unity, and reduce Robot Upkeep by 5%.

### Resources

| | Resource | Amount |
|---|---|---:|
| Produces | Unity | +3 |
| Produces | Engineering Research | +2 |

> [!example]- Conditional production and upkeep (4)
> - **Produces +1 Unity** — when ([[Civics/civic_imperial_cult|Imperial Cult]] **or** [[Civics/civic_divine_council|Divine Council]] **or** [[Civics/civic_spiritual_democracy|Theocratic Republic]] **or** [[Civics/civic_exalted_priesthood|Theocracy]])
> - **Produces +1 Engineering Research** — when ([[Civics/civic_imperial_cult|Imperial Cult]] **or** [[Civics/civic_divine_council|Divine Council]] **or** [[Civics/civic_spiritual_democracy|Theocratic Republic]] **or** [[Civics/civic_exalted_priesthood|Theocracy]])
> - **Costs 1 Consumer Goods** — when not Gestalt
> - **Produces +1 Trade** — when [[Civics/civic_distributism|Distributism]]

### Planet and empire effects

- **Planet** — always
  - **Robotics Upkeep:** -2.5%

## Related civics

### Civics that grant or remove this job

- [[Civics/civic_machine_cult|Machine Cult]] — +1 Techno Priest job per 25 Pops
- [[Civics/civic_machine_cult_machine|Machine Spirit]] — +1 Techno Priest job per 25 Pops

> [!info]- Conditional civic interactions (7)
> - [[Civics/civic_distributism|Distributism]] — Produces +1 Trade
> - [[Civics/civic_divine_council|Divine Council]] — Produces +1 Unity; Produces +1 Engineering Research
> - [[Civics/civic_imperial_cult|Imperial Cult]] — Produces +1 Unity; Produces +1 Engineering Research
> - [[Civics/civic_machine_cult|Machine Cult]] — Multiplies Pop priority by 2 — when [[Civics/civic_machine_cult|Machine Cult]] **or** [[Civics/civic_machine_cult_machine|Machine Spirit]]
> - [[Civics/civic_machine_cult_machine|Machine Spirit]] — Multiplies Pop priority by 2 — when [[Civics/civic_machine_cult|Machine Cult]] **or** [[Civics/civic_machine_cult_machine|Machine Spirit]]
> - [[Civics/civic_exalted_priesthood|Theocracy]] — Produces +1 Unity; Produces +1 Engineering Research
> - [[Civics/civic_spiritual_democracy|Theocratic Republic]] — Produces +1 Unity; Produces +1 Engineering Research

> [!info]- Structure-mediated interactions (2)
> - [[Civics/civic_machine_cult|Machine Cult]] — Provided through **Mecha-Monastery** (+200 jobs)
> - [[Civics/civic_machine_cult_machine|Machine Spirit]] — Provided through **Mecha-Monastery** (+200 jobs)

## Job variants

_No job swap variants._

## Eligibility

- Complex Specialist Job Check
- **One of the following must be true:**
  - not Robot Pop
  - Individual Machine

> [!info]- Technical details and source
> **Game ID:** `techno_priest`
>
> **Classification:** Mod New
>
> **Effective source:** [`common/pop_jobs/ethic_rebuild_jobs.txt:4587-4734`](../../common/pop_jobs/ethic_rebuild_jobs.txt)
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_distributism|Distributism]] → [[Jobs/techno_priest|Techno Priest]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` — [`common/pop_jobs/ethic_rebuild_jobs.txt:4644-4649`](../../common/pop_jobs/ethic_rebuild_jobs.txt)
> >   - Interaction: Produces +1 Trade
> >   - Condition: [[Civics/civic_distributism|Distributism]]
> > - **4 civics → [[Jobs/techno_priest|Techno Priest]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` — [`common/pop_jobs/ethic_rebuild_jobs.txt:4621-4635`](../../common/pop_jobs/ethic_rebuild_jobs.txt)
> >   - Civics: [[Civics/civic_divine_council|Divine Council]], [[Civics/civic_imperial_cult|Imperial Cult]], [[Civics/civic_exalted_priesthood|Theocracy]], [[Civics/civic_spiritual_democracy|Theocratic Republic]]
> >   - Interaction: Produces +1 Unity; Produces +1 Engineering Research
> >   - Condition: ([[Civics/civic_imperial_cult|Imperial Cult]] **or** [[Civics/civic_divine_council|Divine Council]] **or** [[Civics/civic_spiritual_democracy|Theocratic Republic]] **or** [[Civics/civic_exalted_priesthood|Theocracy]])
> > - **[[Civics/civic_machine_cult|Machine Cult]] → [[Jobs/techno_priest|Techno Priest]] · grants jobs** (`exact`) — modifier `job_techno_priest_per_pop` — [`common/governments/civics/EaC_civics.txt:5611`](../../common/governments/civics/EaC_civics.txt)
> >   - Interaction: +1 [[Jobs/techno_priest|Techno Priest]] job per 25 Pops
> > - **[[Civics/civic_machine_cult|Machine Cult]] / [[Civics/civic_machine_cult_machine|Machine Spirit]] → [[Jobs/techno_priest|Techno Priest]] · changes Pop priority** (`exact`) — conditional job block `weight.modifier` — [`common/pop_jobs/ethic_rebuild_jobs.txt:4695-4703`](../../common/pop_jobs/ethic_rebuild_jobs.txt)
> >   - Interaction: Multiplies Pop priority by 2 — when [[Civics/civic_machine_cult|Machine Cult]] **or** [[Civics/civic_machine_cult_machine|Machine Spirit]]
> >   - Condition: ([[Civics/civic_machine_cult|Machine Cult]] **or** [[Civics/civic_machine_cult_machine|Machine Spirit]])
> > - **[[Civics/civic_machine_cult|Machine Cult]] / [[Civics/civic_machine_cult_machine|Machine Spirit]] → [[Jobs/techno_priest|Techno Priest]] · provides jobs through a structure** (`derived`) — structure availability in `building_mecha_monastery` (scripted triggers followed) — [`common/buildings/ethic_rebuild_buildings.txt:3061`](../../common/buildings/ethic_rebuild_buildings.txt)
> >   - Interaction: Provided through **Mecha-Monastery** (+200 jobs)
> >   - Condition: ((not Modifier: Thrall-World **and** ([[Civics/civic_machine_cult|Machine Cult]] **or** [[Civics/civic_machine_cult_machine|Machine Spirit]])) **and** (Has Upgraded Capital condition **or** (Regional Capitals **or** Continental Array **or** Continental Nexus)))
> > - **[[Civics/civic_machine_cult_machine|Machine Spirit]] → [[Jobs/techno_priest|Techno Priest]] · grants jobs** (`exact`) — modifier `job_techno_priest_per_pop` — [`common/governments/civics/EaC_civics.txt:5678`](../../common/governments/civics/EaC_civics.txt)
> >   - Interaction: +1 [[Jobs/techno_priest|Techno Priest]] job per 25 Pops

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
