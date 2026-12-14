---
entity_type: "civic"
game_id: "civic_divine_order"
name: "Caste System"
aliases:
  - "Caste System"
  - "Divine Order"
source_type: "mod-new"
job_count: 2
job_variant_count: 0
council_position_count: 1
cover: "[[Assets/Icons/Civics/civic_divine_order.png]]"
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

# Caste System

![[Assets/Icons/Civics/civic_divine_order.png|112]]

> [!summary] At a glance
> This society is organized as a rigid caste system, based on a ancient and complex cultural traditions. Every social stratum is considered to be serving its predestined purpose.
>
> Considered an advanced version of the Slaver Guilds civic

## Civic effects

- Allows unique [[Jobs/slave_master|Slave Master]] Job, which produces Unity and increases local Slave Output and Stability.
- Allows construction of the planetary unique Neo-Colosseum, which adds Gladiator Jobs.
- Gladiators produce some Trade and increase local Army Damage.

### Scripted modifiers

- **Cat Ruler Happiness:** +0.1
- **Cat Ruler Political Power:** +1
- **Worker Production:** +5%
- **Slave Bonus Workforce:** +15%
- **Slave Market Cost:** -15%
- **Refugee Attraction:** -0.25
- **Leader Pool Size:** -1

## Job interactions

### [[Jobs/gladiator|Gladiator]]

- Provided through **Neo-Colosseum** (+0.01 jobs)
- Provided through **Neo-Colosseum** (+0.1 jobs)

### [[Jobs/slave_master|Slave Master]]

- +1 [[Jobs/slave_master|Slave Master]] job per 25 Pops

## Requirements

### Empire availability

- **Ethics:** not Gestalt Consciousness

### Selection requirements

- **Ethics**
  - **All of the following must be true:**
    - Fanatic Authoritarian
    - **None of the following may be true:**
      - Fanatic Cooperative
      - Fanatic Competitive
- **Civics**
  - **None of the following may be true:**
    - [[Civics/civic_slaver_guilds|Slaver Guilds]]
    - [[Civics/civic_indentured_assets|Indentured Assets]]
    - [[Civics/civic_welfare_state|Social State]]
    - [[Civics/civic_labour_unions|Labor Unions]]
    - [[Civics/civic_machine_cult_machine|Machine Spirit]]
    - [[Civics/civic_spiritual_democracy|Theocratic Republic]]
    - [[Civics/civic_pleasure_seekers|Pleasure Seekers]]
    - [[Civics/civic_corporate_hedonism|Corporate Hedonism]]
    - [[Civics/civic_harmonious_hierarchy|Harmonious Hierarchy]]
    - [[Civics/civic_harmonious_hierarchy_corporate|Harmony Between Classes]]
    - [[Civics/civic_slave_race|Slave Race]]
    - [[Civics/civic_symbiotic_race|Societal Symbionts]]
    - [[Civics/civic_tankbound|Tankbound]]
    - [[Civics/civic_tankbound_corporate|Corporate Thinktank]]
    - [[Civics/civic_barbaric_despoilers|Barbaric Despoilers]]
    - [[Civics/civic_barbaric_despoilers_khan|The Great Khan's Plan]]
    - [[Civics/civic_heirs_of_the_khan|Heirs of the Khan]]

## Council position

### Registry Bureau Secretary

**Eligible leaders:** Official

**Per Councilor level**

- **Cat Worker Political Power:** -0.05
- **Cat Ruler Political Power:** +0.1
- **Production:** +0.5%

_Source: [`common/governments/councilors/00_ethics_rebuild_councilors.txt:938-954`](../../common/governments/councilors/00_ethics_rebuild_councilors.txt)_

> [!info]- Technical details and source
> **Game ID:** `civic_divine_order`
>
> **Classification:** Mod New
>
> **Effective source:** [`common/governments/civics/EaC_civics.txt:5878-5930`](../../common/governments/civics/EaC_civics.txt)
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_divine_order|Caste System]] → [[Jobs/gladiator|Gladiator]] · provides jobs through a structure** (`derived`) — structure availability in `building_colosseum` (scripted triggers followed) — [`common/buildings/ethic_civic_buildings.txt:122`](../../common/buildings/ethic_civic_buildings.txt)
> >   - Interaction: Provided through **Neo-Colosseum** (+0.01 jobs)
> >   - Condition: (([[Civics/civic_slaver_guilds|Slaver Guilds]] **or** Heirs of the Khan **or** Valid Civic: [[Civics/PrimPlayer_civic_heirs_of_the_khan|Heirs of the Khan]] **or** [[Civics/civic_heirs_of_the_khan|Heirs of the Khan]] **or** [[Civics/civic_barbaric_despoilers|Barbaric Despoilers]] **or** [[Civics/civic_barbaric_despoilers_corporate|Barbaric Despoilers]] **or** Civic: [[Civics/PrimPlayer_civic_barbaric_despoilers_khan|The Great Khan's Plan]] **or** [[Civics/civic_barbaric_despoilers_khan|The Great Khan's Plan]] **or** [[Civics/civic_divine_order|Caste System]]) **and** ((Has Upgraded Capital condition **or** (Regional Capitals **or** Continental Array **or** Continental Nexus)) **and** (Slave Processing Facility **or** ([[Civics/civic_barbaric_despoilers|Barbaric Despoilers]] **or** [[Civics/civic_barbaric_despoilers_corporate|Barbaric Despoilers]] **or** Civic: [[Civics/PrimPlayer_civic_barbaric_despoilers_khan|The Great Khan's Plan]] **or** [[Civics/civic_barbaric_despoilers_khan|The Great Khan's Plan]]))))
> > - **[[Civics/civic_divine_order|Caste System]] → [[Jobs/gladiator|Gladiator]] · provides jobs through a structure** (`derived`) — structure availability in `building_colosseum` (scripted triggers followed) — [`common/buildings/ethic_civic_buildings.txt:106`](../../common/buildings/ethic_civic_buildings.txt)
> >   - Interaction: Provided through **Neo-Colosseum** (+0.1 jobs)
> >   - Condition: (([[Civics/civic_slaver_guilds|Slaver Guilds]] **or** Heirs of the Khan **or** Valid Civic: [[Civics/PrimPlayer_civic_heirs_of_the_khan|Heirs of the Khan]] **or** [[Civics/civic_heirs_of_the_khan|Heirs of the Khan]] **or** [[Civics/civic_barbaric_despoilers|Barbaric Despoilers]] **or** [[Civics/civic_barbaric_despoilers_corporate|Barbaric Despoilers]] **or** Civic: [[Civics/PrimPlayer_civic_barbaric_despoilers_khan|The Great Khan's Plan]] **or** [[Civics/civic_barbaric_despoilers_khan|The Great Khan's Plan]] **or** [[Civics/civic_divine_order|Caste System]]) **and** ((Has Upgraded Capital condition **or** (Regional Capitals **or** Continental Array **or** Continental Nexus)) **and** (Slave Processing Facility **or** ([[Civics/civic_barbaric_despoilers|Barbaric Despoilers]] **or** [[Civics/civic_barbaric_despoilers_corporate|Barbaric Despoilers]] **or** Civic: [[Civics/PrimPlayer_civic_barbaric_despoilers_khan|The Great Khan's Plan]] **or** [[Civics/civic_barbaric_despoilers_khan|The Great Khan's Plan]]))))
> > - **[[Civics/civic_divine_order|Caste System]] → [[Jobs/slave_master|Slave Master]] · grants jobs** (`exact`) — modifier `job_slave_master_per_pop` — [`common/governments/civics/EaC_civics.txt:5921`](../../common/governments/civics/EaC_civics.txt)
> >   - Interaction: +1 [[Jobs/slave_master|Slave Master]] job per 25 Pops

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
