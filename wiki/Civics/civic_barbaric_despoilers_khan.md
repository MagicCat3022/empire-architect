---
entity_type: "civic"
game_id: "civic_barbaric_despoilers_khan"
name: "The Great Khan's Plan"
aliases:
  - "Barbaric Despoilers Khan"
  - "The Great Khan's Plan"
source_type: "mod-new"
job_count: 4
job_variant_count: 0
council_position_count: 2
cover: "[[Assets/Icons/Civics/civic_barbaric_despoilers_khan.png]]"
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

# The Great Khan's Plan

![[Assets/Icons/Civics/civic_barbaric_despoilers_khan.png|112]]

> [!summary] At a glance
> These barbaric clones were once battle thralls of a Great Khan eons ago. While their precursor khan is long dead, they still assiduously carryout this Great Khan's Plan.

## Civic effects

- Has the 'Despoliation' casus belli on all other empires.
- Unlocks the Raiding bombardment stance, which in turn allows us to abduct pops from besieged planets and resettle them to our own worlds.
- Has Subjugate casus belli to vassalize others as Satrapy States.
- Available Holdings: Vigil Command on Satrapy subjects.

- Allows construction of the planetary unique Neo-Colosseum, which adds Gladiator Jobs.
- Gladiators produce some Trade and Amenities, and increase local Army Damage.

Begins with a Special Story of Clone Army:
Start with a 30 Relic World as your Homeworld:
- Homeworld: Ancient Clone Vat: +2
- Species Traits: Clone Soldier
- Additional Starting Technologies:
  - ['concept_cloning', Cloning]
  - ['concept_gene_banks', Gene Banks]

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

> [!info]- Description-only job references (1)
> - [[Jobs/historical_curator|Historical Curator]]

## Requirements

### Empire availability

- **Civics:** [[Civics/civic_barbaric_despoilers_khan|The Great Khan's Plan]]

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
      - [[Civics/civic_defenders_faith|Militant Zealots]]
      - [[Civics/civic_warrior_culture|Warrior Culture]]
      - [[Civics/civic_nationalistic_zeal|Imperialism]]
    - **None of the following may be true:**
      - [[Civics/civic_fanatic_purifiers|Fanatic Purifiers]]
      - [[Civics/civic_scorched_earth|Scorched World Heralds]]
      - [[Civics/civic_slaver_guilds|Slaver Guilds]]
      - [[Civics/civic_indentured_assets|Indentured Assets]]
      - [[Civics/civic_barbaric_despoilers_corporate|Barbaric Despoilers]]
      - [[Civics/civic_scion_materialist|Scion of Materialism]]
      - [[Civics/civic_scion_spiritualist|Scion of Spiritualism]]
- **Origin**
  - **None of the following may be true:**
    - Common Ground
    - Scion
    - Your Ladder To The Sky

## Council position

### Interpreter of the Great Khan's Plan

**Eligible leaders:** Official

**Per Councilor level**

- **Militarist Ethic Attraction:** +4%
- **Spiritualist Ethic Attraction:** +4%
- **Unity Production:** +1%
- **Districts Unity Production:** +1%
- **Buildings Unity Production:** +1%

_Source: [`common/governments/councilors/00_ethics_rebuild_councilors.txt:1174-1196`](../../common/governments/councilors/00_ethics_rebuild_councilors.txt)_

### Warlord of the Great Khan's Plan

**Eligible leaders:** Commander

**Per Councilor level**

- **Army Starting Experience:** +25
- **Armies Upkeep:** -1.5%

_Source: [`common/governments/councilors/00_ethics_rebuild_councilors.txt:1213-1227`](../../common/governments/councilors/00_ethics_rebuild_councilors.txt)_

> [!info]- Technical details and source
> **Game ID:** `civic_barbaric_despoilers_khan`
>
> **Classification:** Mod New
>
> **Effective source:** [`common/governments/civics/EaC_civics.txt:9347-9473`](../../common/governments/civics/EaC_civics.txt)
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_barbaric_despoilers_khan|The Great Khan's Plan]] → [[Jobs/corrupt_gladiator|Corrupt Gladiator]] · provides jobs through a structure** (`derived`) — structure availability in `building_fighting_pit` (scripted triggers followed) — [`common/buildings/ethic_branch_office_buildings.txt:5373`](../../common/buildings/ethic_branch_office_buildings.txt); structure availability in `building_fighting_pit` (scripted triggers followed) — [`common/buildings/ethic_branch_office_buildings.txt:5388`](../../common/buildings/ethic_branch_office_buildings.txt)
> >   - Interaction: Provided through **Fighting Pit** (+100 jobs)
> >   - Condition: ((Branch Office **and** (Illegal Criminal condition **and** ((Policy Flag: Allowed **and** Militarist condition) **or** Barbaric Despoiler condition))) **and** (Megacorp condition **and** Policy Flag: Allowed **and** Militarist condition))
> > - **[[Civics/civic_barbaric_despoilers_khan|The Great Khan's Plan]] → [[Jobs/criminal|Criminal]] · provides jobs through a structure** (`derived`) — structure availability in `building_fighting_pit` (scripted triggers followed) — [`common/buildings/ethic_branch_office_buildings.txt:5374`](../../common/buildings/ethic_branch_office_buildings.txt)
> >   - Interaction: Provided through **Fighting Pit** (+100 jobs)
> >   - Condition: ((Branch Office **and** (Illegal Criminal condition **and** ((Policy Flag: Allowed **and** Militarist condition) **or** Barbaric Despoiler condition))) **and** (Megacorp condition **and** Policy Flag: Allowed **and** Militarist condition))
> > - **[[Civics/civic_barbaric_despoilers_khan|The Great Khan's Plan]] → [[Jobs/gladiator|Gladiator]] · provides jobs through a structure** (`derived`) — structure availability in `building_colosseum` (scripted triggers followed) — [`common/buildings/ethic_civic_buildings.txt:122`](../../common/buildings/ethic_civic_buildings.txt)
> >   - Interaction: Provided through **Neo-Colosseum** (+0.01 jobs)
> >   - Condition: (([[Civics/civic_slaver_guilds|Slaver Guilds]] **or** Heirs of the Khan **or** Valid Civic: [[Civics/PrimPlayer_civic_heirs_of_the_khan|Heirs of the Khan]] **or** [[Civics/civic_heirs_of_the_khan|Heirs of the Khan]] **or** [[Civics/civic_barbaric_despoilers|Barbaric Despoilers]] **or** [[Civics/civic_barbaric_despoilers_corporate|Barbaric Despoilers]] **or** Civic: [[Civics/PrimPlayer_civic_barbaric_despoilers_khan|The Great Khan's Plan]] **or** [[Civics/civic_barbaric_despoilers_khan|The Great Khan's Plan]] **or** [[Civics/civic_divine_order|Caste System]]) **and** ((Has Upgraded Capital condition **or** (Regional Capitals **or** Continental Array **or** Continental Nexus)) **and** (Slave Processing Facility **or** ([[Civics/civic_barbaric_despoilers|Barbaric Despoilers]] **or** [[Civics/civic_barbaric_despoilers_corporate|Barbaric Despoilers]] **or** Civic: [[Civics/PrimPlayer_civic_barbaric_despoilers_khan|The Great Khan's Plan]] **or** [[Civics/civic_barbaric_despoilers_khan|The Great Khan's Plan]]))))
> > - **[[Civics/civic_barbaric_despoilers_khan|The Great Khan's Plan]] → [[Jobs/gladiator|Gladiator]] · provides jobs through a structure** (`derived`) — structure availability in `building_colosseum` (scripted triggers followed) — [`common/buildings/ethic_civic_buildings.txt:106`](../../common/buildings/ethic_civic_buildings.txt)
> >   - Interaction: Provided through **Neo-Colosseum** (+0.1 jobs)
> >   - Condition: (([[Civics/civic_slaver_guilds|Slaver Guilds]] **or** Heirs of the Khan **or** Valid Civic: [[Civics/PrimPlayer_civic_heirs_of_the_khan|Heirs of the Khan]] **or** [[Civics/civic_heirs_of_the_khan|Heirs of the Khan]] **or** [[Civics/civic_barbaric_despoilers|Barbaric Despoilers]] **or** [[Civics/civic_barbaric_despoilers_corporate|Barbaric Despoilers]] **or** Civic: [[Civics/PrimPlayer_civic_barbaric_despoilers_khan|The Great Khan's Plan]] **or** [[Civics/civic_barbaric_despoilers_khan|The Great Khan's Plan]] **or** [[Civics/civic_divine_order|Caste System]]) **and** ((Has Upgraded Capital condition **or** (Regional Capitals **or** Continental Array **or** Continental Nexus)) **and** (Slave Processing Facility **or** ([[Civics/civic_barbaric_despoilers|Barbaric Despoilers]] **or** [[Civics/civic_barbaric_despoilers_corporate|Barbaric Despoilers]] **or** Civic: [[Civics/PrimPlayer_civic_barbaric_despoilers_khan|The Great Khan's Plan]] **or** [[Civics/civic_barbaric_despoilers_khan|The Great Khan's Plan]]))))
> > - **[[Civics/civic_barbaric_despoilers_khan|The Great Khan's Plan]] → [[Jobs/historical_curator|Historical Curator]] · mentions the job** (`textual`) — localization `civic_tooltip_barbaric_despoilers_PrimPlayer_effects` — [`localisation/english/replace/ethic_rebuild_l_english.yml:4137`](../../localisation/english/replace/ethic_rebuild_l_english.yml)
> >   - Interaction: Mentions the job

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
