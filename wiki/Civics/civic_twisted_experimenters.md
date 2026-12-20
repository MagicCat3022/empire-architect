---
entity_type: "civic"
game_id: "civic_twisted_experimenters"
name: "Experimental Sentencing"
aliases:
  - "Experimental Sentencing"
  - "Twisted Experimenters"
source_type: "vanilla-reference"
job_count: 1
job_variant_count: 0
council_position_count: 1
cover: "[[Assets/Icons/Civics/civic_twisted_experimenters.png]]"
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

# Experimental Sentencing

![[Assets/Icons/Civics/civic_twisted_experimenters.png|112]]

> [!summary] At a glance
> Judicial processing and thirst for knowledge share a single solution in this society. Working in utmost secrecy, researchers conduct harsh experiments on test subjects drawn from the criminal underworld. The occasional fatality is the cost of progress.

## Civic effects

Starts with Experimental Testing situation, which grants technology insight upon completion.
Can construct and starts with: building:building_experimentation_chambers_1.
All non-Machine slaves get access to the Orderlies Slave Job.
Access to Slave Army: Abominations

### Scripted modifiers

- **Crime Experiment Engineer Bonus Workforce:** +10%
- **Refugee Attraction:** -15%

## Job interactions

### [[Jobs/giga_virtual_hell_inmate|Virtual Damned]]

- Costs 3 Energy; Planet effects — Experiment Engineer Production: +5%; Test Subjects Production: +5% — when Twisted Experimenters Empire condition

## Requirements

### Empire availability

- **Ethics:** not Gestalt Consciousness
- **Authority:** not Corporate
- **Civics:** not [[Civics/civic_twisted_experimenters_corporate|Judicial R&D]]

### Selection requirements

- **Ethics**
  - **One of the following must be true:**
    - Authoritarian
    - Fanatic Authoritarian
    - Absolute Authoritarian
    - Xenophobe
    - Fanatic Xenophobe
    - Absolute Xenophobe
- **Civics:** not [[Civics/civic_twisted_experimenters_corporate|Judicial R&D]]
- **Species Archetype:** not Machine

## Council position

### Experimentation Overseer

**Eligible leaders:** Commander, Scientist, Official

**Per Councilor level**

- **Test Subjects Production:** +2%
- **Experimental Testing Test Subjects Death:** `@experimental_testing_test_subject_councilor_death_mult`

_Source: `vanilla:common/governments/councilors/06_shroud_councilors.txt:60-81`_

## Alternate versions

- [[Civics/civic_twisted_experimenters_corporate|Judicial R&D]]

> [!info]- Technical details and source
> **Game ID:** `civic_twisted_experimenters`
>
> **Classification:** Vanilla Reference
>
> **Effective source:** `vanilla:common/governments/civics/00_civics.txt:3999-4044`
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_twisted_experimenters|Experimental Sentencing]] → [[Jobs/giga_virtual_hell_inmate|Virtual Damned]] · changes output or upkeep** (`exact`) — conditional job block `resources.upkeep` via `is_twisted_experimenters_empire` — `Gigastructural Engineering & More (4.6):common/pop_jobs/giga_virtual_jobs.txt:307-315`; conditional job block `triggered_planet_modifier` via `is_twisted_experimenters_empire` — `Gigastructural Engineering & More (4.6):common/pop_jobs/giga_virtual_jobs.txt:334-343`
> >   - Interaction: Costs 3 Energy; Planet effects — Experiment Engineer Production: +5%; Test Subjects Production: +5% — when Twisted Experimenters Empire condition
> >   - Condition: Twisted Experimenters Empire condition

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
