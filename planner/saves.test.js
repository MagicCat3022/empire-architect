'use strict';

import { test } from 'node:test';
import assert from 'node:assert/strict';
const { Saves } = await import('./saves.js');
globalThis.Saves = Saves;

const blank = () => ({name:'New Empire', species:'', ethics:[], authority:'', origin:'', civics:[], traits:[], jobs:{}, buildings:{}, technologies:[], traditions:[], months:12, climate:'wet', resort:false});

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
  assert.equal(saved[0].name, 'Mine (2)');
  assert.equal(saved[1].name, 'Mine');
  assert.deepEqual(saved[1].civics, []);
  assert.notEqual(saved[0].savedId, saved[1].savedId);
  assert.equal(draft.savedId, saved[0].savedId);
});

test('saving a build with the same name and content as a saved empire updates it', () => {
  const saved = [{...blank(), name:'Mine', ethics:['a']}];
  Saves.ensureIds(saved);
  const draft = Saves.decode(Saves.encode(saved[0]), blank());
  assert.equal(draft.savedId, undefined);
  assert.equal(Saves.save(saved, draft).outcome, 'updated');
  assert.equal(saved.length, 1);
  assert.equal(draft.savedId, saved[0].savedId);
});

test('saving a new build under a taken name adds a numbered copy', () => {
  const saved = [{...blank(), name:'Mine', ethics:['a']}];
  Saves.ensureIds(saved);
  const first = {...blank(), name:'Mine', ethics:['b']};
  assert.equal(Saves.save(saved, first).outcome, 'added');
  assert.equal(saved[0].name, 'Mine (2)');
  const second = {...blank(), name:'Mine', ethics:['c']};
  Saves.save(saved, second);
  assert.deepEqual(saved.map(b => b.name), ['Mine (3)', 'Mine (2)', 'Mine']);
});

test('duplicating a saved empire numbers the new copy', () => {
  const saved = [{...blank(), name:'Mine'}];
  Saves.ensureIds(saved);
  Saves.duplicate(saved, 0);
  assert.deepEqual(saved.map(b => b.name), ['Mine (2)', 'Mine']);
});

test('a kept earlier draft is labelled with its date', () => {
  const saved = [{...blank(), name:'Megacorp', ethics:['a']}];
  Saves.ensureIds(saved);
  const draft = {...blank(), name:'Megacorp', ethics:['a', 'b']};
  Saves.keepDraft(saved, draft, new Date(2026, 11, 21, 14, 5));
  assert.equal(saved.length, 2);
  assert.equal(saved[0].name, 'Megacorp (earlier draft, 21 Dec 2026, 14:05)');
  assert.equal(saved[1].name, 'Megacorp');
  assert.equal(draft.name, 'Megacorp');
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

test('a share link leaves out the game design', () => {
  const template = {...blank(), design:''};
  const build = {...template, name:'Mine', design:'"Mine"=\n{\n\tkey="Mine"\n}'};
  assert.equal(Saves.decode(Saves.encode(build), template).design, '');
});

test('a build file restores the build with its game design', () => {
  const template = {...blank(), design:''};
  const build = {...template, name:'Zażółć ☆', civics:['b'], jobs:{miner:300}, design:'"Zażółć ☆"=\n{\n\tkey="x"\n}'};
  assert.deepEqual(Saves.fromFile(Saves.toFile({...build, savedId:'x1'}), template), build);
});

test('saving an old build file keeps the newer saved empire it came from', () => {
  const saved = [];
  const draft = {...blank(), name:'Mine', civics:['old']};
  Saves.save(saved, draft);
  const file = Saves.toFile(draft);
  draft.civics = ['new'];
  Saves.save(saved, draft);
  Saves.save(saved, Saves.fromFile(file, blank()));
  assert.equal(saved.length, 2);
  assert.ok(saved.some(b => b.name === 'Mine' && b.civics[0] === 'new'));
});

test('a build file of another version or with broken data loads as null', () => {
  const file = (version, build) => JSON.stringify({version, build});
  for (const text of ['', '{', '[]', '{"build":{}}', file(2, blank()), file('1', blank()), file(1, {...blank(), civics:'a'}), file(1, null)])
    assert.equal(Saves.fromFile(text, blank()), null, text);
});

test('a build file name leaves out the characters file systems reject', () => {
  assert.equal(Saves.fileName({...blank(), name:'A/B: "C"?'}), 'AB C.json');
  assert.equal(Saves.fileName({...blank(), name:'<>|*'}), 'Empire.json');
});

test('pruning a game design drops the picks the playset lacks and lists them', () => {
  const playset = new Set(['species:HUM', 'origin:o', 'ethic:e1', 'civic:c1', 'trait:t2']);
  const known = (kind, id) => playset.has(`${kind}:${id}`);
  const build = {...blank(), species:'PRE_HUM', origin:'o', authority:'auth_lost', ethics:['e1', 'e2'], civics:['c2', 'c1'], traits:['t1', 't2']};
  const {build: kept, dropped} = Saves.prune(build, known);
  assert.deepEqual([kept.species, kept.origin, kept.authority, kept.ethics, kept.civics, kept.traits], ['', 'o', '', ['e1'], ['c1'], ['t2']]);
  assert.deepEqual(dropped, [
    {kind:'species', id:'PRE_HUM'}, {kind:'authority', id:'auth_lost'}, {kind:'ethic', id:'e2'}, {kind:'civic', id:'c2'},
    {kind:'trait', id:'t1'},
  ]);
});

test('a build file saved before traits opens with none', () => {
  const {traits, ...old} = blank();
  assert.deepEqual(Saves.fromFile(JSON.stringify({version: 1, build: old}), blank()).traits, []);
});

test('summary lists the build in plain text', () => {
  const nameOf = id => id.toUpperCase();
  const text = Saves.summary({...blank(), name:'Mine', origin:'o', ethics:['a','b'], jobs:{miner:100}}, nameOf);
  assert.equal(text, 'Mine\nOrigin: O\nEthics: A, B\nPlanet jobs: MINER × 100');
});
