---
entity_type: "civic"
game_id: "civic_gospel_of_the_masses"
name: "Gospel of the Masses"
aliases:
  - "Gospel Of The Masses"
  - "Gospel of the Masses"
source_type: "vanilla-override"
job_count: 2
job_variant_count: 0
council_position_count: 1
cover: "[[Assets/Icons/Civics/civic_gospel_of_the_masses.png]]"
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

# Gospel of the Masses

![[Assets/Icons/Civics/civic_gospel_of_the_masses.png|112]]

> [!summary] At a glance
> This society embraces a curious blend of commercial and spiritualistic values, in which the positions of ordained minister and corporate officer have merged into a single role.
> - The Temple of Prosperity Corporate Building generates additional Trade and adds +200 Trader jobs to our Capital.

## Civic effects

### Scripted modifiers

- **Bureaucrats Trade Production:** +1
- **Attunement The Composer Of Strands:** `@civic_attunement1`

## Job interactions

### [[Jobs/bureaucrat|Bureaucrat]]

- Provided through **Temple of Prosperity** (+200 jobs)

### [[Jobs/corrupt_priest|Corrupt Priest]]

- Provided through **Infiltrated Church** (+100 jobs)
- Provided through **Subversive Shrine** (+200 jobs)

## Requirements

### Empire availability

- **Ethics:** not Gestalt Consciousness

### Selection requirements

- **Ethics**
  - **All of the following must be true:**
    - **One of the following must be true:**
      - Spiritualist
      - Fanatic Spiritualist
    - **One of the following must be true:**
      - Competitive
      - Fanatic Competitive
    - not Fanatic Libertarian

## Council position

### Executive High Priest

**Eligible leaders:** Official

- Ethics Shift Chance from Temple of Prosperity: +5%

_Source: `vanilla:common/governments/councilors/00_councilors.txt:1548-1558`_

> [!info]- Technical details and source
> **Game ID:** `civic_gospel_of_the_masses`
>
> **Classification:** Vanilla Override
>
> **Effective source:** `Ethics and Civics Classic:common/governments/civics/EaC_civics.txt:7278-7343`
>
> **Definitions in the playset:** 2 (the file that loads last wins)
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_gospel_of_the_masses|Gospel of the Masses]] → [[Jobs/bureaucrat|Bureaucrat]] · provides jobs through a structure** (`derived`) — structure availability in `building_temple_of_prosperity` (scripted triggers followed) — `Ethics and Civics Classic:common/buildings/ethic_branch_office_buildings.txt:5542`
> >   - Interaction: Provided through **Temple of Prosperity** (+200 jobs)
> >   - Condition: (Branch Office **and** ([[Civics/civic_gospel_of_the_masses|Gospel of the Masses]] **and** Legit Or Legal Criminal condition))
> > - **[[Civics/civic_gospel_of_the_masses|Gospel of the Masses]] → [[Jobs/corrupt_priest|Corrupt Priest]] · provides jobs through a structure** (`derived`) — structure availability in `building_infiltrated_church` — `Ethics and Civics Classic:common/buildings/expanded_branch_office_buildings.txt:181`
> >   - Interaction: Provided through **Infiltrated Church** (+100 jobs)
> >   - Condition: (Branch Office **and** (([[Civics/civic_gospel_of_the_masses|Gospel of the Masses]] **or** [[Civics/civic_corporate_superstitious_beliefs|Fortune Enterprise]]) **and** ([[Civics/civic_criminal_heritage|Criminal Heritage]] **or** [[Civics/civic_ruthless_competition|Ruthless Competition]])) **and** (Fail Text: Requires Planetary Capital on colony. **and** (Planetary Capital **or** System Capital-Complex **or** Imperial Palace)))
> > - **[[Civics/civic_gospel_of_the_masses|Gospel of the Masses]] → [[Jobs/corrupt_priest|Corrupt Priest]] · provides jobs through a structure** (`derived`) — structure availability in `building_subversive_shrine` (scripted triggers followed) — `Ethics and Civics Classic:common/buildings/ethic_branch_office_buildings.txt:5266`
> >   - Interaction: Provided through **Subversive Shrine** (+200 jobs)
> >   - Condition: (Branch Office **and** ([[Civics/civic_gospel_of_the_masses|Gospel of the Masses]] **and** (Illegal Criminal condition **or** [[Civics/civic_criminal_heritage|Criminal Heritage]] **or** [[Civics/civic_ruthless_competition|Ruthless Competition]])))

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
