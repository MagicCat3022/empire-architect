---
entity_type: "civic"
game_id: "civic_spiritual_democracy"
name: "Theocratic Republic"
aliases:
  - "Spiritual Democracy"
  - "Theocratic Republic"
source_type: "mod-new"
job_count: 5
job_variant_count: 4
council_position_count: 1
cover: "[[Assets/Icons/Civics/civic_spiritual_democracy.png]]"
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

# Theocratic Republic

![[Assets/Icons/Civics/civic_spiritual_democracy.png|112]]

> [!summary] At a glance
> A form of republic, where citizens are bonded by religious tradition, strong moral values and ethical imperatives.

## Civic effects

- Capital Buildings replace [[Jobs/politician|Politician]] Jobs with [[Jobs/high_priest|High Priests]].
- The Sacred Nexus and Citadel of Faith provide additional High Priest Jobs.
- [[Jobs/high_priest|High Priests]] provide additional Society Research and Amenities.

- Priests produce additional Unity.

Can be combined with:
- Machine Cult

### Scripted modifiers

- **Stability:** +15
- **Government Ethic Attraction:** +0.25
- **Ethics Shift Speed:** -25%

## Job interactions

### [[Jobs/bureaucrat|Bureaucrat]]

- Multiplies Pop priority by 2 — when Theocracy condition

### [[Jobs/politician|Politician]]

- Can make the job eligible when its other requirements are met
- Planet effects — Spiritualist Ethic Attraction: +10% — when not Gestalt **and** High Priest condition
- Produces +1.5 Unity — when Blazewright condition **and** Radiant Priest condition
- Planet effects — Amenities: +400 (scales with Job Amenities modifiers)
- Produces +1 Unity — when High Priest condition **or** Fire Oracle condition
- Produces +1 Society Research; Planet effects — Amenities: +200 (scales with Job Amenities modifiers)

**Job variants**

- [[Jobs/Variants/politician--high_priest|High Priest]] — replaces [[Jobs/politician|Politician]]
  - **One of the following must be true:**
    - (Theocracy condition **or** (Dictatorial **and** Transcendent Authority condition))
    - Citadel of Faith
- [[Jobs/Variants/politician--high_techno_priest|High Technopriest]] — replaces [[Jobs/politician|Politician]]
  - **All of the following must be true:**
    - High Priest condition
    - ([[Civics/civic_machine_cult|Machine Cult]] **or** [[Civics/civic_machine_cult_machine|Machine Spirit]])
- [[Jobs/Variants/politician--radiant_priest|Radiant Priest]] — replaces [[Jobs/politician|Politician]]
  - **All of the following must be true:**
    - Fire Oracle condition
    - High Priest condition
- [[Jobs/Variants/politician--sacred_noble|Sacred Noble]] — replaces [[Jobs/politician|Politician]]
  - **All of the following must be true:**
    - Noble condition
    - High Priest condition

### [[Jobs/machine_spirit_techno_priest|Techno Priest]]

- Produces +0.5 Unity; Produces +0.5 Engineering Research — when Theocracy condition

### [[Jobs/wealth_preacher|Wealth Preacher]]

- Multiplies Pop priority by 2 — when Theocracy condition
- Produces +1 Unity — when Theocracy condition

## Requirements

### Empire availability

- **Ethics:** not Gestalt Consciousness
- **Authority:** not Corporate

### Selection requirements

- **Ethics:** Fanatic Spiritualist
- **Authority**
  - **One of the following must be true:**
    - Indirect Democracy
    - Direct Democracy
- **Civics**
  - **None of the following may be true:**
    - [[Civics/civic_exalted_priesthood|Theocracy]]
    - [[Civics/civic_bureaucracy|Enlightened Bureaucracy]]
    - [[Civics/civic_peaceful_republic|Utopian Democracy]]
    - [[Civics/civic_stratocracy|Ordered Stratocracy]]
    - [[Civics/civic_citizen_service|Stratocratic Republic]]
    - [[Civics/civic_state_monopoly|Ruthless Capitalism]]
    - [[Civics/civic_merchant_guilds|Financial Elite]]
    - [[Civics/civic_slaver_guilds|Slaver Guilds]]
    - [[Civics/civic_divine_order|Caste System]]
    - [[Civics/civic_barbaric_despoilers|Barbaric Despoilers]]
    - [[Civics/civic_barbaric_despoilers_khan|The Great Khan's Plan]]
    - [[Civics/civic_heirs_of_the_khan|Heirs of the Khan]]

## Council position

### Popular Pope

**Eligible leaders:** Official, Commander, Scientist

**Per Councilor level**

- **Egalitarian Ethic Attraction:** +4%
- **Spiritualist Ethic Attraction:** +4%
- **Unity Production:** +1%
- **Districts Unity Production:** +1%
- **Buildings Unity Production:** +1%

_Source: [`common/governments/councilors/00_ethics_rebuild_councilors.txt:1248-1268`](../../common/governments/councilors/00_ethics_rebuild_councilors.txt)_

> [!info]- Technical details and source
> **Game ID:** `civic_spiritual_democracy`
>
> **Classification:** Mod New
>
> **Effective source:** [`common/governments/civics/EaC_civics.txt:6378-6423`](../../common/governments/civics/EaC_civics.txt)
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_spiritual_democracy|Theocratic Republic]] → [[Jobs/bureaucrat|Bureaucrat]] · changes Pop priority** (`exact`) — conditional job block `weight.modifier` via `is_theocracy` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:1840-1845`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Multiplies Pop priority by 2 — when Theocracy condition
> >   - Condition: Theocracy condition
> > - **[[Civics/civic_spiritual_democracy|Theocratic Republic]] → [[Jobs/high_priest|High Priest]] · mentions the job** (`textual`) — localization `civic_tooltip_spiritual_democracy_effects` — [`localisation/english/replace/ethic_rebuild_l_english.yml:2409`](../../localisation/english/replace/ethic_rebuild_l_english.yml)
> >   - Interaction: Mentions the job
> > - **[[Civics/civic_spiritual_democracy|Theocratic Republic]] → [[Jobs/machine_spirit_techno_priest|Techno Priest]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` via `is_theocracy` — [`common/pop_jobs/ethic_rebuild_jobs.txt:4028-4037`](../../common/pop_jobs/ethic_rebuild_jobs.txt)
> >   - Interaction: Produces +0.5 Unity; Produces +0.5 Engineering Research — when Theocracy condition
> >   - Condition: Theocracy condition
> > - **[[Civics/civic_spiritual_democracy|Theocratic Republic]] → [[Jobs/politician|Politician]] · changes eligibility** (`exact`) — conditional job block `possible` via `is_gestalt`, `is_individual_machine`, `is_theocracy`, `is_transcendent_authority`, `politician_is_high_priest` — [`common/pop_jobs/01_ruler_jobs_EaC.txt:307-317`](../../common/pop_jobs/01_ruler_jobs_EaC.txt)
> >   - Interaction: Can make the job eligible when its other requirements are met
> >   - Condition: (High Priest condition **and** (Spiritualist **or** Cybernetic Cult **or** Individual Machine condition **or** Gestalt condition))
> > - **[[Civics/civic_spiritual_democracy|Theocratic Republic]] → [[Jobs/politician|Politician]] · changes output or upkeep** (`exact`) — conditional job block `triggered_planet_modifier` via `is_theocracy`, `is_transcendent_authority`, `politician_is_high_priest` — [`common/pop_jobs/01_ruler_jobs_EaC.txt:572-579`](../../common/pop_jobs/01_ruler_jobs_EaC.txt)
> >   - Interaction: Planet effects — Spiritualist Ethic Attraction: +10% — when not Gestalt **and** High Priest condition
> >   - Condition: (not Gestalt **and** High Priest condition)
> > - **[[Civics/civic_spiritual_democracy|Theocratic Republic]] → [[Jobs/politician|Politician]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` via `is_superstitious_beliefs_empire`, `is_theocracy`, `is_transcendent_authority`, `politician_is_blazewright`, `politician_is_fire_oracle`, `politician_is_high_priest`, `politician_is_radiant_priest` — [`common/pop_jobs/01_ruler_jobs_EaC.txt:379-387`](../../common/pop_jobs/01_ruler_jobs_EaC.txt)
> >   - Interaction: Produces +1.5 Unity — when Blazewright condition **and** Radiant Priest condition
> >   - Condition: (Blazewright condition **and** Radiant Priest condition)
> > - **[[Civics/civic_spiritual_democracy|Theocratic Republic]] → [[Jobs/politician|Politician]] · changes output or upkeep** (`exact`) — conditional job block `triggered_planet_modifier` via `is_plutocracy`, `is_superstitious_beliefs_empire`, `is_theocracy`, `is_transcendent_authority`, `politician_is_ashbroker`, `politician_is_blazewright`, `politician_is_blazing_harbinger`, `politician_is_fire_oracle`, `politician_is_high_priest`, `politician_is_merchant`, `politician_is_noble`, `politician_is_pyrocrat`, `politician_is_radiant_priest` — [`common/pop_jobs/01_ruler_jobs_EaC.txt:503-516`](../../common/pop_jobs/01_ruler_jobs_EaC.txt); conditional job block `triggered_planet_modifier` via `is_plutocracy`, `is_superstitious_beliefs_empire`, `is_theocracy`, `is_transcendent_authority`, `politician_is_ashbroker`, `politician_is_blazewright`, `politician_is_blazing_harbinger`, `politician_is_fire_oracle`, `politician_is_high_priest`, `politician_is_merchant`, `politician_is_noble`, `politician_is_pyrocrat`, `politician_is_radiant_priest` — [`common/pop_jobs/01_ruler_jobs_EaC.txt:713-726`](../../common/pop_jobs/01_ruler_jobs_EaC.txt)
> >   - Interaction: Planet effects — Amenities: +400 (scales with Job Amenities modifiers)
> >   - Condition: (Fire Oracle condition **or** Blazewright condition **or** Blazing Harbinger condition **or** Radiant Priest condition **or** Pyrocrat condition **or** Ashbroker condition)
> > - **[[Civics/civic_spiritual_democracy|Theocratic Republic]] → [[Jobs/politician|Politician]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` via `is_theocracy`, `is_transcendent_authority`, `politician_is_fire_oracle`, `politician_is_high_priest` — [`common/pop_jobs/01_ruler_jobs_EaC.txt:349-359`](../../common/pop_jobs/01_ruler_jobs_EaC.txt)
> >   - Interaction: Produces +1 Unity — when High Priest condition **or** Fire Oracle condition
> >   - Condition: (High Priest condition **or** Fire Oracle condition)
> > - **[[Civics/civic_spiritual_democracy|Theocratic Republic]] → [[Jobs/politician|Politician]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` — [`common/pop_jobs/01_ruler_jobs_EaC.txt:484-490`](../../common/pop_jobs/01_ruler_jobs_EaC.txt); conditional job block `triggered_planet_modifier` — [`common/pop_jobs/01_ruler_jobs_EaC.txt:706-712`](../../common/pop_jobs/01_ruler_jobs_EaC.txt)
> >   - Interaction: Produces +1 Society Research; Planet effects — Amenities: +200 (scales with Job Amenities modifiers)
> >   - Condition: [[Civics/civic_spiritual_democracy|Theocratic Republic]]
> > - **[[Civics/civic_spiritual_democracy|Theocratic Republic]] → [[Jobs/wealth_preacher|Wealth Preacher]] · changes Pop priority** (`exact`) — conditional job block `weight.modifier` via `is_theocracy` — [`common/pop_jobs/ethic_rebuild_jobs.txt:2778-2782`](../../common/pop_jobs/ethic_rebuild_jobs.txt)
> >   - Interaction: Multiplies Pop priority by 2 — when Theocracy condition
> >   - Condition: Theocracy condition
> > - **[[Civics/civic_spiritual_democracy|Theocratic Republic]] → [[Jobs/wealth_preacher|Wealth Preacher]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` via `is_theocracy` — [`common/pop_jobs/ethic_rebuild_jobs.txt:2750-2758`](../../common/pop_jobs/ethic_rebuild_jobs.txt)
> >   - Interaction: Produces +1 Unity — when Theocracy condition
> >   - Condition: Theocracy condition
> > - **[[Civics/civic_spiritual_democracy|Theocratic Republic]] → [[Jobs/Variants/politician--high_priest|High Priest]] · is part of the variant condition** (`exact`) — swap trigger via `is_theocracy`, `is_transcendent_authority`, `politician_is_high_priest` — [`common/pop_jobs/01_ruler_jobs_EaC.txt:49-57`](../../common/pop_jobs/01_ruler_jobs_EaC.txt)
> >   - Interaction: Part of the activation condition: ((Theocracy condition **or** (Dictatorial **and** Transcendent Authority condition)) **or** Citadel of Faith)
> >   - Condition: ((Theocracy condition **or** (Dictatorial **and** Transcendent Authority condition)) **or** Citadel of Faith)
> > - **[[Civics/civic_spiritual_democracy|Theocratic Republic]] → [[Jobs/Variants/politician--high_techno_priest|High Technopriest]] · is part of the variant condition** (`exact`) — swap trigger via `is_theocracy`, `is_transcendent_authority`, `politician_is_high_priest`, `politician_is_high_techno_priest` — [`common/pop_jobs/01_ruler_jobs_EaC.txt:233-241`](../../common/pop_jobs/01_ruler_jobs_EaC.txt)
> >   - Interaction: Part of the activation condition: (High Priest condition **and** ([[Civics/civic_machine_cult|Machine Cult]] **or** [[Civics/civic_machine_cult_machine|Machine Spirit]]))
> >   - Condition: (High Priest condition **and** ([[Civics/civic_machine_cult|Machine Cult]] **or** [[Civics/civic_machine_cult_machine|Machine Spirit]]))
> > - **[[Civics/civic_spiritual_democracy|Theocratic Republic]] → [[Jobs/Variants/politician--radiant_priest|Radiant Priest]] · is part of the variant condition** (`exact`) — swap trigger via `is_theocracy`, `is_transcendent_authority`, `politician_is_fire_oracle`, `politician_is_high_priest`, `politician_is_radiant_priest` — [`common/pop_jobs/01_ruler_jobs_EaC.txt:85-93`](../../common/pop_jobs/01_ruler_jobs_EaC.txt)
> >   - Interaction: Part of the activation condition: (Fire Oracle condition **and** High Priest condition)
> >   - Condition: (Fire Oracle condition **and** High Priest condition)
> > - **[[Civics/civic_spiritual_democracy|Theocratic Republic]] → [[Jobs/Variants/politician--sacred_noble|Sacred Noble]] · is part of the variant condition** (`exact`) — swap trigger via `is_theocracy`, `is_transcendent_authority`, `politician_is_high_priest`, `politician_is_noble` — [`common/pop_jobs/01_ruler_jobs_EaC.txt:140-149`](../../common/pop_jobs/01_ruler_jobs_EaC.txt)
> >   - Interaction: Part of the activation condition: (Noble condition **and** High Priest condition)
> >   - Condition: (Noble condition **and** High Priest condition)

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
