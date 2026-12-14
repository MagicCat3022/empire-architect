---
entity_type: "job"
game_id: "commandante_pirate_offworld"
name: "Offworld Pirate Captain"
aliases:
  - "Commandante Pirate Offworld"
  - "Offworld Pirate Captain"
source_type: "mod-new"
category: "ruler"
related_civic_count: 6
variant_count: 0
cover: "[[Assets/Icons/Jobs/commandante_pirate_offworld.png]]"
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

# Offworld Pirate Captain

![[Assets/Icons/Jobs/commandante_pirate_offworld.png|112]]

> [!summary] Ruler job
> An Offworld Pirate Captain acts as an unconventional planetary governor, establishing a unique order on worlds within other empires. They integrate their networks and illegal gains into the local economy, resulting in effective and mutually beneficial development.

## Job effects

[[Jobs/commandante_pirate_offworld|Offworld Pirate Captains]] increase Empire's Naval Capacity, spawn Defense Armies, increase planetary Stability, reduce damage from Bombardment and produce small amount of Amenities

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
  - **Orbital Bombardment Damage:** -0.1
  - **Stability:** +3
  - **Defense Armies:** +1
  - **Government Ethic Attraction:** -0.015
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
>   - Provided through **Private Security Company** (+100 jobs)
> - [[Civics/civic_void_reavers|Void Reavers]]
>   - Provided through **Pirate Haven** (-100 jobs)
>   - Provided through **Pirate Haven** (+100 jobs)

## Job variants

_No job swap variants._

> [!info]- Technical details and source
> **Game ID:** `commandante_pirate_offworld`
>
> **Classification:** Mod New
>
> **Effective source:** [`common/pop_jobs/01_ruler_jobs_EaC.txt:953-1079`](../../common/pop_jobs/01_ruler_jobs_EaC.txt)
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_byzantine_bureaucracy|Complex Bureaucracy]] → [[Jobs/commandante_pirate_offworld|Offworld Pirate Captain]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` — [`common/pop_jobs/01_ruler_jobs_EaC.txt:991-997`](../../common/pop_jobs/01_ruler_jobs_EaC.txt); conditional job block `triggered_country_modifier` — [`common/pop_jobs/01_ruler_jobs_EaC.txt:1039-1047`](../../common/pop_jobs/01_ruler_jobs_EaC.txt)
> >   - Interaction: Produces +1 Unity; Empire effects — Empire Size Pops: -0.5%
> >   - Condition: [[Civics/civic_byzantine_bureaucracy|Complex Bureaucracy]]
> > - **[[Civics/civic_citizen_service|Stratocratic Republic]] → [[Jobs/commandante_pirate_offworld|Offworld Pirate Captain]] · changes Pop priority** (`exact`) — conditional job block `weight.modifier` — [`common/pop_jobs/01_ruler_jobs_EaC.txt:1056-1059`](../../common/pop_jobs/01_ruler_jobs_EaC.txt)
> >   - Interaction: Pop priority scales with Job Amenities modifiers
> >   - Condition: [[Civics/civic_citizen_service|Stratocratic Republic]]
> > - **[[Civics/civic_citizen_service|Stratocratic Republic]] → [[Jobs/commandante_pirate_offworld|Offworld Pirate Captain]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` — [`common/pop_jobs/01_ruler_jobs_EaC.txt:984-990`](../../common/pop_jobs/01_ruler_jobs_EaC.txt); conditional job block `triggered_planet_modifier` — [`common/pop_jobs/01_ruler_jobs_EaC.txt:1030-1037`](../../common/pop_jobs/01_ruler_jobs_EaC.txt)
> >   - Interaction: Produces +1 Unity; Planet effects — Amenities: +300 (scales with Job Amenities modifiers)
> >   - Condition: [[Civics/civic_citizen_service|Stratocratic Republic]]
> > - **4 civics → [[Jobs/commandante_pirate_offworld|Offworld Pirate Captain]] · provides jobs through a structure** (`derived`) — structure availability in `building_pirate_haven` (scripted triggers followed) — [`common/buildings/ethic_branch_office_buildings.txt:3992`](../../common/buildings/ethic_branch_office_buildings.txt)
> >   - Civics: [[Civics/civic_crusader_spirit_corporate|Letters of Marque]], [[Civics/civic_pirate_mercenary_enclave|Pirate Enclave]], [[Civics/civic_ruthless_competition|Ruthless Competition]], [[Civics/civic_void_reavers|Void Reavers]]
> >   - Interaction: Provided through **Pirate Haven** (-100 jobs)
> >   - Condition: ((Branch Office **and** (Pirate Empire condition **or** Illegal Criminal condition)) **and** (Overlord: Prev.branch Office Owner **or** (Commercial Pact: Prev.owner **or** In Federation With: Prev.owner **or** Criminal Syndicate **or** [[Civics/civic_ruthless_competition|Ruthless Competition]]) **or** (Fail Text: Trade Pact **and** (Observation Outpost **and** Modifier: Trade Pact))))
> > - **4 civics → [[Jobs/commandante_pirate_offworld|Offworld Pirate Captain]] · provides jobs through a structure** (`derived`) — structure availability in `building_pirate_haven` (scripted triggers followed) — [`common/buildings/ethic_branch_office_buildings.txt:3981`](../../common/buildings/ethic_branch_office_buildings.txt)
> >   - Civics: [[Civics/civic_crusader_spirit_corporate|Letters of Marque]], [[Civics/civic_pirate_mercenary_enclave|Pirate Enclave]], [[Civics/civic_ruthless_competition|Ruthless Competition]], [[Civics/civic_void_reavers|Void Reavers]]
> >   - Interaction: Provided through **Pirate Haven** (+100 jobs)
> >   - Condition: ((Branch Office **and** (Pirate Empire condition **or** Illegal Criminal condition)) **and** (Overlord: Prev.branch Office Owner **or** (Commercial Pact: Prev.owner **or** In Federation With: Prev.owner **or** Criminal Syndicate **or** [[Civics/civic_ruthless_competition|Ruthless Competition]]) **or** (Fail Text: Trade Pact **and** (Observation Outpost **and** Modifier: Trade Pact))))
> > - **[[Civics/civic_ruthless_competition|Ruthless Competition]] → [[Jobs/commandante_pirate_offworld|Offworld Pirate Captain]] · provides jobs through a structure** (`derived`) — structure availability in `building_private_security` — [`common/buildings/ethic_branch_office_buildings.txt:2786`](../../common/buildings/ethic_branch_office_buildings.txt)
> >   - Interaction: Provided through **Private Security Company** (+100 jobs)
> >   - Condition: (Branch Office **and** (Overlord: Prev.branch Office Owner **or** (Commercial Pact: Prev.owner **or** In Federation With: Prev.owner **or** Criminal Syndicate **or** [[Civics/civic_ruthless_competition|Ruthless Competition]]) **or** (Fail Text: Trade Pact **and** (Observation Outpost **and** Modifier: Trade Pact))))

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
