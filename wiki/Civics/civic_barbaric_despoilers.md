---
entity_type: "civic"
game_id: "civic_barbaric_despoilers"
name: "Barbaric Despoilers"
aliases:
  - "Barbaric Despoilers"
source_type: "vanilla-override"
job_count: 3
job_variant_count: 0
council_position_count: 1
cover: "[[Assets/Icons/Civics/civic_barbaric_despoilers.png]]"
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

![[Assets/Icons/Civics/civic_barbaric_despoilers.png|112]]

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

### Scripted modifiers

- **Slave Bonus Workforce:** +10%
- **Refugee Attraction:** -10%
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

- **Ethics:** not Gestalt Consciousness
- **Authority:** not Corporate
- **Civics:** not [[Civics/civic_barbaric_despoilers_khan|The Great Khan's Plan]]
- **Origin:** not Your Ladder To The Sky

### Selection requirements

- **Ethics**
  - **All of the following must be true:**
    - **One of the following must be true:**
      - Fanatic Militarist
      - Militarist
    - **One of the following must be true:**
      - Fanatic Authoritarian
      - Authoritarian
      - Fanatic Xenophobe
      - Xenophobe
    - **None of the following may be true:**
      - Xenophile
      - Fanatic Xenophile
- **Civics**
  - **None of the following may be true:**
    - [[Civics/civic_fanatic_purifiers|Fanatic Purifiers]]
    - [[Civics/civic_scorched_earth|Scorched World Heralds]]
    - [[Civics/civic_slaver_guilds|Slaver Guilds]]
    - [[Civics/civic_indentured_assets|Indentured Assets]]
- **Origin**
  - **None of the following may be true:**
    - Common Ground
    - Your Ladder To The Sky

## Council position

### Raid Planner

**Eligible leaders:** Commander

**Per Councilor level**

- **Ship Orbital Bombardment:** +2%

_Source: `vanilla:common/governments/councilors/00_councilors.txt:486-498`_

## Alternate versions

- [[Civics/civic_slaver_guilds|Slaver Guilds]]

> [!info]- Technical details and source
> **Game ID:** `civic_barbaric_despoilers`
>
> **Classification:** Vanilla Override
>
> **Effective source:** `Ethics and Civics Classic:common/governments/civics/EaC_civics.txt:2573-2661`
>
> **Definitions in the playset:** 2 (the file that loads last wins)
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_barbaric_despoilers|Barbaric Despoilers]] → [[Jobs/corrupt_gladiator|Corrupt Gladiator]] · provides jobs through a structure** (`derived`) — structure availability in `building_fighting_pit` (scripted triggers followed) — `Ethics and Civics Classic:common/buildings/ethic_branch_office_buildings.txt:5373`; structure availability in `building_fighting_pit` (scripted triggers followed) — `Ethics and Civics Classic:common/buildings/ethic_branch_office_buildings.txt:5388`
> >   - Interaction: Provided through **Fighting Pit** (+100 jobs)
> >   - Condition: (Branch Office **and** (Illegal Criminal condition **and** ((Policy Flag: Allowed **and** Militarist condition) **or** Barbaric Despoiler condition)) **and** Megacorp condition **and** Policy Flag: Allowed **and** Militarist condition)
> > - **[[Civics/civic_barbaric_despoilers|Barbaric Despoilers]] → [[Jobs/criminal|Criminal]] · provides jobs through a structure** (`derived`) — structure availability in `building_fighting_pit` (scripted triggers followed) — `Ethics and Civics Classic:common/buildings/ethic_branch_office_buildings.txt:5374`
> >   - Interaction: Provided through **Fighting Pit** (+100 jobs)
> >   - Condition: (Branch Office **and** (Illegal Criminal condition **and** ((Policy Flag: Allowed **and** Militarist condition) **or** Barbaric Despoiler condition)) **and** Megacorp condition **and** Policy Flag: Allowed **and** Militarist condition)
> > - **[[Civics/civic_barbaric_despoilers|Barbaric Despoilers]] → [[Jobs/gladiator|Gladiator]] · provides jobs through a structure** (`derived`) — structure availability in `building_colosseum` (scripted triggers followed) — `Ethics and Civics Classic:common/buildings/ethic_civic_buildings.txt:122`
> >   - Interaction: Provided through **Neo-Colosseum** (+0.01 jobs)
> >   - Condition: (([[Civics/civic_slaver_guilds|Slaver Guilds]] **or** Heirs of the Khan **or** Valid Civic: [[Civics/PrimPlayer_civic_heirs_of_the_khan|Heirs of the Khan]] **or** [[Civics/civic_heirs_of_the_khan|Heirs of the Khan]] **or** [[Civics/civic_barbaric_despoilers|Barbaric Despoilers]] **or** [[Civics/civic_barbaric_despoilers_corporate|Barbaric Despoilers]] **or** Civic: [[Civics/PrimPlayer_civic_barbaric_despoilers_khan|The Great Khan's Plan]] **or** [[Civics/civic_barbaric_despoilers_khan|The Great Khan's Plan]] **or** [[Civics/civic_divine_order|Caste System]]) **and** (Has Upgraded Capital condition **or** (Regional Capitals **or** Continental Array **or** Continental Nexus)) **and** (Slave Processing Facility **or** ([[Civics/civic_barbaric_despoilers|Barbaric Despoilers]] **or** [[Civics/civic_barbaric_despoilers_corporate|Barbaric Despoilers]] **or** Civic: [[Civics/PrimPlayer_civic_barbaric_despoilers_khan|The Great Khan's Plan]] **or** [[Civics/civic_barbaric_despoilers_khan|The Great Khan's Plan]])))
> > - **[[Civics/civic_barbaric_despoilers|Barbaric Despoilers]] → [[Jobs/gladiator|Gladiator]] · provides jobs through a structure** (`derived`) — structure availability in `building_colosseum` (scripted triggers followed) — `Ethics and Civics Classic:common/buildings/ethic_civic_buildings.txt:106`
> >   - Interaction: Provided through **Neo-Colosseum** (+0.1 jobs)
> >   - Condition: (([[Civics/civic_slaver_guilds|Slaver Guilds]] **or** Heirs of the Khan **or** Valid Civic: [[Civics/PrimPlayer_civic_heirs_of_the_khan|Heirs of the Khan]] **or** [[Civics/civic_heirs_of_the_khan|Heirs of the Khan]] **or** [[Civics/civic_barbaric_despoilers|Barbaric Despoilers]] **or** [[Civics/civic_barbaric_despoilers_corporate|Barbaric Despoilers]] **or** Civic: [[Civics/PrimPlayer_civic_barbaric_despoilers_khan|The Great Khan's Plan]] **or** [[Civics/civic_barbaric_despoilers_khan|The Great Khan's Plan]] **or** [[Civics/civic_divine_order|Caste System]]) **and** (Has Upgraded Capital condition **or** (Regional Capitals **or** Continental Array **or** Continental Nexus)) **and** (Slave Processing Facility **or** ([[Civics/civic_barbaric_despoilers|Barbaric Despoilers]] **or** [[Civics/civic_barbaric_despoilers_corporate|Barbaric Despoilers]] **or** Civic: [[Civics/PrimPlayer_civic_barbaric_despoilers_khan|The Great Khan's Plan]] **or** [[Civics/civic_barbaric_despoilers_khan|The Great Khan's Plan]])))

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
