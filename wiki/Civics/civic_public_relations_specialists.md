---
entity_type: "civic"
game_id: "civic_public_relations_specialists"
name: "Public Relations Specialists"
aliases:
  - "Public Relations Specialists"
source_type: "vanilla-override"
job_count: 1
job_variant_count: 0
council_position_count: 1
cover: "[[Assets/Icons/Civics/civic_public_relations_specialists.png]]"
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

# Public Relations Specialists

![[Assets/Icons/Civics/civic_public_relations_specialists.png|112]]

> [!summary] At a glance
> If you can control what someone thinks, then you can also control their behavior. This Megacorporation has a virtual army of specialists ready to engage in battles of public opinion.
>
> Can build Pr Bureau

## Civic effects

### Scripted modifiers

- **Envoys:** +2
- **Diplo Weight:** +30%
- **Trust Cap:** +15
- **Envoy Improve Relations:** +30%
- **Attunement The Cradle Of Souls:** `@civic_attunement1`

## Job interactions

### [[Jobs/manager|Manager]]

- Provided through **Public Relations Bureau** (+200 jobs)

## Requirements

### Empire availability

- **One of the following must be true:**
  - Corporate
  - [[Civics/civic_galactic_sovereign_megacorp|Corporate Sovereign]]

### Selection requirements

- **Ethics**
  - **None of the following may be true:**
    - Xenophobe
    - Fanatic Xenophobe
- **Civics:** not Diplomatic Corps

## Council position

### Exopublic Relations Officer

**Eligible leaders:** Commander

**Per Councilor level**

- **Envoy Improve Relations:** +5%

_Source: `vanilla:common/governments/councilors/00_councilors.txt:1661-1673`_

> [!info]- Technical details and source
> **Game ID:** `civic_public_relations_specialists`
>
> **Classification:** Vanilla Override
>
> **Effective source:** `Ethics and Civics Classic:common/governments/civics/EaC_civics.txt:7717-7771`
>
> **Definitions in the playset:** 2 (the file that loads last wins)
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_public_relations_specialists|Public Relations Specialists]] → [[Jobs/manager|Manager]] · provides jobs through a structure** (`derived`) — structure availability in `building_pr_bureau` (scripted triggers followed) — `Ethics and Civics Classic:common/buildings/expanded_branch_office_buildings.txt:477`
> >   - Interaction: Provided through **Public Relations Bureau** (+200 jobs)
> >   - Condition: ((Regular Empire condition **and** [[Civics/civic_public_relations_specialists|Public Relations Specialists]]) **and** Capital **and** not Modifier: Resort World **and** not Modifier: Thrall-World **and** Has Upgraded Capital condition **and** Regular Empire condition)

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
