---
entity_type: "job"
game_id: "giga_virtual_hell_inmate"
name: "Virtual Damned"
aliases:
  - "Giga Virtual Hell Inmate"
  - "Virtual Damned"
source_type: "mod-new"
category: "criminal"
related_civic_count: 3
variant_count: 0
cover: "[[Assets/Icons/Jobs/giga_virtual_hell_inmate.png]]"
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

# Virtual Damned

![[Assets/Icons/Jobs/giga_virtual_hell_inmate.png|112]]

> [!summary] Criminal job
> The lowest of the low are sentenced to suffer the worst conditions imaginable, to scare would-be criminals into reconsidering their life choices.

## Job effects

Virtual Damned turn Energy Credits into local Crime, empire-wide Crime reduction, Governing Ethics Attraction, and pop_cat_ruler Political Power

### Resources

| | Resource | Amount |
|---|---|---:|
| Upkeep | Energy | 2 |

> [!example]- Conditional production and upkeep (1)
> - **Costs 3 Energy** — when Twisted Experimenters Empire

### Planet and empire effects

- **Planet** — always
  - **Crime:** +8
- **Empire** — always
  - **Crime:** -4
  - **Government Ethic Attraction:** +2.5%
  - **Cat Ruler Political Power:** +5%

- **Planet** — when Twisted Experimenters Empire
  - **Experiment Engineer Production:** +5%
  - **Test Subjects Production:** +5%

## Related civics

### Conditional civic interactions

- [[Civics/civic_twisted_experimenters_hive_mind|Corrective Consciousness]] — Costs 3 Energy; Planet effects — Experiment Engineer Production: +5%; Test Subjects Production: +5% — when Twisted Experimenters Empire condition
- [[Civics/civic_twisted_experimenters|Experimental Sentencing]] — Costs 3 Energy; Planet effects — Experiment Engineer Production: +5%; Test Subjects Production: +5% — when Twisted Experimenters Empire condition
- [[Civics/civic_twisted_experimenters_corporate|Judicial R&D]] — Costs 3 Energy; Planet effects — Experiment Engineer Production: +5%; Test Subjects Production: +5% — when Twisted Experimenters Empire condition

## Job variants

_No job swap variants._

## Eligibility

- **At least one of the following must be false:**
  - Country: Owner
  - Type: Servitude
- **Owner:** not Gestalt

> [!info]- Technical details and source
> **Game ID:** `giga_virtual_hell_inmate`
>
> **Classification:** Mod New
>
> **Effective source:** `Gigastructural Engineering & More (4.6):common/pop_jobs/giga_virtual_jobs.txt:269-362`
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_twisted_experimenters_hive_mind|Corrective Consciousness]] / [[Civics/civic_twisted_experimenters|Experimental Sentencing]] / [[Civics/civic_twisted_experimenters_corporate|Judicial R&D]] → [[Jobs/giga_virtual_hell_inmate|Virtual Damned]] · changes output or upkeep** (`exact`) — conditional job block `resources.upkeep` via `is_twisted_experimenters_empire` — `Gigastructural Engineering & More (4.6):common/pop_jobs/giga_virtual_jobs.txt:307-315`; conditional job block `triggered_planet_modifier` via `is_twisted_experimenters_empire` — `Gigastructural Engineering & More (4.6):common/pop_jobs/giga_virtual_jobs.txt:334-343`
> >   - Interaction: Costs 3 Energy; Planet effects — Experiment Engineer Production: +5%; Test Subjects Production: +5% — when Twisted Experimenters Empire condition
> >   - Condition: Twisted Experimenters Empire condition

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
