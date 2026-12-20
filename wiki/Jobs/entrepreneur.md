---
entity_type: "job"
game_id: "entrepreneur"
name: "Entrepreneur"
aliases:
  - "Entrepreneur"
source_type: "mod-new"
category: "specialist"
related_civic_count: 8
variant_count: 0
cover: "[[Assets/Icons/Jobs/entrepreneur.png]]"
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

# Entrepreneur

![[Assets/Icons/Jobs/entrepreneur.png|112]]

> [!summary] Specialist job
> Entrepreneurs play a key role in any economy, using their skills and initiative to anticipate needs and bringing new ideas, goods and services to market.

## Job effects

[[Jobs/entrepreneur|Entrepreneurs]] consume Food and Minerals in order to produce Trade and increases local output of Amenities and Consumer Goods.

### Resources

| | Resource | Amount |
|---|---|---:|
| Produces | Trade | +8 |
| Upkeep | Consumer Goods | 3 |
| Upkeep | Minerals | 1 |

> [!example]- Conditional production and upkeep (3)
> - **Produces +3 Unity** — when ([[Civics/civic_meritocratic_capitalism|Meritocratic Capitalism]] **or** [[Civics/civic_meritocratic_capitalism_corporate|Meritocratic Capitalism]])
> - **Costs 1 Consumer Goods** — when [[Civics/civic_corporate_dominion|Peaceful Traders]]
> - **Produces +1 Trade** — when [[Civics/civic_distributism|Distributism]]

### Planet and empire effects

- **Planet** — always
  - **Amenities:** +5%
  - **Consumer Goods Production:** +4%
  - **Amenities:** +100 _(scales with Job Amenities modifiers)_

- **Planet** — when ([[Civics/civic_consumerism|Wasteful Consumerism]] **or** [[Civics/civic_consumerism_corporate|Dark Pattern Marketing]])
  - **Amenities:** +2%
  - **Consumer Goods Production:** +2%
- **Planet** — when [[Civics/civic_corporate_dominion|Peaceful Traders]]
  - **Trade Production:** +5%
  - **Rare Crystals Production:** +4%
  - **Volatile Motes Production:** +4%
  - **Exotic Gases Production:** +4%
- **Planet** — when Starbase Building: Ring Trade Hub
  - **Amenities:** +100 _(scales with Job Amenities modifiers)_

## Related civics

### Civics that grant or remove this job

- [[Civics/civic_corporate_dominion|Peaceful Traders]] — +1 Entrepreneur job per 25 Pops
- [[Civics/civic_meritocratic_capitalism|Meritocratic Capitalism]] — +1 Entrepreneur job per 25 Pops
- [[Civics/civic_meritocratic_capitalism_corporate|Meritocratic Capitalism]] — +1 Entrepreneur job per 25 Pops

### Conditional civic interactions

- [[Civics/civic_consumerism_corporate|Dark Pattern Marketing]]
  - Pop priority scales with Job Amenities modifiers — when [[Civics/civic_consumerism|Wasteful Consumerism]] **or** [[Civics/civic_consumerism_corporate|Dark Pattern Marketing]]
  - Planet effects — Amenities: +2%; Consumer Goods Production: +2% — when [[Civics/civic_consumerism|Wasteful Consumerism]] **or** [[Civics/civic_consumerism_corporate|Dark Pattern Marketing]]
- [[Civics/civic_distributism|Distributism]] — Produces +1 Trade
- [[Civics/civic_meritocratic_capitalism|Meritocratic Capitalism]] — Produces +3 Unity
- [[Civics/civic_meritocratic_capitalism_corporate|Meritocratic Capitalism]] — Produces +3 Unity
- [[Civics/civic_corporate_dominion|Peaceful Traders]]
  - Multiplies Pop priority by 1.25 — when Brain Slug Host
  - Multiplies Pop priority by 1.125 — when Natural Intellectuals
  - Multiplies Pop priority by 1.125 — when Robust
  - Costs 1 Consumer Goods; Planet effects — Trade Production: +5%; Rare Crystals Production: +4%; Volatile Motes Production: +4%; Exotic Gases Production: +4%
- [[Civics/civic_consumerism|Wasteful Consumerism]]
  - Pop priority scales with Job Amenities modifiers — when [[Civics/civic_consumerism|Wasteful Consumerism]] **or** [[Civics/civic_consumerism_corporate|Dark Pattern Marketing]]
  - Planet effects — Amenities: +2%; Consumer Goods Production: +2% — when [[Civics/civic_consumerism|Wasteful Consumerism]] **or** [[Civics/civic_consumerism_corporate|Dark Pattern Marketing]]

> [!info]- Description-only references (2)
> - [[Civics/civic_natural_capitalism_corporate|Eco-Conscious Market Model]] — Mentions the job
> - [[Civics/civic_natural_capitalism|Natural Capitalism]] — Mentions the job

## Job variants

_No job swap variants._

> [!info]- Technical details and source
> **Game ID:** `entrepreneur`
>
> **Classification:** Mod New
>
> **Effective source:** `Ethics and Civics Classic:common/pop_jobs/ethic_rebuild_jobs.txt:3035-3218`
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_consumerism_corporate|Dark Pattern Marketing]] / [[Civics/civic_consumerism|Wasteful Consumerism]] → [[Jobs/entrepreneur|Entrepreneur]] · changes Pop priority** (`exact`) — conditional job block `weight.modifier` — `Ethics and Civics Classic:common/pop_jobs/ethic_rebuild_jobs.txt:3166-3174`
> >   - Interaction: Pop priority scales with Job Amenities modifiers — when [[Civics/civic_consumerism|Wasteful Consumerism]] **or** [[Civics/civic_consumerism_corporate|Dark Pattern Marketing]]
> >   - Condition: ([[Civics/civic_consumerism|Wasteful Consumerism]] **or** [[Civics/civic_consumerism_corporate|Dark Pattern Marketing]])
> > - **[[Civics/civic_consumerism_corporate|Dark Pattern Marketing]] / [[Civics/civic_consumerism|Wasteful Consumerism]] → [[Jobs/entrepreneur|Entrepreneur]] · changes output or upkeep** (`exact`) — conditional job block `triggered_planet_modifier` — `Ethics and Civics Classic:common/pop_jobs/ethic_rebuild_jobs.txt:3111-3125`
> >   - Interaction: Planet effects — Amenities: +2%; Consumer Goods Production: +2% — when [[Civics/civic_consumerism|Wasteful Consumerism]] **or** [[Civics/civic_consumerism_corporate|Dark Pattern Marketing]]
> >   - Condition: ([[Civics/civic_consumerism|Wasteful Consumerism]] **or** [[Civics/civic_consumerism_corporate|Dark Pattern Marketing]])
> > - **[[Civics/civic_corporate_dominion|Peaceful Traders]] → [[Jobs/entrepreneur|Entrepreneur]] · grants jobs** (`exact`) — modifier `job_entrepreneur_per_pop` — `Ethics and Civics Classic:common/governments/civics/EaC_civics.txt:1671`
> >   - Interaction: +1 [[Jobs/entrepreneur|Entrepreneur]] job per 25 Pops
> > - **[[Civics/civic_corporate_dominion|Peaceful Traders]] → [[Jobs/entrepreneur|Entrepreneur]] · changes Pop priority** (`exact`) — conditional job block `weight.modifier` — `Ethics and Civics Classic:common/pop_jobs/ethic_rebuild_jobs.txt:3183-3187`
> >   - Interaction: Multiplies Pop priority by 1.25 — when Brain Slug Host
> >   - Condition: ([[Civics/civic_corporate_dominion|Peaceful Traders]] **and** Brain Slug Host)
> > - **[[Civics/civic_corporate_dominion|Peaceful Traders]] → [[Jobs/entrepreneur|Entrepreneur]] · changes Pop priority** (`exact`) — conditional job block `weight.modifier` — `Ethics and Civics Classic:common/pop_jobs/ethic_rebuild_jobs.txt:3188-3192`
> >   - Interaction: Multiplies Pop priority by 1.125 — when Natural Intellectuals
> >   - Condition: ([[Civics/civic_corporate_dominion|Peaceful Traders]] **and** Natural Intellectuals)
> > - **[[Civics/civic_corporate_dominion|Peaceful Traders]] → [[Jobs/entrepreneur|Entrepreneur]] · changes Pop priority** (`exact`) — conditional job block `weight.modifier` — `Ethics and Civics Classic:common/pop_jobs/ethic_rebuild_jobs.txt:3193-3197`
> >   - Interaction: Multiplies Pop priority by 1.125 — when Robust
> >   - Condition: ([[Civics/civic_corporate_dominion|Peaceful Traders]] **and** Robust)
> > - **[[Civics/civic_corporate_dominion|Peaceful Traders]] → [[Jobs/entrepreneur|Entrepreneur]] · changes output or upkeep** (`exact`) — conditional job block `resources.upkeep` — `Ethics and Civics Classic:common/pop_jobs/ethic_rebuild_jobs.txt:3093-3101`; conditional job block `triggered_planet_modifier` — `Ethics and Civics Classic:common/pop_jobs/ethic_rebuild_jobs.txt:3127-3138`
> >   - Interaction: Costs 1 Consumer Goods; Planet effects — Trade Production: +5%; Rare Crystals Production: +4%; Volatile Motes Production: +4%; Exotic Gases Production: +4%
> >   - Condition: [[Civics/civic_corporate_dominion|Peaceful Traders]]
> > - **[[Civics/civic_distributism|Distributism]] → [[Jobs/entrepreneur|Entrepreneur]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` — `Ethics and Civics Classic:common/pop_jobs/ethic_rebuild_jobs.txt:3103-3108`
> >   - Interaction: Produces +1 Trade
> >   - Condition: [[Civics/civic_distributism|Distributism]]
> > - **[[Civics/civic_meritocratic_capitalism|Meritocratic Capitalism]] → [[Jobs/entrepreneur|Entrepreneur]] · grants jobs** (`exact`) — modifier `job_entrepreneur_per_pop` — `Ethics and Civics Classic:common/governments/civics/EaC_civics.txt:5788`
> >   - Interaction: +1 [[Jobs/entrepreneur|Entrepreneur]] job per 25 Pops
> > - **[[Civics/civic_meritocratic_capitalism|Meritocratic Capitalism]] / [[Civics/civic_meritocratic_capitalism_corporate|Meritocratic Capitalism]] → [[Jobs/entrepreneur|Entrepreneur]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` — `Ethics and Civics Classic:common/pop_jobs/ethic_rebuild_jobs.txt:3075-3086`
> >   - Interaction: Produces +3 Unity
> >   - Condition: ([[Civics/civic_meritocratic_capitalism|Meritocratic Capitalism]] **or** [[Civics/civic_meritocratic_capitalism_corporate|Meritocratic Capitalism]])
> > - **[[Civics/civic_meritocratic_capitalism_corporate|Meritocratic Capitalism]] → [[Jobs/entrepreneur|Entrepreneur]] · grants jobs** (`exact`) — modifier `job_entrepreneur_per_pop` — `Ethics and Civics Classic:common/governments/civics/EaC_civics.txt:5832`
> >   - Interaction: +1 [[Jobs/entrepreneur|Entrepreneur]] job per 25 Pops
> > - **[[Civics/civic_natural_capitalism|Natural Capitalism]] → [[Jobs/entrepreneur|Entrepreneur]] · mentions the job** (`textual`) — localization `civic_tooltip_natural_capitalism_effects` — `Ethics and Civics Classic:localisation/english/replace/ethic_rebuild_l_english.yml:3997`
> >   - Interaction: Mentions the job
> > - **[[Civics/civic_natural_capitalism_corporate|Eco-Conscious Market Model]] → [[Jobs/entrepreneur|Entrepreneur]] · mentions the job** (`textual`) — localization `civic_natural_capitalism_corporate_desc` — `Ethics and Civics Classic:localisation/english/replace/ethic_rebuild_l_english.yml:4000`; localization `civic_tooltip_natural_capitalism_effects` — `Ethics and Civics Classic:localisation/english/replace/ethic_rebuild_l_english.yml:3997`
> >   - Interaction: Mentions the job

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
