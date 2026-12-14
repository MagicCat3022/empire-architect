---
entity_type: "job"
game_id: "technician"
name: "Technician"
aliases:
  - "Technician"
source_type: "vanilla-override"
category: "worker"
related_civic_count: 3
variant_count: 2
cover: "[[Assets/Icons/Jobs/technician.png]]"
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

# Technician

![[Assets/Icons/Jobs/technician.png|112]]

> [!summary] Worker job
> Power plants require plenty of warm bodies to operate equipment and oversee operations.

## Job effects

Technicians produce Energy Credits

### Resources

| | Resource | Amount |
|---|---|---:|
| Produces | Energy | +6 |

> [!example]- Conditional production and upkeep (4)
> - **Produces +2 Energy** — when Robot Empire
> - **Produces @requisitorium_energy_reduction Energy** — when Carrier Flag: Has Energy Requisitorium
> - **Costs 1 Primitive Uranium** — when Country Flag: Atomic Ascension
> - **Produces +1 Energy** — when Country Flag: Atomic Ascension

### Planet and empire effects

- **Planet** — when Technician Is Fuel Chemist
  - **Ship Speed:** +5%
- **Planet** — when Technician Is Shield Tuner
  - **Ship Shield:** +2%
  - **Ship Shield Regen:** +2%

## Related civics

### Conditional civic interactions

- [[Civics/civic_tankbound_corporate|Corporate Thinktank]] — Automated Workforce: +100%
- [[Civics/civic_tankbound|Tankbound]] — Automated Workforce: +100%

> [!info]- Description-only references (1)
> - [[Civics/civic_environmentalist|Natural Heritage]] — Mentions the job

## Job variants

- [[Jobs/Variants/technician--mote_harvester|Mote Harvester]] — replaces Technician when Has Volatile Motes Zone condition
- [[Jobs/Variants/technician--nuclear_technician|Nuclear Technician]] — replaces Technician when (Country Flag: Atomic Ascension **or** not Fusion Power)

## Eligibility

- **Owner:** not Gestalt

> [!info]- Technical details and source
> **Game ID:** `technician`
>
> **Classification:** Vanilla Override
>
> **Effective source:** [`common/pop_jobs/03_worker_jobs_EaC.txt:231-397`](../../common/pop_jobs/03_worker_jobs_EaC.txt)
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_environmentalist|Natural Heritage]] → [[Jobs/technician|Technician]] · mentions the job** (`textual`) — localization `civic_tooltip_environmentalist_effects` — [`localisation/english/replace/ethic_rebuild_l_english.yml:2364`](../../localisation/english/replace/ethic_rebuild_l_english.yml)
> >   - Interaction: Mentions the job
> > - **[[Civics/civic_tankbound|Tankbound]] → [[Jobs/technician|Technician]] · modifies the job** (`exact`) — modifier `job_technician_automated_workforce_mult` — [`common/governments/civics/EaC_civics.txt:10552`](../../common/governments/civics/EaC_civics.txt)
> >   - Interaction: Automated Workforce: +100%
> > - **[[Civics/civic_tankbound_corporate|Corporate Thinktank]] → [[Jobs/technician|Technician]] · modifies the job** (`exact`) — modifier `job_technician_automated_workforce_mult` — [`common/governments/civics/EaC_civics.txt:10631`](../../common/governments/civics/EaC_civics.txt)
> >   - Interaction: Automated Workforce: +100%

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
