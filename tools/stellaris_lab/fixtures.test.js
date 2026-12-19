'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { parseLog, splitCases, buildFixture, jobCounts, resolveActiveVariant } = require('./parse_log.js');
const { loadPlanner } = require('./compare.js');
const { loadCasesFile, caseFiles, buildFromCase, collectDlcGates } = require('./make_cases.js');

const repoDir = __dirname;
const fixturesRoot = path.join(repoDir, 'fixtures');
const expectedFile = path.join(fixturesRoot, 'expected-differences.json');
const expected = JSON.parse(fs.readFileSync(expectedFile, 'utf8'));
const planner = loadPlanner();
const { DATA, Economy, Views, Governments, Rules } = planner;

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

// Compare only independent values: engine facts stored in the fixture against
// values the planner computes from the case build (Views, Governments, Economy).
// Economy numbers computed from engine job counts are labelled derived.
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

  // Active job variants: Views.unlocks says which variant the build selects;
  // engine swap probes say which variant triggers are true on each planet.
  const unlocks = Views.unlocks(build);
  const bases = unlocks.groups.find(group => group.kind === 'variant')?.bases || [];
  const variantObservations = [];
  for (const base of bases) {
    const planets = (parsed.planetOrder || []).filter(name => {
      const planet = parsed.planets?.[name];
      return planet?.jobsPresent?.[base.base] || (planet?.jobs?.[base.base] || 0) > 0;
    });
    for (const planet of planets) {
      const engine = resolveActiveVariant(parsed, DATA, planet, base.base);
      const observation = { base: base.base, planet, planner: base.active || null, engine: engine || null };
      variantObservations.push(observation);
      if ((base.active || null) !== (engine || null)) {
        addIssue(issues, {
          check: 'variant', base: base.base, planet,
          planner: base.active || null, engine: engine || null,
        });
      }
    }
    if (!planets.length) info.notes.push(`no planet with base job ${base.base} present; swap not observed`);
  }
  info.variants = variantObservations;

  // Added jobs unlocked by the build, with engine presence reported (not every
  // unlocked job has to be employed on the current planet).
  const addedJobs = unlocks.groups.find(group => group.kind === 'job')?.items || [];
  const counts = jobCounts(parsed);
  info.addedJobs = addedJobs.map(item => ({
    id: item.id,
    enginePresent: (counts[item.id] || 0) > 0,
    observedPops: counts[item.id] || 0,
  }));

  // Job coverage: every engine-observed job must exist in planner DATA and have
  // an Economy row. Economy numbers computed from engine counts are derived.
  const economy = Economy.calculate({ ...build, jobs: counts });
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

test('expected differences cover every DLC-gated pick in the case files', () => {
  const failures = [];
  for (const { file, data } of allCaseFiles()) {
    for (const caseDef of data.cases) {
      const build = buildFromCase(caseDef);
      const gated = new Map();
      for (const [kind, id] of expectedPickList(build)) {
        const entry = DATA.entries[id];
        const gates = collectDlcGates(entry, DATA);
        if (gates.length) gated.set(id, [...new Set(gates.map(gate => gate.dlc))].sort());
      }
      const expectedCase = expected.cases?.[caseDef.id];
      const expectedGated = expectedCase?.gatedPicks || {};
      for (const [id, dlc] of gated) {
        if (!expectedGated[id]) failures.push(`${path.basename(file)} ${caseDef.id}: pick ${id} is DLC-gated (${dlc.join(', ')}) but expected-differences has no gatedPicks entry`);
        else {
          const recorded = [...(expectedGated[id].dlc || [])].sort();
          if (JSON.stringify(recorded) !== JSON.stringify(dlc)) failures.push(`${path.basename(file)} ${caseDef.id}: ${id} DLC gates ${recorded.join(', ')} != planner ${dlc.join(', ')}`);
        }
      }
      for (const id of Object.keys(expectedGated)) {
        if (!gated.has(id)) failures.push(`${path.basename(file)} ${caseDef.id}: expected-differences lists ${id} as DLC-gated but it is not`);
      }
      if (gated.size && !(expectedCase?.allowed || []).length) {
        failures.push(`${caseDef.id}: DLC-gated picks have no allowed expected differences`);
      }
    }
  }
  assert.deepEqual(failures, []);
});

test('expected differences only cover DLC-gated cases with reasons', () => {
  const failures = [];
  for (const [caseId, entry] of Object.entries(expected.cases || {})) {
    for (const [id, gated] of Object.entries(entry.gatedPicks || {})) {
      if (!gated.reason || !gated.dlc?.length) failures.push(`${caseId}.${id}: gatedPicks needs dlc and reason`);
    }
    for (const allowed of entry.allowed || []) {
      if (!allowed.reason) failures.push(`${caseId}: allowed ${JSON.stringify(allowed)} has no reason`);
    }
  }
  assert.deepEqual(failures, []);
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
      else if (!String(fixture.dlc.note || '').includes('no-DLC game')) failures.push(`fixture.dlc.note must mark "no-DLC game" (got ${JSON.stringify(fixture.dlc.note)})`);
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
