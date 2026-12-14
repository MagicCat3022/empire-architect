---
entity_type: "civic"
game_id: "civic_cyber_dictatorship"
name: "Cyber Dictatorship"
aliases:
  - "Cyber Dictatorship"
source_type: "mod-new"
job_count: 4
job_variant_count: 3
council_position_count: 1
cover: "[[Assets/Icons/Civics/civic_cyber_dictatorship.png]]"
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

# Cyber Dictatorship

![[Assets/Icons/Civics/civic_cyber_dictatorship.png|112]]

> [!summary] At a glance
> The government represents a form of technocratic dictatorship, where the state relies heavily on super-computers to deal with matters of security and administration. But with so much power outsourced to AIs, ordinary citizens have even less influence on the governing process.

## Civic effects

- Capital Buildings replace Politician Jobs with Science Directors.
- The Research Institute provide additional Science Directors Jobs.
- Researchers also produce Unity.
- Starts with Administrative AI technology

### Scripted modifiers

- **Empire Size Colonies:** -25%
- **Intel Encryption:** +25%
- **Counter Espionage:** +15%
- **Factions Production:** -25%

## Job interactions

### [[Jobs/biologist|Biologist]]

- Produces +1 Unity — when Technocracy condition

### [[Jobs/engineer|Engineer]]

- Produces +1 Unity — when Technocracy condition

### [[Jobs/physicist|Physicist]]

- Produces +1 Unity — when Technocracy condition

### [[Jobs/politician|Politician]]

- Produces -1 Unity; Produces +1 Physics Research; Produces +1 Society Research; Produces +1 Engineering Research — when Science Director condition

**Job variants**

- [[Jobs/Variants/politician--noble_researcher|Noble Scientist]] — replaces [[Jobs/politician|Politician]]
  - **All of the following must be true:**
    - Noble condition
    - Science Director condition
- [[Jobs/Variants/politician--head_researcher|Science Director]] — replaces [[Jobs/politician|Politician]]
  - **One of the following must be true:**
    - Technocracy condition
    - Research Institute
    - Vultaum Reality Computer
    - Quantum Innovation Nexus
    - Transcendental Innovation Department
- [[Jobs/Variants/politician--visionary|Tech Visionary]] — replaces [[Jobs/politician|Politician]]
  - **All of the following must be true:**
    - Merchant condition
    - Science Director condition

## Requirements

### Empire availability

- **Ethics:** not Gestalt Consciousness
- **Authority:** not Corporate

### Selection requirements

- **Ethics:** Fanatic Materialist
- **Authority**
  - **One of the following must be true:**
    - Dictatorial
    - Imperial
- **Civics**
  - **None of the following may be true:**
    - [[Civics/civic_technocracy|Technocracy]]
    - [[Civics/civic_stratocracy|Ordered Stratocracy]]
    - [[Civics/civic_military_dictatorship|War Lord]]
    - [[Civics/civic_bureaucracy|Enlightened Bureaucracy]]
    - [[Civics/civic_philosopher_king|Sage King]]
    - [[Civics/civic_state_monopoly|Ruthless Capitalism]]
    - [[Civics/civic_merchant_guilds|Financial Elite]]
- **Origin**
  - **None of the following may be true:**
    - Pre-Industrial Age
    - Industrial Age
    - Machine Age
    - Atomic Age

## Council position

### Head of AI Development

**Eligible leaders:** Scientist

**Per Councilor level**

- **Empire Size Pops:** -1%
- **Empire Size Colonies:** -1%
- **Category Computing Research Speed:** +3%

_Source: [`common/governments/councilors/00_ethics_rebuild_councilors.txt:1377-1393`](../../common/governments/councilors/00_ethics_rebuild_councilors.txt)_

> [!info]- Technical details and source
> **Game ID:** `civic_cyber_dictatorship`
>
> **Classification:** Mod New
>
> **Effective source:** [`common/governments/civics/EaC_civics.txt:6638-6681`](../../common/governments/civics/EaC_civics.txt)
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_cyber_dictatorship|Cyber Dictatorship]] → [[Jobs/biologist|Biologist]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` via `is_technocracy` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:441-448`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Produces +1 Unity — when Technocracy condition
> >   - Condition: Technocracy condition
> > - **[[Civics/civic_cyber_dictatorship|Cyber Dictatorship]] → [[Jobs/engineer|Engineer]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` via `is_technocracy` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:686-693`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Produces +1 Unity — when Technocracy condition
> >   - Condition: Technocracy condition
> > - **[[Civics/civic_cyber_dictatorship|Cyber Dictatorship]] → [[Jobs/physicist|Physicist]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` via `is_technocracy` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:109-116`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Produces +1 Unity — when Technocracy condition
> >   - Condition: Technocracy condition
> > - **[[Civics/civic_cyber_dictatorship|Cyber Dictatorship]] → [[Jobs/politician|Politician]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` via `is_technocracy`, `politician_is_science_director` — [`common/pop_jobs/01_ruler_jobs_EaC.txt:337-347`](../../common/pop_jobs/01_ruler_jobs_EaC.txt)
> >   - Interaction: Produces -1 Unity; Produces +1 Physics Research; Produces +1 Society Research; Produces +1 Engineering Research — when Science Director condition
> >   - Condition: Science Director condition
> > - **[[Civics/civic_cyber_dictatorship|Cyber Dictatorship]] → [[Jobs/Variants/politician--head_researcher|Science Director]] · is part of the variant condition** (`exact`) — swap trigger via `is_technocracy`, `politician_is_science_director` — [`common/pop_jobs/01_ruler_jobs_EaC.txt:22-30`](../../common/pop_jobs/01_ruler_jobs_EaC.txt)
> >   - Interaction: Part of the activation condition: (Technocracy condition **or** Research Institute **or** Vultaum Reality Computer **or** Quantum Innovation Nexus **or** Transcendental Innovation Department)
> >   - Condition: (Technocracy condition **or** Research Institute **or** Vultaum Reality Computer **or** Quantum Innovation Nexus **or** Transcendental Innovation Department)
> > - **[[Civics/civic_cyber_dictatorship|Cyber Dictatorship]] → [[Jobs/Variants/politician--noble_researcher|Noble Scientist]] · is part of the variant condition** (`exact`) — swap trigger via `is_technocracy`, `politician_is_noble`, `politician_is_science_director` — [`common/pop_jobs/01_ruler_jobs_EaC.txt:130-139`](../../common/pop_jobs/01_ruler_jobs_EaC.txt)
> >   - Interaction: Part of the activation condition: (Noble condition **and** Science Director condition)
> >   - Condition: (Noble condition **and** Science Director condition)
> > - **[[Civics/civic_cyber_dictatorship|Cyber Dictatorship]] → [[Jobs/Variants/politician--visionary|Tech Visionary]] · is part of the variant condition** (`exact`) — swap trigger via `is_plutocracy`, `is_technocracy`, `politician_is_merchant`, `politician_is_science_director`, `politician_is_visionary` — [`common/pop_jobs/01_ruler_jobs_EaC.txt:177-185`](../../common/pop_jobs/01_ruler_jobs_EaC.txt)
> >   - Interaction: Part of the activation condition: (Merchant condition **and** Science Director condition)
> >   - Condition: (Merchant condition **and** Science Director condition)

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
