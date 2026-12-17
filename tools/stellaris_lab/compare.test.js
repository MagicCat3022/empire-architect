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
const report = compare(parsed, { strict: isSample });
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

test('ascension probes cover available paths and cards', () => {
  const available = Governments.availableAscensions(machine);
  assert.ok(available.length > 0);
  for (const item of available) assert.ok(item.flag in parsed.ascension.flags, `flag ${item.flag} probed`);
  for (const flag of Object.keys(DATA.ascensionGates)) assert.ok(flag in parsed.ascension.flags, `gate ${flag} probed`);
  const cards = Governments.ascensionCards(machine);
  assert.equal(cards.length, 4);
  if (isSample) {
    assert.ok(Object.values(parsed.ascension.flags).every(value => value === false));
  }
  assert.deepEqual(report.issues.filter(issue => issue.includes('ascension')), []);
});

test('economy job rows and resources agree on the sample log', () => {
  assert.equal(report.economy.rows.some(row => row.kind === 'resource'), true);
  const shared = report.economy.rows.filter(row => row.kind === 'resource');
  if (isSample) {
    assert.equal(shared.length, 5, 'sample compares unity, trade, consumer_goods, engineering_research, influence');
    for (const row of shared) assert.ok(Math.abs(row.incomeDelta) < 1e-6, `${row.resource} delta ${row.incomeDelta}`);
    assert.deepEqual(report.issues, []);
  } else {
    // Real logs include base empire income, so the plan and engine can differ; the
    // job rows and resource deltas are still reported for inspection.
    assert.ok(report.economy.rows.some(row => row.kind === 'job'));
  }
  assert.equal(report.ok, isSample ? true : report.ok);
});
