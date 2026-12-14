---
entity_type: "job"
game_id: "corrupt_researcher"
name: "Corrupt Researcher"
aliases:
  - "Corrupt Researcher"
source_type: "mod-new"
category: "criminal"
related_civic_count: 3
variant_count: 0
cover: "[[Assets/Icons/Jobs/corrupt_researcher.png]]"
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

# Corrupt Researcher

![[Assets/Icons/Jobs/corrupt_researcher.png|112]]

> [!summary] Criminal job
> Frustrated by the limits of their peers' code of ethics, some researchers seek more flexible benefactors who share their vision.

## Job effects

### Resources

_No direct resource entries are defined here; this job works through indirect or scripted effects._

### Planet and empire effects

- **Planet** — always
  - **Researchers Production:** +10%

- **Planet** — when (Branch Office **and** [[Civics/civic_ruthless_competition|Ruthless Competition]])
  - **Capitalism Ethic Attraction:** +5%

## Related civics

### Conditional civic interactions

- [[Civics/civic_ruthless_competition|Ruthless Competition]] — Planet effects — Capitalism Ethic Attraction: +5% — when Branch Office

> [!info]- Structure-mediated interactions (3)
> - [[Civics/civic_augmentation_bazaars|Augmentation Bazaars]] — Provided through **Unregulated Research Labs** (+100 jobs)
> - [[Civics/civic_twisted_experimenters_corporate|Judicial R&D]] — Provided through **Unregulated Research Labs** (+100 jobs)
> - [[Civics/civic_ruthless_competition|Ruthless Competition]] — Provided through **Unregulated Research Labs** (+100 jobs)

## Job variants

_No job swap variants._

## Eligibility

- **At least one of the following must be false:**
  - Country: Owner
  - Type: Servitude
- **Owner:** not Gestalt

> [!info]- Technical details and source
> **Game ID:** `corrupt_researcher`
>
> **Classification:** Mod New
>
> **Effective source:** [`common/pop_jobs/heritage_criminal_jobs.txt:395-444`](../../common/pop_jobs/heritage_criminal_jobs.txt)
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_augmentation_bazaars|Augmentation Bazaars]] / [[Civics/civic_twisted_experimenters_corporate|Judicial R&D]] / [[Civics/civic_ruthless_competition|Ruthless Competition]] → [[Jobs/corrupt_researcher|Corrupt Researcher]] · provides jobs through a structure** (`derived`) — structure availability in `building_unregulated_research_labs` — [`common/buildings/expanded_branch_office_buildings.txt:400`](../../common/buildings/expanded_branch_office_buildings.txt)
> >   - Interaction: Provided through **Unregulated Research Labs** (+100 jobs)
> >   - Condition: ((Branch Office **and** (([[Civics/civic_twisted_experimenters_corporate|Judicial R&D]] **or** [[Civics/civic_augmentation_bazaars|Augmentation Bazaars]]) **and** (Criminal Syndicate **or** [[Civics/civic_ruthless_competition|Ruthless Competition]]))) **and** (Fail Text: Requires Planetary Capital on colony. **and** (Planetary Capital **or** System Capital-Complex **or** Imperial Palace)))
> > - **[[Civics/civic_ruthless_competition|Ruthless Competition]] → [[Jobs/corrupt_researcher|Corrupt Researcher]] · changes output or upkeep** (`exact`) — conditional job block `triggered_planet_modifier` — [`common/pop_jobs/heritage_criminal_jobs.txt:430-440`](../../common/pop_jobs/heritage_criminal_jobs.txt)
> >   - Interaction: Planet effects — Capitalism Ethic Attraction: +5% — when Branch Office
> >   - Condition: (Branch Office **and** [[Civics/civic_ruthless_competition|Ruthless Competition]])

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
