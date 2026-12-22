import test from 'node:test';
import assert from 'node:assert/strict';
await import('./data.js');
await import('./glossary.js');
const { KeywordGuide } = await import('./keywords.js');
globalThis.KeywordGuide = KeywordGuide;
const { RichText } = await import('./richtext.js');
globalThis.RichText = RichText;
const { WikiSearch } = await import('./wiki-search.js');
globalThis.WikiSearch = WikiSearch;

// A small Encyclopedia: rail order is civics, then jobs, then concepts.
function search(list) {
  const categories = ['civic', 'job', 'concept'].map((kind, order) => ({kind, name: kind, order}));
  const entries = {}, listed = {};
  for (const [id, {kind = 'civic', ...entry}] of Object.entries(list)) {
    entries[id] = entry;
    listed[id] = {kind};
  }
  return WikiSearch.index({entries, wiki: {categories, entries: listed}}, {terms: {}, aliases: {}});
}
const found = (index, query) => index.rank(query).map(hit => hit.doc.id);
const real = WikiSearch.index(DATA, GLOSSARY);

test('names rank exact, prefix, word prefix, substring, spread letters, then text', () => {
  const index = search({
    text: {name: 'Archive', effects: '+1 from each Mine'},
    letters: {name: 'Mind Ego'},
    part: {name: 'Amine'},
    word: {name: 'Deep Mines'},
    prefix: {name: 'Miners'},
    exact: {name: 'Mine'},
  });
  assert.deepEqual(found(index, 'mine'), ['exact', 'prefix', 'word', 'part', 'letters', 'text']);
});

test('an alias finds its entry', () => {
  assert.ok(found(real, 'robot').includes('auth_machine_intelligence'));
});

test('a player\'s word for a civic or origin finds it', () => {
  assert.ok(found(real, 'slavery').includes('civic_slaver_guilds'));
  assert.ok(found(real, 'genocid').includes('civic_fanatic_purifiers'));
  assert.ok(found(real, 'vassal').includes('origin_imperial_vassal'));
});

test('a misspelt name finds the entry', () => {
  assert.equal(found(real, 'technocrasy')[0], 'civic_technocracy');
});

test('a job name opens with that job, the plain one of two namesakes first', () => {
  assert.equal(found(real, 'science director')[0], 'head_researcher');
  assert.equal(found(real, 'researcher')[0], 'researcher');
});

test('words of four to six letters forgive one typo, longer words two, shorter ones none', () => {
  const index = search({short: {name: 'Ore'}, middle: {name: 'Forges'}, long: {name: 'Foundry'}});
  assert.deepEqual(found(index, 'orx'), []);
  assert.deepEqual(found(index, 'forgxs'), ['middle']);
  assert.deepEqual(found(index, 'forxxs'), []);
  assert.deepEqual(found(index, 'foxndrx'), ['long']);
});

test('an effect finds the civics that have it', () => {
  assert.ok(real.rank('unity', 'civic').some(hit => hit.doc.id === 'civic_technocracy'));
});

test('a hit shows the line of text that matched', () => {
  const index = search({civic: {name: 'Archive', desc: 'Old records.', effects: '+1 Entry\n+2 Unity'}});
  assert.equal(index.groups('unity')[0].hits[0].line, '+2 Unity');
});

test('a category shows three hits and counts all of them', () => {
  const index = search(Object.fromEntries(['North', 'South', 'East', 'West'].map(side => [side, {name: `${side} Gate`}])));
  const [group] = index.groups('gate');
  assert.equal(group.hits.length, 3);
  assert.equal(group.total, 4);
});

test('the category with the best hit comes first, ties in rail order', () => {
  const index = search({
    civic: {name: 'Free Housing'},
    job: {kind: 'job', name: 'Social Housing'},
    concept: {kind: 'concept', name: 'Housing'},
  });
  assert.deepEqual(index.groups('housing').map(group => group.kind), ['concept', 'civic', 'job']);
});

test('a category filter gets the matches of that category, and null without a query', () => {
  assert.equal(WikiSearch.matches('  ', 'civic'), null);
  const ids = WikiSearch.matches('technocracy', 'civic');
  assert.ok(ids.includes('civic_technocracy'));
  assert.ok(ids.every(id => DATA.wiki.entries[id].kind === 'civic'));
});

test('results that share a name say what tells them apart', () => {
  const buildings = real.groups('soul siphon').find(group => group.kind === 'building');
  assert.deepEqual(buildings.hits.map(hit => hit.which), [undefined, 'Hive Mind']);
});
