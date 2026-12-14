---
entity_type: "civic"
game_id: "civic_state_monopoly"
name: "Ruthless Capitalism"
aliases:
  - "Ruthless Capitalism"
  - "State Monopoly"
source_type: "mod-new"
job_count: 2
job_variant_count: 4
council_position_count: 1
cover: "[[Assets/Icons/Civics/civic_state_monopoly.png]]"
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

# Ruthless Capitalism

![[Assets/Icons/Civics/civic_state_monopoly.png|112]]

> [!summary] At a glance
> A socio-economic dystopia, where all political power is concentrated in the hands of oligarchs and their corporations, which cruelly exploit the rest of the population for the sake of endlessly increasing their wealth.
>
> Considered an advanced version of the Financial Elite civic.

## Civic effects

- Capital Buildings replace [[Jobs/politician|Politician]] jobs with [[Jobs/Variants/politician--mogul|Mogul]] jobs.
- The Galactic Stock Exchange provides an additional +100 [[Jobs/Variants/politician--mogul|Mogul]] jobs and increases planetary Trade.
- Ruthless Exploitation: each [[Jobs/Variants/politician--mogul|Mogul]] increases local workers Energy Credits and Minerals output.

- Starts with the Global Energy Management and Planetary Power Grid technologies.
- Corporate Lobbying: The Entrepreneurs faction provides additional approval.
- The Executive Retreat Corporate Building generates additional Trade and adds +200 Trader jobs to our Capital.- The Commercial Forum Corporate Building generates additional Trade and adds +200 Trader jobs to our Capital.

### Scripted modifiers

- **Slave Bonus Workforce:** +10%
- **Slave Market Cost:** -25%
- **Cat Ruler Political Power:** +2
- **Cat Worker Political Power:** -0.25
- **Refugee Attraction:** -0.25
- **Cat Worker Happiness:** -0.05
- **Crime:** +15%

## Job interactions

### [[Jobs/corrupt_lawyer|Corrupt Lawyer]]

- Provided through **Union-Busting Lawfirm** (+100 jobs)

### [[Jobs/politician|Politician]]

- +1 [[Jobs/politician|Politician]] job per 25 Pops
- Planet effects — Amenities: +400 (scales with Job Amenities modifiers)
- Produces -1.5 Unity; Produces +6 Trade — when Merchant condition **or** Augmentation Merchant condition **or** Ashbroker condition
- Planet effects — Amenities: +100 (scales with Job Amenities modifiers) — when Merchant condition **or** Augmentation Merchant condition
- Planet effects — Energy Production: +3.5%; Minerals Production: +3.5%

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

- **Civics**
  - **None of the following may be true:**
    - [[Civics/civic_merchant_guilds|Financial Elite]]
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
    - [[Civics/civic_executive_committee|Philosophers Assembly]]
    - [[Civics/civic_philosopher_king|Sage King]]
    - [[Civics/civic_peaceful_republic|Utopian Democracy]]
    - [[Civics/civic_beacon_of_liberty|Spirit of Freedom]]
    - [[Civics/civic_meritocratic_capitalism|Meritocratic Capitalism]]
    - [[Civics/civic_pleasure_seekers|Pleasure Seekers]]
    - [[Civics/civic_corporate_hedonism|Corporate Hedonism]]
- **Authority**
  - **None of the following may be true:**
    - Direct Democracy
    - Indirect Democracy
- **Ethics**
  - **All of the following must be true:**
    - Fanatic Competitive
    - **One of the following must be true:**
      - Authoritarian
      - Fanatic Authoritarian
- **Origin:** not Pre-Industrial Age

## Council position

### Constant

**Eligible leaders:** Commander, Scientist

**Per Councilor level**

- **Cat Worker Political Power:** -0.1

_Source: [`common/governments/councilors/00_ethics_rebuild_councilors.txt:284-300`](../../common/governments/councilors/00_ethics_rebuild_councilors.txt)_

> [!info]- Technical details and source
> **Game ID:** `civic_state_monopoly`
>
> **Classification:** Mod New
>
> **Effective source:** [`common/governments/civics/EaC_civics.txt:4315-4393`](../../common/governments/civics/EaC_civics.txt)
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_state_monopoly|Ruthless Capitalism]] → [[Jobs/corrupt_lawyer|Corrupt Lawyer]] · provides jobs through a structure** (`derived`) — structure availability in `building_union_busting_lawfirm` — [`common/buildings/expanded_branch_office_buildings.txt:262`](../../common/buildings/expanded_branch_office_buildings.txt)
> >   - Interaction: Provided through **Union-Busting Lawfirm** (+100 jobs)
> >   - Condition: ((Branch Office **and** (([[Civics/civic_indentured_assets|Indentured Assets]] **or** [[Civics/civic_state_monopoly|Ruthless Capitalism]]) **and** ([[Civics/civic_criminal_heritage|Criminal Heritage]] **or** [[Civics/civic_ruthless_competition|Ruthless Competition]]))) **and** (Fail Text: Requires Planetary Capital on colony. **and** (Planetary Capital **or** System Capital-Complex **or** Imperial Palace)))
> > - **[[Civics/civic_state_monopoly|Ruthless Capitalism]] → [[Jobs/politician|Politician]] · grants jobs** (`exact`) — modifier `job_politician_per_pop` — [`common/governments/civics/EaC_civics.txt:4380`](../../common/governments/civics/EaC_civics.txt)
> >   - Interaction: +1 [[Jobs/politician|Politician]] job per 25 Pops
> > - **[[Civics/civic_state_monopoly|Ruthless Capitalism]] → [[Jobs/politician|Politician]] · changes output or upkeep** (`exact`) — conditional job block `triggered_planet_modifier` via `is_plutocracy`, `is_superstitious_beliefs_empire`, `is_theocracy`, `is_transcendent_authority`, `politician_is_ashbroker`, `politician_is_blazewright`, `politician_is_blazing_harbinger`, `politician_is_fire_oracle`, `politician_is_high_priest`, `politician_is_merchant`, `politician_is_noble`, `politician_is_pyrocrat`, `politician_is_radiant_priest` — [`common/pop_jobs/01_ruler_jobs_EaC.txt:503-516`](../../common/pop_jobs/01_ruler_jobs_EaC.txt); conditional job block `triggered_planet_modifier` via `is_plutocracy`, `is_superstitious_beliefs_empire`, `is_theocracy`, `is_transcendent_authority`, `politician_is_ashbroker`, `politician_is_blazewright`, `politician_is_blazing_harbinger`, `politician_is_fire_oracle`, `politician_is_high_priest`, `politician_is_merchant`, `politician_is_noble`, `politician_is_pyrocrat`, `politician_is_radiant_priest` — [`common/pop_jobs/01_ruler_jobs_EaC.txt:713-726`](../../common/pop_jobs/01_ruler_jobs_EaC.txt)
> >   - Interaction: Planet effects — Amenities: +400 (scales with Job Amenities modifiers)
> >   - Condition: (Fire Oracle condition **or** Blazewright condition **or** Blazing Harbinger condition **or** Radiant Priest condition **or** Pyrocrat condition **or** Ashbroker condition)
> > - **[[Civics/civic_state_monopoly|Ruthless Capitalism]] → [[Jobs/politician|Politician]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` via `is_plutocracy`, `politician_is_ashbroker`, `politician_is_augmentation_merchant`, `politician_is_fire_oracle`, `politician_is_merchant` — [`common/pop_jobs/01_ruler_jobs_EaC.txt:415-427`](../../common/pop_jobs/01_ruler_jobs_EaC.txt)
> >   - Interaction: Produces -1.5 Unity; Produces +6 Trade — when Merchant condition **or** Augmentation Merchant condition **or** Ashbroker condition
> >   - Condition: (Merchant condition **or** Augmentation Merchant condition **or** Ashbroker condition)
> > - **[[Civics/civic_state_monopoly|Ruthless Capitalism]] → [[Jobs/politician|Politician]] · changes output or upkeep** (`exact`) — conditional job block `triggered_planet_modifier` via `is_plutocracy`, `politician_is_augmentation_merchant`, `politician_is_merchant` — [`common/pop_jobs/01_ruler_jobs_EaC.txt:622-631`](../../common/pop_jobs/01_ruler_jobs_EaC.txt)
> >   - Interaction: Planet effects — Amenities: +100 (scales with Job Amenities modifiers) — when Merchant condition **or** Augmentation Merchant condition
> >   - Condition: (Merchant condition **or** Augmentation Merchant condition)
> > - **[[Civics/civic_state_monopoly|Ruthless Capitalism]] → [[Jobs/politician|Politician]] · changes output or upkeep** (`exact`) — conditional job block `triggered_planet_modifier` — [`common/pop_jobs/01_ruler_jobs_EaC.txt:640-648`](../../common/pop_jobs/01_ruler_jobs_EaC.txt)
> >   - Interaction: Planet effects — Energy Production: +3.5%; Minerals Production: +3.5%
> >   - Condition: [[Civics/civic_state_monopoly|Ruthless Capitalism]]
> > - **[[Civics/civic_state_monopoly|Ruthless Capitalism]] → [[Jobs/Variants/politician--ashbroker|Ashbroker]] · is part of the variant condition** (`exact`) — swap trigger via `is_plutocracy`, `politician_is_ashbroker`, `politician_is_fire_oracle`, `politician_is_merchant` — [`common/pop_jobs/01_ruler_jobs_EaC.txt:103-111`](../../common/pop_jobs/01_ruler_jobs_EaC.txt)
> >   - Interaction: Part of the activation condition: (Fire Oracle condition **and** Merchant condition)
> >   - Condition: (Fire Oracle condition **and** Merchant condition)
> > - **[[Civics/civic_state_monopoly|Ruthless Capitalism]] → [[Jobs/Variants/politician--mogul|Mogul]] · is part of the variant condition** (`exact`) — swap trigger via `is_plutocracy`, `politician_is_merchant` — [`common/pop_jobs/01_ruler_jobs_EaC.txt:40-48`](../../common/pop_jobs/01_ruler_jobs_EaC.txt)
> >   - Interaction: Part of the activation condition: (Plutocracy condition **or** Galactic Stock Exchange **or** Galactic Commerce Hub **or** Interstellar Commerce Nexus **or** (Branch Office **and** (Holding: Imperial Concession Port **and** Owner: Branch Office Owner)) **or** (Branch Office **and** (Holding: Corporate Embassy **and** Owner: Branch Office Owner)) **or** (Branch Office **and** (Holding: Disinformation Center **and** Owner: Branch Office Owner)))
> >   - Condition: (Plutocracy condition **or** Galactic Stock Exchange **or** Galactic Commerce Hub **or** Interstellar Commerce Nexus **or** (Branch Office **and** (Holding: Imperial Concession Port **and** Owner: Branch Office Owner)) **or** (Branch Office **and** (Holding: Corporate Embassy **and** Owner: Branch Office Owner)) **or** (Branch Office **and** (Holding: Disinformation Center **and** Owner: Branch Office Owner)))
> > - **[[Civics/civic_state_monopoly|Ruthless Capitalism]] → [[Jobs/Variants/politician--noble_merchant|High Magnate]] · is part of the variant condition** (`exact`) — swap trigger via `is_plutocracy`, `politician_is_merchant`, `politician_is_noble` — [`common/pop_jobs/01_ruler_jobs_EaC.txt:186-195`](../../common/pop_jobs/01_ruler_jobs_EaC.txt)
> >   - Interaction: Part of the activation condition: (Noble condition **and** Merchant condition)
> >   - Condition: (Noble condition **and** Merchant condition)
> > - **[[Civics/civic_state_monopoly|Ruthless Capitalism]] → [[Jobs/Variants/politician--visionary|Tech Visionary]] · is part of the variant condition** (`exact`) — swap trigger via `is_plutocracy`, `is_technocracy`, `politician_is_merchant`, `politician_is_science_director`, `politician_is_visionary` — [`common/pop_jobs/01_ruler_jobs_EaC.txt:177-185`](../../common/pop_jobs/01_ruler_jobs_EaC.txt)
> >   - Interaction: Part of the activation condition: (Merchant condition **and** Science Director condition)
> >   - Condition: (Merchant condition **and** Science Director condition)

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
