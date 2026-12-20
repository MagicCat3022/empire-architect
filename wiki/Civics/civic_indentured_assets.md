---
entity_type: "civic"
game_id: "civic_indentured_assets"
name: "Indentured Assets"
aliases:
  - "Indentured Assets"
source_type: "vanilla-override"
job_count: 1
job_variant_count: 0
council_position_count: 1
cover: "[[Assets/Icons/Civics/civic_indentured_assets.png]]"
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

# Indentured Assets

![[Assets/Icons/Civics/civic_indentured_assets.png|112]]

> [!summary] At a glance
> This Megacorporation specializes in large indentured workforces. It has little to do with the barbaric practice of slavery - these workers are merely paying off their debts... indefinitely.
>
> May have Enslaved Species as a Xenophile empire.
> All Slavery Types except Indentured Servitude are banned.

## Civic effects

### Scripted modifiers

- **Slave Bonus Workforce:** +10%
- **Slave Happiness:** +10%
- **Refugee Attraction:** -25%
- **Attunement The Instrument Of Desire:** `@civic_attunement1`

## Job interactions

### [[Jobs/corrupt_lawyer|Corrupt Lawyer]]

- Provided through **Union-Busting Lawfirm** (+100 jobs)

## Requirements

### Empire availability

- **One of the following must be true:**
  - Corporate
  - [[Civics/civic_galactic_sovereign_megacorp|Corporate Sovereign]]

### Selection requirements

- **Ethics**
  - **All of the following must be true:**
    - **One of the following must be true:**
      - Competitive
      - Fanatic Competitive
    - **None of the following may be true:**
      - Libertarian
      - Fanatic Libertarian
- **Civics**
  - **None of the following may be true:**
    - [[Civics/civic_slaver_guilds|Slaver Guilds]]
    - [[Civics/civic_divine_order|Caste System]]
    - [[Civics/civic_labour_unions|Labor Unions]]
    - [[Civics/civic_machine_cult_machine|Machine Spirit]]
    - [[Civics/civic_corporate_hedonism|Corporate Hedonism]]
    - [[Civics/civic_tankbound_corporate|Corporate Thinktank]]
    - [[Civics/civic_harmonious_hierarchy_corporate|Harmony Between Classes]]
    - [[Civics/civic_symbiotic_race|Societal Symbionts]]
    - [[Civics/civic_slave_race|Slave Race]]
    - [[Civics/civic_barbaric_despoilers|Barbaric Despoilers]]
    - [[Civics/civic_barbaric_despoilers_khan|The Great Khan's Plan]]
    - [[Civics/civic_heirs_of_the_khan|Heirs of the Khan]]
- **Origin:** not Heirs of the Khan

## Council position

### Assets Appropriation Officer

**Eligible leaders:** Commander

- Trade per 100 Slaves: +$@councilor_indentured_assets_trade_value$

_Source: `vanilla:common/governments/councilors/00_councilors.txt:1560-1570`_

> [!info]- Technical details and source
> **Game ID:** `civic_indentured_assets`
>
> **Classification:** Vanilla Override
>
> **Effective source:** `Ethics and Civics Classic:common/governments/civics/EaC_civics.txt:7565-7660`
>
> **Definitions in the playset:** 2 (the file that loads last wins)
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_indentured_assets|Indentured Assets]] → [[Jobs/corrupt_lawyer|Corrupt Lawyer]] · provides jobs through a structure** (`derived`) — structure availability in `building_union_busting_lawfirm` — `Ethics and Civics Classic:common/buildings/expanded_branch_office_buildings.txt:262`
> >   - Interaction: Provided through **Union-Busting Lawfirm** (+100 jobs)
> >   - Condition: (Branch Office **and** (([[Civics/civic_indentured_assets|Indentured Assets]] **or** [[Civics/civic_state_monopoly|Ruthless Capitalism]]) **and** ([[Civics/civic_criminal_heritage|Criminal Heritage]] **or** [[Civics/civic_ruthless_competition|Ruthless Competition]])) **and** (Fail Text: Requires Planetary Capital on colony. **and** (Planetary Capital **or** System Capital-Complex **or** Imperial Palace)))

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
