---
entity_type: "job"
game_id: "maginot_military_police"
name: "Maginot Military Police"
aliases:
  - "Maginot Military Police"
source_type: "mod-new"
category: "specialist"
related_civic_count: 1
variant_count: 0
cover: "[[Assets/Icons/Jobs/maginot_military_police.png]]"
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

# Maginot Military Police

![[Assets/Icons/Jobs/maginot_military_police.png|112]]

> [!summary] Specialist job
> Tasked with maintaining the peace and law enforcement duties, they are specially trained to deal with armed military personnel on a daily basis, a constant of life on a Maginot World.

## Job effects

[[Jobs/maginot_military_police|Maginot Military Police]] decrease Crime, increase Stability, and spawn Defense Armies

### Resources

| | Resource | Amount |
|---|---|---:|
| Produces | Unity | +1 |

> [!example]- Conditional production and upkeep (2)
> - **Produces +1 Unity** — when [[Civics/civic_police_state|Police State]]
> - **Costs 2 Energy** — when Modifier: Anti-Crime Campaign

### Planet and empire effects

- **Planet** — always
  - **Crime:** -15
  - **Stability:** `@maginot_specialist_stability`
  - **Defense Armies:** `@maginot_defence_army_add`

- **Planet** — when Modifier: Martial Law
  - **Stability:** `@maginot_specialist_stability`
- **Planet** — when Active Tradition: Judgment Corps
  - **Crime:** -5
- **Planet** — when Modifier: Anti-Crime Campaign
  - **Crime:** -10

## Related civics

### Conditional civic interactions

- [[Civics/civic_police_state|Police State]] — Produces +1 Unity

## Job variants

_No job swap variants._

> [!info]- Technical details and source
> **Game ID:** `maginot_military_police`
>
> **Classification:** Mod New
>
> **Effective source:** `Gigastructural Engineering & More (4.6):common/pop_jobs/giga_maginot_jobs.txt:658-745`
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_police_state|Police State]] → [[Jobs/maginot_military_police|Maginot Military Police]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` — `Gigastructural Engineering & More (4.6):common/pop_jobs/giga_maginot_jobs.txt:682-688`
> >   - Interaction: Produces +1 Unity
> >   - Condition: [[Civics/civic_police_state|Police State]]

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
