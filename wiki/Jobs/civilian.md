---
entity_type: "job"
game_id: "civilian"
name: "Civilian"
aliases:
  - "Civilian"
source_type: "vanilla-override"
category: "civilian"
related_civic_count: 2
variant_count: 7
cover: "[[Assets/Icons/Jobs/civilian.png]]"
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

# Civilian

![[Assets/Icons/Jobs/civilian.png|112]]

> [!summary] Civilian job
> The segment of our population not currently engaged in employment, education or training. Will travel for work.

## Job effects

Civilians produce Unity, Trade, Amenities

### Resources

| | Resource | Amount |
|---|---|---:|
| Produces | Trade | +1 |

> [!example]- Conditional production and upkeep (7)
> - **Produces +1 Food** — when [[Civics/civic_primitive_enthusiasts|Primitive Enthusiasts]]
> - **Produces +1 Trade** — when Modifier: Resort World
> - **Produces +0.3 Unity** — when Spiritual Seeker Empire
> - **Produces +0.1 Society Research** — when Spiritual Seeker Empire
> - **Produces +0.1 Physics Research** — when Spiritual Seeker Empire
> - **Produces +0.05 Engineering Research** — when Spiritual Seeker Empire
> - **Costs 0.5 Energy** — when Spiritual Seeker Empire

### Planet and empire effects

- **Planet** — when (not Pleasure Seeker Empire **and** not [[Civics/civic_dystopian_society|Oppressive Autocracy]])
  - **Amenities:** +50 _(scales with Job Amenities modifiers)_
- **Planet** — when Spiritual Seeker Empire
  - **Crime:** -1
- **Empire** — when Modifier: Strengthened Government III
  - **Edict Fund:** +1
- **Empire** — when Spiritual Seeker Empire
  - **Edict Fund:** +0.75

## Related civics

### Conditional civic interactions

- [[Civics/civic_primitive_enthusiasts|Primitive Enthusiasts]] — Produces +1 Food
- [[Civics/civic_spiritual_seekers|Spiritual Seekers]] — Produces +0.3 Unity; Produces +0.1 Society Research; Produces +0.1 Physics Research; Produces +0.05 Engineering Research; Costs 0.5 Energy; Planet effects — Crime: -1; Empire effects — Edict Fund: +0.75 — when Spiritual Seeker Empire condition

## Job variants

- [[Jobs/Variants/civilian--fe_hedonist|Hedonist]] — replaces Civilian when ([[Civics/civic_pleasure_seekers|Pleasure Seekers]] **or** [[Civics/civic_corporate_hedonism|Corporate Hedonism]])
- [[Jobs/Variants/civilian--primitive_enthusiasts|Homesteader]] — replaces Civilian when [[Civics/civic_primitive_enthusiasts|Primitive Enthusiasts]]
- [[Jobs/Variants/civilian--sacred_path_civilian|Faithful Acolyte]] — replaces Civilian when Zone: Consecrated Community
- [[Jobs/Variants/civilian--tourist|Tourist]] — replaces Civilian when (Modifier: Resort World **or** Modifier: Resort World Branch Office **or** Modifier: Forever Cruise Port of Call)
- [[Jobs/Variants/civilian--transcend|Transcendant]] — replaces Civilian when [[Civics/civic_spiritual_seekers|Spiritual Seekers]]
- [[Jobs/Variants/civilian--transcend_hedonist|Transcendant Hedonist]] — replaces Civilian when (Spiritual Seeker Empire condition **and** Pleasure Seeker Empire condition)
- [[Jobs/Variants/civilian--transcend_hedonist_tourist|Transcend Hedonist Tourist]] — replaces Civilian when ([[Civics/civic_spiritual_seekers|Spiritual Seekers]] **and** (Modifier: Resort World **or** Modifier: Resort World Branch Office **or** Modifier: Forever Cruise Port of Call))

## Eligibility

- **Owner**
  - **All of the following must be true:**
    - not Gestalt
    - **None of the following may be true:**
      - Primitive
      - Situation Type: Through the Ages
- **At least one of the following must be false:**
  - Type: Passenger
  - Country: Owner
- **One of the following must be true:**
  - not Active Tradition: Virtuality Traditions Finished
  - not Virtual Species Trait
- **Colony?:** not Planet Class: Synaptic Lathe

> [!info]- Technical details and source
> **Game ID:** `civilian`
>
> **Classification:** Vanilla Override
>
> **Effective source:** [`common/pop_jobs/ethic_rebuild_jobs.txt:380-612`](../../common/pop_jobs/ethic_rebuild_jobs.txt)
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_primitive_enthusiasts|Primitive Enthusiasts]] → [[Jobs/civilian|Civilian]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` — [`common/pop_jobs/ethic_rebuild_jobs.txt:529-534`](../../common/pop_jobs/ethic_rebuild_jobs.txt)
> >   - Interaction: Produces +1 Food
> >   - Condition: [[Civics/civic_primitive_enthusiasts|Primitive Enthusiasts]]
> > - **[[Civics/civic_spiritual_seekers|Spiritual Seekers]] → [[Jobs/civilian|Civilian]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` via `is_spiritual_seeker_empire` — [`common/pop_jobs/ethic_rebuild_jobs.txt:544-554`](../../common/pop_jobs/ethic_rebuild_jobs.txt); conditional job block `resources.upkeep` via `is_spiritual_seeker_empire` — [`common/pop_jobs/ethic_rebuild_jobs.txt:557-564`](../../common/pop_jobs/ethic_rebuild_jobs.txt); conditional job block `triggered_planet_modifier` via `is_spiritual_seeker_empire` — [`common/pop_jobs/ethic_rebuild_jobs.txt:590-597`](../../common/pop_jobs/ethic_rebuild_jobs.txt); conditional job block `triggered_country_modifier` via `is_spiritual_seeker_empire` — [`common/pop_jobs/ethic_rebuild_jobs.txt:598-605`](../../common/pop_jobs/ethic_rebuild_jobs.txt)
> >   - Interaction: Produces +0.3 Unity; Produces +0.1 Society Research; Produces +0.1 Physics Research; Produces +0.05 Engineering Research; Costs 0.5 Energy; Planet effects — Crime: -1; Empire effects — Edict Fund: +0.75 — when Spiritual Seeker Empire condition
> >   - Condition: Spiritual Seeker Empire condition

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
