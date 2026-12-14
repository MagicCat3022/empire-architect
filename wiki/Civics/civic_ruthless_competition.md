---
entity_type: "civic"
game_id: "civic_ruthless_competition"
name: "Ruthless Competition"
aliases:
  - "Ruthless Competition"
source_type: "vanilla-override"
job_count: 18
job_variant_count: 0
council_position_count: 0
cover: "[[Assets/Icons/Civics/civic_ruthless_competition.png]]"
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

# Ruthless Competition

![[Assets/Icons/Civics/civic_ruthless_competition.png|112]]

> [!summary] At a glance
> The working cass in this Megacorporation are constantly vying with each other in ruthless competition to get the scraps left by the ruling owner class. Their worlds consist of union busting, unregulated factories, and unregulated mines. Even more this undermining of organized labor isn't relegated to their own worlds. It's a dog-eat-dog galaxy.

## Civic effects

- Obligated to live under Stratified Economy living standards.
- Can build Branch Offices on the planet of any empire, including megacorps, that has no war or active truce.
- Can build special labor suppressing Corporate Buildings.

### Scripted modifiers

- **Species Leader Exp Gain:** +0.1
- **Intel Decryption:** +1
- **Leader Pool Size:** +1
- **Attunement The Instrument Of Desire:** `@civic_attunement1`

## Job interactions

### [[Jobs/bureaucrat|Bureaucrat]]

- Provided through **Pirate Haven** (+100 jobs)

### [[Jobs/corrupt_bureaucrat|Corrupt Bureaucrat]]

- Planet effects — Capitalism Ethic Attraction: +10% — when Branch Office
- Provided through **Operational Headquarters** (+100 jobs)

### [[Jobs/corrupt_entertainer|Corrupt Entertainer]]

- Planet effects — Capitalism Ethic Attraction: +10% — when Branch Office
- Provided through **High Society Clubs** (+100 jobs)

### [[Jobs/corrupt_gladiator|Corrupt Gladiator]]

- Planet effects — Capitalism Ethic Attraction: +10% — when Branch Office

### [[Jobs/corrupt_lawyer|Corrupt Lawyer]]

- Planet effects — Socialism Ethic Attraction: -35% — when Branch Office
- Provided through **Union-Busting Lawfirm** (+100 jobs)

### [[Jobs/corrupt_manager|Corrupt Manager]]

- Planet effects — Capitalism Ethic Attraction: +10% — when Branch Office
- Provided through **Unregulated Factories** (+100 jobs)
- Provided through **Wrecking Yards** (+100 jobs)

### [[Jobs/corrupt_healthcare|Corrupt Medical Worker]]

- Provided through **Operational Headquarters** (+1 jobs)

### [[Jobs/corrupt_priest|Corrupt Priest]]

- Planet effects — Capitalism Ethic Attraction: +10% — when Branch Office
- Provided through **Infiltrated Church** (+100 jobs)
- Provided through **Subversive Shrine** (+200 jobs)

### [[Jobs/corrupt_researcher|Corrupt Researcher]]

- Planet effects — Capitalism Ethic Attraction: +5% — when Branch Office
- Provided through **Unregulated Research Labs** (+100 jobs)

### [[Jobs/criminal|Criminal]]

- Provided through **Bio-Reprocessing Plants** (+100 jobs)
- Provided through **Pirate Haven** (+100 jobs)
- Provided through **Private Security Company** (+100 jobs)
- Provided through **Wildcat Mining Operations** (+100 jobs)
- Provided through **Wrecking Yards** (+100 jobs)

### [[Jobs/enforcer|Enforcer]]

- Provided through **Private Security Company** (+100 jobs)
- Provided through **Private Security Company** (+200 jobs)

### [[Jobs/farmer|Farmer]]

- Provided through **Bio-Reprocessing Plants** (+100 jobs)

### [[Jobs/miner|Miner]]

- Provided through **Wildcat Mining Operations** (+100 jobs)

### [[Jobs/commandante_pirate_offworld|Offworld Pirate Captain]]

- Provided through **Pirate Haven** (-100 jobs)
- Provided through **Pirate Haven** (+100 jobs)
- Provided through **Private Security Company** (+100 jobs)

### [[Jobs/steward_pirate_offworld|Offworld Steward Captain]]

- Provided through **Pirate Haven** (-100 jobs)
- Provided through **Pirate Haven** (+100 jobs)

### [[Jobs/politician|Politician]]

- Provided through **Pirate Haven** (+100 jobs)

### [[Jobs/soldier|Soldier]]

- Provided through **Pirate Haven** (+100 jobs)

## Requirements

### Empire availability

- **One of the following must be true:**
  - Corporate
  - [[Civics/civic_galactic_sovereign_megacorp|Corporate Sovereign]]

### Selection requirements

- **Ethics**
  - **All of the following must be true:**
    - **One of the following must be true:**
      - Authoritarian
      - Fanatic Authoritarian
    - **One of the following must be true:**
      - Competitive
      - Fanatic Competitive
- **Civics**
  - **None of the following may be true:**
    - [[Civics/civic_meritocracy|Ascended Meritocracy]]
    - [[Civics/civic_criminal_heritage|Criminal Heritage]]
    - [[Civics/civic_military_dictatorship_corporate|Pirate Lord]]
    - [[Civics/civic_worker_coop|Worker Cooperative]]

> [!info]- Technical details and source
> **Game ID:** `civic_ruthless_competition`
>
> **Classification:** Vanilla Override
>
> **Effective source:** [`common/governments/civics/EaC_civics.txt:7344-7422`](../../common/governments/civics/EaC_civics.txt)
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_ruthless_competition|Ruthless Competition]] → [[Jobs/bureaucrat|Bureaucrat]] · provides jobs through a structure** (`derived`) — structure availability in `building_pirate_haven` (scripted triggers followed) — [`common/buildings/ethic_branch_office_buildings.txt:4017`](../../common/buildings/ethic_branch_office_buildings.txt)
> >   - Interaction: Provided through **Pirate Haven** (+100 jobs)
> >   - Condition: ((Branch Office **and** (Pirate Empire condition **or** Illegal Criminal condition)) **and** (Overlord: Prev.branch Office Owner **or** (Commercial Pact: Prev.owner **or** In Federation With: Prev.owner **or** Criminal Syndicate **or** [[Civics/civic_ruthless_competition|Ruthless Competition]]) **or** (Fail Text: Trade Pact **and** (Observation Outpost **and** Modifier: Trade Pact))))
> > - **[[Civics/civic_ruthless_competition|Ruthless Competition]] → [[Jobs/commandante_pirate_offworld|Offworld Pirate Captain]] · provides jobs through a structure** (`derived`) — structure availability in `building_pirate_haven` (scripted triggers followed) — [`common/buildings/ethic_branch_office_buildings.txt:3992`](../../common/buildings/ethic_branch_office_buildings.txt)
> >   - Interaction: Provided through **Pirate Haven** (-100 jobs)
> >   - Condition: ((Branch Office **and** (Pirate Empire condition **or** Illegal Criminal condition)) **and** (Overlord: Prev.branch Office Owner **or** (Commercial Pact: Prev.owner **or** In Federation With: Prev.owner **or** Criminal Syndicate **or** [[Civics/civic_ruthless_competition|Ruthless Competition]]) **or** (Fail Text: Trade Pact **and** (Observation Outpost **and** Modifier: Trade Pact))))
> > - **[[Civics/civic_ruthless_competition|Ruthless Competition]] → [[Jobs/commandante_pirate_offworld|Offworld Pirate Captain]] · provides jobs through a structure** (`derived`) — structure availability in `building_pirate_haven` (scripted triggers followed) — [`common/buildings/ethic_branch_office_buildings.txt:3981`](../../common/buildings/ethic_branch_office_buildings.txt)
> >   - Interaction: Provided through **Pirate Haven** (+100 jobs)
> >   - Condition: ((Branch Office **and** (Pirate Empire condition **or** Illegal Criminal condition)) **and** (Overlord: Prev.branch Office Owner **or** (Commercial Pact: Prev.owner **or** In Federation With: Prev.owner **or** Criminal Syndicate **or** [[Civics/civic_ruthless_competition|Ruthless Competition]]) **or** (Fail Text: Trade Pact **and** (Observation Outpost **and** Modifier: Trade Pact))))
> > - **[[Civics/civic_ruthless_competition|Ruthless Competition]] → [[Jobs/commandante_pirate_offworld|Offworld Pirate Captain]] · provides jobs through a structure** (`derived`) — structure availability in `building_private_security` — [`common/buildings/ethic_branch_office_buildings.txt:2786`](../../common/buildings/ethic_branch_office_buildings.txt)
> >   - Interaction: Provided through **Private Security Company** (+100 jobs)
> >   - Condition: (Branch Office **and** (Overlord: Prev.branch Office Owner **or** (Commercial Pact: Prev.owner **or** In Federation With: Prev.owner **or** Criminal Syndicate **or** [[Civics/civic_ruthless_competition|Ruthless Competition]]) **or** (Fail Text: Trade Pact **and** (Observation Outpost **and** Modifier: Trade Pact))))
> > - **[[Civics/civic_ruthless_competition|Ruthless Competition]] → [[Jobs/corrupt_bureaucrat|Corrupt Bureaucrat]] · changes output or upkeep** (`exact`) — conditional job block `triggered_planet_modifier` — [`common/pop_jobs/heritage_criminal_jobs.txt:267-277`](../../common/pop_jobs/heritage_criminal_jobs.txt)
> >   - Interaction: Planet effects — Capitalism Ethic Attraction: +10% — when Branch Office
> >   - Condition: (Branch Office **and** [[Civics/civic_ruthless_competition|Ruthless Competition]])
> > - **[[Civics/civic_ruthless_competition|Ruthless Competition]] → [[Jobs/corrupt_bureaucrat|Corrupt Bureaucrat]] · provides jobs through a structure** (`derived`) — structure availability in `building_criminal_headquarters` — [`common/buildings/expanded_branch_office_buildings.txt:26`](../../common/buildings/expanded_branch_office_buildings.txt)
> >   - Interaction: Provided through **Operational Headquarters** (+100 jobs)
> >   - Condition: (Branch Office **and** ([[Civics/civic_criminal_heritage|Criminal Heritage]] **or** [[Civics/civic_ruthless_competition|Ruthless Competition]]))
> > - **[[Civics/civic_ruthless_competition|Ruthless Competition]] → [[Jobs/corrupt_entertainer|Corrupt Entertainer]] · changes output or upkeep** (`exact`) — conditional job block `triggered_planet_modifier` — [`common/pop_jobs/heritage_criminal_jobs.txt:644-654`](../../common/pop_jobs/heritage_criminal_jobs.txt)
> >   - Interaction: Planet effects — Capitalism Ethic Attraction: +10% — when Branch Office
> >   - Condition: (Branch Office **and** [[Civics/civic_ruthless_competition|Ruthless Competition]])
> > - **[[Civics/civic_ruthless_competition|Ruthless Competition]] → [[Jobs/corrupt_entertainer|Corrupt Entertainer]] · provides jobs through a structure** (`derived`) — structure availability in `building_high_society_clubs` — [`common/buildings/expanded_branch_office_buildings.txt:111`](../../common/buildings/expanded_branch_office_buildings.txt)
> >   - Interaction: Provided through **High Society Clubs** (+100 jobs)
> >   - Condition: ((Branch Office **and** (([[Civics/civic_corporate_hedonism|Corporate Hedonism]] **or** [[Civics/civic_secret_societies_corporate|Influential Cartel]]) **and** ([[Civics/civic_criminal_heritage|Criminal Heritage]] **or** [[Civics/civic_ruthless_competition|Ruthless Competition]]))) **and** ((Fail Text: cannot form High Society Clubs! **and** not (Worker Coop Empire condition **and** Anarchist Empire condition **and** [[Civics/civic_shared_burden|Syndicalism]])) **and** (Fail Text: Requires Planetary Capital on colony. **and** (Planetary Capital **or** System Capital-Complex **or** Imperial Palace))))
> > - **[[Civics/civic_ruthless_competition|Ruthless Competition]] → [[Jobs/corrupt_gladiator|Corrupt Gladiator]] · changes output or upkeep** (`exact`) — conditional job block `triggered_planet_modifier` — [`common/pop_jobs/heritage_criminal_jobs.txt:717-727`](../../common/pop_jobs/heritage_criminal_jobs.txt)
> >   - Interaction: Planet effects — Capitalism Ethic Attraction: +10% — when Branch Office
> >   - Condition: (Branch Office **and** [[Civics/civic_ruthless_competition|Ruthless Competition]])
> > - **[[Civics/civic_ruthless_competition|Ruthless Competition]] → [[Jobs/corrupt_healthcare|Corrupt Medical Worker]] · provides jobs through a structure** (`derived`) — structure availability in `building_criminal_headquarters` — [`common/buildings/expanded_branch_office_buildings.txt:49`](../../common/buildings/expanded_branch_office_buildings.txt)
> >   - Interaction: Provided through **Operational Headquarters** (+1 jobs)
> >   - Condition: (Branch Office **and** ([[Civics/civic_criminal_heritage|Criminal Heritage]] **or** [[Civics/civic_ruthless_competition|Ruthless Competition]]))
> > - **[[Civics/civic_ruthless_competition|Ruthless Competition]] → [[Jobs/corrupt_lawyer|Corrupt Lawyer]] · changes output or upkeep** (`exact`) — conditional job block `triggered_planet_modifier` — [`common/pop_jobs/heritage_criminal_jobs.txt:482-492`](../../common/pop_jobs/heritage_criminal_jobs.txt)
> >   - Interaction: Planet effects — Socialism Ethic Attraction: -35% — when Branch Office
> >   - Condition: (Branch Office **and** [[Civics/civic_ruthless_competition|Ruthless Competition]])
> > - **[[Civics/civic_ruthless_competition|Ruthless Competition]] → [[Jobs/corrupt_lawyer|Corrupt Lawyer]] · provides jobs through a structure** (`derived`) — structure availability in `building_union_busting_lawfirm` — [`common/buildings/expanded_branch_office_buildings.txt:262`](../../common/buildings/expanded_branch_office_buildings.txt)
> >   - Interaction: Provided through **Union-Busting Lawfirm** (+100 jobs)
> >   - Condition: ((Branch Office **and** (([[Civics/civic_indentured_assets|Indentured Assets]] **or** [[Civics/civic_state_monopoly|Ruthless Capitalism]]) **and** ([[Civics/civic_criminal_heritage|Criminal Heritage]] **or** [[Civics/civic_ruthless_competition|Ruthless Competition]]))) **and** (Fail Text: Requires Planetary Capital on colony. **and** (Planetary Capital **or** System Capital-Complex **or** Imperial Palace)))
> > - **[[Civics/civic_ruthless_competition|Ruthless Competition]] → [[Jobs/corrupt_manager|Corrupt Manager]] · changes output or upkeep** (`exact`) — conditional job block `triggered_planet_modifier` — [`common/pop_jobs/heritage_criminal_jobs.txt:536-546`](../../common/pop_jobs/heritage_criminal_jobs.txt)
> >   - Interaction: Planet effects — Capitalism Ethic Attraction: +10% — when Branch Office
> >   - Condition: (Branch Office **and** [[Civics/civic_ruthless_competition|Ruthless Competition]])
> > - **[[Civics/civic_ruthless_competition|Ruthless Competition]] → [[Jobs/corrupt_manager|Corrupt Manager]] · provides jobs through a structure** (`derived`) — structure availability in `building_unregulated_factories` — [`common/buildings/expanded_branch_office_buildings.txt:331`](../../common/buildings/expanded_branch_office_buildings.txt)
> >   - Interaction: Provided through **Unregulated Factories** (+100 jobs)
> >   - Condition: ((Branch Office **and** (([[Civics/civic_corporate_crafters|Mastercraft Inc.]] **or** [[Civics/civic_wasteful_consumerism_corporate|Wasteful Consumerism Corporate]]) **and** (Criminal Syndicate **or** [[Civics/civic_ruthless_competition|Ruthless Competition]]))) **and** (Fail Text: Requires Planetary Capital on colony. **and** (Planetary Capital **or** System Capital-Complex **or** Imperial Palace)))
> > - **[[Civics/civic_ruthless_competition|Ruthless Competition]] → [[Jobs/corrupt_manager|Corrupt Manager]] · provides jobs through a structure** (`derived`) — structure availability in `building_wrecking_yards` (scripted triggers followed) — [`common/buildings/ethic_branch_office_buildings.txt:3745`](../../common/buildings/ethic_branch_office_buildings.txt)
> >   - Interaction: Provided through **Wrecking Yards** (+100 jobs)
> >   - Condition: (Branch Office **and** (not Ai **and** ((Illegal Criminal condition **and** [[Civics/civic_criminal_heritage|Criminal Heritage]]) **or** [[Civics/civic_ruthless_competition|Ruthless Competition]])))
> > - **[[Civics/civic_ruthless_competition|Ruthless Competition]] → [[Jobs/corrupt_priest|Corrupt Priest]] · changes output or upkeep** (`exact`) — conditional job block `triggered_planet_modifier` — [`common/pop_jobs/heritage_criminal_jobs.txt:589-599`](../../common/pop_jobs/heritage_criminal_jobs.txt)
> >   - Interaction: Planet effects — Capitalism Ethic Attraction: +10% — when Branch Office
> >   - Condition: (Branch Office **and** [[Civics/civic_ruthless_competition|Ruthless Competition]])
> > - **[[Civics/civic_ruthless_competition|Ruthless Competition]] → [[Jobs/corrupt_priest|Corrupt Priest]] · provides jobs through a structure** (`derived`) — structure availability in `building_infiltrated_church` — [`common/buildings/expanded_branch_office_buildings.txt:181`](../../common/buildings/expanded_branch_office_buildings.txt)
> >   - Interaction: Provided through **Infiltrated Church** (+100 jobs)
> >   - Condition: ((Branch Office **and** (([[Civics/civic_gospel_of_the_masses|Gospel of the Masses]] **or** [[Civics/civic_corporate_superstitious_beliefs|Fortune Enterprise]]) **and** ([[Civics/civic_criminal_heritage|Criminal Heritage]] **or** [[Civics/civic_ruthless_competition|Ruthless Competition]]))) **and** (Fail Text: Requires Planetary Capital on colony. **and** (Planetary Capital **or** System Capital-Complex **or** Imperial Palace)))
> > - **[[Civics/civic_ruthless_competition|Ruthless Competition]] → [[Jobs/corrupt_priest|Corrupt Priest]] · provides jobs through a structure** (`derived`) — structure availability in `building_subversive_shrine` (scripted triggers followed) — [`common/buildings/ethic_branch_office_buildings.txt:5266`](../../common/buildings/ethic_branch_office_buildings.txt)
> >   - Interaction: Provided through **Subversive Shrine** (+200 jobs)
> >   - Condition: (Branch Office **and** ([[Civics/civic_gospel_of_the_masses|Gospel of the Masses]] **and** (Illegal Criminal condition **or** [[Civics/civic_criminal_heritage|Criminal Heritage]] **or** [[Civics/civic_ruthless_competition|Ruthless Competition]])))
> > - **[[Civics/civic_ruthless_competition|Ruthless Competition]] → [[Jobs/corrupt_researcher|Corrupt Researcher]] · changes output or upkeep** (`exact`) — conditional job block `triggered_planet_modifier` — [`common/pop_jobs/heritage_criminal_jobs.txt:430-440`](../../common/pop_jobs/heritage_criminal_jobs.txt)
> >   - Interaction: Planet effects — Capitalism Ethic Attraction: +5% — when Branch Office
> >   - Condition: (Branch Office **and** [[Civics/civic_ruthless_competition|Ruthless Competition]])
> > - **[[Civics/civic_ruthless_competition|Ruthless Competition]] → [[Jobs/corrupt_researcher|Corrupt Researcher]] · provides jobs through a structure** (`derived`) — structure availability in `building_unregulated_research_labs` — [`common/buildings/expanded_branch_office_buildings.txt:400`](../../common/buildings/expanded_branch_office_buildings.txt)
> >   - Interaction: Provided through **Unregulated Research Labs** (+100 jobs)
> >   - Condition: ((Branch Office **and** (([[Civics/civic_twisted_experimenters_corporate|Judicial R&D]] **or** [[Civics/civic_augmentation_bazaars|Augmentation Bazaars]]) **and** (Criminal Syndicate **or** [[Civics/civic_ruthless_competition|Ruthless Competition]]))) **and** (Fail Text: Requires Planetary Capital on colony. **and** (Planetary Capital **or** System Capital-Complex **or** Imperial Palace)))
> > - **[[Civics/civic_ruthless_competition|Ruthless Competition]] → [[Jobs/criminal|Criminal]] · provides jobs through a structure** (`derived`) — structure availability in `building_bio_reprocessing_facilities` (scripted triggers followed) — [`common/buildings/ethic_branch_office_buildings.txt:3377`](../../common/buildings/ethic_branch_office_buildings.txt)
> >   - Interaction: Provided through **Bio-Reprocessing Plants** (+100 jobs)
> >   - Condition: (Branch Office **and** (not Ai **and** ((Illegal Criminal condition **and** [[Civics/civic_criminal_heritage|Criminal Heritage]]) **or** [[Civics/civic_ruthless_competition|Ruthless Competition]])) **and** not (Planet Class: Hive World **or** Planet Class: Machine World **or** Planet Class: Relic World))
> > - **[[Civics/civic_ruthless_competition|Ruthless Competition]] → [[Jobs/criminal|Criminal]] · provides jobs through a structure** (`derived`) — structure availability in `building_pirate_haven` (scripted triggers followed) — [`common/buildings/ethic_branch_office_buildings.txt:3970`](../../common/buildings/ethic_branch_office_buildings.txt)
> >   - Interaction: Provided through **Pirate Haven** (+100 jobs)
> >   - Condition: ((Branch Office **and** (Pirate Empire condition **or** Illegal Criminal condition)) **and** (Overlord: Prev.branch Office Owner **or** (Commercial Pact: Prev.owner **or** In Federation With: Prev.owner **or** Criminal Syndicate **or** [[Civics/civic_ruthless_competition|Ruthless Competition]]) **or** (Fail Text: Trade Pact **and** (Observation Outpost **and** Modifier: Trade Pact))))
> > - **[[Civics/civic_ruthless_competition|Ruthless Competition]] → [[Jobs/criminal|Criminal]] · provides jobs through a structure** (`derived`) — structure availability in `building_private_security` — [`common/buildings/ethic_branch_office_buildings.txt:2760`](../../common/buildings/ethic_branch_office_buildings.txt); structure availability in `building_private_security` — [`common/buildings/ethic_branch_office_buildings.txt:2773`](../../common/buildings/ethic_branch_office_buildings.txt)
> >   - Interaction: Provided through **Private Security Company** (+100 jobs)
> >   - Condition: (Branch Office **and** (Overlord: Prev.branch Office Owner **or** (Commercial Pact: Prev.owner **or** In Federation With: Prev.owner **or** Criminal Syndicate **or** [[Civics/civic_ruthless_competition|Ruthless Competition]]) **or** (Fail Text: Trade Pact **and** (Observation Outpost **and** Modifier: Trade Pact))))
> > - **[[Civics/civic_ruthless_competition|Ruthless Competition]] → [[Jobs/criminal|Criminal]] · provides jobs through a structure** (`derived`) — structure availability in `building_wildcat_miners` (scripted triggers followed) — [`common/buildings/ethic_branch_office_buildings.txt:3197`](../../common/buildings/ethic_branch_office_buildings.txt)
> >   - Interaction: Provided through **Wildcat Mining Operations** (+100 jobs)
> >   - Condition: (Branch Office **and** ((Illegal Criminal condition **and** [[Civics/civic_criminal_heritage|Criminal Heritage]]) **or** [[Civics/civic_ruthless_competition|Ruthless Competition]]) **and** not Artificial **and** not (Planet Class: Hive World **or** Planet Class: Machine World **or** Planet Class: Ecumenopolis))
> > - **[[Civics/civic_ruthless_competition|Ruthless Competition]] → [[Jobs/criminal|Criminal]] · provides jobs through a structure** (`derived`) — structure availability in `building_wrecking_yards` (scripted triggers followed) — [`common/buildings/ethic_branch_office_buildings.txt:3744`](../../common/buildings/ethic_branch_office_buildings.txt)
> >   - Interaction: Provided through **Wrecking Yards** (+100 jobs)
> >   - Condition: (Branch Office **and** (not Ai **and** ((Illegal Criminal condition **and** [[Civics/civic_criminal_heritage|Criminal Heritage]]) **or** [[Civics/civic_ruthless_competition|Ruthless Competition]])))
> > - **[[Civics/civic_ruthless_competition|Ruthless Competition]] → [[Jobs/dystopian_enforcer|Enforcer]] · provides jobs through a structure** (`derived`) — structure availability in `building_private_security` — [`common/buildings/ethic_branch_office_buildings.txt:2774`](../../common/buildings/ethic_branch_office_buildings.txt)
> >   - Interaction: Provided through **Private Security Company** (+100 jobs)
> >   - Condition: (Branch Office **and** (Overlord: Prev.branch Office Owner **or** (Commercial Pact: Prev.owner **or** In Federation With: Prev.owner **or** Criminal Syndicate **or** [[Civics/civic_ruthless_competition|Ruthless Competition]]) **or** (Fail Text: Trade Pact **and** (Observation Outpost **and** Modifier: Trade Pact))))
> > - **[[Civics/civic_ruthless_competition|Ruthless Competition]] → [[Jobs/dystopian_enforcer|Enforcer]] · provides jobs through a structure** (`derived`) — structure availability in `building_private_security` — [`common/buildings/ethic_branch_office_buildings.txt:2748`](../../common/buildings/ethic_branch_office_buildings.txt)
> >   - Interaction: Provided through **Private Security Company** (+200 jobs)
> >   - Condition: (Branch Office **and** (Overlord: Prev.branch Office Owner **or** (Commercial Pact: Prev.owner **or** In Federation With: Prev.owner **or** Criminal Syndicate **or** [[Civics/civic_ruthless_competition|Ruthless Competition]]) **or** (Fail Text: Trade Pact **and** (Observation Outpost **and** Modifier: Trade Pact))))
> > - **[[Civics/civic_ruthless_competition|Ruthless Competition]] → [[Jobs/enforcer|Enforcer]] · provides jobs through a structure** (`derived`) — structure availability in `building_private_security` — [`common/buildings/ethic_branch_office_buildings.txt:2761`](../../common/buildings/ethic_branch_office_buildings.txt)
> >   - Interaction: Provided through **Private Security Company** (+100 jobs)
> >   - Condition: (Branch Office **and** (Overlord: Prev.branch Office Owner **or** (Commercial Pact: Prev.owner **or** In Federation With: Prev.owner **or** Criminal Syndicate **or** [[Civics/civic_ruthless_competition|Ruthless Competition]]) **or** (Fail Text: Trade Pact **and** (Observation Outpost **and** Modifier: Trade Pact))))
> > - **[[Civics/civic_ruthless_competition|Ruthless Competition]] → [[Jobs/enforcer|Enforcer]] · provides jobs through a structure** (`derived`) — structure availability in `building_private_security` — [`common/buildings/ethic_branch_office_buildings.txt:2736`](../../common/buildings/ethic_branch_office_buildings.txt)
> >   - Interaction: Provided through **Private Security Company** (+200 jobs)
> >   - Condition: (Branch Office **and** (Overlord: Prev.branch Office Owner **or** (Commercial Pact: Prev.owner **or** In Federation With: Prev.owner **or** Criminal Syndicate **or** [[Civics/civic_ruthless_competition|Ruthless Competition]]) **or** (Fail Text: Trade Pact **and** (Observation Outpost **and** Modifier: Trade Pact))))
> > - **[[Civics/civic_ruthless_competition|Ruthless Competition]] → [[Jobs/farmer|Farmer]] · provides jobs through a structure** (`derived`) — structure availability in `building_bio_reprocessing_facilities` (scripted triggers followed) — [`common/buildings/ethic_branch_office_buildings.txt:3376`](../../common/buildings/ethic_branch_office_buildings.txt)
> >   - Interaction: Provided through **Bio-Reprocessing Plants** (+100 jobs)
> >   - Condition: (Branch Office **and** (not Ai **and** ((Illegal Criminal condition **and** [[Civics/civic_criminal_heritage|Criminal Heritage]]) **or** [[Civics/civic_ruthless_competition|Ruthless Competition]])) **and** not (Planet Class: Hive World **or** Planet Class: Machine World **or** Planet Class: Relic World))
> > - **[[Civics/civic_ruthless_competition|Ruthless Competition]] → [[Jobs/miner|Miner]] · provides jobs through a structure** (`derived`) — structure availability in `building_wildcat_miners` (scripted triggers followed) — [`common/buildings/ethic_branch_office_buildings.txt:3196`](../../common/buildings/ethic_branch_office_buildings.txt)
> >   - Interaction: Provided through **Wildcat Mining Operations** (+100 jobs)
> >   - Condition: (Branch Office **and** ((Illegal Criminal condition **and** [[Civics/civic_criminal_heritage|Criminal Heritage]]) **or** [[Civics/civic_ruthless_competition|Ruthless Competition]]) **and** not Artificial **and** not (Planet Class: Hive World **or** Planet Class: Machine World **or** Planet Class: Ecumenopolis))
> > - **[[Civics/civic_ruthless_competition|Ruthless Competition]] → [[Jobs/politician|Politician]] · provides jobs through a structure** (`derived`) — structure availability in `building_pirate_haven` (scripted triggers followed) — [`common/buildings/ethic_branch_office_buildings.txt:3993`](../../common/buildings/ethic_branch_office_buildings.txt)
> >   - Interaction: Provided through **Pirate Haven** (+100 jobs)
> >   - Condition: ((Branch Office **and** (Pirate Empire condition **or** Illegal Criminal condition)) **and** (Overlord: Prev.branch Office Owner **or** (Commercial Pact: Prev.owner **or** In Federation With: Prev.owner **or** Criminal Syndicate **or** [[Civics/civic_ruthless_competition|Ruthless Competition]]) **or** (Fail Text: Trade Pact **and** (Observation Outpost **and** Modifier: Trade Pact))))
> > - **[[Civics/civic_ruthless_competition|Ruthless Competition]] → [[Jobs/soldier|Soldier]] · provides jobs through a structure** (`derived`) — structure availability in `building_pirate_haven` (scripted triggers followed) — [`common/buildings/ethic_branch_office_buildings.txt:4005`](../../common/buildings/ethic_branch_office_buildings.txt)
> >   - Interaction: Provided through **Pirate Haven** (+100 jobs)
> >   - Condition: ((Branch Office **and** (Pirate Empire condition **or** Illegal Criminal condition)) **and** (Overlord: Prev.branch Office Owner **or** (Commercial Pact: Prev.owner **or** In Federation With: Prev.owner **or** Criminal Syndicate **or** [[Civics/civic_ruthless_competition|Ruthless Competition]]) **or** (Fail Text: Trade Pact **and** (Observation Outpost **and** Modifier: Trade Pact))))
> > - **[[Civics/civic_ruthless_competition|Ruthless Competition]] → [[Jobs/steward_pirate_offworld|Offworld Steward Captain]] · provides jobs through a structure** (`derived`) — structure availability in `building_pirate_haven` (scripted triggers followed) — [`common/buildings/ethic_branch_office_buildings.txt:4016`](../../common/buildings/ethic_branch_office_buildings.txt)
> >   - Interaction: Provided through **Pirate Haven** (-100 jobs)
> >   - Condition: ((Branch Office **and** (Pirate Empire condition **or** Illegal Criminal condition)) **and** (Overlord: Prev.branch Office Owner **or** (Commercial Pact: Prev.owner **or** In Federation With: Prev.owner **or** Criminal Syndicate **or** [[Civics/civic_ruthless_competition|Ruthless Competition]]) **or** (Fail Text: Trade Pact **and** (Observation Outpost **and** Modifier: Trade Pact))))
> > - **[[Civics/civic_ruthless_competition|Ruthless Competition]] → [[Jobs/steward_pirate_offworld|Offworld Steward Captain]] · provides jobs through a structure** (`derived`) — structure availability in `building_pirate_haven` (scripted triggers followed) — [`common/buildings/ethic_branch_office_buildings.txt:4004`](../../common/buildings/ethic_branch_office_buildings.txt)
> >   - Interaction: Provided through **Pirate Haven** (+100 jobs)
> >   - Condition: ((Branch Office **and** (Pirate Empire condition **or** Illegal Criminal condition)) **and** (Overlord: Prev.branch Office Owner **or** (Commercial Pact: Prev.owner **or** In Federation With: Prev.owner **or** Criminal Syndicate **or** [[Civics/civic_ruthless_competition|Ruthless Competition]]) **or** (Fail Text: Trade Pact **and** (Observation Outpost **and** Modifier: Trade Pact))))

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
