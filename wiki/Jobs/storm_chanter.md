---
entity_type: "job"
game_id: "storm_chanter"
name: "Storm Chanter"
aliases:
  - "Storm Chanter"
source_type: "mod-new"
category: "specialist"
related_civic_count: 3
variant_count: 0
cover: "[[Assets/Icons/Jobs/storm_chanter.png]]"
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

# Storm Chanter

![[Assets/Icons/Jobs/storm_chanter.png|112]]

> [!summary] Specialist job
> Applying spiritual rituals with technology, the work of a [[Jobs/storm_chanter|Storm Chanter]] is to manifest the very spirit of the storm.
>
> ! Job requires Ecocentrist

## Job effects

[[Jobs/storm_chanter|Storm Chanters]] turn Consumer Goods into Unity, Amenities, Research Points and Ecocentrist attraction

### Resources

| | Resource | Amount |
|---|---|---:|
| Produces | Unity | +4 |
| Produces | Society Research | +1 |

> [!example]- Conditional production and upkeep (1)
> - **Produces +1 Trade** — when [[Civics/civic_distributism|Distributism]]

### Planet and empire effects

- **Planet** — always
  - **Amenities:** +800 _(scales with Job Amenities modifiers)_

- **Planet** — when not Gestalt
  - **Spiritualist Ethic Attraction:** +5%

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
  - Spiritualist
  - Individual Machine
  - Gestalt

> [!info]- Technical details and source
> **Game ID:** `storm_chanter`
>
> **Classification:** Mod New
>
> **Effective source:** [`common/pop_jobs/12_cosmic_storm_jobs_EaC.txt:192-284`](../../common/pop_jobs/12_cosmic_storm_jobs_EaC.txt)
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_distributism|Distributism]] → [[Jobs/storm_chanter|Storm Chanter]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` — [`common/pop_jobs/12_cosmic_storm_jobs_EaC.txt:228-233`](../../common/pop_jobs/12_cosmic_storm_jobs_EaC.txt)
> >   - Interaction: Produces +1 Trade
> >   - Condition: [[Civics/civic_distributism|Distributism]]
> > - **[[Civics/civic_storm_callers|Storm Callers]] / [[Civics/civic_storm_callers_megacorp|Storm Influencers]] → [[Jobs/storm_chanter|Storm Chanter]] · provides jobs through a structure** (`derived`) — structure availability in `building_storm_grand_theater` (scripted triggers followed) — [`common/buildings/ethic_19_cosmic_storm_buildings.txt:554`](../../common/buildings/ethic_19_cosmic_storm_buildings.txt)
> >   - Interaction: Provided through **Grand Storm Complex** (+600 jobs)
> >   - Condition: (not Can Build **and** Storm Callers Empire condition **and** (Has Major Upgraded Capital condition **and** Storm Callers Empire condition **and** not System Has Storm Repelling Tech))
> > - **[[Civics/civic_storm_callers|Storm Callers]] / [[Civics/civic_storm_callers_megacorp|Storm Influencers]] → [[Jobs/storm_chanter|Storm Chanter]] · provides jobs through a structure** (`derived`) — structure availability in `building_storm_holo_theater` (scripted triggers followed) — [`common/buildings/ethic_19_cosmic_storm_buildings.txt:427`](../../common/buildings/ethic_19_cosmic_storm_buildings.txt)
> >   - Interaction: Provided through **Storm Holo Hall** (+400 jobs)
> >   - Condition: (not Can Build **and** Storm Callers Empire condition **and** (Has Upgraded Capital condition **and** Storm Callers Empire condition **and** not System Has Storm Repelling Tech))
> > - **[[Civics/civic_storm_callers|Storm Callers]] / [[Civics/civic_storm_callers_megacorp|Storm Influencers]] → [[Jobs/storm_chanter|Storm Chanter]] · provides jobs through a structure** (`derived`) — structure availability in `building_storm_summoning_theater` (scripted triggers followed) — [`common/buildings/ethic_19_cosmic_storm_buildings.txt:299`](../../common/buildings/ethic_19_cosmic_storm_buildings.txt)
> >   - Interaction: Provided through **Storm Summoning Center** (+200 jobs)
> >   - Condition: (Storm Callers Empire condition **and** not System Has Storm Repelling Tech)

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
