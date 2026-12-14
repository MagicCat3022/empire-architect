---
entity_type: "job"
game_id: "corrupt_bureaucrat"
name: "Corrupt Bureaucrat"
aliases:
  - "Corrupt Bureaucrat"
source_type: "mod-new"
category: "criminal"
related_civic_count: 2
variant_count: 0
cover: "[[Assets/Icons/Jobs/corrupt_bureaucrat.png]]"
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

# Corrupt Bureaucrat

![[Assets/Icons/Jobs/corrupt_bureaucrat.png|112]]

> [!summary] Criminal job
> Taking bribes, making evidence disappear, being a mole; nothing is beyond these people, as long as they have an incentive.

## Job effects

### Resources

_No direct resource entries are defined here; this job works through indirect or scripted effects._

### Planet and empire effects

- **Planet** — always
  - **Crime:** +60
  - **Trade Production:** +25
  - **Branch Office Criminal Syndicate Value:** +25

> [!example]- Conditional planet and empire effects (25)
> - **Planet** — when (Branch Office **and** [[Civics/civic_ruthless_competition|Ruthless Competition]])
>   - **Capitalism Ethic Attraction:** +10%
> - **Planet** — when (Job: Enforcer **and** Value >= 300)
>   - **Crime:** +30
>   - **Trade Production:** -3.125
>   - **Branch Office Criminal Syndicate Value:** -3.125
> - **Planet** — when (Job: Enforcer **and** Value >= 400)
>   - **Crime:** +30
>   - **Trade Production:** -3.125
>   - **Branch Office Criminal Syndicate Value:** -3.125
> - **Planet** — when (Job: Enforcer **and** Value >= 500)
>   - **Crime:** +30
>   - **Trade Production:** -3.125
>   - **Branch Office Criminal Syndicate Value:** -3.125
> - **Planet** — when (Job: Enforcer **and** Value >= 600)
>   - **Crime:** +30
>   - **Trade Production:** -3.125
>   - **Branch Office Criminal Syndicate Value:** -3.125
> - **Planet** — when (Job: Enforcer **and** Value >= 700)
>   - **Crime:** +30
>   - **Trade Production:** -3.125
>   - **Branch Office Criminal Syndicate Value:** -3.125
> - **Planet** — when (Job: Enforcer **and** Value >= 800)
>   - **Crime:** +30
>   - **Trade Production:** -3.125
>   - **Branch Office Criminal Syndicate Value:** -3.125
> - **Planet** — when (Job: Enforcer **and** Value >= 900)
>   - **Crime:** +30
>   - **Trade Production:** -3.125
>   - **Branch Office Criminal Syndicate Value:** -3.125
> - **Planet** — when (Job: Enforcer **and** Value >= 1000)
>   - **Crime:** +30
>   - **Trade Production:** -3.125
>   - **Branch Office Criminal Syndicate Value:** -3.125

## Related civics

### Conditional civic interactions

- [[Civics/civic_ruthless_competition|Ruthless Competition]] — Planet effects — Capitalism Ethic Attraction: +10% — when Branch Office

> [!info]- Structure-mediated interactions (2)
> - [[Civics/civic_criminal_heritage|Criminal Heritage]] — Provided through **Operational Headquarters** (+100 jobs)
> - [[Civics/civic_ruthless_competition|Ruthless Competition]] — Provided through **Operational Headquarters** (+100 jobs)

## Job variants

_No job swap variants._

## Eligibility

- **At least one of the following must be false:**
  - Country: Owner
  - Type: Servitude
- **Owner:** not Gestalt

> [!info]- Technical details and source
> **Game ID:** `corrupt_bureaucrat`
>
> **Classification:** Mod New
>
> **Effective source:** [`common/pop_jobs/heritage_criminal_jobs.txt:227-393`](../../common/pop_jobs/heritage_criminal_jobs.txt)
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_criminal_heritage|Criminal Heritage]] / [[Civics/civic_ruthless_competition|Ruthless Competition]] → [[Jobs/corrupt_bureaucrat|Corrupt Bureaucrat]] · provides jobs through a structure** (`derived`) — structure availability in `building_criminal_headquarters` — [`common/buildings/expanded_branch_office_buildings.txt:26`](../../common/buildings/expanded_branch_office_buildings.txt)
> >   - Interaction: Provided through **Operational Headquarters** (+100 jobs)
> >   - Condition: (Branch Office **and** ([[Civics/civic_criminal_heritage|Criminal Heritage]] **or** [[Civics/civic_ruthless_competition|Ruthless Competition]]))
> > - **[[Civics/civic_ruthless_competition|Ruthless Competition]] → [[Jobs/corrupt_bureaucrat|Corrupt Bureaucrat]] · changes output or upkeep** (`exact`) — conditional job block `triggered_planet_modifier` — [`common/pop_jobs/heritage_criminal_jobs.txt:267-277`](../../common/pop_jobs/heritage_criminal_jobs.txt)
> >   - Interaction: Planet effects — Capitalism Ethic Attraction: +10% — when Branch Office
> >   - Condition: (Branch Office **and** [[Civics/civic_ruthless_competition|Ruthless Competition]])

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
