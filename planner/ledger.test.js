'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
require('./data.js');
require('./rules.js');
require('./economy.js');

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
  const penal = stability.lines.find(line => line.condition === 'has designation: Penal');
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
