---
entity_type: "job"
game_id: "resort_worker"
name: "Resort Worker"
aliases:
  - "Resort Worker"
source_type: "vanilla-reference"
category: "specialist"
related_civic_count: 5
variant_count: 0
cover: "[[Assets/Icons/Jobs/resort_worker.png]]"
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

# Resort Worker

![[Assets/Icons/Jobs/resort_worker.png|112]]

> [!summary] Specialist job
> Skilled artisans of hospitality who are dedicated to creating an unforgettable experience. They work hard, so you don't have to.

## Job effects

Resort Workers turn Consumer Goods into Trade, Unity and Empire-wide Amenities and Trade from Living Standards.

### Resources

| | Resource | Amount |
|---|---|---:|
| Produces | Unity | +1 |
| Produces | Trade | +4 |
| Upkeep | Consumer Goods | 2 |

### Planet and empire effects

- **Empire** — always
  - **Amenities Usage:** -1%
  - **Trade Production:** +2%

- **Planet** — when (Tradition: Commercial Enterprise **and** not [[Civics/civic_dystopian_society|Oppressive Autocracy]])
  - **Amenities:** +200 _(scales with Job Amenities modifiers)_

## Related civics

> [!info]- Structure-mediated interactions (5)
> - [[Civics/civic_agrarian_idyll|Agrarian Idyll]] — Provided through **Coastal Hamlets** (+25 jobs)
> - [[Civics/civic_anglers|Anglers]]
>   - Provided through **Coastal Hamlets** (+25 jobs)
>   - Provided through **Aquaculture** (+25 jobs)
> - [[Civics/civic_machine_anglers|Marine Machines]]
>   - Provided through **Coastal Hamlets** (+25 jobs)
>   - Provided through **Aquaculture** (+25 jobs)
> - [[Civics/civic_corporate_machine_anglers|Maritime Robotics]]
>   - Provided through **Coastal Hamlets** (+25 jobs)
>   - Provided through **Aquaculture** (+25 jobs)
> - [[Civics/civic_corporate_anglers|Trawling Operations]]
>   - Provided through **Coastal Hamlets** (+25 jobs)
>   - Provided through **Aquaculture** (+25 jobs)

## Job variants

_No job swap variants._

## Eligibility

- Entertainer Job Check

> [!info]- Technical details and source
> **Game ID:** `resort_worker`
>
> **Classification:** Vanilla Reference
>
> **Effective source:** `vanilla:common/pop_jobs/02_specialist_jobs.txt:3693-3769`
>
> > [!info]- Relationship evidence
> > - **5 civics → [[Jobs/resort_worker|Resort Worker]] · provides jobs through a structure** (`derived`) — structure availability in `zone_agrarian_anglers` (scripted triggers followed) — [`common/zones/ethic_rebuild_zones.txt:2041`](../../common/zones/ethic_rebuild_zones.txt)
> >   - Civics: [[Civics/civic_agrarian_idyll|Agrarian Idyll]], [[Civics/civic_anglers|Anglers]], [[Civics/civic_machine_anglers|Marine Machines]], [[Civics/civic_corporate_machine_anglers|Maritime Robotics]], [[Civics/civic_corporate_anglers|Trawling Operations]]
> >   - Interaction: Provided through **Coastal Hamlets** (+25 jobs)
> >   - Condition: (([[Civics/civic_agrarian_idyll|Agrarian Idyll]] **and** Anglers Empire condition) **and** Wet condition)
> > - **4 civics → [[Jobs/resort_worker|Resort Worker]] · provides jobs through a structure** (`derived`) — structure availability in `zone_anglers` (scripted triggers followed) — [`common/zones/ethic_rebuild_zones.txt:1578`](../../common/zones/ethic_rebuild_zones.txt)
> >   - Civics: [[Civics/civic_anglers|Anglers]], [[Civics/civic_machine_anglers|Marine Machines]], [[Civics/civic_corporate_machine_anglers|Maritime Robotics]], [[Civics/civic_corporate_anglers|Trawling Operations]]
> >   - Interaction: Provided through **Aquaculture** (+25 jobs)
> >   - Condition: ((Anglers Empire condition **or** Modifier: Ocean Paradise **or** Modifier: Ocean Paradise) **and** Wet condition)

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
