'use strict';

import { test } from 'node:test';
import assert from 'node:assert/strict';
await import('./data.js');
const { Rules } = await import('./rules.js');
globalThis.Rules = Rules;
const { Economy } = await import('./economy.js');
globalThis.Economy = Economy;

// The user machine build from the planner's reference builds.
const machineBuild = {
  species: 'MACHINE',
  ethics: ['ethic_fanatic_spiritualist', 'ethic_authoritarian', 'ethic_socialism'],
  authority: 'auth_oligarchic',
  origin: 'origin_great_mosaic',
  civics: ['civic_superstitious_beliefs', 'civic_divine_council', 'civic_harmonious_hierarchy', 'civic_machine_cult_machine'],
  technologies: [], traditions: [], buildings: {}, jobs: { politician: 100 },
  months: 12, climate: 'wet', resort: false, disabled: [],
};

test('Sacred Noble totals Amenities +800 and Stability +2 from met sources', () => {
  const job = Economy.calculate(machineBuild).jobs.find(row => row.id === 'politician');
  assert.equal(job.variant, 'politician--sacred_noble');
  const ledger = Economy.ledger(job, machineBuild);
  const amenities = ledger.produces.stats.find(stat => stat.key === 'planet_amenities_add');
  assert.equal(amenities.total, 800);
  const baseAmenities = amenities.lines.find(line => line.status === true && line.condition === '');
  assert.equal(baseAmenities.value, 300);
  const hierarchy = amenities.lines.find(line => line.sourceId === 'civic_harmonious_hierarchy');
  assert.equal(hierarchy.status, true);
  assert.equal(hierarchy.value, 500);
  assert.equal(hierarchy.condition, 'Harmonious Hierarchy or Harmony Between Classes');
  const fireCult = amenities.lines.find(line => line.condition === 'Fire Cult and habitability ≤ 50%');
  assert.equal(fireCult.status, false);
  assert.equal(fireCult.value, 400);
  const stability = ledger.produces.stats.find(stat => stat.key === 'planet_stability_add');
  assert.equal(stability.total, 2);
  const metStability = stability.lines.filter(line => line.status === true).map(line => line.value);
  assert.deepEqual(metStability, [0.5, 0.5, 1]);
  const penal = stability.lines.find(line => line.condition === 'Planet designation: Penal Colony');
  assert.equal(penal.status, null);
  assert.equal(penal.value, 1);
});

test('ledger puts job outputs under Produces and other local stats under Planet and empire', () => {
  const job = Economy.calculate(machineBuild).jobs.find(row => row.id === 'politician');
  const ledger = Economy.ledger(job, machineBuild);
  assert.equal(ledger.hasOutput, true);
  assert.deepEqual(ledger.produces.stats.map(stat => stat.key), ['planet_amenities_add', 'planet_stability_add']);
  assert.deepEqual(ledger.produces.resources.map(group => [group.resource, group.total]), [['unity', 9.6]]);
  assert.deepEqual(ledger.upkeep.resources.map(group => [group.resource, group.total]), [['consumer_goods', -3]]);
  assert.deepEqual(ledger.planet.map(stat => stat.key), [
    'pop_ethic_spiritualist_attraction_mult',
    'robotic_pop_cat_specialist_bonus_workforce_mult',
    'robotic_pop_cat_worker_bonus_workforce_mult',
    'robotic_pop_cat_civilian_bonus_workforce_mult',
    'planet_jobs_engineering_research_produces_mult',
  ]);
  assert.deepEqual(ledger.upkeep.stats, []);
});

// common/inline_scripts/jobs/researchers_add.txt: hive and machine empires staff
// calculator physicist, biologist and engineer. clerks_add.txt and entertainers_add.txt route
// both jobs to logistics_drone for gestalt empires. common/pop_jobs/04_gestalt_jobs.txt gives
// hive drones minerals upkeep instead of consumer goods.
const hiveWorld = {
  species: 'ART',
  ethics: ['ethic_gestalt_consciousness'],
  authority: 'auth_hive_mind',
  origin: 'origin_progenitor_hive',
  civics: ['civic_hive_ascetic', 'civic_hive_one_mind'],
  technologies: [], traditions: [], buildings: {},
  jobs: { physicist: 100, biologist: 100, engineer: 100, clerk: 100, entertainer: 100 },
  months: 12, climate: 'wet', resort: false, disabled: [],
};

test('hive Tech World resolves regular jobs to drone jobs and needs no consumer goods', () => {
  const result = Economy.calculate(hiveWorld);
  assert.deepEqual(result.jobs.map(job => [job.id, job.variant, job.pops]), [
    ['calculator_physicist', 'calculator_physicist--brain_drone_physicist', 100],
    ['calculator_biologist', 'calculator_biologist--brain_drone_biologist', 100],
    ['calculator_engineer', 'calculator_engineer--brain_drone_engineer', 100],
    ['logistics_drone', '', 200],
  ]);
  assert.equal(Economy.rowFor(result, 'clerk'), result.jobs[3]);
  assert.equal(result.net.consumer_goods, undefined);
  assert.deepEqual(result.net, {
    physics_research: 3, society_research: 3, engineering_research: 3,
    trade: 12, minerals: -16, influence: 1,
  });
});

const machineGestalt = {
  ...hiveWorld, species: 'MACHINE', authority: 'auth_machine_intelligence',
  origin: 'origin_default', civics: [],
};

test('machine Intelligence uses drone jobs with energy upkeep and no consumer goods', () => {
  const result = Economy.calculate(machineGestalt);
  assert.deepEqual(result.jobs.map(job => [job.id, job.pops]), [
    ['calculator_physicist', 100], ['calculator_biologist', 100],
    ['calculator_engineer', 100], ['logistics_drone', 200],
  ]);
  assert.equal(result.net.consumer_goods, undefined);
  assert.deepEqual(result.net, {
    physics_research: 3, society_research: 3, engineering_research: 3,
    trade: 12, energy: -13, influence: 1,
  });
});

test('machine Intelligence resolves Astral Researcher to its own drone, not the hive drone', () => {
  const hive = Economy.calculate({ ...hiveWorld, jobs: { astral_researcher: 100 } });
  const machine = Economy.calculate({ ...machineGestalt, jobs: { astral_researcher: 100 } });
  assert.deepEqual(hive.jobs.map(job => job.id), ['astral_drone']);
  assert.deepEqual(machine.jobs.map(job => job.id), ['astral_unit']);
});
