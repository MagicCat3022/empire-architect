---
entity_type: "civic"
game_id: "civic_slaver_guilds"
name: "Slaver Guilds"
aliases:
  - "Slaver Guilds"
source_type: "vanilla-override"
job_count: 1
job_variant_count: 0
council_position_count: 1
cover: "[[Assets/Icons/Civics/civic_slaver_guilds.png]]"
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

# Slaver Guilds

![[Assets/Icons/Civics/civic_slaver_guilds.png|112]]

> [!summary] At a glance
> This society traditionally exploits slave labor and relies on the services of special guilds, organized to maintain their slaves' training and distribution.

## Civic effects

- Allows construction of the planetary unique Neo-Colosseum, which adds Gladiator Jobs. Gladiators produce some Trade and Amenities, and increase local Army Damage.
- The Private Mining Consortium Corporate Building generates additional Trade and adds +200 Trader jobs to our Capital.

### Scripted modifiers

- **Slave Bonus Workforce:** +10%
- **Refugee Attraction:** -25%
- **Cat Ruler Happiness:** +10%
- **Cat Ruler Political Power:** +100%
- **Attunement The Instrument Of Desire:** `@civic_attunement1`

## Job interactions

### [[Jobs/gladiator|Gladiator]]

- Provided through **Neo-Colosseum** (+0.01 jobs)
- Provided through **Neo-Colosseum** (+0.1 jobs)

## Requirements

### Empire availability

- **Ethics:** not Gestalt Consciousness
- **Authority:** not Corporate

### Selection requirements

- **Ethics**
  - **All of the following must be true:**
    - **One of the following must be true:**
      - Authoritarian
      - Fanatic Authoritarian
      - Competitive
      - Fanatic Competitive
    - **None of the following may be true:**
      - Libertarian
      - Fanatic Libertarian
      - Cooperative
      - Fanatic Cooperative
- **Civics**
  - **None of the following may be true:**
    - [[Civics/civic_indentured_assets|Indentured Assets]]
    - [[Civics/civic_divine_order|Caste System]]
    - [[Civics/civic_welfare_state|Social State]]
    - [[Civics/civic_labour_unions|Labor Unions]]
    - [[Civics/civic_pleasure_seekers|Pleasure Seekers]]
    - [[Civics/civic_tankbound|Tankbound]]
    - [[Civics/civic_barbaric_despoilers|Barbaric Despoilers]]
    - [[Civics/civic_barbaric_despoilers_khan|The Great Khan's Plan]]
    - [[Civics/civic_heirs_of_the_khan|Heirs of the Khan]]
- **Origin:** not Heirs of the Khan

## Council position

### Labor Magistrate

**Eligible leaders:** Commander, Official

**Per Councilor level**

- **Slave Happiness:** +2%

_Source: `vanilla:common/governments/councilors/00_councilors.txt:1093-1108`_

## Alternate versions

- [[Civics/civic_barbaric_despoilers|Barbaric Despoilers]]

> [!info]- Technical details and source
> **Game ID:** `civic_slaver_guilds`
>
> **Classification:** Vanilla Override
>
> **Effective source:** `Ethics and Civics Classic:common/governments/civics/EaC_civics.txt:929-1015`
>
> **Definitions in the playset:** 2 (the file that loads last wins)
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_slaver_guilds|Slaver Guilds]] → [[Jobs/gladiator|Gladiator]] · provides jobs through a structure** (`derived`) — structure availability in `building_colosseum` (scripted triggers followed) — `Ethics and Civics Classic:common/buildings/ethic_civic_buildings.txt:122`
> >   - Interaction: Provided through **Neo-Colosseum** (+0.01 jobs)
> >   - Condition: (([[Civics/civic_slaver_guilds|Slaver Guilds]] **or** Heirs of the Khan **or** Valid Civic: [[Civics/PrimPlayer_civic_heirs_of_the_khan|Heirs of the Khan]] **or** [[Civics/civic_heirs_of_the_khan|Heirs of the Khan]] **or** [[Civics/civic_barbaric_despoilers|Barbaric Despoilers]] **or** [[Civics/civic_barbaric_despoilers_corporate|Barbaric Despoilers]] **or** Civic: [[Civics/PrimPlayer_civic_barbaric_despoilers_khan|The Great Khan's Plan]] **or** [[Civics/civic_barbaric_despoilers_khan|The Great Khan's Plan]] **or** [[Civics/civic_divine_order|Caste System]]) **and** (Has Upgraded Capital condition **or** (Regional Capitals **or** Continental Array **or** Continental Nexus)) **and** (Slave Processing Facility **or** ([[Civics/civic_barbaric_despoilers|Barbaric Despoilers]] **or** [[Civics/civic_barbaric_despoilers_corporate|Barbaric Despoilers]] **or** Civic: [[Civics/PrimPlayer_civic_barbaric_despoilers_khan|The Great Khan's Plan]] **or** [[Civics/civic_barbaric_despoilers_khan|The Great Khan's Plan]])))
> > - **[[Civics/civic_slaver_guilds|Slaver Guilds]] → [[Jobs/gladiator|Gladiator]] · provides jobs through a structure** (`derived`) — structure availability in `building_colosseum` (scripted triggers followed) — `Ethics and Civics Classic:common/buildings/ethic_civic_buildings.txt:106`
> >   - Interaction: Provided through **Neo-Colosseum** (+0.1 jobs)
> >   - Condition: (([[Civics/civic_slaver_guilds|Slaver Guilds]] **or** Heirs of the Khan **or** Valid Civic: [[Civics/PrimPlayer_civic_heirs_of_the_khan|Heirs of the Khan]] **or** [[Civics/civic_heirs_of_the_khan|Heirs of the Khan]] **or** [[Civics/civic_barbaric_despoilers|Barbaric Despoilers]] **or** [[Civics/civic_barbaric_despoilers_corporate|Barbaric Despoilers]] **or** Civic: [[Civics/PrimPlayer_civic_barbaric_despoilers_khan|The Great Khan's Plan]] **or** [[Civics/civic_barbaric_despoilers_khan|The Great Khan's Plan]] **or** [[Civics/civic_divine_order|Caste System]]) **and** (Has Upgraded Capital condition **or** (Regional Capitals **or** Continental Array **or** Continental Nexus)) **and** (Slave Processing Facility **or** ([[Civics/civic_barbaric_despoilers|Barbaric Despoilers]] **or** [[Civics/civic_barbaric_despoilers_corporate|Barbaric Despoilers]] **or** Civic: [[Civics/PrimPlayer_civic_barbaric_despoilers_khan|The Great Khan's Plan]] **or** [[Civics/civic_barbaric_despoilers_khan|The Great Khan's Plan]])))

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
