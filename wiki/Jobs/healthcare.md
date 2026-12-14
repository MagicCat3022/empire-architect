---
entity_type: "job"
game_id: "healthcare"
name: "Medical Worker"
aliases:
  - "Healthcare"
  - "Medical Worker"
source_type: "vanilla-override"
category: "specialist"
related_civic_count: 6
variant_count: 2
cover: "[[Assets/Icons/Jobs/healthcare.png]]"
cssclasses:
  - "eac-entry"
  - "eac-job"
tags:
  - "stellaris"
  - "eac-wiki"
  - "job"
---

<!-- BEGIN GENERATED: eac-wiki -->

[[Home|Home]] › [[Jobs/Index|Jobs]]

# Medical Worker

![[Assets/Icons/Jobs/healthcare.png|112]]

> [!summary] Specialist job
> A micro-unit of prevention is worth a macro-unit of cure. Sometimes, however, both are needed.

## Job effects

### Resources

| | Resource | Amount |
|---|---|---:|
| Upkeep | Consumer Goods | 1 |

> [!example]- Conditional production and upkeep (8)
> - **Costs 1 Consumer Goods** — when Healthcare Is Mutagenic
> - **Produces +1 Trade** — when [[Civics/civic_distributism|Distributism]]
> - **Produces +2 Trade** — when (Modifier: Revolutionary Medi-Gel **and** [[Civics/civic_private_healthcare_corporate|Pharma State]])
> - **Produces +1.75 Society Research** — when Healthcare Is Genomic Researcher
> - **Produces +1.75 Society Research** — when (Healthcare Is Genomic Researcher **and** Completed Genetic Situation)
> - **Costs 2 Consumer Goods** — when Healthcare Is Genomic Researcher
> - **Costs -0.5 Consumer Goods** — when Policy Flag: Public Healthcare
> - **Produces +1 Unity** — when Policy Flag: Public Healthcare

## Related civics

### Conditional civic interactions

- [[Civics/civic_distributism|Distributism]] — Produces +1 Trade
- [[Civics/civic_private_healthcare_corporate|Pharma State]]
  - Multiplies Pop priority by 2 — when [[Civics/civic_private_healthcare_corporate|Pharma State]] **or** [[Civics/civic_welfare_state|Social State]]
  - Multiplies Pop priority by 1.5 — when Branch Office
  - Produces +2 Trade — when Modifier: Revolutionary Medi-Gel
- [[Civics/civic_welfare_state|Social State]] — Multiplies Pop priority by 2 — when [[Civics/civic_private_healthcare_corporate|Pharma State]] **or** [[Civics/civic_welfare_state|Social State]]

> [!info]- Structure-mediated interactions (4)
> - [[Civics/civic_corporate_toxic_baths_individual_machine|Luxury Lubrication Pools]]
>   - Provided through **Corporate Clinic** (-100 jobs)
>   - Provided through **Corporate Clinic** (+100 jobs)
> - [[Civics/civic_corporate_toxic_baths|Mutagenic Luxury]]
>   - Provided through **Corporate Clinic** (-100 jobs)
>   - Provided through **Corporate Clinic** (+100 jobs)
> - [[Civics/civic_private_healthcare_corporate|Pharma State]]
>   - Provided through **Corporate Clinic** (-100 jobs)
>   - Provided through **Corporate Clinic** (+100 jobs)
>   - Provided through **Gene Clinics** (+200 jobs)
>   - Provided through **Cyto-Revitalization Centers** (+300 jobs)
>   - Provided through **Cyto-Revitalization Centers** (`@building_medical_3_organics_upkeep`)
> - [[Civics/civic_welfare_state|Social State]]
>   - Provided through **Gene Clinics** (+200 jobs)
>   - Provided through **Cyto-Revitalization Centers** (+300 jobs)
>   - Provided through **Cyto-Revitalization Centers** (`@building_medical_3_organics_upkeep`)

> [!info]- Description-only references (1)
> - [[Civics/civic_enlightment|Peaceful Commonwealth]] — Mentions the job

## Job variants

- [[Jobs/Variants/healthcare--genomic_researcher|Genomic Researcher]] — replaces Medical Worker when (Genomic Research Facility **or** (Tradition: Evolutionary Extrapolation **or** Tradition: Mutation Traditions Finished **or** Tradition: Purity Traditions Finished))
- [[Jobs/Variants/healthcare--mutagenomic_researcher|Mutagenomic Researcher]] — replaces Medical Worker when (Mutagenic condition **and** Genomic Researcher condition)

## Eligibility

- Complex Specialist Job Check
- **If**
  - **All of the following must be true:**
    - Healthcare Is Mutagenic
    - **One of the following must be true:**
      - Industrialist
      - Individual Machine
      - Gestalt

> [!info]- Technical details and source
> **Game ID:** `healthcare`
>
> **Classification:** Vanilla Override
>
> **Effective source:** [`common/pop_jobs/02_specialist_jobs_EaC.txt:2159-2354`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_corporate_toxic_baths_individual_machine|Luxury Lubrication Pools]] / [[Civics/civic_corporate_toxic_baths|Mutagenic Luxury]] / [[Civics/civic_private_healthcare_corporate|Pharma State]] → [[Jobs/healthcare|Medical Worker]] · provides jobs through a structure** (`derived`) — structure availability in `building_corporate_clinics` — [`common/buildings/ethic_branch_office_buildings.txt:6279`](../../common/buildings/ethic_branch_office_buildings.txt)
> >   - Interaction: Provided through **Corporate Clinic** (-100 jobs)
> >   - Condition: ((Branch Office **and** ([[Civics/civic_private_healthcare_corporate|Pharma State]] **or** [[Civics/civic_corporate_toxic_baths|Mutagenic Luxury]] **or** [[Civics/civic_corporate_toxic_baths_individual_machine|Luxury Lubrication Pools]])) **and** (Branch Office **and** (((Country Type: Primplayer Ethic Fanatic Nation **or** Country Type: Primplayer Ethic Fanatic Nation Nomadic) **and** [[Civics/civic_private_healthcare_corporate|Pharma State]]) **and** ([[Civics/civic_private_healthcare_corporate|Pharma State]] **or** [[Civics/civic_corporate_toxic_baths|Mutagenic Luxury]] **or** [[Civics/civic_corporate_toxic_baths_individual_machine|Luxury Lubrication Pools]]))))
> > - **[[Civics/civic_corporate_toxic_baths_individual_machine|Luxury Lubrication Pools]] / [[Civics/civic_corporate_toxic_baths|Mutagenic Luxury]] / [[Civics/civic_private_healthcare_corporate|Pharma State]] → [[Jobs/healthcare|Medical Worker]] · provides jobs through a structure** (`derived`) — structure availability in `building_corporate_clinics` — [`common/buildings/ethic_branch_office_buildings.txt:6252`](../../common/buildings/ethic_branch_office_buildings.txt); structure availability in `building_corporate_clinics` — [`common/buildings/ethic_branch_office_buildings.txt:6253`](../../common/buildings/ethic_branch_office_buildings.txt); structure availability in `building_corporate_clinics` — [`common/buildings/ethic_branch_office_buildings.txt:6269`](../../common/buildings/ethic_branch_office_buildings.txt)
> >   - Interaction: Provided through **Corporate Clinic** (+100 jobs)
> >   - Condition: ((Branch Office **and** ([[Civics/civic_private_healthcare_corporate|Pharma State]] **or** [[Civics/civic_corporate_toxic_baths|Mutagenic Luxury]] **or** [[Civics/civic_corporate_toxic_baths_individual_machine|Luxury Lubrication Pools]])) **and** (Branch Office **and** (((Country Type: Primplayer Ethic Fanatic Nation **or** Country Type: Primplayer Ethic Fanatic Nation Nomadic) **and** [[Civics/civic_private_healthcare_corporate|Pharma State]]) **and** ([[Civics/civic_private_healthcare_corporate|Pharma State]] **or** [[Civics/civic_corporate_toxic_baths|Mutagenic Luxury]] **or** [[Civics/civic_corporate_toxic_baths_individual_machine|Luxury Lubrication Pools]]))))
> > - **[[Civics/civic_distributism|Distributism]] → [[Jobs/healthcare|Medical Worker]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:2234-2239`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Produces +1 Trade
> >   - Condition: [[Civics/civic_distributism|Distributism]]
> > - **[[Civics/civic_enlightment|Peaceful Commonwealth]] → [[Jobs/healthcare|Medical Worker]] · mentions the job** (`textual`) — localization `civic_tooltip_enlightment_effects` — [`localisation/english/replace/ethic_rebuild_l_english.yml:3504`](../../localisation/english/replace/ethic_rebuild_l_english.yml)
> >   - Interaction: Mentions the job
> > - **[[Civics/civic_private_healthcare_corporate|Pharma State]] / [[Civics/civic_welfare_state|Social State]] → [[Jobs/healthcare|Medical Worker]] · changes Pop priority** (`exact`) — conditional job block `weight.modifier` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:2307-2315`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Multiplies Pop priority by 2 — when [[Civics/civic_private_healthcare_corporate|Pharma State]] **or** [[Civics/civic_welfare_state|Social State]]
> >   - Condition: ([[Civics/civic_private_healthcare_corporate|Pharma State]] **or** [[Civics/civic_welfare_state|Social State]])
> > - **[[Civics/civic_private_healthcare_corporate|Pharma State]] → [[Jobs/healthcare|Medical Worker]] · changes Pop priority** (`exact`) — conditional job block `weight.modifier` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:2316-2324`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Multiplies Pop priority by 1.5 — when Branch Office
> >   - Condition: (Branch Office **and** [[Civics/civic_private_healthcare_corporate|Pharma State]])
> > - **[[Civics/civic_private_healthcare_corporate|Pharma State]] → [[Jobs/healthcare|Medical Worker]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:2240-2248`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Produces +2 Trade — when Modifier: Revolutionary Medi-Gel
> >   - Condition: (Modifier: Revolutionary Medi-Gel **and** [[Civics/civic_private_healthcare_corporate|Pharma State]])
> > - **[[Civics/civic_private_healthcare_corporate|Pharma State]] / [[Civics/civic_welfare_state|Social State]] → [[Jobs/healthcare|Medical Worker]] · provides jobs through a structure** (`derived`) — structure availability in `building_medical_2` (scripted triggers followed) — [`common/buildings/ethic_07_amenity_buildings.txt:776`](../../common/buildings/ethic_07_amenity_buildings.txt)
> >   - Interaction: Provided through **Gene Clinics** (+200 jobs)
> >   - Condition: (not Can Build **and** (not Individual Machine **and** (Regular Empire condition **or** (Fear of the Dark **and** Country Type: Primitive)) **and** (not Ai **or** [[Civics/civic_private_healthcare_corporate|Pharma State]] **or** [[Civics/civic_welfare_state|Social State]] **or** (Branch Office **and** [[Civics/civic_private_healthcare_corporate|Pharma State]]) **or** (not Available Jobs: Entertainer **and** not Forbidden Jobs: Entertainer))))
> > - **[[Civics/civic_private_healthcare_corporate|Pharma State]] / [[Civics/civic_welfare_state|Social State]] → [[Jobs/healthcare|Medical Worker]] · provides jobs through a structure** (`derived`) — structure availability in `building_medical_3` (scripted triggers followed) — [`common/buildings/ethic_07_amenity_buildings.txt:1042`](../../common/buildings/ethic_07_amenity_buildings.txt)
> >   - Interaction: Provided through **Cyto-Revitalization Centers** (+300 jobs)
> >   - Condition: (not Can Build **and** (Has Upgraded Capital condition **and** (([[Civics/civic_private_healthcare_corporate|Pharma State]] **or** [[Civics/civic_welfare_state|Social State]] **or** not Ai) **or** (not Available Jobs: Entertainer **and** not Forbidden Jobs: Entertainer) **or** (Branch Office **and** [[Civics/civic_private_healthcare_corporate|Pharma State]]))) **and** Regular Empire condition)
> > - **[[Civics/civic_private_healthcare_corporate|Pharma State]] / [[Civics/civic_welfare_state|Social State]] → [[Jobs/healthcare|Medical Worker]] · provides jobs through a structure** (`derived`) — structure availability in `building_medical_3` (scripted triggers followed) — [`common/buildings/ethic_07_amenity_buildings.txt:980`](../../common/buildings/ethic_07_amenity_buildings.txt)
> >   - Interaction: Provided through **Cyto-Revitalization Centers** (`@building_medical_3_organics_upkeep`)
> >   - Condition: (not Can Build **and** (Has Upgraded Capital condition **and** (([[Civics/civic_private_healthcare_corporate|Pharma State]] **or** [[Civics/civic_welfare_state|Social State]] **or** not Ai) **or** (not Available Jobs: Entertainer **and** not Forbidden Jobs: Entertainer) **or** (Branch Office **and** [[Civics/civic_private_healthcare_corporate|Pharma State]]))) **and** Regular Empire condition)

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
