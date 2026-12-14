---
entity_type: "job"
game_id: "overlord_manager"
name: "Overlord Manager"
aliases:
  - "Overlord Manager"
source_type: "vanilla-reference"
category: "specialist"
related_civic_count: 1
variant_count: 0
cover: "[[Assets/Icons/Jobs/overlord_manager.png]]"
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

# Overlord Manager

![[Assets/Icons/Jobs/overlord_manager.png|112]]

> [!summary] Specialist job
> Middle managers that optimize the behavior of the local white-collar workers to synergize with the Overlord's long-term corporate trajectory.

## Job effects

### Resources

| | Resource | Amount |
|---|---|---:|
| Produces | Unity | +2 |
| Produces | Trade | +1 |
| Upkeep | Consumer Goods | 2 |

## Related civics

> [!info]- Structure-mediated interactions (1)
> - [[Civics/civic_franchising|Franchising]] — Provided through **Franchise Headquarters** (+200 jobs)

## Job variants

_No job swap variants._

> [!info]- Technical details and source
> **Game ID:** `overlord_manager`
>
> **Classification:** Vanilla Reference
>
> **Effective source:** `vanilla:common/pop_jobs/08_overlord_jobs.txt:1817-1865`
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_franchising|Franchising]] → [[Jobs/overlord_manager|Overlord Manager]] · provides jobs through a structure** (`derived`) — structure availability in `holding_franchise_headquarters` — [`common/buildings/ethic_15_overlord_holdings.txt:417`](../../common/buildings/ethic_15_overlord_holdings.txt)
> >   - Interaction: Provided through **Franchise Headquarters** (+200 jobs)
> >   - Condition: ((not Wilderness Empire **and** [[Civics/civic_franchising|Franchising]]) **and** (Fail Text: Requires a [owner.overlord.GetName] Branch Office. **and** Branch Office: Owner.overlord))

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
