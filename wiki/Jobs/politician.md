---
entity_type: "job"
game_id: "politician"
name: "Politician"
aliases:
  - "Politician"
source_type: "vanilla-override"
category: "ruler"
related_civic_count: 43
variant_count: 28
cover: "[[Assets/Icons/Jobs/politician.png]]"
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

# Politician

![[Assets/Icons/Jobs/politician.png|112]]

> [!summary] Ruler job
> The government of an entire colony is a daunting task that requires dedicated and highly trained individuals.

## Job effects

[[Jobs/politician|Politicians]] turn Consumer Goods into Unity and Amenities

### Resources

| | Resource | Amount |
|---|---|---:|
| Produces | Unity | +5 |
| Upkeep | Consumer Goods | 3 |

> [!example]- Conditional production and upkeep (21)
> - **Produces +4 Trade** — when Politician Is Executive
> - **Produces -1 Unity** — when Politician Is Science Director
> - **Produces +1 Physics Research** — when Politician Is Science Director
> - **Produces +1 Society Research** — when Politician Is Science Director
> - **Produces +1 Engineering Research** — when Politician Is Science Director
> - **Produces +1 Unity** — when (Politician Is High Priest **or** Politician Is Fire Oracle)
> - **Produces +2 Unity** — when Politician Is Sacred Path Elite
> - **Produces +2 Engineering Research** — when Politician Is Technophant
> - **Produces +1.5 Unity** — when (Politician Is Blazewright **and** Politician Is Radiant Priest)
> - **Produces +2 Unity** — when Politician Is Blazing Harbinger
> - **Produces +1 Unity** — when Politician Is Superstitious Beliefs High Priest
> - **Produces +6 Trade** — when Politician Is Superstitious Beliefs High Priest Corporate
> - **Produces -1.5 Unity** — when (Politician Is Merchant **or** Politician Is Augmentation Merchant **or** Politician Is Ashbroker)
> - **Produces +6 Trade** — when (Politician Is Merchant **or** Politician Is Augmentation Merchant **or** Politician Is Ashbroker)
> - **Produces -1 Unity** — when (Politician Is Commandante **or** Politician Is Commandante Pirate)
> - **Produces +3 Trade** — when Politician Is Commandante Pirate
> - **Produces +0.5 Unity** — when Politician Is Supervisor
> - **Produces +1.5 Society Research** — when Politician Is Supervisor
> - **Produces +1 Unity** — when ([[Civics/civic_harmonious_hierarchy|Harmonious Hierarchy]] **or** [[Civics/civic_harmonious_hierarchy_corporate|Harmony Between Classes]])
> - **Produces +1 Unity** — when [[Civics/civic_citizen_service|Stratocratic Republic]]
> - **Produces +1 Society Research** — when [[Civics/civic_spiritual_democracy|Theocratic Republic]]

### Planet and empire effects

- **Planet** — always
  - **Amenities:** +300 _(scales with Job Amenities modifiers)_

> [!example]- Conditional planet and empire effects (33)
> - **Planet** — when (Politician Is Fire Oracle **or** Politician Is Blazewright **or** Politician Is Blazing Harbinger **or** Politician Is Radiant Priest **or** Politician Is Pyrocrat **or** Politician Is Ashbroker)
>   - **Amenities:** +400 _(scales with Job Amenities modifiers)_
>   - **Amenities:** +400 _(scales with Job Amenities modifiers)_
> - **Planet** — when Politician Is Blazing Harbinger
>   - **Stability:** `@inf_dancer_stability`
>   - **Stability:** `@inf_dancer_stability`
> - **Planet** — when Politician Is Noble
>   - **Stability:** +0.5
> - **Planet** — when (Politician Is Superstitious Beliefs High Priest **or** Politician Is Superstitious Beliefs High Priest Corporate)
>   - **Stability:** +0.5
> - **Planet** — when Cybernetic Creed
>   - **Amenities:** +200 _(scales with Job Amenities modifiers)_
> - **Planet** — when Designation: Penal Colony
>   - **Stability:** +1
> - **Planet** — when (Politician Is Sacred Path Elite **and** Modifier: First Light Guidance)
>   - **Stability:** +0.25
> - **Planet** — when (not Gestalt **and** Politician Is High Priest)
>   - **Spiritualist Ethic Attraction:** +10%
> - **Planet** — when Politician Is Commandante
>   - **Orbital Bombardment Damage:** -7.5%
>   - **Stability:** +1.5
>   - **Defense Armies:** +1
> - **Planet** — when Politician Is Commandante Pirate
>   - **Orbital Bombardment Damage:** -10%
>   - **Stability:** +3
>   - **Defense Armies:** +1
> - **Planet** — when Politician Is Supervisor
>   - **Amenities:** +200 _(scales with Job Amenities modifiers)_
> - **Planet** — when (Politician Is Merchant **or** Politician Is Augmentation Merchant)
>   - **Amenities:** +100 _(scales with Job Amenities modifiers)_
> - **Planet** — when [[Civics/civic_merchant_guilds|Financial Elite]]
>   - **Energy Production:** +3.5%
> - **Planet** — when [[Civics/civic_state_monopoly|Ruthless Capitalism]]
>   - **Energy Production:** +3.5%
>   - **Minerals Production:** +3.5%
> - **Planet** — when [[Civics/civic_shadow_council|Political Trickerism]]
>   - **Stability:** +0.5
> - **Planet** — when [[Civics/civic_welfare_state|Social State]]
>   - **Amenities:** +200 _(scales with Job Amenities modifiers)_
> - **Planet** — when ([[Civics/civic_harmonious_hierarchy|Harmonious Hierarchy]] **or** [[Civics/civic_harmonious_hierarchy_corporate|Harmony Between Classes]])
>   - **Stability:** +1
>   - **Amenities:** +500 _(scales with Job Amenities modifiers)_
> - **Planet** — when ([[Civics/civic_machine_cult|Machine Cult]] **or** [[Civics/civic_machine_cult_machine|Machine Spirit]])
>   - **Engineering Research Production:** +3%
>   - **Robotic Pop Cat Specialist Bonus Workforce:** +2%
>   - **Robotic Pop Cat Worker Bonus Workforce:** +2%
>   - **Robotic Pop Cat Civilian Bonus Workforce:** +2%
> - **Planet** — when [[Civics/civic_spiritual_democracy|Theocratic Republic]]
>   - **Amenities:** +200 _(scales with Job Amenities modifiers)_
> - **Empire** — when Politician Is Commandante
>   - **Naval Cap:** +1.5
> - **Empire** — when Politician Is Commandante Pirate
>   - **Naval Cap:** +2
>   - **Government Ethic Attraction:** -1.5%

## Related civics

### Civics that grant or remove this job

- [[Civics/civic_divine_council|Divine Council]] — +1 Politician job per 25 Pops
- [[Civics/civic_executive_committee|Philosophers Assembly]] — +1 Politician job per 25 Pops
- [[Civics/civic_merchant_guilds|Financial Elite]] — +1 Politician job per 25 Pops
- [[Civics/civic_military_junta|Military Council]] — +1 Politician job per 25 Pops
- [[Civics/civic_science_directorate|Science Directorate]] — +1 Politician job per 25 Pops
- [[Civics/civic_state_monopoly|Ruthless Capitalism]] — +1 Politician job per 25 Pops

> [!info]- Conditional civic interactions (38)
> - [[Civics/civic_augmentation_bazaars|Augmentation Bazaars]]
>   - Produces -1.5 Unity; Produces +6 Trade — when Merchant condition **or** Augmentation Merchant condition **or** Ashbroker condition
>   - Planet effects — Amenities: +100 (scales with Job Amenities modifiers) — when Merchant condition **or** Augmentation Merchant condition
> - [[Civics/civic_galactic_sovereign_megacorp|Corporate Sovereign]] — Produces +4 Trade — when Executive condition
> - [[Civics/civic_cyber_demos_cratos|Cyber Democracy]] — Produces -1 Unity; Produces +1 Physics Research; Produces +1 Society Research; Produces +1 Engineering Research — when Science Director condition
> - [[Civics/civic_cyber_dictatorship|Cyber Dictatorship]] — Produces -1 Unity; Produces +1 Physics Research; Produces +1 Society Research; Produces +1 Engineering Research — when Science Director condition
> - [[Civics/civic_divine_council|Divine Council]]
>   - Can make the job eligible when its other requirements are met
>   - Planet effects — Spiritualist Ethic Attraction: +10% — when not Gestalt **and** High Priest condition
>   - Produces +1.5 Unity — when Blazewright condition **and** Radiant Priest condition
>   - Planet effects — Amenities: +400 (scales with Job Amenities modifiers)
>   - Produces +1 Unity — when High Priest condition **or** Fire Oracle condition
> - [[Civics/civic_bureaucracy|Enlightened Bureaucracy]] — Produces +0.5 Unity; Produces +1.5 Society Research; Planet effects — Amenities: +200 (scales with Job Amenities modifiers) — when Supervisor condition
> - [[Civics/civic_merchant_guilds|Financial Elite]]
>   - Planet effects — Amenities: +400 (scales with Job Amenities modifiers)
>   - Produces -1.5 Unity; Produces +6 Trade — when Merchant condition **or** Augmentation Merchant condition **or** Ashbroker condition
>   - Planet effects — Amenities: +100 (scales with Job Amenities modifiers) — when Merchant condition **or** Augmentation Merchant condition
>   - Planet effects — Energy Production: +3.5%
> - [[Civics/civic_pyrolatry|Fire Cult]]
>   - Produces +1.5 Unity — when Blazewright condition **and** Radiant Priest condition
>   - Planet effects — Amenities: +400 (scales with Job Amenities modifiers)
>   - Produces +1 Unity — when High Priest condition **or** Fire Oracle condition
>   - Produces -1.5 Unity; Produces +6 Trade — when Merchant condition **or** Augmentation Merchant condition **or** Ashbroker condition
>   - Produces +2 Unity; Planet effects — Stability: `@inf_dancer_stability` — when Blazing Harbinger condition
> - [[Civics/civic_corporate_superstitious_beliefs|Fortune Enterprise]]
>   - Produces +1.5 Unity — when Blazewright condition **and** Radiant Priest condition
>   - Planet effects — Amenities: +400 (scales with Job Amenities modifiers)
>   - Planet effects — Stability: +0.5 — when Superstitious Beliefs High Priest condition **or** Superstitious Beliefs High Priest Corporate condition
>   - Produces +2 Unity; Planet effects — Stability: `@inf_dancer_stability` — when Blazing Harbinger condition
>   - Produces +6 Trade — when Superstitious Beliefs High Priest Corporate condition
>   - Produces +1 Unity — when Superstitious Beliefs High Priest condition
> - [[Civics/civic_harmonious_hierarchy|Harmonious Hierarchy]]
>   - Produces +1 Unity; Planet effects — Stability: +1; Amenities: +500 (scales with Job Amenities modifiers) — when [[Civics/civic_harmonious_hierarchy|Harmonious Hierarchy]] **or** [[Civics/civic_harmonious_hierarchy_corporate|Harmony Between Classes]]
>   - Planet effects — Amenities: +400 (scales with Job Amenities modifiers)
>   - Produces +2 Unity; Planet effects — Stability: `@inf_dancer_stability` — when Blazing Harbinger condition
>   - Planet effects — Stability: +0.5 — when Noble condition
> - [[Civics/civic_harmonious_hierarchy_corporate|Harmony Between Classes]]
>   - Produces +1 Unity; Planet effects — Stability: +1; Amenities: +500 (scales with Job Amenities modifiers) — when [[Civics/civic_harmonious_hierarchy|Harmonious Hierarchy]] **or** [[Civics/civic_harmonious_hierarchy_corporate|Harmony Between Classes]]
>   - Planet effects — Amenities: +400 (scales with Job Amenities modifiers)
>   - Produces +2 Unity; Planet effects — Stability: `@inf_dancer_stability` — when Blazing Harbinger condition
>   - Planet effects — Stability: +0.5 — when Noble condition
> - [[Civics/civic_heirs_of_the_khan|Heirs of the Khan]]
>   - Planet effects — Amenities: +400 (scales with Job Amenities modifiers)
>   - Produces +2 Unity; Planet effects — Stability: `@inf_dancer_stability` — when Blazing Harbinger condition
>   - Planet effects — Stability: +0.5 — when Noble condition
> - [[Civics/civic_imperial_cult|Imperial Cult]]
>   - Can make the job eligible when its other requirements are met
>   - Planet effects — Spiritualist Ethic Attraction: +10% — when not Gestalt **and** High Priest condition
>   - Produces +1.5 Unity — when Blazewright condition **and** Radiant Priest condition
>   - Planet effects — Amenities: +400 (scales with Job Amenities modifiers)
>   - Produces +1 Unity — when High Priest condition **or** Fire Oracle condition
> - [[Civics/civic_crusader_spirit_corporate|Letters of Marque]]
>   - Produces -1 Unity — when Commandante condition **or** Commandante Pirate condition
>   - Produces +3 Trade; Planet effects — Orbital Bombardment Damage: -10%; Stability: +3; Defense Armies: +1; Empire effects — Naval Cap: +2; Government Ethic Attraction: -1.5% — when Commandante Pirate condition
> - [[Civics/civic_machine_cult|Machine Cult]] — Planet effects — Engineering Research Production: +3%; Robotic Pop Cat Specialist Bonus Workforce: +2%; Robotic Pop Cat Worker Bonus Workforce: +2%; Robotic Pop Cat Civilian Bonus Workforce: +2% — when [[Civics/civic_machine_cult|Machine Cult]] **or** [[Civics/civic_machine_cult_machine|Machine Spirit]]
> - [[Civics/civic_machine_cult_machine|Machine Spirit]] — Planet effects — Engineering Research Production: +3%; Robotic Pop Cat Specialist Bonus Workforce: +2%; Robotic Pop Cat Worker Bonus Workforce: +2%; Robotic Pop Cat Civilian Bonus Workforce: +2% — when [[Civics/civic_machine_cult|Machine Cult]] **or** [[Civics/civic_machine_cult_machine|Machine Spirit]]
> - [[Civics/civic_military_junta|Military Council]]
>   - Produces -1 Unity — when Commandante condition **or** Commandante Pirate condition
>   - Planet effects — Orbital Bombardment Damage: -7.5%; Stability: +1.5; Defense Armies: +1; Empire effects — Naval Cap: +1.5 — when Commandante condition
> - [[Civics/civic_stratocracy|Ordered Stratocracy]]
>   - Produces -1 Unity — when Commandante condition **or** Commandante Pirate condition
>   - Planet effects — Orbital Bombardment Damage: -7.5%; Stability: +1.5; Defense Armies: +1; Empire effects — Naval Cap: +1.5 — when Commandante condition
> - [[Civics/civic_aristocratic_elite|Patrimonial Aristocracy]]
>   - Planet effects — Amenities: +400 (scales with Job Amenities modifiers)
>   - Produces +2 Unity; Planet effects — Stability: `@inf_dancer_stability` — when Blazing Harbinger condition
>   - Planet effects — Stability: +0.5 — when Noble condition
> - [[Civics/civic_aristocratic_elite_corporate|Patrimonial Aristocracy]]
>   - Planet effects — Amenities: +400 (scales with Job Amenities modifiers)
>   - Produces +2 Unity; Planet effects — Stability: `@inf_dancer_stability` — when Blazing Harbinger condition
>   - Planet effects — Stability: +0.5 — when Noble condition
> - [[Civics/civic_machine_superstitious_beliefs|Pattern Finders]]
>   - Produces +1.5 Unity — when Blazewright condition **and** Radiant Priest condition
>   - Planet effects — Amenities: +400 (scales with Job Amenities modifiers)
>   - Planet effects — Stability: +0.5 — when Superstitious Beliefs High Priest condition **or** Superstitious Beliefs High Priest Corporate condition
>   - Produces +2 Unity; Planet effects — Stability: `@inf_dancer_stability` — when Blazing Harbinger condition
>   - Produces +6 Trade — when Superstitious Beliefs High Priest Corporate condition
>   - Produces +1 Unity — when Superstitious Beliefs High Priest condition
> - [[Civics/civic_executive_committee|Philosophers Assembly]] — Produces +0.5 Unity; Produces +1.5 Society Research; Planet effects — Amenities: +200 (scales with Job Amenities modifiers) — when Supervisor condition
> - [[Civics/civic_pirate_mercenary_enclave|Pirate Enclave]]
>   - Produces -1 Unity — when Commandante condition **or** Commandante Pirate condition
>   - Produces +3 Trade; Planet effects — Orbital Bombardment Damage: -10%; Stability: +3; Defense Armies: +1; Empire effects — Naval Cap: +2; Government Ethic Attraction: -1.5% — when Commandante Pirate condition
> - [[Civics/civic_military_dictatorship_corporate|Pirate Lord]]
>   - Produces -1 Unity — when Commandante condition **or** Commandante Pirate condition
>   - Planet effects — Orbital Bombardment Damage: -7.5%; Stability: +1.5; Defense Armies: +1; Empire effects — Naval Cap: +1.5 — when Commandante condition
> - [[Civics/civic_shadow_council|Political Trickerism]] — Planet effects — Stability: +0.5
> - [[Civics/civic_state_monopoly|Ruthless Capitalism]]
>   - Planet effects — Amenities: +400 (scales with Job Amenities modifiers)
>   - Produces -1.5 Unity; Produces +6 Trade — when Merchant condition **or** Augmentation Merchant condition **or** Ashbroker condition
>   - Planet effects — Amenities: +100 (scales with Job Amenities modifiers) — when Merchant condition **or** Augmentation Merchant condition
>   - Planet effects — Energy Production: +3.5%; Minerals Production: +3.5%
> - [[Civics/civic_philosopher_king|Sage King]] — Produces +0.5 Unity; Produces +1.5 Society Research; Planet effects — Amenities: +200 (scales with Job Amenities modifiers) — when Supervisor condition
> - [[Civics/civic_science_directorate|Science Directorate]] — Produces -1 Unity; Produces +1 Physics Research; Produces +1 Society Research; Produces +1 Engineering Research — when Science Director condition
> - [[Civics/civic_welfare_state|Social State]] — Planet effects — Amenities: +200 (scales with Job Amenities modifiers)
> - [[Civics/civic_citizen_service|Stratocratic Republic]]
>   - Produces -1 Unity — when Commandante condition **or** Commandante Pirate condition
>   - Produces +1 Unity
>   - Planet effects — Orbital Bombardment Damage: -7.5%; Stability: +1.5; Defense Armies: +1; Empire effects — Naval Cap: +1.5 — when Commandante condition
> - [[Civics/civic_superstitious_beliefs|Superstitious Beliefs]]
>   - Produces +1.5 Unity — when Blazewright condition **and** Radiant Priest condition
>   - Planet effects — Amenities: +400 (scales with Job Amenities modifiers)
>   - Planet effects — Stability: +0.5 — when Superstitious Beliefs High Priest condition **or** Superstitious Beliefs High Priest Corporate condition
>   - Produces +2 Unity; Planet effects — Stability: `@inf_dancer_stability` — when Blazing Harbinger condition
>   - Produces +6 Trade — when Superstitious Beliefs High Priest Corporate condition
>   - Produces +1 Unity — when Superstitious Beliefs High Priest condition
> - [[Civics/civic_technocracy|Technocracy]] — Produces -1 Unity; Produces +1 Physics Research; Produces +1 Society Research; Produces +1 Engineering Research — when Science Director condition
> - [[Civics/civic_exalted_priesthood|Theocracy]]
>   - Can make the job eligible when its other requirements are met
>   - Planet effects — Spiritualist Ethic Attraction: +10% — when not Gestalt **and** High Priest condition
>   - Produces +1.5 Unity — when Blazewright condition **and** Radiant Priest condition
>   - Planet effects — Amenities: +400 (scales with Job Amenities modifiers)
>   - Produces +1 Unity — when High Priest condition **or** Fire Oracle condition
> - [[Civics/civic_spiritual_democracy|Theocratic Republic]]
>   - Can make the job eligible when its other requirements are met
>   - Planet effects — Spiritualist Ethic Attraction: +10% — when not Gestalt **and** High Priest condition
>   - Produces +1.5 Unity — when Blazewright condition **and** Radiant Priest condition
>   - Planet effects — Amenities: +400 (scales with Job Amenities modifiers)
>   - Produces +1 Unity — when High Priest condition **or** Fire Oracle condition
>   - Produces +1 Society Research; Planet effects — Amenities: +200 (scales with Job Amenities modifiers)
> - [[Civics/civic_peaceful_republic|Utopian Democracy]] — Produces +0.5 Unity; Produces +1.5 Society Research; Planet effects — Amenities: +200 (scales with Job Amenities modifiers) — when Supervisor condition
> - [[Civics/civic_void_reavers|Void Reavers]]
>   - Produces -1 Unity — when Commandante condition **or** Commandante Pirate condition
>   - Produces +3 Trade; Planet effects — Orbital Bombardment Damage: -10%; Stability: +3; Defense Armies: +1; Empire effects — Naval Cap: +2; Government Ethic Attraction: -1.5% — when Commandante Pirate condition
> - [[Civics/civic_military_dictatorship|War Lord]]
>   - Produces -1 Unity — when Commandante condition **or** Commandante Pirate condition
>   - Planet effects — Orbital Bombardment Damage: -7.5%; Stability: +1.5; Defense Armies: +1; Empire effects — Naval Cap: +1.5 — when Commandante condition
> - [[Civics/civic_hive_superstitious_beliefs|Zodiac Nexus]]
>   - Produces +1.5 Unity — when Blazewright condition **and** Radiant Priest condition
>   - Planet effects — Amenities: +400 (scales with Job Amenities modifiers)
>   - Planet effects — Stability: +0.5 — when Superstitious Beliefs High Priest condition **or** Superstitious Beliefs High Priest Corporate condition
>   - Produces +2 Unity; Planet effects — Stability: `@inf_dancer_stability` — when Blazing Harbinger condition
>   - Produces +6 Trade — when Superstitious Beliefs High Priest Corporate condition
>   - Produces +1 Unity — when Superstitious Beliefs High Priest condition

> [!info]- Structure-mediated interactions (10)
> - [[Civics/civic_harmonious_hierarchy|Harmonious Hierarchy]] — Provided through **Noble Estates** (+0.03 jobs)
> - [[Civics/civic_harmonious_hierarchy_corporate|Harmony Between Classes]] — Provided through **Noble Estates** (+0.03 jobs)
> - [[Civics/civic_heirs_of_the_khan|Heirs of the Khan]] — Provided through **Noble Estates** (+0.03 jobs)
> - [[Civics/civic_crusader_spirit_corporate|Letters of Marque]] — Provided through **Pirate Haven** (+100 jobs)
> - [[Civics/civic_dystopian_society|Oppressive Autocracy]]
>   - Provided through **Elite Resort District** (+50 jobs)
>   - Provided through **Elite Resort District Expansion** (+50 jobs)
> - [[Civics/civic_aristocratic_elite|Patrimonial Aristocracy]] — Provided through **Noble Estates** (+0.03 jobs)
> - [[Civics/civic_aristocratic_elite_corporate|Patrimonial Aristocracy]] — Provided through **Noble Estates** (+0.03 jobs)
> - [[Civics/civic_pirate_mercenary_enclave|Pirate Enclave]] — Provided through **Pirate Haven** (+100 jobs)
> - [[Civics/civic_ruthless_competition|Ruthless Competition]] — Provided through **Pirate Haven** (+100 jobs)
> - [[Civics/civic_void_reavers|Void Reavers]] — Provided through **Pirate Haven** (+100 jobs)

> [!info]- Description-only references (3)
> - [[Civics/civic_anarchy_ideals|Anarchist Ideals]] — Mentions the job
> - [[Civics/civic_mining_guilds|Mining League]] — Mentions the job
> - [[Civics/civic_primitive_enthusiasts|Primitive Enthusiasts]] — Mentions the job

## Job variants

> [!example]- Available variants (28)
> - [[Jobs/Variants/politician--ashbroker|Ashbroker]] — replaces Politician when (Fire Oracle condition **and** Merchant condition)
> - [[Jobs/Variants/politician--augmentation_merchant|Augmentation Merchant]] — replaces Politician when [[Civics/civic_augmentation_bazaars|Augmentation Bazaars]]
> - [[Jobs/Variants/politician--blazewright|Blazewright]] — replaces Politician when (Fire Oracle condition **and** not Politician Is Noble **and** Superstitious Beliefs Empire condition)
> - [[Jobs/Variants/politician--blazing_harbinger|Blazing Harbinger]] — replaces Politician when (Fire Oracle condition **and** Noble condition **and** Superstitious Beliefs Empire condition)
> - [[Jobs/Variants/politician--commandante|Commander]] — replaces Politician when Stratocracy condition
> - [[Jobs/Variants/politician--commandante_pirate|Pirate Captain]] — replaces Politician when Pirate Empire condition
> - [[Jobs/Variants/politician--executive|Executive]] — replaces Politician when Has Corporate Government condition
> - [[Jobs/Variants/politician--fire_oracle|Fire Oracle]] — replaces Politician when ([[Civics/civic_pyrolatry|Fire Cult]] **and** Who: Owner Main Species)
> - [[Jobs/Variants/politician--head_researcher|Science Director]] — replaces Politician when (Technocracy condition **or** Research Institute **or** Vultaum Reality Computer **or** Quantum Innovation Nexus **or** Transcendental Innovation Department)
> - [[Jobs/Variants/politician--high_priest|High Priest]] — replaces Politician when ((Theocracy condition **or** (Dictatorial **and** Transcendent Authority condition)) **or** Citadel of Faith)
> - [[Jobs/Variants/politician--high_techno_priest|High Technopriest]] — replaces Politician when (High Priest condition **and** ([[Civics/civic_machine_cult|Machine Cult]] **or** [[Civics/civic_machine_cult_machine|Machine Spirit]]))
> - [[Jobs/Variants/politician--mogul|Mogul]] — replaces Politician when (Plutocracy condition **or** Galactic Stock Exchange **or** Galactic Commerce Hub **or** Interstellar Commerce Nexus **or** (Branch Office **and** (Holding: Imperial Concession Port **and** Owner: Branch Office Owner)) **or** (Branch Office **and** (Holding: Corporate Embassy **and** Owner: Branch Office Owner)) **or** (Branch Office **and** (Holding: Disinformation Center **and** Owner: Branch Office Owner)))
> - [[Jobs/Variants/politician--noble|Noble]] — replaces Politician when ([[Civics/civic_aristocratic_elite|Patrimonial Aristocracy]] **or** [[Civics/civic_aristocratic_elite_corporate|Patrimonial Aristocracy]] **or** [[Civics/civic_harmonious_hierarchy|Harmonious Hierarchy]] **or** [[Civics/civic_harmonious_hierarchy_corporate|Harmony Between Classes]] **or** Heirs of the Khan **or** Civic: [[Civics/PrimPlayer_civic_heirs_of_the_khan|Heirs of the Khan]] **or** [[Civics/civic_heirs_of_the_khan|Heirs of the Khan]])
> - [[Jobs/Variants/politician--noble_commandante|Noble Commander]] — replaces Politician when (Noble condition **and** Commandante condition)
> - [[Jobs/Variants/politician--noble_commandante_pirate|Pirate Noble]] — replaces Politician when (Noble condition **and** Commandante Pirate condition)
> - [[Jobs/Variants/politician--noble_merchant|High Magnate]] — replaces Politician when (Noble condition **and** Merchant condition)
> - [[Jobs/Variants/politician--noble_researcher|Noble Scientist]] — replaces Politician when (Noble condition **and** Science Director condition)
> - [[Jobs/Variants/politician--noble_supervisor|Sage Aristocrat]] — replaces Politician when (Noble condition **and** Supervisor condition)
> - [[Jobs/Variants/politician--pyrocrat|Pyrocrat]] — replaces Politician when (Fire Oracle condition **and** Noble condition **and** not Superstitious Beliefs Empire)
> - [[Jobs/Variants/politician--radiant_priest|Radiant Priest]] — replaces Politician when (Fire Oracle condition **and** High Priest condition)
> - [[Jobs/Variants/politician--sacred_noble|Sacred Noble]] — replaces Politician when (Noble condition **and** High Priest condition)
> - [[Jobs/Variants/politician--sacred_path_elite|High Pilgrim]] — replaces Politician when Zone: Consecrated Community
> - [[Jobs/Variants/politician--superstitious_beliefs_high_priest|High Astrologist]] — replaces Politician when (Superstitious Beliefs Empire condition **and** not Megacorp)
> - [[Jobs/Variants/politician--superstitious_beliefs_high_priest_corporate|Fortune Broker]] — replaces Politician when (Superstitious Beliefs Empire condition **and** Megacorp condition)
> - [[Jobs/Variants/politician--supervisor|Thinker]] — replaces Politician when Utopic Gov condition
> - [[Jobs/Variants/politician--technophant|Technophant]] — replaces Politician when Cybernetic Creed
> - [[Jobs/Variants/politician--visionary|Tech Visionary]] — replaces Politician when (Merchant condition **and** Science Director condition)
> - [[Jobs/Variants/politician--warden|Planetary Warden]] — replaces Politician when Designation: Penal Colony

## Eligibility

- **If**
  - **All of the following must be true:**
    - Politician Is High Priest
    - **One of the following must be true:**
      - Spiritualist
      - Trait: Cybernetic Cult
      - Individual Machine
      - Gestalt

> [!info]- Technical details and source
> **Game ID:** `politician`
>
> **Classification:** Vanilla Override
>
> **Effective source:** `Ethics and Civics Classic:common/pop_jobs/01_ruler_jobs_EaC.txt:5-759`
>
> **Definitions in the playset:** 2 (the file that loads last wins)
>
> > [!info]- Relationship evidence
> > - **[[Civics/civic_anarchy_ideals|Anarchist Ideals]] → [[Jobs/politician|Politician]] · mentions the job** (`textual`) — localization `civic_anarchy_ideals_effects` — `Ethics and Civics Classic:localisation/english/EaC_l_english.yml:459`
> >   - Interaction: Mentions the job
> > - **16 civics → [[Jobs/politician|Politician]] · changes output or upkeep** (`exact`) — conditional job block `triggered_planet_modifier` via `is_plutocracy`, `is_superstitious_beliefs_empire`, `is_theocracy`, `is_transcendent_authority`, `politician_is_ashbroker`, `politician_is_blazewright`, `politician_is_blazing_harbinger`, `politician_is_fire_oracle`, `politician_is_high_priest`, `politician_is_merchant`, `politician_is_noble`, `politician_is_pyrocrat`, `politician_is_radiant_priest` — `Ethics and Civics Classic:common/pop_jobs/01_ruler_jobs_EaC.txt:503-516`; conditional job block `triggered_planet_modifier` via `is_plutocracy`, `is_superstitious_beliefs_empire`, `is_theocracy`, `is_transcendent_authority`, `politician_is_ashbroker`, `politician_is_blazewright`, `politician_is_blazing_harbinger`, `politician_is_fire_oracle`, `politician_is_high_priest`, `politician_is_merchant`, `politician_is_noble`, `politician_is_pyrocrat`, `politician_is_radiant_priest` — `Ethics and Civics Classic:common/pop_jobs/01_ruler_jobs_EaC.txt:713-726`
> >   - Civics: [[Civics/civic_divine_council|Divine Council]], [[Civics/civic_merchant_guilds|Financial Elite]], [[Civics/civic_pyrolatry|Fire Cult]], [[Civics/civic_corporate_superstitious_beliefs|Fortune Enterprise]], [[Civics/civic_harmonious_hierarchy|Harmonious Hierarchy]], [[Civics/civic_harmonious_hierarchy_corporate|Harmony Between Classes]]
> >   - Civics continued: [[Civics/civic_heirs_of_the_khan|Heirs of the Khan]], [[Civics/civic_imperial_cult|Imperial Cult]], [[Civics/civic_aristocratic_elite|Patrimonial Aristocracy]], [[Civics/civic_aristocratic_elite_corporate|Patrimonial Aristocracy]], [[Civics/civic_machine_superstitious_beliefs|Pattern Finders]], [[Civics/civic_state_monopoly|Ruthless Capitalism]]
> >   - Civics continued: [[Civics/civic_superstitious_beliefs|Superstitious Beliefs]], [[Civics/civic_exalted_priesthood|Theocracy]], [[Civics/civic_spiritual_democracy|Theocratic Republic]], [[Civics/civic_hive_superstitious_beliefs|Zodiac Nexus]]
> >   - Interaction: Planet effects — Amenities: +400 (scales with Job Amenities modifiers)
> >   - Condition: (Fire Oracle condition **or** Blazewright condition **or** Blazing Harbinger condition **or** Radiant Priest condition **or** Pyrocrat condition **or** Ashbroker condition)
> > - **10 civics → [[Jobs/politician|Politician]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` via `is_superstitious_beliefs_empire`, `politician_is_blazing_harbinger`, `politician_is_fire_oracle`, `politician_is_noble` — `Ethics and Civics Classic:common/pop_jobs/01_ruler_jobs_EaC.txt:388-395`; conditional job block `triggered_planet_modifier` via `is_superstitious_beliefs_empire`, `politician_is_blazing_harbinger`, `politician_is_fire_oracle`, `politician_is_noble` — `Ethics and Civics Classic:common/pop_jobs/01_ruler_jobs_EaC.txt:517-522`; conditional job block `triggered_planet_modifier` via `is_superstitious_beliefs_empire`, `politician_is_blazing_harbinger`, `politician_is_fire_oracle`, `politician_is_noble` — `Ethics and Civics Classic:common/pop_jobs/01_ruler_jobs_EaC.txt:727-732`
> >   - Civics: [[Civics/civic_pyrolatry|Fire Cult]], [[Civics/civic_corporate_superstitious_beliefs|Fortune Enterprise]], [[Civics/civic_harmonious_hierarchy|Harmonious Hierarchy]], [[Civics/civic_harmonious_hierarchy_corporate|Harmony Between Classes]], [[Civics/civic_heirs_of_the_khan|Heirs of the Khan]], [[Civics/civic_aristocratic_elite|Patrimonial Aristocracy]]
> >   - Civics continued: [[Civics/civic_aristocratic_elite_corporate|Patrimonial Aristocracy]], [[Civics/civic_machine_superstitious_beliefs|Pattern Finders]], [[Civics/civic_superstitious_beliefs|Superstitious Beliefs]], [[Civics/civic_hive_superstitious_beliefs|Zodiac Nexus]]
> >   - Interaction: Produces +2 Unity; Planet effects — Stability: `@inf_dancer_stability` — when Blazing Harbinger condition
> >   - Condition: Blazing Harbinger condition
> > - **5 civics → [[Jobs/politician|Politician]] · changes output or upkeep** (`exact`) — conditional job block `triggered_planet_modifier` via `politician_is_noble` — `Ethics and Civics Classic:common/pop_jobs/01_ruler_jobs_EaC.txt:524-532`
> >   - Civics: [[Civics/civic_harmonious_hierarchy|Harmonious Hierarchy]], [[Civics/civic_harmonious_hierarchy_corporate|Harmony Between Classes]], [[Civics/civic_heirs_of_the_khan|Heirs of the Khan]], [[Civics/civic_aristocratic_elite|Patrimonial Aristocracy]], [[Civics/civic_aristocratic_elite_corporate|Patrimonial Aristocracy]]
> >   - Interaction: Planet effects — Stability: +0.5 — when Noble condition
> >   - Condition: Noble condition
> > - **5 civics → [[Jobs/politician|Politician]] · provides jobs through a structure** (`derived`) — structure availability in `building_noble_estates` — `Ethics and Civics Classic:common/buildings/ethic_02_government_buildings.txt:89`
> >   - Civics: [[Civics/civic_harmonious_hierarchy|Harmonious Hierarchy]], [[Civics/civic_harmonious_hierarchy_corporate|Harmony Between Classes]], [[Civics/civic_heirs_of_the_khan|Heirs of the Khan]], [[Civics/civic_aristocratic_elite|Patrimonial Aristocracy]], [[Civics/civic_aristocratic_elite_corporate|Patrimonial Aristocracy]]
> >   - Interaction: Provided through **Noble Estates** (+0.03 jobs)
> >   - Condition: (([[Civics/civic_aristocratic_elite|Patrimonial Aristocracy]] **or** [[Civics/civic_aristocratic_elite_corporate|Patrimonial Aristocracy]] **or** [[Civics/civic_harmonious_hierarchy|Harmonious Hierarchy]] **or** [[Civics/civic_harmonious_hierarchy_corporate|Harmony Between Classes]] **or** Heirs of the Khan **or** Civic: [[Civics/PrimPlayer_civic_heirs_of_the_khan|Heirs of the Khan]] **or** [[Civics/civic_heirs_of_the_khan|Heirs of the Khan]]) **and** not Modifier: Thrall-World **and** (Ring: Ring Noble Estates **and** Arkship: Arkship Noble Estates))
> > - **4 civics → [[Jobs/politician|Politician]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` via `is_plutocracy`, `politician_is_ashbroker`, `politician_is_augmentation_merchant`, `politician_is_fire_oracle`, `politician_is_merchant` — `Ethics and Civics Classic:common/pop_jobs/01_ruler_jobs_EaC.txt:415-427`
> >   - Civics: [[Civics/civic_augmentation_bazaars|Augmentation Bazaars]], [[Civics/civic_merchant_guilds|Financial Elite]], [[Civics/civic_pyrolatry|Fire Cult]], [[Civics/civic_state_monopoly|Ruthless Capitalism]]
> >   - Interaction: Produces -1.5 Unity; Produces +6 Trade — when Merchant condition **or** Augmentation Merchant condition **or** Ashbroker condition
> >   - Condition: (Merchant condition **or** Augmentation Merchant condition **or** Ashbroker condition)
> > - **[[Civics/civic_augmentation_bazaars|Augmentation Bazaars]] / [[Civics/civic_merchant_guilds|Financial Elite]] / [[Civics/civic_state_monopoly|Ruthless Capitalism]] → [[Jobs/politician|Politician]] · changes output or upkeep** (`exact`) — conditional job block `triggered_planet_modifier` via `is_plutocracy`, `politician_is_augmentation_merchant`, `politician_is_merchant` — `Ethics and Civics Classic:common/pop_jobs/01_ruler_jobs_EaC.txt:622-631`
> >   - Interaction: Planet effects — Amenities: +100 (scales with Job Amenities modifiers) — when Merchant condition **or** Augmentation Merchant condition
> >   - Condition: (Merchant condition **or** Augmentation Merchant condition)
> > - **4 civics → [[Jobs/politician|Politician]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` via `is_utopic_gov`, `politician_is_supervisor` — `Ethics and Civics Classic:common/pop_jobs/01_ruler_jobs_EaC.txt:452-460`; conditional job block `triggered_planet_modifier` via `is_utopic_gov`, `politician_is_supervisor` — `Ethics and Civics Classic:common/pop_jobs/01_ruler_jobs_EaC.txt:614-620`
> >   - Civics: [[Civics/civic_bureaucracy|Enlightened Bureaucracy]], [[Civics/civic_executive_committee|Philosophers Assembly]], [[Civics/civic_philosopher_king|Sage King]], [[Civics/civic_peaceful_republic|Utopian Democracy]]
> >   - Interaction: Produces +0.5 Unity; Produces +1.5 Society Research; Planet effects — Amenities: +200 (scales with Job Amenities modifiers) — when Supervisor condition
> >   - Condition: Supervisor condition
> > - **8 civics → [[Jobs/politician|Politician]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` via `is_pirate_empire`, `is_stratocracy`, `politician_is_commandante`, `politician_is_commandante_pirate` — `Ethics and Civics Classic:common/pop_jobs/01_ruler_jobs_EaC.txt:429-439`
> >   - Civics: [[Civics/civic_crusader_spirit_corporate|Letters of Marque]], [[Civics/civic_military_junta|Military Council]], [[Civics/civic_stratocracy|Ordered Stratocracy]], [[Civics/civic_pirate_mercenary_enclave|Pirate Enclave]], [[Civics/civic_military_dictatorship_corporate|Pirate Lord]], [[Civics/civic_citizen_service|Stratocratic Republic]]
> >   - Civics continued: [[Civics/civic_void_reavers|Void Reavers]], [[Civics/civic_military_dictatorship|War Lord]]
> >   - Interaction: Produces -1 Unity — when Commandante condition **or** Commandante Pirate condition
> >   - Condition: (Commandante condition **or** Commandante Pirate condition)
> > - **[[Civics/civic_citizen_service|Stratocratic Republic]] → [[Jobs/politician|Politician]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` — `Ethics and Civics Classic:common/pop_jobs/01_ruler_jobs_EaC.txt:476-482`
> >   - Interaction: Produces +1 Unity
> >   - Condition: [[Civics/civic_citizen_service|Stratocratic Republic]]
> > - **5 civics → [[Jobs/politician|Politician]] · changes output or upkeep** (`exact`) — conditional job block `triggered_country_modifier` via `is_stratocracy`, `politician_is_commandante` — `Ethics and Civics Classic:common/pop_jobs/01_ruler_jobs_EaC.txt:582-587`; conditional job block `triggered_planet_modifier` via `is_stratocracy`, `politician_is_commandante` — `Ethics and Civics Classic:common/pop_jobs/01_ruler_jobs_EaC.txt:588-595`
> >   - Civics: [[Civics/civic_military_junta|Military Council]], [[Civics/civic_stratocracy|Ordered Stratocracy]], [[Civics/civic_military_dictatorship_corporate|Pirate Lord]], [[Civics/civic_citizen_service|Stratocratic Republic]], [[Civics/civic_military_dictatorship|War Lord]]
> >   - Interaction: Planet effects — Orbital Bombardment Damage: -7.5%; Stability: +1.5; Defense Armies: +1; Empire effects — Naval Cap: +1.5 — when Commandante condition
> >   - Condition: Commandante condition
> > - **9 civics → [[Jobs/politician|Politician]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` via `is_superstitious_beliefs_empire`, `is_theocracy`, `is_transcendent_authority`, `politician_is_blazewright`, `politician_is_fire_oracle`, `politician_is_high_priest`, `politician_is_radiant_priest` — `Ethics and Civics Classic:common/pop_jobs/01_ruler_jobs_EaC.txt:379-387`
> >   - Civics: [[Civics/civic_divine_council|Divine Council]], [[Civics/civic_pyrolatry|Fire Cult]], [[Civics/civic_corporate_superstitious_beliefs|Fortune Enterprise]], [[Civics/civic_imperial_cult|Imperial Cult]], [[Civics/civic_machine_superstitious_beliefs|Pattern Finders]], [[Civics/civic_superstitious_beliefs|Superstitious Beliefs]]
> >   - Civics continued: [[Civics/civic_exalted_priesthood|Theocracy]], [[Civics/civic_spiritual_democracy|Theocratic Republic]], [[Civics/civic_hive_superstitious_beliefs|Zodiac Nexus]]
> >   - Interaction: Produces +1.5 Unity — when Blazewright condition **and** Radiant Priest condition
> >   - Condition: (Blazewright condition **and** Radiant Priest condition)
> > - **4 civics → [[Jobs/politician|Politician]] · changes output or upkeep** (`exact`) — conditional job block `triggered_planet_modifier` via `is_megacorp`, `is_superstitious_beliefs_empire`, `politician_is_superstitious_beliefs_high_priest`, `politician_is_superstitious_beliefs_high_priest_corporate` — `Ethics and Civics Classic:common/pop_jobs/01_ruler_jobs_EaC.txt:535-543`
> >   - Civics: [[Civics/civic_corporate_superstitious_beliefs|Fortune Enterprise]], [[Civics/civic_machine_superstitious_beliefs|Pattern Finders]], [[Civics/civic_superstitious_beliefs|Superstitious Beliefs]], [[Civics/civic_hive_superstitious_beliefs|Zodiac Nexus]]
> >   - Interaction: Planet effects — Stability: +0.5 — when Superstitious Beliefs High Priest condition **or** Superstitious Beliefs High Priest Corporate condition
> >   - Condition: (Superstitious Beliefs High Priest condition **or** Superstitious Beliefs High Priest Corporate condition)
> > - **4 civics → [[Jobs/politician|Politician]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` via `is_megacorp`, `is_superstitious_beliefs_empire`, `politician_is_superstitious_beliefs_high_priest_corporate` — `Ethics and Civics Classic:common/pop_jobs/01_ruler_jobs_EaC.txt:406-413`
> >   - Civics: [[Civics/civic_corporate_superstitious_beliefs|Fortune Enterprise]], [[Civics/civic_machine_superstitious_beliefs|Pattern Finders]], [[Civics/civic_superstitious_beliefs|Superstitious Beliefs]], [[Civics/civic_hive_superstitious_beliefs|Zodiac Nexus]]
> >   - Interaction: Produces +6 Trade — when Superstitious Beliefs High Priest Corporate condition
> >   - Condition: Superstitious Beliefs High Priest Corporate condition
> > - **4 civics → [[Jobs/politician|Politician]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` via `is_superstitious_beliefs_empire`, `politician_is_superstitious_beliefs_high_priest` — `Ethics and Civics Classic:common/pop_jobs/01_ruler_jobs_EaC.txt:397-404`
> >   - Civics: [[Civics/civic_corporate_superstitious_beliefs|Fortune Enterprise]], [[Civics/civic_machine_superstitious_beliefs|Pattern Finders]], [[Civics/civic_superstitious_beliefs|Superstitious Beliefs]], [[Civics/civic_hive_superstitious_beliefs|Zodiac Nexus]]
> >   - Interaction: Produces +1 Unity — when Superstitious Beliefs High Priest condition
> >   - Condition: Superstitious Beliefs High Priest condition
> > - **[[Civics/civic_crusader_spirit_corporate|Letters of Marque]] / [[Civics/civic_pirate_mercenary_enclave|Pirate Enclave]] / [[Civics/civic_void_reavers|Void Reavers]] → [[Jobs/politician|Politician]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` via `is_pirate_empire`, `politician_is_commandante_pirate` — `Ethics and Civics Classic:common/pop_jobs/01_ruler_jobs_EaC.txt:441-450`; conditional job block `triggered_country_modifier` via `is_pirate_empire`, `politician_is_commandante_pirate` — `Ethics and Civics Classic:common/pop_jobs/01_ruler_jobs_EaC.txt:597-604`; conditional job block `triggered_planet_modifier` via `is_pirate_empire`, `politician_is_commandante_pirate` — `Ethics and Civics Classic:common/pop_jobs/01_ruler_jobs_EaC.txt:605-612`
> >   - Interaction: Produces +3 Trade; Planet effects — Orbital Bombardment Damage: -10%; Stability: +3; Defense Armies: +1; Empire effects — Naval Cap: +2; Government Ethic Attraction: -1.5% — when Commandante Pirate condition
> >   - Condition: Commandante Pirate condition
> > - **4 civics → [[Jobs/politician|Politician]] · provides jobs through a structure** (`derived`) — structure availability in `building_pirate_haven` (scripted triggers followed) — `Ethics and Civics Classic:common/buildings/ethic_branch_office_buildings.txt:3993`
> >   - Civics: [[Civics/civic_crusader_spirit_corporate|Letters of Marque]], [[Civics/civic_pirate_mercenary_enclave|Pirate Enclave]], [[Civics/civic_ruthless_competition|Ruthless Competition]], [[Civics/civic_void_reavers|Void Reavers]]
> >   - Interaction: Provided through **Pirate Haven** (+100 jobs)
> >   - Condition: (Branch Office **and** (Pirate Empire condition **or** Illegal Criminal condition) **and** (Overlord: Prev.branch Office Owner **or** (Commercial Pact: Prev.owner **or** In Federation With: Prev.owner **or** Criminal Syndicate **or** [[Civics/civic_ruthless_competition|Ruthless Competition]]) **or** (Fail Text: Trade Pact **and** (Observation Outpost **and** Modifier: Trade Pact))))
> > - **[[Civics/civic_crusader_spirit_corporate|Letters of Marque]] / [[Civics/civic_pirate_mercenary_enclave|Pirate Enclave]] / [[Civics/civic_void_reavers|Void Reavers]] → [[Jobs/politician|Politician]] · provides jobs through a structure** (`derived`) — structure availability in `building_pirate_haven_2` (scripted triggers followed) — `Ethics and Civics Classic:common/buildings/ethic_rebuild_buildings.txt:935`
> >   - Interaction: Provided through **Pirate Haven** (+100 jobs)
> >   - Condition: Pirate Empire condition
> > - **4 civics → [[Jobs/politician|Politician]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` via `is_technocracy`, `politician_is_science_director` — `Ethics and Civics Classic:common/pop_jobs/01_ruler_jobs_EaC.txt:337-347`
> >   - Civics: [[Civics/civic_cyber_demos_cratos|Cyber Democracy]], [[Civics/civic_cyber_dictatorship|Cyber Dictatorship]], [[Civics/civic_science_directorate|Science Directorate]], [[Civics/civic_technocracy|Technocracy]]
> >   - Interaction: Produces -1 Unity; Produces +1 Physics Research; Produces +1 Society Research; Produces +1 Engineering Research — when Science Director condition
> >   - Condition: Science Director condition
> > - **[[Civics/civic_divine_council|Divine Council]] → [[Jobs/politician|Politician]] · grants jobs** (`exact`) — modifier `job_politician_per_pop` — `Ethics and Civics Classic:common/governments/civics/EaC_civics.txt:6499`
> >   - Interaction: +1 [[Jobs/politician|Politician]] job per 25 Pops
> > - **4 civics → [[Jobs/politician|Politician]] · changes eligibility** (`exact`) — conditional job block `possible` via `is_gestalt`, `is_individual_machine`, `is_theocracy`, `is_transcendent_authority`, `politician_is_high_priest` — `Ethics and Civics Classic:common/pop_jobs/01_ruler_jobs_EaC.txt:307-317`
> >   - Civics: [[Civics/civic_divine_council|Divine Council]], [[Civics/civic_imperial_cult|Imperial Cult]], [[Civics/civic_exalted_priesthood|Theocracy]], [[Civics/civic_spiritual_democracy|Theocratic Republic]]
> >   - Interaction: Can make the job eligible when its other requirements are met
> >   - Condition: (High Priest condition **and** (Spiritualist **or** Cybernetic Cult **or** Individual Machine condition **or** Gestalt condition))
> > - **4 civics → [[Jobs/politician|Politician]] · changes output or upkeep** (`exact`) — conditional job block `triggered_planet_modifier` via `is_theocracy`, `is_transcendent_authority`, `politician_is_high_priest` — `Ethics and Civics Classic:common/pop_jobs/01_ruler_jobs_EaC.txt:572-579`
> >   - Civics: [[Civics/civic_divine_council|Divine Council]], [[Civics/civic_imperial_cult|Imperial Cult]], [[Civics/civic_exalted_priesthood|Theocracy]], [[Civics/civic_spiritual_democracy|Theocratic Republic]]
> >   - Interaction: Planet effects — Spiritualist Ethic Attraction: +10% — when not Gestalt **and** High Priest condition
> >   - Condition: (not Gestalt **and** High Priest condition)
> > - **5 civics → [[Jobs/politician|Politician]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` via `is_theocracy`, `is_transcendent_authority`, `politician_is_fire_oracle`, `politician_is_high_priest` — `Ethics and Civics Classic:common/pop_jobs/01_ruler_jobs_EaC.txt:349-359`
> >   - Civics: [[Civics/civic_divine_council|Divine Council]], [[Civics/civic_pyrolatry|Fire Cult]], [[Civics/civic_imperial_cult|Imperial Cult]], [[Civics/civic_exalted_priesthood|Theocracy]], [[Civics/civic_spiritual_democracy|Theocratic Republic]]
> >   - Interaction: Produces +1 Unity — when High Priest condition **or** Fire Oracle condition
> >   - Condition: (High Priest condition **or** Fire Oracle condition)
> > - **[[Civics/civic_dystopian_society|Oppressive Autocracy]] → [[Jobs/politician|Politician]] · provides jobs through a structure** (`derived`) — structure availability in `district_giga_frameworld_amenities_dystopian` (scripted triggers followed) — `Gigastructural Engineering & More (4.6):common/districts/giga_frameworld_districts.txt:2945`
> >   - Interaction: Provided through **Elite Resort District** (+50 jobs)
> >   - Condition: ((not Gestalt **and** [[Civics/civic_dystopian_society|Oppressive Autocracy]] **and** Colonial Centralization) **and** Uses District Set: Giga Frameworld **and** Giga Has Frameworld Origin condition **and** not Gestalt **and** [[Civics/civic_dystopian_society|Oppressive Autocracy]])
> > - **[[Civics/civic_dystopian_society|Oppressive Autocracy]] → [[Jobs/politician|Politician]] · provides jobs through a structure** (`derived`) — structure availability in `zone_giga_frameworld_amenities_dystopian` — `Gigastructural Engineering & More (4.6):common/zones/giga_frame_zones.txt:329`
> >   - Interaction: Provided through **Elite Resort District Expansion** (+50 jobs)
> >   - Condition: [[Civics/civic_dystopian_society|Oppressive Autocracy]]
> > - **[[Civics/civic_executive_committee|Philosophers Assembly]] → [[Jobs/politician|Politician]] · grants jobs** (`exact`) — modifier `job_politician_per_pop` — `Ethics and Civics Classic:common/governments/civics/EaC_civics.txt:6630`
> >   - Interaction: +1 [[Jobs/politician|Politician]] job per 25 Pops
> > - **[[Civics/civic_galactic_sovereign_megacorp|Corporate Sovereign]] → [[Jobs/politician|Politician]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` via `has_corporate_government`, `is_megacorp`, `politician_is_executive` — `Ethics and Civics Classic:common/pop_jobs/01_ruler_jobs_EaC.txt:330-335`
> >   - Interaction: Produces +4 Trade — when Executive condition
> >   - Condition: Executive condition
> > - **[[Civics/civic_harmonious_hierarchy|Harmonious Hierarchy]] / [[Civics/civic_harmonious_hierarchy_corporate|Harmony Between Classes]] → [[Jobs/politician|Politician]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` — `Ethics and Civics Classic:common/pop_jobs/01_ruler_jobs_EaC.txt:462-474`; conditional job block `triggered_planet_modifier` — `Ethics and Civics Classic:common/pop_jobs/01_ruler_jobs_EaC.txt:666-676`; conditional job block `triggered_planet_modifier` — `Ethics and Civics Classic:common/pop_jobs/01_ruler_jobs_EaC.txt:677-688`
> >   - Interaction: Produces +1 Unity; Planet effects — Stability: +1; Amenities: +500 (scales with Job Amenities modifiers) — when [[Civics/civic_harmonious_hierarchy|Harmonious Hierarchy]] **or** [[Civics/civic_harmonious_hierarchy_corporate|Harmony Between Classes]]
> >   - Condition: ([[Civics/civic_harmonious_hierarchy|Harmonious Hierarchy]] **or** [[Civics/civic_harmonious_hierarchy_corporate|Harmony Between Classes]])
> > - **[[Civics/civic_machine_cult|Machine Cult]] / [[Civics/civic_machine_cult_machine|Machine Spirit]] → [[Jobs/politician|Politician]] · changes output or upkeep** (`exact`) — conditional job block `triggered_planet_modifier` — `Ethics and Civics Classic:common/pop_jobs/01_ruler_jobs_EaC.txt:690-703`
> >   - Interaction: Planet effects — Engineering Research Production: +3%; Robotic Pop Cat Specialist Bonus Workforce: +2%; Robotic Pop Cat Worker Bonus Workforce: +2%; Robotic Pop Cat Civilian Bonus Workforce: +2% — when [[Civics/civic_machine_cult|Machine Cult]] **or** [[Civics/civic_machine_cult_machine|Machine Spirit]]
> >   - Condition: ([[Civics/civic_machine_cult|Machine Cult]] **or** [[Civics/civic_machine_cult_machine|Machine Spirit]])
> > - **[[Civics/civic_merchant_guilds|Financial Elite]] → [[Jobs/politician|Politician]] · grants jobs** (`exact`) — modifier `job_politician_per_pop` — `Ethics and Civics Classic:common/governments/civics/EaC_civics.txt:2773`
> >   - Interaction: +1 [[Jobs/politician|Politician]] job per 25 Pops
> > - **[[Civics/civic_merchant_guilds|Financial Elite]] → [[Jobs/politician|Politician]] · changes output or upkeep** (`exact`) — conditional job block `triggered_planet_modifier` — `Ethics and Civics Classic:common/pop_jobs/01_ruler_jobs_EaC.txt:632-639`
> >   - Interaction: Planet effects — Energy Production: +3.5%
> >   - Condition: [[Civics/civic_merchant_guilds|Financial Elite]]
> > - **[[Civics/civic_military_junta|Military Council]] → [[Jobs/politician|Politician]] · grants jobs** (`exact`) — modifier `job_politician_per_pop` — `Ethics and Civics Classic:common/governments/civics/EaC_civics.txt:6534`
> >   - Interaction: +1 [[Jobs/politician|Politician]] job per 25 Pops
> > - **[[Civics/civic_mining_guilds|Mining League]] → [[Jobs/politician|Politician]] · mentions the job** (`textual`) — localization `civic_tooltip_mining_guilds_effects` — `Ethics and Civics Classic:localisation/english/replace/ethic_rebuild_l_english.yml:4418`
> >   - Interaction: Mentions the job
> > - **[[Civics/civic_primitive_enthusiasts|Primitive Enthusiasts]] → [[Jobs/politician|Politician]] · mentions the job** (`textual`) — localization `civic_primitive_enthusiasts_effects` — `Ethics and Civics Classic:localisation/english/EaC_l_english.yml:469`
> >   - Interaction: Mentions the job
> > - **[[Civics/civic_science_directorate|Science Directorate]] → [[Jobs/politician|Politician]] · grants jobs** (`exact`) — modifier `job_politician_per_pop` — `Ethics and Civics Classic:common/governments/civics/EaC_civics.txt:6566`
> >   - Interaction: +1 [[Jobs/politician|Politician]] job per 25 Pops
> > - **[[Civics/civic_shadow_council|Political Trickerism]] → [[Jobs/politician|Politician]] · changes output or upkeep** (`exact`) — conditional job block `triggered_planet_modifier` — `Ethics and Civics Classic:common/pop_jobs/01_ruler_jobs_EaC.txt:650-655`
> >   - Interaction: Planet effects — Stability: +0.5
> >   - Condition: [[Civics/civic_shadow_council|Political Trickerism]]
> > - **[[Civics/civic_spiritual_democracy|Theocratic Republic]] → [[Jobs/politician|Politician]] · changes output or upkeep** (`exact`) — conditional job block `resources.produces` — `Ethics and Civics Classic:common/pop_jobs/01_ruler_jobs_EaC.txt:484-490`; conditional job block `triggered_planet_modifier` — `Ethics and Civics Classic:common/pop_jobs/01_ruler_jobs_EaC.txt:706-712`
> >   - Interaction: Produces +1 Society Research; Planet effects — Amenities: +200 (scales with Job Amenities modifiers)
> >   - Condition: [[Civics/civic_spiritual_democracy|Theocratic Republic]]
> > - **[[Civics/civic_state_monopoly|Ruthless Capitalism]] → [[Jobs/politician|Politician]] · grants jobs** (`exact`) — modifier `job_politician_per_pop` — `Ethics and Civics Classic:common/governments/civics/EaC_civics.txt:4381`
> >   - Interaction: +1 [[Jobs/politician|Politician]] job per 25 Pops
> > - **[[Civics/civic_state_monopoly|Ruthless Capitalism]] → [[Jobs/politician|Politician]] · changes output or upkeep** (`exact`) — conditional job block `triggered_planet_modifier` — `Ethics and Civics Classic:common/pop_jobs/01_ruler_jobs_EaC.txt:640-648`
> >   - Interaction: Planet effects — Energy Production: +3.5%; Minerals Production: +3.5%
> >   - Condition: [[Civics/civic_state_monopoly|Ruthless Capitalism]]
> > - **[[Civics/civic_welfare_state|Social State]] → [[Jobs/politician|Politician]] · changes output or upkeep** (`exact`) — conditional job block `triggered_planet_modifier` — `Ethics and Civics Classic:common/pop_jobs/01_ruler_jobs_EaC.txt:657-663`
> >   - Interaction: Planet effects — Amenities: +200 (scales with Job Amenities modifiers)
> >   - Condition: [[Civics/civic_welfare_state|Social State]]

<!-- END GENERATED: eac-wiki -->

## Maintainer notes

<!-- This section is preserved when the wiki is regenerated. -->
