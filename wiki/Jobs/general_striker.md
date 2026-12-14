---
entity_type: "job"
game_id: "general_striker"
name: "General Strike"
aliases:
  - "General Strike"
  - "General Striker"
source_type: "mod-new"
category: "criminal"
related_civic_count: 1
variant_count: 0
cover: "[[Assets/Icons/Jobs/general_striker.png]]"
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

# General Strike

![[Assets/Icons/Jobs/general_striker.png|112]]

> [!summary] Criminal job
> These strikers have illegally ceased working in protest of inadequate Living Standards!

## Job effects

### Resources

| | Resource | Amount |
|---|---|---:|
| Upkeep | Consumer Goods | 1 |
| Produces | Trade | -2 |

### Planet and empire effects

- **Planet** — always
  - **Branch Office Criminal Syndicate Value:** +3
  - **Stability:** -5
  - **Political Power:** +0.25

- **Planet** — when not Gestalt
  - **Socialism Ethic Attraction:** +2.5%
  - **Egalitarian Ethic Attraction:** +2.5%

## Related civics

> [!info]- Structure-mediated interactions (1)
> - [[Civics/civic_worker_coop|Worker Cooperative]]
>   - Provided through **Local Union Office** (+100 jobs)
>   - Provided through **Underground Railroad** (+100 jobs)

## Job variants

_No job swap variants._

## Eligibility

- **One of the following must be true:**
  - **All of the following must be true:**
    - Country: Owner
    - Type: Dystopian Society
  - **All of the following must be true:**
    - Country: Owner
    - Type: Stratified Economy
  - **All of the following must be true:**
    - Country: Owner
    - Type: Basic Subsistence

> [!info]- Technical details and source
> **Game ID:** `general_striker`
>
> **Classification:** Mod New
>
> **Effective source:** [`common/pop_jobs/ethic_rebuild_jobs.txt:4239-4316`](../../common/pop_jobs/ethic_rebuild_jobs.txt)
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_worker_coop|Worker Cooperative]] → [[Jobs/general_striker|General Strike]] · provides jobs through a structure** (`derived`) — structure availability in `building_local_union_headquaters` (scripted triggers followed) — [`common/buildings/ethic_branch_office_buildings.txt:52`](../../common/buildings/ethic_branch_office_buildings.txt)
> >   - Interaction: Provided through **Local Union Office** (+100 jobs)
> >   - Condition: (Branch Office **and** (((Country Type: Primplayer Ethic Fanatic Nation **or** Country Type: Primplayer Ethic Fanatic Nation Nomadic) **and** [[Civics/civic_worker_coop|Worker Cooperative]]) **and** Worker Coop Empire condition))
> > - **[[Civics/civic_worker_coop|Worker Cooperative]] → [[Jobs/general_striker|General Strike]] · provides jobs through a structure** (`derived`) — structure availability in `building_underground_railroad_office` (scripted triggers followed) — [`common/buildings/ethic_branch_office_buildings.txt:200`](../../common/buildings/ethic_branch_office_buildings.txt)
> >   - Interaction: Provided through **Underground Railroad** (+100 jobs)
> >   - Condition: (Branch Office **and** Worker Coop Empire condition **and** (Policy Flag: Allowed **or** Type: Stratified Economy))

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
