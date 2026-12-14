---
entity_type: "job"
game_id: "biotechnologist"
name: "Biotechnologist"
aliases:
  - "Biotechnologist"
source_type: "mod-new"
category: "specialist"
related_civic_count: 9
variant_count: 0
cover: "[[Assets/Icons/Jobs/biotechnologist.png]]"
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

# Biotechnologist

![[Assets/Icons/Jobs/biotechnologist.png|112]]

> [!summary] Specialist job
> Specialists who apply their science and engineering skills to process biomass into raw industrial materials, using environmentally harmless technology.

## Job effects

### Resources

| | Resource | Amount |
|---|---|---:|
| Produces | Energy | +1 |
| Produces | Consumer Goods | +2 |
| Produces | Alloys | +1 |

> [!example]- Conditional production and upkeep (6)
> - **Produces +0.5 Consumer Goods** — when [[Civics/civic_naturalism|Ecotopia]]
> - **Produces +0.5 Alloys** — when [[Civics/civic_eco_warfare|Defenders of Nature]]
> - **Costs 8 Food** — when not Lithoid
> - **Costs 1 Food** — when [[Civics/civic_naturalism|Ecotopia]]
> - **Costs 1 Food** — when [[Civics/civic_eco_warfare|Defenders of Nature]]
> - **Produces +1 Trade** — when [[Civics/civic_distributism|Distributism]]

## Related civics

### Conditional civic interactions

- [[Civics/civic_eco_warfare|Defenders of Nature]] — Produces +0.5 Alloys; Costs 1 Food
- [[Civics/civic_distributism|Distributism]] — Produces +1 Trade
- [[Civics/civic_naturalism|Ecotopia]] — Produces +0.5 Consumer Goods; Costs 1 Food

> [!info]- Description-only references (6)
> - [[Civics/civic_catalytic_processing|Catalytic Processing]] — Mentions the job
> - [[Civics/civic_circular_economy|Circular Economy]] — Mentions the job
> - [[Civics/civic_natural_capitalism_corporate|Eco-Conscious Market Model]] — Mentions the job
> - [[Civics/civic_natural_capitalism|Natural Capitalism]] — Mentions the job
> - [[Civics/civic_hive_catalytic_processing|Organic Reprocessing]] — Mentions the job
> - [[Civics/civic_machine_catalytic_processing|Organic Retrofitting]] — Mentions the job

## Job variants

_No job swap variants._

> [!info]- Technical details and source
> **Game ID:** `biotechnologist`
>
> **Classification:** Mod New
>
> **Effective source:** [`common/pop_jobs/ethic_rebuild_jobs.txt:3336-3453`](../../common/pop_jobs/ethic_rebuild_jobs.txt)
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_catalytic_processing|Catalytic Processing]] → [[Jobs/biotechnologist|Biotechnologist]] · mentions the job** (`textual`) — localization `civic_tooltip_catalytic_processing_effects` — [`localisation/english/replace/ethic_rebuild_l_english.yml:5511`](../../localisation/english/replace/ethic_rebuild_l_english.yml)
> >   - Interaction: Mentions the job
> > - **[[Civics/civic_circular_economy|Circular Economy]] → [[Jobs/biotechnologist|Biotechnologist]] · mentions the job** (`textual`) — localization `civic_tooltip_circular_economy_effects` — [`localisation/english/replace/ethic_rebuild_l_english.yml:4764`](../../localisation/english/replace/ethic_rebuild_l_english.yml)
> >   - Interaction: Mentions the job
> > - **[[Civics/civic_distributism|Distributism]] → [[Jobs/biotechnologist|Biotechnologist]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` — [`common/pop_jobs/ethic_rebuild_jobs.txt:3401-3406`](../../common/pop_jobs/ethic_rebuild_jobs.txt)
> >   - Interaction: Produces +1 Trade
> >   - Condition: [[Civics/civic_distributism|Distributism]]
> > - **[[Civics/civic_eco_warfare|Defenders of Nature]] → [[Jobs/biotechnologist|Biotechnologist]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` — [`common/pop_jobs/ethic_rebuild_jobs.txt:3372-3378`](../../common/pop_jobs/ethic_rebuild_jobs.txt); conditional job block `resources.upkeep` — [`common/pop_jobs/ethic_rebuild_jobs.txt:3393-3399`](../../common/pop_jobs/ethic_rebuild_jobs.txt)
> >   - Interaction: Produces +0.5 Alloys; Costs 1 Food
> >   - Condition: [[Civics/civic_eco_warfare|Defenders of Nature]]
> > - **[[Civics/civic_hive_catalytic_processing|Organic Reprocessing]] → [[Jobs/biotechnologist|Biotechnologist]] · mentions the job** (`textual`) — localization `civic_tooltip_hive_catalytic_processing_effects` — [`localisation/english/replace/ethic_rebuild_l_english.yml:5521`](../../localisation/english/replace/ethic_rebuild_l_english.yml)
> >   - Interaction: Mentions the job
> > - **[[Civics/civic_machine_catalytic_processing|Organic Retrofitting]] → [[Jobs/biotechnologist|Biotechnologist]] · mentions the job** (`textual`) — localization `civic_tooltip_machine_catalytic_processing_effects` — [`localisation/english/replace/ethic_rebuild_l_english.yml:5527`](../../localisation/english/replace/ethic_rebuild_l_english.yml)
> >   - Interaction: Mentions the job
> > - **[[Civics/civic_natural_capitalism|Natural Capitalism]] → [[Jobs/biotechnologist|Biotechnologist]] · mentions the job** (`textual`) — localization `civic_tooltip_natural_capitalism_effects` — [`localisation/english/replace/ethic_rebuild_l_english.yml:3997`](../../localisation/english/replace/ethic_rebuild_l_english.yml)
> >   - Interaction: Mentions the job
> > - **[[Civics/civic_natural_capitalism_corporate|Eco-Conscious Market Model]] → [[Jobs/biotechnologist|Biotechnologist]] · mentions the job** (`textual`) — localization `civic_natural_capitalism_corporate_desc` — [`localisation/english/replace/ethic_rebuild_l_english.yml:4000`](../../localisation/english/replace/ethic_rebuild_l_english.yml); localization `civic_tooltip_natural_capitalism_effects` — [`localisation/english/replace/ethic_rebuild_l_english.yml:3997`](../../localisation/english/replace/ethic_rebuild_l_english.yml)
> >   - Interaction: Mentions the job
> > - **[[Civics/civic_naturalism|Ecotopia]] → [[Jobs/biotechnologist|Biotechnologist]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` — [`common/pop_jobs/ethic_rebuild_jobs.txt:3365-3371`](../../common/pop_jobs/ethic_rebuild_jobs.txt); conditional job block `resources.upkeep` — [`common/pop_jobs/ethic_rebuild_jobs.txt:3386-3392`](../../common/pop_jobs/ethic_rebuild_jobs.txt)
> >   - Interaction: Produces +0.5 Consumer Goods; Costs 1 Food
> >   - Condition: [[Civics/civic_naturalism|Ecotopia]]

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
