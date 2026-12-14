---
entity_type: "civic"
game_id: "civic_enlightment"
name: "Peaceful Commonwealth"
aliases:
  - "Enlightment"
  - "Peaceful Commonwealth"
source_type: "mod-new"
job_count: 3
job_variant_count: 0
council_position_count: 1
cover: "[[Assets/Icons/Civics/civic_enlightment.png]]"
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

# Peaceful Commonwealth

![[Assets/Icons/Civics/civic_enlightment.png|112]]

> [!summary] At a glance
> Having learned to live a life of peace and prosperity, this civilization managed to reach an enormous level of both economical and cultural development.

## Civic effects

- Starts with the Heritage Site tech. Spiritualist instead start with the Holographic Rituals tech.
- Provides +100 [[Jobs/healthcare|Medical Worker]] job per level of Capital building.
- Receives an increased opinion from Artist Collective enclaves.

### Scripted modifiers

- **Factions Unity Production:** +15%
- **Energy Production:** +15%
- **Empire Size Colonies:** -5%
- **Army Damage:** -25%

## Job interactions

### [[Jobs/artisan|Artisan]]

- +1 [[Jobs/artisan|Artisan]] job per 16.667 Pops

### [[Jobs/bureaucrat|Bureaucrat]]

- +1 [[Jobs/bureaucrat|Bureaucrat]] job per 16.667 Pops

> [!info]- Description-only job references (1)
> - [[Jobs/healthcare|Medical Worker]]

## Requirements

### Empire availability

- **Ethics:** not Gestalt Consciousness
- **Authority:** not Corporate

### Selection requirements

- **Ethics**
  - **All of the following must be true:**
    - **One of the following must be true:**
      - Cooperative
      - Fanatic Cooperative
    - **One of the following must be true:**
      - Pacifist
      - Fanatic Pacifist
- **Civics**
  - **None of the following may be true:**
    - [[Civics/civic_shared_burden|Syndicalism]]
    - [[Civics/civic_anarchy_utopia|Anarchist Utopia]]
    - [[Civics/civic_anarchy_ideals|Anarchist Ideals]]
    - [[Civics/civic_worker_coop|Worker Cooperative]]

## Council position

### Public Moderator

**Eligible leaders:** Official, Commander, Scientist

**Per Councilor level**

- **Faction Approval:** +0.02

_Source: [`common/governments/councilors/00_ethics_rebuild_councilors.txt:492-508`](../../common/governments/councilors/00_ethics_rebuild_councilors.txt)_

> [!info]- Technical details and source
> **Game ID:** `civic_enlightment`
>
> **Classification:** Mod New
>
> **Effective source:** [`common/governments/civics/EaC_civics.txt:4898-4949`](../../common/governments/civics/EaC_civics.txt)
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_enlightment|Peaceful Commonwealth]] → [[Jobs/artisan|Artisan]] · grants jobs** (`exact`) — modifier `job_artisan_per_pop` — [`common/governments/civics/EaC_civics.txt:4929`](../../common/governments/civics/EaC_civics.txt)
> >   - Interaction: +1 [[Jobs/artisan|Artisan]] job per 16.667 Pops
> > - **[[Civics/civic_enlightment|Peaceful Commonwealth]] → [[Jobs/bureaucrat|Bureaucrat]] · grants jobs** (`exact`) — modifier `job_bureaucrat_per_pop` — [`common/governments/civics/EaC_civics.txt:4928`](../../common/governments/civics/EaC_civics.txt)
> >   - Interaction: +1 [[Jobs/bureaucrat|Bureaucrat]] job per 16.667 Pops
> > - **[[Civics/civic_enlightment|Peaceful Commonwealth]] → [[Jobs/healthcare|Medical Worker]] · mentions the job** (`textual`) — localization `civic_tooltip_enlightment_effects` — [`localisation/english/replace/ethic_rebuild_l_english.yml:3504`](../../localisation/english/replace/ethic_rebuild_l_english.yml)
> >   - Interaction: Mentions the job

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
