'use strict';

const path = require('node:path');
const fs = require('node:fs');

function loadPlanner() {
  const root = path.join(__dirname, '..', '..', 'planner');
  for (const file of ['data.js', 'glossary.js', 'rules.js', 'economy.js', 'connections.js', 'views.js', 'governments.js']) {
    require(path.join(root, file));
  }
  return { DATA: globalThis.DATA, Economy: globalThis.Economy, Views: globalThis.Views, Governments: globalThis.Governments };
}

const machine = {
  name: 'Syn',
  species: 'MACHINE',
  ethics: ['ethic_fanatic_spiritualist', 'ethic_authoritarian', 'ethic_socialism'],
  authority: 'auth_oligarchic',
  origin: 'origin_great_mosaic',
  civics: ['civic_superstitious_beliefs', 'civic_divine_council', 'civic_harmonious_hierarchy', 'civic_machine_cult_machine'],
  jobs: {}, buildings: {}, technologies: [], traditions: [], months: 12, climate: 'wet', resort: false, disabled: [],
};

const expectedPicks = [
  ['origin', 'origin_great_mosaic'],
  ['authority', 'auth_oligarchic'],
  ['ethic', 'ethic_fanatic_spiritualist'],
  ['ethic', 'ethic_authoritarian'],
  ['ethic', 'ethic_socialism'],
  ['civic', 'civic_superstitious_beliefs'],
  ['civic', 'civic_divine_council'],
  ['civic', 'civic_harmonious_hierarchy'],
  ['civic', 'civic_machine_cult_machine'],
];

function round(value) {
  return Number(Number(value).toFixed(6));
}

function compare(parsed, { strict = false } = {}) {
  const { DATA, Economy, Views, Governments } = loadPlanner();
  const { jobCounts, resolveActiveVariant } = require('./parse_log.js');
  const unlocks = Views.unlocks(machine);
  const variantBases = unlocks.groups.find(group => group.kind === 'variant')?.bases || [];
  const addedJobs = unlocks.groups.find(group => group.kind === 'job')?.items || [];
  const counts = jobCounts(parsed);
  const economy = Economy.calculate({ ...machine, jobs: counts });
  const available = Governments.availableAscensions(machine);
  const cards = Governments.ascensionCards(machine);
  const issues = [];
  const report = {
    country: parsed.country,
    picks: [],
    variants: [],
    addedJobs: [],
    ascension: { available: available.map(item => ({ path: item.path, choice: item.choice, flag: item.flag })), cards: cards.map(card => ({ path: card.path, choice: card.choice, flag: card.flag, governments: card.governments.map(g => g.id), variantId: card.variantId })), engine: parsed.ascension },
    economy: { engineResources: parsed.resources, plannerNet: economies(economy), rows: [] },
    issues,
  };

  if (!parsed.started) issues.push('LAB_START missing');
  if (!parsed.applied) issues.push('LAB_APPLIED missing');
  if (!parsed.done) issues.push('LAB_DONE missing');
  if (parsed.country?.class !== 'MACHINE') issues.push(`country class is ${parsed.country?.class}, expected MACHINE`);

  for (const [kind, id] of expectedPicks) {
    const pick = parsed.picks[id];
    const entry = { kind, id, value: pick?.value || 'missing' };
    report.picks.push(entry);
    if (entry.value !== 'yes') issues.push(`pick ${id} is ${entry.value}, expected yes`);
  }

  for (const base of variantBases) {
    const entry = { base: base.base, planned: base.active, planets: [] };
    const planets = parsed.planetOrder.filter(name => parsed.planets[name].jobsPresent?.[base.base] || parsed.planets[name].jobs[base.base]);
    for (const planet of planets) {
      const engineActive = resolveActiveVariant(parsed, DATA, planet, base.base);
      entry.planets.push({ planet, engine: engineActive });
      if (base.active && engineActive !== base.active) {
        issues.push(`planet ${planet} job ${base.base}: engine swap ${engineActive || 'none'} != planner ${base.active}`);
      }
    }
    report.variants.push(entry);
  }

  for (const [job, pops] of Object.entries(counts)) {
    if (!DATA.entries[job] || DATA.entries[job].kind !== 'job') issues.push(`engine job ${job} is not a planner job entry`);
    if (!economy.jobs.some(row => row.id === job)) issues.push(`Economy.calculate has no row for observed job ${job}`);
  }
  for (const item of addedJobs) {
    const pops = counts[item.id] || 0;
    report.addedJobs.push({ id: item.id, planned: true, observedPops: pops });
    if (pops && !DATA.entries[item.id]) issues.push(`added job ${item.id} missing from DATA`);
  }

  const flagKeys = Object.keys(DATA.ascensionGates || {});
  for (const flag of flagKeys) {
    if (!(flag in parsed.ascension.flags)) issues.push(`ascension flag ${flag} was not probed`);
  }
  for (const item of available) {
    if (!(item.flag in parsed.ascension.flags)) issues.push(`available ascension flag ${item.flag} was not probed`);
  }
  for (const [flag, active] of Object.entries(parsed.ascension.flags)) {
    if (active && !available.some(item => item.flag === flag)) {
      issues.push(`engine reports active ascension flag ${flag}, planner does not list it as available`);
    }
  }
  if (!cards.length) issues.push('Governments.ascensionCards returned no cards');

  const rows = economy.jobs.map(row => ({ id: row.id, variant: row.variant || '', pops: row.pops, net: row.net }));
  report.economy.rows = rows;
  for (const [job, observed] of Object.entries(counts)) {
    const row = economy.jobs.find(item => item.id === job);
    if (!row) continue;
    if (row.pops !== observed) issues.push(`job ${job}: planner pops ${row.pops} != engine ${observed}`);
    const base = variantBases.find(item => item.base === job);
    if (base && base.active && row.variant && row.variant !== base.active) {
      issues.push(`job ${job}: Economy variant ${row.variant} != Views active ${base.active}`);
    }
  }

  for (const [resource, logged] of Object.entries(parsed.resources)) {
    if (!(resource in economy.net)) continue;
    const planned = round(economy.net[resource]);
    const pairwise = {
      resource,
      engineProduce: logged.produce,
      engineIncome: logged.income,
      plannerNet: planned,
      incomeDelta: round(logged.income - planned),
    };
    report.economy.rows.push({ kind: 'resource', ...pairwise });
    if (strict && Math.abs(pairwise.incomeDelta) > 1e-6) {
      issues.push(`resource ${resource}: engine income ${logged.income} != planner net ${planned}`);
    }
  }
  report.ok = issues.length === 0;
  return report;
}

function economies(economy) {
  const net = {};
  for (const [key, value] of Object.entries(economy.net || {})) net[key] = round(value);
  return net;
}

if (require.main === module) {
  const { parseLog } = require('./parse_log.js');
  const file = process.argv[2] || path.join(__dirname, 'sample_game.log');
  const parsed = parseLog(fs.readFileSync(file, 'utf8'));
  const report = compare(parsed, { strict: path.basename(file) === 'sample_game.log' });
  console.log(JSON.stringify(report, null, 2));
  process.exit(report.ok ? 0 : 1);
}

module.exports = { loadPlanner, machine, expectedPicks, compare };
