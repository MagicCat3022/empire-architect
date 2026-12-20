---
entity_type: "civic"
game_id: "civic_twisted_experimenters_corporate"
name: "Judicial R&D"
aliases:
  - "Judicial R&D"
  - "Twisted Experimenters Corporate"
source_type: "vanilla-override"
job_count: 2
job_variant_count: 0
council_position_count: 1
cover: "[[Assets/Icons/Civics/civic_twisted_experimenters_corporate.png]]"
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

# Judicial R&D

![[Assets/Icons/Civics/civic_twisted_experimenters_corporate.png|112]]

> [!summary] At a glance
> This society has actioned an exciting initiative to reduce judicial inefficiencies while maximizing scientific innovation. Problematic citizens are reassigned to experimental research projects, undergoing rigorous testing to achieve technological breakthroughs. Fatality metrics are maintained within projected expectations.

## Civic effects

Starts with Experimental Testing situation, which grants technology insight upon completion.
Can construct and starts with: building:building_experimentation_chambers_1.
Can construct Experimentation Offices Corporate Building.
All non-Machine slaves get access to the Orderlies Slave Job.
Access to Slave Army: Abominations

### Scripted modifiers

- **Refugee Attraction:** -15%

## Job interactions

### [[Jobs/corrupt_researcher|Corrupt Researcher]]

- Provided through **Unregulated Research Labs** (+100 jobs)

### [[Jobs/giga_virtual_hell_inmate|Virtual Damned]]

- Costs 3 Energy; Planet effects — Experiment Engineer Production: +5%; Test Subjects Production: +5% — when Twisted Experimenters Empire condition

## Requirements

### Empire availability

- **Ethics:** not Gestalt Consciousness
- **Civics:** not [[Civics/civic_twisted_experimenters|Experimental Sentencing]]

### Selection requirements

- **Ethics**
  - **All of the following must be true:**
    - **One of the following must be true:**
      - Authoritarian
      - Fanatic Authoritarian
      - Xenophobe
      - Fanatic Xenophobe
    - **One of the following must be true:**
      - Competitive
      - Fanatic Competitive
- **Civics:** not [[Civics/civic_natural_design|Natural Design]]
- **Species Archetype:** not Machine

## Council position

### Test Marketer

**Eligible leaders:** Commander, Scientist, Official

**Per Councilor level**

- **Test Subjects Production:** +2%
- **Experimental Testing Test Subjects Death:** `@experimental_testing_test_subject_councilor_death_mult`

_Source: `vanilla:common/governments/councilors/06_shroud_councilors.txt:219-240`_

## Alternate versions

- [[Civics/civic_twisted_experimenters|Experimental Sentencing]]

> [!info]- Technical details and source
> **Game ID:** `civic_twisted_experimenters_corporate`
>
> **Classification:** Vanilla Override
>
> **Effective source:** `Ethics and Civics Classic:common/governments/civics/EaC_civics.txt:2341-2393`
>
> **Definitions in the playset:** 2 (the file that loads last wins)
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_twisted_experimenters_corporate|Judicial R&D]] → [[Jobs/corrupt_researcher|Corrupt Researcher]] · provides jobs through a structure** (`derived`) — structure availability in `building_unregulated_research_labs` — `Ethics and Civics Classic:common/buildings/expanded_branch_office_buildings.txt:400`
> >   - Interaction: Provided through **Unregulated Research Labs** (+100 jobs)
> >   - Condition: (Branch Office **and** (([[Civics/civic_twisted_experimenters_corporate|Judicial R&D]] **or** [[Civics/civic_augmentation_bazaars|Augmentation Bazaars]]) **and** (Criminal Syndicate **or** [[Civics/civic_ruthless_competition|Ruthless Competition]])) **and** (Fail Text: Requires Planetary Capital on colony. **and** (Planetary Capital **or** System Capital-Complex **or** Imperial Palace)))
> > - **[[Civics/civic_twisted_experimenters_corporate|Judicial R&D]] → [[Jobs/giga_virtual_hell_inmate|Virtual Damned]] · changes output or upkeep** (`exact`) — conditional job block `resources.upkeep` via `is_twisted_experimenters_empire` — `Gigastructural Engineering & More (4.6):common/pop_jobs/giga_virtual_jobs.txt:307-315`; conditional job block `triggered_planet_modifier` via `is_twisted_experimenters_empire` — `Gigastructural Engineering & More (4.6):common/pop_jobs/giga_virtual_jobs.txt:334-343`
> >   - Interaction: Costs 3 Energy; Planet effects — Experiment Engineer Production: +5%; Test Subjects Production: +5% — when Twisted Experimenters Empire condition
> >   - Condition: Twisted Experimenters Empire condition

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
