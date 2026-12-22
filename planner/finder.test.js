'use strict';

import { test } from 'node:test';
import assert from 'node:assert/strict';

const eq = (key, value) => [key, '=', value];
const entries = {};
const job = (id, category, script = []) => entries[id] = {
  kind: 'job', id, name: id, variants: [],
  script: [eq('category', category), eq('resources', [eq('category', 'planet_jobs'), eq('produces', [eq('unity', '1')])]), ...script],
};
const civic = (id, stats = []) => entries[id] = {
  kind: 'civic', id, name: id, variants: [], script: stats.length ? [eq('modifier', stats.map(([s, v]) => eq(s, v)))] : [],
};
const relation = (civic, job, kind, effects = [], via = '') => ({civic, job, variant: '', relation: kind, condition: '', confidence: 'exact', via, effects});

job('politician', 'ruler');
job('slave_master', 'ruler', [eq('planet_modifier', [eq('pop_slave_bonus_workforce_mult', '0.05')])]);
job('clerk', 'worker');
job('slave_overseer', 'worker');
civic('civic_estates');
civic('civic_orators');
civic('civic_caste');
civic('civic_levy');
civic('civic_wardens');
civic('civic_unity', [['country_unity_produces_mult', '0.1']]);
const relations = [
  relation('civic_estates', 'politician', 'adds'),
  relation('civic_orators', 'politician', 'modifies-output', [['produces', 'unity', '2']]),
  relation('civic_caste', 'slave_master', 'adds'),
  relation('civic_levy', 'clerk', 'modifies-output', [['upkeep', 'unity', '1']]),
  relation('civic_wardens', 'slave_overseer', 'modifies-output', [['produces', 'unity', '1']]),
];

globalThis.DATA = { entries, relations, categories: { planet_jobs: [] }, modifierGroups: {}, limits: { popUnit: 100 } };
const { Rules } = await import('./rules.js');
globalThis.Rules = Rules;
const { Economy } = await import('./economy.js');
globalThis.Economy = Economy;
const { Connections } = await import('./connections.js');
globalThis.Connections = Connections;
const { Finder } = await import('./finder.js');
globalThis.Finder = Finder;
const finder = Finder(DATA, Connections(DATA));
const civics = (keys, effects) => [...finder.search(keys, new Set(effects)).keys()].sort();

test('more jobs and better jobs are separate effects on a job', () => {
  assert.deepEqual(civics(['job:politician'], ['jobs']), ['civic_estates']);
  assert.deepEqual(civics(['job:politician'], ['boost']), ['civic_orators']);
});

test('a civic reaches a topic through the effects of a job it grants', () => {
  assert.deepEqual(civics(['topic:slaves'], ['via']), ['civic_caste']);
});

test('more output from a slave job is no effect on slaves', () => {
  assert.deepEqual(civics(['job:slave_overseer'], ['boost']), ['civic_wardens']);
  assert.deepEqual(civics(['topic:slaves'], ['boost']), []);
});

test('a civic must affect every chosen subject', () => {
  assert.deepEqual(civics(['resource:unity'], ['boost']), ['civic_orators', 'civic_unity', 'civic_wardens']);
  assert.deepEqual(civics(['resource:unity', 'job:politician'], ['boost']), ['civic_orators']);
});

test('a higher upkeep is a drawback, not a boost', () => {
  assert.deepEqual(civics(['job:clerk'], ['boost']), []);
  assert.deepEqual(civics(['job:clerk'], ['penalty']), ['civic_levy']);
});

test('the subjects a civic touches include its jobs and their stratum', () => {
  const touched = finder.touched(['civic_estates']);
  assert.ok(touched.has('job:politician'));
  assert.ok(touched.has('stratum:ruler'));
});
