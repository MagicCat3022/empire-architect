---
entity_type: "job"
game_id: "naturalist"
name: "Nature Guide"
aliases:
  - "Naturalist"
  - "Nature Guide"
source_type: "mod-new"
category: "worker"
related_civic_count: 1
variant_count: 0
cover: "[[Assets/Icons/Jobs/naturalist.png]]"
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

# Nature Guide

![[Assets/Icons/Jobs/naturalist.png|112]]

> [!summary] Worker job
> Local individuals engaged in organizing recreational outdoor activities and nature-study trips.

## Job effects

[[Jobs/naturalist|Nature Guides]] produce a small amount of Society Research, Unity, Amenities and Trade.

### Resources

| | Resource | Amount |
|---|---|---:|
| Produces | Unity | +2 |
| Produces | Society Research | +1 |

### Planet and empire effects

- **Planet** — always
  - **Amenities:** +200 _(scales with Job Amenities modifiers)_

## Related civics

> [!info]- Structure-mediated interactions (1)
> - [[Civics/civic_naturalism|Ecotopia]]
>   - Provided through **National Eco-Park** (+0.06 jobs)
>   - Provided through **Ark Biosphere** (+0.06 jobs)

## Job variants

_No job swap variants._

> [!info]- Technical details and source
> **Game ID:** `naturalist`
>
> **Classification:** Mod New
>
> **Effective source:** [`common/pop_jobs/ethic_rebuild_jobs.txt:2439-2533`](../../common/pop_jobs/ethic_rebuild_jobs.txt)
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_naturalism|Ecotopia]] → [[Jobs/naturalist|Nature Guide]] · provides jobs through a structure** (`derived`) — structure availability in `building_national_park` (scripted triggers followed) — [`common/buildings/ethic_rebuild_buildings.txt:1126`](../../common/buildings/ethic_rebuild_buildings.txt)
> >   - Interaction: Provided through **National Eco-Park** (+0.06 jobs)
> >   - Condition: ((not Modifier: Thrall-World **and** [[Civics/civic_naturalism|Ecotopia]] **and** (Regular Empire condition **and** not Nomadic)) **and** ((Has Upgraded Capital condition **or** (Regional Capitals **or** Continental Array **or** Continental Nexus)) **and** Has Eco Blocker condition))
> > - **[[Civics/civic_naturalism|Ecotopia]] → [[Jobs/naturalist|Nature Guide]] · provides jobs through a structure** (`derived`) — structure availability in `building_national_park_nomad` (scripted triggers followed) — [`common/buildings/ethic_rebuild_buildings.txt:1235`](../../common/buildings/ethic_rebuild_buildings.txt)
> >   - Interaction: Provided through **Ark Biosphere** (+0.06 jobs)
> >   - Condition: ((Planet Class: Arkship **and** not Modifier: Thrall-World **and** ([[Civics/civic_naturalism|Ecotopia]] **and** (Regular Empire condition **and** Nomadic)) **and** not Garden Sanctuary) **and** Type: Any)

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
