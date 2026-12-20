---
entity_type: "civic"
game_id: "civic_corporate_galactic_curators"
name: "Antiquarian Expertise"
aliases:
  - "Antiquarian Expertise"
  - "Corporate Galactic Curators"
source_type: "vanilla-reference"
job_count: 1
job_variant_count: 2
council_position_count: 1
cover: "[[Assets/Icons/Civics/civic_corporate_galactic_curators.png]]"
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

# Antiquarian Expertise

![[Assets/Icons/Civics/civic_corporate_galactic_curators.png|112]]

> [!summary] At a glance
> There is money to be made in antiques and collectibles, which this society knows better than anyone else. Experts in material speculation, they now look skyward for investment opportunities.

## Civic effects

- Guaranteed Research Options: ['technology:tech_galactic_archivism', Galactic Archivism]
- Initial Specimens: One Common of each Collection Category
- Gain Unity each time you find a Specimen or complete an Archaeological Site
- Purchases from the Curator Enclave: $@galactic_curators_curator_enclave_purchase_cost|%0$
- Enables the Decentralized Research Edict, increasing Research Station Output but decreasing Researcher Job Output
- Replaces Entertainer Jobs with Museum Curator Jobs
- The Public Relations Firm Corporate Building generates additional Trade and adds +200 Trader jobs to our Capital.

### Scripted modifiers

- **Unity Production:** `@galactic_curators_civic_unity_jobs_production_mult`
- **Specimen Selling Cost:** +100%
- **Exhibit Unlocking Cost:** -50%
- **Ship Anomaly Generation Chance:** `@galactic_curators_civic_anomaly_discovery_mult`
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

- **One of the following must be true:**
  - Corporate
  - [[Civics/civic_galactic_sovereign_megacorp|Corporate Sovereign]]
- **Civics:** not [[Civics/civic_galactic_curators|Galactic Curators]]

## Council position

### Curation Officer

**Eligible leaders:** Official, Scientist

**Per Councilor level**

- **Entertainer Bonus Workforce:** +1%

_Source: `vanilla:common/governments/councilors/04_grand_archive_councilors.txt:18-33`_

## Alternate versions

- [[Civics/civic_galactic_curators|Galactic Curators]]

> [!info]- Technical details and source
> **Game ID:** `civic_corporate_galactic_curators`
>
> **Classification:** Vanilla Reference
>
> **Effective source:** `vanilla:common/governments/civics/03_corporate_civics.txt:2112-2153`
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_corporate_galactic_curators|Antiquarian Expertise]] → [[Jobs/entertainer|Entertainer]] · changes output or upkeep** (`exact`) — conditional job block `resources.upkeep` via `entertainer_is_curator_trigger`, `is_curator_empire` — `Ethics and Civics Classic:common/pop_jobs/02_specialist_jobs_EaC.txt:1207-1213`
> >   - Interaction: Costs 1 Consumer Goods — when Curator condition **and** not Entertainer Is Duelist
> >   - Condition: (Curator condition **and** not Entertainer Is Duelist)
> > - **[[Civics/civic_corporate_galactic_curators|Antiquarian Expertise]] → [[Jobs/entertainer|Entertainer]] · changes output or upkeep** (`exact`) — conditional job block `resources.upkeep` via `entertainer_is_curator_trigger`, `entertainer_is_duelist_trigger`, `is_curator_empire` — `Ethics and Civics Classic:common/pop_jobs/02_specialist_jobs_EaC.txt:1214-1220`
> >   - Interaction: Costs 0.5 Alloys — when Curator condition **and** Duelist condition
> >   - Condition: (Curator condition **and** Duelist condition)
> > - **[[Civics/civic_corporate_galactic_curators|Antiquarian Expertise]] → [[Jobs/entertainer|Entertainer]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` via `entertainer_is_curator_trigger`, `is_curator_empire` — `Ethics and Civics Classic:common/pop_jobs/02_specialist_jobs_EaC.txt:1201-1206`
> >   - Interaction: Produces +0.5 Society Research — when Curator condition
> >   - Condition: Curator condition
> > - **[[Civics/civic_corporate_galactic_curators|Antiquarian Expertise]] → [[Jobs/Variants/entertainer--curator|Museum Curator]] · is part of the variant condition** (`exact`) — swap trigger via `entertainer_is_curator_trigger`, `is_curator_empire` — `Ethics and Civics Classic:common/pop_jobs/02_specialist_jobs_EaC.txt:1127-1136`
> >   - Interaction: Part of the activation condition: (Curator Empire condition **or** Holo-Museum of Geology **or** Holo-Museum of Wonders **or** Holo-Museum of History **or** Golden Museum)
> >   - Condition: (Curator Empire condition **or** Holo-Museum of Geology **or** Holo-Museum of Wonders **or** Holo-Museum of History **or** Golden Museum)
> > - **[[Civics/civic_corporate_galactic_curators|Antiquarian Expertise]] → [[Jobs/Variants/entertainer--reenactor|Historic Reenactor]] · is part of the variant condition** (`exact`) — swap trigger via `entertainer_is_curator_trigger`, `entertainer_is_duelist_trigger`, `is_curator_empire` — `Ethics and Civics Classic:common/pop_jobs/02_specialist_jobs_EaC.txt:1151-1162`
> >   - Interaction: Part of the activation condition: (Duelist condition **and** Curator condition)
> >   - Condition: (Duelist condition **and** Curator condition)

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
