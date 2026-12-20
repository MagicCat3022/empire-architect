---
entity_type: "job"
game_id: "farmer"
name: "Farmer"
aliases:
  - "Farmer"
source_type: "vanilla-override"
category: "worker"
related_civic_count: 16
variant_count: 5
cover: "[[Assets/Icons/Jobs/farmer.png]]"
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

# Farmer

![[Assets/Icons/Jobs/farmer.png|112]]

> [!summary] Worker job
> Farming looks mighty easy when your plow is a pencil and you're a thousand miles from the corn field.

## Job effects

Farmers produce Food

### Resources

| | Resource | Amount |
|---|---|---:|
| Produces | Food | +6 |

> [!example]- Conditional production and upkeep (10)
> - **Produces -1 Food** — when Robot Empire
> - **Produces +2 Trade** — when Farmer Is Angler
> - **Produces -1 Food** — when Modifier: Resort World
> - **Produces +1 Trade** — when Modifier: Resort World
> - **Produces +1 Unity** — when Modifier: Resort World
> - **Produces +2 Food** — when Farmer Is Titan Hunter
> - **Produces +8 Trade** — when Farmer Is Titan Hunter
> - **Produces +1 Alloys** — when Farmer Is Puddle Technician
> - **Produces @requisitorium_food_reduction Food** — when Carrier Flag: Has Produce Requisitorium
> - **Produces +1 Unity** — when [[Civics/civic_agrarian_idyll|Agrarian Idyll]]

### Planet and empire effects

- **Planet** — when ([[Civics/civic_agrarian_idyll|Agrarian Idyll]] **and** not [[Civics/civic_dystopian_society|Oppressive Autocracy]])
  - **Amenities:** +200 _(scales with Job Amenities modifiers)_
- **Planet** — when (Farmer Is Angler **and** Modifier: Resort World)
  - **Amenities:** -100 _(scales with Job Amenities modifiers)_

## Related civics

> [!info]- Conditional civic interactions (7)
> - [[Civics/civic_agrarian_idyll|Agrarian Idyll]]
>   - Multiplies Pop priority by 1.1; Pop priority scales with Job Amenities modifiers
>   - Planet effects — Amenities: +200 (scales with Job Amenities modifiers) — when not [[Civics/civic_dystopian_society|Oppressive Autocracy]]
>   - Produces +1 Unity
> - [[Civics/civic_anglers|Anglers]]
>   - Planet effects — Amenities: -100 (scales with Job Amenities modifiers) — when Angler condition **and** Modifier: Resort World
>   - Produces +2 Trade — when Angler condition
> - [[Civics/civic_tankbound_corporate|Corporate Thinktank]] — Automated Workforce: +100%
> - [[Civics/civic_machine_anglers|Marine Machines]]
>   - Planet effects — Amenities: -100 (scales with Job Amenities modifiers) — when Angler condition **and** Modifier: Resort World
>   - Produces +2 Trade — when Angler condition
> - [[Civics/civic_corporate_machine_anglers|Maritime Robotics]]
>   - Planet effects — Amenities: -100 (scales with Job Amenities modifiers) — when Angler condition **and** Modifier: Resort World
>   - Produces +2 Trade — when Angler condition
> - [[Civics/civic_tankbound|Tankbound]] — Automated Workforce: +100%
> - [[Civics/civic_corporate_anglers|Trawling Operations]]
>   - Planet effects — Amenities: -100 (scales with Job Amenities modifiers) — when Angler condition **and** Modifier: Resort World
>   - Produces +2 Trade — when Angler condition

> [!info]- Structure-mediated interactions (13)
> - [[Civics/civic_agrarian_idyll|Agrarian Idyll]] — Provided through **Coastal Hamlets** (-25 jobs)
> - [[Civics/civic_anglers|Anglers]]
>   - Provided through **Coastal Hamlets** (-25 jobs)
>   - Provided through **Aquaculture** (-25 jobs)
> - [[Civics/civic_criminal_heritage|Criminal Heritage]] — Provided through **Bio-Reprocessing Plants** (+100 jobs)
> - [[Civics/civic_harmonious_hierarchy|Harmonious Hierarchy]] — Provided through **Noble Estates** (+100 jobs)
> - [[Civics/civic_harmonious_hierarchy_corporate|Harmony Between Classes]] — Provided through **Noble Estates** (+100 jobs)
> - [[Civics/civic_heirs_of_the_khan|Heirs of the Khan]] — Provided through **Noble Estates** (+100 jobs)
> - [[Civics/civic_machine_anglers|Marine Machines]]
>   - Provided through **Coastal Hamlets** (-25 jobs)
>   - Provided through **Aquaculture** (-25 jobs)
> - [[Civics/civic_corporate_machine_anglers|Maritime Robotics]]
>   - Provided through **Coastal Hamlets** (-25 jobs)
>   - Provided through **Aquaculture** (-25 jobs)
> - [[Civics/civic_aristocratic_elite|Patrimonial Aristocracy]] — Provided through **Noble Estates** (+100 jobs)
> - [[Civics/civic_aristocratic_elite_corporate|Patrimonial Aristocracy]] — Provided through **Noble Estates** (+100 jobs)
> - [[Civics/civic_machine_servitor|Rogue Servitor]] — Provided through **Organic Sanctuary District** (+1 jobs)
> - [[Civics/civic_ruthless_competition|Ruthless Competition]] — Provided through **Bio-Reprocessing Plants** (+100 jobs)
> - [[Civics/civic_corporate_anglers|Trawling Operations]]
>   - Provided through **Coastal Hamlets** (-25 jobs)
>   - Provided through **Aquaculture** (-25 jobs)

> [!info]- Description-only references (1)
> - [[Civics/civic_environmentalist|Natural Heritage]] — Mentions the job

## Job variants

- [[Jobs/Variants/farmer--angler|Angler]] — replaces Farmer when (((Anglers Empire condition **and** Wet condition) **or** Giga Angler Jobs condition) **and** not Modifier: Resort World)
- [[Jobs/Variants/farmer--angler_tourist|Angler Tourist]] — replaces Farmer when (((Anglers Empire condition **and** Wet condition) **or** Giga Angler Jobs condition) **and** Modifier: Resort World)
- [[Jobs/Variants/farmer--gas_extractor|Gas Extractor]] — replaces Farmer when Has Any Exotic Gases Zone condition
- [[Jobs/Variants/farmer--puddle_technician|Puddle Technician]] — replaces Farmer when Deposit: Metallic Puddles
- [[Jobs/Variants/farmer--titan_hunter|Titan Hunter]] — replaces Farmer when (Modifier: Delicious Titans **or** Modifier: Delicious Titans)

## Eligibility

- **Owner:** not Gestalt

> [!info]- Technical details and source
> **Game ID:** `farmer`
>
> **Classification:** Vanilla Override
>
> **Effective source:** `Ethics and Civics Classic:common/pop_jobs/03_worker_jobs_EaC.txt:399-626`
>
> **Definitions in the playset:** 2 (the file that loads last wins)
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_agrarian_idyll|Agrarian Idyll]] → [[Jobs/farmer|Farmer]] · changes Pop priority** (`exact`) — conditional job block `weight.modifier` — `Ethics and Civics Classic:common/pop_jobs/03_worker_jobs_EaC.txt:582-585`; conditional job block `weight.modifier` — `Ethics and Civics Classic:common/pop_jobs/03_worker_jobs_EaC.txt:614-617`
> >   - Interaction: Multiplies Pop priority by 1.1; Pop priority scales with Job Amenities modifiers
> >   - Condition: [[Civics/civic_agrarian_idyll|Agrarian Idyll]]
> > - **[[Civics/civic_agrarian_idyll|Agrarian Idyll]] → [[Jobs/farmer|Farmer]] · changes output or upkeep** (`exact`) — conditional job block `triggered_planet_modifier` — `Ethics and Civics Classic:common/pop_jobs/03_worker_jobs_EaC.txt:553-564`
> >   - Interaction: Planet effects — Amenities: +200 (scales with Job Amenities modifiers) — when not [[Civics/civic_dystopian_society|Oppressive Autocracy]]
> >   - Condition: ([[Civics/civic_agrarian_idyll|Agrarian Idyll]] **and** not [[Civics/civic_dystopian_society|Oppressive Autocracy]])
> > - **[[Civics/civic_agrarian_idyll|Agrarian Idyll]] → [[Jobs/farmer|Farmer]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` — `Ethics and Civics Classic:common/pop_jobs/03_worker_jobs_EaC.txt:529-536`
> >   - Interaction: Produces +1 Unity
> >   - Condition: [[Civics/civic_agrarian_idyll|Agrarian Idyll]]
> > - **5 civics → [[Jobs/farmer|Farmer]] · provides jobs through a structure** (`derived`) — structure availability in `zone_agrarian_anglers` (scripted triggers followed) — `Ethics and Civics Classic:common/zones/ethic_rebuild_zones.txt:2040`
> >   - Civics: [[Civics/civic_agrarian_idyll|Agrarian Idyll]], [[Civics/civic_anglers|Anglers]], [[Civics/civic_machine_anglers|Marine Machines]], [[Civics/civic_corporate_machine_anglers|Maritime Robotics]], [[Civics/civic_corporate_anglers|Trawling Operations]]
> >   - Interaction: Provided through **Coastal Hamlets** (-25 jobs)
> >   - Condition: (([[Civics/civic_agrarian_idyll|Agrarian Idyll]] **and** Anglers Empire condition) **and** Wet condition)
> > - **4 civics → [[Jobs/farmer|Farmer]] · changes output or upkeep** (`exact`) — conditional job block `triggered_planet_modifier` via `farmer_is_angler_trigger`, `giga_angler_jobs_trigger`, `is_anglers_empire`, `is_wet` — `Ethics and Civics Classic:common/pop_jobs/03_worker_jobs_EaC.txt:567-575`
> >   - Civics: [[Civics/civic_anglers|Anglers]], [[Civics/civic_machine_anglers|Marine Machines]], [[Civics/civic_corporate_machine_anglers|Maritime Robotics]], [[Civics/civic_corporate_anglers|Trawling Operations]]
> >   - Interaction: Planet effects — Amenities: -100 (scales with Job Amenities modifiers) — when Angler condition **and** Modifier: Resort World
> >   - Condition: (Angler condition **and** Modifier: Resort World)
> > - **4 civics → [[Jobs/farmer|Farmer]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` via `farmer_is_angler_trigger`, `giga_angler_jobs_trigger`, `is_anglers_empire`, `is_wet` — `Ethics and Civics Classic:common/pop_jobs/03_worker_jobs_EaC.txt:488-495`
> >   - Civics: [[Civics/civic_anglers|Anglers]], [[Civics/civic_machine_anglers|Marine Machines]], [[Civics/civic_corporate_machine_anglers|Maritime Robotics]], [[Civics/civic_corporate_anglers|Trawling Operations]]
> >   - Interaction: Produces +2 Trade — when Angler condition
> >   - Condition: Angler condition
> > - **4 civics → [[Jobs/farmer|Farmer]] · provides jobs through a structure** (`derived`) — structure availability in `zone_anglers` (scripted triggers followed) — `Ethics and Civics Classic:common/zones/ethic_rebuild_zones.txt:1577`
> >   - Civics: [[Civics/civic_anglers|Anglers]], [[Civics/civic_machine_anglers|Marine Machines]], [[Civics/civic_corporate_machine_anglers|Maritime Robotics]], [[Civics/civic_corporate_anglers|Trawling Operations]]
> >   - Interaction: Provided through **Aquaculture** (-25 jobs)
> >   - Condition: ((Anglers Empire condition **or** Modifier: Ocean Paradise **or** Modifier: Ocean Paradise) **and** Wet condition)
> > - **5 civics → [[Jobs/farmer|Farmer]] · provides jobs through a structure** (`derived`) — structure availability in `building_noble_estates` — `Ethics and Civics Classic:common/buildings/ethic_02_government_buildings.txt:110`
> >   - Civics: [[Civics/civic_harmonious_hierarchy|Harmonious Hierarchy]], [[Civics/civic_harmonious_hierarchy_corporate|Harmony Between Classes]], [[Civics/civic_heirs_of_the_khan|Heirs of the Khan]], [[Civics/civic_aristocratic_elite|Patrimonial Aristocracy]], [[Civics/civic_aristocratic_elite_corporate|Patrimonial Aristocracy]]
> >   - Interaction: Provided through **Noble Estates** (+100 jobs)
> >   - Condition: (([[Civics/civic_aristocratic_elite|Patrimonial Aristocracy]] **or** [[Civics/civic_aristocratic_elite_corporate|Patrimonial Aristocracy]] **or** [[Civics/civic_harmonious_hierarchy|Harmonious Hierarchy]] **or** [[Civics/civic_harmonious_hierarchy_corporate|Harmony Between Classes]] **or** Heirs of the Khan **or** Civic: [[Civics/PrimPlayer_civic_heirs_of_the_khan|Heirs of the Khan]] **or** [[Civics/civic_heirs_of_the_khan|Heirs of the Khan]]) **and** not Modifier: Thrall-World **and** (Ring: Ring Noble Estates **and** Arkship: Arkship Noble Estates))
> > - **[[Civics/civic_criminal_heritage|Criminal Heritage]] / [[Civics/civic_ruthless_competition|Ruthless Competition]] → [[Jobs/farmer|Farmer]] · provides jobs through a structure** (`derived`) — structure availability in `building_bio_reprocessing_facilities` (scripted triggers followed) — `Ethics and Civics Classic:common/buildings/ethic_branch_office_buildings.txt:3376`
> >   - Interaction: Provided through **Bio-Reprocessing Plants** (+100 jobs)
> >   - Condition: (Branch Office **and** (not Ai **and** ((Illegal Criminal condition **and** [[Civics/civic_criminal_heritage|Criminal Heritage]]) **or** [[Civics/civic_ruthless_competition|Ruthless Competition]])) **and** not (Planet Class: Hive World **or** Planet Class: Machine World **or** Planet Class: Relic World))
> > - **[[Civics/civic_environmentalist|Natural Heritage]] → [[Jobs/farmer|Farmer]] · mentions the job** (`textual`) — localization `civic_tooltip_environmentalist_effects` — `Ethics and Civics Classic:localisation/english/replace/ethic_rebuild_l_english.yml:2364`
> >   - Interaction: Mentions the job
> > - **[[Civics/civic_machine_servitor|Rogue Servitor]] → [[Jobs/farmer|Farmer]] · provides jobs through a structure** (`derived`) — structure availability in `district_giga_orbital_sanctuary` — `Gigastructural Engineering & More (4.6):common/districts/giga_orbital.txt:243`
> >   - Interaction: Provided through **Organic Sanctuary District** (+1 jobs)
> >   - Condition: (Uses District Set: Giga Orbital **and** [[Civics/civic_machine_servitor|Rogue Servitor]])
> > - **[[Civics/civic_tankbound|Tankbound]] → [[Jobs/farmer|Farmer]] · modifies the job** (`exact`) — modifier `job_farmer_automated_workforce_mult` — `Ethics and Civics Classic:common/governments/civics/EaC_civics.txt:10551`
> >   - Interaction: Automated Workforce: +100%
> > - **[[Civics/civic_tankbound_corporate|Corporate Thinktank]] → [[Jobs/farmer|Farmer]] · modifies the job** (`exact`) — modifier `job_farmer_automated_workforce_mult` — `Ethics and Civics Classic:common/governments/civics/EaC_civics.txt:10630`
> >   - Interaction: Automated Workforce: +100%

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
