---
entity_type: "job-variant"
game_id: "genomic_researcher"
variant_id: "healthcare--genomic_researcher"
name: "Genomic Researcher"
aliases:
  - "Genomic Researcher"
base_job: "[[Jobs/healthcare|Medical Worker]]"
related_civic_count: 0
cover: "[[Assets/Icons/Job Variants/healthcare--genomic_researcher.png]]"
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

# Genomic Researcher

![[Assets/Icons/Job Variants/healthcare--genomic_researcher.png|112]]

> [!summary] At a glance
> [[Jobs/Variants/healthcare--genomic_researcher|Genomic Researcher]]

## Base job

[[Jobs/healthcare|Medical Worker]]

## Activation condition

- (Genomic Research Facility **or** (Tradition: Evolutionary Extrapolation **or** Tradition: Mutation Traditions Finished **or** Tradition: Purity Traditions Finished))

## Swap priority

Priority weight: **10**

> [!info]- Technical details and source
> **Variant ID:** `healthcare--genomic_researcher`
>
> **Base job:** `healthcare`
>
> **Source:** [`common/pop_jobs/02_specialist_jobs_EaC.txt:2168-2178`](../../../common/pop_jobs/02_specialist_jobs_EaC.txt)
>
> **Parsed swap block**
>
> ```stellaris
> trigger = {
> 	healthcare_is_genomic_researcher_trigger = yes
> }
> name = genomic_researcher
> desc = genomic_researcher
> icon = genomic_researcher
> building_icon = building_genomic_facility
> condition_string = SPECIALIST_JOB_TRIGGER
> weight = 10
> ```

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
