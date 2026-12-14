---
entity_type: "civic"
game_id: "civic_primitive_enthusiasts"
name: "Primitive Enthusiasts"
aliases:
  - "Primitive Enthusiasts"
source_type: "mod-new"
job_count: 9
job_variant_count: 4
council_position_count: 0
cover: "[[Assets/Icons/Civics/civic_primitive_enthusiasts.png]]"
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

# Primitive Enthusiasts

![[Assets/Icons/Civics/civic_primitive_enthusiasts.png|112]]

> [!summary] At a glance
> This society has an appreciation for the older techniques, choosing to perform many jobs by hand and live off the land through barter, farming, and animal husbandry.

## Civic effects

- At least one Guaranteed Habitable World will be a pre-FTL Civilization's Homeworld

- Civilians become Homesteaders and practice a lifestyle of self-sufficiency producing Food

Domestication:
Guarantees a higher chance to research Gravity Snares and eventually Artificial Breeding.

If Ethics are Cooperative and Libertarian:
- Allows the Mutual Aid Trade Policy, which converts Trade into Energy Credits, Minerals, and Food:
  - Replaces [[Jobs/politician|Politician]] and [[Jobs/bureaucrat|Bureaucrat]] Jobs with ['concept_organizer', [[Jobs/Variants/bureaucrat--organizer|Community Organizer]]] Jobs.

## Job interactions

### [[Jobs/bureaucrat|Bureaucrat]]

**Job variants**

- [[Jobs/Variants/bureaucrat--organizer|Community Organizer]] — replaces [[Jobs/bureaucrat|Bureaucrat]]
  - **All of the following must be true:**
    - Anarchist Empire condition
    - not Bureaucrat Is Steward
- [[Jobs/Variants/bureaucrat--steward_anarchy|Labor Organizer]] — replaces [[Jobs/bureaucrat|Bureaucrat]]
  - **All of the following must be true:**
    - Organizer condition
    - Steward condition
- [[Jobs/Variants/bureaucrat--steward_pirate_anarchy|Syndicalist Officer]] — replaces [[Jobs/bureaucrat|Bureaucrat]]
  - **All of the following must be true:**
    - (Steward Pirate condition **or** Commandante Pirate condition)
    - Organizer condition

### [[Jobs/civilian|Civilian]]

- Produces +1 Food

**Job variants**

- [[Jobs/Variants/civilian--primitive_enthusiasts|Homesteader]] — replaces [[Jobs/civilian|Civilian]] when [[Civics/civic_primitive_enthusiasts|Primitive Enthusiasts]]

### [[Jobs/peasant|Peasant]]

- Can make the job eligible when its other requirements are met

### [[Jobs/bath_attendant|Spa Attendant]]

- Planet effects — Bureaucrat Bonus Workforce: +2.5% — when Non Hierarchical condition **and** (not Forever Cruise **or** Country Flag: Forever Cruise Over)

### [[Jobs/primitive_warrior|Warrior]]

- Can make the job eligible when its other requirements are met

> [!info]- Description-only job references (2)
> - [[Jobs/hunter_gatherer|Hunter-Gatherer]]
> - [[Jobs/politician|Politician]]

## Requirements

### Selection requirements

- **Ethics**
  - **None of the following may be true:**
    - Materialist
    - Fanatic Materialist
    - Industrialist
    - Fanatic Industrialist
- **Civics**
  - **None of the following may be true:**
    - [[Civics/civic_tankbound|Tankbound]]
    - [[Civics/civic_tankbound_corporate|Corporate Thinktank]]
- **Origin**
  - **None of the following may be true:**
    - Pre-Industrial Age
    - Developing Civilization

> [!info]- Technical details and source
> **Game ID:** `civic_primitive_enthusiasts`
>
> **Classification:** Mod New
>
> **Effective source:** [`common/governments/civics/EaC_PrimPlayer_civics.txt:188-301`](../../common/governments/civics/EaC_PrimPlayer_civics.txt)
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_primitive_enthusiasts|Primitive Enthusiasts]] → [[Jobs/bath_attendant|Spa Attendant]] · changes output or upkeep** (`exact`) — conditional job block `triggered_planet_modifier` via `is_egalitarian`, `is_fanatic_egalitarian`, `is_fanatic_socialism`, `is_non_hierarchical`, `is_socialism` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:2415-2426`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Planet effects — Bureaucrat Bonus Workforce: +2.5% — when Non Hierarchical condition **and** (not Forever Cruise **or** Country Flag: Forever Cruise Over)
> >   - Condition: (Non Hierarchical condition **and** (not Forever Cruise **or** Country Flag: Forever Cruise Over))
> > - **[[Civics/civic_primitive_enthusiasts|Primitive Enthusiasts]] → [[Jobs/bureaucrat|Bureaucrat]] · mentions the job** (`textual`) — localization `civic_primitive_enthusiasts_effects` — [`localisation/english/EaC_l_english.yml:469`](../../localisation/english/EaC_l_english.yml)
> >   - Interaction: Mentions the job
> > - **[[Civics/civic_primitive_enthusiasts|Primitive Enthusiasts]] → [[Jobs/civilian|Civilian]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` — [`common/pop_jobs/ethic_rebuild_jobs.txt:529-534`](../../common/pop_jobs/ethic_rebuild_jobs.txt)
> >   - Interaction: Produces +1 Food
> >   - Condition: [[Civics/civic_primitive_enthusiasts|Primitive Enthusiasts]]
> > - **[[Civics/civic_primitive_enthusiasts|Primitive Enthusiasts]] → [[Jobs/hunter_gatherer|Hunter-Gatherer]] · mentions the job** (`textual`) — localization `civic_primitive_enthusiasts_effects` — [`localisation/english/EaC_l_english.yml:469`](../../localisation/english/EaC_l_english.yml)
> >   - Interaction: Mentions the job
> > - **[[Civics/civic_primitive_enthusiasts|Primitive Enthusiasts]] → [[Jobs/organizer|Community Organizer]] · mentions the job** (`textual`) — localization `civic_primitive_enthusiasts_effects` — [`localisation/english/EaC_l_english.yml:469`](../../localisation/english/EaC_l_english.yml)
> >   - Interaction: Mentions the job
> > - **[[Civics/civic_primitive_enthusiasts|Primitive Enthusiasts]] → [[Jobs/peasant|Peasant]] · changes eligibility** (`exact`) — conditional job block `possible` — [`common/pop_jobs/PrimPlayer_primitive_jobs.txt:796-821`](../../common/pop_jobs/PrimPlayer_primitive_jobs.txt)
> >   - Interaction: Can make the job eligible when its other requirements are met
> >   - Condition: ((not Hive Empire **and** (Primitive **or** Situation Type: Through the Ages **or** [[Civics/civic_primitive_enthusiasts|Primitive Enthusiasts]])) **and** not (Type: Passenger **and** Country: Owner) **and** (not Active Tradition: Virtuality Traditions Finished **or** not Virtual Species Trait) **and** not Planet Class: Synaptic Lathe **and** not Lithoid)
> > - **[[Civics/civic_primitive_enthusiasts|Primitive Enthusiasts]] → [[Jobs/peasant_lithoid|Peasant]] · changes eligibility** (`exact`) — conditional job block `possible` via `is_lithoid` — [`common/pop_jobs/PrimPlayer_primitive_jobs.txt:964-974`](../../common/pop_jobs/PrimPlayer_primitive_jobs.txt)
> >   - Interaction: Can make the job eligible when its other requirements are met
> >   - Condition: ((not Hive Empire **and** (Primitive **or** Situation Type: Through the Ages **or** [[Civics/civic_primitive_enthusiasts|Primitive Enthusiasts]])) **and** Lithoid condition)
> > - **[[Civics/civic_primitive_enthusiasts|Primitive Enthusiasts]] → [[Jobs/politician|Politician]] · mentions the job** (`textual`) — localization `civic_primitive_enthusiasts_effects` — [`localisation/english/EaC_l_english.yml:469`](../../localisation/english/EaC_l_english.yml)
> >   - Interaction: Mentions the job
> > - **[[Civics/civic_primitive_enthusiasts|Primitive Enthusiasts]] → [[Jobs/primitive_warrior|Warrior]] · changes eligibility** (`exact`) — conditional job block `possible` — [`common/pop_jobs/PrimPlayer_primitive_jobs.txt:1117-1125`](../../common/pop_jobs/PrimPlayer_primitive_jobs.txt)
> >   - Interaction: Can make the job eligible when its other requirements are met
> >   - Condition: (Situation Type: Through the Ages **or** Primitive **or** [[Civics/civic_primitive_enthusiasts|Primitive Enthusiasts]])
> > - **[[Civics/civic_primitive_enthusiasts|Primitive Enthusiasts]] → [[Jobs/Variants/bureaucrat--organizer|Community Organizer]] · is part of the variant condition** (`exact`) — swap trigger via `bureaucrat_is_organizer`, `is_anarchist_empire`, `is_egalitarian`, `is_fanatic_egalitarian`, `is_fanatic_socialism`, `is_socialism` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:1712-1723`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Part of the activation condition: (Anarchist Empire condition **and** not Bureaucrat Is Steward)
> >   - Condition: (Anarchist Empire condition **and** not Bureaucrat Is Steward)
> > - **[[Civics/civic_primitive_enthusiasts|Primitive Enthusiasts]] → [[Jobs/Variants/bureaucrat--steward_anarchy|Labor Organizer]] · is part of the variant condition** (`exact`) — swap trigger via `bureaucrat_is_organizer`, `bureaucrat_is_steward`, `is_anarchist_empire`, `is_egalitarian`, `is_fanatic_egalitarian`, `is_fanatic_socialism`, `is_megacorp`, `is_socialism`, `is_worker_coop_empire` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:1725-1736`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Part of the activation condition: (Organizer condition **and** Steward condition)
> >   - Condition: (Organizer condition **and** Steward condition)
> > - **[[Civics/civic_primitive_enthusiasts|Primitive Enthusiasts]] → [[Jobs/Variants/bureaucrat--steward_pirate_anarchy|Syndicalist Officer]] · is part of the variant condition** (`exact`) — swap trigger via `bureaucrat_is_organizer`, `bureaucrat_is_steward_pirate`, `is_anarchist_empire`, `is_egalitarian`, `is_fanatic_egalitarian`, `is_fanatic_socialism`, `is_pirate_empire`, `is_socialism`, `is_worker_coop_empire`, `politician_is_commandante_pirate` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:1763-1777`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Part of the activation condition: ((Steward Pirate condition **or** Commandante Pirate condition) **and** Organizer condition)
> >   - Condition: ((Steward Pirate condition **or** Commandante Pirate condition) **and** Organizer condition)
> > - **[[Civics/civic_primitive_enthusiasts|Primitive Enthusiasts]] → [[Jobs/Variants/civilian--primitive_enthusiasts|Homesteader]] · is part of the variant condition** (`exact`) — swap trigger — [`common/pop_jobs/ethic_rebuild_jobs.txt:510-520`](../../common/pop_jobs/ethic_rebuild_jobs.txt)
> >   - Interaction: Part of the activation condition: [[Civics/civic_primitive_enthusiasts|Primitive Enthusiasts]]
> >   - Condition: [[Civics/civic_primitive_enthusiasts|Primitive Enthusiasts]]

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
