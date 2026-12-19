'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { parsePlanetLog, comparePlanet, PROBE_LADDERS, PROBE_RESOURCES } = require('./compare_planet.js');
const { loadPlanner, machine } = require('./compare.js');
const { findScriptDocs, docNames } = require('./make_cases.js');

const probePath = path.join(__dirname, 'mod', 'common', 'scripted_effects', 'eac_lab_planet_probes.txt');
const probeText = fs.readFileSync(probePath, 'utf8');
const planner = loadPlanner();
const { DATA } = planner;

const resources = PROBE_RESOURCES;
function resourceLines(overrides = {}) {
  const lines = [];
  for (const resource of resources) {
    const threshold = Object.hasOwn(overrides, resource) ? overrides[resource] : 0;
    lines.push(`LAB_PLANET_RESOURCE_BALANCE|${resource}|${threshold}`);
  }
  return lines;
}

function sampleProbe(overrides = {}) {
  const lines = [
    '[12:00:01][effect_impl.cpp:1]: LAB_PLANET_BEGIN|Ref Prime',
    '[12:00:01][effect_impl.cpp:1]: LAB_PLANET_OWNER|Machine|Oligarchic',
    '[12:00:01][effect_impl.cpp:1]: LAB_PLANET_CLASS|pc_continental',
    '[12:00:01][effect_impl.cpp:1]: LAB_PLANET_DESIGNATION|col_mining',
    '[12:00:01][effect_impl.cpp:1]: LAB_PLANET_MODIFIER|pm_mineral_rich',
    '[12:00:01][effect_impl.cpp:1]: LAB_PLANET_VALUE|planet_size|20',
    '[12:00:01][effect_impl.cpp:1]: LAB_PLANET_VALUE|planet_stability|55',
    '[12:00:01][effect_impl.cpp:1]: LAB_PLANET_VALUE|free_housing|4',
    '[12:00:01][effect_impl.cpp:1]: LAB_PLANET_VALUE|total_amenities|300',
    '[12:00:01][effect_impl.cpp:1]: LAB_PLANET_VALUE|num_buildings|1',
    '[12:00:01][effect_impl.cpp:1]: LAB_PLANET_VALUE|num_districts|1',
    '[12:00:01][effect_impl.cpp:1]: LAB_PLANET_VALUE|num_modifiers|1',
    '[12:00:01][effect_impl.cpp:1]: LAB_PLANET_VALUE|num_deposits|0',
    '[12:00:01][effect_impl.cpp:1]: LAB_PLANET_VALUE|total_pops|100',
    '[12:00:01][effect_impl.cpp:1]: LAB_PLANET_POPGROUP|Syn|100',
    '[12:00:01][effect_impl.cpp:1]: LAB_PLANET_BUILDING|building_mining_districts_1|1',
    '[12:00:01][effect_impl.cpp:1]: LAB_PLANET_DISTRICT|district_mining|1',
    '[12:00:01][effect_impl.cpp:1]: LAB_PLANET_JOB_PRESENT|miner',
    '[12:00:01][effect_impl.cpp:1]: LAB_PLANET_JOB|miner|100',
    `[12:00:01][effect_impl.cpp:1]: LAB_PLANET_RESOURCE_PRODUCES|minerals|10`,
    `[12:00:01][effect_impl.cpp:1]: LAB_PLANET_RESOURCE_UPKEEP|minerals|0`,
    ...resourceLines({ energy: -10, minerals: 1, influence: 0 }).map(line => `[12:00:01][effect_impl.cpp:1]: ${line}`),
    '[12:00:01][effect_impl.cpp:1]: LAB_PLANET_END|Ref Prime',
  ];
  return lines.join('\n') + '\n';
}

function sampleCase(extraPlanet = {}) {
  return {
    id: 'planet_sample',
    build: { ...machine },
    planet: {
      class: 'pc_continental',
      size: 20,
      designation: 'col_mining',
      districts: { district_mining: 1 },
      buildings: { building_mining_districts_1: 1 },
      modifiers: ['pm_mineral_rich'],
      deposits: [],
      popGroups: [{ size: 100 }],
      jobs: { miner: 100 },
      ...extraPlanet,
    },
  };
}

test('parsePlanetLog reads hand-written probe records and resource brackets', () => {
  const parsed = parsePlanetLog(sampleProbe());
  assert.equal(parsed.found, true);
  assert.equal(parsed.endSeen, true);
  assert.equal(parsed.name, 'Ref Prime');
  assert.equal(parsed.owner.speciesClass, 'MACHINE');
  assert.equal(parsed.owner.government, 'Oligarchic');
  assert.deepEqual(parsed.classes, ['pc_continental']);
  assert.deepEqual(parsed.designations, ['col_mining']);
  assert.deepEqual(parsed.modifiers, ['pm_mineral_rich']);
  assert.equal(parsed.values.planet_size, 20);
  assert.equal(parsed.values.total_pops, 100);
  assert.deepEqual(parsed.popGroups, [{ species: 'Syn', pops: 100 }]);
  assert.equal(parsed.jobs.miner, 100);
  assert.equal(parsed.jobsPresent.miner, true);
  assert.deepEqual(parsed.buildings, { building_mining_districts_1: 1 });
  assert.deepEqual(parsed.districts, { district_mining: 1 });
  assert.deepEqual(parsed.resource.balance.minerals, [1]);
  assert.deepEqual(parsed.resource.balance.influence, [0]);
  assert.deepEqual(parsed.resource.produces.minerals, [10]);
  assert.deepEqual(parsed.resource.upkeep.minerals, [0]);
});

test('bracket parsing turns passed >= thresholds into an engine interval', () => {
  const parsed = parsePlanetLog(sampleProbe());
  const { bracketFromTiers, bracketContains } = require('./compare_planet.js');
  const minerals = bracketFromTiers(parsed.resource.balance.minerals, PROBE_LADDERS.balance);
  assert.deepEqual(minerals, { lower: 1, upper: 10 });
  assert.equal(bracketContains(4, minerals), true);
  assert.equal(bracketContains(10, minerals), false);
  assert.equal(bracketContains(-1, minerals), false);
  const zero = bracketFromTiers(parsed.resource.balance.influence, PROBE_LADDERS.balance);
  assert.deepEqual(zero, { lower: 0, upper: 1 });
  assert.equal(bracketContains(0.75, zero), true);
  const negative = bracketFromTiers([-1], PROBE_LADDERS.balance);
  assert.deepEqual(negative, { lower: -1, upper: 0 });
  assert.equal(bracketContains(-0.5, negative), true);
  assert.deepEqual(bracketFromTiers([], PROBE_LADDERS.balance), { lower: -Infinity, upper: -5000 });
  assert.deepEqual(bracketFromTiers([5000], PROBE_LADDERS.balance), { lower: 5000, upper: Infinity });
});

test('comparePlanet matches declared setup and independent resource ranges', () => {
  const parsed = parsePlanetLog(sampleProbe());
  const report = comparePlanet(parsed, { caseDef: sampleCase() });
  assert.equal(report.independent, true);
  assert.deepEqual(report.issues, []);
  assert.equal(report.ok, true);
  assert.ok(report.setupChecks.every(row => row.ok));
  const minerals = report.rows.find(row => row.resource === 'minerals');
  assert.equal(minerals.plannerNet, 4);
  assert.equal(minerals.within, true);
  assert.equal(minerals.independent, true);
  assert.equal(minerals.derived, false);
  assert.deepEqual(minerals.engineBalanceRange, { lower: 1, upper: 10, lowerUnbounded: false, upperUnbounded: false });
  const influence = report.rows.find(row => row.resource === 'influence');
  assert.equal(influence.plannerNet, 0.75);
  assert.equal(influence.within, true);
  assert.equal(report.planetStats.comparable, false);
  assert.equal(report.planetStats.engine.planet_stability, 55);
  assert.equal(typeof report.planetStats.plannerMapped.planet_stability, 'number');
  assert.equal(report.planner.jobs.find(row => row.id === 'miner').derived, false);
});

test('comparePlanet flags independent job and building mismatches', () => {
  const altered = parsePlanetLog(sampleProbe().replace('LAB_PLANET_JOB|miner|100', 'LAB_PLANET_JOB|miner|200'));
  const jobReport = comparePlanet(altered, { caseDef: sampleCase() });
  assert.ok(jobReport.issues.some(issue => issue.check === 'job' && issue.job === 'miner' && issue.declared === 100 && issue.engine === 200));
  assert.equal(jobReport.ok, false);

  const buildingCase = sampleCase({ buildings: { building_mining_districts_1: 2 } });
  const buildingReport = comparePlanet(parsePlanetLog(sampleProbe()), { caseDef: buildingCase });
  assert.ok(buildingReport.issues.some(issue => issue.check === 'building' && issue.building === 'building_mining_districts_1' && issue.declared === 2 && issue.engine === 1));
});

test('comparePlanet flags a resource computed outside the engine balance bracket', () => {
  const parsed = parsePlanetLog(sampleProbe().replace('LAB_PLANET_RESOURCE_BALANCE|minerals|1', 'LAB_PLANET_RESOURCE_BALANCE|minerals|10'));
  const report = comparePlanet(parsed, { caseDef: sampleCase() });
  assert.ok(report.issues.some(issue => issue.check === 'resource' && issue.resource === 'minerals' && issue.plannerNet === 4 && issue.engineMin === 10));
  assert.equal(report.rows.find(row => row.resource === 'minerals').within, false);
  assert.equal(report.ok, false);
});

test('comparePlanet labels engine-fed planner inputs as derived and does not compare them', () => {
  const parsed = parsePlanetLog(sampleProbe().replace('LAB_PLANET_RESOURCE_BALANCE|minerals|1', 'LAB_PLANET_RESOURCE_BALANCE|minerals|10'));
  const caseDef = { id: 'derived_only', build: { ...machine }, planet: {} };
  const report = comparePlanet(parsed, { caseDef });
  assert.equal(report.independent, false);
  assert.equal(report.plannerInput.derivedJobs, true);
  assert.equal(report.plannerInput.derivedBuildings, true);
  for (const row of report.rows) {
    assert.equal(row.derived, true);
    assert.equal(row.independent, false);
  }
  const minerals = report.rows.find(row => row.resource === 'minerals');
  assert.equal(minerals.within, false);
  assert.equal(report.issues.some(issue => issue.check === 'resource'), false);
  assert.equal(report.ok, true);
});

test('comparePlanet reports readable values for note-only stats, not equality claims', () => {
  const report = comparePlanet(parsePlanetLog(sampleProbe()), { caseDef: sampleCase() });
  assert.equal(report.planetStats.comparable, false);
  assert.match(report.planetStats.note, /not compared/i);
  assert.equal(report.planetStats.engine.free_housing, 4);
  assert.equal(report.planetStats.engine.total_amenities, 300);
  assert.equal(report.planetStats.engine.planet_stability, 55);
});

function scriptKeys(text) {
  const withoutComments = text.split(/\r?\n/).map(line => line.replace(/#.*$/, '')).join('\n');
  const withoutStrings = withoutComments.replace(/"(?:\\.|[^"\\])*"/g, '""');
  const keys = new Set();
  for (const match of withoutStrings.matchAll(/([A-Za-z_][A-Za-z0-9_]*)\s*=/g)) keys.add(match[1]);
  return keys;
}

test('probe script effects and triggers are documented and cover planner job/building keys', t => {
  const docsDir = findScriptDocs();
  if (!docsDir) {
    t.skip('script_documentation logs are not available on this machine');
    return;
  }
  const effects = docNames(path.join(docsDir, 'effects.log'));
  const triggers = docNames(path.join(docsDir, 'triggers.log'));
  const scopes = new Set();
  for (const line of fs.readFileSync(path.join(docsDir, 'scopes.log'), 'utf8').split(/\r?\n/)) {
    const match = /^([a-z_][a-z0-9_]*)\s+-\s/.exec(line);
    if (match) scopes.add(match[1]);
  }
  const modEffects = new Set();
  for (const match of probeText.matchAll(/^([a-z_][a-z0-9_]*)\s*=\s*\{/gm)) modEffects.add(match[1]);
  const meta = new Set([
    'if', 'else', 'limit', 'NOT', 'OR', 'AND',
    'trigger', 'parameters', 'variable', 'rounded', 'which', 'value',
    'job', 'resource', 'type', 'building', 'district_type', 'ignore_cap',
    'modifier', 'days', 'species', 'size', 'effect', 'percentage', 'pop_group',
    'class', 'homeworld', 'ethic',
  ]);
  const unknown = [];
  for (const key of scriptKeys(probeText)) {
    if (effects.has(key) || triggers.has(key) || scopes.has(key) || modEffects.has(key) || meta.has(key)) continue;
    if (/^[A-Z][A-Z0-9_]*$/.test(key)) continue;
    unknown.push(key);
  }
  assert.deepEqual(unknown, [], 'every probe key must exist in script_documentation, a scope link, or a documented parameter');

  const exportedTriggers = [...probeText.matchAll(/^\s*trigger = ([a-z_][a-z0-9_]*)\s*$/gm)].map(match => match[1]);
  assert.ok(exportedTriggers.length > 0);
  for (const name of exportedTriggers) {
    assert.ok(triggers.has(name), `exported trigger ${name} must exist in script_documentation/triggers.log`);
  }

  const jobIds = Object.keys(DATA.entries).filter(id => DATA.entries[id].kind === 'job');
  const buildingIds = Object.keys(DATA.entries).filter(id => DATA.entries[id].kind === 'building');
  const probedJobs = new Set([...probeText.matchAll(/eac_lab_planet_probe_job = \{ JOB = ([a-z0-9_]+) \}/g)].map(m => m[1]));
  const probedBuildings = new Set([...probeText.matchAll(/eac_lab_planet_probe_building = \{ BUILDING = ([a-z0-9_]+) \}/g)].map(m => m[1]));
  assert.deepEqual([...probedJobs].sort(), jobIds.sort());
  assert.deepEqual([...probedBuildings].sort(), buildingIds.sort());
  assert.match(probeText, /export_trigger_value_to_variable/);
  assert.match(probeText, /eac_lab_log_planet_probe = \{/);
});

test('probe resource thresholds match compare_planet ladders', () => {
  for (const resource of PROBE_RESOURCES) {
    for (const threshold of PROBE_LADDERS.balance) {
      assert.ok(probeText.includes(`eac_lab_planet_probe_balance = { RESOURCE = ${resource} THRESHOLD = ${threshold} }`), `${resource} balance ${threshold}`);
    }
    for (const threshold of PROBE_LADDERS.produces) {
      assert.ok(probeText.includes(`eac_lab_planet_probe_produces = { RESOURCE = ${resource} THRESHOLD = ${threshold} }`), `${resource} produces ${threshold}`);
    }
    for (const threshold of PROBE_LADDERS.upkeep) {
      assert.ok(probeText.includes(`eac_lab_planet_probe_upkeep = { RESOURCE = ${resource} THRESHOLD = ${threshold} }`), `${resource} upkeep ${threshold}`);
    }
  }
});
