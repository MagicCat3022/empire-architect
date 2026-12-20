---
entity_type: "job"
game_id: "broken_shackles_scavenger"
name: "Scavenger"
aliases:
  - "Broken Shackles Scavenger"
  - "Scavenger"
source_type: "vanilla-override"
category: "worker"
related_civic_count: 0
variant_count: 5
cover: "[[Assets/Icons/Jobs/broken_shackles_scavenger.png]]"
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

# Scavenger

![[Assets/Icons/Jobs/broken_shackles_scavenger.png|112]]

> [!summary] Worker job
> Scavengers explore the ruins of the Crashed Slaver Ship for anything of value.

## Job effects

[[Jobs/broken_shackles_scavenger|Scavengers]] produce small amounts of Alloys, Amenities, and Research.

### Resources

| | Resource | Amount |
|---|---|---:|
| Produces | Alloys | +1 |
| Produces | Physics Research | +0.5 |
| Produces | Engineering Research | +0.5 |
| Produces | Society Research | +0.5 |

> [!example]- Conditional production and upkeep (3)
> - **Produces +0.25 Physics Research** — when (Primitive Artificial Planet Modifier **and** Active Building: Faculty of Archaeostudies)
> - **Produces +0.25 Engineering Research** — when (Primitive Artificial Planet Modifier **and** Active Building: Faculty of Archaeostudies)
> - **Produces +0.25 Society Research** — when (Primitive Artificial Planet Modifier **and** Active Building: Faculty of Archaeostudies)

### Planet and empire effects

- **Planet** — when not [[Civics/civic_dystopian_society|Oppressive Autocracy]]
  - **Amenities:** +200 _(scales with Job Amenities modifiers)_

## Job variants

- [[Jobs/Variants/broken_shackles_scavenger--arkship_scavenger|Scavenger]] — replaces Scavenger when Modifier: Relic Arkship
- [[Jobs/Variants/broken_shackles_scavenger--arkship_scavenger--2|Scavenger]] — replaces Scavenger when Modifier: Relic Ring World
- [[Jobs/Variants/broken_shackles_scavenger--arkship_scavenger--3|Scavenger]] — replaces Scavenger when Modifier: Relic Orbital Habitat
- [[Jobs/Variants/broken_shackles_scavenger--arkship_scavenger--4|Scavenger]] — replaces Scavenger when Modifier: Relic Artifical World
- [[Jobs/Variants/broken_shackles_scavenger--lost_colony_scavenger|Scavenger]] — replaces Scavenger when Deposit: Crashed Colony Ship

## Eligibility

- **Colony?**
  - **One of the following must be true:**
    - Deposit: Crashed Colony Ship
    - Deposit: Crashed Slaver Ship
    - Primitive Artificial Planet Modifier

> [!info]- Technical details and source
> **Game ID:** `broken_shackles_scavenger`
>
> **Classification:** Vanilla Override
>
> **Effective source:** `Ethics and Civics Classic:common/pop_jobs/PrimPlayer_primitive_jobs.txt:565-670`
>
> **Definitions in the playset:** 2 (the file that loads last wins)

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
