---
entity_type: "civic"
game_id: "civic_secret_societies_corporate"
name: "Influential Cartel"
aliases:
  - "Influential Cartel"
  - "Secret Societies Corporate"
source_type: "vanilla-reference"
job_count: 1
job_variant_count: 0
council_position_count: 1
cover: "[[Assets/Icons/Civics/civic_secret_societies_corporate.png]]"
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

# Influential Cartel

![[Assets/Icons/Civics/civic_secret_societies_corporate.png|112]]

> [!summary] At a glance
> This Megacorporation's most powerful offices conduct extraplanetary operations on a strictly need-to-know basis. If you need to ask, you don't need to know.

## Civic effects

Clandestine Factions will emerge after contacting other empires.
Starts with the ability to conduct Proxy Wars.
Bureaucrats will produce Unity per active and successful Proxy War.
Starts in First Contact with two neighboring empires.
Infiltration Level gained on empires after First Contact: +$@secret_society_infiltration_gain|0$
The Corporate Embassy Corporate Building generates additional Trade and adds +200 Trader jobs to our Capital.

### Scripted modifiers

- **Proxy War Cost:** -25%
- **Operations Cost:** -50%
- **Envoys:** +1
- **Intel Encryption:** +1

## Job interactions

### [[Jobs/corrupt_entertainer|Corrupt Entertainer]]

- Provided through **High Society Clubs** (+100 jobs)

## Requirements

### Empire availability

- **One of the following must be true:**
  - Corporate
  - [[Civics/civic_galactic_sovereign_megacorp|Corporate Sovereign]]
- **Civics:** not Secret Societies

### Selection requirements

- **Civics**
  - **None of the following may be true:**
    - [[Civics/civic_parliamentary_system|Political Pluralism]]
    - [[Civics/civic_media_conglomerate|Media Conglomerate]]
    - [[Civics/civic_crowdsourcing|Crowdsourcing]]
    - [[Civics/civic_corporate_crowdsourcing|Decentralized R&D]]
    - Secret Societies
    - [[Civics/civic_scorched_earth|Scorched World Heralds]]
    - [[Civics/civic_hive_scorched_earth|Pyromanic Instinct]]
- **Origin**
  - **None of the following may be true:**
    - Broken Shackles
    - Cybernetic Creed
    - Hard Reset

## Council position

### Manipulator Liaison

**Eligible leaders:** Scientist, Official, Commander

**Per Councilor level**

- **Base Country Intel:** +1
- **Diplo Weight:** +1%
- **Espionage Operation Speed:** +2.5%

_Source: `vanilla:common/governments/councilors/06_shroud_councilors.txt:173-191`_

## Alternate versions

- `civic_secret_societies`

> [!info]- Technical details and source
> **Game ID:** `civic_secret_societies_corporate`
>
> **Classification:** Vanilla Reference
>
> **Effective source:** `vanilla:common/governments/civics/03_corporate_civics.txt:2489-2547`
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_secret_societies_corporate|Influential Cartel]] → [[Jobs/corrupt_entertainer|Corrupt Entertainer]] · provides jobs through a structure** (`derived`) — structure availability in `building_high_society_clubs` — `Ethics and Civics Classic:common/buildings/expanded_branch_office_buildings.txt:111`
> >   - Interaction: Provided through **High Society Clubs** (+100 jobs)
> >   - Condition: (Branch Office **and** (([[Civics/civic_corporate_hedonism|Corporate Hedonism]] **or** [[Civics/civic_secret_societies_corporate|Influential Cartel]]) **and** ([[Civics/civic_criminal_heritage|Criminal Heritage]] **or** [[Civics/civic_ruthless_competition|Ruthless Competition]])) **and** (Fail Text: cannot form High Society Clubs! **and** not (Worker Coop Empire condition **and** Anarchist Empire condition **and** [[Civics/civic_shared_burden|Syndicalism]])) **and** (Fail Text: Requires Planetary Capital on colony. **and** (Planetary Capital **or** System Capital-Complex **or** Imperial Palace)))

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
