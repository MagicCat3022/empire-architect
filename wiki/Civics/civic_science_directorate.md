---
entity_type: "civic"
game_id: "civic_science_directorate"
name: "Science Directorate"
aliases:
  - "Science Directorate"
source_type: "mod-new"
job_count: 6
job_variant_count: 3
council_position_count: 1
cover: "[[Assets/Icons/Civics/civic_science_directorate.png]]"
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

# Science Directorate

![[Assets/Icons/Civics/civic_science_directorate.png|112]]

> [!summary] At a glance
> The government is strongly influenced by a committee of the empire's most renowned scientists.

## Civic effects

- Capital Buildings replace [[Jobs/politician|Politician]] jobs with [[Jobs/head_researcher|Science Directors]]
- The Research Institute provide additional [[Jobs/head_researcher|Science Directors]] Jobs.
- [[Jobs/researcher|Researchers]] also produce Unity.

### Scripted modifiers

- **Scientist Exp Gain:** +0.6
- **Scientists Upkeep:** +25%

## Job interactions

### [[Jobs/biologist|Biologist]]

- Produces +1 Unity — when Technocracy condition

### [[Jobs/engineer|Engineer]]

- Produces +1 Unity — when Technocracy condition

### [[Jobs/physicist|Physicist]]

- Produces +1 Unity — when Technocracy condition

### [[Jobs/politician|Politician]]

- +1 [[Jobs/politician|Politician]] job per 25 Pops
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
- **Authority:** Oligarchic
- **Civics**
  - **None of the following may be true:**
    - [[Civics/civic_technocracy|Technocracy]]
    - [[Civics/civic_bureaucracy|Enlightened Bureaucracy]]
    - [[Civics/civic_executive_committee|Philosophers Assembly]]
    - [[Civics/civic_stratocracy|Ordered Stratocracy]]
    - [[Civics/civic_military_junta|Military Council]]
    - [[Civics/civic_merchant_guilds|Financial Elite]]
    - [[Civics/civic_state_monopoly|Ruthless Capitalism]]

## Council position

### Representative of the Directorate

**Eligible leaders:** Scientist

**Per Councilor level**

- **Scientists Upkeep:** +10%
- **All Technology Research Speed:** +0.02
- **Researchers Upkeep:** +1%

_Source: [`common/governments/councilors/00_ethics_rebuild_councilors.txt:1323-1339`](../../common/governments/councilors/00_ethics_rebuild_councilors.txt)_

> [!info]- Technical details and source
> **Game ID:** `civic_science_directorate`
>
> **Classification:** Mod New
>
> **Effective source:** [`common/governments/civics/EaC_civics.txt:6540-6569`](../../common/governments/civics/EaC_civics.txt)
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_science_directorate|Science Directorate]] → [[Jobs/biologist|Biologist]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` via `is_technocracy` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:441-448`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Produces +1 Unity — when Technocracy condition
> >   - Condition: Technocracy condition
> > - **[[Civics/civic_science_directorate|Science Directorate]] → [[Jobs/engineer|Engineer]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` via `is_technocracy` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:686-693`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Produces +1 Unity — when Technocracy condition
> >   - Condition: Technocracy condition
> > - **[[Civics/civic_science_directorate|Science Directorate]] → [[Jobs/head_researcher|Science Director]] · mentions the job** (`textual`) — localization `civic_tooltip_science_directorate_effects` — [`localisation/english/replace/ethic_rebuild_l_english.yml:2395`](../../localisation/english/replace/ethic_rebuild_l_english.yml)
> >   - Interaction: Mentions the job
> > - **[[Civics/civic_science_directorate|Science Directorate]] → [[Jobs/physicist|Physicist]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` via `is_technocracy` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:109-116`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Produces +1 Unity — when Technocracy condition
> >   - Condition: Technocracy condition
> > - **[[Civics/civic_science_directorate|Science Directorate]] → [[Jobs/politician|Politician]] · grants jobs** (`exact`) — modifier `job_politician_per_pop` — [`common/governments/civics/EaC_civics.txt:6565`](../../common/governments/civics/EaC_civics.txt)
> >   - Interaction: +1 [[Jobs/politician|Politician]] job per 25 Pops
> > - **[[Civics/civic_science_directorate|Science Directorate]] → [[Jobs/politician|Politician]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` via `is_technocracy`, `politician_is_science_director` — [`common/pop_jobs/01_ruler_jobs_EaC.txt:337-347`](../../common/pop_jobs/01_ruler_jobs_EaC.txt)
> >   - Interaction: Produces -1 Unity; Produces +1 Physics Research; Produces +1 Society Research; Produces +1 Engineering Research — when Science Director condition
> >   - Condition: Science Director condition
> > - **[[Civics/civic_science_directorate|Science Directorate]] → [[Jobs/researcher|Researcher]] · mentions the job** (`textual`) — localization `civic_tooltip_science_directorate_effects` — [`localisation/english/replace/ethic_rebuild_l_english.yml:2395`](../../localisation/english/replace/ethic_rebuild_l_english.yml)
> >   - Interaction: Mentions the job
> > - **[[Civics/civic_science_directorate|Science Directorate]] → [[Jobs/Variants/politician--head_researcher|Science Director]] · is part of the variant condition** (`exact`) — swap trigger via `is_technocracy`, `politician_is_science_director` — [`common/pop_jobs/01_ruler_jobs_EaC.txt:22-30`](../../common/pop_jobs/01_ruler_jobs_EaC.txt)
> >   - Interaction: Part of the activation condition: (Technocracy condition **or** Research Institute **or** Vultaum Reality Computer **or** Quantum Innovation Nexus **or** Transcendental Innovation Department)
> >   - Condition: (Technocracy condition **or** Research Institute **or** Vultaum Reality Computer **or** Quantum Innovation Nexus **or** Transcendental Innovation Department)
> > - **[[Civics/civic_science_directorate|Science Directorate]] → [[Jobs/Variants/politician--noble_researcher|Noble Scientist]] · is part of the variant condition** (`exact`) — swap trigger via `is_technocracy`, `politician_is_noble`, `politician_is_science_director` — [`common/pop_jobs/01_ruler_jobs_EaC.txt:130-139`](../../common/pop_jobs/01_ruler_jobs_EaC.txt)
> >   - Interaction: Part of the activation condition: (Noble condition **and** Science Director condition)
> >   - Condition: (Noble condition **and** Science Director condition)
> > - **[[Civics/civic_science_directorate|Science Directorate]] → [[Jobs/Variants/politician--visionary|Tech Visionary]] · is part of the variant condition** (`exact`) — swap trigger via `is_plutocracy`, `is_technocracy`, `politician_is_merchant`, `politician_is_science_director`, `politician_is_visionary` — [`common/pop_jobs/01_ruler_jobs_EaC.txt:177-185`](../../common/pop_jobs/01_ruler_jobs_EaC.txt)
> >   - Interaction: Part of the activation condition: (Merchant condition **and** Science Director condition)
> >   - Condition: (Merchant condition **and** Science Director condition)

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
