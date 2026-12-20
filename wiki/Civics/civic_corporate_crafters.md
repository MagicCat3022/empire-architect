---
entity_type: "civic"
game_id: "civic_corporate_crafters"
name: "Mastercraft Inc."
aliases:
  - "Corporate Crafters"
  - "Mastercraft Inc."
source_type: "vanilla-override"
job_count: 3
job_variant_count: 2
council_position_count: 1
cover: "[[Assets/Icons/Civics/civic_corporate_crafters.png]]"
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

# Mastercraft Inc.

![[Assets/Icons/Civics/civic_corporate_crafters.png|112]]

> [!summary] At a glance
> This megacorporation has focused its production pipeline solely on goods of the highest quality and profit margins, creating and marketing stunning products with artistry and craft.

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

### [[Jobs/corrupt_manager|Corrupt Manager]]

- Provided through **Unregulated Factories** (+100 jobs)

## Requirements

### Empire availability

- **One of the following must be true:**
  - Corporate
  - [[Civics/civic_galactic_sovereign_megacorp|Corporate Sovereign]]

### Selection requirements

- **Ethics**
  - **One of the following must be true:**
    - Industrialist
    - Fanatic Industrialist
- **Civics:** not [[Civics/civic_crafters|Masterful Crafters]]

## Council position

### Master Crafter

**Eligible leaders:** Official

**Per Councilor level**

- **Ship Armor:** +1%

_Source: `vanilla:common/governments/councilors/00_councilors.txt:1410-1422`_

> [!info]- Technical details and source
> **Game ID:** `civic_corporate_crafters`
>
> **Classification:** Vanilla Override
>
> **Effective source:** `Ethics and Civics Classic:common/governments/civics/EaC_civics.txt:8113-8169`
>
> **Definitions in the playset:** 2 (the file that loads last wins)
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_corporate_crafters|Mastercraft Inc.]] → [[Jobs/artificer|Artificer]] · mentions the job** (`textual`) — localization `civic_tooltip_crafters_effects` — `Ethics and Civics Classic:localisation/english/replace/ethic_rebuild_l_english.yml:5052`
> >   - Interaction: Mentions the job
> > - **[[Civics/civic_corporate_crafters|Mastercraft Inc.]] → [[Jobs/artisan|Artisan]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` via `artisan_is_artificer_trigger`, `is_crafter_empire` — `Ethics and Civics Classic:common/pop_jobs/02_specialist_jobs_EaC.txt:2607-2613`
> >   - Interaction: Produces +2 Consumer Goods; Produces +2 Trade — when Artificer condition
> >   - Condition: Artificer condition
> > - **[[Civics/civic_corporate_crafters|Mastercraft Inc.]] → [[Jobs/corrupt_manager|Corrupt Manager]] · provides jobs through a structure** (`derived`) — structure availability in `building_unregulated_factories` — `Ethics and Civics Classic:common/buildings/expanded_branch_office_buildings.txt:331`
> >   - Interaction: Provided through **Unregulated Factories** (+100 jobs)
> >   - Condition: (Branch Office **and** (([[Civics/civic_corporate_crafters|Mastercraft Inc.]] **or** [[Civics/civic_wasteful_consumerism_corporate|Wasteful Consumerism Corporate]]) **and** (Criminal Syndicate **or** [[Civics/civic_ruthless_competition|Ruthless Competition]])) **and** (Fail Text: Requires Planetary Capital on colony. **and** (Planetary Capital **or** System Capital-Complex **or** Imperial Palace)))
> > - **[[Civics/civic_corporate_crafters|Mastercraft Inc.]] → [[Jobs/Variants/artisan--artificer|Artificer]] · is part of the variant condition** (`exact`) — swap trigger via `artisan_is_artificer_trigger`, `is_crafter_empire` — `Ethics and Civics Classic:common/pop_jobs/02_specialist_jobs_EaC.txt:2544-2552`
> >   - Interaction: Part of the activation condition: Crafter Empire condition
> >   - Condition: Crafter Empire condition
> > - **[[Civics/civic_corporate_crafters|Mastercraft Inc.]] → [[Jobs/Variants/artisan--pearl_crafter|Pearl Crafter]] · is part of the variant condition** (`exact`) — swap trigger via `artisan_is_artificer_trigger`, `artisan_is_pearl_diver_trigger`, `giga_angler_jobs_trigger`, `is_anglers_empire`, `is_crafter_empire`, `is_wet` — `Ethics and Civics Classic:common/pop_jobs/02_specialist_jobs_EaC.txt:2563-2573`
> >   - Interaction: Part of the activation condition: (Artificer condition **and** Pearl Diver condition)
> >   - Condition: (Artificer condition **and** Pearl Diver condition)

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
