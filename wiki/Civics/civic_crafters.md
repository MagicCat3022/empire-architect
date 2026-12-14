---
entity_type: "civic"
game_id: "civic_crafters"
name: "Masterful Crafters"
aliases:
  - "Crafters"
  - "Masterful Crafters"
source_type: "vanilla-override"
job_count: 2
job_variant_count: 2
council_position_count: 0
cover: "[[Assets/Icons/Civics/civic_crafters.png]]"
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

# Masterful Crafters

![[Assets/Icons/Civics/civic_crafters.png|112]]

> [!summary] At a glance
> A penchant for meticulous crafting lies at the heart of this society. Deft appendages and keen sensory organs aid them in creating truly wondrous treasures even in the most basic of trades.

## Civic effects

[[Jobs/artisan|Artisans]] are replaced with [[Jobs/artificer|Artificers]]
[[Jobs/artificer|Artificers turn Minerals into Consumer Goods and Trade]]

## Job interactions

### [[Jobs/artisan|Artisan]]

- Produces +2 Consumer Goods; Produces +2 Trade — when Artificer condition

**Job variants**

- [[Jobs/Variants/artisan--artificer|Artificer]] — replaces [[Jobs/artisan|Artisan]] when Crafter Empire condition
- [[Jobs/Variants/artisan--pearl_crafter|Pearl Crafter]] — replaces [[Jobs/artisan|Artisan]]
  - **All of the following must be true:**
    - Artificer condition
    - Pearl Diver condition

## Requirements

### Empire availability

- **Ethics:** not Gestalt Consciousness
- **Authority:** not Corporate

### Selection requirements

- **Ethics**
  - **One of the following must be true:**
    - Industrialist
    - Fanatic Industrialist
- **Civics:** not [[Civics/civic_corporate_crafters|Mastercraft Inc.]]

> [!info]- Technical details and source
> **Game ID:** `civic_crafters`
>
> **Classification:** Vanilla Override
>
> **Effective source:** [`common/governments/civics/EaC_civics.txt:2858-2904`](../../common/governments/civics/EaC_civics.txt)
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_crafters|Masterful Crafters]] → [[Jobs/artificer|Artificer]] · mentions the job** (`textual`) — localization `civic_tooltip_crafters_effects` — [`localisation/english/replace/ethic_rebuild_l_english.yml:5052`](../../localisation/english/replace/ethic_rebuild_l_english.yml)
> >   - Interaction: Mentions the job
> > - **[[Civics/civic_crafters|Masterful Crafters]] → [[Jobs/artisan|Artisan]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` via `artisan_is_artificer_trigger`, `is_crafter_empire` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:2608-2614`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Produces +2 Consumer Goods; Produces +2 Trade — when Artificer condition
> >   - Condition: Artificer condition
> > - **[[Civics/civic_crafters|Masterful Crafters]] → [[Jobs/Variants/artisan--artificer|Artificer]] · is part of the variant condition** (`exact`) — swap trigger via `artisan_is_artificer_trigger`, `is_crafter_empire` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:2545-2553`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Part of the activation condition: Crafter Empire condition
> >   - Condition: Crafter Empire condition
> > - **[[Civics/civic_crafters|Masterful Crafters]] → [[Jobs/Variants/artisan--pearl_crafter|Pearl Crafter]] · is part of the variant condition** (`exact`) — swap trigger via `artisan_is_artificer_trigger`, `artisan_is_pearl_diver_trigger`, `is_anglers_empire`, `is_crafter_empire`, `is_wet` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:2564-2574`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Part of the activation condition: (Artificer condition **and** Pearl Diver condition)
> >   - Condition: (Artificer condition **and** Pearl Diver condition)

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
