---
entity_type: "civic"
game_id: "civic_harmonious_hierarchy"
name: "Harmonious Hierarchy"
aliases:
  - "Harmonious Hierarchy"
source_type: "mod-new"
job_count: 3
job_variant_count: 9
council_position_count: 1
cover: "[[Assets/Icons/Civics/civic_harmonious_hierarchy.png]]"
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

# Harmonious Hierarchy

![[Assets/Icons/Civics/civic_harmonious_hierarchy.png|112]]

> [!summary] At a glance
> A certain level of harmony is traditionally maintained between social strata, as the ruling elite runs the state and its economy in the best interests of the lower classes.
>
> This is an alternative version of the Patrimonial Aristocracy civic

## Civic effects

- Capital Buildings replace [[Jobs/politician|Politicians]] with [[Jobs/noble|Nobles]].
- [[Jobs/noble|Nobles]] also produce additional Unity, Stability, Amenities, and reduce Empire Size.

- Noble Estates provide +1 [[Jobs/Variants/politician--noble|Noble]] Jobs per 33 pops, additional Housing and increase planetary Governing Ethics Attraction.

### Scripted modifiers

- **Official Exp Gain:** +40%
- **Empire Size Pops:** -5%

## Job interactions

### [[Jobs/farmer|Farmer]]

- Provided through **Noble Estates** (+100 jobs)

### [[Jobs/politician|Politician]]

- Produces +1 Unity; Planet effects — Stability: +1; Amenities: +500 (scales with Job Amenities modifiers) — when [[Civics/civic_harmonious_hierarchy|Harmonious Hierarchy]] **or** [[Civics/civic_harmonious_hierarchy_corporate|Harmony Between Classes]]
- Planet effects — Amenities: +400 (scales with Job Amenities modifiers)
- Produces +2 Unity; Planet effects — Stability: `@inf_dancer_stability` — when Blazing Harbinger condition
- Planet effects — Stability: +0.5 — when Noble condition
- Provided through **Noble Estates** (+0.03 jobs)

**Job variants**

- [[Jobs/Variants/politician--blazing_harbinger|Blazing Harbinger]] — replaces [[Jobs/politician|Politician]]
  - **All of the following must be true:**
    - Fire Oracle condition
    - Noble condition
    - Superstitious Beliefs Empire condition
- [[Jobs/Variants/politician--noble_merchant|High Magnate]] — replaces [[Jobs/politician|Politician]]
  - **All of the following must be true:**
    - Noble condition
    - Merchant condition
- [[Jobs/Variants/politician--noble|Noble]] — replaces [[Jobs/politician|Politician]]
  - **One of the following must be true:**
    - [[Civics/civic_aristocratic_elite|Patrimonial Aristocracy]]
    - [[Civics/civic_aristocratic_elite_corporate|Patrimonial Aristocracy]]
    - [[Civics/civic_harmonious_hierarchy|Harmonious Hierarchy]]
    - [[Civics/civic_harmonious_hierarchy_corporate|Harmony Between Classes]]
    - Heirs of the Khan
    - Civic: [[Civics/PrimPlayer_civic_heirs_of_the_khan|Heirs of the Khan]]
    - [[Civics/civic_heirs_of_the_khan|Heirs of the Khan]]
- [[Jobs/Variants/politician--noble_commandante|Noble Commander]] — replaces [[Jobs/politician|Politician]]
  - **All of the following must be true:**
    - Noble condition
    - Commandante condition
- [[Jobs/Variants/politician--noble_researcher|Noble Scientist]] — replaces [[Jobs/politician|Politician]]
  - **All of the following must be true:**
    - Noble condition
    - Science Director condition
- [[Jobs/Variants/politician--noble_commandante_pirate|Pirate Noble]] — replaces [[Jobs/politician|Politician]]
  - **All of the following must be true:**
    - Noble condition
    - Commandante Pirate condition
- [[Jobs/Variants/politician--pyrocrat|Pyrocrat]] — replaces [[Jobs/politician|Politician]]
  - **All of the following must be true:**
    - Fire Oracle condition
    - Noble condition
    - not Superstitious Beliefs Empire
- [[Jobs/Variants/politician--sacred_noble|Sacred Noble]] — replaces [[Jobs/politician|Politician]]
  - **All of the following must be true:**
    - Noble condition
    - High Priest condition
- [[Jobs/Variants/politician--noble_supervisor|Sage Aristocrat]] — replaces [[Jobs/politician|Politician]]
  - **All of the following must be true:**
    - Noble condition
    - Supervisor condition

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
      - Authoritarian
      - Fanatic Authoritarian
- **Civics**
  - **None of the following may be true:**
    - [[Civics/civic_stratocracy|Ordered Stratocracy]]
    - [[Civics/civic_military_dictatorship|War Lord]]
    - [[Civics/civic_military_junta|Military Council]]
    - [[Civics/civic_citizen_service|Stratocratic Republic]]
    - [[Civics/civic_genetic_aristocracy|Genetic Aristocracy]]
    - [[Civics/civic_aristocratic_elite|Patrimonial Aristocracy]]
    - [[Civics/civic_meritocracy|Ascended Meritocracy]]
    - [[Civics/civic_shared_burden|Syndicalism]]
    - [[Civics/civic_slaver_guilds|Slaver Guilds]]
    - [[Civics/civic_divine_order|Caste System]]
    - [[Civics/civic_barbaric_despoilers|Barbaric Despoilers]]
    - [[Civics/civic_barbaric_despoilers_khan|The Great Khan's Plan]]
    - [[Civics/civic_heirs_of_the_khan|Heirs of the Khan]]
- **Origin:** not Heirs of the Khan
- **Authority:** not Direct Democracy

## Council position

### Inspector Superior

**Eligible leaders:** Commander, Scientist

**Per Councilor level**

- **Cat Ruler Political Power:** +10%
- **Cat Worker Happiness:** +0.5%

_Source: `Ethics and Civics Classic:common/governments/councilors/00_ethics_rebuild_councilors.txt:809-825`_

> [!info]- Technical details and source
> **Game ID:** `civic_harmonious_hierarchy`
>
> **Classification:** Mod New
>
> **Effective source:** `Ethics and Civics Classic:common/governments/civics/EaC_civics.txt:5595-5648`
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_harmonious_hierarchy|Harmonious Hierarchy]] → [[Jobs/farmer|Farmer]] · provides jobs through a structure** (`derived`) — structure availability in `building_noble_estates` — `Ethics and Civics Classic:common/buildings/ethic_02_government_buildings.txt:110`
> >   - Interaction: Provided through **Noble Estates** (+100 jobs)
> >   - Condition: (([[Civics/civic_aristocratic_elite|Patrimonial Aristocracy]] **or** [[Civics/civic_aristocratic_elite_corporate|Patrimonial Aristocracy]] **or** [[Civics/civic_harmonious_hierarchy|Harmonious Hierarchy]] **or** [[Civics/civic_harmonious_hierarchy_corporate|Harmony Between Classes]] **or** Heirs of the Khan **or** Civic: [[Civics/PrimPlayer_civic_heirs_of_the_khan|Heirs of the Khan]] **or** [[Civics/civic_heirs_of_the_khan|Heirs of the Khan]]) **and** not Modifier: Thrall-World **and** (Ring: Ring Noble Estates **and** Arkship: Arkship Noble Estates))
> > - **[[Civics/civic_harmonious_hierarchy|Harmonious Hierarchy]] → [[Jobs/noble|Noble]] · mentions the job** (`textual`) — localization `civic_tooltip_harmonious_hierarchy_effects` — `Ethics and Civics Classic:localisation/english/replace/ethic_rebuild_l_english.yml:4443`
> >   - Interaction: Mentions the job
> > - **[[Civics/civic_harmonious_hierarchy|Harmonious Hierarchy]] → [[Jobs/politician|Politician]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` — `Ethics and Civics Classic:common/pop_jobs/01_ruler_jobs_EaC.txt:462-474`; conditional job block `triggered_planet_modifier` — `Ethics and Civics Classic:common/pop_jobs/01_ruler_jobs_EaC.txt:666-676`; conditional job block `triggered_planet_modifier` — `Ethics and Civics Classic:common/pop_jobs/01_ruler_jobs_EaC.txt:677-688`
> >   - Interaction: Produces +1 Unity; Planet effects — Stability: +1; Amenities: +500 (scales with Job Amenities modifiers) — when [[Civics/civic_harmonious_hierarchy|Harmonious Hierarchy]] **or** [[Civics/civic_harmonious_hierarchy_corporate|Harmony Between Classes]]
> >   - Condition: ([[Civics/civic_harmonious_hierarchy|Harmonious Hierarchy]] **or** [[Civics/civic_harmonious_hierarchy_corporate|Harmony Between Classes]])
> > - **[[Civics/civic_harmonious_hierarchy|Harmonious Hierarchy]] → [[Jobs/politician|Politician]] · changes output or upkeep** (`exact`) — conditional job block `triggered_planet_modifier` via `is_plutocracy`, `is_superstitious_beliefs_empire`, `is_theocracy`, `is_transcendent_authority`, `politician_is_ashbroker`, `politician_is_blazewright`, `politician_is_blazing_harbinger`, `politician_is_fire_oracle`, `politician_is_high_priest`, `politician_is_merchant`, `politician_is_noble`, `politician_is_pyrocrat`, `politician_is_radiant_priest` — `Ethics and Civics Classic:common/pop_jobs/01_ruler_jobs_EaC.txt:503-516`; conditional job block `triggered_planet_modifier` via `is_plutocracy`, `is_superstitious_beliefs_empire`, `is_theocracy`, `is_transcendent_authority`, `politician_is_ashbroker`, `politician_is_blazewright`, `politician_is_blazing_harbinger`, `politician_is_fire_oracle`, `politician_is_high_priest`, `politician_is_merchant`, `politician_is_noble`, `politician_is_pyrocrat`, `politician_is_radiant_priest` — `Ethics and Civics Classic:common/pop_jobs/01_ruler_jobs_EaC.txt:713-726`
> >   - Interaction: Planet effects — Amenities: +400 (scales with Job Amenities modifiers)
> >   - Condition: (Fire Oracle condition **or** Blazewright condition **or** Blazing Harbinger condition **or** Radiant Priest condition **or** Pyrocrat condition **or** Ashbroker condition)
> > - **[[Civics/civic_harmonious_hierarchy|Harmonious Hierarchy]] → [[Jobs/politician|Politician]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` via `is_superstitious_beliefs_empire`, `politician_is_blazing_harbinger`, `politician_is_fire_oracle`, `politician_is_noble` — `Ethics and Civics Classic:common/pop_jobs/01_ruler_jobs_EaC.txt:388-395`; conditional job block `triggered_planet_modifier` via `is_superstitious_beliefs_empire`, `politician_is_blazing_harbinger`, `politician_is_fire_oracle`, `politician_is_noble` — `Ethics and Civics Classic:common/pop_jobs/01_ruler_jobs_EaC.txt:517-522`; conditional job block `triggered_planet_modifier` via `is_superstitious_beliefs_empire`, `politician_is_blazing_harbinger`, `politician_is_fire_oracle`, `politician_is_noble` — `Ethics and Civics Classic:common/pop_jobs/01_ruler_jobs_EaC.txt:727-732`
> >   - Interaction: Produces +2 Unity; Planet effects — Stability: `@inf_dancer_stability` — when Blazing Harbinger condition
> >   - Condition: Blazing Harbinger condition
> > - **[[Civics/civic_harmonious_hierarchy|Harmonious Hierarchy]] → [[Jobs/politician|Politician]] · changes output or upkeep** (`exact`) — conditional job block `triggered_planet_modifier` via `politician_is_noble` — `Ethics and Civics Classic:common/pop_jobs/01_ruler_jobs_EaC.txt:524-532`
> >   - Interaction: Planet effects — Stability: +0.5 — when Noble condition
> >   - Condition: Noble condition
> > - **[[Civics/civic_harmonious_hierarchy|Harmonious Hierarchy]] → [[Jobs/politician|Politician]] · provides jobs through a structure** (`derived`) — structure availability in `building_noble_estates` — `Ethics and Civics Classic:common/buildings/ethic_02_government_buildings.txt:89`
> >   - Interaction: Provided through **Noble Estates** (+0.03 jobs)
> >   - Condition: (([[Civics/civic_aristocratic_elite|Patrimonial Aristocracy]] **or** [[Civics/civic_aristocratic_elite_corporate|Patrimonial Aristocracy]] **or** [[Civics/civic_harmonious_hierarchy|Harmonious Hierarchy]] **or** [[Civics/civic_harmonious_hierarchy_corporate|Harmony Between Classes]] **or** Heirs of the Khan **or** Civic: [[Civics/PrimPlayer_civic_heirs_of_the_khan|Heirs of the Khan]] **or** [[Civics/civic_heirs_of_the_khan|Heirs of the Khan]]) **and** not Modifier: Thrall-World **and** (Ring: Ring Noble Estates **and** Arkship: Arkship Noble Estates))
> > - **[[Civics/civic_harmonious_hierarchy|Harmonious Hierarchy]] → [[Jobs/Variants/politician--blazing_harbinger|Blazing Harbinger]] · is part of the variant condition** (`exact`) — swap trigger via `is_superstitious_beliefs_empire`, `politician_is_blazing_harbinger`, `politician_is_fire_oracle`, `politician_is_noble` — `Ethics and Civics Classic:common/pop_jobs/01_ruler_jobs_EaC.txt:112-120`
> >   - Interaction: Part of the activation condition: (Fire Oracle condition **and** Noble condition **and** Superstitious Beliefs Empire condition)
> >   - Condition: (Fire Oracle condition **and** Noble condition **and** Superstitious Beliefs Empire condition)
> > - **[[Civics/civic_harmonious_hierarchy|Harmonious Hierarchy]] → [[Jobs/Variants/politician--noble|Noble]] · is part of the variant condition** (`exact`) — swap trigger via `politician_is_noble` — `Ethics and Civics Classic:common/pop_jobs/01_ruler_jobs_EaC.txt:31-39`
> >   - Interaction: Part of the activation condition: ([[Civics/civic_aristocratic_elite|Patrimonial Aristocracy]] **or** [[Civics/civic_aristocratic_elite_corporate|Patrimonial Aristocracy]] **or** [[Civics/civic_harmonious_hierarchy|Harmonious Hierarchy]] **or** [[Civics/civic_harmonious_hierarchy_corporate|Harmony Between Classes]] **or** Heirs of the Khan **or** Civic: [[Civics/PrimPlayer_civic_heirs_of_the_khan|Heirs of the Khan]] **or** [[Civics/civic_heirs_of_the_khan|Heirs of the Khan]])
> >   - Condition: ([[Civics/civic_aristocratic_elite|Patrimonial Aristocracy]] **or** [[Civics/civic_aristocratic_elite_corporate|Patrimonial Aristocracy]] **or** [[Civics/civic_harmonious_hierarchy|Harmonious Hierarchy]] **or** [[Civics/civic_harmonious_hierarchy_corporate|Harmony Between Classes]] **or** Heirs of the Khan **or** Civic: [[Civics/PrimPlayer_civic_heirs_of_the_khan|Heirs of the Khan]] **or** [[Civics/civic_heirs_of_the_khan|Heirs of the Khan]])
> > - **[[Civics/civic_harmonious_hierarchy|Harmonious Hierarchy]] → [[Jobs/Variants/politician--noble_commandante|Noble Commander]] · is part of the variant condition** (`exact`) — swap trigger via `is_stratocracy`, `politician_is_commandante`, `politician_is_noble` — `Ethics and Civics Classic:common/pop_jobs/01_ruler_jobs_EaC.txt:252-261`
> >   - Interaction: Part of the activation condition: (Noble condition **and** Commandante condition)
> >   - Condition: (Noble condition **and** Commandante condition)
> > - **[[Civics/civic_harmonious_hierarchy|Harmonious Hierarchy]] → [[Jobs/Variants/politician--noble_commandante_pirate|Pirate Noble]] · is part of the variant condition** (`exact`) — swap trigger via `is_pirate_empire`, `politician_is_commandante_pirate`, `politician_is_noble` — `Ethics and Civics Classic:common/pop_jobs/01_ruler_jobs_EaC.txt:262-271`
> >   - Interaction: Part of the activation condition: (Noble condition **and** Commandante Pirate condition)
> >   - Condition: (Noble condition **and** Commandante Pirate condition)
> > - **[[Civics/civic_harmonious_hierarchy|Harmonious Hierarchy]] → [[Jobs/Variants/politician--noble_merchant|High Magnate]] · is part of the variant condition** (`exact`) — swap trigger via `is_plutocracy`, `politician_is_merchant`, `politician_is_noble` — `Ethics and Civics Classic:common/pop_jobs/01_ruler_jobs_EaC.txt:186-195`
> >   - Interaction: Part of the activation condition: (Noble condition **and** Merchant condition)
> >   - Condition: (Noble condition **and** Merchant condition)
> > - **[[Civics/civic_harmonious_hierarchy|Harmonious Hierarchy]] → [[Jobs/Variants/politician--noble_researcher|Noble Scientist]] · is part of the variant condition** (`exact`) — swap trigger via `is_technocracy`, `politician_is_noble`, `politician_is_science_director` — `Ethics and Civics Classic:common/pop_jobs/01_ruler_jobs_EaC.txt:130-139`
> >   - Interaction: Part of the activation condition: (Noble condition **and** Science Director condition)
> >   - Condition: (Noble condition **and** Science Director condition)
> > - **[[Civics/civic_harmonious_hierarchy|Harmonious Hierarchy]] → [[Jobs/Variants/politician--noble_supervisor|Sage Aristocrat]] · is part of the variant condition** (`exact`) — swap trigger via `is_utopic_gov`, `politician_is_noble`, `politician_is_supervisor` — `Ethics and Civics Classic:common/pop_jobs/01_ruler_jobs_EaC.txt:242-251`
> >   - Interaction: Part of the activation condition: (Noble condition **and** Supervisor condition)
> >   - Condition: (Noble condition **and** Supervisor condition)
> > - **[[Civics/civic_harmonious_hierarchy|Harmonious Hierarchy]] → [[Jobs/Variants/politician--pyrocrat|Pyrocrat]] · is part of the variant condition** (`exact`) — swap trigger via `politician_is_fire_oracle`, `politician_is_noble`, `politician_is_pyrocrat` — `Ethics and Civics Classic:common/pop_jobs/01_ruler_jobs_EaC.txt:94-102`
> >   - Interaction: Part of the activation condition: (Fire Oracle condition **and** Noble condition **and** not Superstitious Beliefs Empire)
> >   - Condition: (Fire Oracle condition **and** Noble condition **and** not Superstitious Beliefs Empire)
> > - **[[Civics/civic_harmonious_hierarchy|Harmonious Hierarchy]] → [[Jobs/Variants/politician--sacred_noble|Sacred Noble]] · is part of the variant condition** (`exact`) — swap trigger via `is_theocracy`, `is_transcendent_authority`, `politician_is_high_priest`, `politician_is_noble` — `Ethics and Civics Classic:common/pop_jobs/01_ruler_jobs_EaC.txt:140-149`
> >   - Interaction: Part of the activation condition: (Noble condition **and** High Priest condition)
> >   - Condition: (Noble condition **and** High Priest condition)

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
