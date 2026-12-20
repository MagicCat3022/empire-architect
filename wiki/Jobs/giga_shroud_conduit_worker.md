---
entity_type: "job"
game_id: "giga_shroud_conduit_worker"
name: "Shroud Conduit Technician"
aliases:
  - "Giga Shroud Conduit Worker"
  - "Shroud Conduit Technician"
source_type: "mod-new"
category: "specialist"
related_civic_count: 2
variant_count: 1
cover: "[[Assets/Icons/Jobs/giga_shroud_conduit_worker.png]]"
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

# Shroud Conduit Technician

![[Assets/Icons/Jobs/giga_shroud_conduit_worker.png|112]]

> [!summary] Specialist job
> Specialists tasked with managing the minuscule Shroud tunnels opened by a Shroud Conduit.

## Job effects

Shroud Conduit Technicians channel Energy Credits to produce Unity and boost productivity on the planet.

### Resources

_No direct resource entries are defined here; this job works through indirect or scripted effects._

### Planet and empire effects

- **Planet** — when Giga Country Uses Priests
  - **Amenities:** +200 _(scales with Job Amenities modifiers)_
- **Planet** — when [[Civics/civic_byzantine_bureaucracy|Complex Bureaucracy]]
  - **Stability:** +1
- **Planet** — when Active Building: First League Filing Offices
  - **Amenities:** +100 _(scales with Job Amenities modifiers)_
- **Empire** — when [[Civics/civic_efficient_bureaucracy|Efficient Bureaucracy]]
  - **Edict Fund:** +2 _(scales with Bureaucrat Unity output modifiers)_

## Related civics

### Conditional civic interactions

- [[Civics/civic_byzantine_bureaucracy|Complex Bureaucracy]] — Planet effects — Stability: +1
- [[Civics/civic_efficient_bureaucracy|Efficient Bureaucracy]] — Empire effects — Edict Fund: +2 (scales with Bureaucrat Unity output modifiers)

## Job variants

- [[Jobs/Variants/giga_shroud_conduit_worker--giga_shroud_conduit_priest|Shroud Channeller]] — replaces Shroud Conduit Technician when (Spiritualist condition **and** (not Gestalt **and** Has Make Spiritualist Perk condition))

## Eligibility

- Complex Specialist Job Check
- Psionic Species Trait

> [!info]- Technical details and source
> **Game ID:** `giga_shroud_conduit_worker`
>
> **Classification:** Mod New
>
> **Effective source:** `Gigastructural Engineering & More (4.6):common/pop_jobs/giga_jobs.txt:150-233`
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_byzantine_bureaucracy|Complex Bureaucracy]] → [[Jobs/giga_shroud_conduit_worker|Shroud Conduit Technician]] · changes output or upkeep** (`exact`) — conditional job block `triggered_planet_modifier` — `Gigastructural Engineering & More (4.6):common/pop_jobs/giga_jobs.txt:197-205`
> >   - Interaction: Planet effects — Stability: +1
> >   - Condition: [[Civics/civic_byzantine_bureaucracy|Complex Bureaucracy]]
> > - **[[Civics/civic_efficient_bureaucracy|Efficient Bureaucracy]] → [[Jobs/giga_shroud_conduit_worker|Shroud Conduit Technician]] · changes output or upkeep** (`exact`) — conditional job block `triggered_country_modifier` — `Gigastructural Engineering & More (4.6):common/pop_jobs/giga_jobs.txt:217-224`
> >   - Interaction: Empire effects — Edict Fund: +2 (scales with Bureaucrat Unity output modifiers)
> >   - Condition: [[Civics/civic_efficient_bureaucracy|Efficient Bureaucracy]]

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
