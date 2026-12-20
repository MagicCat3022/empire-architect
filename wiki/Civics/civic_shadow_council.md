---
entity_type: "civic"
game_id: "civic_shadow_council"
name: "Political Trickerism"
aliases:
  - "Political Trickerism"
  - "Shadow Council"
source_type: "vanilla-override"
job_count: 2
job_variant_count: 0
council_position_count: 1
cover: "[[Assets/Icons/Civics/civic_shadow_council.png]]"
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

# Political Trickerism

![[Assets/Icons/Civics/civic_shadow_council.png|112]]

> [!summary] At a glance
> Unbeknownst to its own citizens, this society is actually manipulated from behind the scenes by a secretive shadow council. Appearances must be kept, but the tyranny of the majority should also be guarded against. After all, what if the fools vote for the wrong candidate?

## Civic effects

- Stability per 100 [[Jobs/politician|Politicians]] +2.
- The Executive Retreat Corporate Building generates additional Trade and adds +200 Trader jobs to our Capital.

### Scripted modifiers

- **Election Cost:** -75%
- **Councilor Skill:** +1
- **Intel Decryption:** +1
- **Spy Network Daily Value:** +10%
- **Edicts Cost:** -20%
- **Attunement The Instrument Of Desire:** `@civic_attunement1`

## Job interactions

### [[Jobs/head_commander|High Commander]]

- Planet effects — Stability: +2

### [[Jobs/politician|Politician]]

- Planet effects — Stability: +0.5

## Requirements

### Empire availability

- **Ethics:** not Gestalt Consciousness

### Selection requirements

- **Authority:** not Direct Democracy
- **Ethics:** not Fanatic Libertarian
- **Civics:** not [[Civics/civic_parliamentary_system|Political Pluralism]]

## Council position

### Shadow Councilor

**Eligible leaders:** Commander, Scientist, Official

**Per Councilor level**

- **Category Rulers Upkeep:** -4%

_Source: `vanilla:common/governments/councilors/00_councilors.txt:1058-1074`_

> [!info]- Technical details and source
> **Game ID:** `civic_shadow_council`
>
> **Classification:** Vanilla Override
>
> **Effective source:** `Ethics and Civics Classic:common/governments/civics/EaC_civics.txt:1817-1872`
>
> **Definitions in the playset:** 2 (the file that loads last wins)
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_shadow_council|Political Trickerism]] → [[Jobs/head_commander|High Commander]] · changes output or upkeep** (`exact`) — conditional job block `triggered_planet_modifier` — `Ethics and Civics Classic:common/pop_jobs/ethic_rebuild_jobs.txt:1548-1554`
> >   - Interaction: Planet effects — Stability: +2
> >   - Condition: [[Civics/civic_shadow_council|Political Trickerism]]
> > - **[[Civics/civic_shadow_council|Political Trickerism]] → [[Jobs/politician|Politician]] · changes output or upkeep** (`exact`) — conditional job block `triggered_planet_modifier` — `Ethics and Civics Classic:common/pop_jobs/01_ruler_jobs_EaC.txt:650-655`
> >   - Interaction: Planet effects — Stability: +0.5
> >   - Condition: [[Civics/civic_shadow_council|Political Trickerism]]

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
