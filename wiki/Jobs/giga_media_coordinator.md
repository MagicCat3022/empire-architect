---
entity_type: "job"
game_id: "giga_media_coordinator"
name: "Media Mogul"
aliases:
  - "Giga Media Coordinator"
  - "Media Mogul"
source_type: "mod-new"
category: "ruler"
related_civic_count: 2
variant_count: 0
cover: "[[Assets/Icons/Jobs/giga_media_coordinator.png]]"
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

# Media Mogul

![[Assets/Icons/Jobs/giga_media_coordinator.png|112]]

> [!summary] Ruler job
> The creative minds behind virtual entertainment empires, media moguls ensure that our populace will never be left wanting. Lights. Camera. ACTION!

## Job effects

Media Moguls turn Consumer Goods into Unity, Amenities, and Trade, and also increase Amenities across our entire empire by a small amount

### Resources

| | Resource | Amount |
|---|---|---:|
| Produces | Unity | +3 |
| Produces | Trade | +5 |
| Upkeep | Consumer Goods | 4 |

### Planet and empire effects

- **Planet** — always
  - **Amenities:** +500 _(scales with Job Amenities modifiers)_
- **Empire** — always
  - **Amenities:** +2.5%

- **Empire** — when Pleasure Seeker Empire
  - **Logistic Growth:** +1%

## Related civics

### Conditional civic interactions

- [[Civics/civic_corporate_hedonism|Corporate Hedonism]] — Empire effects — Logistic Growth: +1% — when Pleasure Seeker Empire condition
- [[Civics/civic_pleasure_seekers|Pleasure Seekers]] — Empire effects — Logistic Growth: +1% — when Pleasure Seeker Empire condition

## Job variants

_No job swap variants._

> [!info]- Technical details and source
> **Game ID:** `giga_media_coordinator`
>
> **Classification:** Mod New
>
> **Effective source:** `Gigastructural Engineering & More (4.6):common/pop_jobs/giga_virtual_jobs.txt:43-101`
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_corporate_hedonism|Corporate Hedonism]] / [[Civics/civic_pleasure_seekers|Pleasure Seekers]] → [[Jobs/giga_media_coordinator|Media Mogul]] · changes output or upkeep** (`exact`) — conditional job block `triggered_country_modifier` via `is_pleasure_seeker_empire` — `Gigastructural Engineering & More (4.6):common/pop_jobs/giga_virtual_jobs.txt:84-92`
> >   - Interaction: Empire effects — Logistic Growth: +1% — when Pleasure Seeker Empire condition
> >   - Condition: Pleasure Seeker Empire condition

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
