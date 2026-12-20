---
entity_type: "civic"
game_id: "civic_mining_guilds"
name: "Mining League"
aliases:
  - "Mining Guilds"
  - "Mining League"
source_type: "vanilla-override"
job_count: 1
job_variant_count: 0
council_position_count: 1
cover: "[[Assets/Icons/Civics/civic_mining_guilds.png]]"
cssclasses:
  - "eac-entry"
  - "eac-civic"
tags:
  - "stellaris"
  - "eac-wiki"
  - "civic"
---

<!-- BEGIN GENERATED: eac-wiki -->

[[Home|Home]] › [[Civics/Index|Civics]]

# Mining League

![[Assets/Icons/Civics/civic_mining_guilds.png|112]]

> [!summary] At a glance
> Several large mining guilds have organized themselves into an economic union that reached a dominant position in this society. The league's contribution to the empire's economy is strong, so the government relies heavily on its support.

## Civic effects

- Allows use of the Mining Subsidies.
- Mineral Purification Plants provide +100 [[Jobs/politician|Politician]] jobs.
- Starts with the Deep Core Mining technology.
- The Private Mining Consortium Corporate Building generates additional Trade and adds +200 Trader jobs to our Capital.

### Scripted modifiers

- **Miners Minerals Production:** +1
- **Station Gatherers Production:** +10%
- **Category Materials Research Speed:** +20%
- **Category Industry Research Speed:** +10%
- **Station Gatherers Upkeep:** +10%
- **Attunement The Instrument Of Desire:** `@civic_attunement1`

## Job interactions

> [!info]- Description-only job references (1)
> - [[Jobs/politician|Politician]]

## Requirements

### Empire availability

- **Ethics:** not Gestalt Consciousness
- **Authority:** not Corporate

### Selection requirements

- not Nomadic
- **Ethics:** Fanatic Industrialist
- **Origin:** not Pre-Industrial Age
- **Civics**
  - **None of the following may be true:**
    - [[Civics/civic_tankbound|Tankbound]]
    - [[Civics/civic_tankbound_corporate|Corporate Thinktank]]

## Council position

### Chairman of Mines

**Eligible leaders:** Official

- Stability per 100 Miners: +$@councilor_mining_guilds_miner_stability$

_Source: `vanilla:common/governments/councilors/00_councilors.txt:901-911`_

> [!info]- Technical details and source
> **Game ID:** `civic_mining_guilds`
>
> **Classification:** Vanilla Override
>
> **Effective source:** `Ethics and Civics Classic:common/governments/civics/EaC_civics.txt:1875-1927`
>
> **Definitions in the playset:** 2 (the file that loads last wins)
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_mining_guilds|Mining League]] → [[Jobs/politician|Politician]] · mentions the job** (`textual`) — localization `civic_tooltip_mining_guilds_effects` — `Ethics and Civics Classic:localisation/english/replace/ethic_rebuild_l_english.yml:4418`
> >   - Interaction: Mentions the job

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
