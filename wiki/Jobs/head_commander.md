---
entity_type: "job"
game_id: "head_commander"
name: "High Commander"
aliases:
  - "Head Commander"
  - "High Commander"
source_type: "mod-new"
category: "ruler"
related_civic_count: 4
variant_count: 0
cover: "[[Assets/Icons/Jobs/head_commander.png]]"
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

# High Commander

![[Assets/Icons/Jobs/head_commander.png|112]]

> [!summary] Ruler job
> A leading figure in the Interstellar Military Coordination Center

## Job effects

[[Jobs/head_commander|High Commander]] provide an empire-wide bonus to Naval Capacity, Diplomatic Weight from Fleet, Trade Production, and Spynetwork Size, depending on the number of Unique Species in the empire, scaling from 10 to 100+(for 10/25/40/55/70/85/100/100+ species). Their upkeep in Energy is scaled appropriately. They also produce local Defense Armies.

### Resources

| | Resource | Amount |
|---|---|---:|
| Produces | Unity | +5 |

> [!example]- Conditional production and upkeep (9)
> - **Produces +1 Unity** — when [[Civics/civic_byzantine_bureaucracy|Complex Bureaucracy]]
> - **Costs -1 Consumer Goods** — when [[Civics/civic_byzantine_bureaucracy|Complex Bureaucracy]]
> - **Costs 3 Energy** — when (Number of Species >= 10 **and** Number of Species < 25)
> - **Costs 5 Energy** — when (Number of Species >= 25 **and** Number of Species < 40)
> - **Costs 7 Energy** — when (Number of Species >= 40 **and** Number of Species < 55)
> - **Costs 10 Energy** — when (Number of Species >= 55 **and** Number of Species < 70)
> - **Costs 15 Energy** — when (Number of Species >= 70 **and** Number of Species < 85)
> - **Costs 17 Energy** — when (Number of Species >= 85 **and** Number of Species < 100)
> - **Costs 20 Energy** — when Number of Species >= 100

### Planet and empire effects

- **Planet** — always
  - **Defense Armies:** +5

> [!example]- Conditional planet and empire effects (31)
> - **Planet** — when [[Civics/civic_shadow_council|Political Trickerism]]
>   - **Stability:** +2
> - **Planet** — when [[Civics/civic_welfare_state|Social State]]
>   - **Amenities:** +200 _(scales with Job Amenities modifiers)_
> - **Empire** — when (Number of Species >= 10 **and** Number of Species < 25)
>   - **Naval Cap:** +15%
>   - **Diplo Weight Naval:** +7%
>   - **Spy Network Value:** +7%
>   - **Trade Production:** +4%
> - **Empire** — when (Number of Species >= 10 **and** Number of Species < 40)
>   - **Naval Cap:** +20%
>   - **Diplo Weight Naval:** +10%
>   - **Spy Network Value:** +10%
>   - **Trade Production:** +5%
> - **Empire** — when (Number of Species >= 40 **and** Number of Species < 55)
>   - **Naval Cap:** +22%
>   - **Diplo Weight Naval:** +12%
>   - **Spy Network Value:** +12%
>   - **Trade Production:** +6%
> - **Empire** — when (Number of Species >= 55 **and** Number of Species < 70)
>   - **Naval Cap:** +24%
>   - **Diplo Weight Naval:** +14%
>   - **Spy Network Value:** +14%
>   - **Trade Production:** +7%
> - **Empire** — when (Number of Species >= 70 **and** Number of Species < 85)
>   - **Naval Cap:** +26%
>   - **Diplo Weight Naval:** +16%
>   - **Spy Network Value:** +16%
>   - **Trade Production:** +8%
> - **Empire** — when (Number of Species >= 85 **and** Number of Species < 100)
>   - **Naval Cap:** +28%
>   - **Diplo Weight Naval:** +18%
>   - **Spy Network Value:** +18%
>   - **Trade Production:** +9%
> - **Empire** — when Number of Species >= 100
>   - **Naval Cap:** +30%
>   - **Diplo Weight Naval:** +20%
>   - **Spy Network Value:** +20%
>   - **Trade Production:** +10%
> - **Empire** — when [[Civics/civic_byzantine_bureaucracy|Complex Bureaucracy]]
>   - **Empire Size Pops:** -0.5%

## Related civics

### Conditional civic interactions

- [[Civics/civic_byzantine_bureaucracy|Complex Bureaucracy]] — Produces +1 Unity; Costs -1 Consumer Goods; Empire effects — Empire Size Pops: -0.5%
- [[Civics/civic_shadow_council|Political Trickerism]] — Planet effects — Stability: +2
- [[Civics/civic_welfare_state|Social State]] — Planet effects — Amenities: +200 (scales with Job Amenities modifiers)

> [!info]- Structure-mediated interactions (1)
> - [[Civics/civic_xeno_militarist|Interventionism]] — Provided through **Interstellar Military Coordination Center** (+100 jobs)

## Job variants

_No job swap variants._

> [!info]- Technical details and source
> **Game ID:** `head_commander`
>
> **Classification:** Mod New
>
> **Effective source:** [`common/pop_jobs/ethic_rebuild_jobs.txt:1305-1622`](../../common/pop_jobs/ethic_rebuild_jobs.txt)
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_byzantine_bureaucracy|Complex Bureaucracy]] → [[Jobs/head_commander|High Commander]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` — [`common/pop_jobs/ethic_rebuild_jobs.txt:1332-1337`](../../common/pop_jobs/ethic_rebuild_jobs.txt); conditional job block `resources.upkeep` — [`common/pop_jobs/ethic_rebuild_jobs.txt:1338-1343`](../../common/pop_jobs/ethic_rebuild_jobs.txt); conditional job block `triggered_country_modifier` — [`common/pop_jobs/ethic_rebuild_jobs.txt:1548-1554`](../../common/pop_jobs/ethic_rebuild_jobs.txt)
> >   - Interaction: Produces +1 Unity; Costs -1 Consumer Goods; Empire effects — Empire Size Pops: -0.5%
> >   - Condition: [[Civics/civic_byzantine_bureaucracy|Complex Bureaucracy]]
> > - **[[Civics/civic_shadow_council|Political Trickerism]] → [[Jobs/head_commander|High Commander]] · changes output or upkeep** (`exact`) — conditional job block `triggered_planet_modifier` — [`common/pop_jobs/ethic_rebuild_jobs.txt:1540-1546`](../../common/pop_jobs/ethic_rebuild_jobs.txt)
> >   - Interaction: Planet effects — Stability: +2
> >   - Condition: [[Civics/civic_shadow_council|Political Trickerism]]
> > - **[[Civics/civic_welfare_state|Social State]] → [[Jobs/head_commander|High Commander]] · changes output or upkeep** (`exact`) — conditional job block `triggered_planet_modifier` — [`common/pop_jobs/ethic_rebuild_jobs.txt:1556-1563`](../../common/pop_jobs/ethic_rebuild_jobs.txt)
> >   - Interaction: Planet effects — Amenities: +200 (scales with Job Amenities modifiers)
> >   - Condition: [[Civics/civic_welfare_state|Social State]]
> > - **[[Civics/civic_xeno_militarist|Interventionism]] → [[Jobs/head_commander|High Commander]] · provides jobs through a structure** (`derived`) — structure availability in `building_galactic_navy_academy` (scripted triggers followed) — [`common/buildings/ethic_rebuild_buildings.txt:1935`](../../common/buildings/ethic_rebuild_buildings.txt)
> >   - Interaction: Provided through **Interstellar Military Coordination Center** (+100 jobs)
> >   - Condition: ((not Modifier: Thrall-World **and** not Interstellar Military Coordination Center **and** Regular Empire condition **and** [[Civics/civic_xeno_militarist|Interventionism]]) **and** (Has Upgraded Capital condition **and** (Regular Empire condition **and** not Policy Flag: Closed **and** not (Interstellar Military Coordination Center **or** Pan-Galactic Forum **or** Interstellar Trade Center **or** Temple of Galactic Unity))))

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
