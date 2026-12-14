---
entity_type: "civic"
game_id: "civic_criminal_heritage"
name: "Criminal Heritage"
aliases:
  - "Criminal Heritage"
source_type: "vanilla-override"
job_count: 11
job_variant_count: 2
council_position_count: 0
cover: "[[Assets/Icons/Civics/civic_criminal_heritage.png]]"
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

# Criminal Heritage

![[Assets/Icons/Civics/civic_criminal_heritage.png|112]]

> [!summary] At a glance
> This Megacorporation can trace its origins back to a crime syndicate that eventually grew powerful enough to supplant all forms of local government.
>
> Allows use of Criminal Market and Crime Economy policies

## Civic effects

Can build Branch Offices on the planet of any regular empire they have no war or active truce with
Crime on Branch Office Planets increases Branch Office Value
Can build special Crime-increasing Corporate Buildings

### Scripted modifiers

- **Spy Network Daily Value:** +20%
- **Intel Decryption:** +1

## Job interactions

### [[Jobs/corrupt_bureaucrat|Corrupt Bureaucrat]]

- Provided through **Operational Headquarters** (+100 jobs)

### [[Jobs/corrupt_entertainer|Corrupt Entertainer]]

- Provided through **High Society Clubs** (+100 jobs)
- Provided through **Underground Clubs** (+100 jobs)

### [[Jobs/corrupt_lawyer|Corrupt Lawyer]]

- Provided through **Union-Busting Lawfirm** (+100 jobs)

### [[Jobs/corrupt_manager|Corrupt Manager]]

- Provided through **Wrecking Yards** (+100 jobs)

### [[Jobs/corrupt_healthcare|Corrupt Medical Worker]]

- Provided through **Operational Headquarters** (+1 jobs)
- Provided through **Concealed Drug Labs** (+100 jobs)

### [[Jobs/corrupt_priest|Corrupt Priest]]

- Provided through **Infiltrated Church** (+100 jobs)
- Provided through **Subversive Shrine** (+200 jobs)

### [[Jobs/criminal|Criminal]]

- Provided through **Bio-Reprocessing Plants** (+100 jobs)
- Provided through **Illicit Research Labs** (+100 jobs)
- Provided through **Smuggler's Port** (+100 jobs)
- Provided through **Syndicate Front Corporations** (+100 jobs)
- Provided through **Concealed Drug Labs** (+100 jobs)
- Provided through **Wildcat Mining Operations** (+100 jobs)
- Provided through **Wrecking Yards** (+100 jobs)

### [[Jobs/enforcer|Enforcer]]

**Job variants**

- [[Jobs/Variants/enforcer--mob_boss_enforcer|Mob Boss Enforcer]] — replaces [[Jobs/enforcer|Enforcer]]
  - **All of the following must be true:**
    - not Enforcer Is Educator
    - [[Civics/civic_criminal_heritage|Criminal Heritage]]

### [[Jobs/entertainer|Entertainer]]

- Provided through **Underground Clubs** (+100 jobs)

### [[Jobs/farmer|Farmer]]

- Provided through **Bio-Reprocessing Plants** (+100 jobs)

### [[Jobs/miner|Miner]]

- Provided through **Wildcat Mining Operations** (+100 jobs)

### [[Jobs/trader|Trader]]

- Provided through **Smuggler's Port** (+100 jobs)

## Requirements

### Empire availability

- **One of the following must be true:**
  - Corporate
  - [[Civics/civic_galactic_sovereign_megacorp|Corporate Sovereign]]

### Selection requirements

- **Ethics**
  - **All of the following must be true:**
    - **None of the following may be true:**
      - Libertarian
      - Fanatic Libertarian
    - **One of the following must be true:**
      - Competitive
      - Fanatic Competitive
- **Civics**
  - **None of the following may be true:**
    - [[Civics/civic_military_dictatorship_corporate|Pirate Lord]]
    - [[Civics/civic_ruthless_competition|Ruthless Competition]]
- **Origin:** not Hard Reset

> [!info]- Technical details and source
> **Game ID:** `civic_criminal_heritage`
>
> **Classification:** Vanilla Override
>
> **Effective source:** [`common/governments/civics/EaC_civics.txt:7424-7481`](../../common/governments/civics/EaC_civics.txt)
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_criminal_heritage|Criminal Heritage]] → [[Jobs/corrupt_bureaucrat|Corrupt Bureaucrat]] · provides jobs through a structure** (`derived`) — structure availability in `building_criminal_headquarters` — [`common/buildings/expanded_branch_office_buildings.txt:26`](../../common/buildings/expanded_branch_office_buildings.txt)
> >   - Interaction: Provided through **Operational Headquarters** (+100 jobs)
> >   - Condition: (Branch Office **and** ([[Civics/civic_criminal_heritage|Criminal Heritage]] **or** [[Civics/civic_ruthless_competition|Ruthless Competition]]))
> > - **[[Civics/civic_criminal_heritage|Criminal Heritage]] → [[Jobs/corrupt_entertainer|Corrupt Entertainer]] · provides jobs through a structure** (`derived`) — structure availability in `building_high_society_clubs` — [`common/buildings/expanded_branch_office_buildings.txt:111`](../../common/buildings/expanded_branch_office_buildings.txt)
> >   - Interaction: Provided through **High Society Clubs** (+100 jobs)
> >   - Condition: ((Branch Office **and** (([[Civics/civic_corporate_hedonism|Corporate Hedonism]] **or** [[Civics/civic_secret_societies_corporate|Influential Cartel]]) **and** ([[Civics/civic_criminal_heritage|Criminal Heritage]] **or** [[Civics/civic_ruthless_competition|Ruthless Competition]]))) **and** ((Fail Text: cannot form High Society Clubs! **and** not (Worker Coop Empire condition **and** Anarchist Empire condition **and** [[Civics/civic_shared_burden|Syndicalism]])) **and** (Fail Text: Requires Planetary Capital on colony. **and** (Planetary Capital **or** System Capital-Complex **or** Imperial Palace))))
> > - **[[Civics/civic_criminal_heritage|Criminal Heritage]] → [[Jobs/corrupt_entertainer|Corrupt Entertainer]] · provides jobs through a structure** (`derived`) — structure availability in `building_underground_clubs` (scripted triggers followed) — [`common/buildings/ethic_branch_office_buildings.txt:4232`](../../common/buildings/ethic_branch_office_buildings.txt)
> >   - Interaction: Provided through **Underground Clubs** (+100 jobs)
> >   - Condition: (Branch Office **and** ((Illegal Criminal condition **or** [[Civics/civic_criminal_heritage|Criminal Heritage]]) **and** (Policy Flag: Prohibited **and** not Militarist)))
> > - **[[Civics/civic_criminal_heritage|Criminal Heritage]] → [[Jobs/corrupt_healthcare|Corrupt Medical Worker]] · provides jobs through a structure** (`derived`) — structure availability in `building_criminal_headquarters` — [`common/buildings/expanded_branch_office_buildings.txt:49`](../../common/buildings/expanded_branch_office_buildings.txt)
> >   - Interaction: Provided through **Operational Headquarters** (+1 jobs)
> >   - Condition: (Branch Office **and** ([[Civics/civic_criminal_heritage|Criminal Heritage]] **or** [[Civics/civic_ruthless_competition|Ruthless Competition]]))
> > - **[[Civics/civic_criminal_heritage|Criminal Heritage]] → [[Jobs/corrupt_healthcare|Corrupt Medical Worker]] · provides jobs through a structure** (`derived`) — structure availability in `building_underground_chemists` (scripted triggers followed) — [`common/buildings/ethic_branch_office_buildings.txt:3545`](../../common/buildings/ethic_branch_office_buildings.txt)
> >   - Interaction: Provided through **Concealed Drug Labs** (+100 jobs)
> >   - Condition: (Branch Office **and** (Illegal Criminal condition **or** [[Civics/civic_criminal_heritage|Criminal Heritage]]))
> > - **[[Civics/civic_criminal_heritage|Criminal Heritage]] → [[Jobs/corrupt_lawyer|Corrupt Lawyer]] · provides jobs through a structure** (`derived`) — structure availability in `building_union_busting_lawfirm` — [`common/buildings/expanded_branch_office_buildings.txt:262`](../../common/buildings/expanded_branch_office_buildings.txt)
> >   - Interaction: Provided through **Union-Busting Lawfirm** (+100 jobs)
> >   - Condition: ((Branch Office **and** (([[Civics/civic_indentured_assets|Indentured Assets]] **or** [[Civics/civic_state_monopoly|Ruthless Capitalism]]) **and** ([[Civics/civic_criminal_heritage|Criminal Heritage]] **or** [[Civics/civic_ruthless_competition|Ruthless Competition]]))) **and** (Fail Text: Requires Planetary Capital on colony. **and** (Planetary Capital **or** System Capital-Complex **or** Imperial Palace)))
> > - **[[Civics/civic_criminal_heritage|Criminal Heritage]] → [[Jobs/corrupt_manager|Corrupt Manager]] · provides jobs through a structure** (`derived`) — structure availability in `building_wrecking_yards` (scripted triggers followed) — [`common/buildings/ethic_branch_office_buildings.txt:3745`](../../common/buildings/ethic_branch_office_buildings.txt)
> >   - Interaction: Provided through **Wrecking Yards** (+100 jobs)
> >   - Condition: (Branch Office **and** (not Ai **and** ((Illegal Criminal condition **and** [[Civics/civic_criminal_heritage|Criminal Heritage]]) **or** [[Civics/civic_ruthless_competition|Ruthless Competition]])))
> > - **[[Civics/civic_criminal_heritage|Criminal Heritage]] → [[Jobs/corrupt_priest|Corrupt Priest]] · provides jobs through a structure** (`derived`) — structure availability in `building_infiltrated_church` — [`common/buildings/expanded_branch_office_buildings.txt:181`](../../common/buildings/expanded_branch_office_buildings.txt)
> >   - Interaction: Provided through **Infiltrated Church** (+100 jobs)
> >   - Condition: ((Branch Office **and** (([[Civics/civic_gospel_of_the_masses|Gospel of the Masses]] **or** [[Civics/civic_corporate_superstitious_beliefs|Fortune Enterprise]]) **and** ([[Civics/civic_criminal_heritage|Criminal Heritage]] **or** [[Civics/civic_ruthless_competition|Ruthless Competition]]))) **and** (Fail Text: Requires Planetary Capital on colony. **and** (Planetary Capital **or** System Capital-Complex **or** Imperial Palace)))
> > - **[[Civics/civic_criminal_heritage|Criminal Heritage]] → [[Jobs/corrupt_priest|Corrupt Priest]] · provides jobs through a structure** (`derived`) — structure availability in `building_subversive_shrine` (scripted triggers followed) — [`common/buildings/ethic_branch_office_buildings.txt:5266`](../../common/buildings/ethic_branch_office_buildings.txt)
> >   - Interaction: Provided through **Subversive Shrine** (+200 jobs)
> >   - Condition: (Branch Office **and** ([[Civics/civic_gospel_of_the_masses|Gospel of the Masses]] **and** (Illegal Criminal condition **or** [[Civics/civic_criminal_heritage|Criminal Heritage]] **or** [[Civics/civic_ruthless_competition|Ruthless Competition]])))
> > - **[[Civics/civic_criminal_heritage|Criminal Heritage]] → [[Jobs/criminal|Criminal]] · provides jobs through a structure** (`derived`) — structure availability in `building_bio_reprocessing_facilities` (scripted triggers followed) — [`common/buildings/ethic_branch_office_buildings.txt:3377`](../../common/buildings/ethic_branch_office_buildings.txt)
> >   - Interaction: Provided through **Bio-Reprocessing Plants** (+100 jobs)
> >   - Condition: (Branch Office **and** (not Ai **and** ((Illegal Criminal condition **and** [[Civics/civic_criminal_heritage|Criminal Heritage]]) **or** [[Civics/civic_ruthless_competition|Ruthless Competition]])) **and** not (Planet Class: Hive World **or** Planet Class: Machine World **or** Planet Class: Relic World))
> > - **[[Civics/civic_criminal_heritage|Criminal Heritage]] → [[Jobs/criminal|Criminal]] · provides jobs through a structure** (`derived`) — structure availability in `building_illicit_research_labs` (scripted triggers followed) — [`common/buildings/ethic_branch_office_buildings.txt:4547`](../../common/buildings/ethic_branch_office_buildings.txt)
> >   - Interaction: Provided through **Illicit Research Labs** (+100 jobs)
> >   - Condition: (Branch Office **and** (Illegal Criminal condition **or** [[Civics/civic_criminal_heritage|Criminal Heritage]]))
> > - **[[Civics/civic_criminal_heritage|Criminal Heritage]] → [[Jobs/criminal|Criminal]] · provides jobs through a structure** (`derived`) — structure availability in `building_smuggling_rings` (scripted triggers followed) — [`common/buildings/ethic_branch_office_buildings.txt:4798`](../../common/buildings/ethic_branch_office_buildings.txt)
> >   - Interaction: Provided through **Smuggler's Port** (+100 jobs)
> >   - Condition: (Branch Office **and** ([[Civics/civic_criminal_heritage|Criminal Heritage]] **or** Illegal Criminal condition))
> > - **[[Civics/civic_criminal_heritage|Criminal Heritage]] → [[Jobs/criminal|Criminal]] · provides jobs through a structure** (`derived`) — structure availability in `building_syndicate_outreach_office` (scripted triggers followed) — [`common/buildings/ethic_branch_office_buildings.txt:4403`](../../common/buildings/ethic_branch_office_buildings.txt)
> >   - Interaction: Provided through **Syndicate Front Corporations** (+100 jobs)
> >   - Condition: (Branch Office **and** (Illegal Criminal condition **or** [[Civics/civic_criminal_heritage|Criminal Heritage]]))
> > - **[[Civics/civic_criminal_heritage|Criminal Heritage]] → [[Jobs/criminal|Criminal]] · provides jobs through a structure** (`derived`) — structure availability in `building_underground_chemists` (scripted triggers followed) — [`common/buildings/ethic_branch_office_buildings.txt:3524`](../../common/buildings/ethic_branch_office_buildings.txt); structure availability in `building_underground_chemists` (scripted triggers followed) — [`common/buildings/ethic_branch_office_buildings.txt:3554`](../../common/buildings/ethic_branch_office_buildings.txt)
> >   - Interaction: Provided through **Concealed Drug Labs** (+100 jobs)
> >   - Condition: (Branch Office **and** (Illegal Criminal condition **or** [[Civics/civic_criminal_heritage|Criminal Heritage]]))
> > - **[[Civics/civic_criminal_heritage|Criminal Heritage]] → [[Jobs/criminal|Criminal]] · provides jobs through a structure** (`derived`) — structure availability in `building_wildcat_miners` (scripted triggers followed) — [`common/buildings/ethic_branch_office_buildings.txt:3197`](../../common/buildings/ethic_branch_office_buildings.txt)
> >   - Interaction: Provided through **Wildcat Mining Operations** (+100 jobs)
> >   - Condition: (Branch Office **and** ((Illegal Criminal condition **and** [[Civics/civic_criminal_heritage|Criminal Heritage]]) **or** [[Civics/civic_ruthless_competition|Ruthless Competition]]) **and** not Artificial **and** not (Planet Class: Hive World **or** Planet Class: Machine World **or** Planet Class: Ecumenopolis))
> > - **[[Civics/civic_criminal_heritage|Criminal Heritage]] → [[Jobs/criminal|Criminal]] · provides jobs through a structure** (`derived`) — structure availability in `building_wrecking_yards` (scripted triggers followed) — [`common/buildings/ethic_branch_office_buildings.txt:3744`](../../common/buildings/ethic_branch_office_buildings.txt)
> >   - Interaction: Provided through **Wrecking Yards** (+100 jobs)
> >   - Condition: (Branch Office **and** (not Ai **and** ((Illegal Criminal condition **and** [[Civics/civic_criminal_heritage|Criminal Heritage]]) **or** [[Civics/civic_ruthless_competition|Ruthless Competition]])))
> > - **[[Civics/civic_criminal_heritage|Criminal Heritage]] → [[Jobs/entertainer|Entertainer]] · provides jobs through a structure** (`derived`) — structure availability in `building_underground_clubs` (scripted triggers followed) — [`common/buildings/ethic_branch_office_buildings.txt:4231`](../../common/buildings/ethic_branch_office_buildings.txt)
> >   - Interaction: Provided through **Underground Clubs** (+100 jobs)
> >   - Condition: (Branch Office **and** ((Illegal Criminal condition **or** [[Civics/civic_criminal_heritage|Criminal Heritage]]) **and** (Policy Flag: Prohibited **and** not Militarist)))
> > - **[[Civics/civic_criminal_heritage|Criminal Heritage]] → [[Jobs/farmer|Farmer]] · provides jobs through a structure** (`derived`) — structure availability in `building_bio_reprocessing_facilities` (scripted triggers followed) — [`common/buildings/ethic_branch_office_buildings.txt:3376`](../../common/buildings/ethic_branch_office_buildings.txt)
> >   - Interaction: Provided through **Bio-Reprocessing Plants** (+100 jobs)
> >   - Condition: (Branch Office **and** (not Ai **and** ((Illegal Criminal condition **and** [[Civics/civic_criminal_heritage|Criminal Heritage]]) **or** [[Civics/civic_ruthless_competition|Ruthless Competition]])) **and** not (Planet Class: Hive World **or** Planet Class: Machine World **or** Planet Class: Relic World))
> > - **[[Civics/civic_criminal_heritage|Criminal Heritage]] → [[Jobs/miner|Miner]] · provides jobs through a structure** (`derived`) — structure availability in `building_wildcat_miners` (scripted triggers followed) — [`common/buildings/ethic_branch_office_buildings.txt:3196`](../../common/buildings/ethic_branch_office_buildings.txt)
> >   - Interaction: Provided through **Wildcat Mining Operations** (+100 jobs)
> >   - Condition: (Branch Office **and** ((Illegal Criminal condition **and** [[Civics/civic_criminal_heritage|Criminal Heritage]]) **or** [[Civics/civic_ruthless_competition|Ruthless Competition]]) **and** not Artificial **and** not (Planet Class: Hive World **or** Planet Class: Machine World **or** Planet Class: Ecumenopolis))
> > - **[[Civics/civic_criminal_heritage|Criminal Heritage]] → [[Jobs/trader|Trader]] · provides jobs through a structure** (`derived`) — structure availability in `building_smuggling_rings` (scripted triggers followed) — [`common/buildings/ethic_branch_office_buildings.txt:4797`](../../common/buildings/ethic_branch_office_buildings.txt)
> >   - Interaction: Provided through **Smuggler's Port** (+100 jobs)
> >   - Condition: (Branch Office **and** ([[Civics/civic_criminal_heritage|Criminal Heritage]] **or** Illegal Criminal condition))
> > - **[[Civics/civic_criminal_heritage|Criminal Heritage]] → [[Jobs/Variants/dystopian_enforcer--mob_boss_enforcer|Mob Boss Enforcer]] · is part of the variant condition** (`exact`) — swap trigger — [`common/pop_jobs/01_ruler_jobs_EaC.txt:801-812`](../../common/pop_jobs/01_ruler_jobs_EaC.txt)
> >   - Interaction: Part of the activation condition: (not Enforcer Is Educator **and** [[Civics/civic_criminal_heritage|Criminal Heritage]])
> >   - Condition: (not Enforcer Is Educator **and** [[Civics/civic_criminal_heritage|Criminal Heritage]])
> > - **[[Civics/civic_criminal_heritage|Criminal Heritage]] → [[Jobs/Variants/enforcer--mob_boss_enforcer|Mob Boss Enforcer]] · is part of the variant condition** (`exact`) — swap trigger — [`common/pop_jobs/02_specialist_jobs_EaC.txt:867-878`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
> >   - Interaction: Part of the activation condition: (not Enforcer Is Educator **and** [[Civics/civic_criminal_heritage|Criminal Heritage]])
> >   - Condition: (not Enforcer Is Educator **and** [[Civics/civic_criminal_heritage|Criminal Heritage]])

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
