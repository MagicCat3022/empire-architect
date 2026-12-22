'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { parseLog, jobCounts, splitCases, buildFixture, writeFixtures } = require('./parse_log.js');
const { compare, expectedPicks, loadPlanner, machine } = require('./compare.js');

const logPath = process.env.LAB_LOG || path.join(__dirname, 'sample_game.log');
const isSample = !process.env.LAB_LOG;
const parsed = parseLog(fs.readFileSync(logPath, 'utf8'));
const report = compare(parsed);
const { DATA, Views, Governments } = loadPlanner();

test('parser reads the lab markers and completes', () => {
  assert.equal(parsed.started, true);
  assert.equal(parsed.applied, true);
  assert.equal(parsed.done, true);
  assert.ok(parsed.country);
  assert.equal(parsed.country.class, 'MACHINE');
  assert.ok(parsed.planetOrder.length > 0, 'at least one owned planet');
  assert.ok(parsed.planetOrder.every(name => parsed.planets[name].popgroups.length > 0), 'each planet has pop groups');
  assert.equal(parsed.ascension.perksQueried > 0, true);
  assert.ok(Object.keys(parsed.resources).length >= 18);
});

test('parser strips the engine backslash prefix from localized values', () => {
  const text = [
    '[x] LAB_COUNTRY|\\Lantern Combine|\\Lantern|\\Machine|\\Great Houses|\\Prosperous Unification',
    '[x] LAB_PLANET|\\A02',
    '[x] LAB_POPGROUP|\\A02|\\Lantern|\\2300',
  ].join('\n');
  const out = parseLog(text);
  assert.deepEqual(out.country, {
    name: 'Lantern Combine',
    species: 'Lantern',
    class: 'MACHINE',
    government: 'Great Houses',
    origin: 'Prosperous Unification',
  });
  assert.deepEqual(out.planetOrder, ['A02']);
  assert.deepEqual(out.planets.A02.popgroups, [{ species: 'Lantern', pops: 2300 }]);
});

test('all nine reference build picks are present after apply', () => {
  assert.equal(expectedPicks.length, 9);
  for (const [kind, id] of expectedPicks) {
    assert.equal(parsed.picks[id]?.kind, kind, `pick kind for ${id}`);
    assert.equal(parsed.picks[id]?.value, 'yes', `pick ${id} applied`);
  }
});

test('observed jobs match the swaps Views.unlocks lists', () => {
  const counts = jobCounts(parsed);
  assert.ok(Object.keys(counts).length > 0);
  const unlocks = Views.unlocks(machine);
  const bases = (unlocks.groups.find(group => group.kind === 'variant')?.items || [])
    .map(item => ({ base: DATA.entries[item.id].base, active: item.id }))
    .sort((a, b) => a.base.localeCompare(b.base));
  assert.deepEqual(bases.map(entry => entry.base), ['bureaucrat', 'politician']);
  for (const variant of report.variants) {
    const planned = bases.find(entry => entry.base === variant.base);
    assert.ok(planned);
    for (const planet of variant.planets) {
      assert.equal(planet.engine, planned.active, `${planet.planet} ${variant.base} active swap`);
    }
  }
  if (isSample) {
    assert.ok(report.variants.some(variant => variant.planets.length > 0), 'sample exercises swap probes');
    assert.equal(counts.bureaucrat, 100);
    assert.equal(counts.politician, 20);
    assert.equal(counts.machine_spirit_techno_priest, 50);
    const added = unlocks.groups.find(group => group.kind === 'job')?.items || [];
    assert.deepEqual(added.map(item => item.id), ['machine_spirit_techno_priest']);
  }
  assert.deepEqual(report.issues.filter(issue => issue.includes('swap')), []);
});

test('ascension probes cover every entry perk and compare both directions', () => {
  const available = Governments.availableAscensions(machine);
  assert.ok(available.length > 0);
  for (const [flag, gate] of Object.entries(DATA.ascensionGates)) {
    for (const perk of gate.perks || []) {
      assert.ok(parsed.ascension.potential[flag] && perk.id in parsed.ascension.potential[flag], `potential probe ${flag}/${perk.id}`);
      assert.ok(parsed.ascension.possible[flag] && perk.id in parsed.ascension.possible[flag], `possible probe ${flag}/${perk.id}`);
    }
  }
  const cards = Governments.ascensionCards(machine);
  assert.equal(cards.length, 4);
  if (isSample) {
    assert.deepEqual(
      report.ascension.paths.filter(path => path.enginePotential).map(path => path.flag).sort(),
      available.map(item => item.flag).sort(),
    );
    assert.deepEqual(report.issues.filter(issue => issue.includes('ascension')), []);
  }
});

test('ascension comparison flags each direction independently', () => {
  const extra = JSON.parse(JSON.stringify(parsed));
  extra.ascension.potential.bio_purity.ap_engineered_evolution = true;
  const extraReport = compare(extra);
  assert.ok(extraReport.issues.some(issue =>
    issue.includes('bio_purity') && issue.includes('engine-potential but not planner-available')));

  const missing = JSON.parse(JSON.stringify(parsed));
  const flag = Governments.availableAscensions(machine)[0].flag;
  for (const perk of Object.keys(missing.ascension.potential[flag] || {})) missing.ascension.potential[flag][perk] = false;
  const missingReport = compare(missing);
  assert.ok(missingReport.issues.some(issue =>
    issue.includes(flag) && issue.includes('planner-available but no engine-potential')));
});

test('engine job counts are not compared back to derived planner pops', () => {
  const altered = JSON.parse(JSON.stringify(parsed));
  altered.planets['Syn Prime'].jobs.bureaucrat = 999;
  const out = compare(altered);
  assert.equal(out.issues.some(issue => issue.includes('planner pops') || issue.includes('engine 999')), false);
  const row = out.economy.rows.find(item => item.kind === 'job' && item.id === 'bureaucrat');
  assert.equal(row.derivedPops, 999);
  assert.equal(row.derived, true);
});

test('economy rows are labeled derived and sample resources agree', () => {
  assert.equal(report.economy.derivedPlannerNetNote.includes('derived'), true);
  assert.equal(report.economy.rows.some(row => row.kind === 'resource'), true);
  assert.ok(report.economy.rows.every(row => row.derived === true));
  assert.ok(report.economy.rows.some(row => row.kind === 'job'));
  const shared = report.economy.rows.filter(row => row.kind === 'resource');
  if (isSample) {
    assert.equal(shared.length, 5, 'sample compares unity, trade, consumer_goods, engineering_research, influence');
    for (const row of shared) {
      assert.ok(Math.abs(row.engineMinusDerivedPlannerNet) < 1e-6, `${row.resource} derived delta ${row.engineMinusDerivedPlannerNet}`);
    }
    assert.deepEqual(report.issues, []);
  } else {
    // Real logs include base empire income, so derived planner numbers are reported for inspection.
    assert.ok(shared.length > 0);
  }
  assert.equal(report.ok, isSample ? true : report.ok);
});

function wrappedSample(caseIds) {
  const sample = fs.readFileSync(path.join(__dirname, 'sample_game.log'), 'utf8').trimEnd();
  const lines = ['[12:00:00][game_application.cpp:1]: [2200.7.1] preamble line ignored by the splitter'];
  for (const id of caseIds) {
    lines.push(`[12:00:01][effect_impl.cpp:1]: [2200.7.1] LAB_CASE_BEGIN|${id}`);
    lines.push(sample);
    lines.push(`[12:00:01][effect_impl.cpp:1]: [2200.7.1] LAB_CASE_END|${id}`);
  }
  return lines.join('\n');
}

test('splitter separates LAB_CASE blocks and keeps malformed blocks visible', () => {
  const text = wrappedSample(['machine_user', 'machine_second']);
  const split = splitCases(text);
  assert.equal(split.errors.length, 0);
  assert.equal(split.cases.length, 2);
  assert.deepEqual(split.cases.map(item => item.id), ['machine_user', 'machine_second']);
  assert.ok(split.cases.every(item => item.complete));
  assert.ok(split.cases.every(item => item.text.includes(`LAB_CASE_BEGIN|${item.id}`) && item.text.includes(`LAB_CASE_END|${item.id}`)));
  assert.ok(split.preamble.includes('preamble line'));
  const first = parseLog(split.cases[0].text);
  assert.equal(first.caseId, 'machine_user');
  assert.equal(first.caseComplete, true);
  assert.equal(first.started, true);
  assert.equal(first.done, true);
  assert.equal(first.picks.origin_great_mosaic.value, 'yes');

  const missingEnd = splitCases('[x] LAB_CASE_BEGIN|open_case\n[x] LAB_DONE');
  assert.equal(missingEnd.cases.length, 1);
  assert.equal(missingEnd.cases[0].complete, false);
  assert.ok(missingEnd.errors.some(error => error.message.includes('no LAB_CASE_END')));

  const mismatched = splitCases('[x] LAB_CASE_BEGIN|one\n[x] LAB_CASE_END|two');
  assert.equal(mismatched.cases[0].complete, false);
  assert.ok(mismatched.errors.some(error => error.message.includes('closes open case one')));
});

test('fixture writer writes one fixture per complete case with metadata and DLC note', () => {
  const temp = fs.mkdtempSync(path.join(require('node:os').tmpdir(), 'stellaris-lab-fixtures-'));
  try {
    const logText = wrappedSample(['machine_user', 'machine_second']);
    const result = writeFixtures({
      logText,
      save: 'mplanterncombine_100001/2242.08.27',
      meta: { gameVersion: 'v4.6.2', modListHash: 'hash-sample', dlcNote: 'no-DLC game' },
      fixturesRoot: temp,
      caseIds: ['machine_user', 'machine_second'],
    });
    assert.equal(result.ok, true);
    assert.deepEqual(result.errors, []);
    assert.deepEqual(result.missing, []);
    assert.equal(result.written.length, 2);
    const dir = path.join(temp, 'mplanterncombine_100001/2242.08.27');
    for (const file of result.written) assert.ok(file.startsWith(dir));
    const first = JSON.parse(fs.readFileSync(path.join(dir, 'machine_user.json'), 'utf8'));
    assert.equal(first.caseId, 'machine_user');
    assert.equal(first.save, 'mplanterncombine_100001/2242.08.27');
    assert.equal(first.gameVersion, 'v4.6.2');
    assert.equal(first.modListHash, 'hash-sample');
    assert.equal(first.dlc.note, 'no-DLC game');
    assert.equal(first.dlc.source, 'LAB_DLC (host_has_dlc)');
    assert.equal(first.parsed.caseComplete, true);
    assert.equal(first.parsed.picks.origin_great_mosaic.value, 'yes');

    const partial = writeFixtures({
      logText,
      save: 'mplanterncombine_100001/2242.08.27',
      meta: { gameVersion: 'v4.6.2', modListHash: 'hash-sample' },
      fixturesRoot: temp,
      caseIds: ['machine_user', 'machine_missing'],
    });
    assert.equal(partial.ok, false);
    assert.deepEqual(partial.missing, ['machine_missing']);
    assert.ok(partial.errors.some(error => error.includes('machine_missing')));
    assert.equal(partial.written.length, 1);
  } finally {
    fs.rmSync(temp, { recursive: true, force: true });
  }
});

test('fixture builder labels metadata without mutating the parsed result', () => {
  const parsed = parseLog(wrappedSample(['machine_user']));
  const fixture = buildFixture({ id: 'machine_user', parsed }, { save: 's', gameVersion: 'v4.6.2', modListHash: 'h' });
  assert.equal(fixture.caseId, 'machine_user');
  assert.equal(fixture.gameVersion, 'v4.6.2');
  assert.equal(fixture.modListHash, 'h');
  assert.equal(fixture.dlc.note, 'no-DLC game');
  assert.equal(fixture.parsed, parsed);
});
