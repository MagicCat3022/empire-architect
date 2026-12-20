---
entity_type: "civic"
game_id: "civic_galactic_sovereign_megacorp"
name: "Corporate Sovereign"
aliases:
  - "Corporate Sovereign"
  - "Galactic Sovereign Megacorp"
source_type: "vanilla-reference"
job_count: 3
job_variant_count: 1
council_position_count: 1
cover: "[[Assets/Icons/Civics/civic_galactic_sovereign_megacorp.png]]"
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

# Corporate Sovereign

![[Assets/Icons/Civics/civic_galactic_sovereign_megacorp.png|112]]

> [!summary] At a glance
> This Megacorporation has achieved mastery over much of the galaxy, serving as the current corporate rulers of the Galactic Imperium.

## Civic effects

### Scripted modifiers

- **Civics Influence Production:** +6
- **Diplo Weight:** +40%
- **Envoys:** +1

## Job interactions

### [[Jobs/bureaucrat|Bureaucrat]]

- Provided through **Temple of Prosperity** (+200 jobs)

### [[Jobs/gladiator|Gladiator]]

- Provided through **Neo-Colosseum** (+100 jobs)
- Provided through **Neo-Colosseum** (+200 jobs)

### [[Jobs/politician|Politician]]

- Produces +4 Trade — when Executive condition

**Job variants**

- [[Jobs/Variants/politician--executive|Executive]] — replaces [[Jobs/politician|Politician]] when Has Corporate Government condition

## Requirements

### Empire availability

- **Civics:** [[Civics/civic_galactic_sovereign_megacorp|Corporate Sovereign]]

## Council position

### Watcher of the Imperium

**Eligible leaders:** Commander

**Per Councilor level**

- **Base Country Intel:** +2.5
- **Spy Network Daily Value:** +2%

_Source: `vanilla:common/governments/councilors/00_councilors.txt:1857-1870`_

> [!info]- Technical details and source
> **Game ID:** `civic_galactic_sovereign_megacorp`
>
> **Classification:** Vanilla Reference
>
> **Effective source:** `vanilla:common/governments/civics/01_special_civics.txt:632-647`
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_galactic_sovereign_megacorp|Corporate Sovereign]] → [[Jobs/bureaucrat|Bureaucrat]] · provides jobs through a structure** (`derived`) — structure availability in `building_temple_of_prosperity` (scripted triggers followed) — `Ethics and Civics Classic:common/buildings/ethic_branch_office_buildings.txt:5542`
> >   - Interaction: Provided through **Temple of Prosperity** (+200 jobs)
> >   - Condition: (Branch Office **and** ([[Civics/civic_gospel_of_the_masses|Gospel of the Masses]] **and** Legit Or Legal Criminal condition))
> > - **[[Civics/civic_galactic_sovereign_megacorp|Corporate Sovereign]] → [[Jobs/gladiator|Gladiator]] · provides jobs through a structure** (`derived`) — structure availability in `building_colosseum_branch` (scripted triggers followed) — `Ethics and Civics Classic:common/buildings/ethic_branch_office_buildings.txt:3032`
> >   - Interaction: Provided through **Neo-Colosseum** (+100 jobs)
> >   - Condition: (Branch Office **and** (Legit Or Legal Criminal condition **and** (Policy Flag: Allowed **and** Militarist condition)) **and** (Overlord: Prev.branch Office Owner **or** (Commercial Pact: Prev.owner **or** In Federation With: Prev.owner **or** Criminal Syndicate) **or** (Fail Text: Trade Pact **and** (Observation Outpost **and** Modifier: Trade Pact))) **and** Megacorp condition **and** Policy Flag: Allowed **and** Militarist condition)
> > - **[[Civics/civic_galactic_sovereign_megacorp|Corporate Sovereign]] → [[Jobs/gladiator|Gladiator]] · provides jobs through a structure** (`derived`) — structure availability in `building_colosseum_branch` (scripted triggers followed) — `Ethics and Civics Classic:common/buildings/ethic_branch_office_buildings.txt:3018`
> >   - Interaction: Provided through **Neo-Colosseum** (+200 jobs)
> >   - Condition: (Branch Office **and** (Legit Or Legal Criminal condition **and** (Policy Flag: Allowed **and** Militarist condition)) **and** (Overlord: Prev.branch Office Owner **or** (Commercial Pact: Prev.owner **or** In Federation With: Prev.owner **or** Criminal Syndicate) **or** (Fail Text: Trade Pact **and** (Observation Outpost **and** Modifier: Trade Pact))) **and** Megacorp condition **and** Policy Flag: Allowed **and** Militarist condition)
> > - **[[Civics/civic_galactic_sovereign_megacorp|Corporate Sovereign]] → [[Jobs/politician|Politician]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` via `has_corporate_government`, `is_megacorp`, `politician_is_executive` — `Ethics and Civics Classic:common/pop_jobs/01_ruler_jobs_EaC.txt:330-335`
> >   - Interaction: Produces +4 Trade — when Executive condition
> >   - Condition: Executive condition
> > - **[[Civics/civic_galactic_sovereign_megacorp|Corporate Sovereign]] → [[Jobs/Variants/politician--executive|Executive]] · is part of the variant condition** (`exact`) — swap trigger via `has_corporate_government`, `is_megacorp`, `politician_is_executive` — `Ethics and Civics Classic:common/pop_jobs/01_ruler_jobs_EaC.txt:13-21`
> >   - Interaction: Part of the activation condition: Has Corporate Government condition
> >   - Condition: Has Corporate Government condition

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
