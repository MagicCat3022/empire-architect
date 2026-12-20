---
entity_type: "job"
game_id: "bath_attendant"
name: "Spa Attendant"
aliases:
  - "Bath Attendant"
  - "Spa Attendant"
source_type: "vanilla-override"
category: "specialist"
related_civic_count: 4
variant_count: 1
cover: "[[Assets/Icons/Jobs/bath_attendant.png]]"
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

# Spa Attendant

![[Assets/Icons/Jobs/bath_attendant.png|112]]

> [!summary] Specialist job
> Trained Attendants for the Mutagenic Spas. Their purpose in life is to ensure their clients' continued health through a variety of services, including intemperate detoxification and carefully curated genotype degeneration.
>
> ! Job requires Industrialist

## Job effects

### Resources

| | Resource | Amount |
|---|---|---:|
| Upkeep | Consumer Goods | 1 |

> [!example]- Conditional production and upkeep (1)
> - **Produces +2 Trade** — when Megacorp

### Planet and empire effects

- **Planet** — when not Gestalt
  - **Industrial Ethic Attraction:** +1%
  - **Green Ethic Attraction:** -1%
- **Planet** — when (Non Hierarchical **and** (not Forever Cruise **or** Country Flag: Forever Cruise Over))
  - **Bureaucrat Bonus Workforce:** +2.5%
- **Planet** — when (not Megacorp **and** not [[Civics/civic_dystopian_society|Oppressive Autocracy]])
  - **Amenities:** +500 _(scales with Job Amenities modifiers)_
- **Planet** — when (Forever Cruise **and** not Country Flag: Forever Cruise Over)
  - **Cruise Passengers Production:** +5%

## Related civics

### Conditional civic interactions

- [[Civics/civic_anarchy_ideals|Anarchist Ideals]] — Planet effects — Bureaucrat Bonus Workforce: +2.5% — when Non Hierarchical condition **and** (not Forever Cruise **or** Country Flag: Forever Cruise Over)
- [[Civics/civic_anarchy_utopia|Anarchist Utopia]] — Planet effects — Bureaucrat Bonus Workforce: +2.5% — when Non Hierarchical condition **and** (not Forever Cruise **or** Country Flag: Forever Cruise Over)
- [[Civics/civic_primitive_enthusiasts|Primitive Enthusiasts]] — Planet effects — Bureaucrat Bonus Workforce: +2.5% — when Non Hierarchical condition **and** (not Forever Cruise **or** Country Flag: Forever Cruise Over)
- [[Civics/civic_worker_coop|Worker Cooperative]] — Planet effects — Bureaucrat Bonus Workforce: +2.5% — when Non Hierarchical condition **and** (not Forever Cruise **or** Country Flag: Forever Cruise Over)

## Job variants

- [[Jobs/Variants/bath_attendant--bath_attendant_individual_machine|Lubrication Terminal]] — replaces Spa Attendant when (Archetype: Machine **and** not Gestalt)

## Eligibility

- **Owner:** not Gestalt

> [!info]- Technical details and source
> **Game ID:** `bath_attendant`
>
> **Classification:** Vanilla Override
>
> **Effective source:** `Ethics and Civics Classic:common/pop_jobs/02_specialist_jobs_EaC.txt:2355-2456`
>
> **Definitions in the playset:** 2 (the file that loads last wins)
>
> > [!info]- Relationship evidence
> > - **4 civics → [[Jobs/bath_attendant|Spa Attendant]] · changes output or upkeep** (`exact`) — conditional job block `triggered_planet_modifier` via `is_egalitarian`, `is_fanatic_egalitarian`, `is_fanatic_socialism`, `is_non_hierarchical`, `is_socialism` — `Ethics and Civics Classic:common/pop_jobs/02_specialist_jobs_EaC.txt:2414-2425`
> >   - Civics: [[Civics/civic_anarchy_ideals|Anarchist Ideals]], [[Civics/civic_anarchy_utopia|Anarchist Utopia]], [[Civics/civic_primitive_enthusiasts|Primitive Enthusiasts]], [[Civics/civic_worker_coop|Worker Cooperative]]
> >   - Interaction: Planet effects — Bureaucrat Bonus Workforce: +2.5% — when Non Hierarchical condition **and** (not Forever Cruise **or** Country Flag: Forever Cruise Over)
> >   - Condition: (Non Hierarchical condition **and** (not Forever Cruise **or** Country Flag: Forever Cruise Over))

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
