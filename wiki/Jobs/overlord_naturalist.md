---
entity_type: "job"
game_id: "overlord_naturalist"
name: "Overlord Nature Guide"
aliases:
  - "Overlord Naturalist"
  - "Overlord Nature Guide"
source_type: "mod-new"
category: "worker"
related_civic_count: 1
variant_count: 0
cover: "[[Assets/Icons/Jobs/overlord_naturalist.png]]"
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

# Overlord Nature Guide

![[Assets/Icons/Jobs/overlord_naturalist.png|112]]

> [!summary] Worker job
> [[Jobs/naturalist|Nature Guides]] advise the public on appropriate ways to interact with nature, in accordance with the will of the Overlord.

## Job effects

[[Jobs/naturalist|Nature Guides produce a small amount of Society Research, Unity, Amenities and Trade.]]

### Resources

_No direct resource entries are defined here; this job works through indirect or scripted effects._

### Planet and empire effects

- **Planet** — always
  - **Consumer Goods Upkeep:** -10%
  - **Amenities:** +100 _(scales with Job Amenities modifiers)_

## Related civics

> [!info]- Structure-mediated interactions (1)
> - [[Civics/civic_naturalism|Ecotopia]] — Provided through **Overlord National Park** (+100 jobs)

## Job variants

_No job swap variants._

> [!info]- Technical details and source
> **Game ID:** `overlord_naturalist`
>
> **Classification:** Mod New
>
> **Effective source:** [`common/pop_jobs/ethic_rebuild_jobs.txt:2535-2585`](../../common/pop_jobs/ethic_rebuild_jobs.txt)
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_naturalism|Ecotopia]] → [[Jobs/overlord_naturalist|Overlord Nature Guide]] · provides jobs through a structure** (`derived`) — structure availability in `holding_national_park` — [`common/buildings/ethic_15_overlord_holdings.txt:709`](../../common/buildings/ethic_15_overlord_holdings.txt)
> >   - Interaction: Provided through **Overlord National Park** (+100 jobs)
> >   - Condition: (((not [[Civics/civic_naturalism|Ecotopia]] **and** [[Civics/civic_naturalism|Ecotopia]]) **and** not (Planet Class: Hive World **or** Planet Class: Machine World **or** Modifier: Thrall-World) **and** not Artificial **and** not Urban Planet) **and** ((Fail Text: No Free District For National Park **and** Type: Any) **and** (Fail Text: No National Park Wilderness **and** not Wilderness Empire)))

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
