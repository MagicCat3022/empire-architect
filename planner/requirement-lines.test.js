import test from 'node:test';
import assert from 'node:assert/strict';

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
const { Rules } = await import('./rules.js');
globalThis.Rules = Rules;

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
  ]), ['Planet type: Desert World, or in special cases']);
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

test('a long list names every option', () => {
  assert.deepEqual(texts([eq('OR', worlds.map(id => eq('is_planet_class', id)))]), [
    `Planet type: ${worlds.slice(0, -1).map(id => longWorlds[id]).join(', ')} or ${longWorlds.pc_h}`,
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
    'Depending on the case: the capital planet or a Ring World',
  ]);
});

test('a name the player can open is a link', () => {
  assert.deepEqual(lines([eq('has_technology', 'tech_docks')]), [{ text: '⟦tech_docks|Orbital Docks⟧' }]);
});

test('a condition the entry type already implies is marked', () => {
  assert.deepEqual(lines(
    [eq('ethics', [eq('NOT', [value('ethic_gestalt_consciousness')])])], { types: ['standard'] },
  ), [{ text: 'Not ⟦ethic_gestalt_consciousness|Gestalt Consciousness⟧', implied: true }]);
  assert.deepEqual(lines(
    [eq('authority', [eq('NOT', [value('auth_corporate')])])], { types: ['standard'] },
  ), [{ text: 'Not auth corporate', implied: true }]);
});

test('a type line is not hidden when the types do not imply it', () => {
  assert.deepEqual(lines(
    [eq('authority', [eq('NOT', [value('auth_corporate')])])], { types: ['standard', 'corporate'] },
  ), [{ text: 'Not auth corporate' }]);
  assert.deepEqual(lines(
    [eq('ethics', [eq('NOT', [value('ethic_gestalt_consciousness')])])], { types: ['standard', 'corporate', 'hive'] },
  ), [{ text: 'Not ⟦ethic_gestalt_consciousness|Gestalt Consciousness⟧' }]);
  assert.deepEqual(lines(
    [eq('authority', [eq('NOT', [value('auth_corporate')])])], { types: [] },
  ), [{ text: 'Not auth corporate' }]);
  assert.deepEqual(lines(
    [eq('species_archetype', [eq('NOT', [value('MACHINE')])])], { types: ['standard'] },
  ), [{ text: 'A non-Machine species' }]);
  assert.deepEqual(lines(
    [eq('species_archetype', [eq('NOT', [value('MACHINE')])])], { types: ['hive'] },
  ), [{ text: 'A non-Machine species', implied: true }]);
});

test('an exclusion the cannot-be-taken-with list shows is not repeated', () => {
  assert.deepEqual(texts(
    [eq('civics', [eq('NOR', [value('civic_guild'), value('civic_rivals')])])], { exclusive: ['civic_rivals'] },
  ), ['Not Merchant Guilds']);
});

test('a custom exclusion sentence that names a listed pick is not repeated', () => {
  DATA.names.requirementTexts = {
    ...(DATA.names.requirementTexts || {}),
    conflict_fixture: 'Cannot have civics incompatible with ⟦civic_guild|Merchant Guilds⟧',
    group_fixture: 'Does NOT already have an ⟦concept:group|Example Group⟧',
  };
  entry('civic_fixture_tip', 'civic', 'Fixture', [
    eq('potential', [eq('civics', [eq('NOR', [
      eq('text', 'conflict_fixture'), value('civic_guild'), value('civic_rivals'),
    ])])]),
  ], { exclusive: ['civic_guild', 'civic_rivals'] });
  assert.deepEqual(Rules.lines('civic_fixture_tip'), []);
  entry('civic_long_fixture', 'civic', 'Very Long Fixture Civic Name '.repeat(8).trim());
  entry('civic_fixture_group', 'civic', 'Fixture', [
    eq('potential', [eq('civics', [eq('NOR', [
      eq('text', 'group_fixture'), value('civic_guild'), value('civic_long_fixture'),
    ])])]),
  ], { exclusive: ['civic_guild', 'civic_long_fixture'] });
  assert.deepEqual(Rules.lines('civic_fixture_group').map(line => line.text),
    ['Does NOT already have an ⟦concept:group|Example Group⟧']);
});

test('what can never be taken says only that', () => {
  entry('building_closed', 'building', 'Fixture',
    [eq('potential', [eq('has_technology', 'tech_docks')]), eq('allow', [eq('always', 'no')])]);
  assert.deepEqual(Rules.lines('building_closed'), [{ text: 'Not available in the game' }]);
});

test('a fail text gives way to the conditions it refuses on', () => {
  DATA.names.failTexts.not_docked = 'Has not built the docks.';
  assert.deepEqual(texts([eq('custom_tooltip', [eq('fail_text', 'not_docked'), eq('has_technology', 'tech_docks')])]),
    ['Orbital Docks']);
});

// The line of a fail text whose conditions are unseen: a flag that must be set, or must not be.
const refused = (sentence, wanted) => {
  DATA.names.failTexts.why = sentence;
  const flag = eq('has_country_flag', 'seen');
  return texts([eq('custom_tooltip', [eq('fail_text', 'why'), wanted ? flag : eq('NOT', [flag])])]);
};

test('a fail text that states the rule is shown as it is', () => {
  assert.deepEqual(refused('All Blockers need to be removed', false), ['All Blockers need to be removed']);
});

test('a fail text that describes the state in the way says so', () => {
  assert.deepEqual(refused('We have renounced our ambitions.', false), ['Unavailable if: We have renounced our ambitions.']);
  assert.deepEqual(refused('Has not unified the faith.', true), ['Unavailable if: Has not unified the faith.']);
  assert.deepEqual(refused('Already Embarking', false), ['Unavailable if: Already Embarking']);
});

test('a fail text the wording does not settle follows what the script asks for', () => {
  assert.deepEqual(refused('Has finished the situation', true), ['Has finished the situation']);
  assert.deepEqual(refused('Has finished the situation', false), ['Unavailable if: Has finished the situation']);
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

test('exclusions with one exception in rare cases say so', () => {
  assert.deepEqual(texts([eq('OR', [
    eq('has_planet_flag', 'event'),
    eq('NOR', [eq('is_planet_class', 'pc_desert'), eq('is_planet_class', 'pc_arid')]),
  ])]), ['Planet type other than: Desert World or Arid World, except in special cases']);
});

test('an alternative that only rules out the other one adds just its own condition', () => {
  assert.deepEqual(texts([eq('OR', [
    eq('is_capital', 'no'),
    eq('AND', [eq('is_capital', 'yes'), eq('is_ringworld', 'yes')]),
  ])]), ['Not the capital planet or a Ring World']);
});

test('a flag nothing sets opens no alternative', () => {
  DATA.names.unsetFlags = ['never_set'];
  assert.deepEqual(texts([eq('OR', [eq('has_country_flag', 'never_set'), eq('is_planet_class', 'pc_desert')])]),
    ['Planet type: Desert World']);
});

test('a planet asked to be of two classes at once is not offered', () => {
  assert.deepEqual(texts([eq('OR', [
    eq('has_technology', 'tech_docks'),
    eq('AND', [eq('is_planet_class', 'pc_desert'), eq('is_planet_class', 'pc_arid')]),
  ])]), ['Orbital Docks']);
});

test('a job reached by a swap shows the condition of the swap', () => {
  entry('clerk_boss', 'job', 'Clerk Boss', [eq('possible', [eq('always', 'no')])]);
  entry('clerk--clerk_boss', 'variant', 'Clerk Boss',
    [eq('trigger', [eq('has_technology', 'tech_docks')]), eq('name', 'clerk_boss')]);
  entry('umbrella', 'job', 'Umbrella', [eq('possible', [eq('always', 'no')])]);
  assert.deepEqual(Rules.lines('clerk_boss').map(line => line.text), ['⟦tech_docks|Orbital Docks⟧']);
  assert.deepEqual(Rules.lines('umbrella'), []);
});

test('what the game hides from its tooltip is still listed', () => {
  assert.deepEqual(texts([eq('hidden_trigger', [eq('has_technology', 'tech_docks')])]), ['Orbital Docks']);
});

test('the allowed list leaves out what another condition rules out', () => {
  assert.deepEqual(texts([
    eq('OR', [eq('is_planet_class', 'pc_desert'), eq('is_planet_class', 'pc_arid'), eq('is_planet_class', 'pc_a')]),
    eq('NOR', [eq('is_planet_class', 'pc_a'), eq('is_planet_class', 'pc_b')]),
  ]), ['Planet type: Desert World or Arid World']);
});

test('a list that holds what is needed anyway asks for nothing more', () => {
  assert.deepEqual(texts([
    eq('has_technology', 'tech_docks'),
    eq('OR', [eq('is_capital', 'no'), eq('has_technology', 'tech_docks')]),
  ]), ['Orbital Docks']);
});

test('origins that share a name are told apart unless a list holds them all', () => {
  entry('origin_rule', 'origin', 'One Rule');
  entry('origin_rule_imperial', 'origin', 'One Rule');
  entry('origin_rule_elected', 'origin', 'One Rule');
  const origins = ids => [eq('origin', ids.map(id => value(id)))];
  assert.deepEqual(texts([eq('NOT', origins(['origin_rule_imperial']))]), ['Not One Rule (Imperial)']);
  assert.deepEqual(texts([eq('NOR', [eq('has_origin', 'origin_rule_imperial'), eq('has_origin', 'origin_rule_elected')])]),
    ['Not One Rule (Imperial) or One Rule (Elected)']);
  assert.deepEqual(texts([eq('NOR', ['origin_rule', 'origin_rule_imperial', 'origin_rule_elected'].map(id => eq('has_origin', id)))]),
    ['Not One Rule']);
});

test('amounts read as words', () => {
  assert.deepEqual(texts([
    eq('has_resource', [eq('type', 'rare_crystals'), ['amount', '>', '0']]),
    ['num_owned_planets', '>', '4'],
  ]), ['Some Rare Crystals', 'Owned planets: more than 4']);
});

test('what a pop is going through at the moment is not a requirement', () => {
  assert.deepEqual(texts([eq('has_technology', 'tech_docks'), eq('is_being_assimilated', 'no')]), ['Orbital Docks']);
});

test('a building it excludes is named once when construction counts too', () => {
  assert.deepEqual(texts([eq('NOR', [eq('has_building', 'building_x'), eq('has_building_construction', 'building_x')])]),
    ['Not X Works, built or under construction']);
});

test('every case of a condition names what selects it', () => {
  const planet = id => eq('limit', [eq('is_planet_class', id)]);
  assert.deepEqual(texts([
    eq('if', [planet('pc_desert'), eq('has_technology', 'tech_docks')]),
    eq('else_if', [planet('pc_arid'), eq('is_capital', 'yes')]),
    eq('else', [eq('if', [planet('pc_a'), eq('is_capital', 'yes')]), eq('else', [eq('is_ringworld', 'yes')])]),
  ]), [
    'If planet type: Desert World, Orbital Docks',
    `If planet type: Arid World or ${longWorlds.pc_a}, then the capital planet`,
    'Otherwise, a Ring World',
  ]);
});

test('the ages a primitive civilization may be in are named', () => {
  assert.deepEqual(texts([eq('OR', [eq('has_country_flag', 'bronze_age'), eq('has_country_flag', 'iron_age')])]),
    ['Bronze Age or Iron Age']);
});
