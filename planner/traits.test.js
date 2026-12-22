'use strict';

import { test } from 'node:test';
import assert from 'node:assert/strict';

await import('./data.js');
const { Rules } = await import('./rules.js');
const { Traits } = await import('./traits.js');
const { Economy } = await import('./economy.js');

const empire = changes => ({
  species: 'HUM', ethics: [], authority: 'auth_democratic', origin: 'origin_default', civics: [], traits: [],
  technologies: [], traditions: [], buildings: {}, jobs: {}, climate: 'wet', ...changes,
});
const offered = (build, id) => Traits.offered(build, id);

test('the species archetype and the picks set the trait budget', () => {
  const budget = changes => { const { points, picks } = Traits.budget(empire(changes)); return [points, picks]; };
  assert.deepEqual(budget({}), [2, 5]);
  assert.deepEqual(budget({ species: 'LITHOID' }), [2, 5]);
  assert.deepEqual(budget({ species: 'MACHINE', authority: 'auth_machine_intelligence' }), [1, 5]);
  assert.deepEqual(budget({ origin: 'origin_overtuned' }), [4, 6]);
});

test('the list offers what the empire designer offers: traits behind a tradition, none behind another origin', () => {
  assert.equal(offered(empire(), 'trait_solitary'), true);
  assert.equal(offered(empire(), 'trait_juiced_power'), false);
  assert.equal(offered(empire({ origin: 'origin_overtuned' }), 'trait_juiced_power'), true);
  assert.equal(offered(empire(), 'trait_robot_power_drills'), false);
});

test('opposed traits, an overdrawn budget and another archetype are conflicts', () => {
  const conflicts = traits => Rules.check(empire({ traits })).traitErrors;
  assert.deepEqual(conflicts(['trait_strong', 'trait_weak']), ['Strong conflicts with Weak.']);
  assert.deepEqual(conflicts(['trait_industrious', 'trait_intelligent']), ['The species traits cost 4 trait points, and the species has 2.']);
  assert.deepEqual(conflicts(['trait_robot_power_drills']), ['Power Drills is not a trait for Humanoid species.']);
});

test('a trait adds to a civic bonus on the same job, and a civic brings the trait it forces', () => {
  const machine = changes => empire({ species: 'MACHINE', authority: 'auth_machine_intelligence', ethics: ['ethic_gestalt_consciousness'], months: 12, resort: false, disabled: [], ...changes });
  const workforce = (build, job) => Math.round(Economy.calculate({ ...build, jobs: { [job]: 100 } }).jobs[0].workforce.count);
  const police = empire({ civics: ['civic_police_state'], traits: ['trait_robot_integrated_weaponry'], disabled: [] });
  assert.equal(workforce(police, 'enforcer'), 125);
  assert.equal(workforce(machine({ civics: ['civic_machine_cult_machine'] }), 'calculator_physicist'), 105);
});

test('a trait the species cannot take says why, and a negative trait stays open without points', () => {
  const spent = empire({ traits: ['trait_strong', 'trait_natural_physicists'] });
  assert.equal(Traits.blocked(spent, 'trait_weak'), 'Remove ⟦trait_strong|Strong⟧');
  assert.equal(Traits.blocked(spent, 'trait_industrious'), 'Needs 2 more points');
  assert.equal(Traits.blocked(spent, 'trait_quarrelsome'), '');
});

test('a trait budget a civic states in its swap counts', () => {
  const hive = empire({ species: 'ART', authority: 'auth_hive_mind', ethics: ['ethic_gestalt_consciousness'], civics: ['civic_hive_natural_design'] });
  const { points, picks } = Traits.budget(hive);
  assert.deepEqual([points, picks], [4, 7]);
});

test('a trait with its own sentence still lists what it always does', () => {
  const keys = Traits.shown('trait_juiced_power').map(mod => mod.key);
  assert.ok(keys.includes('army_damage_mult') && keys.includes('leader_lifespan_add'), keys.join());
});

test('a tooltip adds a condition only for a stat the trait\'s sentence leaves out', () => {
  // Solar Cells states its +15% Physicist and Engineer jobs; Lithoid's sentence says nothing about Habitability.
  assert.deepEqual(Traits.shown('trait_solar_cells', true).map(mod => mod.key), ['leader_lifespan_add']);
  assert.ok(Traits.shown('trait_lithoid', true).some(mod => mod.key === 'pop_environment_tolerance'));
});
