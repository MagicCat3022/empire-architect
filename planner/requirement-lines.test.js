const test = require('node:test');
const assert = require('node:assert/strict');

const eq = (key, value) => [key, '=', value];
const value = id => eq('value', id);
const worlds = ['pc_a', 'pc_b', 'pc_c', 'pc_d', 'pc_e', 'pc_f', 'pc_g', 'pc_h'];
const longWorlds = Object.fromEntries(worlds.map((id, i) => [id, `Distant Precursor World of the ${i + 1} Suns`]));

globalThis.DATA = {
  entries: {}, triggers: {}, speciesClasses: [],
  names: { gameNames: { pc_desert: 'Desert World', pc_arid: 'Arid World', ...longWorlds }, failTexts: { needs_port: 'Needs a finished port.' } },
  wiki: { entries: {} },
};
globalThis.GLOSSARY = { terms: {} };
require('./rules.js');

const entry = (id, kind, name, script = [], wiki = {}) => {
  DATA.entries[id] = { id, kind, name, script };
  DATA.wiki.entries[id] = { kind, ...wiki };
};
entry('ethic_gestalt_consciousness', 'ethic', 'Gestalt Consciousness');
entry('civic_guild', 'civic', 'Merchant Guilds');
entry('civic_rivals', 'civic', 'Rival Guilds');
entry('tech_docks', 'technology', 'Orbital Docks');
entry('building_x', 'building', 'X Works');

const lines = (rows, wiki, section = 'potential') => {
  const id = `building_${Object.keys(DATA.entries).length}`;
  entry(id, 'building', 'Fixture', [eq(section, rows)], wiki);
  return Rules.lines(id);
};
const texts = (...args) => lines(...args).map(line => line.text.replace(/⟦[^|⟦⟧]*\|([^⟦⟧]*)⟧/g, '$1'));

test('a condition on unseen game state is left out without making an alternative look required', () => {
  assert.deepEqual(texts([
    eq('has_country_flag', 'story_done'),
    eq('OR', [eq('has_planet_flag', 'ruined'), eq('is_planet_class', 'pc_desert')]),
  ]), ['Planet type: Desert World or a special case']);
});

test('nothing claims there is no such planet when part of the condition is unseen', () => {
  assert.deepEqual(texts([
    eq('NOT', [eq('any_owned_planet', [eq('is_capital', 'yes'), eq('has_planet_flag', 'ruined')])]),
  ]), []);
});

test('alternatives of one sort share their heading', () => {
  assert.deepEqual(texts([eq('OR', [eq('is_planet_class', 'pc_desert'), eq('is_planet_class', 'pc_arid')])]),
    ['Planet type: Desert World or Arid World']);
});

test('a long list is cut to a few examples', () => {
  assert.deepEqual(texts([eq('OR', worlds.map(id => eq('is_planet_class', id)))]), [
    'Planet type: one of several, such as Distant Precursor World of the 1 Suns, Distant Precursor World of the 2 Suns, Distant Precursor World of the 3 Suns',
  ]);
});

test('what every case needs is stated once', () => {
  const needs = place => eq('custom_tooltip', [eq('fail_text', 'needs_port'), eq('is_capital', place)]);
  const both = [eq('has_technology', 'tech_docks'), eq('OR', [eq('is_planet_class', 'pc_desert'), eq('is_planet_class', 'pc_arid')])];
  assert.deepEqual(texts([
    eq('if', [eq('limit', [eq('has_planet_flag', 'ruined')]), ...both, needs('yes')]),
    eq('else', [...both, eq('is_ringworld', 'yes')]),
  ]), [
    'Orbital Docks',
    'Planet type: Desert World or Arid World',
    'Depending on the case: Needs a finished port or a Ring World',
  ].map(line => line.replace('port or', 'port. or')));
});

test('a name the player can open is a link', () => {
  assert.deepEqual(lines([eq('has_technology', 'tech_docks')]), [{ text: '⟦tech_docks|Orbital Docks⟧' }]);
});

test('a condition the entry type already implies is marked', () => {
  assert.deepEqual(lines(
    [eq('ethics', [eq('NOT', [value('ethic_gestalt_consciousness')])])], { types: ['standard'] },
  ), [{ text: 'Not ⟦ethic_gestalt_consciousness|Gestalt Consciousness⟧', implied: true }]);
});

test('an exclusion the cannot-be-taken-with list shows is not repeated', () => {
  assert.deepEqual(texts(
    [eq('civics', [eq('NOR', [value('civic_guild'), value('civic_rivals')])])], { exclusive: ['civic_rivals'] },
  ), ['Not Merchant Guilds']);
});

test('what can never be taken says only that', () => {
  entry('building_closed', 'building', 'Fixture',
    [eq('potential', [eq('has_technology', 'tech_docks')]), eq('allow', [eq('always', 'no')])]);
  assert.deepEqual(Rules.lines('building_closed'), [{ text: 'Not available in the game' }]);
});

test('a game sentence that says why something is blocked is not read as a need', () => {
  DATA.names.failTexts.no_points = 'No upgrade points available';
  assert.deepEqual(texts([eq('custom_tooltip', [eq('fail_text', 'no_points'), eq('is_capital', 'yes')])]),
    ['Unavailable if: No upgrade points available']);
});

test('an alternative that another condition rules out is not offered', () => {
  assert.deepEqual(texts([
    eq('is_capital', 'no'),
    eq('OR', [eq('is_ringworld', 'yes'), eq('is_capital', 'yes')]),
  ]), ['Not the capital planet', 'A Ring World']);
});

test('conditions on another party name that party', () => {
  assert.deepEqual(texts([eq('overlord', [eq('is_subject', 'yes')])]), ['Overlord: a subject empire']);
});

test('a condition that only holds in some cases says when', () => {
  assert.deepEqual(texts([eq('if', [eq('limit', [eq('is_planet_class', 'pc_desert')]), eq('is_capital', 'yes')])]),
    ['If planet type: Desert World, the capital planet']);
});

test('a capital upgrade is named as one, not as the buildings of every colony', () => {
  DATA.triggers.has_upgraded_capital = [eq('capital_tier', '2')];
  assert.deepEqual(texts([eq('has_upgraded_capital', 'yes')]), ['A capital building of tier 2 or higher']);
});

test('a building that counts while under construction is named once', () => {
  assert.deepEqual(texts([eq('OR', [eq('has_building', 'building_x'), eq('has_building_construction', 'building_x')])]),
    ['X Works, built or under construction']);
});

test('exclusions inside an alternative each say not', () => {
  assert.deepEqual(texts([eq('OR', [
    eq('NOR', [eq('has_technology', 'tech_docks'), eq('has_technology', 'building_x')]),
    eq('is_capital', 'yes'),
  ])]), ['(Not Orbital Docks and not X Works) or the capital planet']);
});
