---
entity_type: "job"
game_id: "tribe_speaker"
name: "National Security Chairperson"
aliases:
  - "National Security Chairperson"
  - "Tribe Speaker"
source_type: "mod-new"
category: "ruler"
related_civic_count: 0
variant_count: 0
cover: "[[Assets/Icons/Jobs/tribe_speaker.png]]"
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

# National Security Chairperson

![[Assets/Icons/Jobs/tribe_speaker.png|112]]

> [!summary] Ruler job
> A leading figure in National Security

## Job effects

[[Jobs/tribe_speaker|National Security Chairperson]] provides an empire-wide bonus to Edict Fund, Naval Capacity, Starbase Cap and Influence, depending on the number of owned Planets in the empire, scaling from 5+ to 25+ (for 5/10/15/20/25+ planets). Their Energy Credits upkeep is scaled appropriately. They also spawns Defense Armies.

### Resources

| | Resource | Amount |
|---|---|---:|
| Produces | Unity | +10 |

> [!example]- Conditional production and upkeep (5)
> - **Costs 5 Energy** — when (Number of Owned Planets >= 5 **and** Number of Owned Planets < 10)
> - **Costs 7 Energy** — when (Number of Owned Planets >= 10 **and** Number of Owned Planets < 15)
> - **Costs 10 Energy** — when (Number of Owned Planets >= 15 **and** Number of Owned Planets < 20)
> - **Costs 13 Energy** — when (Number of Owned Planets >= 20 **and** Number of Owned Planets < 25)
> - **Costs 15 Energy** — when Number of Owned Planets >= 25

### Planet and empire effects

- **Planet** — always
  - **Defense Armies:** +10

> [!example]- Conditional planet and empire effects (20)
> - **Empire** — when (Number of Owned Planets >= 5 **and** Number of Owned Planets < 10)
>   - **Edict Fund:** +20
>   - **Naval Cap:** +20
>   - **Starbase Capacity:** +1
>   - **Base Influence Production:** +0.2
> - **Empire** — when (Number of Owned Planets >= 10 **and** Number of Owned Planets < 15)
>   - **Edict Fund:** +40
>   - **Naval Cap:** +40
>   - **Starbase Capacity:** +2
>   - **Base Influence Production:** +0.4
> - **Empire** — when (Number of Owned Planets >= 15 **and** Number of Owned Planets < 20)
>   - **Edict Fund:** +60
>   - **Naval Cap:** +60
>   - **Starbase Capacity:** +3
>   - **Base Influence Production:** +0.6
> - **Empire** — when (Number of Owned Planets >= 20 **and** Number of Owned Planets < 25)
>   - **Edict Fund:** +80
>   - **Naval Cap:** +80
>   - **Starbase Capacity:** +4
>   - **Base Influence Production:** +0.8
> - **Empire** — when Number of Owned Planets >= 25
>   - **Edict Fund:** +100
>   - **Naval Cap:** +100
>   - **Starbase Capacity:** +5
>   - **Base Influence Production:** +1

## Job variants

_No job swap variants._

> [!info]- Technical details and source
> **Game ID:** `tribe_speaker`
>
> **Classification:** Mod New
>
> **Effective source:** [`common/pop_jobs/ethic_rebuild_jobs.txt:1081-1302`](../../common/pop_jobs/ethic_rebuild_jobs.txt)

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
