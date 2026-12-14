---
entity_type: "civic"
game_id: "civic_bureaucracy"
name: "Enlightened Bureaucracy"
aliases:
  - "Bureaucracy"
  - "Enlightened Bureaucracy"
source_type: "mod-new"
job_count: 1
job_variant_count: 2
council_position_count: 1
cover: "[[Assets/Icons/Civics/civic_bureaucracy.png]]"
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

# Enlightened Bureaucracy

![[Assets/Icons/Civics/civic_bureaucracy.png|112]]

> [!summary] At a glance
> In this society government is traditionally guided by philosophers and thinkers, who - considered to be ideal rulers - generally possess intelligence, reliability, and a willingness to live a peaceful and prosperous life.

## Civic effects

- Capital Buildings change [[Jobs/politician|Politicians]] into Thinkers, who produce Unity, Society Research and increase Amenities.

## Job interactions

### [[Jobs/politician|Politician]]

- Produces +0.5 Unity; Produces +1.5 Society Research; Planet effects — Amenities: +200 (scales with Job Amenities modifiers) — when Supervisor condition

**Job variants**

- [[Jobs/Variants/politician--noble_supervisor|Sage Aristocrat]] — replaces [[Jobs/politician|Politician]]
  - **All of the following must be true:**
    - Noble condition
    - Supervisor condition
- [[Jobs/Variants/politician--supervisor|Thinker]] — replaces [[Jobs/politician|Politician]] when Utopic Gov condition

## Requirements

### Empire availability

- **Ethics:** not Gestalt Consciousness
- **Authority:** not Corporate

### Selection requirements

- **Ethics**
  - **One of the following must be true:**
    - Pacifist
    - Fanatic Pacifist
- **Civics**
  - **All of the following must be true:**
    - **None of the following may be true:**
      - [[Civics/civic_executive_committee|Philosophers Assembly]]
      - [[Civics/civic_philosopher_king|Sage King]]
      - [[Civics/civic_peaceful_republic|Utopian Democracy]]
      - [[Civics/civic_exalted_priesthood|Theocracy]]
      - [[Civics/civic_imperial_cult|Imperial Cult]]
      - [[Civics/civic_divine_council|Divine Council]]
      - [[Civics/civic_spiritual_democracy|Theocratic Republic]]
      - [[Civics/civic_technocracy|Technocracy]]
      - [[Civics/civic_cyber_dictatorship|Cyber Dictatorship]]
      - [[Civics/civic_science_directorate|Science Directorate]]
      - [[Civics/civic_cyber_demos_cratos|Cyber Democracy]]
      - [[Civics/civic_merchant_guilds|Financial Elite]]
      - [[Civics/civic_state_monopoly|Ruthless Capitalism]]
    - not [[Civics/civic_anarchy_utopia|Anarchist Utopia]]

## Council position

### Enlightened Bureau Administrator

**Eligible leaders:** Official

**Per Councilor level**

- **Empire Size Colonies:** -1%
- **Pacifist Ethic Attraction:** +4%

_Source: [`common/governments/councilors/00_ethics_rebuild_councilors.txt:1464-1479`](../../common/governments/councilors/00_ethics_rebuild_councilors.txt)_

> [!info]- Technical details and source
> **Game ID:** `civic_bureaucracy`
>
> **Classification:** Mod New
>
> **Effective source:** [`common/governments/civics/EaC_civics.txt:6839-6879`](../../common/governments/civics/EaC_civics.txt)
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_bureaucracy|Enlightened Bureaucracy]] → [[Jobs/politician|Politician]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` via `is_utopic_gov`, `politician_is_supervisor` — [`common/pop_jobs/01_ruler_jobs_EaC.txt:452-460`](../../common/pop_jobs/01_ruler_jobs_EaC.txt); conditional job block `triggered_planet_modifier` via `is_utopic_gov`, `politician_is_supervisor` — [`common/pop_jobs/01_ruler_jobs_EaC.txt:614-620`](../../common/pop_jobs/01_ruler_jobs_EaC.txt)
> >   - Interaction: Produces +0.5 Unity; Produces +1.5 Society Research; Planet effects — Amenities: +200 (scales with Job Amenities modifiers) — when Supervisor condition
> >   - Condition: Supervisor condition
> > - **[[Civics/civic_bureaucracy|Enlightened Bureaucracy]] → [[Jobs/Variants/politician--noble_supervisor|Sage Aristocrat]] · is part of the variant condition** (`exact`) — swap trigger via `is_utopic_gov`, `politician_is_noble`, `politician_is_supervisor` — [`common/pop_jobs/01_ruler_jobs_EaC.txt:242-251`](../../common/pop_jobs/01_ruler_jobs_EaC.txt)
> >   - Interaction: Part of the activation condition: (Noble condition **and** Supervisor condition)
> >   - Condition: (Noble condition **and** Supervisor condition)
> > - **[[Civics/civic_bureaucracy|Enlightened Bureaucracy]] → [[Jobs/Variants/politician--supervisor|Thinker]] · is part of the variant condition** (`exact`) — swap trigger via `is_utopic_gov`, `politician_is_supervisor` — [`common/pop_jobs/01_ruler_jobs_EaC.txt:206-214`](../../common/pop_jobs/01_ruler_jobs_EaC.txt)
> >   - Interaction: Part of the activation condition: Utopic Gov condition
> >   - Condition: Utopic Gov condition

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
