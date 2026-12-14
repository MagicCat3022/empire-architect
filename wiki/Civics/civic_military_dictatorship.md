---
entity_type: "civic"
game_id: "civic_military_dictatorship"
name: "War Lord"
aliases:
  - "Military Dictatorship"
  - "War Lord"
source_type: "mod-new"
job_count: 2
job_variant_count: 2
council_position_count: 1
cover: "[[Assets/Icons/Civics/civic_military_dictatorship.png]]"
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

# War Lord

![[Assets/Icons/Civics/civic_military_dictatorship.png|112]]

> [!summary] At a glance
> The rulers of this society were historically the most aggressive and successful warlords. In modern times they have unified under a single authority and contract their expertise to other empires.

## Civic effects

- Capital Buildings replace [[Jobs/politician|Politician]] Jobs with [[Jobs/commandante|Commanders]], who increase Naval Capacity, spawn Defense Armies, increase planetary Stability and reduce damage from Bombardment.

### Scripted modifiers

- **Max Rivalries:** +3
- **Diplo Weight Rivals:** +5%
- **Rivalries Influence Production:** +10%
- **Vassal Naval Capacity Contribution:** +5%
- **Starbase Influence Cost:** -15%
- **Category Statecraft Research Speed:** -50%

## Job interactions

### [[Jobs/politician|Politician]]

- Produces -1 Unity — when Commandante condition **or** Commandante Pirate condition
- Planet effects — Orbital Bombardment Damage: -0.075; Stability: +1.5; Defense Armies: +1; Empire effects — Naval Cap: +1.5 — when Commandante condition

**Job variants**

- [[Jobs/Variants/politician--commandante|Commander]] — replaces [[Jobs/politician|Politician]] when Stratocracy condition
- [[Jobs/Variants/politician--noble_commandante|Noble Commander]] — replaces [[Jobs/politician|Politician]]
  - **All of the following must be true:**
    - Noble condition
    - Commandante condition

## Requirements

### Empire availability

- **Ethics:** not Gestalt Consciousness
- **Authority:** not Corporate

### Selection requirements

- **Ethics:** Fanatic Militarist
- **Authority**
  - **One of the following must be true:**
    - Dictatorial
    - Imperial
- **Civics**
  - **None of the following may be true:**
    - [[Civics/civic_stratocracy|Ordered Stratocracy]]
    - [[Civics/civic_exalted_priesthood|Theocracy]]
    - [[Civics/civic_imperial_cult|Imperial Cult]]
    - [[Civics/civic_technocracy|Technocracy]]
    - [[Civics/civic_cyber_dictatorship|Cyber Dictatorship]]
    - [[Civics/civic_merchant_guilds|Financial Elite]]
    - [[Civics/civic_state_monopoly|Ruthless Capitalism]]

## Council position

### Ruler's Right Hand

**Eligible leaders:** Commander

**Per Councilor level**

- **Soldiers Unity Production:** +0.2
- **Army Disengage Chance:** -3%
- **Army Collateral Damage:** +10%
- **Army Damage:** +5%

_Source: [`common/governments/councilors/00_ethics_rebuild_councilors.txt:1068-1085`](../../common/governments/councilors/00_ethics_rebuild_councilors.txt)_

> [!info]- Technical details and source
> **Game ID:** `civic_military_dictatorship`
>
> **Classification:** Mod New
>
> **Effective source:** [`common/governments/civics/EaC_civics.txt:6263-6334`](../../common/governments/civics/EaC_civics.txt)
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_military_dictatorship|War Lord]] → [[Jobs/commandante|Commander]] · mentions the job** (`textual`) — localization `civic_tooltip_military_dictatorship_effects` — [`localisation/english/replace/ethic_rebuild_l_english.yml:2458`](../../localisation/english/replace/ethic_rebuild_l_english.yml)
> >   - Interaction: Mentions the job
> > - **[[Civics/civic_military_dictatorship|War Lord]] → [[Jobs/politician|Politician]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` via `is_pirate_empire`, `is_stratocracy`, `politician_is_commandante`, `politician_is_commandante_pirate` — [`common/pop_jobs/01_ruler_jobs_EaC.txt:429-439`](../../common/pop_jobs/01_ruler_jobs_EaC.txt)
> >   - Interaction: Produces -1 Unity — when Commandante condition **or** Commandante Pirate condition
> >   - Condition: (Commandante condition **or** Commandante Pirate condition)
> > - **[[Civics/civic_military_dictatorship|War Lord]] → [[Jobs/politician|Politician]] · changes output or upkeep** (`exact`) — conditional job block `triggered_country_modifier` via `is_stratocracy`, `politician_is_commandante` — [`common/pop_jobs/01_ruler_jobs_EaC.txt:582-587`](../../common/pop_jobs/01_ruler_jobs_EaC.txt); conditional job block `triggered_planet_modifier` via `is_stratocracy`, `politician_is_commandante` — [`common/pop_jobs/01_ruler_jobs_EaC.txt:588-595`](../../common/pop_jobs/01_ruler_jobs_EaC.txt)
> >   - Interaction: Planet effects — Orbital Bombardment Damage: -0.075; Stability: +1.5; Defense Armies: +1; Empire effects — Naval Cap: +1.5 — when Commandante condition
> >   - Condition: Commandante condition
> > - **[[Civics/civic_military_dictatorship|War Lord]] → [[Jobs/Variants/politician--commandante|Commander]] · is part of the variant condition** (`exact`) — swap trigger via `is_stratocracy`, `politician_is_commandante` — [`common/pop_jobs/01_ruler_jobs_EaC.txt:215-223`](../../common/pop_jobs/01_ruler_jobs_EaC.txt)
> >   - Interaction: Part of the activation condition: Stratocracy condition
> >   - Condition: Stratocracy condition
> > - **[[Civics/civic_military_dictatorship|War Lord]] → [[Jobs/Variants/politician--noble_commandante|Noble Commander]] · is part of the variant condition** (`exact`) — swap trigger via `is_stratocracy`, `politician_is_commandante`, `politician_is_noble` — [`common/pop_jobs/01_ruler_jobs_EaC.txt:252-261`](../../common/pop_jobs/01_ruler_jobs_EaC.txt)
> >   - Interaction: Part of the activation condition: (Noble condition **and** Commandante condition)
> >   - Condition: (Noble condition **and** Commandante condition)

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
