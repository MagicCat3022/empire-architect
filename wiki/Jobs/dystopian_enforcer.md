---
entity_type: "job"
game_id: "dystopian_enforcer"
name: "Enforcer"
aliases:
  - "Dystopian Enforcer"
  - "Enforcer"
source_type: "vanilla-override"
category: "ruler"
related_civic_count: 1
variant_count: 6
cover: "[[Assets/Icons/Jobs/dystopian_enforcer.png]]"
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

![[Assets/Icons/Jobs/dystopian_enforcer.png|112]]

> [!summary] Ruler job
> [[Jobs/enforcer|Law enforcement officers are responsible for upholding the law and maintaining peace.]]

## Job effects

### Resources

_No direct resource entries are defined here; this job works through indirect or scripted effects._

## Related civics

> [!info]- Structure-mediated interactions (1)
> - [[Civics/civic_ruthless_competition|Ruthless Competition]]
>   - Provided through **Private Security Company** (+100 jobs)
>   - Provided through **Private Security Company** (+200 jobs)

## Job variants

- [[Jobs/Variants/dystopian_enforcer--educator|Educator]] — replaces Enforcer when ([[Civics/civic_civil_education|Civil Education]] **or** [[Civics/civic_anarchy_utopia|Anarchist Utopia]] **or** [[Civics/civic_anarchy_ideals|Anarchist Ideals]])
- [[Jobs/Variants/dystopian_enforcer--heirs_of_the_khan_enforcer|Khan's Enforcer]] — replaces Enforcer when (not Enforcer Is Educator **and** (Heirs of the Khan **or** Valid Civic: [[Civics/PrimPlayer_civic_heirs_of_the_khan|Heirs of the Khan]] **or** [[Civics/civic_heirs_of_the_khan|Heirs of the Khan]]))
- [[Jobs/Variants/dystopian_enforcer--loyalty_enforcer|Loyalty Enforcer]] — replaces Enforcer when (not Enforcer Is Educator **and** ([[Civics/civic_brand_loyalty|Brand Loyalty]] **and** (Authoritarian **or** Fanatic Authoritarian condition) **and** not ([[Civics/civic_military_dictatorship_corporate|Pirate Lord]] **or** [[Civics/civic_criminal_heritage|Criminal Heritage]])))
- [[Jobs/Variants/dystopian_enforcer--mob_boss_enforcer|Mob Boss Enforcer]] — replaces Enforcer when (not Enforcer Is Educator **and** [[Civics/civic_criminal_heritage|Criminal Heritage]])
- [[Jobs/Variants/dystopian_enforcer--patrol_drone|Hunter-Seeker Drone]] — replaces Enforcer when (Hive Mind **and** not Wilderness Empire)
- [[Jobs/Variants/dystopian_enforcer--pirate_lord_enforcer|Pirate Lord's Enforcer]] — replaces Enforcer when (not Enforcer Is Educator **and** [[Civics/civic_military_dictatorship_corporate|Pirate Lord]])

## Eligibility

- Battle Thrall Job Check

> [!info]- Technical details and source
> **Game ID:** `dystopian_enforcer`
>
> **Classification:** Vanilla Override
>
> **Effective source:** [`common/pop_jobs/01_ruler_jobs_EaC.txt:761-950`](../../common/pop_jobs/01_ruler_jobs_EaC.txt)
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_ruthless_competition|Ruthless Competition]] → [[Jobs/dystopian_enforcer|Enforcer]] · provides jobs through a structure** (`derived`) — structure availability in `building_private_security` — [`common/buildings/ethic_branch_office_buildings.txt:2774`](../../common/buildings/ethic_branch_office_buildings.txt)
> >   - Interaction: Provided through **Private Security Company** (+100 jobs)
> >   - Condition: (Branch Office **and** (Overlord: Prev.branch Office Owner **or** (Commercial Pact: Prev.owner **or** In Federation With: Prev.owner **or** Criminal Syndicate **or** [[Civics/civic_ruthless_competition|Ruthless Competition]]) **or** (Fail Text: Trade Pact **and** (Observation Outpost **and** Modifier: Trade Pact))))
> > - **[[Civics/civic_ruthless_competition|Ruthless Competition]] → [[Jobs/dystopian_enforcer|Enforcer]] · provides jobs through a structure** (`derived`) — structure availability in `building_private_security` — [`common/buildings/ethic_branch_office_buildings.txt:2748`](../../common/buildings/ethic_branch_office_buildings.txt)
> >   - Interaction: Provided through **Private Security Company** (+200 jobs)
> >   - Condition: (Branch Office **and** (Overlord: Prev.branch Office Owner **or** (Commercial Pact: Prev.owner **or** In Federation With: Prev.owner **or** Criminal Syndicate **or** [[Civics/civic_ruthless_competition|Ruthless Competition]]) **or** (Fail Text: Trade Pact **and** (Observation Outpost **and** Modifier: Trade Pact))))

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
