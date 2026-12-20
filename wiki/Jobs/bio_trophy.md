---
entity_type: "job"
game_id: "bio_trophy"
name: "Bio-Trophy"
aliases:
  - "Bio Trophy"
  - "Bio-Trophy"
source_type: "vanilla-override"
category: "bio_trophy"
related_civic_count: 2
variant_count: 2
cover: "[[Assets/Icons/Jobs/bio_trophy.png]]"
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

# Bio-Trophy

![[Assets/Icons/Jobs/bio_trophy.png|112]]

> [!summary] Bio Trophy job
> Their only job is to be themselves.

## Job effects

[[Jobs/bio_trophy|Bio-Trophies]] turn Consumer Goods into Unity and increase Job Efficiency for Complex Drones

### Resources

| | Resource | Amount |
|---|---|---:|
| Produces | Unity | +1 |

### Planet and empire effects

- **Planet** — always
  - **Cat Complex Drone Bonus Workforce:** +1%

## Related civics

> [!info]- Structure-mediated interactions (2)
> - [[Civics/civic_machine_cult_machine|Machine Spirit]]
>   - Provided through **Organic Paradise** (+3000 jobs)
>   - Provided through **Organic Sanctuary** (+1500 jobs)
> - [[Civics/civic_machine_servitor|Rogue Servitor]]
>   - Provided through **Organic Paradise** (+3000 jobs)
>   - Provided through **Organic Sanctuary** (+1500 jobs)
>   - Provided through **Organic Sanctuary District** (+500 jobs)
>   - Provided through **High-Density Organic Sanctuary District** (+2000 jobs)
>   - Provided through **Organic Sanctuary District** (+10 jobs)
>   - Provided through **Organic Sanctuary District** (+5 jobs)

## Job variants

- [[Jobs/Variants/bio_trophy--bio_civilian|Bio-Civilian]] — replaces Bio-Trophy when Always Eligible
- [[Jobs/Variants/bio_trophy--bio_trophy|Bio-Trophy]] — replaces Bio-Trophy when Always Eligible

## Eligibility

- **One of the following must be true:**
  - **All of the following must be true:**
    - Type: Bio-Trophy
    - Country: Owner
  - **All of the following must be true:**
    - Type: Bio-Civilian Autonomy
    - Country: Owner
- **One of the following must be true:**
  - Pop Category: [[Jobs/Variants/bio_trophy--bio_trophy|Bio-Trophy]]
  - Pop Category: [[Jobs/Variants/bio_trophy_unemployment--bio_trophy_unemployment|Neglected Bio-Trophy]]
- **Colony?:** not Planet Class: Synaptic Lathe
- **Owner?**
  - **All of the following must be true:**
    - not Hospitality Servitor Empire
    - not Hospitality Machine Cult Machine Empire

> [!info]- Technical details and source
> **Game ID:** `bio_trophy`
>
> **Classification:** Vanilla Override
>
> **Effective source:** `Ethics and Civics Classic:common/pop_jobs/ethic_rebuild_jobs.txt:240-306`
>
> **Definitions in the playset:** 2 (the file that loads last wins)
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_machine_cult_machine|Machine Spirit]] / [[Civics/civic_machine_servitor|Rogue Servitor]] → [[Jobs/bio_trophy|Bio-Trophy]] · provides jobs through a structure** (`derived`) — structure availability in `building_organic_paradise` — `Ethics and Civics Classic:common/buildings/ethic_08_unity_buildings.txt:672`
> >   - Interaction: Provided through **Organic Paradise** (+3000 jobs)
> >   - Condition: ((([[Civics/civic_machine_servitor|Rogue Servitor]] **or** [[Civics/civic_machine_cult_machine|Machine Spirit]]) **and** not Hospitality Servitor Empire **and** not Hospitality Machine Cult Machine Empire) **and** ([[Civics/civic_machine_servitor|Rogue Servitor]] **or** [[Civics/civic_machine_cult_machine|Machine Spirit]]))
> > - **[[Civics/civic_machine_cult_machine|Machine Spirit]] / [[Civics/civic_machine_servitor|Rogue Servitor]] → [[Jobs/bio_trophy|Bio-Trophy]] · provides jobs through a structure** (`derived`) — structure availability in `building_organic_sanctuary` — `Ethics and Civics Classic:common/buildings/ethic_08_unity_buildings.txt:536`
> >   - Interaction: Provided through **Organic Sanctuary** (+1500 jobs)
> >   - Condition: (([[Civics/civic_machine_servitor|Rogue Servitor]] **or** [[Civics/civic_machine_cult_machine|Machine Spirit]]) **and** not Hospitality Servitor Empire **and** not Hospitality Machine Cult Machine Empire)
> > - **[[Civics/civic_machine_servitor|Rogue Servitor]] → [[Jobs/bio_trophy|Bio-Trophy]] · provides jobs through a structure** (`derived`) — structure availability in `district_giga_frameworld_sanctuary` (scripted triggers followed) — `Gigastructural Engineering & More (4.6):common/districts/giga_frameworld_districts.txt:2099`
> >   - Interaction: Provided through **Organic Sanctuary District** (+500 jobs)
> >   - Condition: ((Machine Empire condition **and** [[Civics/civic_machine_servitor|Rogue Servitor]]) **and** Carrier Flag: Frameworld Advanced Sanctuary **and** Uses District Set: Giga Frameworld **and** not Ai)
> > - **[[Civics/civic_machine_servitor|Rogue Servitor]] → [[Jobs/bio_trophy|Bio-Trophy]] · provides jobs through a structure** (`derived`) — structure availability in `district_giga_frameworld_sanctuary_advanced` (scripted triggers followed) — `Gigastructural Engineering & More (4.6):common/districts/giga_frameworld_districts.txt:2169`
> >   - Interaction: Provided through **High-Density Organic Sanctuary District** (+2000 jobs)
> >   - Condition: ((Machine Empire condition **and** [[Civics/civic_machine_servitor|Rogue Servitor]] **and** Idyllic Architecture) **and** Carrier Flag: Frameworld Advanced Sanctuary **and** Uses District Set: Giga Frameworld **and** not Ai)
> > - **[[Civics/civic_machine_servitor|Rogue Servitor]] → [[Jobs/bio_trophy|Bio-Trophy]] · provides jobs through a structure** (`derived`) — structure availability in `district_giga_orbital_sanctuary` — `Gigastructural Engineering & More (4.6):common/districts/giga_orbital.txt:229`
> >   - Interaction: Provided through **Organic Sanctuary District** (+10 jobs)
> >   - Condition: (Uses District Set: Giga Orbital **and** [[Civics/civic_machine_servitor|Rogue Servitor]])
> > - **[[Civics/civic_machine_servitor|Rogue Servitor]] → [[Jobs/bio_trophy|Bio-Trophy]] · provides jobs through a structure** (`derived`) — structure availability in `district_giga_planet_sanctuary` (scripted triggers followed) — `Gigastructural Engineering & More (4.6):common/districts/giga_planets.txt:234`
> >   - Interaction: Provided through **Organic Sanctuary District** (+5 jobs)
> >   - Condition: (Giga Uses Admin District condition **and** Uses District Set: Giga Orbital **and** [[Civics/civic_machine_servitor|Rogue Servitor]])

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
