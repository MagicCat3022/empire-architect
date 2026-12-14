---
entity_type: "job"
game_id: "peasant_lithoid"
name: "Peasant"
aliases:
  - "Peasant"
  - "Peasant Lithoid"
source_type: "vanilla-override"
category: "worker"
related_civic_count: 2
variant_count: 0
cover: "[[Assets/Icons/Jobs/peasant_lithoid.png]]"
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

# Peasant

![[Assets/Icons/Jobs/peasant_lithoid.png|112]]

> [!summary] Worker job
> [[Jobs/peasant|The peasants toil endlessly in the fields, so that those perceived as their betters might prosper.]]

## Job effects

### Resources

| | Resource | Amount |
|---|---|---:|
| Produces | Trade | +0.5 |
| Produces | Minerals | +1 |

> [!example]- Conditional production and upkeep (6)
> - **Produces +1 Trade** — when Modifier: Resort World
> - **Produces +0.3 Unity** — when Spiritual Seeker Empire
> - **Produces +0.1 Society Research** — when Spiritual Seeker Empire
> - **Produces +0.1 Physics Research** — when Spiritual Seeker Empire
> - **Produces +0.05 Engineering Research** — when Spiritual Seeker Empire
> - **Costs 0.5 Energy** — when Spiritual Seeker Empire

### Planet and empire effects

> [!example]- Conditional planet and empire effects (7)
> - **Planet** — when (Tradition: Trickle Up Economics **and** none of (Modifier: Resort World **or** Modifier: Resort World Branch Office **or** Modifier: Forever Cruise Port of Call))
>   - **Amenities:** +100 _(scales with Job Amenities modifiers)_
> - **Planet** — when (not Pleasure Seeker Empire **and** none of (Modifier: Resort World **or** Modifier: Resort World Branch Office **or** Modifier: Forever Cruise Port of Call))
>   - **Amenities:** +50 _(scales with Job Amenities modifiers)_
> - **Planet** — when Modifier: Resort World
>   - **Amenities:** -100 _(scales with Job Amenities modifiers)_
> - **Planet** — when (Modifier: Resort World Branch Office **or** Modifier: Forever Cruise Port of Call)
>   - **Amenities:** -50 _(scales with Job Amenities modifiers)_
> - **Planet** — when Spiritual Seeker Empire
>   - **Crime:** -1
> - **Empire** — when Spiritual Seeker Empire
>   - **Edict Fund:** +0.75
> - **Empire** — when Modifier: Strengthened Government III
>   - **Edict Fund:** +1

## Related civics

### Conditional civic interactions

- [[Civics/civic_primitive_enthusiasts|Primitive Enthusiasts]] — Can make the job eligible when its other requirements are met
- [[Civics/civic_spiritual_seekers|Spiritual Seekers]] — Produces +0.3 Unity; Produces +0.1 Society Research; Produces +0.1 Physics Research; Produces +0.05 Engineering Research; Costs 0.5 Energy; Planet effects — Crime: -1; Empire effects — Edict Fund: +0.75 — when Spiritual Seeker Empire condition

## Job variants

_No job swap variants._

## Eligibility

- **Owner**
  - **All of the following must be true:**
    - not Hive Empire
    - **One of the following must be true:**
      - Primitive
      - Situation Type: Through the Ages
      - [[Civics/civic_primitive_enthusiasts|Primitive Enthusiasts]]
- Lithoid

> [!info]- Technical details and source
> **Game ID:** `peasant_lithoid`
>
> **Classification:** Vanilla Override
>
> **Effective source:** [`common/pop_jobs/PrimPlayer_primitive_jobs.txt:945-1095`](../../common/pop_jobs/PrimPlayer_primitive_jobs.txt)
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_primitive_enthusiasts|Primitive Enthusiasts]] → [[Jobs/peasant_lithoid|Peasant]] · changes eligibility** (`exact`) — conditional job block `possible` via `is_lithoid` — [`common/pop_jobs/PrimPlayer_primitive_jobs.txt:964-974`](../../common/pop_jobs/PrimPlayer_primitive_jobs.txt)
> >   - Interaction: Can make the job eligible when its other requirements are met
> >   - Condition: ((not Hive Empire **and** (Primitive **or** Situation Type: Through the Ages **or** [[Civics/civic_primitive_enthusiasts|Primitive Enthusiasts]])) **and** Lithoid condition)
> > - **[[Civics/civic_spiritual_seekers|Spiritual Seekers]] → [[Jobs/peasant_lithoid|Peasant]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` via `is_spiritual_seeker_empire` — [`common/pop_jobs/PrimPlayer_primitive_jobs.txt:991-1001`](../../common/pop_jobs/PrimPlayer_primitive_jobs.txt); conditional job block `resources.upkeep` via `is_spiritual_seeker_empire` — [`common/pop_jobs/PrimPlayer_primitive_jobs.txt:1002-1009`](../../common/pop_jobs/PrimPlayer_primitive_jobs.txt); conditional job block `triggered_planet_modifier` via `is_spiritual_seeker_empire` — [`common/pop_jobs/PrimPlayer_primitive_jobs.txt:1064-1071`](../../common/pop_jobs/PrimPlayer_primitive_jobs.txt); conditional job block `triggered_country_modifier` via `is_spiritual_seeker_empire` — [`common/pop_jobs/PrimPlayer_primitive_jobs.txt:1073-1080`](../../common/pop_jobs/PrimPlayer_primitive_jobs.txt)
> >   - Interaction: Produces +0.3 Unity; Produces +0.1 Society Research; Produces +0.1 Physics Research; Produces +0.05 Engineering Research; Costs 0.5 Energy; Planet effects — Crime: -1; Empire effects — Edict Fund: +0.75 — when Spiritual Seeker Empire condition
> >   - Condition: Spiritual Seeker Empire condition

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
