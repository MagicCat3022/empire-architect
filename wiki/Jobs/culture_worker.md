---
entity_type: "job"
game_id: "culture_worker"
name: "Culture Worker"
aliases:
  - "Culture Worker"
source_type: "vanilla-override"
category: "specialist"
related_civic_count: 1
variant_count: 0
cover: "[[Assets/Icons/Jobs/culture_worker.png]]"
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

# Culture Worker

![[Assets/Icons/Jobs/culture_worker.png|112]]

> [!summary] Specialist job
> Maintaining the arts is the realm of these workers, vital for the inner development and social expression of citizens.

## Job effects

### Resources

| | Resource | Amount |
|---|---|---:|
| Produces | Unity | +3 |
| Upkeep | Consumer Goods | 3 |

> [!example]- Conditional production and upkeep (15)
> - **Produces +0.25 Physics Research** — when Materialist
> - **Produces +0.25 Society Research** — when Materialist
> - **Produces +0.25 Engineering Research** — when Materialist
> - **Produces +0.5 Physics Research** — when Fanatic Materialist
> - **Produces +0.5 Society Research** — when Fanatic Materialist
> - **Produces +0.5 Engineering Research** — when Fanatic Materialist
> - **Produces +1 Physics Research** — when Absolute Materialist
> - **Produces +1 Society Research** — when Absolute Materialist
> - **Produces +1 Engineering Research** — when Absolute Materialist
> - **Produces +0.5 Unity** — when Spiritualist
> - **Produces +1 Unity** — when Fanatic Spiritualist
> - **Produces +2 Unity** — when Absolute Spiritualist
> - **Produces +1 Trade** — when Libertarian
> - **Produces +2 Trade** — when Fanatic Libertarian
> - **Produces +4 Trade** — when Absolute Egalitarian

### Planet and empire effects

- **Planet** — always
  - **Government Ethic Attraction:** +10%

> [!example]- Conditional planet and empire effects (18)
> - **Planet** — when not [[Civics/civic_dystopian_society|Oppressive Autocracy]]
>   - **Amenities:** +500 _(scales with Job Amenities modifiers)_
> - **Planet** — when (Pacifist **and** not [[Civics/civic_dystopian_society|Oppressive Autocracy]])
>   - **Amenities:** +200 _(scales with Job Amenities modifiers)_
> - **Planet** — when (Fanatic Pacifist **and** not [[Civics/civic_dystopian_society|Oppressive Autocracy]])
>   - **Amenities:** +400 _(scales with Job Amenities modifiers)_
> - **Planet** — when (Absolute Pacifist **and** not [[Civics/civic_dystopian_society|Oppressive Autocracy]])
>   - **Amenities:** +800 _(scales with Job Amenities modifiers)_
> - **Planet** — when Authoritarian
>   - **Cat Ruler Political Power:** +5%
> - **Planet** — when Fanatic Authoritarian
>   - **Cat Ruler Political Power:** +10%
> - **Planet** — when Absolute Authoritarian
>   - **Cat Ruler Political Power:** +20%
> - **Planet** — when Xenophobe
>   - **Citizen Happiness:** +1%
> - **Planet** — when Fanatic Xenophobe
>   - **Citizen Happiness:** +2%
> - **Planet** — when Absolute Xenophobe
>   - **Citizen Happiness:** +4%
> - **Planet** — when Xenophile
>   - **Upkeep:** -1%
> - **Planet** — when Fanatic Xenophile
>   - **Upkeep:** -2%
> - **Planet** — when Absolute Xenophile
>   - **Upkeep:** -4%
> - **Planet** — when (not Gestalt **and** not Individual Machine **and** Active Tenet: Homogeneity)
>   - **Logistic Growth:** +100% _(scales with Tenet Homogeneity Modifier)_
> - **Planet** — when (Individual Machine **and** Active Tenet: Homogeneity)
>   - **Pop Assembly:** +100% _(scales with Tenet Homogeneity Modifier)_
> - **Empire** — when Militarist
>   - **Naval Cap:** +1
> - **Empire** — when Fanatic Militarist
>   - **Naval Cap:** +2
> - **Empire** — when Absolute Militarist
>   - **Naval Cap:** +4

## Related civics

> [!info]- Description-only references (1)
> - [[Civics/civic_naturalism|Ecotopia]] — Mentions the job

## Job variants

_No job swap variants._

## Eligibility

- Complex Specialist Job Check

> [!info]- Technical details and source
> **Game ID:** `culture_worker`
>
> **Classification:** Vanilla Override
>
> **Effective source:** `Ethics and Civics Classic:common/pop_jobs/02_specialist_jobs_EaC.txt:3558-3786`
>
> **Definitions in the playset:** 2 (the file that loads last wins)
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_naturalism|Ecotopia]] → [[Jobs/culture_worker|Culture Worker]] · mentions the job** (`textual`) — localization `civic_tooltip_naturalism_effects` — `Ethics and Civics Classic:localisation/english/replace/ethic_rebuild_l_english.yml:4480`
> >   - Interaction: Mentions the job

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
