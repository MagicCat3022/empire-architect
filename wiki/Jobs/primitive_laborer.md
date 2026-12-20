---
entity_type: "job"
game_id: "primitive_laborer"
name: "Manufacturers"
aliases:
  - "Manufacturers"
  - "Primitive Laborer"
source_type: "vanilla-override"
category: "worker"
related_civic_count: 1
variant_count: 0
cover: "[[Assets/Icons/Jobs/primitive_laborer.png]]"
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

# Manufacturers

![[Assets/Icons/Jobs/primitive_laborer.png|112]]

> [!summary] Worker job
> These early industrial manufacturers toil away in factories, which can now be operated day and night thanks to recent advances in electricity.

## Job effects

### Resources

| | Resource | Amount |
|---|---|---:|
| Upkeep | Minerals | 4 |

> [!example]- Conditional production and upkeep (3)
> - **Produces +4 Consumer Goods** — when not Technology: Nanocomposite Materials
> - **Produces +2 Consumer Goods** — when Technology: Nanocomposite Materials
> - **Produces +1 Alloys** — when (Technology: Nanocomposite Materials **and** Situation Type: Through the Ages)

## Related civics

> [!info]- Description-only references (1)
> - [[Civics/civic_shared_burden|Syndicalism]] — Mentions the job

## Job variants

_No job swap variants._

## Eligibility

- **One of the following must be true:**
  - Building: Basic Factories
  - Situation Type: Through the Ages
  - **All of the following must be true:**
    - Primitive
    - **One of the following must be true:**
      - Country Flag: Steam Age
      - Country Flag: Machine Age
      - Country Flag: Industrial Age
      - Country Flag: Atomic Age
      - Country Flag: Early Space Age

> [!info]- Technical details and source
> **Game ID:** `primitive_laborer`
>
> **Classification:** Vanilla Override
>
> **Effective source:** `Ethics and Civics Classic:common/pop_jobs/PrimPlayer_primitive_jobs.txt:1358-1466`
>
> **Definitions in the playset:** 2 (the file that loads last wins)
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_shared_burden|Syndicalism]] → [[Jobs/primitive_laborer|Manufacturers]] · mentions the job** (`textual`) — localization `civic_tooltip_shared_burden_effects` — `Ethics and Civics Classic:localisation/english/replace/ethic_rebuild_l_english.yml:2585`
> >   - Interaction: Mentions the job

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
