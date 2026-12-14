---
entity_type: "civic"
game_id: "civic_hive_galactic_curators"
name: "Caretaker Network"
aliases:
  - "Caretaker Network"
  - "Hive Galactic Curators"
source_type: "vanilla-override"
job_count: 1
job_variant_count: 2
council_position_count: 0
cover: "[[Assets/Icons/Civics/civic_hive_galactic_curators.png]]"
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

# Caretaker Network

![[Assets/Icons/Civics/civic_hive_galactic_curators.png|112]]

> [!summary] At a glance
> This collective has evolved an overwhelming compulsion to take, keep, and maintain. This behavior, which aided their survival in the past, now drives them to display their gathered tokens in grand arrangement.

## Civic effects

- Guaranteed Research Options: ['technology:tech_galactic_archivism', Galactic Archivism]
- Initial ['concept_specimen', Specimens]: One Common of each Collection Category
- Gain Unity each time you find a Specimen or complete an Archaeological Site
- Purchases from the Curator Enclave: $@galactic_curators_curator_enclave_purchase_cost|%0$
- Enables the Decentralized Research Edict, increasing Research Station Output but decreasing Researcher Job Output

### Scripted modifiers

- **Councilor Gestalt Cognitive Exp Gain:** `@gestalt_civic_node_xp_rate`
- **Unity Production:** `@galactic_curators_civic_unity_jobs_production_mult`
- **Ship Anomaly Generation Chance:** `@galactic_curators_civic_anomaly_discovery_mult`
- **Specimens Production:** `@galactic_curators_civic_specimens_produces_mult`
- **Megastructures Grand Archive Cost:** `@galactic_curators_grand_archive_cost_mult`
- **Attunement The Instrument Of Desire:** `@civic_attunement1`

## Job interactions

### [[Jobs/entertainer|Entertainer]]

- Costs 1 Consumer Goods — when Curator condition **and** not Entertainer Is Duelist
- Costs 0.5 Alloys — when Curator condition **and** Duelist condition
- Produces +0.5 Society Research — when Curator condition

**Job variants**

- [[Jobs/Variants/entertainer--reenactor|Historic Reenactor]] — replaces [[Jobs/entertainer|Entertainer]]
  - **All of the following must be true:**
    - Duelist condition
    - Curator condition
- [[Jobs/Variants/entertainer--curator|Museum Curator]] — replaces [[Jobs/entertainer|Entertainer]]
  - **One of the following must be true:**
    - Curator Empire condition
    - Holo-Museum of Geology
    - Holo-Museum of Wonders
    - Holo-Museum of History
    - Golden Museum

## Requirements

### Empire availability

- **Authority:** Hive Mind

> [!info]- Technical details and source
> **Game ID:** `civic_hive_galactic_curators`
>
> **Classification:** Vanilla Override
>
> **Effective source:** [`common/governments/civics/EaC_gestalt_civics.txt:954-980`](../../common/governments/civics/EaC_gestalt_civics.txt)
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_hive_galactic_curators|Caretaker Network]] → [[Jobs/entertainer|Entertainer]] · changes output or upkeep** (`exact`) — conditional job block `resources.upkeep` via `entertainer_is_curator_trigger`, `is_curator_empire` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:1208-1214`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Costs 1 Consumer Goods — when Curator condition **and** not Entertainer Is Duelist
> >   - Condition: (Curator condition **and** not Entertainer Is Duelist)
> > - **[[Civics/civic_hive_galactic_curators|Caretaker Network]] → [[Jobs/entertainer|Entertainer]] · changes output or upkeep** (`exact`) — conditional job block `resources.upkeep` via `entertainer_is_curator_trigger`, `entertainer_is_duelist_trigger`, `is_curator_empire` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:1215-1221`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Costs 0.5 Alloys — when Curator condition **and** Duelist condition
> >   - Condition: (Curator condition **and** Duelist condition)
> > - **[[Civics/civic_hive_galactic_curators|Caretaker Network]] → [[Jobs/entertainer|Entertainer]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` via `entertainer_is_curator_trigger`, `is_curator_empire` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:1202-1207`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Produces +0.5 Society Research — when Curator condition
> >   - Condition: Curator condition
> > - **[[Civics/civic_hive_galactic_curators|Caretaker Network]] → [[Jobs/Variants/entertainer--curator|Museum Curator]] · is part of the variant condition** (`exact`) — swap trigger via `entertainer_is_curator_trigger`, `is_curator_empire` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:1128-1137`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Part of the activation condition: (Curator Empire condition **or** Holo-Museum of Geology **or** Holo-Museum of Wonders **or** Holo-Museum of History **or** Golden Museum)
> >   - Condition: (Curator Empire condition **or** Holo-Museum of Geology **or** Holo-Museum of Wonders **or** Holo-Museum of History **or** Golden Museum)
> > - **[[Civics/civic_hive_galactic_curators|Caretaker Network]] → [[Jobs/Variants/entertainer--reenactor|Historic Reenactor]] · is part of the variant condition** (`exact`) — swap trigger via `entertainer_is_curator_trigger`, `entertainer_is_duelist_trigger`, `is_curator_empire` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:1152-1163`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Part of the activation condition: (Duelist condition **and** Curator condition)
> >   - Condition: (Duelist condition **and** Curator condition)

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
