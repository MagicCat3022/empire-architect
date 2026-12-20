---
entity_type: "civic"
game_id: "civic_technocracy"
name: "Technocracy"
aliases:
  - "Technocracy"
source_type: "vanilla-override"
job_count: 6
job_variant_count: 3
council_position_count: 1
cover: "[[Assets/Icons/Civics/civic_technocracy.png]]"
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

# Technocracy

![[Assets/Icons/Civics/civic_technocracy.png|112]]

> [!summary] At a glance
> To maximize efficiency, this society is governed according to the principles of science and rationality. The personal whims of an ignorant and dangerously unqualified political elite must not be allowed to interfere.

## Civic effects

- Capital Buildings replace [[Jobs/politician|Politician]] Jobs with [[Jobs/head_researcher|Science Directors]]
- The Research Institute provide additional [[Jobs/head_researcher|Science Directors]] Jobs.

- [[Jobs/researcher|Researchers]] also produce Unity.
- Scientists start with random Expertise trait
- Expertise traits have additional effects
- The Private Research Enterprises Corporate Building generates additional Trade and adds +200 Trader jobs to our Capital.

### Scripted modifiers

- **Number of Alternatives:** +1
- **Scientist Cap:** +1
- **Official Cap:** -1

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

### Selection requirements

- **Ethics**
  - **One of the following must be true:**
    - Materialist
    - Fanatic Materialist
- **Civics**
  - **None of the following may be true:**
    - [[Civics/civic_cyber_demos_cratos|Cyber Democracy]]
    - [[Civics/civic_cyber_dictatorship|Cyber Dictatorship]]
    - [[Civics/civic_science_directorate|Science Directorate]]
    - [[Civics/civic_merchant_guilds|Financial Elite]]
    - [[Civics/civic_state_monopoly|Ruthless Capitalism]]
    - [[Civics/civic_stratocracy|Ordered Stratocracy]]
    - [[Civics/civic_military_dictatorship|War Lord]]
    - [[Civics/civic_military_junta|Military Council]]
    - [[Civics/civic_citizen_service|Stratocratic Republic]]
    - [[Civics/civic_bureaucracy|Enlightened Bureaucracy]]
    - [[Civics/civic_philosopher_king|Sage King]]
    - [[Civics/civic_executive_committee|Philosophers Assembly]]
    - [[Civics/civic_peaceful_republic|Utopian Democracy]]
    - [[Civics/civic_shared_burden|Syndicalism]]
    - [[Civics/civic_enlightment|Peaceful Commonwealth]]
    - [[Civics/civic_anarchy_utopia|Anarchist Utopia]]

## Council position

### Senior Science Director

**Eligible leaders:** Scientist

Produced per 100 : +0.05
Produced per 100 : +0.05
Produced per 100 : +0.05
Upkeep per 100 : +0.1

**Per Councilor level**

- **Biologists Physics Research Production:** +0.05
- **Biologists Consumer Goods Upkeep:** +0.1
- **Engineers Society Research Production:** +0.05
- **Engineers Consumer Goods Upkeep:** +0.1
- **Physicists Engineering Research Production:** +0.05
- **Physicists Consumer Goods Upkeep:** +0.1

_Source: `vanilla:common/governments/councilors/00_councilors.txt:1110-1131`_

> [!info]- Technical details and source
> **Game ID:** `civic_technocracy`
>
> **Classification:** Vanilla Override
>
> **Effective source:** `Ethics and Civics Classic:common/governments/civics/EaC_civics.txt:3555-3622`
>
> **Definitions in the playset:** 2 (the file that loads last wins)
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_technocracy|Technocracy]] → [[Jobs/biologist|Biologist]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` via `is_technocracy` — `Ethics and Civics Classic:common/pop_jobs/02_specialist_jobs_EaC.txt:441-448`
> >   - Interaction: Produces +1 Unity — when Technocracy condition
> >   - Condition: Technocracy condition
> > - **[[Civics/civic_technocracy|Technocracy]] → [[Jobs/engineer|Engineer]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` via `is_technocracy` — `Ethics and Civics Classic:common/pop_jobs/02_specialist_jobs_EaC.txt:685-692`
> >   - Interaction: Produces +1 Unity — when Technocracy condition
> >   - Condition: Technocracy condition
> > - **[[Civics/civic_technocracy|Technocracy]] → [[Jobs/head_researcher|Science Director]] · mentions the job** (`textual`) — localization `civic_tooltip_technocracy_effects` — `Ethics and Civics Classic:localisation/english/replace/ethic_rebuild_l_english.yml:2387`
> >   - Interaction: Mentions the job
> > - **[[Civics/civic_technocracy|Technocracy]] → [[Jobs/physicist|Physicist]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` via `is_technocracy` — `Ethics and Civics Classic:common/pop_jobs/02_specialist_jobs_EaC.txt:109-116`
> >   - Interaction: Produces +1 Unity — when Technocracy condition
> >   - Condition: Technocracy condition
> > - **[[Civics/civic_technocracy|Technocracy]] → [[Jobs/politician|Politician]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` via `is_technocracy`, `politician_is_science_director` — `Ethics and Civics Classic:common/pop_jobs/01_ruler_jobs_EaC.txt:337-347`
> >   - Interaction: Produces -1 Unity; Produces +1 Physics Research; Produces +1 Society Research; Produces +1 Engineering Research — when Science Director condition
> >   - Condition: Science Director condition
> > - **[[Civics/civic_technocracy|Technocracy]] → [[Jobs/researcher|Researcher]] · mentions the job** (`textual`) — localization `civic_tooltip_technocracy_effects` — `Ethics and Civics Classic:localisation/english/replace/ethic_rebuild_l_english.yml:2387`
> >   - Interaction: Mentions the job
> > - **[[Civics/civic_technocracy|Technocracy]] → [[Jobs/Variants/politician--head_researcher|Science Director]] · is part of the variant condition** (`exact`) — swap trigger via `is_technocracy`, `politician_is_science_director` — `Ethics and Civics Classic:common/pop_jobs/01_ruler_jobs_EaC.txt:22-30`
> >   - Interaction: Part of the activation condition: (Technocracy condition **or** Research Institute **or** Vultaum Reality Computer **or** Quantum Innovation Nexus **or** Transcendental Innovation Department)
> >   - Condition: (Technocracy condition **or** Research Institute **or** Vultaum Reality Computer **or** Quantum Innovation Nexus **or** Transcendental Innovation Department)
> > - **[[Civics/civic_technocracy|Technocracy]] → [[Jobs/Variants/politician--noble_researcher|Noble Scientist]] · is part of the variant condition** (`exact`) — swap trigger via `is_technocracy`, `politician_is_noble`, `politician_is_science_director` — `Ethics and Civics Classic:common/pop_jobs/01_ruler_jobs_EaC.txt:130-139`
> >   - Interaction: Part of the activation condition: (Noble condition **and** Science Director condition)
> >   - Condition: (Noble condition **and** Science Director condition)
> > - **[[Civics/civic_technocracy|Technocracy]] → [[Jobs/Variants/politician--visionary|Tech Visionary]] · is part of the variant condition** (`exact`) — swap trigger via `is_plutocracy`, `is_technocracy`, `politician_is_merchant`, `politician_is_science_director`, `politician_is_visionary` — `Ethics and Civics Classic:common/pop_jobs/01_ruler_jobs_EaC.txt:177-185`
> >   - Interaction: Part of the activation condition: (Merchant condition **and** Science Director condition)
> >   - Condition: (Merchant condition **and** Science Director condition)

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
