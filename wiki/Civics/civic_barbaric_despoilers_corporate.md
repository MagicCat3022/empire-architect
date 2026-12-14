---
entity_type: "civic"
game_id: "civic_barbaric_despoilers_corporate"
name: "Barbaric Despoilers"
aliases:
  - "Barbaric Despoilers"
  - "Barbaric Despoilers Corporate"
source_type: "mod-new"
job_count: 3
job_variant_count: 0
council_position_count: 1
cover: "[[Assets/Icons/Civics/civic_barbaric_despoilers_corporate.png]]"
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

# Barbaric Despoilers

![[Assets/Icons/Civics/civic_barbaric_despoilers_corporate.png|112]]

> [!summary] At a glance
> This society holds few things sacred. To fight is to live, and the strongest may seize whatever they covet. As a consequence of this philosophy, slavery is commonplace. A thrall's only way to freedom is gladiatorial combat.

## Civic effects

- Unlocks Special Story if paired with Clone Army Origin.

- Has the 'Despoliation' casus belli on all other empires.
- Unlocks the Raiding bombardment stance, which in turn allows us to abduct pops from besieged planets and resettle them to our own worlds.
- Can use Subjugate casus belli to vassalize others as Satrapy States.

- Available Holdings: Vigil Command on Satrapy subjects.

- Allows construction of the planetary unique Neo-Colosseum, which adds Gladiator Jobs.
- Gladiators produce some Trade and Amenities, and increase local Army Damage.
- The Neo-Colosseum Corporate Building generates additional Trade and adds +200 Trader jobs to our Capital.

### Scripted modifiers

- **Subject Power Penalty:** -5%
- **Slave Bonus Workforce:** +10%
- **Pop Enslaved:** +10%
- **Attunement The Eater Of Worlds:** `@civic_attunement1`

## Job interactions

### [[Jobs/corrupt_gladiator|Corrupt Gladiator]]

- Provided through **Fighting Pit** (+100 jobs)

### [[Jobs/criminal|Criminal]]

- Provided through **Fighting Pit** (+100 jobs)

### [[Jobs/gladiator|Gladiator]]

- Provided through **Neo-Colosseum** (+0.01 jobs)
- Provided through **Neo-Colosseum** (+0.1 jobs)

## Requirements

### Empire availability

- **One of the following must be true:**
  - Corporate
  - [[Civics/civic_galactic_sovereign_megacorp|Corporate Sovereign]]
- **Civics:** not [[Civics/civic_barbaric_despoilers_khan|The Great Khan's Plan]]
- **Origin:** not Your Ladder To The Sky

### Selection requirements

- **Ethics**
  - **All of the following must be true:**
    - **One of the following must be true:**
      - Fanatic Militarist
      - Militarist
    - **One of the following must be true:**
      - Competitive
      - Fanatic Competitive
    - **One of the following must be true:**
      - Fanatic Authoritarian
      - Authoritarian
      - Fanatic Xenophobe
      - Xenophobe
    - not Xenophile
- **Civics**
  - **All of the following must be true:**
    - **One of the following must be true:**
      - [[Civics/civic_military_dictatorship_corporate|Pirate Lord]]
      - [[Civics/civic_criminal_heritage|Criminal Heritage]]
      - [[Civics/civic_ruthless_competition|Ruthless Competition]]
    - **None of the following may be true:**
      - [[Civics/civic_fanatic_purifiers|Fanatic Purifiers]]
      - [[Civics/civic_scorched_earth|Scorched World Heralds]]
      - [[Civics/civic_indentured_assets|Indentured Assets]]
      - [[Civics/civic_heirs_of_the_khan|Heirs of the Khan]]
- **Origin**
  - **None of the following may be true:**
    - Common Ground
    - Your Ladder To The Sky

## Council position

### Labor Intendant

**Eligible leaders:** Commander

**Per Councilor level**

- **Empire Size Pops:** `@councilor_barbaric_despoilers_empire_size_value`

_Source: [`common/governments/councilors/00_ethics_rebuild_councilors.txt:1136-1149`](../../common/governments/councilors/00_ethics_rebuild_councilors.txt)_

## Alternate versions

- [[Civics/civic_indentured_assets|Indentured Assets]]

> [!info]- Technical details and source
> **Game ID:** `civic_barbaric_despoilers_corporate`
>
> **Classification:** Mod New
>
> **Effective source:** [`common/governments/civics/EaC_civics.txt:9102-9204`](../../common/governments/civics/EaC_civics.txt)
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_barbaric_despoilers_corporate|Barbaric Despoilers]] → [[Jobs/corrupt_gladiator|Corrupt Gladiator]] · provides jobs through a structure** (`derived`) — structure availability in `building_fighting_pit` (scripted triggers followed) — [`common/buildings/ethic_branch_office_buildings.txt:5373`](../../common/buildings/ethic_branch_office_buildings.txt); structure availability in `building_fighting_pit` (scripted triggers followed) — [`common/buildings/ethic_branch_office_buildings.txt:5388`](../../common/buildings/ethic_branch_office_buildings.txt)
> >   - Interaction: Provided through **Fighting Pit** (+100 jobs)
> >   - Condition: ((Branch Office **and** (Illegal Criminal condition **and** ((Policy Flag: Allowed **and** Militarist condition) **or** Barbaric Despoiler condition))) **and** (Megacorp condition **and** Policy Flag: Allowed **and** Militarist condition))
> > - **[[Civics/civic_barbaric_despoilers_corporate|Barbaric Despoilers]] → [[Jobs/criminal|Criminal]] · provides jobs through a structure** (`derived`) — structure availability in `building_fighting_pit` (scripted triggers followed) — [`common/buildings/ethic_branch_office_buildings.txt:5374`](../../common/buildings/ethic_branch_office_buildings.txt)
> >   - Interaction: Provided through **Fighting Pit** (+100 jobs)
> >   - Condition: ((Branch Office **and** (Illegal Criminal condition **and** ((Policy Flag: Allowed **and** Militarist condition) **or** Barbaric Despoiler condition))) **and** (Megacorp condition **and** Policy Flag: Allowed **and** Militarist condition))
> > - **[[Civics/civic_barbaric_despoilers_corporate|Barbaric Despoilers]] → [[Jobs/gladiator|Gladiator]] · provides jobs through a structure** (`derived`) — structure availability in `building_colosseum` (scripted triggers followed) — [`common/buildings/ethic_civic_buildings.txt:122`](../../common/buildings/ethic_civic_buildings.txt)
> >   - Interaction: Provided through **Neo-Colosseum** (+0.01 jobs)
> >   - Condition: (([[Civics/civic_slaver_guilds|Slaver Guilds]] **or** Heirs of the Khan **or** Valid Civic: [[Civics/PrimPlayer_civic_heirs_of_the_khan|Heirs of the Khan]] **or** [[Civics/civic_heirs_of_the_khan|Heirs of the Khan]] **or** [[Civics/civic_barbaric_despoilers|Barbaric Despoilers]] **or** [[Civics/civic_barbaric_despoilers_corporate|Barbaric Despoilers]] **or** Civic: [[Civics/PrimPlayer_civic_barbaric_despoilers_khan|The Great Khan's Plan]] **or** [[Civics/civic_barbaric_despoilers_khan|The Great Khan's Plan]] **or** [[Civics/civic_divine_order|Caste System]]) **and** ((Has Upgraded Capital condition **or** (Regional Capitals **or** Continental Array **or** Continental Nexus)) **and** (Slave Processing Facility **or** ([[Civics/civic_barbaric_despoilers|Barbaric Despoilers]] **or** [[Civics/civic_barbaric_despoilers_corporate|Barbaric Despoilers]] **or** Civic: [[Civics/PrimPlayer_civic_barbaric_despoilers_khan|The Great Khan's Plan]] **or** [[Civics/civic_barbaric_despoilers_khan|The Great Khan's Plan]]))))
> > - **[[Civics/civic_barbaric_despoilers_corporate|Barbaric Despoilers]] → [[Jobs/gladiator|Gladiator]] · provides jobs through a structure** (`derived`) — structure availability in `building_colosseum` (scripted triggers followed) — [`common/buildings/ethic_civic_buildings.txt:106`](../../common/buildings/ethic_civic_buildings.txt)
> >   - Interaction: Provided through **Neo-Colosseum** (+0.1 jobs)
> >   - Condition: (([[Civics/civic_slaver_guilds|Slaver Guilds]] **or** Heirs of the Khan **or** Valid Civic: [[Civics/PrimPlayer_civic_heirs_of_the_khan|Heirs of the Khan]] **or** [[Civics/civic_heirs_of_the_khan|Heirs of the Khan]] **or** [[Civics/civic_barbaric_despoilers|Barbaric Despoilers]] **or** [[Civics/civic_barbaric_despoilers_corporate|Barbaric Despoilers]] **or** Civic: [[Civics/PrimPlayer_civic_barbaric_despoilers_khan|The Great Khan's Plan]] **or** [[Civics/civic_barbaric_despoilers_khan|The Great Khan's Plan]] **or** [[Civics/civic_divine_order|Caste System]]) **and** ((Has Upgraded Capital condition **or** (Regional Capitals **or** Continental Array **or** Continental Nexus)) **and** (Slave Processing Facility **or** ([[Civics/civic_barbaric_despoilers|Barbaric Despoilers]] **or** [[Civics/civic_barbaric_despoilers_corporate|Barbaric Despoilers]] **or** Civic: [[Civics/PrimPlayer_civic_barbaric_despoilers_khan|The Great Khan's Plan]] **or** [[Civics/civic_barbaric_despoilers_khan|The Great Khan's Plan]]))))

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
