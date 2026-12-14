---
entity_type: "job"
game_id: "augmentor"
name: "Augmentor"
aliases:
  - "Augmentor"
source_type: "vanilla-reference"
category: "specialist"
related_civic_count: 1
variant_count: 0
cover: "[[Assets/Icons/Jobs/augmentor.png]]"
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

# Augmentor

![[Assets/Icons/Jobs/augmentor.png|112]]

> [!summary] Specialist job
> Augmentors are skilled technicians who alter the organic form with cybernetic enhancement.

## Job effects

### Resources

| | Resource | Amount |
|---|---|---:|
| Upkeep | Alloys | 1 |

> [!example]- Conditional production and upkeep (5)
> - **Produces +1.5 Society Research** — when not Cyborg Empire
> - **Produces +1.5 Engineering Research** — when not Cyborg Empire
> - **Produces +1.75 Society Research** — when Cyborg Empire
> - **Produces +1.75 Engineering Research** — when Cyborg Empire
> - **Costs 0.35 Alloys** — when Active Tradition: Metabolic Reprocessing

### Planet and empire effects

- **Planet** — when not [[Civics/civic_dystopian_society|Oppressive Autocracy]]
  - **Amenities:** +500 _(scales with Job Amenities modifiers)_
- **Planet** — when Cyborg Empire
  - **Logistic Growth:** +10%
- **Planet** — when Active Tradition: Metabolic Reprocessing
  - **Pop Assembly:** +0.5

## Related civics

> [!info]- Structure-mediated interactions (1)
> - [[Civics/civic_augmentation_bazaars|Augmentation Bazaars]] — Provided through **Offworld Implant Hub** (+100 jobs)

## Job variants

_No job swap variants._

> [!info]- Technical details and source
> **Game ID:** `augmentor`
>
> **Classification:** Vanilla Reference
>
> **Effective source:** `vanilla:common/pop_jobs/13_machine_age_jobs.txt:243-341`
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_augmentation_bazaars|Augmentation Bazaars]] → [[Jobs/augmentor|Augmentor]] · provides jobs through a structure** (`derived`) — structure availability in `building_augmentation_bazaars_branch` — [`common/buildings/ethic_branch_office_buildings.txt:6632`](../../common/buildings/ethic_branch_office_buildings.txt); structure availability in `building_augmentation_bazaars_branch` — [`common/buildings/ethic_branch_office_buildings.txt:6647`](../../common/buildings/ethic_branch_office_buildings.txt)
> >   - Interaction: Provided through **Offworld Implant Hub** (+100 jobs)
> >   - Condition: ((Branch Office **and** [[Civics/civic_augmentation_bazaars|Augmentation Bazaars]]) **and** (Overlord: Prev.branch Office Owner **or** (Commercial Pact: Prev.owner **or** In Federation With: Prev.owner) **or** (Fail Text: Trade Pact **and** (Observation Outpost **and** Modifier: Trade Pact))))

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
