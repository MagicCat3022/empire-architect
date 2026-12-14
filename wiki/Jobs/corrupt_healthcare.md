---
entity_type: "job"
game_id: "corrupt_healthcare"
name: "Corrupt Medical Worker"
aliases:
  - "Corrupt Healthcare"
  - "Corrupt Medical Worker"
source_type: "mod-new"
category: "criminal"
related_civic_count: 6
variant_count: 0
cover: "[[Assets/Icons/Jobs/corrupt_healthcare.png]]"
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

# Corrupt Medical Worker

![[Assets/Icons/Jobs/corrupt_healthcare.png|112]]

> [!summary] Criminal job
> These pharmaceutical workers pose as mere clinic workers, but secretly sell illegal drugs on the black market for a major crime syndicate.

## Job effects

### Resources

| | Resource | Amount |
|---|---|---:|
| Upkeep | Consumer Goods | 1 |

> [!example]- Conditional production and upkeep (7)
> - **Costs 1 Consumer Goods** — when Healthcare Is Mutagenic
> - **Produces +2 Trade** — when (Modifier: Revolutionary Medi-Gel **and** [[Civics/civic_private_healthcare_corporate|Pharma State]])
> - **Produces +6 Society Research** — when Healthcare Is Genomic Researcher
> - **Produces +3 Society Research** — when (Healthcare Is Genomic Researcher **and** Completed Genetic Situation)
> - **Costs 2 Consumer Goods** — when Healthcare Is Genomic Researcher
> - **Costs -0.5 Consumer Goods** — when Policy Flag: Public Healthcare
> - **Produces +1 Unity** — when Policy Flag: Public Healthcare

### Planet and empire effects

- **Planet** — always
  - **Crime:** +25
  - **Trade Production:** +10
  - **Growth:** +5%
  - **Bonus Pop Growth:** +5%
  - **Environment Tolerance:** +0.025

> [!example]- Conditional planet and empire effects (14)
> - **Planet** — when Branch Office
>   - **Branch Office Criminal Syndicate Value:** +25
> - **Planet** — when (Branch Office **and** Councilor: Syndication Agency Officer)
>   - **Branch Office Criminal Syndicate Value:** +0.25 _(scales with Criminal Heritage councilor level)_
> - **Planet** — when ([[Civics/civic_private_healthcare_corporate|Pharma State]] **or** [[Civics/civic_welfare_state|Social State]])
>   - **Amenities:** +200 _(scales with Job Amenities modifiers)_
> - **Planet** — when Carrier Flag: Has Private Clinics
>   - **Amenities:** +100 _(scales with Job Amenities modifiers)_
> - **Planet** — when Modifier: Revolutionary Medi-Gel
>   - **Growth:** +2.5%
>   - **Bonus Pop Growth:** +2.5%
>   - **Environment Tolerance:** +0.013
> - **Planet** — when (Modifier: Revolutionary Medi-Gel **and** [[Civics/civic_private_healthcare_corporate|Pharma State]])
>   - **Amenities:** +100
> - **Planet** — when (Modifier: Revolutionary Medi-Gel **and** [[Civics/civic_welfare_state|Social State]])
>   - **Amenities:** +100
> - **Planet** — when Policy Flag: Public Healthcare
>   - **Amenities:** +200 _(scales with Job Amenities modifiers)_
> - **Planet** — when (Branch Office **and** Policy Flag: Public Healthcare)
>   - **Crime:** -5
>   - **Branch Office Criminal Syndicate Value:** -5
> - **Planet** — when (Branch Office **and** Policy Flag: Private Healthcare)
>   - **Crime:** +5
>   - **Branch Office Criminal Syndicate Value:** +5

## Related civics

### Conditional civic interactions

- [[Civics/civic_private_healthcare_corporate|Pharma State]]
  - Planet effects — Amenities: +200 (scales with Job Amenities modifiers) — when [[Civics/civic_private_healthcare_corporate|Pharma State]] **or** [[Civics/civic_welfare_state|Social State]]
  - Produces +2 Trade; Planet effects — Amenities: +100 — when Modifier: Revolutionary Medi-Gel
- [[Civics/civic_welfare_state|Social State]]
  - Planet effects — Amenities: +200 (scales with Job Amenities modifiers) — when [[Civics/civic_private_healthcare_corporate|Pharma State]] **or** [[Civics/civic_welfare_state|Social State]]
  - Planet effects — Amenities: +100 — when Modifier: Revolutionary Medi-Gel

> [!info]- Structure-mediated interactions (5)
> - [[Civics/civic_criminal_heritage|Criminal Heritage]]
>   - Provided through **Operational Headquarters** (+1 jobs)
>   - Provided through **Concealed Drug Labs** (+100 jobs)
> - [[Civics/civic_corporate_toxic_baths_individual_machine|Luxury Lubrication Pools]] — Provided through **Corporate Clinic** (+100 jobs)
> - [[Civics/civic_corporate_toxic_baths|Mutagenic Luxury]] — Provided through **Corporate Clinic** (+100 jobs)
> - [[Civics/civic_private_healthcare_corporate|Pharma State]] — Provided through **Corporate Clinic** (+100 jobs)
> - [[Civics/civic_ruthless_competition|Ruthless Competition]] — Provided through **Operational Headquarters** (+1 jobs)

## Job variants

_No job swap variants._

## Eligibility

- **At least one of the following must be false:**
  - Country: Owner
  - Type: Servitude
- **Owner:** not Gestalt

> [!info]- Technical details and source
> **Game ID:** `corrupt_healthcare`
>
> **Classification:** Mod New
>
> **Effective source:** [`common/pop_jobs/heritage_criminal_jobs.txt:1-225`](../../common/pop_jobs/heritage_criminal_jobs.txt)
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_corporate_toxic_baths_individual_machine|Luxury Lubrication Pools]] / [[Civics/civic_corporate_toxic_baths|Mutagenic Luxury]] / [[Civics/civic_private_healthcare_corporate|Pharma State]] → [[Jobs/corrupt_healthcare|Corrupt Medical Worker]] · provides jobs through a structure** (`derived`) — structure availability in `building_corporate_clinics` — [`common/buildings/ethic_branch_office_buildings.txt:6280`](../../common/buildings/ethic_branch_office_buildings.txt)
> >   - Interaction: Provided through **Corporate Clinic** (+100 jobs)
> >   - Condition: ((Branch Office **and** ([[Civics/civic_private_healthcare_corporate|Pharma State]] **or** [[Civics/civic_corporate_toxic_baths|Mutagenic Luxury]] **or** [[Civics/civic_corporate_toxic_baths_individual_machine|Luxury Lubrication Pools]])) **and** (Branch Office **and** (((Country Type: Primplayer Ethic Fanatic Nation **or** Country Type: Primplayer Ethic Fanatic Nation Nomadic) **and** [[Civics/civic_private_healthcare_corporate|Pharma State]]) **and** ([[Civics/civic_private_healthcare_corporate|Pharma State]] **or** [[Civics/civic_corporate_toxic_baths|Mutagenic Luxury]] **or** [[Civics/civic_corporate_toxic_baths_individual_machine|Luxury Lubrication Pools]]))))
> > - **[[Civics/civic_criminal_heritage|Criminal Heritage]] / [[Civics/civic_ruthless_competition|Ruthless Competition]] → [[Jobs/corrupt_healthcare|Corrupt Medical Worker]] · provides jobs through a structure** (`derived`) — structure availability in `building_criminal_headquarters` — [`common/buildings/expanded_branch_office_buildings.txt:49`](../../common/buildings/expanded_branch_office_buildings.txt)
> >   - Interaction: Provided through **Operational Headquarters** (+1 jobs)
> >   - Condition: (Branch Office **and** ([[Civics/civic_criminal_heritage|Criminal Heritage]] **or** [[Civics/civic_ruthless_competition|Ruthless Competition]]))
> > - **[[Civics/civic_criminal_heritage|Criminal Heritage]] → [[Jobs/corrupt_healthcare|Corrupt Medical Worker]] · provides jobs through a structure** (`derived`) — structure availability in `building_underground_chemists` (scripted triggers followed) — [`common/buildings/ethic_branch_office_buildings.txt:3545`](../../common/buildings/ethic_branch_office_buildings.txt)
> >   - Interaction: Provided through **Concealed Drug Labs** (+100 jobs)
> >   - Condition: (Branch Office **and** (Illegal Criminal condition **or** [[Civics/civic_criminal_heritage|Criminal Heritage]]))
> > - **[[Civics/civic_private_healthcare_corporate|Pharma State]] / [[Civics/civic_welfare_state|Social State]] → [[Jobs/corrupt_healthcare|Corrupt Medical Worker]] · changes output or upkeep** (`exact`) — conditional job block `triggered_planet_modifier` — [`common/pop_jobs/heritage_criminal_jobs.txt:140-152`](../../common/pop_jobs/heritage_criminal_jobs.txt)
> >   - Interaction: Planet effects — Amenities: +200 (scales with Job Amenities modifiers) — when [[Civics/civic_private_healthcare_corporate|Pharma State]] **or** [[Civics/civic_welfare_state|Social State]]
> >   - Condition: ([[Civics/civic_private_healthcare_corporate|Pharma State]] **or** [[Civics/civic_welfare_state|Social State]])
> > - **[[Civics/civic_private_healthcare_corporate|Pharma State]] → [[Jobs/corrupt_healthcare|Corrupt Medical Worker]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` — [`common/pop_jobs/heritage_criminal_jobs.txt:78-87`](../../common/pop_jobs/heritage_criminal_jobs.txt); conditional job block `triggered_planet_modifier` — [`common/pop_jobs/heritage_criminal_jobs.txt:170-180`](../../common/pop_jobs/heritage_criminal_jobs.txt)
> >   - Interaction: Produces +2 Trade; Planet effects — Amenities: +100 — when Modifier: Revolutionary Medi-Gel
> >   - Condition: (Modifier: Revolutionary Medi-Gel **and** [[Civics/civic_private_healthcare_corporate|Pharma State]])
> > - **[[Civics/civic_welfare_state|Social State]] → [[Jobs/corrupt_healthcare|Corrupt Medical Worker]] · changes output or upkeep** (`exact`) — conditional job block `triggered_planet_modifier` — [`common/pop_jobs/heritage_criminal_jobs.txt:182-191`](../../common/pop_jobs/heritage_criminal_jobs.txt)
> >   - Interaction: Planet effects — Amenities: +100 — when Modifier: Revolutionary Medi-Gel
> >   - Condition: (Modifier: Revolutionary Medi-Gel **and** [[Civics/civic_welfare_state|Social State]])

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
