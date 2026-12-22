'use strict';

import { test } from 'node:test';
import assert from 'node:assert/strict';

await import('./data.js');
await import('./glossary.js');
const { Rules } = await import('./rules.js');
globalThis.Rules = Rules;
const { Traditions } = await import('./traditions.js');
globalThis.Traditions = Traditions;

const build = (ethics, authority) => ({
  name: 'Test', species: '', ethics, authority, origin: 'origin_default', civics: [], jobs: {}, buildings: {},
  technologies: [], traditions: [], months: 12, climate: 'wet', resort: false, disabled: [],
});
const organic = build(['ethic_materialist', 'ethic_egalitarian'], 'auth_democratic');
const hive = build(['ethic_gestalt_consciousness'], 'auth_hive_mind');

test('a tree lists its adoption tradition, five traditions and finisher with their prerequisites', () => {
  const tree = Traditions.tree('tradition_expansion');
  assert.equal(tree.adopt, 'tr_expansion_adopt');
  assert.equal(tree.finish, 'tr_expansion_finish');
  assert.deepEqual(tree.members.map(m => m.id).sort(), [
    'tr_expansion_a_new_life', 'tr_expansion_colonization_fever', 'tr_expansion_courier_network',
    'tr_expansion_galactic_ambition', 'tr_expansion_reach_for_the_stars',
  ]);
  assert.deepEqual(Traditions.links(tree).sort((a, b) => a.to.localeCompare(b.to)), [
    {from: 'tr_expansion_colonization_fever', to: 'tr_expansion_a_new_life'},
    {from: 'tr_expansion_reach_for_the_stars', to: 'tr_expansion_courier_network'},
    {from: 'tr_expansion_reach_for_the_stars', to: 'tr_expansion_galactic_ambition'},
  ]);
  assert.deepEqual(Traditions.grid(tree), {columns: 5, rows: 2});
});

test('a connector runs straight along a row and bends between rows, one height per parent', () => {
  const tree = {members: [
    {id: 'a', column: 0, row: 0, requires: []},
    {id: 'b', column: 4, row: 0, requires: []},
    {id: 'c', column: 2, row: 0, requires: ['a']},
    {id: 'd', column: 2, row: 1, requires: ['a', 'b']},
  ]};
  // Tiles 2 high and 3 apart: row 1 starts at 5, and the two parents of d bend at thirds of the gap.
  assert.deepEqual(Traditions.paths(tree, 2, 3), ['M1 1H3', 'M1 2V3H3V5', 'M5 2V4H3V5']);
});

test('a tradition with two prerequisites links to both parents', () => {
  const tree = Traditions.tree('tradition_gigabulwark');
  const to = 'tr_gigabulwark_grand_fortifications';
  const parents = Traditions.links(tree).filter(link => link.to === to).map(link => link.from);
  assert.equal(parents.length, 2);
});

test('a swap fits only the empires that meet its trigger', () => {
  const id = 'tr_aptitude_the_empire_needs_you', hiveSwap = `${id}--${id}_hive`;
  assert.equal(Traditions.variants(id, hive).active, hiveSwap);
  assert.ok(Traditions.variants(id, hive).fits.includes(hiveSwap));
  assert.equal(Traditions.variants(id, organic).active, '');
  assert.ok(Traditions.variants(id, organic).others.includes(hiveSwap));
});

test('a swap belongs to the tree of its base tradition', () => {
  const id = 'tr_aptitude_the_empire_needs_you';
  assert.equal(Traditions.treeOf(`${id}--${id}_hive`).id, 'tradition_aptitude');
});

test('the tree description follows the empire type', () => {
  const tree = Traditions.tree('tradition_aptitude');
  assert.match(Traditions.description(tree, hive), /Collective/);
  assert.doesNotMatch(Traditions.description(tree, organic), /Collective/);
});

test('every visible tree has a complete layout', () => {
  for (const tree of Traditions.trees()) {
    assert.equal(tree.members.length, 5, tree.id);
    const positions = new Set(tree.members.map(m => `${m.column},${m.row}`));
    assert.equal(positions.size, 5, `${tree.id} has overlapping tiles`);
  }
});
