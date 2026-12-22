'use strict';

const path = require('node:path');
const fs = require('node:fs');

function loadPlanner() {
  const root = path.join(__dirname, '..', '..', 'planner');
  const load = file => require(path.join(root, file));
  load('data.js');
  load('glossary.js');
  const { Rules } = load('rules.js');
  const { Economy } = load('economy.js');
  const { Views } = load('views.js');
  const { Governments } = load('governments.js');
  return { DATA: globalThis.DATA, Rules, Economy, Views, Governments };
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

function compare(parsed) {
  const { DATA, Economy, Views, Governments } = loadPlanner();
  const { jobCounts, resolveActiveVariant } = require('./parse_log.js');
  const unlocks = Views.unlocks(machine);
  // The job swaps the picks bring, one per swapped base job.
  const variantBases = (unlocks.groups.find(group => group.kind === 'variant')?.items || [])
    .map(item => ({ base: DATA.entries[item.id].base, active: item.id }))
    .sort((a, b) => a.base.localeCompare(b.base));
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
    ascension: {
      available: available.map(item => ({ path: item.path, choice: item.choice, flag: item.flag })),
      cards: cards.map(card => ({
        path: card.path,
        choice: card.choice,
        flag: card.flag,
        governments: card.governments.map(g => g.id),
        variantId: card.variantId,
      })),
      paths: [],
      note: '',
      engine: {
        potential: parsed.ascension.potential,
        possible: parsed.ascension.possible,
        perks: parsed.ascension.perks,
        perksQueried: parsed.ascension.perksQueried,
      },
    },
    economy: {
      engineResources: parsed.resources,
      derivedPlannerNet: economies(economy),
      derivedPlannerNetNote: 'Economy.calculate ran with engine job counts from the log; its numbers are derived, not independent comparisons.',
      rows: [],
    },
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
    // Swap aliases such as culture_worker fold into their base job's row.
    if (!Economy.rowFor(economy, job)) issues.push(`Economy.calculate has no row for observed job ${job}`);
  }
  for (const item of addedJobs) {
    const pops = counts[item.id] || 0;
    report.addedJobs.push({ id: item.id, planned: true, enginePresent: pops > 0, observedPops: pops });
    if (pops && !DATA.entries[item.id]) issues.push(`added job ${item.id} missing from DATA`);
  }

  const gates = DATA.ascensionGates || {};
  const potentialMap = parsed.ascension.potential || {};
  const possibleMap = parsed.ascension.possible || {};
  const plannerAvailableFlags = new Set(available.map(item => item.flag));
  for (const [flag, gate] of Object.entries(gates)) {
    const entryPerks = [];
    const seen = new Set();
    for (const perk of gate.perks || []) {
      if (!perk?.id || seen.has(perk.id)) continue;
      seen.add(perk.id);
      const potential = potentialMap[flag] && Object.prototype.hasOwnProperty.call(potentialMap[flag], perk.id)
        ? potentialMap[flag][perk.id] : undefined;
      const possible = possibleMap[flag] && Object.prototype.hasOwnProperty.call(possibleMap[flag], perk.id)
        ? possibleMap[flag][perk.id] : undefined;
      if (potential === undefined) issues.push(`ascension potential probe missing for ${flag}/${perk.id}`);
      if (possible === undefined) issues.push(`ascension possible probe missing for ${flag}/${perk.id}`);
      entryPerks.push({
        perk: perk.id,
        potential: potential === undefined ? null : potential,
        possible: possible === undefined ? null : possible,
      });
    }
    const enginePotential = entryPerks.some(perk => perk.potential === true);
    const enginePossible = entryPerks.some(perk => perk.possible === true);
    const engineSelectable = entryPerks.some(perk => perk.potential === true && perk.possible === true);
    const plannerAvailable = plannerAvailableFlags.has(flag);
    const meta = cards.find(card => card.flag === flag) || available.find(item => item.flag === flag);
    report.ascension.paths.push({
      flag,
      path: meta?.path || '',
      choice: meta?.choice || '',
      plannerAvailable,
      entryPerks,
      enginePotential,
      enginePossible,
      engineSelectable,
    });
    if (plannerAvailable && !enginePotential) {
      issues.push(`ascension path ${flag}: planner-available but no engine-potential entry perk`);
    }
    if (enginePotential && !plannerAvailable) {
      issues.push(`ascension path ${flag}: engine-potential but not planner-available`);
    }
  }
  const heldPerks = parsed.ascension.perks || [];
  report.ascension.note = heldPerks.includes('ap_synthetic_age')
    ? "Save already holds ap_synthetic_age; other perks' potential blocks may exclude it. Engine potential and possible answers are reported as probed."
    : 'Engine potential and possible answers are reported as probed.';
  if (!cards.length) issues.push('Governments.ascensionCards returned no cards');

  report.economy.rows = economy.jobs.map(row => ({
    kind: 'job',
    id: row.id,
    variant: row.variant || '',
    derivedPops: row.pops,
    derivedNet: row.net,
    derived: true,
  }));
  for (const [job] of Object.entries(counts)) {
    const row = economy.jobs.find(item => item.id === job);
    if (!row) continue;
    const base = variantBases.find(item => item.base === job);
    if (base && base.active && row.variant && row.variant !== base.active) {
      issues.push(`job ${job}: Economy variant ${row.variant} != Views active ${base.active}`);
    }
  }

  for (const [resource, logged] of Object.entries(parsed.resources)) {
    if (!(resource in economy.net)) continue;
    const planned = round(economy.net[resource]);
    report.economy.rows.push({
      kind: 'resource',
      resource,
      engineProduce: logged.produce,
      engineIncome: logged.income,
      derivedPlannerNet: planned,
      engineMinusDerivedPlannerNet: round(logged.income - planned),
      derived: true,
    });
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
  const report = compare(parsed);
  console.log(JSON.stringify(report, null, 2));
  process.exit(report.ok ? 0 : 1);
}

module.exports = { loadPlanner, machine, expectedPicks, compare };
