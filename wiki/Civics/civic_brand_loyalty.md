---
entity_type: "civic"
game_id: "civic_brand_loyalty"
name: "Brand Loyalty"
aliases:
  - "Brand Loyalty"
source_type: "vanilla-override"
job_count: 0
job_variant_count: 2
council_position_count: 1
cover: "[[Assets/Icons/Civics/civic_brand_loyalty.png]]"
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

# Brand Loyalty

![[Assets/Icons/Civics/civic_brand_loyalty.png|112]]

> [!summary] At a glance
> This Megacorporation has fostered a great sense of brand loyalty among its internal consumer base. Its catchy corporate slogans can be recited by nearly everyone.

## Civic effects

Bonus Effects from being some degree of Authoritarian

### Scripted modifiers

- **Unity Production:** +15%
- **Edict Fund:** +25
- **Government Ethic Attraction:** +0.25
- **Intel Encryption:** +2
- **Trade Attractiveness:** +0.2
- **Attunement The Cradle Of Souls:** `@civic_attunement1`

## Job interactions

### [[Jobs/enforcer|Enforcer]]

**Job variants**

- [[Jobs/Variants/enforcer--loyalty_enforcer|Loyalty Enforcer]] — replaces [[Jobs/enforcer|Enforcer]]
  - **All of the following must be true:**
    - not Enforcer Is Educator
    - ([[Civics/civic_brand_loyalty|Brand Loyalty]] **and** (Authoritarian **or** Fanatic Authoritarian condition) **and** not ([[Civics/civic_military_dictatorship_corporate|Pirate Lord]] **or** [[Civics/civic_criminal_heritage|Criminal Heritage]]))

## Requirements

### Empire availability

- **One of the following must be true:**
  - Corporate
  - [[Civics/civic_galactic_sovereign_megacorp|Corporate Sovereign]]

### Selection requirements

- **Civics:** not [[Civics/civic_beacon_of_liberty|Spirit of Freedom]]

## Council position

### Brand Manager

**Eligible leaders:** Official

**Per Councilor level**

- **Branch Office Value:** +2%
- **Unity Production:** +0.5%

_Source: [`common/governments/councilors/00_ethics_rebuild_councilors.txt:30-43`](../../common/governments/councilors/00_ethics_rebuild_councilors.txt)_

> [!info]- Technical details and source
> **Game ID:** `civic_brand_loyalty`
>
> **Classification:** Vanilla Override
>
> **Effective source:** [`common/governments/civics/EaC_civics.txt:7661-7714`](../../common/governments/civics/EaC_civics.txt)
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_brand_loyalty|Brand Loyalty]] → [[Jobs/Variants/dystopian_enforcer--loyalty_enforcer|Loyalty Enforcer]] · is part of the variant condition** (`exact`) — swap trigger via `is_authoritarian`, `is_fanatic_authoritarian` — [`common/pop_jobs/01_ruler_jobs_EaC.txt:813-831`](../../common/pop_jobs/01_ruler_jobs_EaC.txt)
> >   - Interaction: Part of the activation condition: (not Enforcer Is Educator **and** ([[Civics/civic_brand_loyalty|Brand Loyalty]] **and** (Authoritarian **or** Fanatic Authoritarian condition) **and** not ([[Civics/civic_military_dictatorship_corporate|Pirate Lord]] **or** [[Civics/civic_criminal_heritage|Criminal Heritage]])))
> >   - Condition: (not Enforcer Is Educator **and** ([[Civics/civic_brand_loyalty|Brand Loyalty]] **and** (Authoritarian **or** Fanatic Authoritarian condition) **and** not ([[Civics/civic_military_dictatorship_corporate|Pirate Lord]] **or** [[Civics/civic_criminal_heritage|Criminal Heritage]])))
> > - **[[Civics/civic_brand_loyalty|Brand Loyalty]] → [[Jobs/Variants/enforcer--loyalty_enforcer|Loyalty Enforcer]] · is part of the variant condition** (`exact`) — swap trigger via `is_authoritarian`, `is_fanatic_authoritarian` — [`common/pop_jobs/02_specialist_jobs_EaC.txt:879-897`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Part of the activation condition: (not Enforcer Is Educator **and** ([[Civics/civic_brand_loyalty|Brand Loyalty]] **and** (Authoritarian **or** Fanatic Authoritarian condition) **and** not ([[Civics/civic_military_dictatorship_corporate|Pirate Lord]] **or** [[Civics/civic_criminal_heritage|Criminal Heritage]])))
> >   - Condition: (not Enforcer Is Educator **and** ([[Civics/civic_brand_loyalty|Brand Loyalty]] **and** (Authoritarian **or** Fanatic Authoritarian condition) **and** not ([[Civics/civic_military_dictatorship_corporate|Pirate Lord]] **or** [[Civics/civic_criminal_heritage|Criminal Heritage]])))

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
