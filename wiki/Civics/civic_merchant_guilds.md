---
entity_type: "civic"
game_id: "civic_merchant_guilds"
name: "Financial Elite"
aliases:
  - "Financial Elite"
  - "Merchant Guilds"
source_type: "vanilla-override"
job_count: 1
job_variant_count: 4
council_position_count: 1
cover: "[[Assets/Icons/Civics/civic_merchant_guilds.png]]"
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

# Financial Elite

![[Assets/Icons/Civics/civic_merchant_guilds.png|112]]

> [!summary] At a glance
> In this society wealth equals power. The upper echelons of society are occupied by the rich, while working class people are being systematically oppressed.
>
> Ruthless Capitalism considered an advanced version of this civic.

## Civic effects

- Capital Buildings transform Politician Jobs into [[Jobs/Variants/politician--mogul|Mogul]] Jobs.
- The Galactic Stock Exchange provides an additional +100 [[Jobs/Variants/politician--mogul|Mogul]] Jobs and increases planetary Trade.

Exploitation:
- Each [[Jobs/Variants/politician--mogul|Mogul]] increases local workers Energy Credits output.
- Starts with the Global Energy Management technology.

Corporate Lobbying:
- The Entrepreneurs faction provides additional approval.
- The Commercial Forum Corporate Building generates additional Trade and adds +200 Trader jobs to our Capital.
- The Executive Retreat Corporate Building generates additional Trade and adds +200 Trader jobs to our Capital.

### Scripted modifiers

- **Cat Ruler Political Power:** +100%
- **Cat Worker Political Power:** -25%
- **Cat Worker Happiness:** -5%
- **Attunement The Instrument Of Desire:** `@civic_attunement1`

## Job interactions

### [[Jobs/politician|Politician]]

- +1 [[Jobs/politician|Politician]] job per 25 Pops
- Planet effects — Amenities: +400 (scales with Job Amenities modifiers)
- Produces -1.5 Unity; Produces +6 Trade — when Merchant condition **or** Augmentation Merchant condition **or** Ashbroker condition
- Planet effects — Amenities: +100 (scales with Job Amenities modifiers) — when Merchant condition **or** Augmentation Merchant condition
- Planet effects — Energy Production: +3.5%

**Job variants**

- [[Jobs/Variants/politician--ashbroker|Ashbroker]] — replaces [[Jobs/politician|Politician]]
  - **All of the following must be true:**
    - Fire Oracle condition
    - Merchant condition
- [[Jobs/Variants/politician--noble_merchant|High Magnate]] — replaces [[Jobs/politician|Politician]]
  - **All of the following must be true:**
    - Noble condition
    - Merchant condition
- [[Jobs/Variants/politician--mogul|Mogul]] — replaces [[Jobs/politician|Politician]]
  - **One of the following must be true:**
    - Plutocracy condition
    - Galactic Stock Exchange
    - Galactic Commerce Hub
    - Interstellar Commerce Nexus
    - (Branch Office **and** (Holding: Imperial Concession Port **and** Owner: Branch Office Owner))
    - (Branch Office **and** (Holding: Corporate Embassy **and** Owner: Branch Office Owner))
    - (Branch Office **and** (Holding: Disinformation Center **and** Owner: Branch Office Owner))
- [[Jobs/Variants/politician--visionary|Tech Visionary]] — replaces [[Jobs/politician|Politician]]
  - **All of the following must be true:**
    - Merchant condition
    - Science Director condition

## Requirements

### Empire availability

- **Ethics:** not Gestalt Consciousness

### Selection requirements

- **Ethics**
  - **All of the following must be true:**
    - **One of the following must be true:**
      - Competitive
      - Fanatic Competitive
    - **One of the following must be true:**
      - Authoritarian
      - Fanatic Authoritarian
- **Civics**
  - **All of the following must be true:**
    - **None of the following may be true:**
      - [[Civics/civic_state_monopoly|Ruthless Capitalism]]
      - [[Civics/civic_exalted_priesthood|Theocracy]]
      - [[Civics/civic_imperial_cult|Imperial Cult]]
      - [[Civics/civic_divine_council|Divine Council]]
      - [[Civics/civic_spiritual_democracy|Theocratic Republic]]
      - [[Civics/civic_technocracy|Technocracy]]
      - [[Civics/civic_cyber_dictatorship|Cyber Dictatorship]]
      - [[Civics/civic_science_directorate|Science Directorate]]
      - [[Civics/civic_cyber_demos_cratos|Cyber Democracy]]
      - [[Civics/civic_stratocracy|Ordered Stratocracy]]
      - [[Civics/civic_military_dictatorship|War Lord]]
      - [[Civics/civic_military_dictatorship_corporate|Pirate Lord]]
      - [[Civics/civic_military_junta|Military Council]]
      - [[Civics/civic_citizen_service|Stratocratic Republic]]
      - [[Civics/civic_bureaucracy|Enlightened Bureaucracy]]
      - [[Civics/civic_philosopher_king|Sage King]]
      - [[Civics/civic_executive_committee|Philosophers Assembly]]
      - [[Civics/civic_peaceful_republic|Utopian Democracy]]
    - not [[Civics/civic_meritocratic_capitalism|Meritocratic Capitalism]]
- **Origin**
  - **None of the following may be true:**
    - Pre-Industrial Age
    - Industrial Age

## Council position

### Director of Trade

**Eligible leaders:** Official

**Per Councilor level**

- **Politicians Trade Production:** +3%

_Source: `vanilla:common/governments/councilors/00_councilors.txt:869-881`_

> [!info]- Technical details and source
> **Game ID:** `civic_merchant_guilds`
>
> **Classification:** Vanilla Override
>
> **Effective source:** `Ethics and Civics Classic:common/governments/civics/EaC_civics.txt:2715-2809`
>
> **Definitions in the playset:** 2 (the file that loads last wins)
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_merchant_guilds|Financial Elite]] → [[Jobs/politician|Politician]] · grants jobs** (`exact`) — modifier `job_politician_per_pop` — `Ethics and Civics Classic:common/governments/civics/EaC_civics.txt:2773`
> >   - Interaction: +1 [[Jobs/politician|Politician]] job per 25 Pops
> > - **[[Civics/civic_merchant_guilds|Financial Elite]] → [[Jobs/politician|Politician]] · changes output or upkeep** (`exact`) — conditional job block `triggered_planet_modifier` via `is_plutocracy`, `is_superstitious_beliefs_empire`, `is_theocracy`, `is_transcendent_authority`, `politician_is_ashbroker`, `politician_is_blazewright`, `politician_is_blazing_harbinger`, `politician_is_fire_oracle`, `politician_is_high_priest`, `politician_is_merchant`, `politician_is_noble`, `politician_is_pyrocrat`, `politician_is_radiant_priest` — `Ethics and Civics Classic:common/pop_jobs/01_ruler_jobs_EaC.txt:503-516`; conditional job block `triggered_planet_modifier` via `is_plutocracy`, `is_superstitious_beliefs_empire`, `is_theocracy`, `is_transcendent_authority`, `politician_is_ashbroker`, `politician_is_blazewright`, `politician_is_blazing_harbinger`, `politician_is_fire_oracle`, `politician_is_high_priest`, `politician_is_merchant`, `politician_is_noble`, `politician_is_pyrocrat`, `politician_is_radiant_priest` — `Ethics and Civics Classic:common/pop_jobs/01_ruler_jobs_EaC.txt:713-726`
> >   - Interaction: Planet effects — Amenities: +400 (scales with Job Amenities modifiers)
> >   - Condition: (Fire Oracle condition **or** Blazewright condition **or** Blazing Harbinger condition **or** Radiant Priest condition **or** Pyrocrat condition **or** Ashbroker condition)
> > - **[[Civics/civic_merchant_guilds|Financial Elite]] → [[Jobs/politician|Politician]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` via `is_plutocracy`, `politician_is_ashbroker`, `politician_is_augmentation_merchant`, `politician_is_fire_oracle`, `politician_is_merchant` — `Ethics and Civics Classic:common/pop_jobs/01_ruler_jobs_EaC.txt:415-427`
> >   - Interaction: Produces -1.5 Unity; Produces +6 Trade — when Merchant condition **or** Augmentation Merchant condition **or** Ashbroker condition
> >   - Condition: (Merchant condition **or** Augmentation Merchant condition **or** Ashbroker condition)
> > - **[[Civics/civic_merchant_guilds|Financial Elite]] → [[Jobs/politician|Politician]] · changes output or upkeep** (`exact`) — conditional job block `triggered_planet_modifier` via `is_plutocracy`, `politician_is_augmentation_merchant`, `politician_is_merchant` — `Ethics and Civics Classic:common/pop_jobs/01_ruler_jobs_EaC.txt:622-631`
> >   - Interaction: Planet effects — Amenities: +100 (scales with Job Amenities modifiers) — when Merchant condition **or** Augmentation Merchant condition
> >   - Condition: (Merchant condition **or** Augmentation Merchant condition)
> > - **[[Civics/civic_merchant_guilds|Financial Elite]] → [[Jobs/politician|Politician]] · changes output or upkeep** (`exact`) — conditional job block `triggered_planet_modifier` — `Ethics and Civics Classic:common/pop_jobs/01_ruler_jobs_EaC.txt:632-639`
> >   - Interaction: Planet effects — Energy Production: +3.5%
> >   - Condition: [[Civics/civic_merchant_guilds|Financial Elite]]
> > - **[[Civics/civic_merchant_guilds|Financial Elite]] → [[Jobs/Variants/politician--ashbroker|Ashbroker]] · is part of the variant condition** (`exact`) — swap trigger via `is_plutocracy`, `politician_is_ashbroker`, `politician_is_fire_oracle`, `politician_is_merchant` — `Ethics and Civics Classic:common/pop_jobs/01_ruler_jobs_EaC.txt:103-111`
> >   - Interaction: Part of the activation condition: (Fire Oracle condition **and** Merchant condition)
> >   - Condition: (Fire Oracle condition **and** Merchant condition)
> > - **[[Civics/civic_merchant_guilds|Financial Elite]] → [[Jobs/Variants/politician--mogul|Mogul]] · is part of the variant condition** (`exact`) — swap trigger via `is_plutocracy`, `politician_is_merchant` — `Ethics and Civics Classic:common/pop_jobs/01_ruler_jobs_EaC.txt:40-48`
> >   - Interaction: Part of the activation condition: (Plutocracy condition **or** Galactic Stock Exchange **or** Galactic Commerce Hub **or** Interstellar Commerce Nexus **or** (Branch Office **and** (Holding: Imperial Concession Port **and** Owner: Branch Office Owner)) **or** (Branch Office **and** (Holding: Corporate Embassy **and** Owner: Branch Office Owner)) **or** (Branch Office **and** (Holding: Disinformation Center **and** Owner: Branch Office Owner)))
> >   - Condition: (Plutocracy condition **or** Galactic Stock Exchange **or** Galactic Commerce Hub **or** Interstellar Commerce Nexus **or** (Branch Office **and** (Holding: Imperial Concession Port **and** Owner: Branch Office Owner)) **or** (Branch Office **and** (Holding: Corporate Embassy **and** Owner: Branch Office Owner)) **or** (Branch Office **and** (Holding: Disinformation Center **and** Owner: Branch Office Owner)))
> > - **[[Civics/civic_merchant_guilds|Financial Elite]] → [[Jobs/Variants/politician--noble_merchant|High Magnate]] · is part of the variant condition** (`exact`) — swap trigger via `is_plutocracy`, `politician_is_merchant`, `politician_is_noble` — `Ethics and Civics Classic:common/pop_jobs/01_ruler_jobs_EaC.txt:186-195`
> >   - Interaction: Part of the activation condition: (Noble condition **and** Merchant condition)
> >   - Condition: (Noble condition **and** Merchant condition)
> > - **[[Civics/civic_merchant_guilds|Financial Elite]] → [[Jobs/Variants/politician--visionary|Tech Visionary]] · is part of the variant condition** (`exact`) — swap trigger via `is_plutocracy`, `is_technocracy`, `politician_is_merchant`, `politician_is_science_director`, `politician_is_visionary` — `Ethics and Civics Classic:common/pop_jobs/01_ruler_jobs_EaC.txt:177-185`
> >   - Interaction: Part of the activation condition: (Merchant condition **and** Science Director condition)
> >   - Condition: (Merchant condition **and** Science Director condition)

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
