---
entity_type: "job-variant"
game_id: "noble_commandante_pirate"
variant_id: "politician--noble_commandante_pirate"
name: "Pirate Noble"
aliases:
  - "Noble Commandante Pirate"
  - "Pirate Noble"
base_job: "[[Jobs/politician|Politician]]"
related_civic_count: 8
cover: "[[Assets/Icons/Job Variants/politician--noble_commandante_pirate.png]]"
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

# Pirate Noble

![[Assets/Icons/Job Variants/politician--noble_commandante_pirate.png|112]]

> [!summary] At a glance
> These pirate captains have congregated into aristocratic circles with verying levels of influence and wealth. As powerful nobles, they arbitrate disputes amongst their crew and navigate complex galactic politics.

## Base job

[[Jobs/politician|Politician]]

## Activation condition

- (Noble condition **and** Commandante Pirate condition)

_Linked civics are parts of the complete expression above; an individual civic is not necessarily sufficient on its own._

## Swap priority

Priority weight: **23**

> [!info]- Technical details and source
> **Variant ID:** `politician--noble_commandante_pirate`
>
> **Base job:** `politician`
>
> **Source:** [`common/pop_jobs/01_ruler_jobs_EaC.txt:262-271`](../../../common/pop_jobs/01_ruler_jobs_EaC.txt)
>
> **Parsed swap block**
>
> ```stellaris
> trigger = {
> 	politician_is_noble = yes
> 	politician_is_commandante_pirate = yes
> }
> name = noble_commandante_pirate
> icon = noble
> desc = job_noble_commandante_pirate_desc
> weight = 23
> ```
>
> **Civics referenced anywhere in the resolved condition**
>
> - [[Civics/civic_aristocratic_elite|Patrimonial Aristocracy]]
> - [[Civics/civic_aristocratic_elite_corporate|Patrimonial Aristocracy]]
> - [[Civics/civic_crusader_spirit_corporate|Letters of Marque]]
> - [[Civics/civic_harmonious_hierarchy|Harmonious Hierarchy]]
> - [[Civics/civic_harmonious_hierarchy_corporate|Harmony Between Classes]]
> - [[Civics/civic_heirs_of_the_khan|Heirs of the Khan]]
> - [[Civics/civic_pirate_mercenary_enclave|Pirate Enclave]]
> - [[Civics/civic_void_reavers|Void Reavers]]

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
