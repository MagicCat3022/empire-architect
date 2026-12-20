---
entity_type: "job"
game_id: "giga_cloning"
name: "Cloning Technician"
aliases:
  - "Cloning Technician"
  - "Giga Cloning"
source_type: "mod-new"
category: "specialist"
related_civic_count: 0
variant_count: 0
cover: "[[Assets/Icons/Jobs/giga_cloning.png]]"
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

# Cloning Technician

![[Assets/Icons/Jobs/giga_cloning.png|112]]

> [!summary] Specialist job
> Wandering the halls, tending the vats with an enviable bedside manner.

## Job effects

Cloning Technicians turn Consumer Goods and Food (or Minerals) into Monthly Organic Pop Assembly

### Resources

| | Resource | Amount |
|---|---|---:|
| Upkeep | Consumer Goods | 1 |

> [!example]- Conditional production and upkeep (2)
> - **Costs 5 Food** — when not Lithoid Empire
> - **Costs 5 Minerals** — when Lithoid Empire

### Planet and empire effects

- **Planet** — when not Modifier: Declared Population Controls
  - **Fake Pop Growth Mod:** +2
- **Planet** — when ((Tradition: Stem Cell Stimulation **or** Tradition: Cloning Traditions) **and** not Modifier: Declared Population Controls)
  - **Fake Pop Growth Mod:** +0.5
- **Matching planetary Pop groups** — when (Colony: Colony **and** not Modifier: Declared Population Controls)
  - **Bonus Pop Growth:** +2
- **Matching planetary Pop groups** — when (Colony: Colony **and** ((Tradition: Stem Cell Stimulation **or** Tradition: Cloning Traditions) **and** not Modifier: Declared Population Controls))
  - **Bonus Pop Growth:** +0.5

## Job variants

_No job swap variants._

> [!info]- Technical details and source
> **Game ID:** `giga_cloning`
>
> **Classification:** Mod New
>
> **Effective source:** `Gigastructural Engineering & More (4.6):common/pop_jobs/giga_growth_jobs.txt:1-96`

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
