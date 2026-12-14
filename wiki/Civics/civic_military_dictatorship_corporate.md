---
entity_type: "civic"
game_id: "civic_military_dictatorship_corporate"
name: "Pirate Lord"
aliases:
  - "Military Dictatorship Corporate"
  - "Pirate Lord"
source_type: "mod-new"
job_count: 7
job_variant_count: 4
council_position_count: 2
cover: "[[Assets/Icons/Civics/civic_military_dictatorship_corporate.png]]"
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

# Pirate Lord

![[Assets/Icons/Civics/civic_military_dictatorship_corporate.png|112]]

> [!summary] At a glance
> The leaders of this society were historically the most aggressive and successful pirates. With all factions operating under the unified banner of the Pirate Lord, they now offer their piracy skills in service of other empires if they're not already plundering them.
>
> Replaces all [[Jobs/Variants/bureaucrat--manager|Manager]] Jobs with [[Jobs/Variants/bureaucrat--pirate_quartermaster|Quartermaster]] Jobs and
> Capital Buildings replace all [[Jobs/Variants/politician--executive|Executive]] Jobs with [[Jobs/Variants/politician--commandante_pirate|Pirate Captain]] Jobs
>
> Allows use of [[Civics/civic_barbaric_despoilers|Barbaric Despoilers]] civic
>
> Allows use of Criminal Market and Crime Economy policies

## Civic effects

Starts with Pirate Leadership technology:
- Every recruited leader has a bonus Adventurous Spirit trait
- Ruler Traits:
  - leader_trait:leader_trait_buccaneer
  - leader_trait:leader_trait_trailblazer
  - leader_trait:leader_trait_treasure_hoarder

Can build Branch Offices on the planet of any regular empire they have no war or active truce with
Crime on Branch Office Planets increases Branch Office Value
Can build special Crime-increasing Corporate Buildings

### Scripted modifiers

- **Max Rivalries:** +2
- **Commander Cap:** +1
- **Trust Cap:** -50
- **Category Statecraft Research Speed:** -50%
- **Spy Network Daily Value:** +20%
- **Intel Decryption:** +1

## Job interactions

### [[Jobs/enforcer|Enforcer]]

**Job variants**

- [[Jobs/Variants/enforcer--pirate_lord_enforcer|Pirate Lord's Enforcer]] — replaces [[Jobs/enforcer|Enforcer]]
  - **All of the following must be true:**
    - not Enforcer Is Educator
    - [[Civics/civic_military_dictatorship_corporate|Pirate Lord]]

### [[Jobs/politician|Politician]]

- Produces -1 Unity — when Commandante condition **or** Commandante Pirate condition
- Planet effects — Orbital Bombardment Damage: -0.075; Stability: +1.5; Defense Armies: +1; Empire effects — Naval Cap: +1.5 — when Commandante condition

**Job variants**

- [[Jobs/Variants/politician--commandante|Commander]] — replaces [[Jobs/politician|Politician]] when Stratocracy condition
- [[Jobs/Variants/politician--noble_commandante|Noble Commander]] — replaces [[Jobs/politician|Politician]]
  - **All of the following must be true:**
    - Noble condition
    - Commandante condition

### [[Jobs/treasure_gatherer|Treasure Curator]]

- Produces +10 Energy; Produces +4 Minerals; Produces +2 Unity; Produces +0.5 Society Research; Produces +3 Trade — when Treasure Hunters **or** [[Civics/civic_military_dictatorship_corporate|Pirate Lord]]

### [[Jobs/treasure_gatherer_gestalt|Treasure Drone]]

- Produces +10 Energy; Produces +4 Minerals; Produces +2 Unity; Produces +0.5 Society Research — when Treasure Hunters **or** [[Civics/civic_military_dictatorship_corporate|Pirate Lord]]

> [!info]- Description-only job references (4)
> - [[Jobs/executive|Executive]]
> - [[Jobs/manager|Manager]]
> - [[Jobs/commandante_pirate|Pirate Captain]]
> - [[Jobs/pirate_quartermaster|Quartermaster]]

## Requirements

### Empire availability

- **Authority:** Corporate

### Selection requirements

- **Ethics**
  - **All of the following must be true:**
    - Fanatic Competitive
    - **One of the following must be true:**
      - Fanatic Militarist
      - Militarist
    - **One of the following must be true:**
      - Authoritarian
      - Fanatic Authoritarian
- **Civics**
  - **All of the following must be true:**
    - **One of the following must be true:**
      - [[Civics/civic_crusader_spirit_corporate|Letters of Marque]]
      - [[Civics/civic_void_reavers|Void Reavers]]
    - **None of the following may be true:**
      - [[Civics/civic_criminal_heritage|Criminal Heritage]]
      - [[Civics/civic_ruthless_competition|Ruthless Competition]]
      - [[Civics/civic_worker_coop|Worker Cooperative]]
      - [[Civics/civic_stratocracy|Ordered Stratocracy]]
      - [[Civics/civic_technocracy|Technocracy]]
      - [[Civics/civic_exalted_priesthood|Theocracy]]
      - [[Civics/civic_merchant_guilds|Financial Elite]]
      - [[Civics/civic_state_monopoly|Ruthless Capitalism]]
      - [[Civics/civic_hive_devouring_swarm|Devouring Swarm]]
      - [[Civics/civic_fanatic_purifiers|Fanatic Purifiers]]
      - [[Civics/civic_machine_terminator|Determined Exterminator]]
- **Origin:** not Treasure Hunters

## Council position

### Pirate Lord's First Mate

**Eligible leaders:** Commander

**Per Councilor level**

- **Soldiers Unity Production:** +0.2
- **Scavenge Debris:** +10%
- **Armies Upkeep:** -1.5%

_Source: [`common/governments/councilors/00_ethics_rebuild_councilors.txt:1087-1103`](../../common/governments/councilors/00_ethics_rebuild_councilors.txt)_

### Pirate Captain Envoy

**Eligible leaders:** Official

**Per Councilor level**

- **Commander Cap:** +0.35

_Source: [`common/governments/councilors/00_ethics_rebuild_councilors.txt:1105-1119`](../../common/governments/councilors/00_ethics_rebuild_councilors.txt)_

> [!info]- Technical details and source
> **Game ID:** `civic_military_dictatorship_corporate`
>
> **Classification:** Mod New
>
> **Effective source:** [`common/governments/civics/EaC_civics.txt:8935-9100`](../../common/governments/civics/EaC_civics.txt)
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_military_dictatorship_corporate|Pirate Lord]] → [[Jobs/commandante_pirate|Pirate Captain]] · mentions the job** (`textual`) — localization `civic_military_dictatorship_corporate_desc` — [`localisation/english/replace/ethic_rebuild_l_english.yml:4106`](../../localisation/english/replace/ethic_rebuild_l_english.yml)
> >   - Interaction: Mentions the job
> > - **[[Civics/civic_military_dictatorship_corporate|Pirate Lord]] → [[Jobs/executive|Executive]] · mentions the job** (`textual`) — localization `civic_military_dictatorship_corporate_desc` — [`localisation/english/replace/ethic_rebuild_l_english.yml:4106`](../../localisation/english/replace/ethic_rebuild_l_english.yml)
> >   - Interaction: Mentions the job
> > - **[[Civics/civic_military_dictatorship_corporate|Pirate Lord]] → [[Jobs/manager|Manager]] · mentions the job** (`textual`) — localization `civic_military_dictatorship_corporate_desc` — [`localisation/english/replace/ethic_rebuild_l_english.yml:4106`](../../localisation/english/replace/ethic_rebuild_l_english.yml)
> >   - Interaction: Mentions the job
> > - **[[Civics/civic_military_dictatorship_corporate|Pirate Lord]] → [[Jobs/pirate_quartermaster|Quartermaster]] · mentions the job** (`textual`) — localization `civic_military_dictatorship_corporate_desc` — [`localisation/english/replace/ethic_rebuild_l_english.yml:4106`](../../localisation/english/replace/ethic_rebuild_l_english.yml)
> >   - Interaction: Mentions the job
> > - **[[Civics/civic_military_dictatorship_corporate|Pirate Lord]] → [[Jobs/politician|Politician]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` via `is_pirate_empire`, `is_stratocracy`, `politician_is_commandante`, `politician_is_commandante_pirate` — [`common/pop_jobs/01_ruler_jobs_EaC.txt:429-439`](../../common/pop_jobs/01_ruler_jobs_EaC.txt)
> >   - Interaction: Produces -1 Unity — when Commandante condition **or** Commandante Pirate condition
> >   - Condition: (Commandante condition **or** Commandante Pirate condition)
> > - **[[Civics/civic_military_dictatorship_corporate|Pirate Lord]] → [[Jobs/politician|Politician]] · changes output or upkeep** (`exact`) — conditional job block `triggered_country_modifier` via `is_stratocracy`, `politician_is_commandante` — [`common/pop_jobs/01_ruler_jobs_EaC.txt:582-587`](../../common/pop_jobs/01_ruler_jobs_EaC.txt); conditional job block `triggered_planet_modifier` via `is_stratocracy`, `politician_is_commandante` — [`common/pop_jobs/01_ruler_jobs_EaC.txt:588-595`](../../common/pop_jobs/01_ruler_jobs_EaC.txt)
> >   - Interaction: Planet effects — Orbital Bombardment Damage: -0.075; Stability: +1.5; Defense Armies: +1; Empire effects — Naval Cap: +1.5 — when Commandante condition
> >   - Condition: Commandante condition
> > - **[[Civics/civic_military_dictatorship_corporate|Pirate Lord]] → [[Jobs/treasure_gatherer|Treasure Curator]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` — [`common/pop_jobs/14_grand_archive_jobs_EaC.txt:35-49`](../../common/pop_jobs/14_grand_archive_jobs_EaC.txt)
> >   - Interaction: Produces +10 Energy; Produces +4 Minerals; Produces +2 Unity; Produces +0.5 Society Research; Produces +3 Trade — when Treasure Hunters **or** [[Civics/civic_military_dictatorship_corporate|Pirate Lord]]
> >   - Condition: (Treasure Hunters **or** [[Civics/civic_military_dictatorship_corporate|Pirate Lord]])
> > - **[[Civics/civic_military_dictatorship_corporate|Pirate Lord]] → [[Jobs/treasure_gatherer_gestalt|Treasure Drone]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` — [`common/pop_jobs/14_grand_archive_jobs_EaC.txt:105-118`](../../common/pop_jobs/14_grand_archive_jobs_EaC.txt)
> >   - Interaction: Produces +10 Energy; Produces +4 Minerals; Produces +2 Unity; Produces +0.5 Society Research — when Treasure Hunters **or** [[Civics/civic_military_dictatorship_corporate|Pirate Lord]]
> >   - Condition: (Treasure Hunters **or** [[Civics/civic_military_dictatorship_corporate|Pirate Lord]])
> > - **[[Civics/civic_military_dictatorship_corporate|Pirate Lord]] → [[Jobs/Variants/dystopian_enforcer--pirate_lord_enforcer|Pirate Lord's Enforcer]] · is part of the variant condition** (`exact`) — swap trigger — [`common/pop_jobs/01_ruler_jobs_EaC.txt:789-800`](../../common/pop_jobs/01_ruler_jobs_EaC.txt)
> >   - Interaction: Part of the activation condition: (not Enforcer Is Educator **and** [[Civics/civic_military_dictatorship_corporate|Pirate Lord]])
> >   - Condition: (not Enforcer Is Educator **and** [[Civics/civic_military_dictatorship_corporate|Pirate Lord]])
> > - **[[Civics/civic_military_dictatorship_corporate|Pirate Lord]] → [[Jobs/Variants/enforcer--pirate_lord_enforcer|Pirate Lord's Enforcer]] · is part of the variant condition** (`exact`) — swap trigger — [`common/pop_jobs/02_specialist_jobs_EaC.txt:855-866`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Part of the activation condition: (not Enforcer Is Educator **and** [[Civics/civic_military_dictatorship_corporate|Pirate Lord]])
> >   - Condition: (not Enforcer Is Educator **and** [[Civics/civic_military_dictatorship_corporate|Pirate Lord]])
> > - **[[Civics/civic_military_dictatorship_corporate|Pirate Lord]] → [[Jobs/Variants/politician--commandante|Commander]] · is part of the variant condition** (`exact`) — swap trigger via `is_stratocracy`, `politician_is_commandante` — [`common/pop_jobs/01_ruler_jobs_EaC.txt:215-223`](../../common/pop_jobs/01_ruler_jobs_EaC.txt)
> >   - Interaction: Part of the activation condition: Stratocracy condition
> >   - Condition: Stratocracy condition
> > - **[[Civics/civic_military_dictatorship_corporate|Pirate Lord]] → [[Jobs/Variants/politician--noble_commandante|Noble Commander]] · is part of the variant condition** (`exact`) — swap trigger via `is_stratocracy`, `politician_is_commandante`, `politician_is_noble` — [`common/pop_jobs/01_ruler_jobs_EaC.txt:252-261`](../../common/pop_jobs/01_ruler_jobs_EaC.txt)
> >   - Interaction: Part of the activation condition: (Noble condition **and** Commandante condition)
> >   - Condition: (Noble condition **and** Commandante condition)

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
