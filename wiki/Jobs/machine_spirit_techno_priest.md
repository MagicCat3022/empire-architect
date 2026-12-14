---
entity_type: "job"
game_id: "machine_spirit_techno_priest"
name: "Techno Priest"
aliases:
  - "Machine Spirit Techno Priest"
  - "Techno Priest"
source_type: "mod-new"
category: "bio_trophy"
related_civic_count: 7
variant_count: 0
cover: "[[Assets/Icons/Jobs/machine_spirit_techno_priest.png]]"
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

![[Assets/Icons/Jobs/machine_spirit_techno_priest.png|112]]

> [!summary] Bio Trophy job
> It is the power of our faith that keeps these machines up and running.

## Job effects

Techno Priests produce Engineering Research and Unity, and reduce Robot Upkeep by 2.5%.

### Resources

| | Resource | Amount |
|---|---|---:|
| Produces | Unity | +0.5 |
| Produces | Engineering Research | +0.5 |

> [!example]- Conditional production and upkeep (4)
> - **Produces +0.5 Unity** — when Theocracy
> - **Produces +0.5 Engineering Research** — when Theocracy
> - **Costs 0.5 Consumer Goods** — when not Gestalt
> - **Produces +1 Trade** — when [[Civics/civic_distributism|Distributism]]

### Planet and empire effects

- **Planet** — always
  - **Robotics Upkeep:** -2.5%

## Related civics

### Civics that grant or remove this job

- [[Civics/civic_machine_cult_machine|Machine Spirit]] — +1 Techno Priest job per 33.333 Pops

### Conditional civic interactions

- [[Civics/civic_distributism|Distributism]] — Produces +1 Trade
- [[Civics/civic_divine_council|Divine Council]] — Produces +0.5 Unity; Produces +0.5 Engineering Research — when Theocracy condition
- [[Civics/civic_imperial_cult|Imperial Cult]] — Produces +0.5 Unity; Produces +0.5 Engineering Research — when Theocracy condition
- [[Civics/civic_machine_cult_machine|Machine Spirit]]
  - Multiplies Pop priority by 2
  - Can make the job eligible when its other requirements are met
- [[Civics/civic_exalted_priesthood|Theocracy]] — Produces +0.5 Unity; Produces +0.5 Engineering Research — when Theocracy condition
- [[Civics/civic_spiritual_democracy|Theocratic Republic]] — Produces +0.5 Unity; Produces +0.5 Engineering Research — when Theocracy condition

> [!info]- Structure-mediated interactions (2)
> - [[Civics/civic_machine_cult|Machine Cult]] — Provided through **Mecha-Monastery** (+200 jobs)
> - [[Civics/civic_machine_cult_machine|Machine Spirit]] — Provided through **Mecha-Monastery** (+200 jobs)

## Job variants

_No job swap variants._

## Eligibility

- Can Fill Specialist Job
- **Owner:** [[Civics/civic_machine_cult_machine|Machine Spirit]]
- Trait: Cybernetic Cult
- **One of the following must be true:**
  - Pop Category: [[Jobs/Variants/bio_trophy--bio_trophy|Bio-Trophy]]
  - Pop Category: [[Jobs/Variants/bio_trophy_unemployment--bio_trophy_unemployment|Neglected Bio-Trophy]]
- **One of the following must be true:**
  - **All of the following must be true:**
    - Type: Bio-Trophy
    - Country: Owner
  - **All of the following must be true:**
    - Type: Bio-Civilian Autonomy
    - Country: Owner
- **Colony?:** not Planet Class: Synaptic Lathe
- Complex Specialist Job Check
- **One of the following must be true:**
  - not Robot Pop
  - Individual Machine

> [!info]- Technical details and source
> **Game ID:** `machine_spirit_techno_priest`
>
> **Classification:** Mod New
>
> **Effective source:** [`common/pop_jobs/ethic_rebuild_jobs.txt:3983-4107`](../../common/pop_jobs/ethic_rebuild_jobs.txt)
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_distributism|Distributism]] → [[Jobs/machine_spirit_techno_priest|Techno Priest]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` — [`common/pop_jobs/ethic_rebuild_jobs.txt:4045-4050`](../../common/pop_jobs/ethic_rebuild_jobs.txt)
> >   - Interaction: Produces +1 Trade
> >   - Condition: [[Civics/civic_distributism|Distributism]]
> > - **4 civics → [[Jobs/machine_spirit_techno_priest|Techno Priest]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` via `is_theocracy` — [`common/pop_jobs/ethic_rebuild_jobs.txt:4028-4037`](../../common/pop_jobs/ethic_rebuild_jobs.txt)
> >   - Civics: [[Civics/civic_divine_council|Divine Council]], [[Civics/civic_imperial_cult|Imperial Cult]], [[Civics/civic_exalted_priesthood|Theocracy]], [[Civics/civic_spiritual_democracy|Theocratic Republic]]
> >   - Interaction: Produces +0.5 Unity; Produces +0.5 Engineering Research — when Theocracy condition
> >   - Condition: Theocracy condition
> > - **[[Civics/civic_machine_cult|Machine Cult]] / [[Civics/civic_machine_cult_machine|Machine Spirit]] → [[Jobs/machine_spirit_techno_priest|Techno Priest]] · provides jobs through a structure** (`derived`) — structure availability in `building_mecha_monastery` (scripted triggers followed) — [`common/buildings/ethic_rebuild_buildings.txt:2931`](../../common/buildings/ethic_rebuild_buildings.txt)
> >   - Interaction: Provided through **Mecha-Monastery** (+200 jobs)
> >   - Condition: ((not Modifier: Thrall-World **and** ([[Civics/civic_machine_cult|Machine Cult]] **or** [[Civics/civic_machine_cult_machine|Machine Spirit]])) **and** (Has Upgraded Capital condition **or** (Regional Capitals **or** Continental Array **or** Continental Nexus)))
> > - **[[Civics/civic_machine_cult_machine|Machine Spirit]] → [[Jobs/machine_spirit_techno_priest|Techno Priest]] · grants jobs** (`exact`) — modifier `job_machine_spirit_techno_priest_per_pop` — [`common/governments/civics/EaC_civics.txt:6183`](../../common/governments/civics/EaC_civics.txt)
> >   - Interaction: +1 [[Jobs/machine_spirit_techno_priest|Techno Priest]] job per 33.333 Pops
> > - **[[Civics/civic_machine_cult_machine|Machine Spirit]] → [[Jobs/machine_spirit_techno_priest|Techno Priest]] · changes Pop priority** (`exact`) — conditional job block `weight.modifier` — [`common/pop_jobs/ethic_rebuild_jobs.txt:4075-4080`](../../common/pop_jobs/ethic_rebuild_jobs.txt)
> >   - Interaction: Multiplies Pop priority by 2
> >   - Condition: [[Civics/civic_machine_cult_machine|Machine Spirit]]
> > - **[[Civics/civic_machine_cult_machine|Machine Spirit]] → [[Jobs/machine_spirit_techno_priest|Techno Priest]] · changes eligibility** (`exact`) — conditional job block `possible` via `can_fill_specialist_job_trigger`, `can_think`, `complex_specialist_job_check_trigger`, `divinity_right_to_work_job_check_trigger_specialist`, `is_individual_machine` — [`common/pop_jobs/ethic_rebuild_jobs.txt:4000-4018`](../../common/pop_jobs/ethic_rebuild_jobs.txt)
> >   - Interaction: Can make the job eligible when its other requirements are met
> >   - Condition: (Can Fill Specialist Job condition **and** [[Civics/civic_machine_cult_machine|Machine Spirit]] **and** Cybernetic Cult **and** (Pop Category: [[Jobs/Variants/bio_trophy--bio_trophy|Bio-Trophy]] **or** Pop Category: [[Jobs/Variants/bio_trophy_unemployment--bio_trophy_unemployment|Neglected Bio-Trophy]]) **and** ((Type: Bio-Trophy **and** Country: Owner) **or** (Type: Bio-Civilian Autonomy **and** Country: Owner)) **and** not Planet Class: Synaptic Lathe **and** Complex Specialist Job Check condition **and** (not Robot Pop **or** Individual Machine condition))

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
