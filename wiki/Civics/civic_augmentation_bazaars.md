---
entity_type: "civic"
game_id: "civic_augmentation_bazaars"
name: "Augmentation Bazaars"
aliases:
  - "Augmentation Bazaars"
source_type: "vanilla-override"
job_count: 5
job_variant_count: 1
council_position_count: 0
cover: "[[Assets/Icons/Civics/civic_augmentation_bazaars.png]]"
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

# Augmentation Bazaars

![[Assets/Icons/Civics/civic_augmentation_bazaars.png|112]]

> [!summary] At a glance
> WARNING: Blocks all Ascension Paths except for Cybernetic Ascension.
>
> Commodified cybernetics have spawned labyrinthine markets, crowded with cut-rate augmentation dealers, shady mod clinics, and harshly-lit advertisements. Indulge in a synergy of flesh and circuitry, no matter your level of income.

## Civic effects

- Species Traits: Allows selection of Universal Augmentations Traits
- Available Buildings: Augmentation Bazaar
- Available Holdings: Offworld Implant Hub
- [[Jobs/executive|Executives]] are replaced with Augmentation Merchants

### Scripted modifiers

- **Augmentors Trade Production:** +4

## Job interactions

### [[Jobs/augmentor|Augmentor]]

- Provided through **Offworld Implant Hub** (+100 jobs)

### [[Jobs/corrupt_researcher|Corrupt Researcher]]

- Provided through **Unregulated Research Labs** (+100 jobs)

### [[Jobs/criminal|Criminal]]

- Provided through **Offworld Implant Hub** (+100 jobs)

### [[Jobs/politician|Politician]]

- Produces -1.5 Unity; Produces +6 Trade — when Merchant condition **or** Augmentation Merchant condition **or** Ashbroker condition
- Planet effects — Amenities: +100 (scales with Job Amenities modifiers) — when Merchant condition **or** Augmentation Merchant condition

**Job variants**

- [[Jobs/Variants/politician--augmentation_merchant|Augmentation Merchant]] — replaces [[Jobs/politician|Politician]] when [[Civics/civic_augmentation_bazaars|Augmentation Bazaars]]

> [!info]- Description-only job references (1)
> - [[Jobs/executive|Executive]]

## Requirements

### Empire availability

- **One of the following must be true:**
  - Corporate
  - [[Civics/civic_galactic_sovereign_megacorp|Corporate Sovereign]]
- **Ethics:** not Gestalt Consciousness

### Selection requirements

- **Civics**
  - **None of the following may be true:**
    - Chosen
    - Chosen Many
    - Apostle Network
    - Chosen Executives
- **Origin**
  - **None of the following may be true:**
    - Teachers of the Shroud
    - Synthetic Fertility
    - Evolutionary Predators
    - Pre-Industrial Age
    - Industrial Age
    - Machine Age
- **Species Archetype:** not Machine
- **One of the following must be true:**
  - Materialist
  - Fanatic Materialist
  - Cybernetic Creed
  - [[Civics/civic_machine_cult|Machine Cult]]

> [!info]- Technical details and source
> **Game ID:** `civic_augmentation_bazaars`
>
> **Classification:** Vanilla Override
>
> **Effective source:** [`common/governments/civics/EaC_civics.txt:9820-9880`](../../common/governments/civics/EaC_civics.txt)
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_augmentation_bazaars|Augmentation Bazaars]] → [[Jobs/augmentor|Augmentor]] · provides jobs through a structure** (`derived`) — structure availability in `building_augmentation_bazaars_branch` — [`common/buildings/ethic_branch_office_buildings.txt:6632`](../../common/buildings/ethic_branch_office_buildings.txt); structure availability in `building_augmentation_bazaars_branch` — [`common/buildings/ethic_branch_office_buildings.txt:6647`](../../common/buildings/ethic_branch_office_buildings.txt)
> >   - Interaction: Provided through **Offworld Implant Hub** (+100 jobs)
> >   - Condition: ((Branch Office **and** [[Civics/civic_augmentation_bazaars|Augmentation Bazaars]]) **and** (Overlord: Prev.branch Office Owner **or** (Commercial Pact: Prev.owner **or** In Federation With: Prev.owner) **or** (Fail Text: Trade Pact **and** (Observation Outpost **and** Modifier: Trade Pact))))
> > - **[[Civics/civic_augmentation_bazaars|Augmentation Bazaars]] → [[Jobs/corrupt_researcher|Corrupt Researcher]] · provides jobs through a structure** (`derived`) — structure availability in `building_unregulated_research_labs` — [`common/buildings/expanded_branch_office_buildings.txt:400`](../../common/buildings/expanded_branch_office_buildings.txt)
> >   - Interaction: Provided through **Unregulated Research Labs** (+100 jobs)
> >   - Condition: ((Branch Office **and** (([[Civics/civic_twisted_experimenters_corporate|Judicial R&D]] **or** [[Civics/civic_augmentation_bazaars|Augmentation Bazaars]]) **and** (Criminal Syndicate **or** [[Civics/civic_ruthless_competition|Ruthless Competition]]))) **and** (Fail Text: Requires Planetary Capital on colony. **and** (Planetary Capital **or** System Capital-Complex **or** Imperial Palace)))
> > - **[[Civics/civic_augmentation_bazaars|Augmentation Bazaars]] → [[Jobs/criminal|Criminal]] · provides jobs through a structure** (`derived`) — structure availability in `building_augmentation_bazaars_branch` — [`common/buildings/ethic_branch_office_buildings.txt:6657`](../../common/buildings/ethic_branch_office_buildings.txt)
> >   - Interaction: Provided through **Offworld Implant Hub** (+100 jobs)
> >   - Condition: ((Branch Office **and** [[Civics/civic_augmentation_bazaars|Augmentation Bazaars]]) **and** (Overlord: Prev.branch Office Owner **or** (Commercial Pact: Prev.owner **or** In Federation With: Prev.owner) **or** (Fail Text: Trade Pact **and** (Observation Outpost **and** Modifier: Trade Pact))))
> > - **[[Civics/civic_augmentation_bazaars|Augmentation Bazaars]] → [[Jobs/executive|Executive]] · mentions the job** (`textual`) — localization `civic_tooltip_augmentation_bazaars_effects` — `vanilla:localisation/english/machine_age_l_english.yml:1216`
> >   - Interaction: Mentions the job
> > - **[[Civics/civic_augmentation_bazaars|Augmentation Bazaars]] → [[Jobs/politician|Politician]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` via `is_plutocracy`, `politician_is_ashbroker`, `politician_is_augmentation_merchant`, `politician_is_fire_oracle`, `politician_is_merchant` — [`common/pop_jobs/01_ruler_jobs_EaC.txt:415-427`](../../common/pop_jobs/01_ruler_jobs_EaC.txt)
> >   - Interaction: Produces -1.5 Unity; Produces +6 Trade — when Merchant condition **or** Augmentation Merchant condition **or** Ashbroker condition
> >   - Condition: (Merchant condition **or** Augmentation Merchant condition **or** Ashbroker condition)
> > - **[[Civics/civic_augmentation_bazaars|Augmentation Bazaars]] → [[Jobs/politician|Politician]] · changes output or upkeep** (`exact`) — conditional job block `triggered_planet_modifier` via `is_plutocracy`, `politician_is_augmentation_merchant`, `politician_is_merchant` — [`common/pop_jobs/01_ruler_jobs_EaC.txt:622-631`](../../common/pop_jobs/01_ruler_jobs_EaC.txt)
> >   - Interaction: Planet effects — Amenities: +100 (scales with Job Amenities modifiers) — when Merchant condition **or** Augmentation Merchant condition
> >   - Condition: (Merchant condition **or** Augmentation Merchant condition)
> > - **[[Civics/civic_augmentation_bazaars|Augmentation Bazaars]] → [[Jobs/Variants/politician--augmentation_merchant|Augmentation Merchant]] · is part of the variant condition** (`exact`) — swap trigger via `politician_is_augmentation_merchant` — [`common/pop_jobs/01_ruler_jobs_EaC.txt:150-158`](../../common/pop_jobs/01_ruler_jobs_EaC.txt)
> >   - Interaction: Part of the activation condition: [[Civics/civic_augmentation_bazaars|Augmentation Bazaars]]
> >   - Condition: [[Civics/civic_augmentation_bazaars|Augmentation Bazaars]]

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
