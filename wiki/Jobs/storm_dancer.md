---
entity_type: "job"
game_id: "storm_dancer"
name: "Storm Dancer"
aliases:
  - "Storm Dancer"
source_type: "vanilla-reference"
category: "specialist"
related_civic_count: 2
variant_count: 0
cover: "[[Assets/Icons/Jobs/storm_dancer.png]]"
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

# Storm Dancer

![[Assets/Icons/Jobs/storm_dancer.png|112]]

> [!summary] Specialist job
> Far from a simple entertainer, the work of a [[Jobs/storm_dancer|Storm Dancer]] is to embody the very essence of the storm.

## Job effects

Entertainers turn Consumer Goods into Unity, Amenities, Society Research and Ecocentrist attraction

### Resources

_No direct resource entries are defined here; this job works through indirect or scripted effects._

## Related civics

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

> [!info]- Technical details and source
> **Game ID:** `storm_dancer`
>
> **Classification:** Vanilla Reference
>
> **Effective source:** `vanilla:common/pop_jobs/99_swap_jobs.txt:37-50`
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_storm_callers|Storm Callers]] / [[Civics/civic_storm_callers_megacorp|Storm Influencers]] → [[Jobs/storm_dancer|Storm Dancer]] · provides jobs through a structure** (`derived`) — structure availability in `building_storm_grand_theater` (scripted triggers followed) — `Ethics and Civics Classic:common/buildings/ethic_19_cosmic_storm_buildings.txt:543`
> >   - Interaction: Provided through **Grand Storm Complex** (+600 jobs)
> >   - Condition: (Storm Callers Empire condition **and** Has Major Upgraded Capital condition **and** not System Has Storm Repelling Tech)
> > - **[[Civics/civic_storm_callers|Storm Callers]] / [[Civics/civic_storm_callers_megacorp|Storm Influencers]] → [[Jobs/storm_dancer|Storm Dancer]] · provides jobs through a structure** (`derived`) — structure availability in `building_storm_holo_theater` (scripted triggers followed) — `Ethics and Civics Classic:common/buildings/ethic_19_cosmic_storm_buildings.txt:416`
> >   - Interaction: Provided through **Storm Holo Hall** (+400 jobs)
> >   - Condition: (Storm Callers Empire condition **and** Has Upgraded Capital condition **and** not System Has Storm Repelling Tech)
> > - **[[Civics/civic_storm_callers|Storm Callers]] / [[Civics/civic_storm_callers_megacorp|Storm Influencers]] → [[Jobs/storm_dancer|Storm Dancer]] · provides jobs through a structure** (`derived`) — structure availability in `building_storm_summoning_theater` (scripted triggers followed) — `Ethics and Civics Classic:common/buildings/ethic_19_cosmic_storm_buildings.txt:288`
> >   - Interaction: Provided through **Storm Summoning Center** (+200 jobs)
> >   - Condition: (Storm Callers Empire condition **and** not System Has Storm Repelling Tech)

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
