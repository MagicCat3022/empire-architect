---
entity_type: "job"
game_id: "criminal"
name: "Criminal"
aliases:
  - "Criminal"
source_type: "vanilla-override"
category: "criminal"
related_civic_count: 10
variant_count: 2
cover: "[[Assets/Icons/Jobs/criminal.png]]"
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

# Criminal

![[Assets/Icons/Jobs/criminal.png|112]]

> [!summary] Criminal job
> These criminals live outside the bounds of legal society, some by choice and some by circumstance.

## Job effects

### Resources

| | Resource | Amount |
|---|---|---:|
| Produces | Trade | -2 |

> [!example]- Conditional production and upkeep (3)
> - **Produces +1 Consumer Goods** — when (Branch Office **and** [[Civics/civic_pirate_mercenary_enclave|Pirate Enclave]])
> - **Produces +4 Trade** — when (Policy Flag: Crime Economy **and** Modifier: Crime Lord Deal)
> - **Produces +4 Trade** — when (Branch Office **and** [[Civics/civic_pirate_mercenary_enclave|Pirate Enclave]])

### Planet and empire effects

- **Planet** — always
  - **Branch Office Criminal Syndicate Value:** +7.5

- **Planet** — when (Branch Office **and** Councilor: Syndication Agency Officer)
  - **Branch Office Criminal Syndicate Value:** +0.25 _(scales with Criminal Heritage councilor level)_

## Related civics

### Conditional civic interactions

- [[Civics/civic_pirate_mercenary_enclave|Pirate Enclave]] — Produces +1 Consumer Goods; Produces +4 Trade — when Branch Office

> [!info]- Structure-mediated interactions (10)
> - [[Civics/civic_augmentation_bazaars|Augmentation Bazaars]] — Provided through **Offworld Implant Hub** (+100 jobs)
> - [[Civics/civic_barbaric_despoilers|Barbaric Despoilers]] — Provided through **Fighting Pit** (+100 jobs)
> - [[Civics/civic_barbaric_despoilers_corporate|Barbaric Despoilers]] — Provided through **Fighting Pit** (+100 jobs)
> - [[Civics/civic_criminal_heritage|Criminal Heritage]]
>   - Provided through **Bio-Reprocessing Plants** (+100 jobs)
>   - Provided through **Illicit Research Labs** (+100 jobs)
>   - Provided through **Smuggler's Port** (+100 jobs)
>   - Provided through **Syndicate Front Corporations** (+100 jobs)
>   - Provided through **Concealed Drug Labs** (+100 jobs)
>   - Provided through **Wildcat Mining Operations** (+100 jobs)
>   - Provided through **Wrecking Yards** (+100 jobs)
> - [[Civics/civic_heirs_of_the_khan|Heirs of the Khan]] — Provided through **Fighting Pit** (+100 jobs)
> - [[Civics/civic_crusader_spirit_corporate|Letters of Marque]] — Provided through **Pirate Haven** (+100 jobs)
> - [[Civics/civic_pirate_mercenary_enclave|Pirate Enclave]] — Provided through **Pirate Haven** (+100 jobs)
> - [[Civics/civic_ruthless_competition|Ruthless Competition]]
>   - Provided through **Bio-Reprocessing Plants** (+100 jobs)
>   - Provided through **Pirate Haven** (+100 jobs)
>   - Provided through **Private Security Company** (+100 jobs)
>   - Provided through **Wildcat Mining Operations** (+100 jobs)
>   - Provided through **Wrecking Yards** (+100 jobs)
> - [[Civics/civic_barbaric_despoilers_khan|The Great Khan's Plan]] — Provided through **Fighting Pit** (+100 jobs)
> - [[Civics/civic_void_reavers|Void Reavers]] — Provided through **Pirate Haven** (+100 jobs)

## Job variants

- [[Jobs/Variants/criminal--criminal_separatist|Separatist]] — replaces Criminal when Modifier: Separatist Movements
- [[Jobs/Variants/criminal--criminal_smuggler|Pirate Smuggler]] — replaces Criminal when (Branch Office **and** Agreement Preset: Pirate Vassal)

## Eligibility

- **At least one of the following must be false:**
  - Country: Owner
  - Type: Servitude
- **Owner:** not Gestalt

> [!info]- Technical details and source
> **Game ID:** `criminal`
>
> **Classification:** Vanilla Override
>
> **Effective source:** [`common/pop_jobs/ethic_rebuild_jobs.txt:4112-4237`](../../common/pop_jobs/ethic_rebuild_jobs.txt)
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_augmentation_bazaars|Augmentation Bazaars]] → [[Jobs/criminal|Criminal]] · provides jobs through a structure** (`derived`) — structure availability in `building_augmentation_bazaars_branch` — [`common/buildings/ethic_branch_office_buildings.txt:6657`](../../common/buildings/ethic_branch_office_buildings.txt)
> >   - Interaction: Provided through **Offworld Implant Hub** (+100 jobs)
> >   - Condition: ((Branch Office **and** [[Civics/civic_augmentation_bazaars|Augmentation Bazaars]]) **and** (Overlord: Prev.branch Office Owner **or** (Commercial Pact: Prev.owner **or** In Federation With: Prev.owner) **or** (Fail Text: Trade Pact **and** (Observation Outpost **and** Modifier: Trade Pact))))
> > - **4 civics → [[Jobs/criminal|Criminal]] · provides jobs through a structure** (`derived`) — structure availability in `building_fighting_pit` (scripted triggers followed) — [`common/buildings/ethic_branch_office_buildings.txt:5374`](../../common/buildings/ethic_branch_office_buildings.txt)
> >   - Civics: [[Civics/civic_barbaric_despoilers|Barbaric Despoilers]], [[Civics/civic_barbaric_despoilers_corporate|Barbaric Despoilers]], [[Civics/civic_heirs_of_the_khan|Heirs of the Khan]], [[Civics/civic_barbaric_despoilers_khan|The Great Khan's Plan]]
> >   - Interaction: Provided through **Fighting Pit** (+100 jobs)
> >   - Condition: ((Branch Office **and** (Illegal Criminal condition **and** ((Policy Flag: Allowed **and** Militarist condition) **or** Barbaric Despoiler condition))) **and** (Megacorp condition **and** Policy Flag: Allowed **and** Militarist condition))
> > - **[[Civics/civic_criminal_heritage|Criminal Heritage]] / [[Civics/civic_ruthless_competition|Ruthless Competition]] → [[Jobs/criminal|Criminal]] · provides jobs through a structure** (`derived`) — structure availability in `building_bio_reprocessing_facilities` (scripted triggers followed) — [`common/buildings/ethic_branch_office_buildings.txt:3377`](../../common/buildings/ethic_branch_office_buildings.txt)
> >   - Interaction: Provided through **Bio-Reprocessing Plants** (+100 jobs)
> >   - Condition: (Branch Office **and** (not Ai **and** ((Illegal Criminal condition **and** [[Civics/civic_criminal_heritage|Criminal Heritage]]) **or** [[Civics/civic_ruthless_competition|Ruthless Competition]])) **and** not (Planet Class: Hive World **or** Planet Class: Machine World **or** Planet Class: Relic World))
> > - **[[Civics/civic_criminal_heritage|Criminal Heritage]] → [[Jobs/criminal|Criminal]] · provides jobs through a structure** (`derived`) — structure availability in `building_illicit_research_labs` (scripted triggers followed) — [`common/buildings/ethic_branch_office_buildings.txt:4547`](../../common/buildings/ethic_branch_office_buildings.txt)
> >   - Interaction: Provided through **Illicit Research Labs** (+100 jobs)
> >   - Condition: (Branch Office **and** (Illegal Criminal condition **or** [[Civics/civic_criminal_heritage|Criminal Heritage]]))
> > - **[[Civics/civic_criminal_heritage|Criminal Heritage]] → [[Jobs/criminal|Criminal]] · provides jobs through a structure** (`derived`) — structure availability in `building_smuggling_rings` (scripted triggers followed) — [`common/buildings/ethic_branch_office_buildings.txt:4798`](../../common/buildings/ethic_branch_office_buildings.txt)
> >   - Interaction: Provided through **Smuggler's Port** (+100 jobs)
> >   - Condition: (Branch Office **and** ([[Civics/civic_criminal_heritage|Criminal Heritage]] **or** Illegal Criminal condition))
> > - **[[Civics/civic_criminal_heritage|Criminal Heritage]] → [[Jobs/criminal|Criminal]] · provides jobs through a structure** (`derived`) — structure availability in `building_syndicate_outreach_office` (scripted triggers followed) — [`common/buildings/ethic_branch_office_buildings.txt:4403`](../../common/buildings/ethic_branch_office_buildings.txt)
> >   - Interaction: Provided through **Syndicate Front Corporations** (+100 jobs)
> >   - Condition: (Branch Office **and** (Illegal Criminal condition **or** [[Civics/civic_criminal_heritage|Criminal Heritage]]))
> > - **[[Civics/civic_criminal_heritage|Criminal Heritage]] → [[Jobs/criminal|Criminal]] · provides jobs through a structure** (`derived`) — structure availability in `building_underground_chemists` (scripted triggers followed) — [`common/buildings/ethic_branch_office_buildings.txt:3524`](../../common/buildings/ethic_branch_office_buildings.txt); structure availability in `building_underground_chemists` (scripted triggers followed) — [`common/buildings/ethic_branch_office_buildings.txt:3554`](../../common/buildings/ethic_branch_office_buildings.txt)
> >   - Interaction: Provided through **Concealed Drug Labs** (+100 jobs)
> >   - Condition: (Branch Office **and** (Illegal Criminal condition **or** [[Civics/civic_criminal_heritage|Criminal Heritage]]))
> > - **[[Civics/civic_criminal_heritage|Criminal Heritage]] / [[Civics/civic_ruthless_competition|Ruthless Competition]] → [[Jobs/criminal|Criminal]] · provides jobs through a structure** (`derived`) — structure availability in `building_wildcat_miners` (scripted triggers followed) — [`common/buildings/ethic_branch_office_buildings.txt:3197`](../../common/buildings/ethic_branch_office_buildings.txt)
> >   - Interaction: Provided through **Wildcat Mining Operations** (+100 jobs)
> >   - Condition: (Branch Office **and** ((Illegal Criminal condition **and** [[Civics/civic_criminal_heritage|Criminal Heritage]]) **or** [[Civics/civic_ruthless_competition|Ruthless Competition]]) **and** not Artificial **and** not (Planet Class: Hive World **or** Planet Class: Machine World **or** Planet Class: Ecumenopolis))
> > - **[[Civics/civic_criminal_heritage|Criminal Heritage]] / [[Civics/civic_ruthless_competition|Ruthless Competition]] → [[Jobs/criminal|Criminal]] · provides jobs through a structure** (`derived`) — structure availability in `building_wrecking_yards` (scripted triggers followed) — [`common/buildings/ethic_branch_office_buildings.txt:3744`](../../common/buildings/ethic_branch_office_buildings.txt)
> >   - Interaction: Provided through **Wrecking Yards** (+100 jobs)
> >   - Condition: (Branch Office **and** (not Ai **and** ((Illegal Criminal condition **and** [[Civics/civic_criminal_heritage|Criminal Heritage]]) **or** [[Civics/civic_ruthless_competition|Ruthless Competition]])))
> > - **4 civics → [[Jobs/criminal|Criminal]] · provides jobs through a structure** (`derived`) — structure availability in `building_pirate_haven` (scripted triggers followed) — [`common/buildings/ethic_branch_office_buildings.txt:3970`](../../common/buildings/ethic_branch_office_buildings.txt)
> >   - Civics: [[Civics/civic_crusader_spirit_corporate|Letters of Marque]], [[Civics/civic_pirate_mercenary_enclave|Pirate Enclave]], [[Civics/civic_ruthless_competition|Ruthless Competition]], [[Civics/civic_void_reavers|Void Reavers]]
> >   - Interaction: Provided through **Pirate Haven** (+100 jobs)
> >   - Condition: ((Branch Office **and** (Pirate Empire condition **or** Illegal Criminal condition)) **and** (Overlord: Prev.branch Office Owner **or** (Commercial Pact: Prev.owner **or** In Federation With: Prev.owner **or** Criminal Syndicate **or** [[Civics/civic_ruthless_competition|Ruthless Competition]]) **or** (Fail Text: Trade Pact **and** (Observation Outpost **and** Modifier: Trade Pact))))
> > - **[[Civics/civic_pirate_mercenary_enclave|Pirate Enclave]] → [[Jobs/criminal|Criminal]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` — [`common/pop_jobs/ethic_rebuild_jobs.txt:4182-4190`](../../common/pop_jobs/ethic_rebuild_jobs.txt); conditional job block `resources.produces` — [`common/pop_jobs/ethic_rebuild_jobs.txt:4204-4213`](../../common/pop_jobs/ethic_rebuild_jobs.txt)
> >   - Interaction: Produces +1 Consumer Goods; Produces +4 Trade — when Branch Office
> >   - Condition: (Branch Office **and** [[Civics/civic_pirate_mercenary_enclave|Pirate Enclave]])
> > - **[[Civics/civic_ruthless_competition|Ruthless Competition]] → [[Jobs/criminal|Criminal]] · provides jobs through a structure** (`derived`) — structure availability in `building_private_security` — [`common/buildings/ethic_branch_office_buildings.txt:2760`](../../common/buildings/ethic_branch_office_buildings.txt); structure availability in `building_private_security` — [`common/buildings/ethic_branch_office_buildings.txt:2773`](../../common/buildings/ethic_branch_office_buildings.txt)
> >   - Interaction: Provided through **Private Security Company** (+100 jobs)
> >   - Condition: (Branch Office **and** (Overlord: Prev.branch Office Owner **or** (Commercial Pact: Prev.owner **or** In Federation With: Prev.owner **or** Criminal Syndicate **or** [[Civics/civic_ruthless_competition|Ruthless Competition]]) **or** (Fail Text: Trade Pact **and** (Observation Outpost **and** Modifier: Trade Pact))))

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
