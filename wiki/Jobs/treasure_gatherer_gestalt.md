---
entity_type: "job"
game_id: "treasure_gatherer_gestalt"
name: "Treasure Drone"
aliases:
  - "Treasure Drone"
  - "Treasure Gatherer Gestalt"
source_type: "vanilla-override"
category: "complex_drone"
related_civic_count: 1
variant_count: 1
cover: "[[Assets/Icons/Jobs/treasure_gatherer_gestalt.png]]"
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

# Treasure Drone

![[Assets/Icons/Jobs/treasure_gatherer_gestalt.png|112]]

> [!summary] Complex Drone job
> Able to appraise all manner of rare and valuable goods, they can extract the highest possible utility from treasures found across the galaxy.

## Job effects

### Resources

> [!example]- Conditional production and upkeep (7)
> - **Produces +10 Energy** — when (Treasure Hunters **or** [[Civics/civic_military_dictatorship_corporate|Pirate Lord]])
> - **Produces +4 Minerals** — when (Treasure Hunters **or** [[Civics/civic_military_dictatorship_corporate|Pirate Lord]])
> - **Produces +2 Unity** — when (Treasure Hunters **or** [[Civics/civic_military_dictatorship_corporate|Pirate Lord]])
> - **Produces +0.5 Society Research** — when (Treasure Hunters **or** [[Civics/civic_military_dictatorship_corporate|Pirate Lord]])
> - **Produces +0.5 Minor Artifacts** — when Primitive Artificial Planet Modifier
> - **Costs 1 Minerals** — when Hive Empire
> - **Costs 1 Energy** — when Machine Empire

## Related civics

### Conditional civic interactions

- [[Civics/civic_military_dictatorship_corporate|Pirate Lord]] — Produces +10 Energy; Produces +4 Minerals; Produces +2 Unity; Produces +0.5 Society Research — when Treasure Hunters **or** [[Civics/civic_military_dictatorship_corporate|Pirate Lord]]

## Job variants

- [[Jobs/Variants/treasure_gatherer_gestalt--artifact_gatherer|Artifact Curator]] — replaces Treasure Drone when (Deposit: Crashed Ships **or** Deposit: Fallen Shipyard **or** Planet Class: Shattered Ring Segment)

## Eligibility

- Can Think

> [!info]- Technical details and source
> **Game ID:** `treasure_gatherer_gestalt`
>
> **Classification:** Vanilla Override
>
> **Effective source:** `Ethics and Civics Classic:common/pop_jobs/14_grand_archive_jobs_EaC.txt:70-146`
>
> **Definitions in the playset:** 2 (the file that loads last wins)
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_military_dictatorship_corporate|Pirate Lord]] → [[Jobs/treasure_gatherer_gestalt|Treasure Drone]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` — `Ethics and Civics Classic:common/pop_jobs/14_grand_archive_jobs_EaC.txt:105-118`
> >   - Interaction: Produces +10 Energy; Produces +4 Minerals; Produces +2 Unity; Produces +0.5 Society Research — when Treasure Hunters **or** [[Civics/civic_military_dictatorship_corporate|Pirate Lord]]
> >   - Condition: (Treasure Hunters **or** [[Civics/civic_military_dictatorship_corporate|Pirate Lord]])

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
