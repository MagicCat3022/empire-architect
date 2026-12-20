---
entity_type: "civic"
game_id: "civic_corporate_superstitious_beliefs"
name: "Fortune Enterprise"
aliases:
  - "Corporate Superstitious Beliefs"
  - "Fortune Enterprise"
source_type: "vanilla-reference"
job_count: 2
job_variant_count: 9
council_position_count: 1
cover: "[[Assets/Icons/Civics/civic_corporate_superstitious_beliefs.png]]"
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

# Fortune Enterprise

![[Assets/Icons/Civics/civic_corporate_superstitious_beliefs.png|112]]

> [!summary] At a glance
> This corporation claims to have discovered a ritualistic mechanism to predict the future, leveraging esoteric pattern recognition and cyclical anomaly analysis. To maximize outcomes, future gains and losses are weighed alongside the KPIs of ideal celestial alignments.

## Civic effects

Replaces:
- Priests with Fortune Tellers
- [[Jobs/high_priest|High Priests]] with Fortune Brokers
Enables Galactic Dowsing
Every 13 years, the Cycle changes.
Fortune Events will periodically benefit or impair your empire.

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
- [[Jobs/Variants/bureaucrat--fire_seer|Fire Seer]] — replaces [[Jobs/bureaucrat|Bureaucrat]]
  - **All of the following must be true:**
    - Fire Dancer condition
    - Superstitious Beliefs Empire condition
- [[Jobs/Variants/bureaucrat--superstitious_beliefs_priest_corporate|Fortune Teller]] — replaces [[Jobs/bureaucrat|Bureaucrat]]
  - **All of the following must be true:**
    - Superstitious Beliefs Empire condition
    - not Death Cult Empire
    - Megacorp condition
- [[Jobs/Variants/bureaucrat--superstitious_beliefs_priest|Spirit Medium]] — replaces [[Jobs/bureaucrat|Bureaucrat]]
  - **All of the following must be true:**
    - Superstitious Beliefs Empire condition
    - not Death Cult Empire
    - not Megacorp

### [[Jobs/corrupt_priest|Corrupt Priest]]

- Provided through **Infiltrated Church** (+100 jobs)

### [[Jobs/politician|Politician]]

- Produces +1.5 Unity — when Blazewright condition **and** Radiant Priest condition
- Planet effects — Amenities: +400 (scales with Job Amenities modifiers)
- Planet effects — Stability: +0.5 — when Superstitious Beliefs High Priest condition **or** Superstitious Beliefs High Priest Corporate condition
- Produces +2 Unity; Planet effects — Stability: `@inf_dancer_stability` — when Blazing Harbinger condition
- Produces +6 Trade — when Superstitious Beliefs High Priest Corporate condition
- Produces +1 Unity — when Superstitious Beliefs High Priest condition

**Job variants**

- [[Jobs/Variants/politician--blazewright|Blazewright]] — replaces [[Jobs/politician|Politician]]
  - **All of the following must be true:**
    - Fire Oracle condition
    - not Politician Is Noble
    - Superstitious Beliefs Empire condition
- [[Jobs/Variants/politician--blazing_harbinger|Blazing Harbinger]] — replaces [[Jobs/politician|Politician]]
  - **All of the following must be true:**
    - Fire Oracle condition
    - Noble condition
    - Superstitious Beliefs Empire condition
- [[Jobs/Variants/politician--superstitious_beliefs_high_priest_corporate|Fortune Broker]] — replaces [[Jobs/politician|Politician]]
  - **All of the following must be true:**
    - Superstitious Beliefs Empire condition
    - Megacorp condition
- [[Jobs/Variants/politician--superstitious_beliefs_high_priest|High Astrologist]] — replaces [[Jobs/politician|Politician]]
  - **All of the following must be true:**
    - Superstitious Beliefs Empire condition
    - not Megacorp

## Requirements

### Empire availability

- **One of the following must be true:**
  - Corporate
  - [[Civics/civic_galactic_sovereign_megacorp|Corporate Sovereign]]
- **Civics:** not [[Civics/civic_superstitious_beliefs|Superstitious Beliefs]]

### Selection requirements

- **Ethics**
  - **One of the following must be true:**
    - Spiritualist
    - Fanatic Spiritualist
    - Absolute Spiritualist
- **Origin:** not Cybernetic Creed
- **Civics:** not [[Civics/civic_superstitious_beliefs|Superstitious Beliefs]]

## Council position

### Executive Astrologist

**Eligible leaders:** Commander, Scientist, Official

- Upkeep for: $@sb_councilors_priest_upkeep_mult|=-%$
- Council Agenda Speed: $@sb_councilors_agenda_speed_mult|1=+%$
- Positive Cycle Effects: $@sb_positive_effects_bonus|0=+%$

**Per Councilor level**

- **Bureaucrats Upkeep:** `@sb_councilors_priest_upkeep_mult`
- **Council Agenda Progress Speed:** `@sb_councilors_agenda_speed_mult`
- **Cycle Positive Effects Bonus:** `@sb_positive_effects_bonus`

_Source: `vanilla:common/governments/councilors/06_shroud_councilors.txt:193-217`_

## Alternate versions

- [[Civics/civic_superstitious_beliefs|Superstitious Beliefs]]

> [!info]- Technical details and source
> **Game ID:** `civic_corporate_superstitious_beliefs`
>
> **Classification:** Vanilla Reference
>
> **Effective source:** `vanilla:common/governments/civics/03_corporate_civics.txt:2393-2436`
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_corporate_superstitious_beliefs|Fortune Enterprise]] → [[Jobs/corrupt_priest|Corrupt Priest]] · provides jobs through a structure** (`derived`) — structure availability in `building_infiltrated_church` — `Ethics and Civics Classic:common/buildings/expanded_branch_office_buildings.txt:181`
> >   - Interaction: Provided through **Infiltrated Church** (+100 jobs)
> >   - Condition: (Branch Office **and** (([[Civics/civic_gospel_of_the_masses|Gospel of the Masses]] **or** [[Civics/civic_corporate_superstitious_beliefs|Fortune Enterprise]]) **and** ([[Civics/civic_criminal_heritage|Criminal Heritage]] **or** [[Civics/civic_ruthless_competition|Ruthless Competition]])) **and** (Fail Text: Requires Planetary Capital on colony. **and** (Planetary Capital **or** System Capital-Complex **or** Imperial Palace)))
> > - **[[Civics/civic_corporate_superstitious_beliefs|Fortune Enterprise]] → [[Jobs/politician|Politician]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` via `is_superstitious_beliefs_empire`, `is_theocracy`, `is_transcendent_authority`, `politician_is_blazewright`, `politician_is_fire_oracle`, `politician_is_high_priest`, `politician_is_radiant_priest` — `Ethics and Civics Classic:common/pop_jobs/01_ruler_jobs_EaC.txt:379-387`
> >   - Interaction: Produces +1.5 Unity — when Blazewright condition **and** Radiant Priest condition
> >   - Condition: (Blazewright condition **and** Radiant Priest condition)
> > - **[[Civics/civic_corporate_superstitious_beliefs|Fortune Enterprise]] → [[Jobs/politician|Politician]] · changes output or upkeep** (`exact`) — conditional job block `triggered_planet_modifier` via `is_plutocracy`, `is_superstitious_beliefs_empire`, `is_theocracy`, `is_transcendent_authority`, `politician_is_ashbroker`, `politician_is_blazewright`, `politician_is_blazing_harbinger`, `politician_is_fire_oracle`, `politician_is_high_priest`, `politician_is_merchant`, `politician_is_noble`, `politician_is_pyrocrat`, `politician_is_radiant_priest` — `Ethics and Civics Classic:common/pop_jobs/01_ruler_jobs_EaC.txt:503-516`; conditional job block `triggered_planet_modifier` via `is_plutocracy`, `is_superstitious_beliefs_empire`, `is_theocracy`, `is_transcendent_authority`, `politician_is_ashbroker`, `politician_is_blazewright`, `politician_is_blazing_harbinger`, `politician_is_fire_oracle`, `politician_is_high_priest`, `politician_is_merchant`, `politician_is_noble`, `politician_is_pyrocrat`, `politician_is_radiant_priest` — `Ethics and Civics Classic:common/pop_jobs/01_ruler_jobs_EaC.txt:713-726`
> >   - Interaction: Planet effects — Amenities: +400 (scales with Job Amenities modifiers)
> >   - Condition: (Fire Oracle condition **or** Blazewright condition **or** Blazing Harbinger condition **or** Radiant Priest condition **or** Pyrocrat condition **or** Ashbroker condition)
> > - **[[Civics/civic_corporate_superstitious_beliefs|Fortune Enterprise]] → [[Jobs/politician|Politician]] · changes output or upkeep** (`exact`) — conditional job block `triggered_planet_modifier` via `is_megacorp`, `is_superstitious_beliefs_empire`, `politician_is_superstitious_beliefs_high_priest`, `politician_is_superstitious_beliefs_high_priest_corporate` — `Ethics and Civics Classic:common/pop_jobs/01_ruler_jobs_EaC.txt:535-543`
> >   - Interaction: Planet effects — Stability: +0.5 — when Superstitious Beliefs High Priest condition **or** Superstitious Beliefs High Priest Corporate condition
> >   - Condition: (Superstitious Beliefs High Priest condition **or** Superstitious Beliefs High Priest Corporate condition)
> > - **[[Civics/civic_corporate_superstitious_beliefs|Fortune Enterprise]] → [[Jobs/politician|Politician]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` via `is_superstitious_beliefs_empire`, `politician_is_blazing_harbinger`, `politician_is_fire_oracle`, `politician_is_noble` — `Ethics and Civics Classic:common/pop_jobs/01_ruler_jobs_EaC.txt:388-395`; conditional job block `triggered_planet_modifier` via `is_superstitious_beliefs_empire`, `politician_is_blazing_harbinger`, `politician_is_fire_oracle`, `politician_is_noble` — `Ethics and Civics Classic:common/pop_jobs/01_ruler_jobs_EaC.txt:517-522`; conditional job block `triggered_planet_modifier` via `is_superstitious_beliefs_empire`, `politician_is_blazing_harbinger`, `politician_is_fire_oracle`, `politician_is_noble` — `Ethics and Civics Classic:common/pop_jobs/01_ruler_jobs_EaC.txt:727-732`
> >   - Interaction: Produces +2 Unity; Planet effects — Stability: `@inf_dancer_stability` — when Blazing Harbinger condition
> >   - Condition: Blazing Harbinger condition
> > - **[[Civics/civic_corporate_superstitious_beliefs|Fortune Enterprise]] → [[Jobs/politician|Politician]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` via `is_megacorp`, `is_superstitious_beliefs_empire`, `politician_is_superstitious_beliefs_high_priest_corporate` — `Ethics and Civics Classic:common/pop_jobs/01_ruler_jobs_EaC.txt:406-413`
> >   - Interaction: Produces +6 Trade — when Superstitious Beliefs High Priest Corporate condition
> >   - Condition: Superstitious Beliefs High Priest Corporate condition
> > - **[[Civics/civic_corporate_superstitious_beliefs|Fortune Enterprise]] → [[Jobs/politician|Politician]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` via `is_superstitious_beliefs_empire`, `politician_is_superstitious_beliefs_high_priest` — `Ethics and Civics Classic:common/pop_jobs/01_ruler_jobs_EaC.txt:397-404`
> >   - Interaction: Produces +1 Unity — when Superstitious Beliefs High Priest condition
> >   - Condition: Superstitious Beliefs High Priest condition
> > - **[[Civics/civic_corporate_superstitious_beliefs|Fortune Enterprise]] → [[Jobs/Variants/bureaucrat--corpse_broker|Corpse Broker]] · is part of the variant condition** (`exact`) — swap trigger via `bureaucrat_is_corpse_broker`, `is_death_cult_empire`, `is_megacorp`, `is_superstitious_beliefs_empire` — `Ethics and Civics Classic:common/pop_jobs/02_specialist_jobs_EaC.txt:1699-1709`
> >   - Interaction: Part of the activation condition: (Superstitious Beliefs Empire condition **and** Death Cult Empire condition **and** Megacorp condition)
> >   - Condition: (Superstitious Beliefs Empire condition **and** Death Cult Empire condition **and** Megacorp condition)
> > - **[[Civics/civic_corporate_superstitious_beliefs|Fortune Enterprise]] → [[Jobs/Variants/bureaucrat--corpse_reader|Corpse Reader]] · is part of the variant condition** (`exact`) — swap trigger via `bureaucrat_is_corpse_reader`, `is_death_cult_empire`, `is_superstitious_beliefs_empire` — `Ethics and Civics Classic:common/pop_jobs/02_specialist_jobs_EaC.txt:1688-1698`
> >   - Interaction: Part of the activation condition: (Superstitious Beliefs Empire condition **and** Death Cult Empire condition **and** not Megacorp)
> >   - Condition: (Superstitious Beliefs Empire condition **and** Death Cult Empire condition **and** not Megacorp)
> > - **[[Civics/civic_corporate_superstitious_beliefs|Fortune Enterprise]] → [[Jobs/Variants/bureaucrat--fire_seer|Fire Seer]] · is part of the variant condition** (`exact`) — swap trigger via `bureaucrat_is_fire_dancer`, `bureaucrat_is_fire_seer`, `is_superstitious_beliefs_empire` — `Ethics and Civics Classic:common/pop_jobs/02_specialist_jobs_EaC.txt:1555-1565`
> >   - Interaction: Part of the activation condition: (Fire Dancer condition **and** Superstitious Beliefs Empire condition)
> >   - Condition: (Fire Dancer condition **and** Superstitious Beliefs Empire condition)
> > - **[[Civics/civic_corporate_superstitious_beliefs|Fortune Enterprise]] → [[Jobs/Variants/bureaucrat--superstitious_beliefs_priest|Spirit Medium]] · is part of the variant condition** (`exact`) — swap trigger via `bureaucrat_is_superstitious_beliefs_priest`, `is_superstitious_beliefs_empire` — `Ethics and Civics Classic:common/pop_jobs/02_specialist_jobs_EaC.txt:1655-1665`
> >   - Interaction: Part of the activation condition: (Superstitious Beliefs Empire condition **and** not Death Cult Empire **and** not Megacorp)
> >   - Condition: (Superstitious Beliefs Empire condition **and** not Death Cult Empire **and** not Megacorp)
> > - **[[Civics/civic_corporate_superstitious_beliefs|Fortune Enterprise]] → [[Jobs/Variants/bureaucrat--superstitious_beliefs_priest_corporate|Fortune Teller]] · is part of the variant condition** (`exact`) — swap trigger via `bureaucrat_is_superstitious_beliefs_priest_corporate`, `is_megacorp`, `is_superstitious_beliefs_empire` — `Ethics and Civics Classic:common/pop_jobs/02_specialist_jobs_EaC.txt:1666-1676`
> >   - Interaction: Part of the activation condition: (Superstitious Beliefs Empire condition **and** not Death Cult Empire **and** Megacorp condition)
> >   - Condition: (Superstitious Beliefs Empire condition **and** not Death Cult Empire **and** Megacorp condition)
> > - **[[Civics/civic_corporate_superstitious_beliefs|Fortune Enterprise]] → [[Jobs/Variants/politician--blazewright|Blazewright]] · is part of the variant condition** (`exact`) — swap trigger via `is_superstitious_beliefs_empire`, `politician_is_blazewright`, `politician_is_fire_oracle` — `Ethics and Civics Classic:common/pop_jobs/01_ruler_jobs_EaC.txt:76-84`
> >   - Interaction: Part of the activation condition: (Fire Oracle condition **and** not Politician Is Noble **and** Superstitious Beliefs Empire condition)
> >   - Condition: (Fire Oracle condition **and** not Politician Is Noble **and** Superstitious Beliefs Empire condition)
> > - **[[Civics/civic_corporate_superstitious_beliefs|Fortune Enterprise]] → [[Jobs/Variants/politician--blazing_harbinger|Blazing Harbinger]] · is part of the variant condition** (`exact`) — swap trigger via `is_superstitious_beliefs_empire`, `politician_is_blazing_harbinger`, `politician_is_fire_oracle`, `politician_is_noble` — `Ethics and Civics Classic:common/pop_jobs/01_ruler_jobs_EaC.txt:112-120`
> >   - Interaction: Part of the activation condition: (Fire Oracle condition **and** Noble condition **and** Superstitious Beliefs Empire condition)
> >   - Condition: (Fire Oracle condition **and** Noble condition **and** Superstitious Beliefs Empire condition)
> > - **[[Civics/civic_corporate_superstitious_beliefs|Fortune Enterprise]] → [[Jobs/Variants/politician--superstitious_beliefs_high_priest|High Astrologist]] · is part of the variant condition** (`exact`) — swap trigger via `is_superstitious_beliefs_empire`, `politician_is_superstitious_beliefs_high_priest` — `Ethics and Civics Classic:common/pop_jobs/01_ruler_jobs_EaC.txt:159-167`
> >   - Interaction: Part of the activation condition: (Superstitious Beliefs Empire condition **and** not Megacorp)
> >   - Condition: (Superstitious Beliefs Empire condition **and** not Megacorp)
> > - **[[Civics/civic_corporate_superstitious_beliefs|Fortune Enterprise]] → [[Jobs/Variants/politician--superstitious_beliefs_high_priest_corporate|Fortune Broker]] · is part of the variant condition** (`exact`) — swap trigger via `is_megacorp`, `is_superstitious_beliefs_empire`, `politician_is_superstitious_beliefs_high_priest_corporate` — `Ethics and Civics Classic:common/pop_jobs/01_ruler_jobs_EaC.txt:168-176`
> >   - Interaction: Part of the activation condition: (Superstitious Beliefs Empire condition **and** Megacorp condition)
> >   - Condition: (Superstitious Beliefs Empire condition **and** Megacorp condition)

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
