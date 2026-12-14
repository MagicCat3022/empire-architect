---
entity_type: "civic"
game_id: "civic_efficient_bureaucracy"
name: "Efficient Bureaucracy"
aliases:
  - "Efficient Bureaucracy"
source_type: "vanilla-override"
job_count: 2
job_variant_count: 0
council_position_count: 0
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

[[Jobs/bureaucrat|Bureaucrats]] and Priests provide Edict Fund scaling with their Unity production.

### Scripted modifiers

- **Empire Size Colonies:** -20%
- **Edicts Upkeep:** -15%
- **Decisions Cost:** -15%
- **Decision Enact Speed:** +25%
- **Attunement The Instrument Of Desire:** `@civic_attunement1`

## Job interactions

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

> [!info]- Technical details and source
> **Game ID:** `civic_efficient_bureaucracy`
>
> **Classification:** Vanilla Override
>
> **Effective source:** [`common/governments/civics/EaC_civics.txt:1996-2042`](../../common/governments/civics/EaC_civics.txt)
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_efficient_bureaucracy|Efficient Bureaucracy]] → [[Jobs/bureaucrat|Bureaucrat]] · mentions the job** (`textual`) — localization `civic_tooltip_efficient_bureaucracy_effects` — `vanilla:localisation/english/main_2_l_english.yml:5634`
> >   - Interaction: Mentions the job
> > - **[[Civics/civic_efficient_bureaucracy|Efficient Bureaucracy]] → [[Jobs/unifier|Unification Officer]] · changes output or upkeep** (`exact`) — conditional job block `triggered_country_modifier` — [`common/pop_jobs/PrimPlayer_primitive_jobs.txt:506-512`](../../common/pop_jobs/PrimPlayer_primitive_jobs.txt)
> >   - Interaction: Empire effects — Edict Fund: +2 (scales with Unifier Unity output modifiers)
> >   - Condition: [[Civics/civic_efficient_bureaucracy|Efficient Bureaucracy]]

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
