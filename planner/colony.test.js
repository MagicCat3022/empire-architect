'use strict';

import { test } from 'node:test';
import assert from 'node:assert/strict';

const eq = (key, value) => [key, '=', value];
const block = (key, ...rows) => eq(key, rows);
const list = (...values) => values.map(value => ['', '', value]);
const entries = {};
function entry(kind, id, name, ...script) {
  return entries[id] = { kind, id, name, script, variants: [] };
}

const adds = eq('generate_add_modifiers', list('produces', 'upkeep'));
globalThis.DATA = {
  entries,
  limits: { popUnit: 100, minEconomicMult: -0.9 },
  speciesClasses: [{ id: 'HUM', name: 'Human', archetype: 'BIOLOGICAL' }],
  categories: { planet_jobs: [adds] },
  modifierGroups: {},
  jobSwaps: { hive: { clerk: 'logistics_drone', entertainer: 'logistics_drone' } },
  triggers: {
    is_hive_empire: [eq('has_authority', 'auth_hive')],
    is_gestalt: [eq('has_authority', 'auth_hive')],
  },
  names: {},
  modifierNames: {},
};
const { Colony } = await import('./colony.js');

// One job makes `produces` and uses `upkeep` per 100 workforce.
function job(id, category, { produces = {}, upkeep = {}, possible = [] } = {}) {
  const side = (name, amounts) => Object.keys(amounts).length
    ? [block(name, ...Object.entries(amounts).map(([key, value]) => eq(key, String(value))))] : [];
  return entry('job', id, id, eq('category', category), block('possible', ...possible),
    block('resources', eq('category', 'planet_jobs'), ...side('produces', produces), ...side('upkeep', upkeep)));
}
const notGestalt = block('owner', eq('is_gestalt', 'no'));
job('physicist', 'specialist', { produces: { physics_research: 4 }, upkeep: { consumer_goods: 2 } });
job('biologist', 'specialist', { produces: { society_research: 4 }, upkeep: { consumer_goods: 2 } });
job('engineer', 'specialist', { produces: { engineering_research: 4 }, upkeep: { consumer_goods: 2 } });
job('artisan', 'specialist', { produces: { consumer_goods: 6 }, upkeep: { minerals: 6 }, possible: [notGestalt] });
job('miner', 'worker', { produces: { minerals: 4 } });
job('technician', 'worker', { produces: { energy: 6 } });
job('farmer', 'worker', { produces: { food: 6 }, possible: [eq('has_country_flag', 'steam_age')] });
job('clerk', 'worker', { produces: { trade: 2 } });
job('entertainer', 'specialist', {});
job('logistics_drone', 'simple_drone', { produces: { trade: 6 } });
job('sage', 'specialist', { upkeep: { exotic_gases: 1 } });
job('priest', 'specialist', { produces: { unity: 3 }, possible: [block('owner', eq('has_valid_civic', 'civic_temple'))] });
job('secular', 'specialist', { possible: [block('NOT', block('owner', eq('has_valid_civic', 'civic_temple')))] });
job('digger', 'worker', { possible: [block('planet', eq('has_deposit', 'd_ruins'))] });
job('keeper', 'worker', { possible: [eq('has_country_flag', 'steam_age')] });
job('livestock', 'worker', { possible: [eq('is_enslaved', 'yes'), block('has_slavery_type', eq('type', 'slavery_livestock'))] });
entry('civic', 'civic_temple', 'Temple State');
entry('authority', 'auth_hive', 'Hive Mind');
entry('building', 'lab', 'Lab',
  block('planet_modifier', eq('job_physicist_add', '60')),
  block('resources', eq('category', 'planet_jobs'), block('upkeep', eq('energy', '5'))));

entry('job', 'host', 'host', eq('category', 'worker'));
entry('building', 'resort', 'Resort Capital', block('potential', eq('has_modifier', 'resort_colony')),
  block('planet_modifier', eq('job_host_add', '100')));

// A job that makes more under an edict, with a technology, and on a planet with a feature.
entry('job', 'smith', 'smith', eq('category', 'worker'),
  block('resources', eq('category', 'planet_jobs'), block('produces', eq('alloys', '2')),
    block('produces', block('trigger', eq('has_edict', 'forging')), eq('alloys', '1')),
    block('produces', block('trigger', eq('has_technology', 'tech_anvil')), eq('alloys', '3')),
    block('produces', block('trigger', block('planet', eq('has_deposit', 'd_ore'))), eq('alloys', '9'))));
entry('edict', 'forging', 'Forging');
entry('technology', 'tech_anvil', 'Anvils');

const empire = changes => ({
  species: 'HUM', ethics: [], authority: '', origin: '', civics: [], traits: [], jobs: {}, buildings: {},
  technologies: [], traditions: [], disabled: [], climate: 'wet', resort: false, ...changes,
});

test('a job the empire cannot work says which pick it needs', () => {
  assert.deepEqual(Colony.availability('priest', empire()), { state: 'no', needs: ['Needs Temple State'] });
});

test('a job a pick closes says to remove it', () => {
  assert.deepEqual(Colony.availability('secular', empire({ civics: ['civic_temple'] })),
    { state: 'no', needs: ['Remove Temple State'] });
});

test('a job on a planet feature or a country flag is not decided', () => {
  assert.equal(Colony.availability('digger', empire()).state, 'unknown');
  assert.equal(Colony.availability('keeper', empire()).state, 'unknown');
});

test('a job of a slavery type asks for that setting', () => {
  assert.equal(Colony.availability('livestock', empire()).state, 'setting');
});

test('two jobs a hive works as one are one row, and its count replaces both', () => {
  const build = empire({ authority: 'auth_hive', jobs: { clerk: 100, entertainer: 200 } });
  assert.deepEqual(Colony.rows(build).map(row => [row.id, row.count]), [['logistics_drone', 300]]);
  Colony.setCount(build, 'logistics_drone', 400);
  assert.deepEqual(Colony.calculate(build).jobs.map(row => [row.id, row.pops]), [['logistics_drone', 400]]);
});

test('a job the empire cannot work counts nothing', () => {
  assert.deepEqual(Colony.calculate(empire({ jobs: { priest: 100, miner: 100 } })).net, { minerals: 4 });
});

test('a building gives its jobs places', () => {
  assert.equal(Colony.places(Colony.calculate(empire({ buildings: { lab: 1 } }))).get('physicist').count, 60);
});

test('the fix closes every shortage and the inputs it adds, on random planets', () => {
  let seed = 7;
  const random = n => (seed = (seed * 48271) % 2147483647) % n;
  for (let planet = 0; planet < 40; planet++) {
    const jobs = {};
    for (const id of ['physicist', 'biologist', 'engineer', 'artisan', 'miner', 'technician']) {
      if (random(2)) jobs[id] = 100 * (1 + random(8));
    }
    const build = empire({ jobs, buildings: { lab: random(3) } });
    const result = Colony.fix(build);
    const after = Colony.calculate({ ...build, jobs: result.jobs }).net;
    assert.equal(result.ok, true);
    assert.deepEqual(Object.entries(after).filter(([, value]) => value < 0), [], JSON.stringify(build.jobs));
  }
});

test('a shortage no job of the empire makes up is reported as such', () => {
  const result = Colony.fix(empire({ jobs: { sage: 100 } }));
  assert.equal(result.ok, false);
  assert.deepEqual(result.missing, ['exotic_gases']);
});

test('a goal staffs its job and what pays its upkeep, not the buildings\' upkeep', () => {
  const goal = Colony.GOALS.find(g => g.id === 'research');
  const plan = Colony.plan(goal, empire({ jobs: { clerk: 100 }, buildings: { lab: 1 } }));
  assert.deepEqual(plan.jobs, { physicist: 200, biologist: 200, engineer: 200, artisan: 200, miner: 300 });
});

test('drone jobs are for a gestalt empire and the other jobs for the rest', () => {
  const hive = empire({ authority: 'auth_hive' });
  assert.deepEqual(Colony.availability('logistics_drone', empire()), { state: 'no', needs: ['Needs Gestalt Consciousness'] });
  assert.deepEqual(Colony.availability('miner', hive), { state: 'no', needs: ['Remove Gestalt Consciousness'] });
});

test('a goal whose job cannot be decided is not offered', () => {
  const goal = Colony.GOALS.find(g => g.id === 'food');
  assert.equal(Colony.plan(goal, empire()), null);
});

test('what more workers add is the change of the balance, with what the colony already works', () => {
  const build = empire({ jobs: { physicist: 100 }, buildings: { lab: 1 } });
  assert.deepEqual(Colony.added(build, 'physicist').net, { physics_research: 4, consumer_goods: -2 });
  assert.deepEqual(build.jobs, { physicist: 100 });
});

test('a condition reads as words, and another origin\'s own modifier is left out', () => {
  const row = trigger => ({ conditional: [{ trigger: [], condition: trigger }] });
  assert.deepEqual(Colony.conditions(empire(), row('Modifier: Unified Purpose')), ['the Unified Purpose modifier']);
});

test('a job only a colony type the planner does not plan gives is not offered', () => {
  assert.equal(Colony.availability('host', empire()).state, 'no');
});

test('a job names the picks that would add to it, the strongest first, and nothing the planet decides', () => {
  const build = empire({ jobs: { smith: 100 } });
  const found = Colony.choices(build, 'smith', () => true);
  assert.deepEqual(found.map(pick => [pick.id, pick.net]), [['tech_anvil', { alloys: 3 }], ['forging', { alloys: 1 }]]);
  assert.deepEqual(Colony.choices(empire({ jobs: { smith: 100 }, technologies: ['tech_anvil'] }), 'smith', () => true)
    .map(pick => pick.id), ['forging']);
});

test('a condition many jobs share reads as a sentence', () => {
  assert.equal(Colony.requirementWords('Not the Mechanical trait or ⟦tech_droid_workers|Artificial Specialists⟧'),
    'Mechanical pops need ⟦tech_droid_workers|Artificial Specialists⟧');
  assert.equal(Colony.requirementWords('Citizenship other than: Slaves or Slavery type: Battle Thralls'),
    'Enslaved pops can work it only as Battle Thralls');
});
