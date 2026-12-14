---
entity_type: "job"
game_id: "bio_trophy_processing"
name: "Prospective Bio-Trophy"
aliases:
  - "Bio Trophy Processing"
  - "Prospective Bio-Trophy"
source_type: "mod-new"
category: "bio_trophy"
related_civic_count: 2
variant_count: 0
cover: "[[Assets/Icons/Jobs/bio_trophy_processing.png]]"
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

# Prospective Bio-Trophy

![[Assets/Icons/Jobs/bio_trophy_processing.png|112]]

> [!summary] Bio Trophy job
> Organics being taken into the empire's care. They hold this position only until they have settled in as Bio-Trophies.

## Job effects

### Resources

_No direct resource entries are defined here; this job works through indirect or scripted effects._

## Related civics

### Conditional civic interactions

- [[Civics/civic_machine_cult_machine|Machine Spirit]] — Can make the job eligible when its other requirements are met
- [[Civics/civic_machine_servitor|Rogue Servitor]] — Can make the job eligible when its other requirements are met

## Job variants

_No job swap variants._

## Eligibility

- not Robotic Species
- **If**
  - **All of the following must be true:**
    - **One of the following must be true:**
      - [[Civics/civic_machine_servitor|Rogue Servitor]]
      - [[Civics/civic_machine_cult_machine|Machine Spirit]]
    - Trait: Cybernetic Cult
    - not Pop Category: Specialist
- **None of the following may be true:**
  - Pop Category: [[Jobs/Variants/bio_trophy--bio_trophy|Bio-Trophy]]
  - Pop Category: [[Jobs/Variants/bio_trophy_unemployment--bio_trophy_unemployment|Neglected Bio-Trophy]]
- **One of the following must be true:**
  - **All of the following must be true:**
    - Type: Bio-Trophy
    - Country: Owner
  - **All of the following must be true:**
    - Type: Bio-Civilian Autonomy
    - Country: Owner
- **Planet:** not Planet Class: Synaptic Lathe

> [!info]- Technical details and source
> **Game ID:** `bio_trophy_processing`
>
> **Classification:** Mod New
>
> **Effective source:** [`common/pop_jobs/ethic_rebuild_jobs.txt:158-230`](../../common/pop_jobs/ethic_rebuild_jobs.txt)
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_machine_cult_machine|Machine Spirit]] / [[Civics/civic_machine_servitor|Rogue Servitor]] → [[Jobs/bio_trophy_processing|Prospective Bio-Trophy]] · changes eligibility** (`exact`) — conditional job block `possible` — [`common/pop_jobs/ethic_rebuild_jobs.txt:188-229`](../../common/pop_jobs/ethic_rebuild_jobs.txt)
> >   - Interaction: Can make the job eligible when its other requirements are met
> >   - Condition: (not Robotic Species **and** ((([[Civics/civic_machine_servitor|Rogue Servitor]] **or** [[Civics/civic_machine_cult_machine|Machine Spirit]]) **and** Cybernetic Cult) **and** not Pop Category: Specialist) **and** not (Pop Category: [[Jobs/Variants/bio_trophy--bio_trophy|Bio-Trophy]] **or** Pop Category: [[Jobs/Variants/bio_trophy_unemployment--bio_trophy_unemployment|Neglected Bio-Trophy]]) **and** ((Type: Bio-Trophy **and** Country: Owner) **or** (Type: Bio-Civilian Autonomy **and** Country: Owner)) **and** not Planet Class: Synaptic Lathe)

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
