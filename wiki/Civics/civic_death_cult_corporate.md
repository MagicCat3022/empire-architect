---
entity_type: "civic"
game_id: "civic_death_cult_corporate"
name: "Corporate Death Cult"
aliases:
  - "Corporate Death Cult"
  - "Death Cult Corporate"
source_type: "vanilla-override"
job_count: 0
job_variant_count: 5
council_position_count: 0
cover: "[[Assets/Icons/Civics/civic_death_cult_corporate.png]]"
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

# Corporate Death Cult

![[Assets/Icons/Civics/civic_death_cult_corporate.png|112]]

> [!summary] At a glance
> This Megacorporation has embraced ritual sacrifice as a means of ensuring its continuing profits. Willing initiates periodically give their lives in hopes of good fortune for their society.

## Civic effects

- Available Buildings: building:building_sacrificial_temple_1
- Additional Starting Buildings: Sacrificial Temple
- Available Holdings: building:holding_sacrificial_shrine
- Access to Sacrifice Edicts
- Priests are converted into Death Priests

## Job interactions

### [[Jobs/bureaucrat|Bureaucrat]]

**Job variants**

- [[Jobs/Variants/bureaucrat--corpse_broker|Corpse Broker]] — replaces [[Jobs/bureaucrat|Bureaucrat]]
  - **All of the following must be true:**
    - Superstitious Beliefs Empire condition
    - Death Cult Empire condition
    - Megacorp condition
- [[Jobs/Variants/bureaucrat--corpse_reader|Corpse Reader]] — replaces [[Jobs/bureaucrat|Bureaucrat]]
  - **All of the following must be true:**
    - Superstitious Beliefs Empire condition
    - Death Cult Empire condition
    - not Megacorp
- [[Jobs/Variants/bureaucrat--cremator|Cremator]] — replaces [[Jobs/bureaucrat|Bureaucrat]]
  - **All of the following must be true:**
    - Fire Dancer condition
    - Death Cult Empire condition
- [[Jobs/Variants/bureaucrat--death_priest|Death Priest]] — replaces [[Jobs/bureaucrat|Bureaucrat]]
  - **All of the following must be true:**
    - Death Cult Empire condition
    - not Superstitious Beliefs Empire
- [[Jobs/Variants/bureaucrat--death_manager|Extinction Manager]] — replaces [[Jobs/bureaucrat|Bureaucrat]]
  - **All of the following must be true:**
    - Death Priest condition
    - Manager condition

## Requirements

### Empire availability

- **One of the following must be true:**
  - Corporate
  - [[Civics/civic_galactic_sovereign_megacorp|Corporate Sovereign]]

### Selection requirements

- **Ethics**
  - **One of the following must be true:**
    - Spiritualist
    - Fanatic Spiritualist
- **Civics**
  - **None of the following may be true:**
    - [[Civics/civic_scorched_earth|Scorched World Heralds]]
    - [[Civics/civic_hive_scorched_earth|Pyromanic Instinct]]
    - [[Civics/civic_fanatic_purifiers|Fanatic Purifiers]]
    - [[Civics/civic_inwards_perfection|Isolationism]]
    - [[Civics/civic_death_cult|Death Cult]]
    - Dimensional Worship
    - [[Civics/civic_corporate_dimensional_worship|Dimensional Enterprise]]
    - [[Civics/civic_superstitious_beliefs|Superstitious Beliefs]]
    - [[Civics/civic_corporate_superstitious_beliefs|Fortune Enterprise]]
- **Origin**
  - **None of the following may be true:**
    - Necrophage
    - Cybernetic Creed

> [!info]- Technical details and source
> **Game ID:** `civic_death_cult_corporate`
>
> **Classification:** Vanilla Override
>
> **Effective source:** [`common/governments/civics/EaC_civics.txt:7772-7844`](../../common/governments/civics/EaC_civics.txt)
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_death_cult_corporate|Corporate Death Cult]] → [[Jobs/Variants/bureaucrat--corpse_broker|Corpse Broker]] · is part of the variant condition** (`exact`) — swap trigger via `bureaucrat_is_corpse_broker`, `is_death_cult_empire`, `is_megacorp`, `is_superstitious_beliefs_empire` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:1700-1710`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Part of the activation condition: (Superstitious Beliefs Empire condition **and** Death Cult Empire condition **and** Megacorp condition)
> >   - Condition: (Superstitious Beliefs Empire condition **and** Death Cult Empire condition **and** Megacorp condition)
> > - **[[Civics/civic_death_cult_corporate|Corporate Death Cult]] → [[Jobs/Variants/bureaucrat--corpse_reader|Corpse Reader]] · is part of the variant condition** (`exact`) — swap trigger via `bureaucrat_is_corpse_reader`, `is_death_cult_empire`, `is_superstitious_beliefs_empire` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:1689-1699`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Part of the activation condition: (Superstitious Beliefs Empire condition **and** Death Cult Empire condition **and** not Megacorp)
> >   - Condition: (Superstitious Beliefs Empire condition **and** Death Cult Empire condition **and** not Megacorp)
> > - **[[Civics/civic_death_cult_corporate|Corporate Death Cult]] → [[Jobs/Variants/bureaucrat--cremator|Cremator]] · is part of the variant condition** (`exact`) — swap trigger via `bureaucrat_is_cremator`, `bureaucrat_is_fire_dancer`, `is_death_cult_empire` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:1578-1588`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Part of the activation condition: (Fire Dancer condition **and** Death Cult Empire condition)
> >   - Condition: (Fire Dancer condition **and** Death Cult Empire condition)
> > - **[[Civics/civic_death_cult_corporate|Corporate Death Cult]] → [[Jobs/Variants/bureaucrat--death_manager|Extinction Manager]] · is part of the variant condition** (`exact`) — swap trigger via `bureaucrat_is_death_priest`, `bureaucrat_is_manager`, `is_death_cult_empire`, `is_megacorp` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:1633-1644`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Part of the activation condition: (Death Priest condition **and** Manager condition)
> >   - Condition: (Death Priest condition **and** Manager condition)
> > - **[[Civics/civic_death_cult_corporate|Corporate Death Cult]] → [[Jobs/Variants/bureaucrat--death_priest|Death Priest]] · is part of the variant condition** (`exact`) — swap trigger via `bureaucrat_is_death_priest`, `is_death_cult_empire` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:1510-1520`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Part of the activation condition: (Death Cult Empire condition **and** not Superstitious Beliefs Empire)
> >   - Condition: (Death Cult Empire condition **and** not Superstitious Beliefs Empire)

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
