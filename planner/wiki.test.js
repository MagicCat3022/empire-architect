import test from 'node:test';
import assert from 'node:assert/strict';
const { KeywordGuide } = await import('./keywords.js');
globalThis.KeywordGuide = KeywordGuide;
const { RichText } = await import('./richtext.js');
globalThis.RichText = RichText;

globalThis.Wiki = {register() {}, category: () => ({name: 'Civics'}), href: ({kind, id, section}) => [kind, id, section].filter(Boolean).join('/')};
const civic = (types, source, extra = {}) => ({kind: 'civic', types, tags: [...(types.length ? types : ['none']), source], source: {mod: source}, ...extra});
globalThis.DATA = {entries: {}, wiki: {entries: {
  anarchist: civic(['standard', 'corporate'], 'base'),
  apostle: civic(['machine'], 'eac'),
  brand: civic(['corporate'], 'eac'),
  cult: civic([], 'base'),
}}};
for (const [id, name] of [['anarchist', 'Anarchist Ideals'], ['apostle', 'Apostle Network'], ['brand', 'Brand Loyalty'], ['cult', 'Cult']]) DATA.entries[id] = {id, name, kind: 'civic'};
globalThis.GLOSSARY = {terms: {}};
globalThis.DATA.triggers = {};
for (const [id, name] of [['ethic_gestalt_consciousness', 'Gestalt Consciousness'], ['ethic_materialist', 'Materialist'],
  ['ethic_pacifist', 'Pacifist']]) DATA.entries[id] = {id, name, kind: 'ethic'};
const requiring = (id, ...rows) => DATA.entries[id].script = [['potential', '=', rows]];
const not = value => ['ethics', '=', [['NOT', '=', [['value', '=', value]]]]];
requiring('brand', not('ethic_gestalt_consciousness'), ['ethics', '=', [['value', '=', 'ethic_materialist']]],
  ['is_nomadic', '=', 'no'], not('ethic_pacifist'));
requiring('apostle', ['authority', '=', [['NOT', '=', [['value', '=', 'auth_corporate']]]]]);
const { Rules } = await import('./rules.js');
globalThis.Rules = Rules;
RichText.init({entries: DATA.entries});
const { WikiCatalog } = await import('./wiki-catalog.js');
globalThis.WikiCatalog = WikiCatalog;

const config = WikiCatalog.configure('civic');
const rows = WikiCatalog.rowsFor('civic', config);
const names = (query, matches = null) => WikiCatalog.select(rows, WikiCatalog.readState(new URLSearchParams(query), config), config, matches).map(row => row.name);

test('a type filter keeps the rows that carry that type, shared ones included', () => {
  assert.deepEqual(names('type=corporate'), ['Anarchist Ideals', 'Brand Loyalty']);
  assert.deepEqual(names('type=none'), ['Cult']);
});

test('an entry all four kinds can take shows Any and matches every type filter', () => {
  const any = {id: 'any', name: 'Any', kind: 'civic', wiki: civic(['standard', 'corporate', 'hive', 'machine'], 'base')};
  const anyConfig = WikiCatalog.configure('civic');
  const typeColumn = anyConfig.columns.find(column => column.id === 'type');
  assert.equal(typeColumn.cell(any), 'Any');
  for (const type of ['standard', 'corporate', 'hive', 'machine']) {
    const state = WikiCatalog.readState(new URLSearchParams(`type=${type}`), anyConfig);
    assert.equal(WikiCatalog.select([any], state, anyConfig).length, 1, type);
  }
});

test('facets and text narrow the table together', () => {
  assert.deepEqual(names('type=corporate&source=eac'), ['Brand Loyalty']);
  assert.deepEqual(names('source=eac', new Set(['anarchist', 'apostle'])), ['Apostle Network']);
});

test('sorting by source descending keeps names ascending within a source', () => {
  assert.deepEqual(names('sort=source&dir=desc'), ['Apostle Network', 'Brand Loyalty', 'Anarchist Ideals', 'Cult']);
});

test('sorting by type follows the type order, not the player label', () => {
  assert.deepEqual(names('sort=type'), ['Anarchist Ideals', 'Brand Loyalty', 'Apostle Network', 'Cult']);
});

test('the state is written to the route and keeps the parameters of others', () => {
  const state = {q: 'unity', facets: {type: 'corporate'}, sort: 'source', dir: 'desc'};
  const params = WikiCatalog.writeState(new URLSearchParams('view=table&source=eac'), state, config);
  assert.equal(params.get('view'), 'table');
  assert.equal(params.get('source'), null);
  assert.deepEqual(WikiCatalog.readState(params, config), state);
});

test('a requirement the Type column already states is left out of the cell', () => {
  const html = WikiCatalog.cells.requires({id: 'brand', kind: 'civic'});
  const shown = html.replace(/ title="[^"]*"/g, '');
  assert.doesNotMatch(shown, /Gestalt|Pacifist/);
  assert.match(shown, /Materialist.*A settled empire.*>\+1 more</s);
});

test('a row whose requirements are all type-implied says the Type column covers them', () => {
  const html = WikiCatalog.cells.requires({id: 'apostle', kind: 'civic'});
  assert.match(html, /title="Covered by the Type column">—/);
});

test('an effects cell shows two lines and counts the rest of the entry\'s effects', () => {
  const html = WikiCatalog.cells.effects({id: 'brand', kind: 'civic',
    wiki: {summary: [{text: 'One'}, {text: 'Two'}, {text: 'Three'}]},
    entry: {effects: '- One\n- Two\n\n- Three\n- Four', modifierTips: {a: 'Five'}}});
  assert.doesNotMatch(html, /Three/);
  assert.match(html, /Two.*>\+3 more</s);
});
