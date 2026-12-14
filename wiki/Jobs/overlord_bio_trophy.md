---
entity_type: "job"
game_id: "overlord_bio_trophy"
name: "Overlord Bio-Trophy"
aliases:
  - "Overlord Bio Trophy"
  - "Overlord Bio-Trophy"
source_type: "vanilla-reference"
category: "worker"
related_civic_count: 2
variant_count: 0
cover: "[[Assets/Icons/Jobs/overlord_bio_trophy.png]]"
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

# Overlord Bio-Trophy

![[Assets/Icons/Jobs/overlord_bio_trophy.png|112]]

> [!summary] Worker job
> Worried that we might lack for anything or even be hurt, our Overlord has provided a lucky few with the opportunity to experience what they call "mandatory pampering.

## Job effects

[[Jobs/overlord_bio_trophy|Overlord Bio-Trophies]] provide a Happiness increase and cost no upkeep for the Subject while providing the Overlord and the Subject with Unity.

### Resources

| | Resource | Amount |
|---|---|---:|
| Produces | Unity | +1 |

### Planet and empire effects

- **Planet** — always
  - **Happiness:** +0.01

## Related civics

> [!info]- Structure-mediated interactions (2)
> - [[Civics/civic_machine_cult_machine|Machine Spirit]] — Provided through **Organic Haven** (+500 jobs)
> - [[Civics/civic_machine_servitor|Rogue Servitor]] — Provided through **Organic Haven** (+500 jobs)

## Job variants

_No job swap variants._

## Eligibility

- not Robotic Species

> [!info]- Technical details and source
> **Game ID:** `overlord_bio_trophy`
>
> **Classification:** Vanilla Reference
>
> **Effective source:** `vanilla:common/pop_jobs/08_overlord_jobs.txt:1717-1766`
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_machine_cult_machine|Machine Spirit]] / [[Civics/civic_machine_servitor|Rogue Servitor]] → [[Jobs/overlord_bio_trophy|Overlord Bio-Trophy]] · provides jobs through a structure** (`derived`) — structure availability in `holding_organic_sanctuary` — [`common/buildings/ethic_15_overlord_holdings.txt:345`](../../common/buildings/ethic_15_overlord_holdings.txt)
> >   - Interaction: Provided through **Organic Haven** (+500 jobs)
> >   - Condition: (((([[Civics/civic_machine_servitor|Rogue Servitor]] **or** [[Civics/civic_machine_cult_machine|Machine Spirit]]) **and** not Hospitality Servitor Empire **and** not Hospitality Machine Cult Machine Empire) **and** not Machine Empire) **and** (Fail Text: The Wilderness is unfit for long-term habitation by [[Jobs/bio_trophy|Bio-Trophies]]. **and** not Wilderness Empire))

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
