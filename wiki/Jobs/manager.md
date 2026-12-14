---
entity_type: "job"
game_id: "manager"
name: "Manager"
aliases:
  - "Manager"
source_type: "vanilla-reference"
category: "specialist"
related_civic_count: 3
variant_count: 0
cover: "[[Assets/Icons/Jobs/manager.png]]"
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

# Manager

![[Assets/Icons/Jobs/manager.png|112]]

> [!summary] Specialist job
> The endless struggle to balance conflicting demands from the middle of the managerial hierarchy is envied by few.

## Job effects

[[Jobs/manager|Managers]] turn Consumer Goods into Unity and Trade

### Resources

_No direct resource entries are defined here; this job works through indirect or scripted effects._

## Related civics

> [!info]- Structure-mediated interactions (1)
> - [[Civics/civic_public_relations_specialists|Public Relations Specialists]] — Provided through **Public Relations Bureau** (+200 jobs)

> [!info]- Description-only references (2)
> - [[Civics/civic_military_dictatorship_corporate|Pirate Lord]] — Mentions the job
> - [[Civics/civic_worker_coop|Worker Cooperative]] — Mentions the job

## Job variants

_No job swap variants._

> [!info]- Technical details and source
> **Game ID:** `manager`
>
> **Classification:** Vanilla Reference
>
> **Effective source:** `vanilla:common/pop_jobs/02_specialist_jobs.txt:2879-2892`
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_military_dictatorship_corporate|Pirate Lord]] → [[Jobs/manager|Manager]] · mentions the job** (`textual`) — localization `civic_military_dictatorship_corporate_desc` — [`localisation/english/replace/ethic_rebuild_l_english.yml:4106`](../../localisation/english/replace/ethic_rebuild_l_english.yml)
> >   - Interaction: Mentions the job
> > - **[[Civics/civic_public_relations_specialists|Public Relations Specialists]] → [[Jobs/manager|Manager]] · provides jobs through a structure** (`derived`) — structure availability in `building_pr_bureau` (scripted triggers followed) — [`common/buildings/expanded_branch_office_buildings.txt:477`](../../common/buildings/expanded_branch_office_buildings.txt)
> >   - Interaction: Provided through **Public Relations Bureau** (+200 jobs)
> >   - Condition: (((Regular Empire condition **and** [[Civics/civic_public_relations_specialists|Public Relations Specialists]]) **and** Capital **and** not Modifier: Resort World **and** not Modifier: Thrall-World) **and** Has Upgraded Capital condition **and** Regular Empire condition)
> > - **[[Civics/civic_worker_coop|Worker Cooperative]] → [[Jobs/manager|Manager]] · mentions the job** (`textual`) — localization `civic_tooltip_worker_coop_effects` — [`localisation/english/replace/ethic_rebuild_l_english.yml:930`](../../localisation/english/replace/ethic_rebuild_l_english.yml)
> >   - Interaction: Mentions the job

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
