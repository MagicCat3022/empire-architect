---
entity_type: "job"
game_id: "miner"
name: "Miner"
aliases:
  - "Miner"
source_type: "vanilla-override"
category: "worker"
related_civic_count: 6
variant_count: 6
cover: "[[Assets/Icons/Jobs/miner.png]]"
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

# Miner

![[Assets/Icons/Jobs/miner.png|112]]

> [!summary] Worker job
> With modern power drills and other advanced tools, mining may not be the back-breaking profession it once was, but it is still far from easy.

## Job effects

Miners produce Minerals

### Resources

| | Resource | Amount |
|---|---|---:|
| Produces | Minerals | +4 |

> [!example]- Conditional production and upkeep (10)
> - **Produces -2 Minerals** — when Miner Is Scrap Miner
> - **Produces +1 Alloys** — when Miner Is Scrap Miner
> - **Produces +2 Minerals** — when Miner Is Cave Cleaner
> - **Produces -1 Minerals** — when Miner Is Turtle Miner
> - **Produces +3 Food** — when Miner Is Turtle Miner
> - **Produces @requisitorium_minerals_reduction Minerals** — when Carrier Flag: Has Material Requisitorium
> - **Produces +1 Minerals** — when Miner Is Thermoforger
> - **Produces +0.5 Alloys** — when Miner Is Thermoforger
> - **Produces +0.25 Alloys** — when Primitive Artificial Planet Modifier
> - **Costs 1 Energy** — when Miner Is Thermoforger

### Planet and empire effects

- **Planet** — when Councilor: Chairman of Mines
  - **Stability:** `@councilor_mining_guilds_miner_stability` _(scales with Mining Guilds councilor level)_

## Related civics

### Conditional civic interactions

- [[Civics/civic_tankbound_corporate|Corporate Thinktank]] — Automated Workforce: +100%
- [[Civics/civic_tankbound|Tankbound]] — Automated Workforce: +100%

> [!info]- Structure-mediated interactions (3)
> - [[Civics/civic_criminal_heritage|Criminal Heritage]] — Provided through **Wildcat Mining Operations** (+100 jobs)
> - [[Civics/civic_ruthless_competition|Ruthless Competition]] — Provided through **Wildcat Mining Operations** (+100 jobs)
> - [[Civics/civic_worker_coop|Worker Cooperative]] — Provided through **Underground Railroad** (+500 jobs)

> [!info]- Description-only references (1)
> - [[Civics/civic_environmentalist|Natural Heritage]] — Mentions the job

## Job variants

- [[Jobs/Variants/miner--archaeo_strike_crafts_miner|Ancient Driller Drone]] — replaces Miner when (Modifier: Relic Arkship **or** Modifier: Relic Ring World **or** Modifier: Relic Orbital Habitat **or** Modifier: Relic Artifical World)
- [[Jobs/Variants/miner--cave_cleaner|Cave Cleaner]] — replaces Miner when Deposit: Cave Shroom Veins
- [[Jobs/Variants/miner--crystal_miner|Crystal Miner]] — replaces Miner when Has Any Rare Crystals Zone condition
- [[Jobs/Variants/miner--melt_extractor|Thermoforger]] — replaces Miner when Planet Class: Volcanic World
- [[Jobs/Variants/miner--scrap_miner|Scrap Miner]] — replaces Miner when (Deposit: Crashed Ships **or** Deposit: Fallen Shipyard **or** Planet Class: Shattered Ring Segment)
- [[Jobs/Variants/miner--turtle_miner|Nemma Miner]] — replaces Miner when Deposit: Nemma Mining Operation

## Eligibility

- **Owner:** not Gestalt

> [!info]- Technical details and source
> **Game ID:** `miner`
>
> **Classification:** Vanilla Override
>
> **Effective source:** [`common/pop_jobs/03_worker_jobs_EaC.txt:5-229`](../../common/pop_jobs/03_worker_jobs_EaC.txt)
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_criminal_heritage|Criminal Heritage]] / [[Civics/civic_ruthless_competition|Ruthless Competition]] → [[Jobs/miner|Miner]] · provides jobs through a structure** (`derived`) — structure availability in `building_wildcat_miners` (scripted triggers followed) — [`common/buildings/ethic_branch_office_buildings.txt:3196`](../../common/buildings/ethic_branch_office_buildings.txt)
> >   - Interaction: Provided through **Wildcat Mining Operations** (+100 jobs)
> >   - Condition: (Branch Office **and** ((Illegal Criminal condition **and** [[Civics/civic_criminal_heritage|Criminal Heritage]]) **or** [[Civics/civic_ruthless_competition|Ruthless Competition]]) **and** not Artificial **and** not (Planet Class: Hive World **or** Planet Class: Machine World **or** Planet Class: Ecumenopolis))
> > - **[[Civics/civic_environmentalist|Natural Heritage]] → [[Jobs/miner|Miner]] · mentions the job** (`textual`) — localization `civic_tooltip_environmentalist_effects` — [`localisation/english/replace/ethic_rebuild_l_english.yml:2364`](../../localisation/english/replace/ethic_rebuild_l_english.yml)
> >   - Interaction: Mentions the job
> > - **[[Civics/civic_tankbound|Tankbound]] → [[Jobs/miner|Miner]] · modifies the job** (`exact`) — modifier `job_miner_automated_workforce_mult` — [`common/governments/civics/EaC_civics.txt:10551`](../../common/governments/civics/EaC_civics.txt)
> >   - Interaction: Automated Workforce: +100%
> > - **[[Civics/civic_tankbound_corporate|Corporate Thinktank]] → [[Jobs/miner|Miner]] · modifies the job** (`exact`) — modifier `job_miner_automated_workforce_mult` — [`common/governments/civics/EaC_civics.txt:10630`](../../common/governments/civics/EaC_civics.txt)
> >   - Interaction: Automated Workforce: +100%
> > - **[[Civics/civic_worker_coop|Worker Cooperative]] → [[Jobs/miner|Miner]] · provides jobs through a structure** (`derived`) — structure availability in `building_underground_railroad_office` (scripted triggers followed) — [`common/buildings/ethic_branch_office_buildings.txt:214`](../../common/buildings/ethic_branch_office_buildings.txt)
> >   - Interaction: Provided through **Underground Railroad** (+500 jobs)
> >   - Condition: (Branch Office **and** Worker Coop Empire condition **and** (Policy Flag: Allowed **or** Type: Stratified Economy))

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
