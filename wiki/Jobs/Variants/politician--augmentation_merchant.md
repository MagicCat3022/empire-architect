---
entity_type: "job-variant"
game_id: "augmentation_merchant"
variant_id: "politician--augmentation_merchant"
name: "Augmentation Merchant"
aliases:
  - "Augmentation Merchant"
base_job: "[[Jobs/politician|Politician]]"
related_civic_count: 1
cover: "[[Assets/Icons/Job Variants/politician--augmentation_merchant.png]]"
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

# Augmentation Merchant

![[Assets/Icons/Job Variants/politician--augmentation_merchant.png|112]]

> [!summary] At a glance
> Who could possibly guide our empire but the ones who offer self-improvement at such an affordable cost and with an extended warranty on top.

## Base job

[[Jobs/politician|Politician]]

## Activation condition

- [[Civics/civic_augmentation_bazaars|Augmentation Bazaars]]

## Swap priority

Priority weight: **20**

> [!info]- Technical details and source
> **Variant ID:** `politician--augmentation_merchant`
>
> **Base job:** `politician`
>
> **Source:** [`common/pop_jobs/01_ruler_jobs_EaC.txt:150-158`](../../../common/pop_jobs/01_ruler_jobs_EaC.txt)
>
> **Parsed swap block**
>
> ```stellaris
> trigger = {
> 	politician_is_augmentation_merchant = yes
> }
> name = augmentation_merchant
> icon = augmentor
> desc = job_augmentation_merchant_desc
> weight = 20
> ```
>
> **Civics referenced anywhere in the resolved condition**
>
> - [[Civics/civic_augmentation_bazaars|Augmentation Bazaars]]

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
