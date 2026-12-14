---
entity_type: "job"
game_id: "gladiator"
name: "Gladiator"
aliases:
  - "Gladiator"
source_type: "mod-new"
category: "worker"
related_civic_count: 19
variant_count: 7
cover: "[[Assets/Icons/Jobs/gladiator.png]]"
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

# Gladiator

![[Assets/Icons/Jobs/gladiator.png|112]]

> [!summary] Worker job
> Usually an enslaved individual, who serves as an armed combatant to entertain people by fighting in the arena. During war they join the armed forces.
>
> !

## Job effects

[[Jobs/gladiator|Gladiators]] increase Amenities, Naval Cap and produce Defense Armies and Militarist attraction.

### Resources

| | Resource | Amount |
|---|---|---:|
| Produces | Trade | +0.25 |
| Upkeep | Alloys | 0.25 |

> [!example]- Conditional production and upkeep (5)
> - **Produces +0.25 Unity** — when [[Civics/civic_martial_brotherhood|Martial Brotherhood]]
> - **Produces +0.25 Physics Research** — when Soldier Is Necromancer
> - **Produces +0.25 Society Research** — when Soldier Is Necromancer
> - **Produces +0.25 Trade** — when Soldier Is Mercenary
> - **Produces +0.25 Unity** — when Soldier Is Templar

### Planet and empire effects

- **Planet** — always
  - **Defense Armies:** +0.25
  - **Amenities:** +100 _(scales with Job Amenities modifiers)_
- **Empire** — always
  - **Naval Cap:** +0.25

- **Planet** — when not Gestalt
  - **Militarist Ethic Attraction:** +0.1%
- **Planet** — when (not Gestalt **and** Soldier Is Templar)
  - **Spiritualist Ethic Attraction:** +0.1%
- **Planet** — when (not Gestalt **and** (Soldier Is Mercenary **or** Soldier Is Pirate))
  - **Capitalism Ethic Attraction:** +0.1%

## Related civics

> [!info]- Conditional civic interactions (11)
> - [[Civics/civic_corporate_hired_guns|Asset Protection Specialists]]
>   - Planet effects — Capitalism Ethic Attraction: +0.1% — when not Gestalt **and** (Mercenary condition **or** Pirate condition)
>   - Produces +0.25 Trade — when Mercenary condition
> - [[Civics/civic_crusader_spirit|Crusader Spirit]]
>   - Planet effects — Spiritualist Ethic Attraction: +0.1% — when not Gestalt **and** Templar condition
>   - Produces +0.25 Unity — when Templar condition
> - [[Civics/civic_hired_guns|Hired Guns]]
>   - Planet effects — Capitalism Ethic Attraction: +0.1% — when not Gestalt **and** (Mercenary condition **or** Pirate condition)
>   - Produces +0.25 Trade — when Mercenary condition
> - [[Civics/civic_crusader_spirit_corporate|Letters of Marque]] — Planet effects — Capitalism Ethic Attraction: +0.1% — when not Gestalt **and** (Mercenary condition **or** Pirate condition)
> - [[Civics/civic_martial_brotherhood|Martial Brotherhood]] — Produces +0.25 Unity
> - [[Civics/civic_defenders_faith|Militant Zealots]]
>   - Planet effects — Spiritualist Ethic Attraction: +0.1% — when not Gestalt **and** Templar condition
>   - Produces +0.25 Unity — when Templar condition
> - [[Civics/civic_pirate_mercenary_enclave|Pirate Enclave]] — Planet effects — Capitalism Ethic Attraction: +0.1% — when not Gestalt **and** (Mercenary condition **or** Pirate condition)
> - [[Civics/civic_private_militaries|Private Militaries]]
>   - Planet effects — Capitalism Ethic Attraction: +0.1% — when not Gestalt **and** (Mercenary condition **or** Pirate condition)
>   - Produces +0.25 Trade — when Mercenary condition
> - [[Civics/civic_private_military_companies|Private Military Companies]]
>   - Planet effects — Capitalism Ethic Attraction: +0.1% — when not Gestalt **and** (Mercenary condition **or** Pirate condition)
>   - Produces +0.25 Trade — when Mercenary condition
> - [[Civics/civic_reanimated_armies|Reanimators]] — Produces +0.25 Physics Research; Produces +0.25 Society Research — when Necromancer condition
> - [[Civics/civic_void_reavers|Void Reavers]] — Planet effects — Capitalism Ethic Attraction: +0.1% — when not Gestalt **and** (Mercenary condition **or** Pirate condition)

> [!info]- Structure-mediated interactions (7)
> - [[Civics/civic_barbaric_despoilers|Barbaric Despoilers]]
>   - Provided through **Neo-Colosseum** (+0.01 jobs)
>   - Provided through **Neo-Colosseum** (+0.1 jobs)
> - [[Civics/civic_barbaric_despoilers_corporate|Barbaric Despoilers]]
>   - Provided through **Neo-Colosseum** (+0.01 jobs)
>   - Provided through **Neo-Colosseum** (+0.1 jobs)
> - [[Civics/civic_divine_order|Caste System]]
>   - Provided through **Neo-Colosseum** (+0.01 jobs)
>   - Provided through **Neo-Colosseum** (+0.1 jobs)
> - [[Civics/civic_galactic_sovereign_megacorp|Corporate Sovereign]]
>   - Provided through **Neo-Colosseum** (+100 jobs)
>   - Provided through **Neo-Colosseum** (+200 jobs)
> - [[Civics/civic_heirs_of_the_khan|Heirs of the Khan]]
>   - Provided through **Neo-Colosseum** (+0.01 jobs)
>   - Provided through **Neo-Colosseum** (+0.1 jobs)
> - [[Civics/civic_slaver_guilds|Slaver Guilds]]
>   - Provided through **Neo-Colosseum** (+0.01 jobs)
>   - Provided through **Neo-Colosseum** (+0.1 jobs)
> - [[Civics/civic_barbaric_despoilers_khan|The Great Khan's Plan]]
>   - Provided through **Neo-Colosseum** (+0.01 jobs)
>   - Provided through **Neo-Colosseum** (+0.1 jobs)

> [!info]- Description-only references (1)
> - [[Civics/PrimPlayer_civic_barbaric_despoilers_khan|The Great Khan's Plan]] — Mentions the job

## Job variants

- [[Jobs/Variants/gladiator--death_seller|Death Seller]] — replaces Gladiator when (Necromancer condition **and** Mercenary condition)
- [[Jobs/Variants/gladiator--gladiator_mercenary|Gladiator Mercenary]] — replaces Gladiator when (not Gestalt **and** ([[Civics/civic_private_militaries|Private Militaries]] **or** [[Civics/civic_private_military_companies|Private Military Companies]] **or** [[Civics/civic_hired_guns|Hired Guns]] **or** [[Civics/civic_corporate_hired_guns|Asset Protection Specialists]]))
- [[Jobs/Variants/gladiator--holy_gladiator|Holy Gladiator]] — replaces Gladiator when ([[Civics/civic_defenders_faith|Militant Zealots]] **or** [[Civics/civic_crusader_spirit|Crusader Spirit]])
- [[Jobs/Variants/gladiator--independent_paladin|Independent Paladins]] — replaces Gladiator when (Mercenary condition **and** Templar condition)
- [[Jobs/Variants/gladiator--red_death_knight|Red Death Knight]] — replaces Gladiator when (Necromancer condition **and** Templar condition)
- [[Jobs/Variants/gladiator--undead_gladiator|Undead Gladiator]] — replaces Gladiator when [[Civics/civic_reanimated_armies|Reanimators]]
- [[Jobs/Variants/gladiator--yellow_death_knight|Yellow Death Knight]] — replaces Gladiator when (Necromancer condition **and** Mercenary condition **and** Templar condition)

## Eligibility

- Battle Thrall Job Check

> [!info]- Technical details and source
> **Game ID:** `gladiator`
>
> **Classification:** Mod New
>
> **Effective source:** [`common/pop_jobs/ethic_rebuild_jobs.txt:3593-3812`](../../common/pop_jobs/ethic_rebuild_jobs.txt)
>
> > [!info]- Relationship evidence
> > - **[[Civics/PrimPlayer_civic_barbaric_despoilers_khan|The Great Khan's Plan]] → [[Jobs/gladiator|Gladiator]] · mentions the job** (`textual`) — localization `civic_tooltip_barbaric_despoilers_PrimPlayer_effects` — [`localisation/english/replace/ethic_rebuild_l_english.yml:4137`](../../localisation/english/replace/ethic_rebuild_l_english.yml)
> >   - Interaction: Mentions the job
> > - **6 civics → [[Jobs/gladiator|Gladiator]] · provides jobs through a structure** (`derived`) — structure availability in `building_colosseum` (scripted triggers followed) — [`common/buildings/ethic_civic_buildings.txt:122`](../../common/buildings/ethic_civic_buildings.txt)
> >   - Civics: [[Civics/civic_barbaric_despoilers|Barbaric Despoilers]], [[Civics/civic_barbaric_despoilers_corporate|Barbaric Despoilers]], [[Civics/civic_divine_order|Caste System]], [[Civics/civic_heirs_of_the_khan|Heirs of the Khan]], [[Civics/civic_slaver_guilds|Slaver Guilds]], [[Civics/civic_barbaric_despoilers_khan|The Great Khan's Plan]]
> >   - Interaction: Provided through **Neo-Colosseum** (+0.01 jobs)
> >   - Condition: (([[Civics/civic_slaver_guilds|Slaver Guilds]] **or** Heirs of the Khan **or** Valid Civic: [[Civics/PrimPlayer_civic_heirs_of_the_khan|Heirs of the Khan]] **or** [[Civics/civic_heirs_of_the_khan|Heirs of the Khan]] **or** [[Civics/civic_barbaric_despoilers|Barbaric Despoilers]] **or** [[Civics/civic_barbaric_despoilers_corporate|Barbaric Despoilers]] **or** Civic: [[Civics/PrimPlayer_civic_barbaric_despoilers_khan|The Great Khan's Plan]] **or** [[Civics/civic_barbaric_despoilers_khan|The Great Khan's Plan]] **or** [[Civics/civic_divine_order|Caste System]]) **and** ((Has Upgraded Capital condition **or** (Regional Capitals **or** Continental Array **or** Continental Nexus)) **and** (Slave Processing Facility **or** ([[Civics/civic_barbaric_despoilers|Barbaric Despoilers]] **or** [[Civics/civic_barbaric_despoilers_corporate|Barbaric Despoilers]] **or** Civic: [[Civics/PrimPlayer_civic_barbaric_despoilers_khan|The Great Khan's Plan]] **or** [[Civics/civic_barbaric_despoilers_khan|The Great Khan's Plan]]))))
> > - **6 civics → [[Jobs/gladiator|Gladiator]] · provides jobs through a structure** (`derived`) — structure availability in `building_colosseum` (scripted triggers followed) — [`common/buildings/ethic_civic_buildings.txt:106`](../../common/buildings/ethic_civic_buildings.txt)
> >   - Civics: [[Civics/civic_barbaric_despoilers|Barbaric Despoilers]], [[Civics/civic_barbaric_despoilers_corporate|Barbaric Despoilers]], [[Civics/civic_divine_order|Caste System]], [[Civics/civic_heirs_of_the_khan|Heirs of the Khan]], [[Civics/civic_slaver_guilds|Slaver Guilds]], [[Civics/civic_barbaric_despoilers_khan|The Great Khan's Plan]]
> >   - Interaction: Provided through **Neo-Colosseum** (+0.1 jobs)
> >   - Condition: (([[Civics/civic_slaver_guilds|Slaver Guilds]] **or** Heirs of the Khan **or** Valid Civic: [[Civics/PrimPlayer_civic_heirs_of_the_khan|Heirs of the Khan]] **or** [[Civics/civic_heirs_of_the_khan|Heirs of the Khan]] **or** [[Civics/civic_barbaric_despoilers|Barbaric Despoilers]] **or** [[Civics/civic_barbaric_despoilers_corporate|Barbaric Despoilers]] **or** Civic: [[Civics/PrimPlayer_civic_barbaric_despoilers_khan|The Great Khan's Plan]] **or** [[Civics/civic_barbaric_despoilers_khan|The Great Khan's Plan]] **or** [[Civics/civic_divine_order|Caste System]]) **and** ((Has Upgraded Capital condition **or** (Regional Capitals **or** Continental Array **or** Continental Nexus)) **and** (Slave Processing Facility **or** ([[Civics/civic_barbaric_despoilers|Barbaric Despoilers]] **or** [[Civics/civic_barbaric_despoilers_corporate|Barbaric Despoilers]] **or** Civic: [[Civics/PrimPlayer_civic_barbaric_despoilers_khan|The Great Khan's Plan]] **or** [[Civics/civic_barbaric_despoilers_khan|The Great Khan's Plan]]))))
> > - **7 civics → [[Jobs/gladiator|Gladiator]] · changes output or upkeep** (`exact`) — conditional job block `triggered_planet_modifier` via `is_pirate_empire`, `soldier_is_mercenary`, `soldier_is_pirate` — [`common/pop_jobs/ethic_rebuild_jobs.txt:3752-3761`](../../common/pop_jobs/ethic_rebuild_jobs.txt)
> >   - Civics: [[Civics/civic_corporate_hired_guns|Asset Protection Specialists]], [[Civics/civic_hired_guns|Hired Guns]], [[Civics/civic_crusader_spirit_corporate|Letters of Marque]], [[Civics/civic_pirate_mercenary_enclave|Pirate Enclave]], [[Civics/civic_private_militaries|Private Militaries]], [[Civics/civic_private_military_companies|Private Military Companies]]
> >   - Civics continued: [[Civics/civic_void_reavers|Void Reavers]]
> >   - Interaction: Planet effects — Capitalism Ethic Attraction: +0.1% — when not Gestalt **and** (Mercenary condition **or** Pirate condition)
> >   - Condition: (not Gestalt **and** (Mercenary condition **or** Pirate condition))
> > - **4 civics → [[Jobs/gladiator|Gladiator]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` via `soldier_is_mercenary` — [`common/pop_jobs/ethic_rebuild_jobs.txt:3716-3721`](../../common/pop_jobs/ethic_rebuild_jobs.txt)
> >   - Civics: [[Civics/civic_corporate_hired_guns|Asset Protection Specialists]], [[Civics/civic_hired_guns|Hired Guns]], [[Civics/civic_private_militaries|Private Militaries]], [[Civics/civic_private_military_companies|Private Military Companies]]
> >   - Interaction: Produces +0.25 Trade — when Mercenary condition
> >   - Condition: Mercenary condition
> > - **[[Civics/civic_crusader_spirit|Crusader Spirit]] / [[Civics/civic_defenders_faith|Militant Zealots]] → [[Jobs/gladiator|Gladiator]] · changes output or upkeep** (`exact`) — conditional job block `triggered_planet_modifier` via `soldier_is_templar` — [`common/pop_jobs/ethic_rebuild_jobs.txt:3744-3750`](../../common/pop_jobs/ethic_rebuild_jobs.txt)
> >   - Interaction: Planet effects — Spiritualist Ethic Attraction: +0.1% — when not Gestalt **and** Templar condition
> >   - Condition: (not Gestalt **and** Templar condition)
> > - **[[Civics/civic_crusader_spirit|Crusader Spirit]] / [[Civics/civic_defenders_faith|Militant Zealots]] → [[Jobs/gladiator|Gladiator]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` via `soldier_is_templar` — [`common/pop_jobs/ethic_rebuild_jobs.txt:3722-3727`](../../common/pop_jobs/ethic_rebuild_jobs.txt)
> >   - Interaction: Produces +0.25 Unity — when Templar condition
> >   - Condition: Templar condition
> > - **[[Civics/civic_galactic_sovereign_megacorp|Corporate Sovereign]] → [[Jobs/gladiator|Gladiator]] · provides jobs through a structure** (`derived`) — structure availability in `building_colosseum_branch` (scripted triggers followed) — [`common/buildings/ethic_branch_office_buildings.txt:3032`](../../common/buildings/ethic_branch_office_buildings.txt)
> >   - Interaction: Provided through **Neo-Colosseum** (+100 jobs)
> >   - Condition: ((Branch Office **and** (Legit Or Legal Criminal condition **and** (Policy Flag: Allowed **and** Militarist condition))) **and** (Overlord: Prev.branch Office Owner **or** (Commercial Pact: Prev.owner **or** In Federation With: Prev.owner **or** Criminal Syndicate) **or** (Fail Text: Trade Pact **and** (Observation Outpost **and** Modifier: Trade Pact))) **and** (Megacorp condition **and** Policy Flag: Allowed **and** Militarist condition))
> > - **[[Civics/civic_galactic_sovereign_megacorp|Corporate Sovereign]] → [[Jobs/gladiator|Gladiator]] · provides jobs through a structure** (`derived`) — structure availability in `building_colosseum_branch` (scripted triggers followed) — [`common/buildings/ethic_branch_office_buildings.txt:3018`](../../common/buildings/ethic_branch_office_buildings.txt)
> >   - Interaction: Provided through **Neo-Colosseum** (+200 jobs)
> >   - Condition: ((Branch Office **and** (Legit Or Legal Criminal condition **and** (Policy Flag: Allowed **and** Militarist condition))) **and** (Overlord: Prev.branch Office Owner **or** (Commercial Pact: Prev.owner **or** In Federation With: Prev.owner **or** Criminal Syndicate) **or** (Fail Text: Trade Pact **and** (Observation Outpost **and** Modifier: Trade Pact))) **and** (Megacorp condition **and** Policy Flag: Allowed **and** Militarist condition))
> > - **[[Civics/civic_martial_brotherhood|Martial Brotherhood]] → [[Jobs/gladiator|Gladiator]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` — [`common/pop_jobs/ethic_rebuild_jobs.txt:3700-3708`](../../common/pop_jobs/ethic_rebuild_jobs.txt)
> >   - Interaction: Produces +0.25 Unity
> >   - Condition: [[Civics/civic_martial_brotherhood|Martial Brotherhood]]
> > - **[[Civics/civic_reanimated_armies|Reanimators]] → [[Jobs/gladiator|Gladiator]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` via `soldier_is_necromancer` — [`common/pop_jobs/ethic_rebuild_jobs.txt:3709-3715`](../../common/pop_jobs/ethic_rebuild_jobs.txt)
> >   - Interaction: Produces +0.25 Physics Research; Produces +0.25 Society Research — when Necromancer condition
> >   - Condition: Necromancer condition

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
