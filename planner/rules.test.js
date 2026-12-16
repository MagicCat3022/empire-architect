'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const eq = (key, value) => [key, '=', value];
const value = id => eq('value', id);
const item = id => ['', '', id];
const entry = (kind, name, ...script) => ({ kind, name, script });
const ethic = (name, axis, cost) => entry('ethic', name, eq('category', axis), eq('cost', cost));
const build = { ethics: [], authority: '', origin: '', civics: [], technologies: [], traditions: [], buildings: {}, jobs: {} };

// Small extracts of the mod's requirements and the base game's trigger syntax.
globalThis.DATA = {
  limits: { ethics: 5, civics: 3 },
  modifierNames: { habitat_max_districts_add: 'Habitat Max Districts' },
  entries: {
    ethic_gestalt_consciousness: ethic('Gestalt Consciousness', 'hive', '4'),
    ethic_authoritarian: ethic('Authoritarian', 'col', '1'),
    ethic_fanatic_authoritarian: ethic('Fanatic Authoritarian', 'col', '2'),
    ethic_materialist: ethic('Materialist', 'spi', '1'),
    auth_corporate: entry('authority', 'Corporate'),
    auth_hive_mind: entry('authority', 'Hive Mind'),
    auth_machine_intelligence: entry('authority', 'Machine Intelligence',
      eq('possible', [eq('species_archetype', [value('MACHINE')])])),
    origin_broken_shackles: entry('origin', 'Broken Shackles'),
    origin_fallen_empire: entry('origin', 'Fallen Empire', eq('playable', [eq('always', 'no')])),
    origin_primitive_player_early_space_age: entry('origin', 'Early Space Age',
      eq('modifier', [eq('country_government_civic_points_add', '1')])),
    civic_criminal_heritage: entry('civic', 'Criminal Heritage'),
    civic_galactic_sovereign: entry('civic', 'Galactic Sovereign', eq('cost', '0'),
      eq('potential', [eq('civics', [value('civic_galactic_sovereign')])])),
    civic_dystopian_society: entry('civic', 'Dystopian Society', eq('possible', [eq('OR', [
      eq('ethics', [value('ethic_fanatic_authoritarian')]),
      eq('AND', [eq('text', 'civic_tooltip_criminal_megacorp'),
        eq('authority', [value('auth_corporate')]), eq('civics', [value('civic_criminal_heritage')])]),
    ])])),
    civic_technocracy: entry('civic', 'Technocracy', eq('possible', [
      eq('ethics', [value('ethic_materialist')]),
      eq('civics', [eq('NOR', [value('civic_merchant_guilds'), value('civic_military_junta')])]),
    ])),
    civic_merchant_guilds: entry('civic', 'Merchant Guilds'),
    civic_military_junta: entry('civic', 'Military Junta'),
    civic_anglers: entry('civic', 'Anglers', eq('playable', [eq('has_aquatics', 'yes')]),
      eq('potential', [eq('species_archetype', [eq('NOT', [value('MACHINE')])])]),
      eq('possible', [eq('is_nomadic', 'no')])),
    civic_void_reavers: entry('civic', 'Void Reavers', eq('possible', [eq('is_nomadic', 'yes')])),
    tech_basic_science_lab_1: entry('technology', 'Basic Science Lab', eq('start_tech', 'yes'),
      eq('prerequisites', [item('tech_primitive_quantum_electronics_theory')]),
      eq('starting_potential', [eq('is_low_tech_start', 'no')])),
    tech_administrative_ai: entry('technology', 'Administrative AI', eq('prerequisites', [item('tech_basic_science_lab_1')])),
    tech_titans: entry('technology', 'Titans', eq('prerequisites', [eq('OR', [item('tech_battleships'), item('tech_stinger_growth_2')])])),
    tech_battleships: entry('technology', 'Battleships'),
    tech_stinger_growth_2: entry('technology', 'Stinger Growth'),
    building_institute: entry('building', 'Research Institute', eq('planet_limit', '1')),
    building_clone_vats: entry('building', 'Clone Vats', eq('planet_limit', [
      eq('base', '1'), eq('modifier', [eq('owner', [eq('has_tradition', 'tr_cloning_finish')]),
        eq('has_upgraded_capital', 'yes'), eq('add', '1')]),
    ])),
    tr_cloning_finish: entry('tradition', 'Cloning'),
  },
  triggers: {
    has_aquatics: [item('optimize_memory'), eq('host_has_dlc', 'Aquatics Species Pack')],
    is_low_tech_start: [eq('has_origin', 'origin_broken_shackles')],
    is_technocracy: [eq('has_valid_civic', 'civic_technocracy')],
    politician_is_science_director: [eq('exists', 'owner'), eq('OR', [
      eq('owner?', [eq('is_technocracy', 'yes')]), eq('has_active_building', 'building_institute'),
    ])],
    enough_workers: [eq('colony?', [eq('num_assigned_jobs', [eq('job', '$JOB$'), ['value', '>=', '300']])])],
    indirect: [eq('cycle', 'no')], cycle: [eq('indirect', 'yes')],
    is_lithoid: [eq('species', [eq('is_archetype', 'LITHOID')])],
  },
};
globalThis.GLOSSARY = {
  terms: {
    'concept:pc_habitat': { name: 'Orbital Habitat' },
    'concept:pc_nuked': { name: 'Tomb World' },
    'concept:habitat': { name: 'Habitat' },
    'concept:farming_district': { name: 'Agriculture District' },
    'concept:zone_ark_food': { name: 'Ark Hydroponics' },
    'concept:d_ship_debris_lost_colony_blocker': { name: 'Salvageable Ship Wreckage' },
  },
  aliases: {},
};
for (const [id, e] of Object.entries(DATA.entries)) e.id = id;
const organic = [eq('authority', [eq('NOT', [value('auth_machine_intelligence')])])];
DATA.speciesClasses = [
  { id: 'MAM', name: 'Mammalian', archetype: 'BIOLOGICAL', possible: organic },
  { id: 'LITHOID', name: 'Lithoid', archetype: 'LITHOID', possible: organic },
  // The real class gates two AND blocks on has_machine_age_dlc = yes / no.
  { id: 'MACHINE', name: 'Machine', archetype: 'MACHINE', possible: [
    eq('AND', [eq('limit', [eq('has_machine_age_dlc', 'yes')]),
      eq('authority', [eq('NOT', [value('auth_hive_mind')])])]),
    eq('AND', [eq('limit', [eq('has_machine_age_dlc', 'no')]),
      eq('authority', [eq('NOR', [value('auth_corporate'), value('auth_hive_mind')])])]),
  ] },
];
require('./rules.js');

test('Gestalt leaves one of the five ethic points free', () => {
  const ethics = ['ethic_gestalt_consciousness', 'ethic_materialist'];
  const atLimit = Rules.check({ ...build, ethics });
  assert.equal(atLimit.points, 5);
  assert.deepEqual(atLimit.errors, []);
  const over = Rules.check({ ...build, ethics: [...ethics, 'ethic_authoritarian'] });
  assert.match(over.errors.join(' '), /6.*5/);
});

test('two tiers of the same ethic conflict even within the budget', () => {
  const result = Rules.check({ ...build, ethics: ['ethic_authoritarian', 'ethic_fanatic_authoritarian'] });
  assert.match(result.errors.join(' '), /Fanatic Authoritarian.*Authoritarian.*axis/);
});

test('a civic that requires itself cannot unlock itself at creation', () => {
  const result = Rules.check({ ...build, civics: ['civic_galactic_sovereign'] });
  assert.match(result.errors.join(' '), /Galactic Sovereign.*unavailable at empire creation/);
});

test('a granted zero-cost civic does not consume a civic slot', () => {
  const result = Rules.check({ ...build, civics: ['civic_galactic_sovereign', 'civic_merchant_guilds'] });
  assert.equal(result.civicPoints, 1);
});

test('the Early Space Age origin grants a fourth civic point', () => {
  const empire = { ...build, civics: ['civic_criminal_heritage', 'civic_void_reavers', 'civic_military_junta', 'civic_merchant_guilds'] };
  assert.match(Rules.check(empire).errors.join(' '), /4.*3/);
  const granted = Rules.check({ ...empire, origin: 'origin_primitive_player_early_space_age' });
  assert.equal(granted.civicLimit, 4);
  assert.deepEqual(granted.errors, []);
});

test('an alternative requiring two choices fails until both match', () => {
  const empire = { ...build, authority: 'auth_corporate', civics: ['civic_dystopian_society'] };
  assert.match(Rules.check(empire).errors.join(' '), /Fanatic Authoritarian or Criminal Heritage/);
  assert.deepEqual(Rules.check({ ...empire, civics: [...empire.civics, 'civic_criminal_heritage'] }).errors, []);
});

test('a one-sided exclusion names only the selected conflicting civic', () => {
  const result = Rules.check({ ...build, ethics: ['ethic_materialist'], civics: ['civic_technocracy', 'civic_merchant_guilds'] });
  assert.deepEqual(result.errors, ['Technocracy conflicts with Merchant Guilds.']);
});

test('an unplayable origin cannot start a player empire', () => {
  const result = Rules.check({ ...build, origin: 'origin_fallen_empire' });
  assert.deepEqual(result.errors, ['Fallen Empire is unavailable to player empires.']);
});

test('a required founder archetype exposes a conflict even when DLC ownership is unknown', () => {
  const empire = { ...build, civics: ['civic_anglers'] };
  const open = Rules.check(empire);
  assert.deepEqual(open.errors, []);
  assert.match(open.unknown.join(' '), /Aquatics Species Pack/);
  const machine = Rules.check({ ...empire, authority: 'auth_machine_intelligence' });
  assert.match(machine.errors.join(' '), /Anglers.*Machine Intelligence/);
});

test('nomadic and settled requirements cannot both hold', () => {
  const result = Rules.check({ ...build, civics: ['civic_anglers', 'civic_void_reavers'] });
  assert.match(result.errors.join(' '), /Void Reavers.*nomadic.*Anglers.*settled/);
});

test('a starting technology satisfies dependencies without earlier research', () => {
  const technologies = ['tech_administrative_ai'];
  assert.deepEqual(Rules.check({ ...build, technologies }).errors, []);
  const lowTech = Rules.check({ ...build, technologies, origin: 'origin_broken_shackles' });
  assert.deepEqual(lowTech.errors, ['Administrative AI requires Basic Science Lab.']);
  assert.deepEqual(Rules.check({ ...build, technologies: [...technologies, 'tech_basic_science_lab_1'] }).errors, []);
});

test('an alternative technology satisfies an OR prerequisite', () => {
  const technologies = ['tech_titans'];
  const missing = Rules.check({ ...build, technologies });
  assert.deepEqual(missing.errors, ['Titans requires Battleships or Stinger Growth.']);
  assert.deepEqual(Rules.check({ ...build, technologies: [...technologies, 'tech_battleships'] }).errors, []);
});

test('a planet limit allows the first copy but rejects the second', () => {
  assert.deepEqual(Rules.check({ ...build, buildings: { building_institute: 1 } }).errors, []);
  assert.match(Rules.check({ ...build, buildings: { building_institute: 2 } }).errors.join(' '), /Research Institute.*1/);
});

test('a conditional limit distinguishes a possible extra building from a definite excess', () => {
  const colony = { ...build, traditions: ['tr_cloning_finish'] };
  const possible = Rules.check({ ...colony, buildings: { building_clone_vats: 2 } });
  assert.deepEqual(possible.errors, []);
  assert.match(possible.unknown.join(' '), /Clone Vats/);
  const over = Rules.check({ ...colony, buildings: { building_clone_vats: 3 } });
  assert.match(over.errors.join(' '), /Clone Vats.*2/);
});

test('scripted job switches can come from the owner or the colony', () => {
  const rule = [eq('politician_is_science_director', 'no')];
  assert.equal(Rules.test(rule, build), true);
  assert.equal(Rules.test(rule, { ...build, civics: ['civic_technocracy'] }), false);
  assert.equal(Rules.test(rule, { ...build, buildings: { building_institute: 1 } }), false);
});

test('a parameterized colony trigger counts assigned pops at the threshold', () => {
  const rule = [eq('enough_workers', [eq('JOB', 'enforcer')])];
  assert.equal(Rules.test(rule, { ...build, jobs: { enforcer: 299 } }), false);
  assert.equal(Rules.test(rule, { ...build, jobs: { enforcer: 300 } }), true);
});

test('a parameterized count condition names the job it was given', () => {
  const [leaf] = Rules.conditions([eq('enough_workers', [eq('JOB', 'enforcer')])], build).items;
  assert.match(leaf.text, /enforcer/i);
  assert.doesNotMatch(leaf.text, /\$/);
});

test('unknown game state survives negation unless a known condition decides the group', () => {
  const unavailable = eq('NOT', [eq('has_country_flag', 'cyber_individualist')]);
  assert.equal(Rules.test([unavailable], build), null);
  assert.equal(Rules.test([eq('OR', [unavailable, eq('always', 'yes')])], build), true);
  assert.equal(Rules.test([unavailable, eq('always', 'no')], build), false);
});

test('an unknown if limit is decisive only when the branches disagree', () => {
  const branch = eq('if', [eq('limit', [eq('has_dlc', 'Utopia')]), eq('always', 'no')]);
  assert.equal(Rules.test([branch], build), null);
  assert.equal(Rules.test([branch, eq('else', [eq('always', 'no')])], build), false);
});

test('a recursive trigger stays unresolved', () => {
  assert.equal(Rules.test([eq('cycle', 'yes')], build), null);
});

const leaves = node => node.items.map(child => [child.text, child.ok]);

test('NOR lists its members and each member is satisfied while absent', () => {
  const [possible] = Rules.requirements('civic_technocracy', { ...build, ethics: ['ethic_materialist'], civics: ['civic_military_junta'] });
  const [ethic, nor] = possible.tree.items;
  assert.deepEqual([ethic.text, ethic.ok], ['Materialist', true]);
  assert.equal(nor.op, 'nor');
  assert.deepEqual(leaves(nor), [['Merchant Guilds', true], ['Military Junta', false]]);
  assert.equal(nor.holds, false);
  assert.equal(possible.ok, false);
});

test('an OR inside an AND keeps its alternatives nested and implicit lists flatten', () => {
  const [possible] = Rules.requirements('civic_dystopian_society', { ...build, ethics: ['ethic_fanatic_authoritarian'] });
  assert.equal(possible.ok, true);
  const [or] = possible.tree.items;
  assert.equal(or.op, 'or');
  assert.deepEqual(or.items.map(child => child.op ?? 'leaf'), ['leaf', 'and']);
  assert.deepEqual(leaves(or.items[1]), [['Corporate', false], ['Criminal Heritage', false]]);
});

test('NOT around one condition becomes that condition negated, and unknown stays unknown', () => {
  const [potential, possible] = Rules.requirements('civic_anglers', build).filter(section => section.key !== 'playable');
  assert.equal(possible.key, 'possible');
  const [archetype] = potential.tree.items;
  assert.equal(archetype.text, 'a non-Machine species');
  assert.equal(archetype.ok, null);
  assert.equal(potential.ok, null);
  const [nomadic] = possible.tree.items;
  assert.deepEqual([nomadic.text, nomadic.ok], ['a settled empire', true]);
});

test('NOT around an OR is a NOR over the alternatives, and != flips a group', () => {
  const script = [eq('NOT', [eq('OR', [eq('has_origin', 'origin_broken_shackles'), eq('has_ethic', 'ethic_materialist')])])];
  const tree = Rules.conditions(script, { ...build, ethics: ['ethic_materialist'] });
  const [nor] = tree.items;
  assert.equal(nor.op, 'nor');
  assert.deepEqual(leaves(nor), [['Broken Shackles', true], ['Materialist', false]]);
  assert.equal(tree.ok, false);
  const nand = Rules.conditions([['AND', '!=', [eq('has_ethic', 'ethic_materialist'), eq('has_ethic', 'ethic_authoritarian')]]], { ...build, ethics: ['ethic_materialist'] });
  assert.equal(nand.items[0].op, 'nand');
  assert.equal(nand.ok, true);
});

test('a scripted trigger set to no expands as its negated content', () => {
  const tree = Rules.conditions([eq('is_technocracy', 'no')], { ...build, civics: ['civic_technocracy'] });
  const [only] = tree.items;
  assert.deepEqual([only.type, only.text, only.ok], ['leaf', 'not Technocracy', false]);
});

test('a technology started with is granted without its prerequisite', () => {
  const [prerequisites] = Rules.requirements('tech_basic_science_lab_1', build);
  assert.equal(prerequisites.granted, true);
  assert.equal(prerequisites.ok, true);
});

test('planet class conditions name the world instead of the pc_ value', () => {
  const tree = Rules.conditions([
    eq('is_planet_class', 'pc_habitat'),
    eq('is_planet_class', 'pc_continental'),
    eq('ideal_planet_class', 'pc_nuked'),
  ], build);
  assert.deepEqual(tree.items.map(item => item.text), [
    'is planet class: Orbital Habitat',
    'is planet class: Continental',
    'ideal planet class: Tomb World',
  ]);
});

test('a planet preference trait names the planet class', () => {
  const [leaf] = Rules.conditions([eq('has_trait', 'trait_pc_nuked_preference')], build).items;
  assert.equal(leaf.text, 'the Tomb World preference trait');
});

test('an ascension perk condition drops the ap_ prefix', () => {
  const tree = Rules.conditions([
    eq('has_ascension_perk', 'ap_archaeoengineers'),
    eq('has_ascension_perk', 'ap_cosmogenesis'),
  ], build);
  assert.deepEqual(tree.items.map(item => item.text), [
    'has ascension perk: Archaeoengineers',
    'has ascension perk: Cosmogenesis',
  ]);
});

test('scope prefixes are stripped from condition keys and values', () => {
  const tree = Rules.conditions([
    eq('has_overlord', 'prev.branch_office_owner'),
    eq('has_branch_office', 'owner.overlord'),
    eq('exists', 'planet.owner'),
  ], build);
  assert.deepEqual(tree.items.map(item => item.text), [
    'has overlord: branch office owner',
    'has branch office: overlord',
    'exists: owner',
  ]);
});

test('a scope block shows its phrase and inner conditions', () => {
  const [positive] = Rules.conditions([
    eq('solar_system', [eq('has_environmental_effects', 'yes'), eq('has_star_flag', 'storm_system')]),
  ], build).items;
  assert.equal(positive.text, 'its star system: has environmental effects and has star flag: storm system');
  const [negative] = Rules.conditions([
    eq('NOT', [eq('solar_system', [eq('has_star_flag', 'storm_system')])]),
  ], build).items;
  assert.equal(negative.text, 'its star system: does not have star flag: storm system');
  const [scoped] = Rules.conditions([
    eq('owner.overlord', [eq('has_technology', 'tech_titans')]),
  ], build).items;
  assert.equal(scoped.text, 'the overlord: Titans');
});

test('a species scope block checks the chosen species', () => {
  const rule = [eq('owner', [eq('is_lithoid', 'no')])];
  assert.equal(Rules.test(rule, { ...build, species: 'MAM' }), true);
  assert.equal(Rules.test(rule, { ...build, species: 'LITHOID' }), false);
  const tree = Rules.conditions([eq('is_lithoid', 'yes')], { ...build, species: 'LITHOID' });
  assert.equal(tree.ok, true);
  assert.equal(tree.items[0].text, 'a Lithoid species');
});

test('modifier and value keys show readable names', () => {
  const tree = Rules.conditions([
    ['modifier:habitat_max_districts_add', '=', 'yes'],
    ['owner.value:districts_from_major_celestial_objects_value', '=', 'yes'],
    ['value:scripted_modifier_mult', '=', 'yes'],
  ], build);
  assert.deepEqual(tree.items.map(item => item.text), [
    'Habitat Max Districts',
    'Districts from Major Celestial Objects',
    'Scripted Modifier Mult',
  ]);
});

test('an unknown country flag reads as a game event flag', () => {
  const tree = Rules.conditions([
    eq('has_country_flag', 'toxoids_7060_A'),
    eq('NOT', [eq('has_country_flag', 'quest_abandoned')]),
  ], build);
  assert.deepEqual(tree.items.map(item => item.text), ['a game event flag', 'not a game event flag']);
});

test('a district set condition names the district set', () => {
  const [leaf] = Rules.conditions([eq('uses_district_set', 'habitat')], build).items;
  assert.equal(leaf.text, 'uses the Habitat district set');
});

test('a district condition names the district', () => {
  const [leaf] = Rules.conditions([eq('has_district', 'district_farming')], build).items;
  assert.equal(leaf.text, 'Agriculture District');
});

test('a zone condition names the zone', () => {
  const tree = Rules.conditions([
    eq('num_zones', [eq('type', 'zone_habitat_knights'), ['value', '>', '0']]),
    eq('num_zones', [eq('type', 'zone_ark_food'), ['value', '>', '0']]),
  ], build);
  assert.deepEqual(tree.items.map(item => item.text), ['Habitat Knights > 0', 'Ark Hydroponics > 0']);
});

test('a resolution condition names the resolution', () => {
  const [leaf] = Rules.conditions([eq('is_active_resolution', 'resolution_ecology_paradise_initiative')], build).items;
  assert.equal(leaf.text, 'is active resolution: Ecology Paradise Initiative');
});

test('a deposit condition names the deposit, using a glossary name when one exists', () => {
  const tree = Rules.conditions([
    eq('has_deposit', 'd_dangerous_wildlife_blocker'),
    eq('has_deposit', 'd_alien_pets_deposit'),
    eq('has_deposit', 'd_ship_debris_lost_colony_blocker'),
  ], build);
  assert.deepEqual(tree.items.map(item => item.text), [
    'has deposit: Dangerous Wildlife (blocker)',
    'has deposit: Alien Pets Deposit',
    'has deposit: Salvageable Ship Wreckage',
  ]);
});

test('tradition, civic and tenet conditions drop their id prefixes', () => {
  const tree = Rules.conditions([
    eq('has_tradition', 'tr_domination_modular_depot'),
    eq('has_civic', 'civic_xeno_militarist'),
    eq('has_active_tenet', 'tenet_peacekeeping'),
  ], build);
  assert.deepEqual(tree.items.map(item => item.text), [
    'Domination Modular Depot',
    'Xeno Militarist',
    'has active tenet: Peacekeeping',
  ]);
});

test('designation, relic, menace perk and planet modifier conditions drop their id prefixes', () => {
  const tree = Rules.conditions([
    eq('has_designation', 'col_resort'),
    eq('has_relic', 'r_zro_crystal'),
    eq('has_menace_perk', 'menp_behemoth_ever_hungry'),
    eq('has_modifier', 'pm_wenkwort_custodian'),
  ], build);
  assert.deepEqual(tree.items.map(item => item.text), [
    'has designation: Resort',
    'has relic: Zro Crystal',
    'has menace perk: Behemoth Ever Hungry',
    'with the Wenkwort Custodian modifier',
  ]);
});

test('country type conditions use readable names', () => {
  const tree = Rules.conditions([
    eq('is_country_type', 'default'),
    eq('is_country_type', 'fallen_empire'),
    eq('is_country_type', 'awakened_marauders'),
    eq('is_country_type', 'exiled'),
  ], build);
  assert.deepEqual(tree.items.map(item => item.text), [
    'a regular empire',
    'a Fallen Empire',
    'the Awakened Marauders',
    'an exiled empire',
  ]);
});

test('a scope identity condition names its event target', () => {
  const [leaf] = Rules.conditions([eq('is_same_value', 'event_target:custodian_bot')], build).items;
  assert.equal(leaf.text, 'is the same scope as Custodian Bot');
});

test('resort colony modifier follows the planet and other modifiers stay unknown', () => {
  const resort = [eq('has_modifier', 'resort_colony')];
  assert.equal(Rules.conditions(resort, { ...build, resort: true }).ok, true);
  assert.equal(Rules.conditions(resort, build).ok, false);
  assert.equal(Rules.conditions([eq('has_modifier', 'other')], build).ok, null);
});

test('a Fallen Empire flag is absent without an Elder Race origin', () => {
  const flag = [eq('has_country_flag', 'fallen_empire_1')];
  assert.equal(Rules.test(flag, build), false);
  assert.equal(Rules.test(flag, { ...build, origin: 'origin_fallen_empire' }), null);
});

test('an OR with an unknown member is unknown unless another member holds', () => {
  const unknownMember = eq('has_modifier', 'other');
  const either = member => Rules.conditions([eq('OR', [unknownMember, member])], build);
  assert.equal(either(eq('has_origin', 'origin_broken_shackles')).ok, null);
  assert.equal(either(eq('has_ethic', 'ethic_materialist')).ok, null);
  assert.equal(Rules.conditions([eq('OR', [unknownMember, eq('has_origin', 'origin_broken_shackles')])], { ...build, origin: 'origin_broken_shackles' }).ok, true);
});

test('species types list each selectable class by id and name', () => {
  assert.deepEqual(Rules.speciesTypes, [
    { id: 'MAM', name: 'Mammalian' }, { id: 'LITHOID', name: 'Lithoid' }, { id: 'MACHINE', name: 'Machine' },
  ]);
});

test('a chosen species settles archetype and class requirements that inference leaves open', () => {
  const archetype = [eq('species_archetype', [value('MACHINE')])];
  const klass = [eq('species_class', [value('LITHOID')])];
  const anyOf = [eq('species_class', [value('FROM')])];
  for (const [species, wantArchetype, wantClass] of [['', null, null], ['MAM', false, false], ['LITHOID', false, true], ['MACHINE', true, false]]) {
    const b = { ...build, species };
    assert.deepEqual([Rules.test(archetype, b), Rules.test(klass, b), Rules.test(anyOf, b)], [wantArchetype, wantClass, null], species);
  }
});

test('a civic that forbids an archetype rules it out for an automatic species', () => {
  const empire = { ...build, civics: ['civic_anglers'] };
  assert.equal(Rules.test([eq('species_archetype', [value('MACHINE')])], empire), false);
  assert.equal(Rules.test([eq('species_archetype', [value('BIOLOGICAL')])], empire), null);
});

test('a chosen species that breaks a civic requirement names the conflict', () => {
  const empire = { ...build, civics: ['civic_anglers'] };
  assert.match(Rules.check({ ...empire, species: 'MACHINE' }).errors.join(' '), /Anglers requires a non-Machine species, which conflicts with Machine/);
  assert.deepEqual(Rules.check({ ...empire, species: 'MAM' }).errors, []);
});

test('a chosen species overrides what the authority would imply', () => {
  const empire = { ...build, authority: 'auth_machine_intelligence' };
  assert.deepEqual(Rules.check({ ...empire, species: 'MACHINE' }).errors, []);
  const wrong = Rules.check({ ...empire, species: 'MAM' });
  assert.match(wrong.errors.join(' '), /Machine Intelligence.*Machine species/);
});

test('a species class rejects an authority it forbids and only guesses where DLC decides', () => {
  const hive = Rules.check({ ...build, authority: 'auth_hive_mind', species: 'MACHINE' });
  assert.match(hive.errors.join(' '), /Machine species requires not Hive Mind/);
  const corporate = Rules.check({ ...build, authority: 'auth_corporate', species: 'MACHINE' });
  assert.deepEqual(corporate.errors, []);
  assert.equal(corporate.unknown.length, 1);
  assert.deepEqual(Rules.check({ ...build, authority: 'auth_machine_intelligence', species: 'MACHINE' }).unknown, []);
  assert.match(Rules.check({ ...build, authority: 'auth_machine_intelligence', species: 'MAM' }).errors.join(' '), /Mammalian species/);
});

test('an unknown species class is an error and a blank one changes nothing', () => {
  assert.deepEqual(Rules.check({ ...build, species: 'NOPE' }).errors, ['Unknown species class: NOPE.']);
  assert.deepEqual(Rules.check({ ...build, species: '' }), Rules.check(build));
});

test('full civic slots are reported apart from other blockers', () => {
  const full = { ...build, civics: ['civic_criminal_heritage', 'civic_void_reavers', 'civic_military_junta'] };
  const compatible = Rules.check({ ...full, civics: [...full.civics, 'civic_merchant_guilds'] });
  assert.equal(compatible.slotsFull, true);
  assert.deepEqual(compatible.blocking, []);
  assert.equal(compatible.errors.length, 1);
  const blocked = Rules.check({ ...full, civics: [...full.civics, 'civic_technocracy'] });
  assert.equal(blocked.slotsFull, true);
  assert.match(blocked.blocking.join(' '), /Technocracy/);
});
