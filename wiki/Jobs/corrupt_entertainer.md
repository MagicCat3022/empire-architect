---
entity_type: "job"
game_id: "corrupt_entertainer"
name: "Corrupt Entertainer"
aliases:
  - "Corrupt Entertainer"
source_type: "mod-new"
category: "criminal"
related_civic_count: 4
variant_count: 0
cover: "[[Assets/Icons/Jobs/corrupt_entertainer.png]]"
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

# Corrupt Entertainer

![[Assets/Icons/Jobs/corrupt_entertainer.png|112]]

> [!summary] Criminal job
> These entertainers have to work in impossible positions. What they have to do should never be known to the public. But their true worth lies in what they do after they're done.

## Job effects

### Resources

| | Resource | Amount |
|---|---|---:|
| Produces | Unity | +1 |
| Upkeep | Consumer Goods | 1 |

### Planet and empire effects

- **Planet** — always
  - **Cat Ruler Happiness:** +0.1
  - **Ruler Production:** +5%
  - **Amenities:** +1250 _(scales with Job Amenities modifiers)_

- **Planet** — when (Branch Office **and** [[Civics/civic_ruthless_competition|Ruthless Competition]])
  - **Capitalism Ethic Attraction:** +10%

## Related civics

### Conditional civic interactions

- [[Civics/civic_ruthless_competition|Ruthless Competition]] — Planet effects — Capitalism Ethic Attraction: +10% — when Branch Office

> [!info]- Structure-mediated interactions (4)
> - [[Civics/civic_corporate_hedonism|Corporate Hedonism]] — Provided through **High Society Clubs** (+100 jobs)
> - [[Civics/civic_criminal_heritage|Criminal Heritage]]
>   - Provided through **High Society Clubs** (+100 jobs)
>   - Provided through **Underground Clubs** (+100 jobs)
> - [[Civics/civic_secret_societies_corporate|Influential Cartel]] — Provided through **High Society Clubs** (+100 jobs)
> - [[Civics/civic_ruthless_competition|Ruthless Competition]] — Provided through **High Society Clubs** (+100 jobs)

## Job variants

_No job swap variants._

## Eligibility

- **At least one of the following must be false:**
  - Country: Owner
  - Type: Servitude
- **Owner:** not Gestalt

> [!info]- Technical details and source
> **Game ID:** `corrupt_entertainer`
>
> **Classification:** Mod New
>
> **Effective source:** [`common/pop_jobs/heritage_criminal_jobs.txt:605-677`](../../common/pop_jobs/heritage_criminal_jobs.txt)
>
> > [!info]- Relationship evidence
> > - **4 civics → [[Jobs/corrupt_entertainer|Corrupt Entertainer]] · provides jobs through a structure** (`derived`) — structure availability in `building_high_society_clubs` — [`common/buildings/expanded_branch_office_buildings.txt:111`](../../common/buildings/expanded_branch_office_buildings.txt)
> >   - Civics: [[Civics/civic_corporate_hedonism|Corporate Hedonism]], [[Civics/civic_criminal_heritage|Criminal Heritage]], [[Civics/civic_secret_societies_corporate|Influential Cartel]], [[Civics/civic_ruthless_competition|Ruthless Competition]]
> >   - Interaction: Provided through **High Society Clubs** (+100 jobs)
> >   - Condition: ((Branch Office **and** (([[Civics/civic_corporate_hedonism|Corporate Hedonism]] **or** [[Civics/civic_secret_societies_corporate|Influential Cartel]]) **and** ([[Civics/civic_criminal_heritage|Criminal Heritage]] **or** [[Civics/civic_ruthless_competition|Ruthless Competition]]))) **and** ((Fail Text: cannot form High Society Clubs! **and** not (Worker Coop Empire condition **and** Anarchist Empire condition **and** [[Civics/civic_shared_burden|Syndicalism]])) **and** (Fail Text: Requires Planetary Capital on colony. **and** (Planetary Capital **or** System Capital-Complex **or** Imperial Palace))))
> > - **[[Civics/civic_criminal_heritage|Criminal Heritage]] → [[Jobs/corrupt_entertainer|Corrupt Entertainer]] · provides jobs through a structure** (`derived`) — structure availability in `building_underground_clubs` (scripted triggers followed) — [`common/buildings/ethic_branch_office_buildings.txt:4232`](../../common/buildings/ethic_branch_office_buildings.txt)
> >   - Interaction: Provided through **Underground Clubs** (+100 jobs)
> >   - Condition: (Branch Office **and** ((Illegal Criminal condition **or** [[Civics/civic_criminal_heritage|Criminal Heritage]]) **and** (Policy Flag: Prohibited **and** not Militarist)))
> > - **[[Civics/civic_ruthless_competition|Ruthless Competition]] → [[Jobs/corrupt_entertainer|Corrupt Entertainer]] · changes output or upkeep** (`exact`) — conditional job block `triggered_planet_modifier` — [`common/pop_jobs/heritage_criminal_jobs.txt:644-654`](../../common/pop_jobs/heritage_criminal_jobs.txt)
> >   - Interaction: Planet effects — Capitalism Ethic Attraction: +10% — when Branch Office
> >   - Condition: (Branch Office **and** [[Civics/civic_ruthless_competition|Ruthless Competition]])

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
