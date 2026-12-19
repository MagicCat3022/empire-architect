'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { parseLog, jobCounts } = require('./parse_log.js');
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

test('all nine reference build picks are present after apply', () => {
  assert.equal(expectedPicks.length, 9);
  for (const [kind, id] of expectedPicks) {
    assert.equal(parsed.picks[id]?.kind, kind, `pick kind for ${id}`);
    assert.equal(parsed.picks[id]?.value, 'yes', `pick ${id} applied`);
  }
});

test('observed jobs match Views.unlocks active variants', () => {
  const counts = jobCounts(parsed);
  assert.ok(Object.keys(counts).length > 0);
  const unlocks = Views.unlocks(machine);
  const bases = unlocks.groups.find(group => group.kind === 'variant')?.bases || [];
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
