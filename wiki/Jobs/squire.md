---
entity_type: "job"
game_id: "squire"
name: "Squire"
aliases:
  - "Squire"
source_type: "vanilla-override"
category: "worker"
related_civic_count: 1
variant_count: 0
cover: "[[Assets/Icons/Jobs/squire.png]]"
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

# Squire

![[Assets/Icons/Jobs/squire.png|112]]

> [!summary] Worker job
> Becoming a knight takes years of training. Those seeking admission into the Order must first serve a knight, learning from their example even as they strive to make their noble lives more comfortable.

## Job effects

Squires provide Amenities and increase Job Efficiency of Knights.

### Resources

| | Resource | Amount |
|---|---|---:|
| Upkeep | Alloys | 0.5 |

> [!example]- Conditional production and upkeep (2)
> - **Costs 0.5 Alloys** — when Modifier: Lover's Pox
> - **Produces +0.5 Unity** — when [[Civics/civic_spiritual_seekers|Spiritual Seekers]]

### Planet and empire effects

- **Planet** — always
  - **Defense Armies:** +0.5
  - **Knight Bonus Workforce:** +2.5%
  - **Knights Upkeep:** +0.5%
  - **Knight Commander Bonus Workforce:** +1.25%

> [!example]- Conditional planet and empire effects (8)
> - **Planet** — when not [[Civics/civic_dystopian_society|Oppressive Autocracy]]
>   - **Amenities:** +200 _(scales with Job Amenities modifiers)_
> - **Planet** — when Modifier: Lover's Pox
>   - **Fake Pop Growth Mod:** +0.1
> - **Planet** — when [[Civics/civic_spiritual_seekers|Spiritual Seekers]]
>   - **Knight Bonus Workforce:** +1.25%
>   - **Knight Commander Bonus Workforce:** +1.25%
> - **Planet** — when (Councilor **and** Trait: Esteemed Quartermaster)
>   - **Defense Armies:** +0.5 _(scales with Bellicose Naval Cap)_
> - **Empire** — when Technology: Ground Defense Planning
>   - **Naval Cap:** +1
> - **Empire** — when (Councilor **and** Trait: Esteemed Quartermaster)
>   - **Naval Cap:** +0.5 _(scales with Bellicose Naval Cap)_
> - **All planetary Pop groups** — when Modifier: Lover's Pox
>   - **Bonus Pop Growth:** +0.1

## Related civics

### Conditional civic interactions

- [[Civics/civic_spiritual_seekers|Spiritual Seekers]] — Produces +0.5 Unity; Planet effects — Knight Bonus Workforce: +1.25%; Knight Commander Bonus Workforce: +1.25%

## Job variants

_No job swap variants._

## Eligibility

- **Owner:** not Gestalt
- **Colony?**
  - **One of the following must be true:**
    - Active Building: Order's Keep
    - Active Building: Order's Castle

> [!info]- Technical details and source
> **Game ID:** `squire`
>
> **Classification:** Vanilla Override
>
> **Effective source:** `Ethics and Civics Classic:common/pop_jobs/03_worker_jobs_EaC.txt:628-779`
>
> **Definitions in the playset:** 2 (the file that loads last wins)
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_spiritual_seekers|Spiritual Seekers]] → [[Jobs/squire|Squire]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` — `Ethics and Civics Classic:common/pop_jobs/03_worker_jobs_EaC.txt:709-716`; conditional job block `triggered_planet_modifier` — `Ethics and Civics Classic:common/pop_jobs/03_worker_jobs_EaC.txt:722-730`
> >   - Interaction: Produces +0.5 Unity; Planet effects — Knight Bonus Workforce: +1.25%; Knight Commander Bonus Workforce: +1.25%
> >   - Condition: [[Civics/civic_spiritual_seekers|Spiritual Seekers]]

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
