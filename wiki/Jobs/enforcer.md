---
entity_type: "job"
game_id: "enforcer"
name: "Enforcer"
aliases:
  - "Enforcer"
source_type: "vanilla-override"
category: "specialist"
related_civic_count: 7
variant_count: 8
cover: "[[Assets/Icons/Jobs/enforcer.png]]"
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

# Enforcer

![[Assets/Icons/Jobs/enforcer.png|112]]

> [!summary] Specialist job
> Law enforcement officers are responsible for upholding the law and maintaining peace.

## Job effects

Enforcers decrease Crime and spawn Defense Armies

### Resources

_No direct resource entries are defined here; this job works through indirect or scripted effects._

## Related civics

> [!info]- Structure-mediated interactions (4)
> - [[Civics/civic_crusader_spirit_corporate|Letters of Marque]] — Provided through **Pirate Haven** (+100 jobs)
> - [[Civics/civic_pirate_mercenary_enclave|Pirate Enclave]] — Provided through **Pirate Haven** (+100 jobs)
> - [[Civics/civic_ruthless_competition|Ruthless Competition]]
>   - Provided through **Private Security Company** (+100 jobs)
>   - Provided through **Private Security Company** (+200 jobs)
> - [[Civics/civic_void_reavers|Void Reavers]] — Provided through **Pirate Haven** (+100 jobs)

> [!info]- Description-only references (3)
> - [[Civics/civic_civil_education|Civil Education]] — Mentions the job
> - [[Civics/civic_dystopian_society|Oppressive Autocracy]] — Mentions the job
> - [[Civics/civic_police_state|Police State]] — Mentions the job

## Job variants

- [[Jobs/Variants/enforcer--educator|Educator]] — replaces Enforcer when ([[Civics/civic_civil_education|Civil Education]] **or** [[Civics/civic_anarchy_utopia|Anarchist Utopia]] **or** [[Civics/civic_anarchy_ideals|Anarchist Ideals]])
- [[Jobs/Variants/enforcer--heirs_of_the_khan_enforcer|Khan's Enforcer]] — replaces Enforcer when (not Enforcer Is Educator **and** (Heirs of the Khan **or** Valid Civic: [[Civics/PrimPlayer_civic_heirs_of_the_khan|Heirs of the Khan]] **or** [[Civics/civic_heirs_of_the_khan|Heirs of the Khan]]))
- [[Jobs/Variants/enforcer--immunosymbiont|Immunosymbiont]] — replaces Enforcer when Wilderness
- [[Jobs/Variants/enforcer--loyalty_enforcer|Loyalty Enforcer]] — replaces Enforcer when (not Enforcer Is Educator **and** ([[Civics/civic_brand_loyalty|Brand Loyalty]] **and** (Authoritarian **or** Fanatic Authoritarian condition) **and** not ([[Civics/civic_military_dictatorship_corporate|Pirate Lord]] **or** [[Civics/civic_criminal_heritage|Criminal Heritage]])))
- [[Jobs/Variants/enforcer--mob_boss_enforcer|Mob Boss Enforcer]] — replaces Enforcer when (not Enforcer Is Educator **and** [[Civics/civic_criminal_heritage|Criminal Heritage]])
- [[Jobs/Variants/enforcer--patrol_drone|Hunter-Seeker Drone]] — replaces Enforcer when (Hive Mind **and** not Wilderness Empire)
- [[Jobs/Variants/enforcer--pirate_combat_instructor|Pirate Combat Instructor]] — replaces Enforcer when (([[Civics/civic_anarchy_ideals|Anarchist Ideals]] **or** [[Civics/civic_anarchy_utopia|Anarchist Utopia]] **or** [[Civics/civic_civil_education|Civil Education]]) **and** Pirate Empire condition)
- [[Jobs/Variants/enforcer--pirate_lord_enforcer|Pirate Lord's Enforcer]] — replaces Enforcer when (not Enforcer Is Educator **and** [[Civics/civic_military_dictatorship_corporate|Pirate Lord]])

## Eligibility

- Battle Thrall Job Check

> [!info]- Technical details and source
> **Game ID:** `enforcer`
>
> **Classification:** Vanilla Override
>
> **Effective source:** [`common/pop_jobs/02_specialist_jobs_EaC.txt:817-1032`](../../common/pop_jobs/02_specialist_jobs_EaC.txt)
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_civil_education|Civil Education]] → [[Jobs/enforcer|Enforcer]] · mentions the job** (`textual`) — localization `civic_civil_education_effects` — `vanilla:localisation/english/biogenesis_l_english.yml:2191`
> >   - Interaction: Mentions the job
> > - **[[Civics/civic_crusader_spirit_corporate|Letters of Marque]] / [[Civics/civic_pirate_mercenary_enclave|Pirate Enclave]] / [[Civics/civic_void_reavers|Void Reavers]] → [[Jobs/enforcer|Enforcer]] · provides jobs through a structure** (`derived`) — structure availability in `building_pirate_haven_2` (scripted triggers followed) — [`common/buildings/ethic_rebuild_buildings.txt:942`](../../common/buildings/ethic_rebuild_buildings.txt)
> >   - Interaction: Provided through **Pirate Haven** (+100 jobs)
> >   - Condition: Pirate Empire condition
> > - **[[Civics/civic_dystopian_society|Oppressive Autocracy]] → [[Jobs/enforcer|Enforcer]] · mentions the job** (`textual`) — localization `civic_tooltip_dystopian_society_effects` — `vanilla:localisation/english/paragon_2_l_english.yml:1671`
> >   - Interaction: Mentions the job
> > - **[[Civics/civic_police_state|Police State]] → [[Jobs/enforcer|Enforcer]] · mentions the job** (`textual`) — localization `civic_tooltip_police_state_effects` — [`localisation/english/replace/ethic_rebuild_l_english.yml:3222`](../../localisation/english/replace/ethic_rebuild_l_english.yml)
> >   - Interaction: Mentions the job
> > - **[[Civics/civic_ruthless_competition|Ruthless Competition]] → [[Jobs/enforcer|Enforcer]] · provides jobs through a structure** (`derived`) — structure availability in `building_private_security` — [`common/buildings/ethic_branch_office_buildings.txt:2761`](../../common/buildings/ethic_branch_office_buildings.txt)
> >   - Interaction: Provided through **Private Security Company** (+100 jobs)
> >   - Condition: (Branch Office **and** (Overlord: Prev.branch Office Owner **or** (Commercial Pact: Prev.owner **or** In Federation With: Prev.owner **or** Criminal Syndicate **or** [[Civics/civic_ruthless_competition|Ruthless Competition]]) **or** (Fail Text: Trade Pact **and** (Observation Outpost **and** Modifier: Trade Pact))))
> > - **[[Civics/civic_ruthless_competition|Ruthless Competition]] → [[Jobs/enforcer|Enforcer]] · provides jobs through a structure** (`derived`) — structure availability in `building_private_security` — [`common/buildings/ethic_branch_office_buildings.txt:2736`](../../common/buildings/ethic_branch_office_buildings.txt)
> >   - Interaction: Provided through **Private Security Company** (+200 jobs)
> >   - Condition: (Branch Office **and** (Overlord: Prev.branch Office Owner **or** (Commercial Pact: Prev.owner **or** In Federation With: Prev.owner **or** Criminal Syndicate **or** [[Civics/civic_ruthless_competition|Ruthless Competition]]) **or** (Fail Text: Trade Pact **and** (Observation Outpost **and** Modifier: Trade Pact))))

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
