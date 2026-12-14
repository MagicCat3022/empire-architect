---
entity_type: "civic"
game_id: "civic_pyrolatry"
name: "Fire Cult"
aliases:
  - "Fire Cult"
  - "Pyrolatry"
source_type: "vanilla-reference"
job_count: 1
job_variant_count: 10
council_position_count: 0
cover: "[[Assets/Icons/Civics/civic_pyrolatry.png]]"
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

# Fire Cult

![[Assets/Icons/Civics/civic_pyrolatry.png|112]]

> [!summary] At a glance
> Forged by generations of extreme hardship, this society believes in survival through unity, and unity through survival. Only fire-born struggle can bind them tightly enough to endure a cold, uncaring galaxy.

## Civic effects

- The Scourge of the Volcano faction forms shortly after game start.
- Fire Cult Priesthood Jobs.
- Allows the recruitment of Ember Legion armies on planets with Habitability $@inf_ember_legion_max_habitability|0%$ or less.
- Grants access to the Blazing Scourge Colony Decision which creates Blazing Scourge Blockers.
- Synergizes with Civics: [[Civics/civic_superstitious_beliefs|Superstitious Beliefs]], [[Civics/civic_exalted_priesthood|Theocracy]], [[Civics/civic_death_cult|Death Cult]], [[Civics/civic_aristocratic_elite|Patrimonial Aristocracy]], and [[Civics/civic_merchant_guilds|Financial Elite]].

### Scripted modifiers

- **Low Habitability Bureaucrat Bonus Workforce:** +25%

## Job interactions

### [[Jobs/bureaucrat|Bureaucrat]]

**Job variants**

- [[Jobs/Variants/bureaucrat--cremator|Cremator]] — replaces [[Jobs/bureaucrat|Bureaucrat]]
  - **All of the following must be true:**
    - Fire Dancer condition
    - Death Cult Empire condition
- [[Jobs/Variants/bureaucrat--fire_dancer|Fire Dancer]] — replaces [[Jobs/bureaucrat|Bureaucrat]] when [[Civics/civic_pyrolatry|Fire Cult]]
- [[Jobs/Variants/bureaucrat--fire_seer|Fire Seer]] — replaces [[Jobs/bureaucrat|Bureaucrat]]
  - **All of the following must be true:**
    - Fire Dancer condition
    - Superstitious Beliefs Empire condition
- [[Jobs/Variants/bureaucrat--pyromancer|Pyromancer]] — replaces [[Jobs/bureaucrat|Bureaucrat]]
  - **All of the following must be true:**
    - Fire Dancer condition
    - ([[Civics/civic_aristocratic_elite|Patrimonial Aristocracy]] **or** Cyber Imperial condition)

### [[Jobs/politician|Politician]]

- Produces +1.5 Unity — when Blazewright condition **and** Radiant Priest condition
- Planet effects — Amenities: +400 (scales with Job Amenities modifiers)
- Produces +1 Unity — when High Priest condition **or** Fire Oracle condition
- Produces -1.5 Unity; Produces +6 Trade — when Merchant condition **or** Augmentation Merchant condition **or** Ashbroker condition
- Produces +2 Unity; Planet effects — Stability: `@inf_dancer_stability` — when Blazing Harbinger condition

**Job variants**

- [[Jobs/Variants/politician--ashbroker|Ashbroker]] — replaces [[Jobs/politician|Politician]]
  - **All of the following must be true:**
    - Fire Oracle condition
    - Merchant condition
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
- [[Jobs/Variants/politician--fire_oracle|Fire Oracle]] — replaces [[Jobs/politician|Politician]]
  - **All of the following must be true:**
    - [[Civics/civic_pyrolatry|Fire Cult]]
    - Who: Owner Main Species
- [[Jobs/Variants/politician--pyrocrat|Pyrocrat]] — replaces [[Jobs/politician|Politician]]
  - **All of the following must be true:**
    - Fire Oracle condition
    - Noble condition
    - not Superstitious Beliefs Empire
- [[Jobs/Variants/politician--radiant_priest|Radiant Priest]] — replaces [[Jobs/politician|Politician]]
  - **All of the following must be true:**
    - Fire Oracle condition
    - High Priest condition

## Requirements

### Empire availability

- **Ethics:** not Gestalt Consciousness
- **Authority:** not Corporate

### Selection requirements

- not Nomadic
- **Ethics**
  - **One of the following must be true:**
    - Spiritualist
    - Fanatic Spiritualist
    - Absolute Spiritualist
- **Origin**
  - **None of the following may be true:**
    - Cybernetic Creed
    - Ocean Paradise
- **Traits:** not Aquatic

> [!info]- Technical details and source
> **Game ID:** `civic_pyrolatry`
>
> **Classification:** Vanilla Reference
>
> **Effective source:** `vanilla:common/governments/civics/00_civics.txt:4391-4425`
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_pyrolatry|Fire Cult]] → [[Jobs/politician|Politician]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` via `is_superstitious_beliefs_empire`, `is_theocracy`, `is_transcendent_authority`, `politician_is_blazewright`, `politician_is_fire_oracle`, `politician_is_high_priest`, `politician_is_radiant_priest` — [`common/pop_jobs/01_ruler_jobs_EaC.txt:379-387`](../../common/pop_jobs/01_ruler_jobs_EaC.txt)
> >   - Interaction: Produces +1.5 Unity — when Blazewright condition **and** Radiant Priest condition
> >   - Condition: (Blazewright condition **and** Radiant Priest condition)
> > - **[[Civics/civic_pyrolatry|Fire Cult]] → [[Jobs/politician|Politician]] · changes output or upkeep** (`exact`) — conditional job block `triggered_planet_modifier` via `is_plutocracy`, `is_superstitious_beliefs_empire`, `is_theocracy`, `is_transcendent_authority`, `politician_is_ashbroker`, `politician_is_blazewright`, `politician_is_blazing_harbinger`, `politician_is_fire_oracle`, `politician_is_high_priest`, `politician_is_merchant`, `politician_is_noble`, `politician_is_pyrocrat`, `politician_is_radiant_priest` — [`common/pop_jobs/01_ruler_jobs_EaC.txt:503-516`](../../common/pop_jobs/01_ruler_jobs_EaC.txt); conditional job block `triggered_planet_modifier` via `is_plutocracy`, `is_superstitious_beliefs_empire`, `is_theocracy`, `is_transcendent_authority`, `politician_is_ashbroker`, `politician_is_blazewright`, `politician_is_blazing_harbinger`, `politician_is_fire_oracle`, `politician_is_high_priest`, `politician_is_merchant`, `politician_is_noble`, `politician_is_pyrocrat`, `politician_is_radiant_priest` — [`common/pop_jobs/01_ruler_jobs_EaC.txt:713-726`](../../common/pop_jobs/01_ruler_jobs_EaC.txt)
> >   - Interaction: Planet effects — Amenities: +400 (scales with Job Amenities modifiers)
> >   - Condition: (Fire Oracle condition **or** Blazewright condition **or** Blazing Harbinger condition **or** Radiant Priest condition **or** Pyrocrat condition **or** Ashbroker condition)
> > - **[[Civics/civic_pyrolatry|Fire Cult]] → [[Jobs/politician|Politician]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` via `is_theocracy`, `is_transcendent_authority`, `politician_is_fire_oracle`, `politician_is_high_priest` — [`common/pop_jobs/01_ruler_jobs_EaC.txt:349-359`](../../common/pop_jobs/01_ruler_jobs_EaC.txt)
> >   - Interaction: Produces +1 Unity — when High Priest condition **or** Fire Oracle condition
> >   - Condition: (High Priest condition **or** Fire Oracle condition)
> > - **[[Civics/civic_pyrolatry|Fire Cult]] → [[Jobs/politician|Politician]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` via `is_plutocracy`, `politician_is_ashbroker`, `politician_is_augmentation_merchant`, `politician_is_fire_oracle`, `politician_is_merchant` — [`common/pop_jobs/01_ruler_jobs_EaC.txt:415-427`](../../common/pop_jobs/01_ruler_jobs_EaC.txt)
> >   - Interaction: Produces -1.5 Unity; Produces +6 Trade — when Merchant condition **or** Augmentation Merchant condition **or** Ashbroker condition
> >   - Condition: (Merchant condition **or** Augmentation Merchant condition **or** Ashbroker condition)
> > - **[[Civics/civic_pyrolatry|Fire Cult]] → [[Jobs/politician|Politician]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` via `is_superstitious_beliefs_empire`, `politician_is_blazing_harbinger`, `politician_is_fire_oracle`, `politician_is_noble` — [`common/pop_jobs/01_ruler_jobs_EaC.txt:388-395`](../../common/pop_jobs/01_ruler_jobs_EaC.txt); conditional job block `triggered_planet_modifier` via `is_superstitious_beliefs_empire`, `politician_is_blazing_harbinger`, `politician_is_fire_oracle`, `politician_is_noble` — [`common/pop_jobs/01_ruler_jobs_EaC.txt:517-522`](../../common/pop_jobs/01_ruler_jobs_EaC.txt); conditional job block `triggered_planet_modifier` via `is_superstitious_beliefs_empire`, `politician_is_blazing_harbinger`, `politician_is_fire_oracle`, `politician_is_noble` — [`common/pop_jobs/01_ruler_jobs_EaC.txt:727-732`](../../common/pop_jobs/01_ruler_jobs_EaC.txt)
> >   - Interaction: Produces +2 Unity; Planet effects — Stability: `@inf_dancer_stability` — when Blazing Harbinger condition
> >   - Condition: Blazing Harbinger condition
> > - **[[Civics/civic_pyrolatry|Fire Cult]] → [[Jobs/Variants/bureaucrat--cremator|Cremator]] · is part of the variant condition** (`exact`) — swap trigger via `bureaucrat_is_cremator`, `bureaucrat_is_fire_dancer`, `is_death_cult_empire` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:1578-1588`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Part of the activation condition: (Fire Dancer condition **and** Death Cult Empire condition)
> >   - Condition: (Fire Dancer condition **and** Death Cult Empire condition)
> > - **[[Civics/civic_pyrolatry|Fire Cult]] → [[Jobs/Variants/bureaucrat--fire_dancer|Fire Dancer]] · is part of the variant condition** (`exact`) — swap trigger via `bureaucrat_is_fire_dancer` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:1521-1531`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Part of the activation condition: [[Civics/civic_pyrolatry|Fire Cult]]
> >   - Condition: [[Civics/civic_pyrolatry|Fire Cult]]
> > - **[[Civics/civic_pyrolatry|Fire Cult]] → [[Jobs/Variants/bureaucrat--fire_seer|Fire Seer]] · is part of the variant condition** (`exact`) — swap trigger via `bureaucrat_is_fire_dancer`, `bureaucrat_is_fire_seer`, `is_superstitious_beliefs_empire` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:1556-1566`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Part of the activation condition: (Fire Dancer condition **and** Superstitious Beliefs Empire condition)
> >   - Condition: (Fire Dancer condition **and** Superstitious Beliefs Empire condition)
> > - **[[Civics/civic_pyrolatry|Fire Cult]] → [[Jobs/Variants/bureaucrat--pyromancer|Pyromancer]] · is part of the variant condition** (`exact`) — swap trigger via `bureaucrat_is_fire_dancer`, `bureaucrat_is_pyromancer`, `is_cyber_imperial`, `is_imperial_authority` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:1567-1577`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Part of the activation condition: (Fire Dancer condition **and** ([[Civics/civic_aristocratic_elite|Patrimonial Aristocracy]] **or** Cyber Imperial condition))
> >   - Condition: (Fire Dancer condition **and** ([[Civics/civic_aristocratic_elite|Patrimonial Aristocracy]] **or** Cyber Imperial condition))
> > - **[[Civics/civic_pyrolatry|Fire Cult]] → [[Jobs/Variants/politician--ashbroker|Ashbroker]] · is part of the variant condition** (`exact`) — swap trigger via `is_plutocracy`, `politician_is_ashbroker`, `politician_is_fire_oracle`, `politician_is_merchant` — [`common/pop_jobs/01_ruler_jobs_EaC.txt:103-111`](../../common/pop_jobs/01_ruler_jobs_EaC.txt)
> >   - Interaction: Part of the activation condition: (Fire Oracle condition **and** Merchant condition)
> >   - Condition: (Fire Oracle condition **and** Merchant condition)
> > - **[[Civics/civic_pyrolatry|Fire Cult]] → [[Jobs/Variants/politician--blazewright|Blazewright]] · is part of the variant condition** (`exact`) — swap trigger via `is_superstitious_beliefs_empire`, `politician_is_blazewright`, `politician_is_fire_oracle` — [`common/pop_jobs/01_ruler_jobs_EaC.txt:76-84`](../../common/pop_jobs/01_ruler_jobs_EaC.txt)
> >   - Interaction: Part of the activation condition: (Fire Oracle condition **and** not Politician Is Noble **and** Superstitious Beliefs Empire condition)
> >   - Condition: (Fire Oracle condition **and** not Politician Is Noble **and** Superstitious Beliefs Empire condition)
> > - **[[Civics/civic_pyrolatry|Fire Cult]] → [[Jobs/Variants/politician--blazing_harbinger|Blazing Harbinger]] · is part of the variant condition** (`exact`) — swap trigger via `is_superstitious_beliefs_empire`, `politician_is_blazing_harbinger`, `politician_is_fire_oracle`, `politician_is_noble` — [`common/pop_jobs/01_ruler_jobs_EaC.txt:112-120`](../../common/pop_jobs/01_ruler_jobs_EaC.txt)
> >   - Interaction: Part of the activation condition: (Fire Oracle condition **and** Noble condition **and** Superstitious Beliefs Empire condition)
> >   - Condition: (Fire Oracle condition **and** Noble condition **and** Superstitious Beliefs Empire condition)
> > - **[[Civics/civic_pyrolatry|Fire Cult]] → [[Jobs/Variants/politician--fire_oracle|Fire Oracle]] · is part of the variant condition** (`exact`) — swap trigger via `politician_is_fire_oracle` — [`common/pop_jobs/01_ruler_jobs_EaC.txt:67-75`](../../common/pop_jobs/01_ruler_jobs_EaC.txt)
> >   - Interaction: Part of the activation condition: ([[Civics/civic_pyrolatry|Fire Cult]] **and** Who: Owner Main Species)
> >   - Condition: ([[Civics/civic_pyrolatry|Fire Cult]] **and** Who: Owner Main Species)
> > - **[[Civics/civic_pyrolatry|Fire Cult]] → [[Jobs/Variants/politician--pyrocrat|Pyrocrat]] · is part of the variant condition** (`exact`) — swap trigger via `politician_is_fire_oracle`, `politician_is_noble`, `politician_is_pyrocrat` — [`common/pop_jobs/01_ruler_jobs_EaC.txt:94-102`](../../common/pop_jobs/01_ruler_jobs_EaC.txt)
> >   - Interaction: Part of the activation condition: (Fire Oracle condition **and** Noble condition **and** not Superstitious Beliefs Empire)
> >   - Condition: (Fire Oracle condition **and** Noble condition **and** not Superstitious Beliefs Empire)
> > - **[[Civics/civic_pyrolatry|Fire Cult]] → [[Jobs/Variants/politician--radiant_priest|Radiant Priest]] · is part of the variant condition** (`exact`) — swap trigger via `is_theocracy`, `is_transcendent_authority`, `politician_is_fire_oracle`, `politician_is_high_priest`, `politician_is_radiant_priest` — [`common/pop_jobs/01_ruler_jobs_EaC.txt:85-93`](../../common/pop_jobs/01_ruler_jobs_EaC.txt)
> >   - Interaction: Part of the activation condition: (Fire Oracle condition **and** High Priest condition)
> >   - Condition: (Fire Oracle condition **and** High Priest condition)

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
