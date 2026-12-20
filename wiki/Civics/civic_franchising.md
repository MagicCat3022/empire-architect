---
entity_type: "civic"
game_id: "civic_franchising"
name: "Franchising"
aliases:
  - "Franchising"
source_type: "vanilla-override"
job_count: 1
job_variant_count: 0
council_position_count: 1
cover: "[[Assets/Icons/Civics/civic_franchising.png]]"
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

# Franchising

![[Assets/Icons/Civics/civic_franchising.png|112]]

> [!summary] At a glance
> Executives within the corporate sector manage franchisee contracts of subsidiaries. Often implementing loopholes to annex their assets. These franchisees provide a great deal of funds to buy special licensing for marketable goods and shared research & development programs.

## Civic effects

- The Franchisee Contract policy allows these Agreement Terms:
Integration Permitted
Joins Overlord Wars: All
- Your Subjects cannot have the following Agreement Terms:
Expansion Prohibited
Limited Diplomacy
Independent Sensors
- Available Holdings for Franchisee subjects:
Franchise Headquarters
Ministry of Science
- The Commercial Forum Corporate Building generates additional Trade and adds +200 Trader jobs to our Capital.

### Scripted modifiers

- **Divided Patrongage Max Subjects:** +1
- **Subject Integration Influence Cost:** -25%
- **Subject Integration Speed:** +25%
- **Subject Tribute:** +25%
- **Subject Technology Sharing:** +100%
- **Attunement The Instrument Of Desire:** `@civic_attunement1`

## Job interactions

### [[Jobs/overlord_manager|Overlord Manager]]

- Provided through **Franchise Headquarters** (+200 jobs)

## Requirements

### Empire availability

- **Ethics:** not Gestalt Consciousness

### Selection requirements

- **Authority**
  - **None of the following may be true:**
    - Direct Democracy
    - Indirect Democracy
- **Ethics**
  - **All of the following must be true:**
    - not Fanatic Libertarian
    - **One of the following must be true:**
      - Competitive
      - Fanatic Competitive
- **Civics**
  - **None of the following may be true:**
    - [[Civics/civic_nationalistic_zeal|Imperialism]]
    - [[Civics/civic_feudal_realm|Feudal Society]]

## Council position

### Franchise Development Officer

**Eligible leaders:** Commander, Official

**Per Councilor level**

- **Empire Size Branch Office:** -5%

_Source: `vanilla:common/governments/councilors/00_councilors.txt:1505-1520`_

> [!info]- Technical details and source
> **Game ID:** `civic_franchising`
>
> **Classification:** Vanilla Override
>
> **Effective source:** `Ethics and Civics Classic:common/governments/civics/EaC_civics.txt:6912-6993`
>
> **Definitions in the playset:** 2 (the file that loads last wins)
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_franchising|Franchising]] → [[Jobs/overlord_manager|Overlord Manager]] · provides jobs through a structure** (`derived`) — structure availability in `holding_franchise_headquarters` — `Ethics and Civics Classic:common/buildings/ethic_15_overlord_holdings.txt:417`
> >   - Interaction: Provided through **Franchise Headquarters** (+200 jobs)
> >   - Condition: ((not Wilderness Empire **and** [[Civics/civic_franchising|Franchising]]) **and** (Fail Text: Requires a [owner.overlord.GetName] Branch Office. **and** Branch Office: Owner.overlord))

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
