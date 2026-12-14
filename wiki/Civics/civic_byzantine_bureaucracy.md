---
entity_type: "civic"
game_id: "civic_byzantine_bureaucracy"
name: "Complex Bureaucracy"
aliases:
  - "Byzantine Bureaucracy"
  - "Complex Bureaucracy"
source_type: "vanilla-override"
job_count: 5
job_variant_count: 0
council_position_count: 0
cover: "[[Assets/Icons/Civics/civic_byzantine_bureaucracy.png]]"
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

# Complex Bureaucracy

![[Assets/Icons/Civics/civic_byzantine_bureaucracy.png|112]]

> [!summary] At a glance
> This society is largely governed by a complex and, to the outsider, almost labyrinthine system of bureaucracy. An army of officials and functionaries work tirelessly to keep the government running smoothly and ensure no citizens are allocated resources they cannot demonstrate a properly filed and triple-stamped need for.

## Job interactions

### [[Jobs/bureaucrat|Bureaucrat]]

- +1 [[Jobs/bureaucrat|Bureaucrat]] job per 25 Pops

### [[Jobs/head_commander|High Commander]]

- Produces +1 Unity; Costs -1 Consumer Goods; Empire effects — Empire Size Pops: -0.5%

### [[Jobs/commandante_pirate_offworld|Offworld Pirate Captain]]

- Produces +1 Unity; Empire effects — Empire Size Pops: -0.5%

### [[Jobs/steward_pirate_offworld|Offworld Steward Captain]]

- Produces +1 Unity; Empire effects — Empire Size Pops: -0.5%

### [[Jobs/unifier|Unification Officer]]

- Planet effects — Stability: +1

## Requirements

### Empire availability

- **Ethics:** not Gestalt Consciousness
- **Authority:** not Corporate

### Selection requirements

- **Ethics:** not Fanatic Libertarian
- **Civics:** not [[Civics/civic_efficient_bureaucracy|Efficient Bureaucracy]]
- **Authority:** not Direct Democracy

> [!info]- Technical details and source
> **Game ID:** `civic_byzantine_bureaucracy`
>
> **Classification:** Vanilla Override
>
> **Effective source:** [`common/governments/civics/EaC_civics.txt:2663-2711`](../../common/governments/civics/EaC_civics.txt)
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_byzantine_bureaucracy|Complex Bureaucracy]] → [[Jobs/bureaucrat|Bureaucrat]] · grants jobs** (`exact`) — modifier `job_bureaucrat_per_pop` — [`common/governments/civics/EaC_civics.txt:2706`](../../common/governments/civics/EaC_civics.txt)
> >   - Interaction: +1 [[Jobs/bureaucrat|Bureaucrat]] job per 25 Pops
> > - **[[Civics/civic_byzantine_bureaucracy|Complex Bureaucracy]] → [[Jobs/commandante_pirate_offworld|Offworld Pirate Captain]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` — [`common/pop_jobs/01_ruler_jobs_EaC.txt:991-997`](../../common/pop_jobs/01_ruler_jobs_EaC.txt); conditional job block `triggered_country_modifier` — [`common/pop_jobs/01_ruler_jobs_EaC.txt:1039-1047`](../../common/pop_jobs/01_ruler_jobs_EaC.txt)
> >   - Interaction: Produces +1 Unity; Empire effects — Empire Size Pops: -0.5%
> >   - Condition: [[Civics/civic_byzantine_bureaucracy|Complex Bureaucracy]]
> > - **[[Civics/civic_byzantine_bureaucracy|Complex Bureaucracy]] → [[Jobs/head_commander|High Commander]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` — [`common/pop_jobs/ethic_rebuild_jobs.txt:1332-1337`](../../common/pop_jobs/ethic_rebuild_jobs.txt); conditional job block `resources.upkeep` — [`common/pop_jobs/ethic_rebuild_jobs.txt:1338-1343`](../../common/pop_jobs/ethic_rebuild_jobs.txt); conditional job block `triggered_country_modifier` — [`common/pop_jobs/ethic_rebuild_jobs.txt:1548-1554`](../../common/pop_jobs/ethic_rebuild_jobs.txt)
> >   - Interaction: Produces +1 Unity; Costs -1 Consumer Goods; Empire effects — Empire Size Pops: -0.5%
> >   - Condition: [[Civics/civic_byzantine_bureaucracy|Complex Bureaucracy]]
> > - **[[Civics/civic_byzantine_bureaucracy|Complex Bureaucracy]] → [[Jobs/steward_pirate_offworld|Offworld Steward Captain]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:3338-3344`](../../common/pop_jobs/02_specialist_jobs_EaC.txt); conditional job block `triggered_country_modifier` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:3381-3388`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Produces +1 Unity; Empire effects — Empire Size Pops: -0.5%
> >   - Condition: [[Civics/civic_byzantine_bureaucracy|Complex Bureaucracy]]
> > - **[[Civics/civic_byzantine_bureaucracy|Complex Bureaucracy]] → [[Jobs/unifier|Unification Officer]] · changes output or upkeep** (`exact`) — conditional job block `triggered_planet_modifier` — [`common/pop_jobs/PrimPlayer_primitive_jobs.txt:497-504`](../../common/pop_jobs/PrimPlayer_primitive_jobs.txt)
> >   - Interaction: Planet effects — Stability: +1
> >   - Condition: [[Civics/civic_byzantine_bureaucracy|Complex Bureaucracy]]

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
