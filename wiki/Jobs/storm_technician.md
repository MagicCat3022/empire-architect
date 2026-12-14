---
entity_type: "job"
game_id: "storm_technician"
name: "Storm Technician"
aliases:
  - "Storm Technician"
source_type: "mod-new"
category: "specialist"
related_civic_count: 3
variant_count: 0
cover: "[[Assets/Icons/Jobs/storm_technician.png]]"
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

# Storm Technician

![[Assets/Icons/Jobs/storm_technician.png|112]]

> [!summary] Specialist job
> Applying ancient rituals with practical science, the work of a [[Jobs/storm_technician|Storm Technician]] is to manipulate the very essence of the storm.
>
> ! Job requires Industrialist

## Job effects

[[Jobs/storm_technician|Storm Technicians]] turn Consumer Goods into Unity, Amenities, Research Points and Industrialist attraction

### Resources

| | Resource | Amount |
|---|---|---:|
| Produces | Unity | +4 |
| Produces | Engineering Research | +1 |

> [!example]- Conditional production and upkeep (1)
> - **Produces +1 Trade** — when [[Civics/civic_distributism|Distributism]]

### Planet and empire effects

- **Planet** — always
  - **Amenities:** +800 _(scales with Job Amenities modifiers)_

- **Planet** — when not Gestalt
  - **Industrial Ethic Attraction:** +5%

## Related civics

### Conditional civic interactions

- [[Civics/civic_distributism|Distributism]] — Produces +1 Trade

> [!info]- Structure-mediated interactions (2)
> - [[Civics/civic_storm_callers|Storm Callers]]
>   - Provided through **Grand Storm Complex** (+600 jobs)
>   - Provided through **Storm Holo Hall** (+400 jobs)
>   - Provided through **Storm Summoning Center** (+200 jobs)
> - [[Civics/civic_storm_callers_megacorp|Storm Influencers]]
>   - Provided through **Grand Storm Complex** (+600 jobs)
>   - Provided through **Storm Holo Hall** (+400 jobs)
>   - Provided through **Storm Summoning Center** (+200 jobs)

## Job variants

_No job swap variants._

## Eligibility

- Entertainer Job Check
- **One of the following must be true:**
  - Industrialist
  - Individual Machine
  - Gestalt

> [!info]- Technical details and source
> **Game ID:** `storm_technician`
>
> **Classification:** Mod New
>
> **Effective source:** [`common/pop_jobs/12_cosmic_storm_jobs_EaC.txt:98-190`](../../common/pop_jobs/12_cosmic_storm_jobs_EaC.txt)
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_distributism|Distributism]] → [[Jobs/storm_technician|Storm Technician]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` — [`common/pop_jobs/12_cosmic_storm_jobs_EaC.txt:134-139`](../../common/pop_jobs/12_cosmic_storm_jobs_EaC.txt)
> >   - Interaction: Produces +1 Trade
> >   - Condition: [[Civics/civic_distributism|Distributism]]
> > - **[[Civics/civic_storm_callers|Storm Callers]] / [[Civics/civic_storm_callers_megacorp|Storm Influencers]] → [[Jobs/storm_technician|Storm Technician]] · provides jobs through a structure** (`derived`) — structure availability in `building_storm_grand_theater` (scripted triggers followed) — [`common/buildings/ethic_19_cosmic_storm_buildings.txt:532`](../../common/buildings/ethic_19_cosmic_storm_buildings.txt)
> >   - Interaction: Provided through **Grand Storm Complex** (+600 jobs)
> >   - Condition: (not Can Build **and** Storm Callers Empire condition **and** (Has Major Upgraded Capital condition **and** Storm Callers Empire condition **and** not System Has Storm Repelling Tech))
> > - **[[Civics/civic_storm_callers|Storm Callers]] / [[Civics/civic_storm_callers_megacorp|Storm Influencers]] → [[Jobs/storm_technician|Storm Technician]] · provides jobs through a structure** (`derived`) — structure availability in `building_storm_holo_theater` (scripted triggers followed) — [`common/buildings/ethic_19_cosmic_storm_buildings.txt:405`](../../common/buildings/ethic_19_cosmic_storm_buildings.txt)
> >   - Interaction: Provided through **Storm Holo Hall** (+400 jobs)
> >   - Condition: (not Can Build **and** Storm Callers Empire condition **and** (Has Upgraded Capital condition **and** Storm Callers Empire condition **and** not System Has Storm Repelling Tech))
> > - **[[Civics/civic_storm_callers|Storm Callers]] / [[Civics/civic_storm_callers_megacorp|Storm Influencers]] → [[Jobs/storm_technician|Storm Technician]] · provides jobs through a structure** (`derived`) — structure availability in `building_storm_summoning_theater` (scripted triggers followed) — [`common/buildings/ethic_19_cosmic_storm_buildings.txt:277`](../../common/buildings/ethic_19_cosmic_storm_buildings.txt)
> >   - Interaction: Provided through **Storm Summoning Center** (+200 jobs)
> >   - Condition: (Storm Callers Empire condition **and** not System Has Storm Repelling Tech)

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
