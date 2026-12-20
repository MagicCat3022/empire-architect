---
entity_type: "job"
game_id: "giga_extra_healthcare"
name: "Secondary Healthcare Worker"
aliases:
  - "Giga Extra Healthcare"
  - "Secondary Healthcare Worker"
source_type: "mod-new"
category: "specialist"
related_civic_count: 1
variant_count: 0
cover: "[[Assets/Icons/Jobs/giga_extra_healthcare.png]]"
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

# Secondary Healthcare Worker

![[Assets/Icons/Jobs/giga_extra_healthcare.png|112]]

> [!summary] Specialist job
> Ensuring the health and well-being of our citizens is the key to long term prosperity.

## Job effects

Secondary Healthcare Workers turn Consumer Goods and Food (or Minerals) into Amenities and Monthly Secondary Pop Growth

### Resources

| | Resource | Amount |
|---|---|---:|
| Upkeep | Consumer Goods | 1 |

### Planet and empire effects

- **Planet** — always
  - **Logistic Growth:** +5%

- **Planet** — when not Modifier: Declared Population Controls
  - **Fake Pop Growth Mod:** +1.2
- **Planet** — when not [[Civics/civic_dystopian_society|Oppressive Autocracy]]
  - **Amenities:** +200 _(scales with Job Amenities modifiers)_
- **Planet** — when [[Civics/civic_private_healthcare_corporate|Pharma State]]
  - **Amenities:** +100 _(scales with Job Amenities modifiers)_
- **Planet** — when Carrier Flag: Has Private Clinics
  - **Amenities:** +100 _(scales with Job Amenities modifiers)_
- **Matching planetary Pop groups** — when (Colony: Colony **and** not Modifier: Declared Population Controls)
  - **Bonus Pop Growth:** +1.2

## Related civics

### Conditional civic interactions

- [[Civics/civic_private_healthcare_corporate|Pharma State]] — Planet effects — Amenities: +100 (scales with Job Amenities modifiers)

## Job variants

_No job swap variants._

> [!info]- Technical details and source
> **Game ID:** `giga_extra_healthcare`
>
> **Classification:** Mod New
>
> **Effective source:** `Gigastructural Engineering & More (4.6):common/pop_jobs/giga_growth_jobs.txt:98-174`
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_private_healthcare_corporate|Pharma State]] → [[Jobs/giga_extra_healthcare|Secondary Healthcare Worker]] · changes output or upkeep** (`exact`) — conditional job block `triggered_planet_modifier` — `Gigastructural Engineering & More (4.6):common/pop_jobs/giga_growth_jobs.txt:153-160`
> >   - Interaction: Planet effects — Amenities: +100 (scales with Job Amenities modifiers)
> >   - Condition: [[Civics/civic_private_healthcare_corporate|Pharma State]]

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
