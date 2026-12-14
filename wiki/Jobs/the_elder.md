---
entity_type: "job"
game_id: "the_elder"
name: "Purity Judge"
aliases:
  - "Purity Judge"
  - "The Elder"
source_type: "mod-new"
category: "ruler"
related_civic_count: 1
variant_count: 0
cover: "[[Assets/Icons/Jobs/the_elder.png]]"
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

# Purity Judge

![[Assets/Icons/Jobs/the_elder.png|112]]

> [!summary] Ruler job
> A member of the Ministry of Truth

## Job effects

[[Jobs/the_elder|Purity Judge]] produces Unity and spawns Defense Armies.

### Resources

| | Resource | Amount |
|---|---|---:|
| Produces | Unity | +7 |

### Planet and empire effects

- **Planet** — always
  - **Defense Armies:** +3

## Related civics

> [!info]- Structure-mediated interactions (1)
> - [[Civics/civic_in_perfect|Homogeneous Collectivism]] — Provided through **Court of Purity** (+100 jobs)

## Job variants

_No job swap variants._

> [!info]- Technical details and source
> **Game ID:** `the_elder`
>
> **Classification:** Mod New
>
> **Effective source:** [`common/pop_jobs/ethic_rebuild_jobs.txt:984-1078`](../../common/pop_jobs/ethic_rebuild_jobs.txt)
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_in_perfect|Homogeneous Collectivism]] → [[Jobs/the_elder|Purity Judge]] · provides jobs through a structure** (`derived`) — structure availability in `building_tribal_council` (scripted triggers followed) — [`common/buildings/ethic_rebuild_buildings.txt:1426`](../../common/buildings/ethic_rebuild_buildings.txt)
> >   - Interaction: Provided through **Court of Purity** (+100 jobs)
> >   - Condition: ((not Modifier: Thrall-World **and** Regular Empire condition **and** [[Civics/civic_in_perfect|Homogeneous Collectivism]]) **and** (Has Upgraded Capital condition **or** (Regional Capitals **or** Continental Array **or** Continental Nexus)))

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
