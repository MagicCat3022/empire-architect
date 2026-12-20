# OCR tolerance spot-check

Run on 2026-12-20 against `game.json` after `capture.py --ocr-only`. Paths are relative to
`C:/Users/Magic/AppData/Local/eac-stellaris-lab/ui-audit/`. Each row was compared with its PNG;
every one is OCR noise or a wrapped-link fragment, so the tolerance accepted nothing real.

## Underline labels (OCR distance, tier suffix, `non-` prefix)

| Entry | Game label | App link | Reason | Tooltip PNG @ bbox |
| --- | --- | --- | --- | --- |
| civic_barbaric_despoilers | fqnqtic Purifiers | Fanatic Purifiers | OCR q/a | game/civic_barbaric_despoilers/tooltip.png @158,723,99,14 |
| civic_beastmasters | fftGravity Snares | Gravity Snares | junk prefix | game/civic_beastmasters/tooltip.png @94,144,93,14 |
| civic_corporate_beastmasters | ßeqstport | Beastports | ß/B, q/a | game/civic_corporate_beastmasters/tooltip.png @229,163,61,14 |
| civic_environmental_architects | Geo-Enqineerinq Inc | Geo-Engineering Inc. | q/g | game/civic_environmental_architects/tooltip.png @158,705,136,14 |
| civic_entropy_drinkers_corporate | GSvnerqy Headquarters | Synergy Headquarters | junk prefix, v/y, q/g | game/civic_entropy_drinkers_corporate/tooltip.png @159,209,144,14 |
| civic_galvanic_symbiosis | Living Metqt (V) | Living Metal | q/a, t/l, tier suffix | game/civic_galvanic_symbiosis/tooltip.png @134,131,100,14 |
| civic_hive_bodysnatcher | Prepare Invqsjqn | Prepare Invasion | q/a, j/i, q/o | game/civic_hive_bodysnatcher/tooltip.png @152,147,107,14 |
| civic_hive_galactic_curators | OGaIactic Archivism (II) | Galactic Archivism | junk prefix, I/l, tier suffix | game/civic_hive_galactic_curators/tooltip.png @264,115,143,14 |
| civic_scorched_earth | Non-lhermophile | Thermophile | "non-" is not underlined, l/T | game/civic_scorched_earth/tooltip.png @75,224,77,14 |
| civic_symbiotic_race | Genome Mappinq (I) | Genome Mapping | q/g, tier suffix | game/civic_symbiotic_race/tooltip.png @174,161,137,14 |
| civic_social_concord | non-Genocidal | Genocidal | "non-" is not underlined | game/civic_social_concord/tooltip.png @244,100,68,14 |
| civic_social_concord | non-Militarist | Militarist | "non-" is not underlined | game/civic_social_concord/tooltip.png @374,100,52,14 |
| civic_chosen | Psionic Aura (III) | Psionic Aura | tier suffix | game/civic_chosen/tooltip.png @278,144,105,14 |
| PrimPlayer_civic_void_dwellers | Archaeostudies (II) | Archaeostudies | tier suffix | game/PrimPlayer_civic_void_dwellers/tooltip.png @48,256,122,14 |
| civic_privatized_exploration | Starhold (II) | Starhold | tier suffix | game/civic_privatized_exploration/tooltip.png @168,352,75,14 |
| PrimPlayer_civic_barbaric_despoilers_khan | Gene Banks (II) | Gene Banks | tier suffix | game/PrimPlayer_civic_barbaric_despoilers_khan/tooltip.png @82,384,101,14 |

## Underline labels (popup title or neighbour join)

| Entry | Game label | App link | Reason | Tooltip PNG @ bbox |
| --- | --- | --- | --- | --- |
| civic_hive_aerospace_adaptation | Biological | Biological Ships | popup title | game/civic_hive_aerospace_adaptation/tooltip.png @140,293,63,14 |
| civic_machine_cult | Spiritualist themed government civics | Theocracy | popup title; second label for the Theocracy link | game/civic_machine_cult/tooltip.png @166,224,236,14 |
| civic_state_monopoly | Planetary Power | Planetary Power Grid | popup title; wrapped link | game/civic_state_monopoly/tooltip.png @430,240,103,14 |
| civic_state_monopoly | Grid (II) | Planetary Power Grid | popup title; wrapped link | game/civic_state_monopoly/tooltip.png @35,257,50,14 |
| civic_galactic_curators | Archivism (II) | Galactic Archivism | popup title; label cut by OCR | game/civic_galactic_curators/tooltip.png @264,114,143,14 |
| civic_pyrolatry | Blazinq | Blazing Scourge Blockers | popup title; wrapped link | game/civic_pyrolatry/tooltip.png @506,181,47,14 |
| civic_world_forgers | Thermotechnic | Thermotechnic Mentors | popup title; wrapped link | game/civic_world_forgers/tooltip.png @440,132,93,14 |
| civic_machine_beastmasters | Breeding (II) | Artificial Breeding | popup title; wrapped link | game/civic_machine_beastmasters/tooltip.png @94,148,135,14 |

## Popup words accepted as OCR garbage

| Entry | Link | Word | Cause | Popup PNG |
| --- | --- | --- | --- | --- |
| PrimPlayer_civic_heirs_of_the_khan | Patrimonial Aristocracy | ihe | garbled word, OCR or the text behind the popup | game/PrimPlayer_civic_heirs_of_the_khan/u02.png |
| PrimPlayer_civic_here_be_dragons | Ancient Shattered Ring | fil | "FTL" garbled | game/PrimPlayer_civic_here_be_dragons/u06.png |
| PrimPlayer_civic_life_seeded | Mutagenic Spas | ilion | popup cut at the left edge | game/PrimPlayer_civic_life_seeded/u04.png |
| civic_anglers | Aquatic | traif | "trait's" misread | game/civic_anglers/u01.png |
| civic_aristocratic_elite | Heirs of the Khan | lime | garbled word, OCR or the text behind the popup | game/civic_aristocratic_elite/u03.png |
| civic_military_dictatorship_corporate | Treasure Hoarder | leaded | garbled word, OCR or the text behind the popup | game/civic_military_dictatorship_corporate/u04.png |
| civic_reanimated_armies | Dread Outpost | planer | garbled word, OCR or the text behind the popup | game/civic_reanimated_armies/u02.png |
| civic_social_concord | Sow Peace | targer | garbled word, OCR or the text behind the popup | game/civic_social_concord/u03.png |
| civic_superstitious_beliefs | Cycle | lelief | garbled word, OCR or the text behind the popup | game/civic_superstitious_beliefs/u02.png |
| civic_corporate_sovereign_guardianship | Sovereign Guardianship | iow | garbled word, OCR or the text behind the popup | game/civic_corporate_sovereign_guardianship/u01.png |
| civic_enlightment | Worker Cooperative | amenitiess | raw "r_amenities$" the game prints | game/civic_enlightment/u04.png |
| civic_entropy_drinkers | Energy Drain | momenr | "moment's" misread | game/civic_entropy_drinkers/u02.png |
| civic_environmentalist | Knights of the Toxic God | orded | garbled word, OCR or the text behind the popup | game/civic_environmentalist/u04.png |
| civic_fanatic_purifiers | Barbaric Despoilers | primpiayer | raw civic_PrimPlayer_* keys the game prints | game/civic_fanatic_purifiers/u04.png |
