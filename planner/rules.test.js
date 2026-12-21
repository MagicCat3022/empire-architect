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
  names: {
    traits: {
      trait_robot_digital_1: 'Virtual',
      trait_aquatic: 'Aquatic',
      trait_infernal: 'Thermophile',
      trait_last_word: 'The Last Word',
    },
    staticModifiers: {
      primitive_arkship_planet_modifier: 'Relic Arkship',
      planet_artifact_relays_machine: 'Artifact Relays',
      planet_artifact_relays_hivemind: 'Artifact Relays',
      mod_thrall_world: 'Thrall-World',
    },
    countryTypes: {
      swarm: 'the Prethoryn Scourge',
      ai_empire: 'an AI empire',
      primitive: 'a primitive nation',
      ratlings: 'the Ratlings',
    },
    citizenshipTypes: { citizenship_slavery: 'Slaves' },
    slaveryTypes: { slavery_livestock: 'Livestock' },
    holdings: { building_imperial_concession_port: 'Imperial Concession Port' },
    federationPerks: { make_spiritualist_1: 'A Union of Faith' },
    leaderClasses: { official: 'Official' },
    graphicalCultures: { biogenesis_01: 'Spinovore', biogenesis_02: 'Shellcraft' },
    starbaseBuildings: { arkship_noble_estates: 'Noble Estates', arkship_giga_mall: 'The Giga-Mall' },
    policyFlags: { robots_outlawed: 'Robotic Workers (Outlawed)' },
    purgeTypes: { purge_processing: 'Processing' },
    militaryServiceTypes: { military_service_none: 'Exempt' },
    livingStandards: { living_standard_stratified: 'Stratified Economy' },
    situationTypes: { PrimPlayer_situation: 'Through the Ages' },
    failTexts: { 'ancrel.10004.failtext': 'Requires schematics acquired from Arcane Deciphering' },
    requirementTexts: {
      civic_tooltip_group: 'Does NOT have a ⟦concept:group|Example Group⟧ Civic',
      civic_tooltip_single: 'Does NOT have Example Civic',
    },
    modifiers: { district_hab_mining_max_add: 'Max Astro-Mining Bays' },
    agreementPresets: { preset_pirate_enclave: 'Pirate Vassal' },
    situationApproaches: { planetary_revolt_situation_default_approach: 'Fight the Rebels!' },
    shipCategories: { bio_ship: 'Biological Ships' },
    zones: { zone_research_wilderness: 'Thinkstem', zone_ark_research_unity: 'Popular Research Mall' },
    districts: { district_rw_farming: 'Agricultural Segment', district_hab_mining: 'Astro-Mining Bay' },
    deposits: { d_shroud_rift_deposit: 'Shroud-Touched Region' },
    triggerTooltips: {
      any_war: 'Any War',
      any_galcom_member: 'Any Galactic Community Member',
      any_owned_leader: 'Any recruited leader',
    },
    scriptedTriggers: {
      scripted_war_tooltip: { no: 'When not at War, or when at War with a Weaker Empire' },
      scripted_galcom_tooltip: { yes: 'When all members of the Galactic Community are at peace' },
    },
  },
  entries: {
    ethic_gestalt_consciousness: ethic('Gestalt Consciousness', 'hive', '4'),
    ethic_authoritarian: ethic('Authoritarian', 'col', '1'),
    ethic_fanatic_authoritarian: ethic('Fanatic Authoritarian', 'col', '2'),
    ethic_materialist: ethic('Materialist', 'spi', '1'),
    ethic_fanatic_materialist: ethic('Fanatic Materialist', 'spi', '2'),
    ethic_absolute_materialist: ethic('Absolute Materialist', 'spi', '5'),
    ethic_xenophile: ethic('Xenophile', 'xen', '1'),
    ethic_fanatic_xenophile: ethic('Fanatic Xenophile', 'xen', '2'),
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
    civic_group_tip: entry('civic', 'Group Tip', eq('potential', [eq('civics', [eq('NOR', [
      eq('text', 'civic_tooltip_group'), value('civic_merchant_guilds'), value('civic_military_junta'),
    ])])])),
    civic_single_tip: entry('civic', 'Single Tip', eq('possible', [eq('civics', [eq('NOT', [
      eq('text', 'civic_tooltip_single'), value('civic_merchant_guilds'),
    ])])])),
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
    tenet_sacrifism: entry('tenet', 'Sacrifism'),
    building_hidden_test: entry('building', 'Hidden Test', eq('potential', [
      eq('hidden_trigger', [eq('free_amenities', '>', '20')]),
      eq('OR', [eq('is_ai', 'no'), eq('has_ethic', 'ethic_materialist')]),
    ])),
    building_wording_test: entry('building', 'Wording Test', eq('potential', [eq('OR', [
      eq('NOT', [eq('has_modifier', 'mod_thrall_world')]),
      eq('AND', [eq('has_modifier', 'mod_thrall_world'), eq('has_ethic', 'ethic_materialist')]),
    ])])),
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
    is_tankbound_empire: [eq('OR', [eq('has_valid_civic', 'civic_merchant_guilds'), eq('has_valid_civic', 'civic_military_junta')])],
    is_at_war_with_equivalent_or_stronger_empire: [eq('any_war', [eq('any_war_participant', [
      eq('NOT', [eq('is_same_value', 'root')]),
      eq('relative_power', [eq('who', 'root'), eq('category', 'all'), ['value', '>=', 'equivalent']]),
    ])])],
    are_galcom_members_at_peace: [eq('exists', 'owner'), eq('owner', [
      eq('is_galactic_community_member', 'yes'),
      eq('NOT', [eq('any_galcom_member', [eq('is_at_war', 'yes')])]),
    ])],
    scripted_war_tooltip: [eq('any_war', [eq('is_at_war', 'yes')])],
    scripted_galcom_tooltip: [eq('exists', 'owner'), eq('owner', [eq('is_galactic_community_member', 'yes')])],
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
    'resource:food': { name: 'Food' },
    'resource:energy': { name: 'Energy Credits' },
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
const texts = node => node.type === 'leaf' ? [node.text]
  : node.branches ? node.branches.flatMap(({ when, then }) => [...(when ? texts(when) : []), ...texts(then)])
  : node.items.flatMap(texts);

test('Gestalt leaves one of the five ethic points free', () => {
  const ethics = ['ethic_gestalt_consciousness', 'ethic_materialist'];
  const atLimit = Rules.check({ ...build, ethics });
  assert.equal(atLimit.points, 5);
  assert.deepEqual(atLimit.errors, []);
  const over = Rules.check({ ...build, ethics: [...ethics, 'ethic_authoritarian'] });
  assert.match(over.errors.join(' '), /6.*5/);
});

test('three to five ethic points are valid and fewer are incomplete', () => {
  const before = DATA.limits.minEthics;
  DATA.limits.minEthics = 3;
  try {
    const three = Rules.check({ ...build, ethics: ['ethic_fanatic_authoritarian', 'ethic_materialist'] });
    assert.equal(three.points, 3);
    assert.deepEqual(three.errors, []);
    assert.equal(three.ethicsNeeded, 0);
    assert.equal(three.ethicsText, '');
    const four = Rules.check({ ...build, ethics: ['ethic_gestalt_consciousness'] });
    assert.equal(four.points, 4);
    assert.deepEqual(four.errors, []);
    const five = Rules.check({ ...build, ethics: ['ethic_gestalt_consciousness', 'ethic_materialist'] });
    assert.equal(five.points, 5);
    assert.deepEqual(five.errors, []);
    const two = Rules.check({ ...build, ethics: ['ethic_fanatic_authoritarian'] });
    assert.equal(two.points, 2);
    assert.equal(two.ethicsNeeded, 1);
    assert.equal(two.ethicsText, 'Spend 1 more ethic point on Materialist, Xenophile.');
    assert.deepEqual(two.errors, [two.ethicsText]);
    assert.deepEqual(two.blocking, [two.ethicsText]);
  } finally {
    if (before === undefined) delete DATA.limits.minEthics;
    else DATA.limits.minEthics = before;
  }
});

test('an incomplete ethics build names the ethics that fit the remaining points', () => {
  const before = DATA.limits.minEthics;
  DATA.limits.minEthics = 3;
  try {
    const one = Rules.check({ ...build, ethics: ['ethic_authoritarian'] });
    assert.equal(one.ethicsNeeded, 2);
    assert.equal(one.ethicsText, 'Spend 2 more ethic points on Fanatic Materialist, Fanatic Xenophile.');
    assert.doesNotMatch(one.ethicsText, /Gestalt|Absolute/);
    const two = Rules.check({ ...build, ethics: ['ethic_authoritarian', 'ethic_materialist'] });
    assert.equal(two.ethicsNeeded, 1);
    assert.equal(two.ethicsText, 'Spend 1 more ethic point on Fanatic Authoritarian, Fanatic Materialist, Xenophile.');
    assert.doesNotMatch(two.ethicsText, /Gestalt|Absolute/);
  } finally {
    if (before === undefined) delete DATA.limits.minEthics;
    else DATA.limits.minEthics = before;
  }
});

test('ethic choices respect wheel costs and same-axis replacement', () => {
  const sorted = ids => [...ids].sort();
  assert.deepEqual(sorted(Rules.ethicChoices([])), sorted([
    'ethic_gestalt_consciousness', 'ethic_authoritarian', 'ethic_fanatic_authoritarian',
    'ethic_materialist', 'ethic_fanatic_materialist', 'ethic_xenophile', 'ethic_fanatic_xenophile',
  ]));
  assert.deepEqual(sorted(Rules.ethicChoices(['ethic_gestalt_consciousness'])), sorted([
    'ethic_authoritarian', 'ethic_materialist', 'ethic_xenophile',
  ]));
  const nearlyFull = ['ethic_xenophile', 'ethic_fanatic_authoritarian', 'ethic_materialist'];
  assert.deepEqual(sorted(Rules.ethicChoices(nearlyFull)), sorted(['ethic_fanatic_materialist', 'ethic_fanatic_xenophile']));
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

test('a required founder archetype exposes a conflict even when the species is unknown', () => {
  const empire = { ...build, civics: ['civic_anglers'] };
  const open = Rules.check(empire);
  assert.deepEqual(open.errors, []);
  assert.match(open.unknown.join(' '), /non-Machine species/);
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
  const branch = eq('if', [eq('limit', [eq('has_country_flag', 'some_flag')]), eq('always', 'no')]);
  assert.equal(Rules.test([branch], build), null);
  assert.equal(Rules.test([branch, eq('else', [eq('always', 'no')])], build), false);
});

test('every DLC is owned, so a DLC requirement is met and never shown', () => {
  const dlc = eq('host_has_dlc', 'Aquatics Species Pack');
  assert.equal(Rules.test([dlc], build), true);
  assert.equal(Rules.test([eq('has_aquatics', 'yes')], build), true);
  assert.equal(Rules.test([eq('NOT', [dlc])], build), false);
  const tree = Rules.conditions([eq('OR', [dlc, eq('has_ethic', 'ethic_materialist')]), dlc, eq('has_ethic', 'ethic_authoritarian')], build);
  assert.deepEqual(texts(tree), ['Authoritarian']);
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

test('a requirement block text key becomes the group line and keeps its members', () => {
  const [potential] = Rules.requirements('civic_group_tip', build);
  const nor = potential.tree.op === 'nor' ? potential.tree : potential.tree.items[0];
  assert.equal(nor.tip, 'Does NOT have a ⟦concept:group|Example Group⟧ Civic');
  assert.equal(nor.op, 'nor');
  assert.deepEqual(nor.items.map(child => child.value), ['civic_merchant_guilds', 'civic_military_junta']);
});

test('a one-member negated requirement with a text key keeps the group and its tip', () => {
  const [possible] = Rules.requirements('civic_single_tip', build);
  const not = possible.tree.op === 'nor' ? possible.tree : possible.tree.items[0];
  assert.equal(not.type, 'group');
  assert.equal(not.op, 'nor');
  assert.equal(not.tip, 'Does NOT have Example Civic');
  assert.deepEqual(not.items.map(child => child.value), ['civic_merchant_guilds']);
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
    "has overlord: the planet's branch office owner",
    "has branch office: the owner's overlord",
  ]);
});

test('a scope block shows its phrase and inner conditions', () => {
  const [positive] = Rules.conditions([
    eq('solar_system', [eq('has_environmental_effects', 'yes'), eq('has_star_flag', 'storm_system')]),
  ], build).items;
  assert.equal(positive.text, 'its star system: has environmental effects and has a star system flag');
  const [negative] = Rules.conditions([
    eq('NOT', [eq('solar_system', [eq('has_star_flag', 'storm_system')])]),
  ], build).items;
  assert.equal(negative.text, 'its star system: does not have a star system flag');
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
  assert.deepEqual(tree.items.map(item => item.text), ['has a game event flag', 'does not have a game event flag']);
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
  assert.equal(leaf.text, 'is the same as Custodian Bot');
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

test('trait and static modifier conditions use exported game names', () => {
  const tree = Rules.conditions([
    eq('has_trait', 'trait_robot_digital_1'),
    eq('has_trait', 'trait_aquatic'),
    eq('has_modifier', 'primitive_arkship_planet_modifier'),
  ], build);
  assert.deepEqual(texts(tree), [
    'the Virtual trait',
    'the Aquatic trait',
    'with the Relic Arkship modifier',
  ]);
});

test('country type conditions resolve mapped and fallback names', () => {
  const tree = Rules.conditions([
    eq('is_country_type', 'swarm'),
    eq('is_country_type', 'ai_empire'),
    eq('is_country_type', 'primitive'),
    eq('is_country_type', 'ratlings'),
    eq('is_country_type', 'caravaneer_home'),
  ], build);
  assert.deepEqual(texts(tree), [
    'the Prethoryn Scourge',
    'an AI empire',
    'a primitive nation',
    'the Ratlings',
    'Caravaneer Home',
  ]);
});

test('block-valued conditions keep their arguments', () => {
  const culture = Rules.conditions([
    eq('graphical_culture', [eq('NOR', [value('biogenesis_01'), value('biogenesis_02')])]),
  ], build);
  assert.deepEqual(texts(culture), ['ship set: Spinovore', 'ship set: Shellcraft']);
  const ethics = Rules.conditions([eq('OR', [
    value('ethic_fanatic_authoritarian'), value('ethic_materialist'),
  ])], build);
  assert.deepEqual(texts(ethics), ['Fanatic Authoritarian', 'Materialist']);
  const situation = Rules.conditions([eq('is_situation_type', 'PrimPlayer_situation')], build);
  assert.deepEqual(texts(situation), ['is situation type: Through the Ages']);
  const tree = Rules.conditions([
    eq('habitability', [eq('who', 'owner_main_species'), ['value', '<=', '0.5']]),
    eq('has_citizenship_type', [eq('type', 'citizenship_slavery')]),
    eq('has_slavery_type', [eq('type', 'slavery_livestock')]),
    eq('has_holding', [eq('holding', 'building_imperial_concession_port')]),
    eq('has_purge_type', [eq('type', 'purge_processing')]),
    eq('has_military_service_type', [eq('type', 'military_service_none')]),
    eq('has_living_standard', [eq('type', 'living_standard_stratified')]),
    eq('has_federation_perk', 'make_spiritualist_1'),
    eq('ruler', [eq('leader_class', 'official')]),
  ], build);
  assert.deepEqual(texts(tree), [
    'habitability ≤ 50%',
    'has citizenship type: Slaves',
    'has slavery type: Livestock',
    'has holding: Imperial Concession Port',
    'has purge type: Processing',
    'has military service type: Exempt',
    'has living standard: Stratified Economy',
    'has federation perk: A Union of Faith',
    'Ruler is an Official',
  ]);
});

test('scope existence checks are omitted as boilerplate', () => {
  const tree = Rules.conditions([
    eq('exists', 'owner'),
    eq('exists', 'this'),
    eq('exists', 'planet.owner'),
    eq('NOT', [eq('exists', 'owner')]),
  ], build);
  assert.deepEqual(tree.items, []);
  const targets = Rules.conditions([
    eq('exists', 'event_target:custodian_bot'),
    eq('NOT', [eq('exists', 'event_target:custodian_bot')]),
  ], build);
  assert.deepEqual(texts(targets), ['Custodian Bot exists', 'Custodian Bot does not exist']);
});

test('a scope block whose leaves all hold shows the inner conditions', () => {
  const [held] = Rules.conditions([eq('prev.owner', [eq('is_nomadic', 'no')])], build).items;
  assert.equal(held.text, 'the owner: a settled empire');
});

test('scope-valued operands avoid raw scope tokens', () => {
  const tree = Rules.conditions([
    eq('is_background_planet', 'prev'),
    eq('species_has_happiness_with_owner', 'prev.owner'),
    eq('is_same_species', 'prev.owner_species'),
    eq('has_migration_access', 'PREV'),
  ], build);
  const chained = Rules.conditions([
    eq('is_same_value', 'prevprev.owner'),
  ], build);
  assert.deepEqual(texts(tree), [
    'comes from the planet',
    "species has happiness with the planet's owner",
    "is the same species as the planet's owner species",
    'has migration access with the planet',
  ]);
  for (const text of texts(tree)) assert.doesNotMatch(text, /\b(?:prev|prevprev|fromfrom)\b|@PREV|PREV/);
  assert.deepEqual(texts(chained), ["is the same as the earlier country's owner"]);
});

test('scripted block conditions show their inner conditions', () => {
  const war = Rules.conditions([eq('is_at_war_with_equivalent_or_stronger_empire', 'no')], build);
  assert.deepEqual(texts(war), [
    'no war in which any war participant that is not the same as the planet and relative power ≥ equivalent',
  ]);
  const peace = Rules.conditions([eq('are_galcom_members_at_peace', 'yes')], build);
  assert.deepEqual(texts(peace), [
    'is a Galactic Community member',
    'no Galactic Community Member that is at war',
  ]);
  const vacant = Rules.conditions([eq('NOT', [eq('any_owned_leader', [eq('is_ruler', 'yes')])])], build);
  assert.deepEqual(texts(vacant), ['no recruited leader that is the ruler']);
});

test('a scripted trigger with a localised tooltip uses it instead of its body', () => {
  const war = Rules.conditions([eq('scripted_war_tooltip', 'no')], build);
  assert.deepEqual(texts(war), ['When not at War, or when at War with a Weaker Empire']);
  const peace = Rules.conditions([eq('scripted_galcom_tooltip', 'yes')], build);
  assert.deepEqual(texts(peace), ['When all members of the Galactic Community are at peace']);
});

test('an empty if limit becomes an otherwise branch and else chains keep their conditions', () => {
  const standalone = Rules.conditions([
    eq('if', [eq('limit', [eq('exists', 'orbital_defence')]), eq('always', 'yes')]),
  ], build);
  assert.equal(standalone.items[0].branches[0].when, null);
  const chain = Rules.conditions([
    eq('if', [eq('limit', [eq('is_planet_class', 'pc_ark')]), eq('always', 'yes')]),
    eq('else_if', [eq('limit', [eq('is_planet_class', 'pc_ringworld_habitable')]), eq('always', 'yes')]),
    eq('else', [eq('always', 'yes')]),
  ], build);
  const [branches] = chain.items.map(item => item.branches);
  assert.equal(branches.length, 3);
  assert.equal(branches[0].when.items[0].text, 'is planet class: Ark');
  assert.equal(branches[1].when.items[0].text, 'is planet class: Ringworld Habitable');
  assert.equal(branches[2].when, null);
});

test('a playable block with always no reads as unavailable at empire creation', () => {
  const playable = Rules.requirements('origin_fallen_empire', build).find(section => section.key === 'playable');
  assert.deepEqual(texts(playable.tree), ['not playable at empire creation']);
});

test('an always condition outside playable reads as not available', () => {
  const tree = Rules.conditions([eq('always', 'no'), eq('always', 'yes')], build, '', { section: 'potential' });
  assert.deepEqual(texts(tree), ['not available in the game', 'always']);
});

test('a hidden civic that requires itself says it is granted by the game', () => {
  const potential = Rules.requirements('civic_galactic_sovereign', build).find(section => section.key === 'potential');
  assert.deepEqual(texts(potential.tree), ['only granted by the game (event or origin)']);
});

test('raw flags are masked and AI-only carrier flags are omitted', () => {
  const tree = Rules.conditions([
    eq('has_carrier_flag', 'ignore_ai_building_limitations'),
    eq('has_carrier_flag', 'uncapped_mining_districts'),
    eq('has_policy_flag', 'robots_outlawed'),
    eq('has_policy_flag', 'not_a_real_policy'),
    eq('has_global_flag', 'game_started'),
    eq('has_planet_flag', 'being_devoured'),
  ], build);
  assert.deepEqual(texts(tree), [
    'has a planet flag',
    'has policy: Robotic Workers (Outlawed)',
    'has policy: a policy choice',
    'has a game event flag',
  ]);
});

test('custom tooltip fail text replaces the opaque inner check', () => {
  const tree = Rules.conditions([eq('custom_tooltip', [
    eq('fail_text', 'ancrel.10004.failtext'),
    eq('check_variable', [eq('which', 'affluence_emporium_build_count'), ['value', '>=', '1']]),
  ])], build);
  assert.deepEqual(texts(tree), ['Requires schematics acquired from Arcane Deciphering']);
});

test('opaque variable and modifier checks show names and comparisons', () => {
  const tree = Rules.conditions([
    eq('check_variable', [eq('which', 'affluence_emporium_build_count'), ['value', '>=', '1']]),
    eq('check_variable', [eq('which', 'value:natural_blocker_count'), ['value', '=', '0']]),
    eq('check_variable', [eq('which', 'thought_police_established'), ['value', '<', 'thought_police_purchased']]),
    eq('check_modifier_value', [eq('modifier', 'district_hab_mining_max_add'), ['value', '>', '0']]),
  ], build);
  assert.deepEqual(texts(tree), [
    'Affluence Emporium Build Count ≥ 1',
    'Natural Blocker Count = 0',
    'Thought Police Established < Thought Police Purchased',
    'Max Astro-Mining Bays > 0',
  ]);
});

test('starbase building macros use building names and readable verbs', () => {
  const [scope] = Rules.conditions([eq('fleet.starbase', [eq('NOR', [
    eq('has_starbase_building', 'arkship_noble_estates'),
    eq('is_starbase_building_building', 'arkship_noble_estates'),
  ])])], build).items;
  assert.equal(scope.text, 'the starbase: does not have the Noble Estates starbase building and is not the Noble Estates starbase building');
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

test('numeric comparisons keep their operator and decimals keep their point', () => {
  const tree = Rules.conditions([
    ['num_owned_planets', '>', '4'],
    ['num_species', '>=', '85'],
    ['num_species', '<', '100'],
    ['planet_stability', '<', '50'],
    ['sapient_pop_amount', '>=', '2500'],
    eq('factor', '0.9'),
  ], build);
  assert.deepEqual(texts(tree), [
    'owned planets > 4',
    'species ≥ 85',
    'species < 100',
    'planet stability < 50',
    'sapient pops ≥ 2500',
    'factor: 0.9',
  ]);
});

test('hidden triggers and AI-only checks stay out of requirement trees', () => {
  const potential = Rules.requirements('building_hidden_test', { ...build, ethics: ['ethic_materialist'] })
    .find(section => section.key === 'potential');
  assert.deepEqual(texts(potential.tree), ['Materialist']);
});

test('a negated scripted trigger becomes an all-must-be-false group', () => {
  const tree = Rules.conditions([eq('is_tankbound_empire', 'no')], { ...build, civics: ['civic_merchant_guilds'] });
  const group = tree.items.length === 1 && tree.items[0].op === 'nor' ? tree.items[0] : tree;
  assert.equal(group.op, 'nor');
  assert.deepEqual(group.items.map(item => [item.text, item.ok]), [
    ['Merchant Guilds', false],
    ['Military Junta', true],
  ]);
  assert.equal(group.ok, false);
});

test('names starting with The keep one article and repeated alternatives merge', () => {
  const tree = Rules.conditions([
    eq('has_starbase_building', 'arkship_giga_mall'),
    eq('traits', 'trait_last_word'),
    eq('OR', [eq('has_modifier', 'planet_artifact_relays_machine'), eq('has_modifier', 'planet_artifact_relays_hivemind')]),
  ], build);
  assert.deepEqual(texts(tree), [
    'has The Giga-Mall starbase building',
    'The Last Word trait',
    'with the Artifact Relays modifier',
  ]);
});

test('raw trigger names use readable game labels', () => {
  const tree = Rules.conditions([
    eq('resource_expenses_compare', [eq('resource', 'food'), ['value', '>', '0']]),
    eq('has_resource', [eq('type', 'energy'), ['amount', '>', '5000']]),
    eq('get_tenet_tier', [eq('tenet', 'tenet_sacrifism'), eq('value', '1')]),
    eq('num_free_districts', [eq('type', 'any'), ['value', '>', '0']]),
    eq('is_variable_set', 'ice_dumping_happened'),
    eq('count_deposits', [eq('type', 'd_shroud_rift_deposit'), ['count', '<', '4']]),
    eq('agreement_preset', 'preset_pirate_enclave'),
    eq('current_situation_approach', 'planetary_revolt_situation_default_approach'),
    eq('uses_ship_category', 'bio_ship'),
    ['uses_ship_category', '!=', 'bio_ship'],
    eq('has_star_flag', 'storm_system'),
    eq('num_zones', [eq('type', 'zone_research_wilderness'), ['value', '>', '0']]),
    eq('num_districts', [eq('type', 'district_rw_farming'), ['value', '>', '0']]),
    eq('has_district', 'district_hab_mining'),
  ], build);
  assert.deepEqual(texts(tree), [
    'Food expenses > 0',
    'Energy Credits > 5000',
    'Sacrifism tier 1',
    'free district slots > 0',
    'Ice Dumping Happened is set',
    'Shroud-Touched Region deposits < 4',
    'has agreement preset: Pirate Vassal',
    'has current situation approach: Fight the Rebels!',
    'uses ship category: Biological Ships',
    'does not use ship category: Biological Ships',
    'has a star system flag',
    'Thinkstem > 0',
    'Agricultural Segment > 0',
    'Astro-Mining Bay',
  ]);
});

test('scope and trigger wording reads as plain sentences with repeats removed', () => {
  const same = Rules.conditions([eq('is_same_value', 'owner')], build);
  assert.deepEqual(texts(same), ['is the same as the owner']);
  const trait = Rules.conditions([eq('any_owned_species', [eq('NOT', [eq('traits', 'trait_aquatic')])])], build);
  assert.deepEqual(texts(trait), ['any owned species that does not have the Aquatic trait']);
  const building = Rules.conditions([eq('NOT', [eq('any_owned_planet', [eq('has_building', 'building_wording_test')])])], build);
  assert.deepEqual(texts(building), ['no owned planet that has the Wording Test building']);
  const result = Rules.check({ ...build, buildings: { building_wording_test: 1 } });
  assert.deepEqual(result.unknown, ['Wording Test: check without the Thrall-World modifier or Materialist.']);
});

test('any_situation is false for an ordinary start and unknown for a primitive start', () => {
  const rule = [eq('OR', [eq('is_primitive', 'yes'), eq('any_situation', [eq('is_situation_type', 'PrimPlayer_situation')])])];
  assert.equal(Rules.test(rule, build), false);
  assert.equal(Rules.test(rule, { ...build, origin: 'origin_broken_shackles' }), null);
});
