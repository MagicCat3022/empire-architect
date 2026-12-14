---
entity_type: "civic"
game_id: "civic_meritocratic_capitalism_corporate"
name: "Meritocratic Capitalism"
aliases:
  - "Meritocratic Capitalism"
  - "Meritocratic Capitalism Corporate"
source_type: "mod-new"
job_count: 1
job_variant_count: 0
council_position_count: 1
cover: "[[Assets/Icons/Civics/civic_meritocratic_capitalism_corporate.png]]"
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

# Meritocratic Capitalism

![[Assets/Icons/Civics/civic_meritocratic_capitalism_corporate.png|112]]

> [!summary] At a glance
> In this society, open and fair market competition enhances the entrepreneurial spirit and leads to a substantially more productive and faster growing economy.
>
> Entrepreneur Jobs produce Unity
>
> This is an alternative version of the Ascended Meritocracy civic
> - The Commercial Forum Corporate Building generates additional Trade and adds +200 Trader jobs to our Capital.

## Civic effects

### Scripted modifiers

- **Trade Production:** +10%
- **Category Good Trading Research Speed:** +40%
- **Specialist Production:** +5%
- **Cat Specialist Political Power:** +1

## Job interactions

### [[Jobs/entrepreneur|Entrepreneur]]

- +1 [[Jobs/entrepreneur|Entrepreneur]] job per 25 Pops
- Produces +3 Unity

## Requirements

### Empire availability

- **Ethics:** not Gestalt Consciousness
- **Authority:** Corporate

### Selection requirements

- **Authority:** Corporate
- **Ethics**
  - **None of the following may be true:**
    - Authoritarian
    - Fanatic Authoritarian
- **Civics**
  - **None of the following may be true:**
    - [[Civics/civic_merchant_guilds|Financial Elite]]
    - [[Civics/civic_state_monopoly|Ruthless Capitalism]]
    - [[Civics/civic_meritocracy|Ascended Meritocracy]]
    - [[Civics/civic_genetic_aristocracy|Genetic Aristocracy]]
    - [[Civics/civic_aristocratic_elite_corporate|Patrimonial Aristocracy]]
- **Origin:** not Pre-Industrial Age

## Council position

### Superior Business Bureau Secretary

**Eligible leaders:** Commander, Scientist, Official

**Per Councilor level**

- **Districts Energy Upkeep:** -0.5%
- **Buildings Energy Upkeep:** -0.5%
- **Upkeep Empire Size:** -2.5%

_Source: [`common/governments/councilors/00_ethics_rebuild_councilors.txt:883-901`](../../common/governments/councilors/00_ethics_rebuild_councilors.txt)_

> [!info]- Technical details and source
> **Game ID:** `civic_meritocratic_capitalism_corporate`
>
> **Classification:** Mod New
>
> **Effective source:** [`common/governments/civics/EaC_civics.txt:5796-5837`](../../common/governments/civics/EaC_civics.txt)
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_meritocratic_capitalism_corporate|Meritocratic Capitalism]] → [[Jobs/entrepreneur|Entrepreneur]] · grants jobs** (`exact`) — modifier `job_entrepreneur_per_pop` — [`common/governments/civics/EaC_civics.txt:5831`](../../common/governments/civics/EaC_civics.txt)
> >   - Interaction: +1 [[Jobs/entrepreneur|Entrepreneur]] job per 25 Pops
> > - **[[Civics/civic_meritocratic_capitalism_corporate|Meritocratic Capitalism]] → [[Jobs/entrepreneur|Entrepreneur]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` — [`common/pop_jobs/ethic_rebuild_jobs.txt:3067-3078`](../../common/pop_jobs/ethic_rebuild_jobs.txt)
> >   - Interaction: Produces +3 Unity
> >   - Condition: ([[Civics/civic_meritocratic_capitalism|Meritocratic Capitalism]] **or** [[Civics/civic_meritocratic_capitalism_corporate|Meritocratic Capitalism]])

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
