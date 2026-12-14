---
entity_type: "job"
game_id: "peasant"
name: "Peasant"
aliases:
  - "Peasant"
source_type: "vanilla-override"
category: "civilian"
related_civic_count: 2
variant_count: 0
cover: "[[Assets/Icons/Jobs/peasant.png]]"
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

![[Assets/Icons/Jobs/peasant.png|112]]

> [!summary] Civilian job
> The peasants toil endlessly in the fields, so that those perceived as their betters might prosper.

## Job effects

### Resources

| | Resource | Amount |
|---|---|---:|
| Produces | Trade | +0.5 |
| Produces | Food | +1 |

> [!example]- Conditional production and upkeep (6)
> - **Produces +1 Trade** — when Modifier: Resort World
> - **Produces +0.75 Unity** — when Spiritual Seeker Empire
> - **Produces +0.5 Society Research** — when Spiritual Seeker Empire
> - **Produces +0.5 Physics Research** — when Spiritual Seeker Empire
> - **Produces +0.25 Engineering Research** — when Spiritual Seeker Empire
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
>   - **Edict Fund:** +1.25
> - **Empire** — when Modifier: Strengthened Government III
>   - **Edict Fund:** +1

## Related civics

### Conditional civic interactions

- [[Civics/civic_primitive_enthusiasts|Primitive Enthusiasts]] — Can make the job eligible when its other requirements are met
- [[Civics/civic_spiritual_seekers|Spiritual Seekers]] — Produces +0.75 Unity; Produces +0.5 Society Research; Produces +0.5 Physics Research; Produces +0.25 Engineering Research; Costs 0.5 Energy; Planet effects — Crime: -1; Empire effects — Edict Fund: +1.25 — when Spiritual Seeker Empire condition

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
- **At least one of the following must be false:**
  - Type: Passenger
  - Country: Owner
- **One of the following must be true:**
  - not Active Tradition: Virtuality Traditions Finished
  - not Virtual Species Trait
- **Colony?:** not Planet Class: Synaptic Lathe
- not Lithoid

> [!info]- Technical details and source
> **Game ID:** `peasant`
>
> **Classification:** Vanilla Override
>
> **Effective source:** [`common/pop_jobs/PrimPlayer_primitive_jobs.txt:778-943`](../../common/pop_jobs/PrimPlayer_primitive_jobs.txt)
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_primitive_enthusiasts|Primitive Enthusiasts]] → [[Jobs/peasant|Peasant]] · changes eligibility** (`exact`) — conditional job block `possible` — [`common/pop_jobs/PrimPlayer_primitive_jobs.txt:796-821`](../../common/pop_jobs/PrimPlayer_primitive_jobs.txt)
> >   - Interaction: Can make the job eligible when its other requirements are met
> >   - Condition: ((not Hive Empire **and** (Primitive **or** Situation Type: Through the Ages **or** [[Civics/civic_primitive_enthusiasts|Primitive Enthusiasts]])) **and** not (Type: Passenger **and** Country: Owner) **and** (not Active Tradition: Virtuality Traditions Finished **or** not Virtual Species Trait) **and** not Planet Class: Synaptic Lathe **and** not Lithoid)
> > - **[[Civics/civic_spiritual_seekers|Spiritual Seekers]] → [[Jobs/peasant|Peasant]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` via `is_spiritual_seeker_empire` — [`common/pop_jobs/PrimPlayer_primitive_jobs.txt:840-850`](../../common/pop_jobs/PrimPlayer_primitive_jobs.txt); conditional job block `resources.upkeep` via `is_spiritual_seeker_empire` — [`common/pop_jobs/PrimPlayer_primitive_jobs.txt:851-858`](../../common/pop_jobs/PrimPlayer_primitive_jobs.txt); conditional job block `triggered_planet_modifier` via `is_spiritual_seeker_empire` — [`common/pop_jobs/PrimPlayer_primitive_jobs.txt:913-920`](../../common/pop_jobs/PrimPlayer_primitive_jobs.txt); conditional job block `triggered_country_modifier` via `is_spiritual_seeker_empire` — [`common/pop_jobs/PrimPlayer_primitive_jobs.txt:922-929`](../../common/pop_jobs/PrimPlayer_primitive_jobs.txt)
> >   - Interaction: Produces +0.75 Unity; Produces +0.5 Society Research; Produces +0.5 Physics Research; Produces +0.25 Engineering Research; Costs 0.5 Energy; Planet effects — Crime: -1; Empire effects — Edict Fund: +1.25 — when Spiritual Seeker Empire condition
> >   - Condition: Spiritual Seeker Empire condition

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
