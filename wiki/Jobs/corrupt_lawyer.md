---
entity_type: "job"
game_id: "corrupt_lawyer"
name: "Corrupt Lawyer"
aliases:
  - "Corrupt Lawyer"
source_type: "mod-new"
category: "criminal"
related_civic_count: 4
variant_count: 0
cover: "[[Assets/Icons/Jobs/corrupt_lawyer.png]]"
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

# Corrupt Lawyer

![[Assets/Icons/Jobs/corrupt_lawyer.png|112]]

> [!summary] Criminal job
> Usually a lawyer helps people understand and navigate the law. These lawyers, however, are mainly interested in helping wealthy people twist the law for their own ends.

## Job effects

### Resources

_No direct resource entries are defined here; this job works through indirect or scripted effects._

### Planet and empire effects

- **Planet** — always
  - **Worker Production:** +10%

- **Planet** — when (Branch Office **and** [[Civics/civic_ruthless_competition|Ruthless Competition]])
  - **Socialism Ethic Attraction:** -35%

## Related civics

### Conditional civic interactions

- [[Civics/civic_ruthless_competition|Ruthless Competition]] — Planet effects — Socialism Ethic Attraction: -35% — when Branch Office

> [!info]- Structure-mediated interactions (4)
> - [[Civics/civic_criminal_heritage|Criminal Heritage]] — Provided through **Union-Busting Lawfirm** (+100 jobs)
> - [[Civics/civic_indentured_assets|Indentured Assets]] — Provided through **Union-Busting Lawfirm** (+100 jobs)
> - [[Civics/civic_state_monopoly|Ruthless Capitalism]] — Provided through **Union-Busting Lawfirm** (+100 jobs)
> - [[Civics/civic_ruthless_competition|Ruthless Competition]] — Provided through **Union-Busting Lawfirm** (+100 jobs)

## Job variants

_No job swap variants._

## Eligibility

- **At least one of the following must be false:**
  - Country: Owner
  - Type: Servitude
- **Owner:** not Gestalt

> [!info]- Technical details and source
> **Game ID:** `corrupt_lawyer`
>
> **Classification:** Mod New
>
> **Effective source:** [`common/pop_jobs/heritage_criminal_jobs.txt:446-496`](../../common/pop_jobs/heritage_criminal_jobs.txt)
>
> > [!info]- Relationship evidence
> > - **4 civics → [[Jobs/corrupt_lawyer|Corrupt Lawyer]] · provides jobs through a structure** (`derived`) — structure availability in `building_union_busting_lawfirm` — [`common/buildings/expanded_branch_office_buildings.txt:262`](../../common/buildings/expanded_branch_office_buildings.txt)
> >   - Civics: [[Civics/civic_criminal_heritage|Criminal Heritage]], [[Civics/civic_indentured_assets|Indentured Assets]], [[Civics/civic_state_monopoly|Ruthless Capitalism]], [[Civics/civic_ruthless_competition|Ruthless Competition]]
> >   - Interaction: Provided through **Union-Busting Lawfirm** (+100 jobs)
> >   - Condition: ((Branch Office **and** (([[Civics/civic_indentured_assets|Indentured Assets]] **or** [[Civics/civic_state_monopoly|Ruthless Capitalism]]) **and** ([[Civics/civic_criminal_heritage|Criminal Heritage]] **or** [[Civics/civic_ruthless_competition|Ruthless Competition]]))) **and** (Fail Text: Requires Planetary Capital on colony. **and** (Planetary Capital **or** System Capital-Complex **or** Imperial Palace)))
> > - **[[Civics/civic_ruthless_competition|Ruthless Competition]] → [[Jobs/corrupt_lawyer|Corrupt Lawyer]] · changes output or upkeep** (`exact`) — conditional job block `triggered_planet_modifier` — [`common/pop_jobs/heritage_criminal_jobs.txt:482-492`](../../common/pop_jobs/heritage_criminal_jobs.txt)
> >   - Interaction: Planet effects — Socialism Ethic Attraction: -35% — when Branch Office
> >   - Condition: (Branch Office **and** [[Civics/civic_ruthless_competition|Ruthless Competition]])

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
