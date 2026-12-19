'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { parseLog, splitCases, buildFixture, resolveActiveVariant } = require('./parse_log.js');
const { loadPlanner } = require('./compare.js');
const { loadCasesFile, caseFiles, buildFromCase, renderCaseEffect } = require('./make_cases.js');

const repoDir = __dirname;
const fixturesRoot = path.join(repoDir, 'fixtures');
const expectedFile = path.join(fixturesRoot, 'expected-differences.json');
const expected = JSON.parse(fs.readFileSync(expectedFile, 'utf8'));
const planner = loadPlanner();
const { DATA, Economy, Views, Governments, Rules } = planner;
// Base jobs whose variant triggers the mod's generated eac_lab_log_swap_probes
// evaluates (see run_lab.py generated_script).
const PROBED_VARIANT_BASES = ['bureaucrat', 'politician'];

function allCaseFiles() {
  return caseFiles().map(file => ({ file, data: loadCasesFile(file) }));
}

function caseIndex() {
  const bySave = new Map();
  for (const { data } of allCaseFiles()) {
    const map = bySave.get(data.save) || new Map();
    for (const caseDef of data.cases) map.set(caseDef.id, caseDef);
    bySave.set(data.save, map);
  }
  return bySave;
}

function round(value) {
  return Number(Number(value).toFixed(6));
}

function expectedPickList(build) {
  return [
    ['origin', build.origin],
    ['authority', build.authority],
    ...(build.ethics || []).map(id => ['ethic', id]),
    ...(build.civics || []).map(id => ['civic', id]),
  ].filter(([, id]) => id);
}

function addIssue(issues, issue) {
  issues.push(issue);
}

function allowedEntryFor(caseId, issue) {
  const caseAllowed = expected.cases?.[caseId]?.allowed || [];
  return caseAllowed.find(entry => {
    if (entry.check !== issue.check) return false;
    for (const key of ['id', 'engine', 'base', 'flag', 'job', 'marker', 'kind']) {
      if (entry[key] !== undefined && entry[key] !== issue[key]) return false;
    }
    return true;
  }) || null;
}

function referencePlanetName(parsed) {
  if (parsed.refPlanet && parsed.planets?.[parsed.refPlanet]) return parsed.refPlanet;
  const order = parsed.planetOrder || [];
  if (order.length === 1 && parsed.planets?.[order[0]]) return order[0];
  return null;
}

// Compare only independent values: engine facts stored in the fixture against
// values the planner computes from the case build (Views, Governments, Economy).
// Only the case's reference planet is compared; other planets and country-level
// job totals are not isolated by the per-case reset. Economy numbers computed
// from engine job counts are labelled derived.
function compareFixture(fixture, caseDef) {
  const build = buildFromCase(caseDef);
  const parsed = fixture.parsed || fixture;
  const issues = [];
  const info = { caseId: caseDef.id, derived: {}, notes: [] };

  for (const message of Rules.check(build).errors) {
    addIssue(issues, { check: 'plannerRule', message });
  }

  if (!parsed.started) addIssue(issues, { check: 'marker', marker: 'started' });
  if (!parsed.applied) addIssue(issues, { check: 'marker', marker: 'applied' });
  if (!parsed.done) addIssue(issues, { check: 'marker', marker: 'done' });
  if (parsed.caseId && parsed.caseId !== caseDef.id) {
    addIssue(issues, { check: 'marker', marker: 'caseId', engine: parsed.caseId, expected: caseDef.id });
  }
  if (parsed.caseComplete === false) addIssue(issues, { check: 'marker', marker: 'caseComplete' });
  if (parsed.country && parsed.country.class !== 'MACHINE') {
    addIssue(issues, { check: 'marker', marker: 'speciesClass', engine: parsed.country.class, expected: 'MACHINE' });
  }
  if (!parsed.country) addIssue(issues, { check: 'marker', marker: 'country' });

  // Picks applied in the engine against the case build.
  for (const [kind, id] of expectedPickList(build)) {
    const engine = parsed.picks?.[id]?.value || 'missing';
    if (engine !== 'yes') addIssue(issues, { check: 'pick', kind, id, expected: 'yes', engine });
  }

  // Active job variants: the mod's generated swap probes evaluate the game's
  // variant triggers on the reference planet for these base jobs. The planner
  // resolves the same bases against the case's colony build (case build plus the
  // planet's buildings).
  const planetName = referencePlanetName(parsed);
  const planet = planetName ? parsed.planets[planetName] : null;
  if (!planetName) addIssue(issues, { check: 'marker', marker: 'refPlanet' });
  const planetDef = caseDef.planet || {};
  const colonyBuild = { ...build, buildings: { ...(planetDef.buildings || {}) } };
  const unlocks = Views.unlocks(colonyBuild);
  const variantObservations = [];
  if (planet) {
    for (const probedBase of PROBED_VARIANT_BASES) {
      const entry = DATA.entries[probedBase];
      if (!entry || entry.kind !== 'job') continue;
      const planner = Economy.resolveVariant(entry, colonyBuild).active || null;
      const engine = resolveActiveVariant(parsed, DATA, planetName, probedBase) || null;
      const observation = { base: probedBase, planet: planetName, planner, engine };
      variantObservations.push(observation);
      if (planner !== engine) {
        addIssue(issues, { check: 'variant', base: probedBase, planet: planetName, planner, engine });
      }
    }
  }
  info.variants = variantObservations;

  // Added jobs unlocked by the colony build, with engine presence reported on
  // the reference planet (not every unlocked job has to be employed there).
  const addedJobs = unlocks.groups.find(group => group.kind === 'job')?.items || [];
  const counts = {};
  for (const [job, pops] of Object.entries(planet?.jobs || {})) {
    if (pops) counts[job] = pops;
  }
  info.addedJobs = addedJobs.map(item => ({
    id: item.id,
    enginePresent: (counts[item.id] || 0) > 0,
    observedPops: counts[item.id] || 0,
  }));

  // Job coverage: every engine-observed reference-planet job must exist in
  // planner DATA and have an Economy row. Economy numbers computed from engine
  // counts are derived.
  const economy = Economy.calculate({ ...colonyBuild, jobs: counts });
  for (const [job, pops] of Object.entries(counts)) {
    if (!pops) continue;
    if (!DATA.entries[job] || DATA.entries[job].kind !== 'job') {
      addIssue(issues, { check: 'engineJob', job, pops });
    }
    // Swap aliases such as culture_worker fold into their base job's row.
    if (!Economy.rowFor(economy, job)) {
      addIssue(issues, { check: 'economyCoverage', job });
    }
  }
  info.derived.plannerNet = Object.fromEntries(Object.entries(economy.net || {}).map(([key, value]) => [key, round(value)]));
  info.derived.resources = Object.fromEntries(Object.entries(parsed.resources || {}).map(([key, value]) => [key, {
    engineIncome: value.income,
    engineProduce: value.produce,
    derivedPlannerNet: Object.prototype.hasOwnProperty.call(economy.net || {}, key) ? round(economy.net[key]) : null,
    engineMinusDerivedPlannerNet: Object.prototype.hasOwnProperty.call(economy.net || {}, key) ? round(value.income - economy.net[key]) : null,
  }]));
  info.derived.note = 'Economy.calculate ran with engine job counts; its numbers are derived, not independent comparisons.';

  // Ascension availability: Governments.availableAscensions flags against the
  // engine's entry-perk potential probes, in both directions.
  const availableFlags = new Set(Governments.availableAscensions(build).map(item => item.flag));
  const cards = Governments.ascensionCards(build);
  info.ascension = { available: [...availableFlags].sort(), cards: cards.map(card => card.flag), paths: [] };
  const gates = DATA.ascensionGates || {};
  const potentialMap = parsed.ascension?.potential || {};
  const possibleMap = parsed.ascension?.possible || {};
  for (const [flag, gate] of Object.entries(gates)) {
    const perks = [];
    const seen = new Set();
    let enginePotential = false;
    let enginePossible = false;
    for (const perk of gate.perks || []) {
      if (!perk?.id || seen.has(perk.id)) continue;
      seen.add(perk.id);
      const potential = potentialMap[flag] && Object.prototype.hasOwnProperty.call(potentialMap[flag], perk.id)
        ? potentialMap[flag][perk.id] : undefined;
      const possible = possibleMap[flag] && Object.prototype.hasOwnProperty.call(possibleMap[flag], perk.id)
        ? possibleMap[flag][perk.id] : undefined;
      if (potential === undefined) addIssue(issues, { check: 'ascensionProbe', flag, perk: perk.id, kind: 'potential' });
      if (possible === undefined) addIssue(issues, { check: 'ascensionProbe', flag, perk: perk.id, kind: 'possible' });
      if (potential === true) enginePotential = true;
      if (possible === true) enginePossible = true;
      perks.push({ perk: perk.id, potential, possible });
    }
    const plannerAvailable = availableFlags.has(flag);
    if (plannerAvailable && !enginePotential) {
      addIssue(issues, { check: 'ascension', flag, plannerAvailable, enginePotential, enginePossible });
    }
    if (enginePotential && !plannerAvailable) {
      addIssue(issues, { check: 'ascension', flag, plannerAvailable, enginePotential, enginePossible });
    }
    info.ascension.paths.push({ flag, plannerAvailable, enginePotential, enginePossible, perks });
  }
  if (!cards.length) info.notes.push('Governments.ascensionCards returned no cards for this build');
  if ((parsed.ascension?.perks || []).includes('ap_synthetic_age')) {
    info.notes.push("save already holds ap_synthetic_age; engine potential probes may reflect it");
  }

  return { issues, info, build };
}

function listFixtures(dir) {
  if (!fs.existsSync(dir)) return [];
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...listFixtures(full));
    else if (entry.isFile() && entry.name.endsWith('.json') && entry.name !== 'expected-differences.json') out.push(full);
  }
  return out;
}

test('expected differences entries carry reasons', () => {
  const failures = [];
  for (const [caseId, entry] of Object.entries(expected.cases || {})) {
    for (const allowed of entry.allowed || []) {
      if (!allowed.reason) failures.push(`${caseId}: allowed ${JSON.stringify(allowed)} has no reason`);
    }
  }
  assert.deepEqual(failures, []);
});

test('parseLog records the reference planet from LAB_PLANET_BEGIN', () => {
  const parsed = parseLog([
    'LAB_CASE_BEGIN|ref_test',
    'LAB_PLANET_BEGIN|Ref Prime',
    'LAB_PLANET|Ref Prime',
    'LAB_PLANET|Other',
    'LAB_JOB_PRESENT|Ref Prime|miner',
    'LAB_CASE_END|ref_test',
  ].join('\n'));
  assert.equal(parsed.refPlanet, 'Ref Prime');
});

test('renderCaseEffect resets country and colony state before applying the case build', () => {
  const caseDef = {
    id: 'sequence_test',
    planet: { buildings: { building_mining_districts_1: 1, building_artist_patron: 1 }, popGroups: [{ size: 100 }] },
    build: {
      authority: 'auth_oligarchic',
      ethics: ['ethic_fanatic_spiritualist', 'ethic_authoritarian', 'ethic_socialism'],
      civics: ['civic_divine_council', 'civic_harmonious_hierarchy', 'civic_corvee_system'],
      origin: 'origin_great_mosaic',
    },
  };
  const text = renderCaseEffect(caseDef);
  const at = needle => {
    const index = text.indexOf(needle);
    assert.notEqual(index, -1, `missing ${needle}`);
    return index;
  };
  const order = [
    at('eac_lab_reset_state = yes'),
    at('log = "LAB_CASE_BEGIN|sequence_test"'),
    at('eac_lab_clear_civics = yes'),
    at('set_origin = origin_default'),
    at('clear_ethos = yes'),
    at('country_add_ethic = ethic_fanatic_spiritualist'),
    at('set_origin = origin_great_mosaic'),
    at('civic = civic_corvee_system'),
    at('log = "LAB_COUNTRY|'),
    at('log = "LAB_APPLIED"'),
    at('eac_lab_planet_reset = yes'),
    at('set_country_flag = artist_building_patron'),
    at('eac_lab_planet_add_building = { BUILDING = building_artist_patron }'),
    at('eac_lab_planet_add_pop_group = { SIZE = 100 ETHIC = ethic_fanatic_spiritualist }'),
    at('eac_lab_log_planet_probe = yes'),
    at('log = "LAB_CASE_END|sequence_test"'),
  ];
  for (let i = 1; i < order.length; i++) assert.ok(order[i - 1] < order[i], `effect lines out of order at index ${i}`);
  assert.ok(!text.includes('every_owned_colony'), 'case effect must not run colony-wide check_planet_employment');
});

test('compareFixture ignores fields the per-case reset does not isolate', () => {
  const caseDef = caseIndex().get('mpgothmommy33_-1405523258/2242.08.27')?.get('machine_user');
  assert.ok(caseDef, 'machine_user case exists');
  const fixturePath = path.join(fixturesRoot, 'mpgothmommy33_-1405523258', '2242.08.27', 'machine_user.json');
  assert.ok(fs.existsSync(fixturePath), 'machine_user fixture exists');
  const fixture = JSON.parse(fs.readFileSync(fixturePath, 'utf8'));
  const baseline = compareFixture(fixture, caseDef);
  const refName = referencePlanetName(fixture.parsed);
  assert.ok(refName, 'fixture has a reference planet');

  const mutated = JSON.parse(JSON.stringify(fixture));
  mutated.parsed.country.name = 'Other Country';
  mutated.parsed.country.species = 'OTHER_SPECIES';
  mutated.parsed.country.government = 'Some Other Government';
  mutated.parsed.country.origin = 'some_other_origin';
  mutated.parsed.countryJobs = { miner: 999999, unknown_job: 12345 };
  mutated.parsed.planets[refName].popgroups = [{ species: 'OTHER_SPECIES', pops: 1 }];
  for (const name of Object.keys(mutated.parsed.planets)) {
    if (name === refName) continue;
    mutated.parsed.planets[name].popgroups = [{ species: 'OTHER_SPECIES', pops: 77 }];
    mutated.parsed.planets[name].jobs = { unknown_job: 555 };
    mutated.parsed.planets[name].jobsPresent = { unknown_job: true };
    delete mutated.parsed.swaps[name];
  }
  const result = compareFixture(mutated, caseDef);
  assert.deepEqual(result.issues, baseline.issues);
});

test('compareFixture reports a changed pick and reference-planet swap', () => {
  const caseDef = caseIndex().get('mpgothmommy33_-1405523258/2242.08.27')?.get('machine_user');
  assert.ok(caseDef, 'machine_user case exists');
  const fixturePath = path.join(fixturesRoot, 'mpgothmommy33_-1405523258', '2242.08.27', 'machine_user.json');
  assert.ok(fs.existsSync(fixturePath), 'machine_user fixture exists');
  const fixture = JSON.parse(fs.readFileSync(fixturePath, 'utf8'));
  const baseline = compareFixture(fixture, caseDef);
  const refName = referencePlanetName(fixture.parsed);
  const observed = baseline.info.variants.find(item => item.engine);
  assert.ok(observed, 'machine_user has an engine swap observation on the reference planet');

  const mutated = JSON.parse(JSON.stringify(fixture));
  const [pickId] = Object.keys(mutated.parsed.picks);
  assert.ok(pickId, 'fixture has at least one pick');
  mutated.parsed.picks[pickId].value = 'no';
  mutated.parsed.swaps[refName][observed.base] = [];
  const result = compareFixture(mutated, caseDef);
  assert.ok(result.issues.some(issue => issue.check === 'pick' && issue.id === pickId), 'changed pick is reported');
  assert.ok(result.issues.some(issue => issue.check === 'variant' && issue.base === observed.base), 'changed reference-planet swap is reported');
});

test('wrapped sample log passes the independent fixture comparison', () => {
  const caseDef = caseIndex().get('mpgothmommy33_-1405523258/2242.08.27')?.get('machine_user');
  assert.ok(caseDef, 'machine_user case exists');
  const sample = fs.readFileSync(path.join(repoDir, 'sample_game.log'), 'utf8').trimEnd();
  const wrapped = [
    '[12:00:01][effect_impl.cpp:1]: [2200.7.1] LAB_CASE_BEGIN|machine_user',
    sample,
    '[12:00:01][effect_impl.cpp:1]: [2200.7.1] LAB_CASE_END|machine_user',
  ].join('\n');
  const split = splitCases(wrapped);
  assert.equal(split.errors.length, 0);
  assert.equal(split.cases.length, 1);
  const parsed = parseLog(split.cases[0].text);
  const fixture = buildFixture('machine_user', parsed, { save: 'mpgothmommy33_-1405523258/2242.08.27', gameVersion: 'v4.6.2', modListHash: 'sample', dlcNote: 'no-DLC game' });
  const result = compareFixture(fixture, caseDef);
  assert.deepEqual(result.issues, []);
  assert.equal(result.info.derived.resources.unity.engineIncome, 7.3392);
  assert.equal(result.info.ascension.available.length, 4);
});

test('fixtures on disk match the planner using independent values', async t => {
  const expectedFixtures = [];
  for (const { data } of allCaseFiles()) {
    for (const caseDef of data.cases) {
      expectedFixtures.push({
        id: caseDef.id,
        file: path.join(fixturesRoot, data.save, `${caseDef.id}.json`),
      });
    }
  }
  const missing = expectedFixtures.filter(entry => !fs.existsSync(entry.file)).map(entry => entry.id);
  const allowMissing = process.env.EAC_LAB_ALLOW_MISSING_FIXTURES === '1';
  if (missing.length) {
    const message = `Missing fixture file(s) for case(s): ${missing.join(', ')}. Capture the lab session fixtures, or set EAC_LAB_ALLOW_MISSING_FIXTURES=1 to allow a pre-capture run.`;
    if (!allowMissing) assert.fail(message);
    t.diagnostic(`EAC_LAB_ALLOW_MISSING_FIXTURES=1 allows missing fixture(s): ${missing.join(', ')}`);
  }
  const files = listFixtures(fixturesRoot);
  if (!files.length) {
    if (!allowMissing) assert.fail('No fixture files under tools/stellaris_lab/fixtures; set EAC_LAB_ALLOW_MISSING_FIXTURES=1 to allow a pre-capture run.');
    t.diagnostic('no fixture files under tools/stellaris_lab/fixtures yet');
    return;
  }
  const bySave = caseIndex();
  for (const file of files) {
    await t.test(path.relative(fixturesRoot, file), () => {
      const fixture = JSON.parse(fs.readFileSync(file, 'utf8'));
      const failures = [];
      if (!fixture.caseId) failures.push('fixture.caseId missing');
      if (!fixture.save) failures.push('fixture.save missing');
      if (!fixture.gameVersion) failures.push('fixture.gameVersion missing');
      if (!fixture.modListHash) failures.push('fixture.modListHash missing');
      if (!fixture.dlc || typeof fixture.dlc !== 'object') failures.push('fixture.dlc missing');
      else {
        const dlcNote = String(fixture.dlc.note || '');
        if (!dlcNote.includes('no-DLC game') && !dlcNote.includes('Goldberg DLC overlay')) failures.push(`fixture.dlc.note must mark the DLC state (got ${JSON.stringify(fixture.dlc.note)})`);
      }
      const cases = bySave.get(fixture.save);
      const caseDef = cases?.get(fixture.caseId || path.basename(file, '.json'));
      if (!caseDef) {
        failures.push(`no case definition for save ${fixture.save} case ${fixture.caseId || path.basename(file, '.json')}`);
        assert.deepEqual(failures, []);
        return;
      }
      const result = compareFixture(fixture, caseDef);
      const allowed = [];
      for (const issue of result.issues) {
        const allowance = allowedEntryFor(caseDef.id, issue);
        if (allowance) allowed.push({ issue, reason: allowance.reason });
        else failures.push(`${caseDef.id}: unexpected ${JSON.stringify(issue)}`);
      }
      if (allowed.length) t.diagnostic(`known differences: ${allowed.map(item => `${item.issue.check}${item.issue.id || item.issue.base || item.issue.flag || item.issue.job || ''}`).join(', ')}`);
      assert.deepEqual(failures, [], `fixture ${path.relative(fixturesRoot, file)} must only differ where expected-differences.json gives a reason`);
    });
  }
});
