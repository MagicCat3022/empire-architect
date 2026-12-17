'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
require('./saves.js');

const blank = () => ({name:'New Empire', species:'', ethics:[], authority:'', origin:'', civics:[], jobs:{}, buildings:{}, technologies:[], traditions:[], months:12, climate:'wet', resort:false});

test('saving a draft opened from a saved empire updates that entry', () => {
  const saved = [{...blank(), name:'Other'}, {...blank(), name:'Mine'}];
  Saves.ensureIds(saved);
  const draft = structuredClone(saved[1]);
  draft.civics = ['civic_a'];
  const {outcome} = Saves.save(saved, draft);
  assert.equal(outcome, 'updated');
  assert.equal(saved.length, 2);
  assert.deepEqual(saved[1].civics, ['civic_a']);
  assert.equal(saved[0].name, 'Other');
});

test('saving an unlinked draft adds it and links the draft', () => {
  const saved = [];
  const draft = blank();
  assert.equal(Saves.save(saved, draft).outcome, 'added');
  assert.equal(Saves.save(saved, draft).outcome, 'updated');
  assert.equal(saved.length, 1);
});

test('save as copy adds an entry and leaves the original', () => {
  const saved = [{...blank(), name:'Mine'}];
  Saves.ensureIds(saved);
  const draft = structuredClone(saved[0]);
  draft.civics = ['civic_a'];
  assert.equal(Saves.save(saved, draft, true).outcome, 'copied');
  assert.equal(saved.length, 2);
  assert.deepEqual(saved[1].civics, []);
  assert.notEqual(saved[0].savedId, saved[1].savedId);
  assert.equal(draft.savedId, saved[0].savedId);
});

test('saves without ids get unique ids', () => {
  const saved = [blank(), blank()];
  Saves.ensureIds(saved);
  assert.ok(saved[0].savedId && saved[1].savedId);
  assert.notEqual(saved[0].savedId, saved[1].savedId);
});

test('a saved empire reports the time it was first saved', () => {
  const now = Date.now;
  Date.now = () => Date.UTC(2026, 11, 17, 14, 3);
  try {
    const saved = [];
    Saves.save(saved, blank());
    Date.now = () => Date.UTC(2027, 0, 2, 9, 30);
    Saves.save(saved, {...blank(), name:'Later'});
    assert.equal(Saves.savedAt(saved[1]), Date.UTC(2026, 11, 17, 14, 3));
    assert.equal(Saves.savedAt(saved[0]), Date.UTC(2027, 0, 2, 9, 30));
  } finally { Date.now = now; }
});

test('a share link restores the build without the saved id', () => {
  const build = {...blank(), name:'Zażółć ☆', ethics:['a'], civics:['b'], jobs:{miner:300}, savedId:'x1'};
  const hash = Saves.encode(build);
  assert.ok(Saves.isLink(hash));
  const {savedId, ...expected} = build;
  assert.deepEqual(Saves.decode(hash, blank()), expected);
});

test('malformed share links decode to null', () => {
  const link = data => Saves.encode(data);
  for (const hash of [
    '#build=', '#build=%%%', '#build=bm90IGpzb24', '#other=1',
    link({...blank(), ethics:'a'}), link({...blank(), jobs:{miner:-1}}),
    link({...blank(), months:0}), link({...blank(), climate:'lava'}), link({...blank(), civics:[1]}),
  ]) assert.equal(Saves.decode(hash, blank()), null, hash);
});

test('summary lists the build in plain text', () => {
  const nameOf = id => id.toUpperCase();
  const text = Saves.summary({...blank(), name:'Mine', origin:'o', ethics:['a','b'], jobs:{miner:100}}, nameOf);
  assert.equal(text, 'Mine\nOrigin: O\nEthics: A, B\nPlanet jobs: MINER × 100');
});
