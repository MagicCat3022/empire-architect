---
entity_type: "job"
game_id: "steward_pirate_offworld"
name: "Offworld Steward Captain"
aliases:
  - "Offworld Steward Captain"
  - "Steward Pirate Offworld"
source_type: "mod-new"
category: "specialist"
related_civic_count: 6
variant_count: 0
cover: "[[Assets/Icons/Jobs/steward_pirate_offworld.png]]"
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

# Offworld Steward Captain

![[Assets/Icons/Jobs/steward_pirate_offworld.png|112]]

> [!summary] Specialist job
> An Offworld Steward Captain acts as an unconventional naval labor advocate, establishing a unique rapport with enterprising spacers. They integrate their networks and illegal gains into the local labor structure, resulting in a prosperous arrangement for the workers involved.

## Job effects

### Resources

| | Resource | Amount |
|---|---|---:|
| Produces | Unity | +2 |
| Upkeep | Consumer Goods | 2 |

> [!example]- Conditional production and upkeep (2)
> - **Produces +1 Unity** — when [[Civics/civic_citizen_service|Stratocratic Republic]]
> - **Produces +1 Unity** — when [[Civics/civic_byzantine_bureaucracy|Complex Bureaucracy]]

### Planet and empire effects

- **Planet** — always
  - **Orbital Bombardment Damage:** -0.05
  - **Stability:** +2
  - **Defense Armies:** +1
  - **Government Ethic Attraction:** -0.01
  - **Amenities:** +300 _(scales with Job Amenities modifiers)_
- **Empire** — always
  - **Naval Cap:** +2

- **Planet** — when Trait: Repugnant
  - **Amenities:** -100 _(scales with Job Amenities modifiers)_
- **Planet** — when [[Civics/civic_citizen_service|Stratocratic Republic]]
  - **Amenities:** +300 _(scales with Job Amenities modifiers)_
- **Empire** — when [[Civics/civic_byzantine_bureaucracy|Complex Bureaucracy]]
  - **Empire Size Pops:** -0.5%

## Related civics

### Conditional civic interactions

- [[Civics/civic_byzantine_bureaucracy|Complex Bureaucracy]] — Produces +1 Unity; Empire effects — Empire Size Pops: -0.5%
- [[Civics/civic_citizen_service|Stratocratic Republic]]
  - Pop priority scales with Job Amenities modifiers
  - Produces +1 Unity; Planet effects — Amenities: +300 (scales with Job Amenities modifiers)

> [!info]- Structure-mediated interactions (4)
> - [[Civics/civic_crusader_spirit_corporate|Letters of Marque]]
>   - Provided through **Pirate Haven** (-100 jobs)
>   - Provided through **Pirate Haven** (+100 jobs)
> - [[Civics/civic_pirate_mercenary_enclave|Pirate Enclave]]
>   - Provided through **Pirate Haven** (-100 jobs)
>   - Provided through **Pirate Haven** (+100 jobs)
> - [[Civics/civic_ruthless_competition|Ruthless Competition]]
>   - Provided through **Pirate Haven** (-100 jobs)
>   - Provided through **Pirate Haven** (+100 jobs)
> - [[Civics/civic_void_reavers|Void Reavers]]
>   - Provided through **Pirate Haven** (-100 jobs)
>   - Provided through **Pirate Haven** (+100 jobs)

## Job variants

_No job swap variants._

> [!info]- Technical details and source
> **Game ID:** `steward_pirate_offworld`
>
> **Classification:** Mod New
>
> **Effective source:** [`common/pop_jobs/02_specialist_jobs_EaC.txt:3300-3416`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_byzantine_bureaucracy|Complex Bureaucracy]] → [[Jobs/steward_pirate_offworld|Offworld Steward Captain]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:3338-3344`](../../common/pop_jobs/02_specialist_jobs_EaC.txt); conditional job block `triggered_country_modifier` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:3381-3388`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Produces +1 Unity; Empire effects — Empire Size Pops: -0.5%
> >   - Condition: [[Civics/civic_byzantine_bureaucracy|Complex Bureaucracy]]
> > - **[[Civics/civic_citizen_service|Stratocratic Republic]] → [[Jobs/steward_pirate_offworld|Offworld Steward Captain]] · changes Pop priority** (`exact`) — conditional job block `weight.modifier` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:3397-3400`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Pop priority scales with Job Amenities modifiers
> >   - Condition: [[Civics/civic_citizen_service|Stratocratic Republic]]
> > - **[[Civics/civic_citizen_service|Stratocratic Republic]] → [[Jobs/steward_pirate_offworld|Offworld Steward Captain]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:3331-3337`](../../common/pop_jobs/02_specialist_jobs_EaC.txt); conditional job block `triggered_planet_modifier` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:3373-3379`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Produces +1 Unity; Planet effects — Amenities: +300 (scales with Job Amenities modifiers)
> >   - Condition: [[Civics/civic_citizen_service|Stratocratic Republic]]
> > - **4 civics → [[Jobs/steward_pirate_offworld|Offworld Steward Captain]] · provides jobs through a structure** (`derived`) — structure availability in `building_pirate_haven` (scripted triggers followed) — [`common/buildings/ethic_branch_office_buildings.txt:4016`](../../common/buildings/ethic_branch_office_buildings.txt)
> >   - Civics: [[Civics/civic_crusader_spirit_corporate|Letters of Marque]], [[Civics/civic_pirate_mercenary_enclave|Pirate Enclave]], [[Civics/civic_ruthless_competition|Ruthless Competition]], [[Civics/civic_void_reavers|Void Reavers]]
> >   - Interaction: Provided through **Pirate Haven** (-100 jobs)
> >   - Condition: ((Branch Office **and** (Pirate Empire condition **or** Illegal Criminal condition)) **and** (Overlord: Prev.branch Office Owner **or** (Commercial Pact: Prev.owner **or** In Federation With: Prev.owner **or** Criminal Syndicate **or** [[Civics/civic_ruthless_competition|Ruthless Competition]]) **or** (Fail Text: Trade Pact **and** (Observation Outpost **and** Modifier: Trade Pact))))
> > - **4 civics → [[Jobs/steward_pirate_offworld|Offworld Steward Captain]] · provides jobs through a structure** (`derived`) — structure availability in `building_pirate_haven` (scripted triggers followed) — [`common/buildings/ethic_branch_office_buildings.txt:4004`](../../common/buildings/ethic_branch_office_buildings.txt)
> >   - Civics: [[Civics/civic_crusader_spirit_corporate|Letters of Marque]], [[Civics/civic_pirate_mercenary_enclave|Pirate Enclave]], [[Civics/civic_ruthless_competition|Ruthless Competition]], [[Civics/civic_void_reavers|Void Reavers]]
> >   - Interaction: Provided through **Pirate Haven** (+100 jobs)
> >   - Condition: ((Branch Office **and** (Pirate Empire condition **or** Illegal Criminal condition)) **and** (Overlord: Prev.branch Office Owner **or** (Commercial Pact: Prev.owner **or** In Federation With: Prev.owner **or** Criminal Syndicate **or** [[Civics/civic_ruthless_competition|Ruthless Competition]]) **or** (Fail Text: Trade Pact **and** (Observation Outpost **and** Modifier: Trade Pact))))

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
