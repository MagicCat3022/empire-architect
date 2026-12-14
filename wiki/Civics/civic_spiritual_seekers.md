---
entity_type: "civic"
game_id: "civic_spiritual_seekers"
name: "Spiritual Seekers"
aliases:
  - "Spiritual Seekers"
source_type: "mod-new"
job_count: 5
job_variant_count: 3
council_position_count: 1
cover: "[[Assets/Icons/Civics/civic_spiritual_seekers.png]]"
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

# Spiritual Seekers

![[Assets/Icons/Civics/civic_spiritual_seekers.png|112]]

> [!summary] At a glance
> The people of this society are primarily concerned with the matters of psychological and spiritual self-development and searching for inner peace.

## Civic effects

- [[Jobs/civilian|Civilians]] are converted into [[Jobs/transcend|Transcendants]] Jobs, which produce small amounts of Unity, Research, as well as increasing Edict Fund and reducing Crime.
- Has an increased chance to pick up the Psionic Theory research option.

Can be combined with:
- Pleasure Seekers
- Knights of the Toxic God
- The Temple of Prosperity Corporate Building generates additional Trade and adds +200 Trader jobs to our Capital.

### Scripted modifiers

- **Citizen Happiness:** +0.1
- **Category Psionics Research Speed:** +75%
- **Rivalries Influence Production:** -75%

## Job interactions

### [[Jobs/civilian|Civilian]]

- Produces +0.3 Unity; Produces +0.1 Society Research; Produces +0.1 Physics Research; Produces +0.05 Engineering Research; Costs 0.5 Energy; Planet effects — Crime: -1; Empire effects — Edict Fund: +0.75 — when Spiritual Seeker Empire condition

**Job variants**

- [[Jobs/Variants/civilian--transcend_hedonist_tourist|Transcend Hedonist Tourist]] — replaces [[Jobs/civilian|Civilian]]
  - **All of the following must be true:**
    - [[Civics/civic_spiritual_seekers|Spiritual Seekers]]
    - (Modifier: Resort World **or** Modifier: Resort World Branch Office **or** Modifier: Forever Cruise Port of Call)
- [[Jobs/Variants/civilian--transcend|Transcendant]] — replaces [[Jobs/civilian|Civilian]] when [[Civics/civic_spiritual_seekers|Spiritual Seekers]]
- [[Jobs/Variants/civilian--transcend_hedonist|Transcendant Hedonist]] — replaces [[Jobs/civilian|Civilian]]
  - **All of the following must be true:**
    - Spiritual Seeker Empire condition
    - Pleasure Seeker Empire condition

### [[Jobs/peasant|Peasant]]

- Produces +0.75 Unity; Produces +0.5 Society Research; Produces +0.5 Physics Research; Produces +0.25 Engineering Research; Costs 0.5 Energy; Planet effects — Crime: -1; Empire effects — Edict Fund: +1.25 — when Spiritual Seeker Empire condition
- Produces +0.3 Unity; Produces +0.1 Society Research; Produces +0.1 Physics Research; Produces +0.05 Engineering Research; Costs 0.5 Energy; Planet effects — Crime: -1; Empire effects — Edict Fund: +0.75 — when Spiritual Seeker Empire condition

### [[Jobs/squire|Squire]]

- Produces +0.5 Unity; Planet effects — Knight Bonus Workforce: +1.25%; Knight Commander Bonus Workforce: +1.25%

## Requirements

### Empire availability

- **Ethics:** not Gestalt Consciousness

### Selection requirements

- **Ethics**
  - **All of the following must be true:**
    - **One of the following must be true:**
      - Spiritualist
      - Fanatic Spiritualist
    - **One of the following must be true:**
      - Pacifist
      - Fanatic Pacifist

## Council position

### High Seer

**Eligible leaders:** Official, Commander, Scientist

**Per Councilor level**

- **Tradition Cost Empire Size:** -1%
- **Edicts Unity Cost:** -1%

_Source: [`common/governments/councilors/00_ethics_rebuild_councilors.txt:736-753`](../../common/governments/councilors/00_ethics_rebuild_councilors.txt)_

> [!info]- Technical details and source
> **Game ID:** `civic_spiritual_seekers`
>
> **Classification:** Mod New
>
> **Effective source:** [`common/governments/civics/EaC_civics.txt:5442-5469`](../../common/governments/civics/EaC_civics.txt)
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_spiritual_seekers|Spiritual Seekers]] → [[Jobs/civilian|Civilian]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` via `is_spiritual_seeker_empire` — [`common/pop_jobs/ethic_rebuild_jobs.txt:544-554`](../../common/pop_jobs/ethic_rebuild_jobs.txt); conditional job block `resources.upkeep` via `is_spiritual_seeker_empire` — [`common/pop_jobs/ethic_rebuild_jobs.txt:557-564`](../../common/pop_jobs/ethic_rebuild_jobs.txt); conditional job block `triggered_planet_modifier` via `is_spiritual_seeker_empire` — [`common/pop_jobs/ethic_rebuild_jobs.txt:590-597`](../../common/pop_jobs/ethic_rebuild_jobs.txt); conditional job block `triggered_country_modifier` via `is_spiritual_seeker_empire` — [`common/pop_jobs/ethic_rebuild_jobs.txt:598-605`](../../common/pop_jobs/ethic_rebuild_jobs.txt)
> >   - Interaction: Produces +0.3 Unity; Produces +0.1 Society Research; Produces +0.1 Physics Research; Produces +0.05 Engineering Research; Costs 0.5 Energy; Planet effects — Crime: -1; Empire effects — Edict Fund: +0.75 — when Spiritual Seeker Empire condition
> >   - Condition: Spiritual Seeker Empire condition
> > - **[[Civics/civic_spiritual_seekers|Spiritual Seekers]] → [[Jobs/peasant|Peasant]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` via `is_spiritual_seeker_empire` — [`common/pop_jobs/PrimPlayer_primitive_jobs.txt:840-850`](../../common/pop_jobs/PrimPlayer_primitive_jobs.txt); conditional job block `resources.upkeep` via `is_spiritual_seeker_empire` — [`common/pop_jobs/PrimPlayer_primitive_jobs.txt:851-858`](../../common/pop_jobs/PrimPlayer_primitive_jobs.txt); conditional job block `triggered_planet_modifier` via `is_spiritual_seeker_empire` — [`common/pop_jobs/PrimPlayer_primitive_jobs.txt:913-920`](../../common/pop_jobs/PrimPlayer_primitive_jobs.txt); conditional job block `triggered_country_modifier` via `is_spiritual_seeker_empire` — [`common/pop_jobs/PrimPlayer_primitive_jobs.txt:922-929`](../../common/pop_jobs/PrimPlayer_primitive_jobs.txt)
> >   - Interaction: Produces +0.75 Unity; Produces +0.5 Society Research; Produces +0.5 Physics Research; Produces +0.25 Engineering Research; Costs 0.5 Energy; Planet effects — Crime: -1; Empire effects — Edict Fund: +1.25 — when Spiritual Seeker Empire condition
> >   - Condition: Spiritual Seeker Empire condition
> > - **[[Civics/civic_spiritual_seekers|Spiritual Seekers]] → [[Jobs/peasant_lithoid|Peasant]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` via `is_spiritual_seeker_empire` — [`common/pop_jobs/PrimPlayer_primitive_jobs.txt:991-1001`](../../common/pop_jobs/PrimPlayer_primitive_jobs.txt); conditional job block `resources.upkeep` via `is_spiritual_seeker_empire` — [`common/pop_jobs/PrimPlayer_primitive_jobs.txt:1002-1009`](../../common/pop_jobs/PrimPlayer_primitive_jobs.txt); conditional job block `triggered_planet_modifier` via `is_spiritual_seeker_empire` — [`common/pop_jobs/PrimPlayer_primitive_jobs.txt:1064-1071`](../../common/pop_jobs/PrimPlayer_primitive_jobs.txt); conditional job block `triggered_country_modifier` via `is_spiritual_seeker_empire` — [`common/pop_jobs/PrimPlayer_primitive_jobs.txt:1073-1080`](../../common/pop_jobs/PrimPlayer_primitive_jobs.txt)
> >   - Interaction: Produces +0.3 Unity; Produces +0.1 Society Research; Produces +0.1 Physics Research; Produces +0.05 Engineering Research; Costs 0.5 Energy; Planet effects — Crime: -1; Empire effects — Edict Fund: +0.75 — when Spiritual Seeker Empire condition
> >   - Condition: Spiritual Seeker Empire condition
> > - **[[Civics/civic_spiritual_seekers|Spiritual Seekers]] → [[Jobs/squire|Squire]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` — [`common/pop_jobs/03_worker_jobs_EaC.txt:709-716`](../../common/pop_jobs/03_worker_jobs_EaC.txt); conditional job block `triggered_planet_modifier` — [`common/pop_jobs/03_worker_jobs_EaC.txt:722-730`](../../common/pop_jobs/03_worker_jobs_EaC.txt)
> >   - Interaction: Produces +0.5 Unity; Planet effects — Knight Bonus Workforce: +1.25%; Knight Commander Bonus Workforce: +1.25%
> >   - Condition: [[Civics/civic_spiritual_seekers|Spiritual Seekers]]
> > - **[[Civics/civic_spiritual_seekers|Spiritual Seekers]] → [[Jobs/transcend|Transcendant]] · mentions the job** (`textual`) — localization `civic_tooltip_spiritual_seekers_effects` — [`localisation/english/replace/ethic_rebuild_l_english.yml:3527`](../../localisation/english/replace/ethic_rebuild_l_english.yml)
> >   - Interaction: Mentions the job
> > - **[[Civics/civic_spiritual_seekers|Spiritual Seekers]] → [[Jobs/Variants/civilian--transcend|Transcendant]] · is part of the variant condition** (`exact`) — swap trigger via `is_spiritual_seeker_empire` — [`common/pop_jobs/ethic_rebuild_jobs.txt:451-463`](../../common/pop_jobs/ethic_rebuild_jobs.txt)
> >   - Interaction: Part of the activation condition: [[Civics/civic_spiritual_seekers|Spiritual Seekers]]
> >   - Condition: [[Civics/civic_spiritual_seekers|Spiritual Seekers]]
> > - **[[Civics/civic_spiritual_seekers|Spiritual Seekers]] → [[Jobs/Variants/civilian--transcend_hedonist|Transcendant Hedonist]] · is part of the variant condition** (`exact`) — swap trigger via `is_pleasure_seeker_empire`, `is_spiritual_seeker_empire` — [`common/pop_jobs/ethic_rebuild_jobs.txt:465-478`](../../common/pop_jobs/ethic_rebuild_jobs.txt)
> >   - Interaction: Part of the activation condition: (Spiritual Seeker Empire condition **and** Pleasure Seeker Empire condition)
> >   - Condition: (Spiritual Seeker Empire condition **and** Pleasure Seeker Empire condition)
> > - **[[Civics/civic_spiritual_seekers|Spiritual Seekers]] → [[Jobs/Variants/civilian--transcend_hedonist_tourist|Transcend Hedonist Tourist]] · is part of the variant condition** (`exact`) — swap trigger via `is_spiritual_seeker_empire` — [`common/pop_jobs/ethic_rebuild_jobs.txt:491-508`](../../common/pop_jobs/ethic_rebuild_jobs.txt)
> >   - Interaction: Part of the activation condition: ([[Civics/civic_spiritual_seekers|Spiritual Seekers]] **and** (Modifier: Resort World **or** Modifier: Resort World Branch Office **or** Modifier: Forever Cruise Port of Call))
> >   - Condition: ([[Civics/civic_spiritual_seekers|Spiritual Seekers]] **and** (Modifier: Resort World **or** Modifier: Resort World Branch Office **or** Modifier: Forever Cruise Port of Call))

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
