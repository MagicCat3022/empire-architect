---
entity_type: "civic"
game_id: "civic_cyber_demos_cratos"
name: "Cyber Democracy"
aliases:
  - "Cyber Democracy"
  - "Cyber Demos Cratos"
source_type: "mod-new"
job_count: 6
job_variant_count: 3
council_position_count: 1
cover: "[[Assets/Icons/Civics/civic_cyber_demos_cratos.png]]"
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

# Cyber Democracy

![[Assets/Icons/Civics/civic_cyber_demos_cratos.png|112]]

> [!summary] At a glance
> Involving high tech achievements in IT and mass communications in democratic governance allows creating the most efficient de-centralized bureaucratic system. But such dependence on technology, combined with a fair level of freedom, may result in occasional cyber-crime outbreaks.

## Civic effects

- Capital Buildings replace [[Jobs/politician|Politician]] Jobs with [[Jobs/head_researcher|Science Directors]].
- The Research Institute provide additional [[Jobs/head_researcher|Science Directors]] Jobs.
- [[Jobs/researcher|Researchers]] also produce Unity.

### Scripted modifiers

- **Factions Production:** +15%
- **Category Good Trading Research Speed:** +10%
- **Category Statecraft Research Speed:** +10%
- **Category Computing Research Speed:** +10%
- **Crime:** +15%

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

> [!info]- Description-only job references (1)
> - [[Jobs/researcher|Researcher]]

## Requirements

### Empire availability

- **Ethics:** not Gestalt Consciousness
- **Authority:** not Corporate

### Selection requirements

- **Ethics:** Fanatic Materialist
- **Authority**
  - **One of the following must be true:**
    - Indirect Democracy
    - Direct Democracy
- **Civics**
  - **None of the following may be true:**
    - [[Civics/civic_technocracy|Technocracy]]
    - [[Civics/civic_stratocracy|Ordered Stratocracy]]
    - [[Civics/civic_citizen_service|Stratocratic Republic]]
    - [[Civics/civic_bureaucracy|Enlightened Bureaucracy]]
    - [[Civics/civic_peaceful_republic|Utopian Democracy]]
    - [[Civics/civic_merchant_guilds|Financial Elite]]
    - [[Civics/civic_state_monopoly|Ruthless Capitalism]]
- **Origin**
  - **None of the following may be true:**
    - Pre-Industrial Age
    - Industrial Age
    - Machine Age
    - Atomic Age

## Council position

### Cybersecurity Director

**Eligible leaders:** Scientist

**Per Councilor level**

- **Category Computing Research Speed:** +5%
- **Crime:** -1%
- **Intel Encryption:** +0.1

_Source: [`common/governments/councilors/00_ethics_rebuild_councilors.txt:1270-1286`](../../common/governments/councilors/00_ethics_rebuild_councilors.txt)_

> [!info]- Technical details and source
> **Game ID:** `civic_cyber_demos_cratos`
>
> **Classification:** Mod New
>
> **Effective source:** [`common/governments/civics/EaC_civics.txt:6426-6470`](../../common/governments/civics/EaC_civics.txt)
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_cyber_demos_cratos|Cyber Democracy]] → [[Jobs/biologist|Biologist]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` via `is_technocracy` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:441-448`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Produces +1 Unity — when Technocracy condition
> >   - Condition: Technocracy condition
> > - **[[Civics/civic_cyber_demos_cratos|Cyber Democracy]] → [[Jobs/engineer|Engineer]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` via `is_technocracy` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:686-693`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Produces +1 Unity — when Technocracy condition
> >   - Condition: Technocracy condition
> > - **[[Civics/civic_cyber_demos_cratos|Cyber Democracy]] → [[Jobs/head_researcher|Science Director]] · mentions the job** (`textual`) — localization `civic_tooltip_cyber_demos_cratos_effects` — [`localisation/english/replace/ethic_rebuild_l_english.yml:2391`](../../localisation/english/replace/ethic_rebuild_l_english.yml)
> >   - Interaction: Mentions the job
> > - **[[Civics/civic_cyber_demos_cratos|Cyber Democracy]] → [[Jobs/physicist|Physicist]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` via `is_technocracy` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:109-116`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Produces +1 Unity — when Technocracy condition
> >   - Condition: Technocracy condition
> > - **[[Civics/civic_cyber_demos_cratos|Cyber Democracy]] → [[Jobs/politician|Politician]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` via `is_technocracy`, `politician_is_science_director` — [`common/pop_jobs/01_ruler_jobs_EaC.txt:337-347`](../../common/pop_jobs/01_ruler_jobs_EaC.txt)
> >   - Interaction: Produces -1 Unity; Produces +1 Physics Research; Produces +1 Society Research; Produces +1 Engineering Research — when Science Director condition
> >   - Condition: Science Director condition
> > - **[[Civics/civic_cyber_demos_cratos|Cyber Democracy]] → [[Jobs/researcher|Researcher]] · mentions the job** (`textual`) — localization `civic_tooltip_cyber_demos_cratos_effects` — [`localisation/english/replace/ethic_rebuild_l_english.yml:2391`](../../localisation/english/replace/ethic_rebuild_l_english.yml)
> >   - Interaction: Mentions the job
> > - **[[Civics/civic_cyber_demos_cratos|Cyber Democracy]] → [[Jobs/Variants/politician--head_researcher|Science Director]] · is part of the variant condition** (`exact`) — swap trigger via `is_technocracy`, `politician_is_science_director` — [`common/pop_jobs/01_ruler_jobs_EaC.txt:22-30`](../../common/pop_jobs/01_ruler_jobs_EaC.txt)
> >   - Interaction: Part of the activation condition: (Technocracy condition **or** Research Institute **or** Vultaum Reality Computer **or** Quantum Innovation Nexus **or** Transcendental Innovation Department)
> >   - Condition: (Technocracy condition **or** Research Institute **or** Vultaum Reality Computer **or** Quantum Innovation Nexus **or** Transcendental Innovation Department)
> > - **[[Civics/civic_cyber_demos_cratos|Cyber Democracy]] → [[Jobs/Variants/politician--noble_researcher|Noble Scientist]] · is part of the variant condition** (`exact`) — swap trigger via `is_technocracy`, `politician_is_noble`, `politician_is_science_director` — [`common/pop_jobs/01_ruler_jobs_EaC.txt:130-139`](../../common/pop_jobs/01_ruler_jobs_EaC.txt)
> >   - Interaction: Part of the activation condition: (Noble condition **and** Science Director condition)
> >   - Condition: (Noble condition **and** Science Director condition)
> > - **[[Civics/civic_cyber_demos_cratos|Cyber Democracy]] → [[Jobs/Variants/politician--visionary|Tech Visionary]] · is part of the variant condition** (`exact`) — swap trigger via `is_plutocracy`, `is_technocracy`, `politician_is_merchant`, `politician_is_science_director`, `politician_is_visionary` — [`common/pop_jobs/01_ruler_jobs_EaC.txt:177-185`](../../common/pop_jobs/01_ruler_jobs_EaC.txt)
> >   - Interaction: Part of the activation condition: (Merchant condition **and** Science Director condition)
> >   - Condition: (Merchant condition **and** Science Director condition)

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
