---
entity_type: "job"
game_id: "unifier"
name: "Unification Officer"
aliases:
  - "Unification Officer"
  - "Unifier"
source_type: "vanilla-override"
category: "specialist"
related_civic_count: 2
variant_count: 0
cover: "[[Assets/Icons/Jobs/unifier.png]]"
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

# Unification Officer

![[Assets/Icons/Jobs/unifier.png|112]]

> [!summary] Specialist job
> The administrative corps of our newly unified colony, these officers ensure that amenities are delivered to those in need.

## Job effects

[[Jobs/unifier|Unification Officers]] turn Consumer Goods and Food (or Minerals) into Unity and Amenities.

### Resources

| | Resource | Amount |
|---|---|---:|
| Produces | Unity | +4 |
| Upkeep | Consumer Goods | 1 |

> [!example]- Conditional production and upkeep (2)
> - **Costs 2 Food** — when not Lithoid Empire
> - **Costs 2 Minerals** — when Lithoid Empire

### Planet and empire effects

- **Planet** — always
  - **Amenities:** +300 _(scales with Job Amenities modifiers)_

- **Planet** — when not Gestalt
  - **Government Ethic Attraction:** +0.15
- **Planet** — when [[Civics/civic_byzantine_bureaucracy|Complex Bureaucracy]]
  - **Stability:** +1
- **Planet** — when Tradition: High-Level Enhancements
  - **Worker Production:** +2%
- **Empire** — when [[Civics/civic_efficient_bureaucracy|Efficient Bureaucracy]]
  - **Edict Fund:** +2 _(scales with Unifier Unity output modifiers)_

## Related civics

### Conditional civic interactions

- [[Civics/civic_byzantine_bureaucracy|Complex Bureaucracy]] — Planet effects — Stability: +1
- [[Civics/civic_efficient_bureaucracy|Efficient Bureaucracy]] — Empire effects — Edict Fund: +2 (scales with Unifier Unity output modifiers)

## Job variants

_No job swap variants._

## Eligibility

- Complex Specialist Job Check

> [!info]- Technical details and source
> **Game ID:** `unifier`
>
> **Classification:** Vanilla Override
>
> **Effective source:** [`common/pop_jobs/PrimPlayer_primitive_jobs.txt:443-561`](../../common/pop_jobs/PrimPlayer_primitive_jobs.txt)
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_byzantine_bureaucracy|Complex Bureaucracy]] → [[Jobs/unifier|Unification Officer]] · changes output or upkeep** (`exact`) — conditional job block `triggered_planet_modifier` — [`common/pop_jobs/PrimPlayer_primitive_jobs.txt:497-504`](../../common/pop_jobs/PrimPlayer_primitive_jobs.txt)
> >   - Interaction: Planet effects — Stability: +1
> >   - Condition: [[Civics/civic_byzantine_bureaucracy|Complex Bureaucracy]]
> > - **[[Civics/civic_efficient_bureaucracy|Efficient Bureaucracy]] → [[Jobs/unifier|Unification Officer]] · changes output or upkeep** (`exact`) — conditional job block `triggered_country_modifier` — [`common/pop_jobs/PrimPlayer_primitive_jobs.txt:506-512`](../../common/pop_jobs/PrimPlayer_primitive_jobs.txt)
> >   - Interaction: Empire effects — Edict Fund: +2 (scales with Unifier Unity output modifiers)
> >   - Condition: [[Civics/civic_efficient_bureaucracy|Efficient Bureaucracy]]

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
