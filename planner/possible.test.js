'use strict';

import { test } from 'node:test';
import assert from 'node:assert/strict';
const eq = (key, value) => [key, '=', value];
const value = id => eq('value', id);
const entry = (kind, name, ...script) => ({ kind, name, script });
const ethic = (name, axis, cost) => entry('ethic', name, eq('category', axis), eq('cost', cost));
const needs = (section, ...rows) => eq(section, rows);
const empire = { ethics: [], authority: '', origin: '', civics: [], technologies: [], traditions: [], buildings: {}, jobs: {}, species: '' };

globalThis.DATA = {
  limits: { ethics: 5, civics: 3 },
  entries: {
    ethic_gestalt_consciousness: ethic('Gestalt Consciousness', 'hive', '4'),
    ethic_authoritarian: ethic('Authoritarian', 'col', '1'),
    ethic_fanatic_authoritarian: ethic('Fanatic Authoritarian', 'col', '2'),
    ethic_egalitarian: ethic('Egalitarian', 'col', '1'),
    ethic_materialist: ethic('Materialist', 'spi', '1'),
    ethic_fanatic_materialist: ethic('Fanatic Materialist', 'spi', '2'),
    ethic_militarist: ethic('Militarist', 'mil', '1'),
    ethic_xenophile: ethic('Xenophile', 'xen', '1'),
    ethic_green: ethic('Green', 'grn', '1'),
    auth_corporate: entry('authority', 'Corporate'),
    auth_imperial: entry('authority', 'Imperial'),
    origin_early: entry('origin', 'Early Space Age', eq('modifier', [eq('country_government_civic_points_add', '1')])),
    civic_filler_a: entry('civic', 'Filler A'),
    civic_filler_b: entry('civic', 'Filler B'),
    civic_filler_c: entry('civic', 'Filler C'),
    civic_criminal_heritage: entry('civic', 'Criminal Heritage'),
    civic_merchant_guilds: entry('civic', 'Merchant Guilds'),
    civic_military_junta: entry('civic', 'Military Junta'),
    civic_hive_mind_only: entry('civic', 'Hive Only', needs('potential', eq('ethics', [value('ethic_gestalt_consciousness')]))),
    civic_enforcers: entry('civic', 'Enforcers', needs('possible', eq('ethics', [value('ethic_fanatic_authoritarian')]))),
    civic_egalitarian_only: entry('civic', 'Equals', needs('possible', eq('ethics', [value('ethic_egalitarian')]))),
    civic_either_ethic: entry('civic', 'Either', needs('possible', eq('OR', [
      eq('ethics', [value('ethic_fanatic_materialist')]), eq('authority', [value('auth_imperial')])]))),
    civic_two_things: entry('civic', 'Two Things', needs('possible',
      eq('ethics', [value('ethic_militarist')]), eq('ethics', [value('ethic_green')]), eq('ethics', [value('ethic_xenophile')]))),
    civic_dystopian: entry('civic', 'Dystopian', needs('possible', eq('OR', [
      eq('ethics', [value('ethic_fanatic_authoritarian')]),
      eq('AND', [eq('authority', [value('auth_corporate')]), eq('civics', [value('civic_criminal_heritage')])])]))),
    civic_technocracy: entry('civic', 'Technocracy', needs('possible',
      eq('ethics', [value('ethic_materialist')]),
      eq('civics', [eq('NOR', [value('civic_merchant_guilds'), value('civic_military_junta')])]))),
    civic_corporate_only: entry('civic', 'Corporate Only', needs('possible', eq('authority', [value('auth_corporate')]))),
    civic_hidden: entry('civic', 'Hidden', eq('pickable_at_start', 'no')),
    civic_any_materialist: entry('civic', 'Any Materialist', needs('possible',
      eq('ethics', [eq('OR', [value('ethic_fanatic_materialist'), value('ethic_materialist')])]))),
  },
  triggers: {},
};
const { Rules } = await import('./rules.js');
globalThis.Rules = Rules;
const { Possible } = await import('./possible.js');
globalThis.Possible = Possible;

const build = patch => ({ ...empire, ...patch });
const can = (patch, id) => Possible.complete(build(patch), id) !== null;

test('a completed build takes the normal ethic when the fanatic one is not needed', () => {
  assert.deepEqual(Possible.complete(build({}), 'civic_any_materialist').ethics, ['ethic_materialist']);
});

test('a completed build leaves the known errors of the starting build unfixed', () => {
  const start = build({ civics: ['civic_technocracy'] });
  const known = new Set(Rules.check(start).errors);
  const result = Possible.complete(start, 'civic_filler_a', known);
  assert.deepEqual([result.ethics, result.civics], [[], ['civic_technocracy', 'civic_filler_a']]);
});

test('a civic with no requirement is available on an empty build', () => {
  assert.equal(can({}, 'civic_filler_a'), true);
});

test('free ethic points can buy the required ethic', () => {
  assert.equal(can({ ethics: ['ethic_materialist'] }, 'civic_enforcers'), true);
  assert.equal(can({ ethics: ['ethic_materialist', 'ethic_militarist', 'ethic_green'] }, 'civic_enforcers'), true);
});

test('ethic points left over after the required ethic do not rule the civic out', t => {
  const limits = DATA.limits;
  t.after(() => { DATA.limits = limits; });
  DATA.limits = { ...limits, ethics: 3, minEthics: 3 };
  const known = new Set(Rules.check(empire).errors);
  assert.deepEqual(Possible.complete(empire, 'civic_enforcers', known)?.ethics, ['ethic_fanatic_authoritarian']);
});

test('a normal ethic upgrades to fanatic only when the difference fits', () => {
  const four = ['ethic_authoritarian', 'ethic_materialist', 'ethic_militarist', 'ethic_green'];
  assert.equal(can({ ethics: four }, 'civic_enforcers'), true);
  assert.equal(can({ ethics: [...four, 'ethic_xenophile'] }, 'civic_enforcers'), false);
});

test('one remaining point cannot add a new fanatic ethic', () => {
  const four = ['ethic_materialist', 'ethic_militarist', 'ethic_green', 'ethic_xenophile'];
  assert.equal(can({ ethics: four }, 'civic_enforcers'), false);
  assert.equal(can({ ethics: four.slice(1) }, 'civic_enforcers'), true);
});

test('an opposing ethic on the same axis blocks the civic', () => {
  assert.equal(can({ ethics: ['ethic_egalitarian'] }, 'civic_enforcers'), false);
  assert.equal(can({ ethics: ['ethic_authoritarian'] }, 'civic_egalitarian_only'), false);
});

test('a fanatic ethic cannot be lowered to the normal one', () => {
  assert.equal(can({ ethics: ['ethic_fanatic_authoritarian'] }, 'civic_egalitarian_only'), false);
});

test('an ethic requirement needs the points for all of its parts', () => {
  assert.equal(can({}, 'civic_two_things'), true);
  assert.equal(can({ ethics: ['ethic_authoritarian', 'ethic_materialist'] }, 'civic_two_things'), true);
  assert.equal(can({ ethics: ['ethic_fanatic_authoritarian', 'ethic_fanatic_materialist'] }, 'civic_two_things'), false);
});

test('gestalt shares the budget with ethics on other axes', () => {
  assert.equal(can({}, 'civic_hive_mind_only'), true);
  assert.equal(can({ ethics: ['ethic_materialist'] }, 'civic_hive_mind_only'), true);
  assert.equal(can({ ethics: ['ethic_fanatic_materialist'] }, 'civic_hive_mind_only'), false);
  assert.equal(can({ ethics: ['ethic_gestalt_consciousness'] }, 'civic_technocracy'), true);
  assert.equal(can({ ethics: ['ethic_gestalt_consciousness'] }, 'civic_enforcers'), false);
  assert.equal(can({ ethics: ['ethic_gestalt_consciousness'] }, 'civic_egalitarian_only'), true);
  assert.equal(can({ ethics: ['ethic_gestalt_consciousness', 'ethic_xenophile'] }, 'civic_technocracy'), false);
});

test('an OR requirement succeeds through any branch that can be completed', () => {
  assert.equal(can({ ethics: ['ethic_fanatic_authoritarian', 'ethic_militarist', 'ethic_green'] }, 'civic_either_ethic'), true);
  assert.equal(can({ ethics: ['ethic_fanatic_authoritarian', 'ethic_militarist', 'ethic_green'], authority: 'auth_corporate' }, 'civic_either_ethic'), false);
  assert.equal(can({ ethics: ['ethic_fanatic_authoritarian', 'ethic_materialist'], authority: 'auth_corporate' }, 'civic_either_ethic'), true);
});

test('an empty authority can be filled, a chosen one cannot be replaced', () => {
  assert.equal(can({}, 'civic_corporate_only'), true);
  assert.equal(can({ authority: 'auth_imperial' }, 'civic_corporate_only'), false);
});

test('a required companion civic needs a free civic slot', () => {
  const one = { ethics: ['ethic_militarist', 'ethic_green', 'ethic_xenophile', 'ethic_materialist', 'ethic_authoritarian'] };
  assert.equal(can({ ...one, authority: 'auth_corporate', civics: ['civic_filler_a'] }, 'civic_dystopian'), true);
  assert.equal(can({ ...one, authority: 'auth_corporate', civics: ['civic_filler_a', 'civic_filler_b'] }, 'civic_dystopian'), false);
});

test('the slots granted by the chosen origin count, an empty origin is not used to gain slots', () => {
  const full = { ethics: ['ethic_materialist'], civics: ['civic_filler_a', 'civic_filler_b'] };
  assert.equal(can({ ...full, authority: 'auth_corporate', civics: [...full.civics, 'civic_criminal_heritage'] }, 'civic_dystopian'), false);
  assert.equal(can({ ...full, authority: 'auth_corporate', origin: 'origin_early', civics: [...full.civics, 'civic_criminal_heritage'] }, 'civic_dystopian'), true);
});

test('a chosen civic that excludes the target blocks it', () => {
  assert.equal(can({ civics: ['civic_merchant_guilds'] }, 'civic_technocracy'), false);
  assert.equal(can({ civics: ['civic_filler_a'] }, 'civic_technocracy'), true);
});

test('a civic that cannot be picked at start is never available', () => {
  assert.equal(can({}, 'civic_hidden'), false);
});

test('the build passed in is left unchanged', () => {
  const before = build({ ethics: ['ethic_authoritarian'], civics: ['civic_filler_a'] });
  const copy = JSON.parse(JSON.stringify(before));
  Possible.complete(before, 'civic_enforcers');
  assert.deepEqual(before, copy);
});
