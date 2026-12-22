import { test } from 'node:test';
import assert from 'node:assert/strict';

await import('./data.js');
await import('./glossary.js');
const { Connections } = await import('./connections.js');
const { Finder } = await import('./finder.js');
const { Rules } = await import('./rules.js');
const { Economy } = await import('./economy.js');
const { Filters, positiveEthics } = await import('./filters.js');

const blank = {name:'', species:'', ethics:[], authority:'', origin:'', civics:[], jobs:{}, buildings:{}, technologies:[], traditions:[], climate:'wet', resort:false, disabled:[]};
const aliases = Economy.aliases();
const options = Object.values(DATA.entries).filter(e => e.kind === 'civic');
const filters = Filters({
  kind: 'civic', options, entries: DATA.entries, finder: Finder(DATA, Connections(DATA)),
  modifierGroups: DATA.modifierGroups, modifierNames: DATA.modifierNames,
  canonical: id => aliases.get(id)?.job || id, excluded: () => false,
  needs: id => positiveEthics(Rules.requirements(id, blank)),
});
const meeting = (...keys) => filters.meeting(keys);

test('a typo still finds its civic', () => {
  assert.ok(filters.text('technocrasy').ids.includes('civic_technocracy'));
});

test('a misspelt ethic finds the civics that need it', () => {
  // Death Cult needs Spiritualist and its own text never says so.
  assert.ok(filters.text('sprit').ids.includes('civic_death_cult'));
});

test('picked filters combine', () => {
  const found = meeting('resource:unity', 'ethic:ethic_spiritualist');
  assert.ok(found.has('civic_imperial_cult'));
  // Technocracy raises Unity and needs Materialist.
  assert.ok(!found.has('civic_technocracy'));
});

test('an ethic a civic forbids is not one it needs', () => {
  assert.ok(meeting('ethic:ethic_militarist').has('civic_barbaric_despoilers'));
  assert.ok(!meeting('ethic:ethic_xenophile').has('civic_barbaric_despoilers'));
});

test('Researchers covers Physicists, Biologists and Engineers', () => {
  const [tag] = filters.suggest('researcher');
  assert.equal(tag.label, 'Raises Researchers');
  for (const job of ['physicist', 'biologist', 'engineer']) assert.ok(tag.jobs.includes(job), job);
});

test('cheaper upkeep of a resource is not more of it', () => {
  // Anglers cuts the Mineral upkeep of Artisans and gives no Minerals.
  assert.ok(!meeting('resource:minerals').has('civic_anglers'));
  assert.ok(meeting('resource:food').has('civic_anglers'));
});
