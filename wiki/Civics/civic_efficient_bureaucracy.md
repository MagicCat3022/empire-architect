---
entity_type: "civic"
game_id: "civic_efficient_bureaucracy"
name: "Efficient Bureaucracy"
aliases:
  - "Efficient Bureaucracy"
source_type: "vanilla-override"
job_count: 3
job_variant_count: 0
council_position_count: 1
cover: "[[Assets/Icons/Civics/civic_efficient_bureaucracy.png]]"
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

# Efficient Bureaucracy

![[Assets/Icons/Civics/civic_efficient_bureaucracy.png|112]]

> [!summary] At a glance
> This society is renowned for its efficiency. Not only do the mag-trains run on time, but the colossal bureaucratic apparatus required to run an interstellar nation has been greatly streamlined.

## Civic effects

- Bureaucrats provide Edict Fund scaling with their Unity production.

### Scripted modifiers

- **Empire Size Colonies:** -20%
- **Edicts Upkeep:** -15%
- **Decisions Cost:** -15%
- **Decision Enact Speed:** +25%
- **Attunement The Instrument Of Desire:** `@civic_attunement1`

## Job interactions

### [[Jobs/giga_shroud_conduit_worker|Shroud Conduit Technician]]

- Empire effects — Edict Fund: +2 (scales with Bureaucrat Unity output modifiers)

### [[Jobs/unifier|Unification Officer]]

- Empire effects — Edict Fund: +2 (scales with Unifier Unity output modifiers)

> [!info]- Description-only job references (1)
> - [[Jobs/bureaucrat|Bureaucrat]]

## Requirements

### Empire availability

- **Ethics:** not Gestalt Consciousness
- **Authority:** not Corporate

### Selection requirements

- **Civics:** not [[Civics/civic_byzantine_bureaucracy|Complex Bureaucracy]]
- **Ethics:** not Fanatic Authoritarian

## Council position

### Superintendent

**Eligible leaders:** Official

**Per Councilor level**

- **Bureaucrats Production:** +2%

_Source: `vanilla:common/governments/councilors/00_councilors.txt:684-696`_

> [!info]- Technical details and source
> **Game ID:** `civic_efficient_bureaucracy`
>
> **Classification:** Vanilla Override
>
> **Effective source:** `Ethics and Civics Classic:common/governments/civics/EaC_civics.txt:1996-2042`
>
> **Definitions in the playset:** 2 (the file that loads last wins)
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_efficient_bureaucracy|Efficient Bureaucracy]] → [[Jobs/bureaucrat|Bureaucrat]] · mentions the job** (`textual`) — localization `civic_tooltip_efficient_bureaucracy_effects` — `Ethics and Civics Classic:localisation/english/replace/ethic_rebuild_l_english.yml:4395`
> >   - Interaction: Mentions the job
> > - **[[Civics/civic_efficient_bureaucracy|Efficient Bureaucracy]] → [[Jobs/giga_shroud_conduit_worker|Shroud Conduit Technician]] · changes output or upkeep** (`exact`) — conditional job block `triggered_country_modifier` — `Gigastructural Engineering & More (4.6):common/pop_jobs/giga_jobs.txt:217-224`
> >   - Interaction: Empire effects — Edict Fund: +2 (scales with Bureaucrat Unity output modifiers)
> >   - Condition: [[Civics/civic_efficient_bureaucracy|Efficient Bureaucracy]]
> > - **[[Civics/civic_efficient_bureaucracy|Efficient Bureaucracy]] → [[Jobs/unifier|Unification Officer]] · changes output or upkeep** (`exact`) — conditional job block `triggered_country_modifier` — `Ethics and Civics Classic:common/pop_jobs/PrimPlayer_primitive_jobs.txt:506-512`
> >   - Interaction: Empire effects — Edict Fund: +2 (scales with Unifier Unity output modifiers)
> >   - Condition: [[Civics/civic_efficient_bureaucracy|Efficient Bureaucracy]]

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
