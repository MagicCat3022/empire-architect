---
entity_type: "job"
game_id: "corrupt_gladiator"
name: "Corrupt Gladiator"
aliases:
  - "Corrupt Gladiator"
source_type: "mod-new"
category: "criminal"
related_civic_count: 5
variant_count: 0
cover: "[[Assets/Icons/Jobs/corrupt_gladiator.png]]"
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

# Corrupt Gladiator

![[Assets/Icons/Jobs/corrupt_gladiator.png|112]]

> [!summary] Criminal job
> In the dead of night, gamblers gather in seedy warehouses and abandoned underground complexes. They giddily watch these pit fighters battle beasts, robots, and each other in depraved blood sport.

## Job effects

### Resources

| | Resource | Amount |
|---|---|---:|
| Produces | Trade | +0.5 |
| Upkeep | Alloys | 0.25 |

### Planet and empire effects

- **Planet** — always
  - **Militarist Ethic Attraction:** +10%
  - **Amenities:** +100 _(scales with Job Amenities modifiers)_

- **Planet** — when (Branch Office **and** [[Civics/civic_ruthless_competition|Ruthless Competition]])
  - **Capitalism Ethic Attraction:** +10%

## Related civics

### Conditional civic interactions

- [[Civics/civic_ruthless_competition|Ruthless Competition]] — Planet effects — Capitalism Ethic Attraction: +10% — when Branch Office

> [!info]- Structure-mediated interactions (4)
> - [[Civics/civic_barbaric_despoilers|Barbaric Despoilers]] — Provided through **Fighting Pit** (+100 jobs)
> - [[Civics/civic_barbaric_despoilers_corporate|Barbaric Despoilers]] — Provided through **Fighting Pit** (+100 jobs)
> - [[Civics/civic_heirs_of_the_khan|Heirs of the Khan]] — Provided through **Fighting Pit** (+100 jobs)
> - [[Civics/civic_barbaric_despoilers_khan|The Great Khan's Plan]] — Provided through **Fighting Pit** (+100 jobs)

## Job variants

_No job swap variants._

## Eligibility

- **At least one of the following must be false:**
  - Country: Owner
  - Type: Servitude
- **Owner:** not Gestalt

> [!info]- Technical details and source
> **Game ID:** `corrupt_gladiator`
>
> **Classification:** Mod New
>
> **Effective source:** [`common/pop_jobs/heritage_criminal_jobs.txt:679-750`](../../common/pop_jobs/heritage_criminal_jobs.txt)
>
> > [!info]- Relationship evidence
> > - **4 civics → [[Jobs/corrupt_gladiator|Corrupt Gladiator]] · provides jobs through a structure** (`derived`) — structure availability in `building_fighting_pit` (scripted triggers followed) — [`common/buildings/ethic_branch_office_buildings.txt:5373`](../../common/buildings/ethic_branch_office_buildings.txt); structure availability in `building_fighting_pit` (scripted triggers followed) — [`common/buildings/ethic_branch_office_buildings.txt:5388`](../../common/buildings/ethic_branch_office_buildings.txt)
> >   - Civics: [[Civics/civic_barbaric_despoilers|Barbaric Despoilers]], [[Civics/civic_barbaric_despoilers_corporate|Barbaric Despoilers]], [[Civics/civic_heirs_of_the_khan|Heirs of the Khan]], [[Civics/civic_barbaric_despoilers_khan|The Great Khan's Plan]]
> >   - Interaction: Provided through **Fighting Pit** (+100 jobs)
> >   - Condition: ((Branch Office **and** (Illegal Criminal condition **and** ((Policy Flag: Allowed **and** Militarist condition) **or** Barbaric Despoiler condition))) **and** (Megacorp condition **and** Policy Flag: Allowed **and** Militarist condition))
> > - **[[Civics/civic_ruthless_competition|Ruthless Competition]] → [[Jobs/corrupt_gladiator|Corrupt Gladiator]] · changes output or upkeep** (`exact`) — conditional job block `triggered_planet_modifier` — [`common/pop_jobs/heritage_criminal_jobs.txt:717-727`](../../common/pop_jobs/heritage_criminal_jobs.txt)
> >   - Interaction: Planet effects — Capitalism Ethic Attraction: +10% — when Branch Office
> >   - Condition: (Branch Office **and** [[Civics/civic_ruthless_competition|Ruthless Competition]])

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
