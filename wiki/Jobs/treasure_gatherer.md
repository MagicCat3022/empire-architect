---
entity_type: "job"
game_id: "treasure_gatherer"
name: "Treasure Curator"
aliases:
  - "Treasure Curator"
  - "Treasure Gatherer"
source_type: "vanilla-override"
category: "specialist"
related_civic_count: 1
variant_count: 1
cover: "[[Assets/Icons/Jobs/treasure_gatherer.png]]"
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

# Treasure Curator

![[Assets/Icons/Jobs/treasure_gatherer.png|112]]

> [!summary] Specialist job
> Trained to appraise all manner of rare and valuable goods, they can extract the highest value from treasures found across the galaxy.

## Job effects

### Resources

| | Resource | Amount |
|---|---|---:|
| Upkeep | Consumer Goods | 1 |

> [!example]- Conditional production and upkeep (6)
> - **Produces +10 Energy** — when (Treasure Hunters **or** [[Civics/civic_military_dictatorship_corporate|Pirate Lord]])
> - **Produces +4 Minerals** — when (Treasure Hunters **or** [[Civics/civic_military_dictatorship_corporate|Pirate Lord]])
> - **Produces +2 Unity** — when (Treasure Hunters **or** [[Civics/civic_military_dictatorship_corporate|Pirate Lord]])
> - **Produces +0.5 Society Research** — when (Treasure Hunters **or** [[Civics/civic_military_dictatorship_corporate|Pirate Lord]])
> - **Produces +3 Trade** — when (Treasure Hunters **or** [[Civics/civic_military_dictatorship_corporate|Pirate Lord]])
> - **Produces +0.5 Minor Artifacts** — when Primitive Artificial Planet Modifier

## Related civics

### Conditional civic interactions

- [[Civics/civic_military_dictatorship_corporate|Pirate Lord]] — Produces +10 Energy; Produces +4 Minerals; Produces +2 Unity; Produces +0.5 Society Research; Produces +3 Trade — when Treasure Hunters **or** [[Civics/civic_military_dictatorship_corporate|Pirate Lord]]

## Job variants

- [[Jobs/Variants/treasure_gatherer--artifact_gatherer|Artifact Curator]] — replaces Treasure Curator when (Deposit: Crashed Ships **or** Deposit: Fallen Shipyard **or** Planet Class: Shattered Ring Segment)

## Eligibility

- Complex Specialist Job Check

> [!info]- Technical details and source
> **Game ID:** `treasure_gatherer`
>
> **Classification:** Vanilla Override
>
> **Effective source:** `Ethics and Civics Classic:common/pop_jobs/14_grand_archive_jobs_EaC.txt:1-68`
>
> **Definitions in the playset:** 2 (the file that loads last wins)
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_military_dictatorship_corporate|Pirate Lord]] → [[Jobs/treasure_gatherer|Treasure Curator]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` — `Ethics and Civics Classic:common/pop_jobs/14_grand_archive_jobs_EaC.txt:35-49`
> >   - Interaction: Produces +10 Energy; Produces +4 Minerals; Produces +2 Unity; Produces +0.5 Society Research; Produces +3 Trade — when Treasure Hunters **or** [[Civics/civic_military_dictatorship_corporate|Pirate Lord]]
> >   - Condition: (Treasure Hunters **or** [[Civics/civic_military_dictatorship_corporate|Pirate Lord]])

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
