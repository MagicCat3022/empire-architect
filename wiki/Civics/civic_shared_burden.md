---
entity_type: "civic"
game_id: "civic_shared_burden"
name: "Syndicalism"
aliases:
  - "Shared Burden"
  - "Syndicalism"
source_type: "vanilla-override"
job_count: 2
job_variant_count: 0
council_position_count: 0
cover: "[[Assets/Icons/Civics/civic_shared_burden.png]]"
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

# Syndicalism

![[Assets/Icons/Civics/civic_shared_burden.png|112]]

> [!summary] At a glance
> This society preserves the ideals of syndicalism, with the economical units being directly managed by workers in order to secure an equitable distribution of resources, and guarantee social and economical equality for everyone.
>
> Considered an advanced version of the Labor Unions civic.

## Civic effects

- Mining, Farming, Generator and Industrial Districts provide +100 Housing each and have their upkeep increased by 25%.
- Allows special Worker Job: Labour Hero, who produces small amounts of Minerals, Food, Energy Credits and Unity.
- The Labor faction will be happy

- Allowed to invoke special Edict: Public Works
- The Corporate Embassy Corporate Building generates additional Trade and adds +200 Trader jobs to our Capital.

### Scripted modifiers

- **Cat Worker Happiness:** +0.05
- **Worker Production:** +15%
- **Empire Size Districts:** -25%
- **Cat Worker Political Power:** +2
- **Socialism Ethic Attraction:** +10%
- **Attunement The Composer Of Strands:** `@civic_attunement1`

## Job interactions

### [[Jobs/labour_hero|Labor Hero]]

- +1 [[Jobs/labour_hero|Labor Hero]] job per 12.5 Pops

> [!info]- Description-only job references (1)
> - [[Jobs/primitive_laborer|Manufacturers]]

## Requirements

### Empire availability

- **Authority**
  - **None of the following may be true:**
    - Hive Mind
    - Machine Intelligence

### Selection requirements

- **Ethics:** Fanatic Cooperative
- **Civics:** not [[Civics/civic_labour_unions|Labor Unions]]
- **Origin:** not Pre-Industrial Age

> [!info]- Technical details and source
> **Game ID:** `civic_shared_burden`
>
> **Classification:** Vanilla Override
>
> **Effective source:** [`common/governments/civics/EaC_civics.txt:2395-2466`](../../common/governments/civics/EaC_civics.txt)
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_shared_burden|Syndicalism]] → [[Jobs/labour_hero|Labor Hero]] · grants jobs** (`exact`) — modifier `job_labour_hero_per_pop` — [`common/governments/civics/EaC_civics.txt:2430`](../../common/governments/civics/EaC_civics.txt)
> >   - Interaction: +1 [[Jobs/labour_hero|Labor Hero]] job per 12.5 Pops
> > - **[[Civics/civic_shared_burden|Syndicalism]] → [[Jobs/primitive_laborer|Manufacturers]] · mentions the job** (`textual`) — localization `civic_tooltip_shared_burden_effects` — [`localisation/english/replace/ethic_rebuild_l_english.yml:2585`](../../localisation/english/replace/ethic_rebuild_l_english.yml)
> >   - Interaction: Mentions the job

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
