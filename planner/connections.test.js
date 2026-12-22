'use strict';

import { test } from 'node:test';
import assert from 'node:assert/strict';

const eq = (key, value) => [key, '=', value];
const entries = {};
const job = (id, category, resource) => entries[id] = {
  kind: 'job', id, name: id, variants: [],
  script: [eq('category', 'specialist'), eq('resources', [eq('category', category), eq('produces', [eq(resource, '1')])])],
};
const civic = (id, stat) => entries[id] = { kind: 'civic', id, name: id, variants: [], script: [eq('modifier', [eq(stat, '0.1')])] };

// Sixty farm jobs make planet_jobs a stat that reaches every job, like the game's all-jobs modifiers.
for (let i = 0; i < 60; i++) job(`farmer_${i}`, 'planet_farmers', 'food');
job('researcher', 'planet_researchers', 'unity');
civic('civic_lab', 'planet_researchers_produces_mult');
civic('civic_grant', 'planet_researchers_upkeep_mult');
civic('civic_all_jobs', 'planet_jobs_produces_mult');
civic('civic_unity', 'country_unity_produces_mult');
civic('civic_unity_jobs', 'planet_jobs_unity_produces_mult');
civic('civic_preachers', 'planet_researchers_unity_produces_add');
civic('civic_scholars', 'country_scientist_cap_add');
civic('civic_academy', 'country_scientist_cap_add');

const categories = {
  planet_jobs: [],
  planet_farmers: [eq('parent', 'planet_jobs')],
  planet_researchers: [eq('parent', 'planet_jobs')],
};
globalThis.DATA = { entries, relations: [], categories, modifierGroups: {}, limits: { popUnit: 100 } };
const { Rules } = await import('./rules.js');
globalThis.Rules = Rules;
const { Economy } = await import('./economy.js');
globalThis.Economy = Economy;
const { Connections } = await import('./connections.js');
globalThis.Connections = Connections;
const { matches } = Connections(DATA);

test('a civic that boosts every job is no synergy partner', () => {
  const found = matches(['civic_lab']);
  assert.deepEqual([...found.get('civic_grant')], ['researcher']);
  assert.equal(found.has('civic_all_jobs'), false);
});

test('empire-wide resource modifiers match on the resource', () => {
  assert.deepEqual([...matches(['civic_unity']).get('civic_unity_jobs')], ['resource:unity']);
});

test('a job modifier for a resource matches an empire-wide modifier for that resource', () => {
  assert.deepEqual([...matches(['civic_unity']).get('civic_preachers')], ['resource:unity']);
});

test('two civics sharing only a flat empire stat are no synergy partners', () => {
  assert.equal(matches(['civic_scholars']).has('civic_academy'), false);
});
