---
entity_type: "job-variant"
game_id: "artifact_gatherer"
variant_id: "treasure_gatherer_gestalt--artifact_gatherer"
name: "Artifact Curator"
aliases:
  - "Artifact Curator"
  - "Artifact Gatherer"
base_job: "[[Jobs/treasure_gatherer_gestalt|Treasure Drone]]"
related_civic_count: 0
cover: "[[Assets/Icons/Job Variants/treasure_gatherer_gestalt--artifact_gatherer.png]]"
cssclasses:
  - "eac-entry"
  - "eac-job-variant"
tags:
  - "stellaris"
  - "eac-wiki"
  - "job-variant"
---

<!-- BEGIN GENERATED: eac-wiki -->

[[Home|Home]] › [[Jobs/Index|Jobs]] › [[Jobs/Variants/Index|Variants]]

# Artifact Curator

![[Assets/Icons/Job Variants/treasure_gatherer_gestalt--artifact_gatherer.png|112]]

> [!summary] At a glance
> Trained to appraise all kinds of rare and valuable artifacts, these archeologists know the difference between salvaged junk and LosTech treasures.

## Base job

[[Jobs/treasure_gatherer_gestalt|Treasure Drone]]

## Activation condition

- (Deposit: Crashed Ships **or** Deposit: Fallen Shipyard **or** Planet Class: Shattered Ring Segment)

## Swap priority

Priority weight: **5**

> [!info]- Technical details and source
> **Variant ID:** `treasure_gatherer_gestalt--artifact_gatherer`
>
> **Base job:** `treasure_gatherer_gestalt`
>
> **Source:** [`common/pop_jobs/14_grand_archive_jobs_EaC.txt:79-86`](../../../common/pop_jobs/14_grand_archive_jobs_EaC.txt)
>
> **Parsed swap block**
>
> ```stellaris
> trigger = {
> 	miner_is_scrap_miner_trigger = yes
> }
> name = artifact_gatherer
> desc = artifact_gatherer
> weight = 5
> ```

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
