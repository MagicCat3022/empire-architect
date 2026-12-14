---
entity_type: "civic"
game_id: "civic_executive_committee"
name: "Philosophers Assembly"
aliases:
  - "Executive Committee"
  - "Philosophers Assembly"
source_type: "mod-new"
job_count: 1
job_variant_count: 2
council_position_count: 1
cover: "[[Assets/Icons/Civics/civic_executive_committee.png]]"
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

# Philosophers Assembly

![[Assets/Icons/Civics/civic_executive_committee.png|112]]

> [!summary] At a glance
> The government is traditionally supervised by a council of the empire's most intelligent and honorable philosophers.

## Civic effects

- Capital Buildings replace [[Jobs/politician|Politician]] jobs with Thinkers, who produce Unity, Society Research, and increase Amenities.

### Scripted modifiers

- **Species Leader Exp Gain:** +0.2
- **Unity Production:** +10%
- **Society Tech Research Speed:** +0.1
- **Claim Influence Cost:** +50%

## Job interactions

### [[Jobs/politician|Politician]]

- +1 [[Jobs/politician|Politician]] job per 25 Pops
- Produces +0.5 Unity; Produces +1.5 Society Research; Planet effects — Amenities: +200 (scales with Job Amenities modifiers) — when Supervisor condition

**Job variants**

- [[Jobs/Variants/politician--noble_supervisor|Sage Aristocrat]] — replaces [[Jobs/politician|Politician]]
  - **All of the following must be true:**
    - Noble condition
    - Supervisor condition
- [[Jobs/Variants/politician--supervisor|Thinker]] — replaces [[Jobs/politician|Politician]] when Utopic Gov condition

## Requirements

### Empire availability

- **Ethics:** not Gestalt Consciousness
- **Authority:** not Corporate

### Selection requirements

- **Ethics:** Fanatic Pacifist
- **Authority:** Oligarchic
- **Civics**
  - **None of the following may be true:**
    - [[Civics/civic_bureaucracy|Enlightened Bureaucracy]]
    - [[Civics/civic_technocracy|Technocracy]]
    - [[Civics/civic_science_directorate|Science Directorate]]
    - [[Civics/civic_exalted_priesthood|Theocracy]]
    - [[Civics/civic_divine_council|Divine Council]]
    - [[Civics/civic_merchant_guilds|Financial Elite]]
    - [[Civics/civic_state_monopoly|Ruthless Capitalism]]

## Council position

### Speaker of the Forum

**Eligible leaders:** Official, Commander, Scientist

**Per Councilor level**

- **Tradition Cost Empire Size:** -1%
- **Upkeep Empire Size:** +1%

_Source: [`common/governments/councilors/00_ethics_rebuild_councilors.txt:1358-1375`](../../common/governments/councilors/00_ethics_rebuild_councilors.txt)_

> [!info]- Technical details and source
> **Game ID:** `civic_executive_committee`
>
> **Classification:** Mod New
>
> **Effective source:** [`common/governments/civics/EaC_civics.txt:6605-6635`](../../common/governments/civics/EaC_civics.txt)
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_executive_committee|Philosophers Assembly]] → [[Jobs/politician|Politician]] · grants jobs** (`exact`) — modifier `job_politician_per_pop` — [`common/governments/civics/EaC_civics.txt:6629`](../../common/governments/civics/EaC_civics.txt)
> >   - Interaction: +1 [[Jobs/politician|Politician]] job per 25 Pops
> > - **[[Civics/civic_executive_committee|Philosophers Assembly]] → [[Jobs/politician|Politician]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` via `is_utopic_gov`, `politician_is_supervisor` — [`common/pop_jobs/01_ruler_jobs_EaC.txt:452-460`](../../common/pop_jobs/01_ruler_jobs_EaC.txt); conditional job block `triggered_planet_modifier` via `is_utopic_gov`, `politician_is_supervisor` — [`common/pop_jobs/01_ruler_jobs_EaC.txt:614-620`](../../common/pop_jobs/01_ruler_jobs_EaC.txt)
> >   - Interaction: Produces +0.5 Unity; Produces +1.5 Society Research; Planet effects — Amenities: +200 (scales with Job Amenities modifiers) — when Supervisor condition
> >   - Condition: Supervisor condition
> > - **[[Civics/civic_executive_committee|Philosophers Assembly]] → [[Jobs/Variants/politician--noble_supervisor|Sage Aristocrat]] · is part of the variant condition** (`exact`) — swap trigger via `is_utopic_gov`, `politician_is_noble`, `politician_is_supervisor` — [`common/pop_jobs/01_ruler_jobs_EaC.txt:242-251`](../../common/pop_jobs/01_ruler_jobs_EaC.txt)
> >   - Interaction: Part of the activation condition: (Noble condition **and** Supervisor condition)
> >   - Condition: (Noble condition **and** Supervisor condition)
> > - **[[Civics/civic_executive_committee|Philosophers Assembly]] → [[Jobs/Variants/politician--supervisor|Thinker]] · is part of the variant condition** (`exact`) — swap trigger via `is_utopic_gov`, `politician_is_supervisor` — [`common/pop_jobs/01_ruler_jobs_EaC.txt:206-214`](../../common/pop_jobs/01_ruler_jobs_EaC.txt)
> >   - Interaction: Part of the activation condition: Utopic Gov condition
> >   - Condition: Utopic Gov condition

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
