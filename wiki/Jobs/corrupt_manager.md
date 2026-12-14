---
entity_type: "job"
game_id: "corrupt_manager"
name: "Corrupt Manager"
aliases:
  - "Corrupt Manager"
source_type: "mod-new"
category: "criminal"
related_civic_count: 4
variant_count: 0
cover: "[[Assets/Icons/Jobs/corrupt_manager.png]]"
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

# Corrupt Manager

![[Assets/Icons/Jobs/corrupt_manager.png|112]]

> [!summary] Criminal job
> Managing qualified factory workers is hard work. Getting those qualified workers to endanger themselves, without increasing their pay, is even harder.

## Job effects

### Resources

_No direct resource entries are defined here; this job works through indirect or scripted effects._

### Planet and empire effects

- **Planet** — always
  - **Alloys Production:** +10%
  - **Consumer Goods Production:** +10%

- **Planet** — when (Branch Office **and** [[Civics/civic_ruthless_competition|Ruthless Competition]])
  - **Capitalism Ethic Attraction:** +10%

## Related civics

### Conditional civic interactions

- [[Civics/civic_ruthless_competition|Ruthless Competition]] — Planet effects — Capitalism Ethic Attraction: +10% — when Branch Office

> [!info]- Structure-mediated interactions (4)
> - [[Civics/civic_criminal_heritage|Criminal Heritage]] — Provided through **Wrecking Yards** (+100 jobs)
> - [[Civics/civic_corporate_crafters|Mastercraft Inc.]] — Provided through **Unregulated Factories** (+100 jobs)
> - [[Civics/civic_ruthless_competition|Ruthless Competition]]
>   - Provided through **Unregulated Factories** (+100 jobs)
>   - Provided through **Wrecking Yards** (+100 jobs)
> - [[Civics/civic_wasteful_consumerism_corporate|Wasteful Consumerism Corporate]] — Provided through **Unregulated Factories** (+100 jobs)

## Job variants

_No job swap variants._

## Eligibility

- **At least one of the following must be false:**
  - Country: Owner
  - Type: Servitude
- **Owner:** not Gestalt

> [!info]- Technical details and source
> **Game ID:** `corrupt_manager`
>
> **Classification:** Mod New
>
> **Effective source:** [`common/pop_jobs/heritage_criminal_jobs.txt:498-551`](../../common/pop_jobs/heritage_criminal_jobs.txt)
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_corporate_crafters|Mastercraft Inc.]] / [[Civics/civic_ruthless_competition|Ruthless Competition]] / [[Civics/civic_wasteful_consumerism_corporate|Wasteful Consumerism Corporate]] → [[Jobs/corrupt_manager|Corrupt Manager]] · provides jobs through a structure** (`derived`) — structure availability in `building_unregulated_factories` — [`common/buildings/expanded_branch_office_buildings.txt:331`](../../common/buildings/expanded_branch_office_buildings.txt)
> >   - Interaction: Provided through **Unregulated Factories** (+100 jobs)
> >   - Condition: ((Branch Office **and** (([[Civics/civic_corporate_crafters|Mastercraft Inc.]] **or** [[Civics/civic_wasteful_consumerism_corporate|Wasteful Consumerism Corporate]]) **and** (Criminal Syndicate **or** [[Civics/civic_ruthless_competition|Ruthless Competition]]))) **and** (Fail Text: Requires Planetary Capital on colony. **and** (Planetary Capital **or** System Capital-Complex **or** Imperial Palace)))
> > - **[[Civics/civic_criminal_heritage|Criminal Heritage]] / [[Civics/civic_ruthless_competition|Ruthless Competition]] → [[Jobs/corrupt_manager|Corrupt Manager]] · provides jobs through a structure** (`derived`) — structure availability in `building_wrecking_yards` (scripted triggers followed) — [`common/buildings/ethic_branch_office_buildings.txt:3745`](../../common/buildings/ethic_branch_office_buildings.txt)
> >   - Interaction: Provided through **Wrecking Yards** (+100 jobs)
> >   - Condition: (Branch Office **and** (not Ai **and** ((Illegal Criminal condition **and** [[Civics/civic_criminal_heritage|Criminal Heritage]]) **or** [[Civics/civic_ruthless_competition|Ruthless Competition]])))
> > - **[[Civics/civic_ruthless_competition|Ruthless Competition]] → [[Jobs/corrupt_manager|Corrupt Manager]] · changes output or upkeep** (`exact`) — conditional job block `triggered_planet_modifier` — [`common/pop_jobs/heritage_criminal_jobs.txt:536-546`](../../common/pop_jobs/heritage_criminal_jobs.txt)
> >   - Interaction: Planet effects — Capitalism Ethic Attraction: +10% — when Branch Office
> >   - Condition: (Branch Office **and** [[Civics/civic_ruthless_competition|Ruthless Competition]])

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
