---
entity_type: "job"
game_id: "reassigner"
name: "Reassigner"
aliases:
  - "Reassigner"
source_type: "vanilla-reference"
category: "specialist"
related_civic_count: 1
variant_count: 0
cover: "[[Assets/Icons/Jobs/reassigner.png]]"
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

# Reassigner

![[Assets/Icons/Jobs/reassigner.png|112]]

> [!summary] Specialist job
> Reassigners ensure that once a Megacorporation's citizen has passed on, their remains will stay at work until the fulfillment of their contract.

## Job effects

Reassigners turn Consumer Goods and Food (or equivalent) into Monthly Organic Pop Growth. All assembled Pops have the Zombie trait.

### Resources

| | Resource | Amount |
|---|---|---:|
| Upkeep | Consumer Goods | 2 |

### Planet and empire effects

- **Planet** — always
  - **Fake Pop Growth Mod:** +1

- **Planet** — when Edict: Sacrifice Bounty Zombie
  - **Fake Pop Growth Mod:** +1
- **Matching planetary Pop groups** — when Trait: Zombie
  - **Bonus Pop Growth:** +1
- **Matching planetary Pop groups** — when (Trait: Zombie **and** Edict: Sacrifice Bounty Zombie)
  - **Bonus Pop Growth:** +1

## Related civics

> [!info]- Structure-mediated interactions (1)
> - [[Civics/civic_permanent_employment|Permanent Employment]] — Provided through **Posthumous Employment Center** (+100 jobs)

## Job variants

_No job swap variants._

> [!info]- Technical details and source
> **Game ID:** `reassigner`
>
> **Classification:** Vanilla Reference
>
> **Effective source:** `vanilla:common/pop_jobs/02_specialist_jobs.txt:3391-3457`
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_permanent_employment|Permanent Employment]] → [[Jobs/reassigner|Reassigner]] · provides jobs through a structure** (`derived`) — structure availability in `building_posthumous_employment_center` (scripted triggers followed) — [`common/buildings/ethic_civic_buildings.txt:217`](../../common/buildings/ethic_civic_buildings.txt)
> >   - Interaction: Provided through **Posthumous Employment Center** (+100 jobs)
> >   - Condition: ((not Ai **and** (Regular Empire condition **and** [[Civics/civic_permanent_employment|Permanent Employment]])) **and** (Has Upgraded Capital condition **or** (Regional Capitals **or** Continental Array **or** Continental Nexus)))

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
