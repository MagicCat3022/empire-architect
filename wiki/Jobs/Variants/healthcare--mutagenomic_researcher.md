---
entity_type: "job-variant"
game_id: "mutagenomic_researcher"
variant_id: "healthcare--mutagenomic_researcher"
name: "Mutagenomic Researcher"
aliases:
  - "Mutagenomic Researcher"
base_job: "[[Jobs/healthcare|Medical Worker]]"
related_civic_count: 0
cover: "[[Assets/Icons/Job Variants/healthcare--mutagenomic_researcher.png]]"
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

# Mutagenomic Researcher

![[Assets/Icons/Job Variants/healthcare--mutagenomic_researcher.png|112]]

> [!summary] At a glance
> [[Jobs/Variants/healthcare--mutagenomic_researcher|Mutagenomic Researcher]]

## Base job

[[Jobs/healthcare|Medical Worker]]

## Activation condition

- (Mutagenic condition **and** Genomic Researcher condition)

## Swap priority

Priority weight: **15**

> [!info]- Technical details and source
> **Variant ID:** `healthcare--mutagenomic_researcher`
>
> **Base job:** `healthcare`
>
> **Source:** [`common/pop_jobs/02_specialist_jobs_EaC.txt:2180-2191`](../../../common/pop_jobs/02_specialist_jobs_EaC.txt)
>
> **Parsed swap block**
>
> ```stellaris
> trigger = {
> 	healthcare_is_mutagenic_trigger = yes
> 	healthcare_is_genomic_researcher_trigger = yes
> }
> name = mutagenomic_researcher
> desc = mutagenomic_researcher
> icon = genomic_researcher
> building_icon = building_genomic_facility
> condition_string = SPECIALIST_JOB_TRIGGER
> weight = 15
> ```

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
