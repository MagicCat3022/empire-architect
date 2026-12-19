'use strict';

// Parser and independent comparison for eac_lab_planet_probes.txt.
// The probe logs planet facts as LAB_PLANET_* records; compare_planet maps
// engine facts to planner Economy values and only treats separately computed
// values as comparisons.

const fs = require('node:fs');
const path = require('node:path');
const { loadPlanner, machine } = require('./compare.js');

const PROBE_RESOURCES = [
  'energy', 'minerals', 'food', 'consumer_goods', 'alloys', 'influence', 'unity', 'trade',
  'physics_research', 'society_research', 'engineering_research',
  'volatile_motes', 'exotic_gases', 'rare_crystals',
  'sr_living_metal', 'sr_zro', 'sr_dark_matter', 'nanites',
];

const PROBE_LADDERS = {
  balance: [-5000, -1000, -500, -100, -10, -1, 0, 1, 10, 50, 100, 250, 500, 1000, 2500, 5000],
  produces: [0, 1, 10, 100, 500, 1000],
  upkeep: [0, 1, 10, 100, 500, 1000],
};

const EPS = 1e-9;

function numberOrNull(value) {
  if (value === undefined || value === null || value === '') return null;
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
}

function round(value) {
  return Number(Number(value).toFixed(6));
}

function emptyPlanet() {
  return {
    found: false,
    missing: false,
    endSeen: false,
    beginName: '',
    endName: '',
    name: '',
    owner: null,
    classes: [],
    designations: [],
    modifiers: [],
    values: {},
    jobs: {},
    jobsPresent: {},
    jobsPresentOnly: [],
    buildings: {},
    buildingsPresent: {},
    buildingsPresentOnly: [],
    districts: {},
    districtsPresent: {},
    districtsPresentOnly: [],
    popGroups: [],
    resource: { balance: {}, produces: {}, upkeep: {} },
    lineCount: 0,
  };
}

function addUnique(list, value) {
  if (value && !list.includes(value)) list.push(value);
}

function recordTier(planet, kind, resource, threshold) {
  if (!resource || threshold === null) return;
  const table = planet.resource[kind];
  if (!table[resource]) table[resource] = [];
  if (!table[resource].includes(threshold)) table[resource].push(threshold);
}

// Parses one probe block (the last LAB_PLANET_BEGIN in the text wins).
function parsePlanetLog(text) {
  let planet = emptyPlanet();
  for (const raw of String(text).split(/\r?\n/)) {
    const at = raw.indexOf('LAB_PLANET_');
    if (at < 0) continue;
    const line = raw.slice(at).trim();
    const parts = line.split('|').map(part => part.trim());
    const marker = parts[0];
    const a = parts.slice(1);
    planet.lineCount += 1;
    switch (marker) {
      case 'LAB_PLANET_BEGIN':
        if (planet.lineCount > 1 && planet.found) {
          planet = emptyPlanet();
          planet.lineCount += 1;
        }
        planet.found = true;
        planet.missing = false;
        planet.beginName = a[0] || '';
        planet.name = a[0] || '';
        break;
      case 'LAB_PLANET_END':
        planet.endSeen = true;
        planet.endName = a[0] || '';
        if (!planet.name && planet.endName) planet.name = planet.endName;
        break;
      case 'LAB_PLANET_MISSING':
        planet.missing = true;
        break;
      case 'LAB_PLANET_OWNER':
        planet.owner = {
          speciesClass: (a[0] || '').toUpperCase(),
          government: a[1] || '',
        };
        break;
      case 'LAB_PLANET_VALUE': {
        const value = numberOrNull(a[1]);
        if (a[0] && value !== null) planet.values[a[0]] = value;
        break;
      }
      case 'LAB_PLANET_JOB_PRESENT': {
        if (!a[0]) break;
        planet.jobsPresent[a[0]] = true;
        if (!Object.hasOwn(planet.jobs, a[0]) && !planet.jobsPresentOnly.includes(a[0])) {
          planet.jobsPresentOnly.push(a[0]);
        }
        break;
      }
      case 'LAB_PLANET_JOB': {
        const value = numberOrNull(a[1]);
        if (!a[0] || value === null) break;
        planet.jobs[a[0]] = value;
        planet.jobsPresent[a[0]] = true;
        planet.jobsPresentOnly = planet.jobsPresentOnly.filter(job => job !== a[0]);
        break;
      }
      case 'LAB_PLANET_POPGROUP': {
        const pops = numberOrNull(a[1]);
        if (a[0] && pops !== null) planet.popGroups.push({ species: a[0], pops });
        break;
      }
      case 'LAB_PLANET_BUILDING_PRESENT': {
        if (!a[0]) break;
        planet.buildingsPresent[a[0]] = true;
        if (!Object.hasOwn(planet.buildings, a[0]) && !planet.buildingsPresentOnly.includes(a[0])) {
          planet.buildingsPresentOnly.push(a[0]);
        }
        break;
      }
      case 'LAB_PLANET_BUILDING': {
        const value = numberOrNull(a[1]);
        if (!a[0] || value === null) break;
        planet.buildings[a[0]] = value;
        planet.buildingsPresent[a[0]] = true;
        planet.buildingsPresentOnly = planet.buildingsPresentOnly.filter(id => id !== a[0]);
        break;
      }
      case 'LAB_PLANET_DISTRICT_PRESENT': {
        if (!a[0]) break;
        planet.districtsPresent[a[0]] = true;
        if (!Object.hasOwn(planet.districts, a[0]) && !planet.districtsPresentOnly.includes(a[0])) {
          planet.districtsPresentOnly.push(a[0]);
        }
        break;
      }
      case 'LAB_PLANET_DISTRICT': {
        const value = numberOrNull(a[1]);
        if (!a[0] || value === null) break;
        planet.districts[a[0]] = value;
        planet.districtsPresent[a[0]] = true;
        planet.districtsPresentOnly = planet.districtsPresentOnly.filter(id => id !== a[0]);
        break;
      }
      case 'LAB_PLANET_MODIFIER':
        addUnique(planet.modifiers, a[0]);
        break;
      case 'LAB_PLANET_DESIGNATION':
        addUnique(planet.designations, a[0]);
        break;
      case 'LAB_PLANET_CLASS':
        addUnique(planet.classes, a[0]);
        break;
      case 'LAB_PLANET_RESOURCE_BALANCE':
        recordTier(planet, 'balance', a[0], numberOrNull(a[1]));
        break;
      case 'LAB_PLANET_RESOURCE_PRODUCES':
        recordTier(planet, 'produces', a[0], numberOrNull(a[1]));
        break;
      case 'LAB_PLANET_RESOURCE_UPKEEP':
        recordTier(planet, 'upkeep', a[0], numberOrNull(a[1]));
        break;
      default:
        break;
    }
  }
  return planet;
}

// Converts passed thresholds from a monotone ladder into the engine interval
// [lower, upper). A probe logs every threshold it meets with >=.
function bracketFromTiers(passed, ladder = PROBE_LADDERS.balance) {
  const tiers = Array.isArray(passed) ? passed.filter(Number.isFinite) : [];
  if (!tiers.length) return { lower: -Infinity, upper: ladder[0] };
  const highest = Math.max(...tiers);
  const upper = ladder.find(value => value > highest);
  return { lower: highest, upper: upper === undefined ? Infinity : upper };
}

function bracketContains(value, bracket) {
  if (value < bracket.lower - EPS) return false;
  if (Number.isFinite(bracket.upper) && !(value < bracket.upper)) return false;
  return true;
}

function bracketReport(bracket) {
  return {
    lower: Number.isFinite(bracket.lower) ? bracket.lower : null,
    upper: Number.isFinite(bracket.upper) ? bracket.upper : null,
    lowerUnbounded: bracket.lower === -Infinity,
    upperUnbounded: bracket.upper === Infinity,
  };
}

function normalizeCounts(value) {
  if (value === undefined || value === null) return null;
  const out = {};
  if (Array.isArray(value)) {
    for (const item of value) {
      if (typeof item === 'string' && item) out[item] = (out[item] || 0) + 1;
      else if (item && typeof item === 'object' && item.id) {
        const count = numberOrNull(item.count ?? item.size ?? 1);
        if (count !== null && count > 0) out[item.id] = (out[item.id] || 0) + count;
      }
    }
    return out;
  }
  if (typeof value !== 'object') return null;
  for (const [id, raw] of Object.entries(value)) {
    const count = numberOrNull(raw);
    if (count !== null && count > 0) out[id] = count;
  }
  return out;
}

function normalizeBuild(source = {}) {
  return {
    name: 'Syn',
    species: source.species || 'MACHINE',
    ethics: [...(source.ethics || [])],
    authority: source.authority || '',
    origin: source.origin || '',
    civics: [...(source.civics || [])],
    jobs: { ...(source.jobs || {}) },
    buildings: { ...(source.buildings || {}) },
    technologies: [...(source.technologies || [])],
    traditions: [...(source.traditions || [])],
    months: source.months ?? 12,
    climate: source.climate || 'wet',
    resort: Boolean(source.resort),
    disabled: [...(source.disabled || [])],
  };
}

function declaredList(value) {
  if (value === undefined || value === null) return null;
  if (Array.isArray(value)) return value.filter(Boolean).map(String);
  return [String(value)];
}

function declaredPopTotal(setup) {
  let total = null;
  if (Array.isArray(setup.popGroups)) {
    total = 0;
    for (const item of setup.popGroups) {
      if (typeof item === 'number') total += item;
      else if (item && typeof item === 'object') total += numberOrNull(item.size ?? item.pops ?? item.count) ?? 0;
    }
  }
  if (typeof setup.pops === 'number') total = (total || 0) + setup.pops;
  else if (Array.isArray(setup.pops)) total = setup.pops.reduce((sum, n) => sum + (numberOrNull(n) || 0), 0);
  return total;
}

function enginePopTotal(parsed) {
  const value = numberOrNull(parsed.values.total_pops);
  if (value !== null) return value;
  if (!parsed.popGroups.length) return null;
  return parsed.popGroups.reduce((sum, group) => sum + group.pops, 0);
}

function setupCheck(rows, field, declared, engine, ok, extra = {}) {
  rows.push({ field, declared, engine, ok, ...extra });
}

function comparePlanet(parsed, options = {}) {
  const planner = options.planner || loadPlanner();
  const { DATA, Economy, Rules } = planner;
  const caseDef = options.caseDef || null;
  const setup = options.planet || caseDef?.planet || {};
  const buildSource = options.build || caseDef?.build || machine;
  const build = normalizeBuild(buildSource);
  const issues = [];
  const setupRows = [];
  const addIssue = issue => {
    issues.push({ check: issue.check, ...issue });
  };

  if (!parsed || !parsed.found) {
    addIssue({ check: 'probe', marker: 'missing' });
    return {
      ok: false,
      planet: parsed || null,
      caseId: caseDef?.id || options.caseId || null,
      issues,
      setupChecks: setupRows,
      rows: [],
      independent: false,
    };
  }
  if (parsed.missing) addIssue({ check: 'probe', marker: 'missing' });
  if (!parsed.endSeen) addIssue({ check: 'probe', marker: 'end' });
  if (parsed.endName && parsed.beginName && parsed.endName !== parsed.beginName) {
    addIssue({ check: 'probe', marker: 'endName', begin: parsed.beginName, end: parsed.endName });
  }
  if (parsed.jobsPresentOnly.length) {
    addIssue({ check: 'probe', marker: 'jobCountUnavailable', jobs: parsed.jobsPresentOnly });
  }
  if (parsed.buildingsPresentOnly.length) {
    addIssue({ check: 'probe', marker: 'buildingCountUnavailable', buildings: parsed.buildingsPresentOnly });
  }
  if (parsed.districtsPresentOnly.length) {
    addIssue({ check: 'probe', marker: 'districtCountUnavailable', districts: parsed.districtsPresentOnly });
  }

  for (const message of Rules.check(build).errors || []) {
    addIssue({ check: 'plannerRule', message });
  }

  const declaredJobs = Object.hasOwn(setup, 'jobs') ? normalizeCounts(setup.jobs) : null;
  const independentJobs = declaredJobs !== null;
  if (independentJobs) {
    build.jobs = { ...declaredJobs };
    for (const [job, declared] of Object.entries(declaredJobs)) {
      if (!DATA.entries[job] || DATA.entries[job].kind !== 'job') {
        addIssue({ check: 'job', job, declared, engine: null, reason: 'not a planner job entry' });
        continue;
      }
      if (!Object.hasOwn(parsed.jobs, job)) {
        if (parsed.jobsPresent[job]) addIssue({ check: 'probe', marker: 'jobCountUnavailable', jobs: [job] });
        else addIssue({ check: 'job', job, declared, engine: 0 });
        setupCheck(setupRows, 'jobs', declared, parsed.jobs[job] ?? 0, parsed.jobs[job] === declared, { job });
        continue;
      }
      const engine = parsed.jobs[job];
      const ok = engine === declared;
      setupCheck(setupRows, 'jobs', declared, engine, ok, { job });
      if (!ok) addIssue({ check: 'job', job, declared, engine });
    }
    for (const [job, engine] of Object.entries(parsed.jobs)) {
      if (engine > 0 && !Object.hasOwn(declaredJobs, job)) {
        addIssue({ check: 'job', job, declared: 0, engine });
        setupCheck(setupRows, 'jobs', 0, engine, false, { job });
      }
    }
  } else {
    build.jobs = { ...parsed.jobs };
  }
  for (const [job, count] of Object.entries(parsed.jobs)) {
    if (count > 0 && (!DATA.entries[job] || DATA.entries[job].kind !== 'job')) {
      addIssue({ check: 'engineJob', job, pops: count });
    }
  }

  const declaredBuildings = Object.hasOwn(setup, 'buildings') ? normalizeCounts(setup.buildings) : null;
  const independentBuildings = declaredBuildings !== null;
  if (independentBuildings) {
    build.buildings = { ...declaredBuildings };
    for (const [building, declared] of Object.entries(declaredBuildings)) {
      if (!DATA.entries[building] || DATA.entries[building].kind !== 'building') {
        addIssue({ check: 'building', building, declared, engine: null, reason: 'not a planner building entry' });
        continue;
      }
      const engine = parsed.buildings[building] ?? 0;
      const ok = engine === declared;
      setupCheck(setupRows, 'buildings', declared, engine, ok, { building });
      if (!ok) addIssue({ check: 'building', building, declared, engine });
    }
    for (const [building, engine] of Object.entries(parsed.buildings)) {
      if (engine > 0 && !Object.hasOwn(declaredBuildings, building)) {
        addIssue({ check: 'building', building, declared: 0, engine });
        setupCheck(setupRows, 'buildings', 0, engine, false, { building });
      }
    }
  } else {
    build.buildings = { ...parsed.buildings };
  }
  for (const [building, count] of Object.entries(parsed.buildings)) {
    if (count > 0 && (!DATA.entries[building] || DATA.entries[building].kind !== 'building')) {
      addIssue({ check: 'engineBuilding', building, count });
    }
  }

  // The planner has no district entry model; districts are checked against the
  // case setup only and reported as engine facts.
  const declaredDistricts = Object.hasOwn(setup, 'districts') ? normalizeCounts(setup.districts) : null;
  if (declaredDistricts) {
    for (const [district, declared] of Object.entries(declaredDistricts)) {
      const engine = parsed.districts[district] ?? 0;
      const ok = engine === declared;
      setupCheck(setupRows, 'districts', declared, engine, ok, { district });
      if (!ok) addIssue({ check: 'district', district, declared, engine });
    }
    for (const [district, engine] of Object.entries(parsed.districts)) {
      if (engine > 0 && !Object.hasOwn(declaredDistricts, district)) {
        addIssue({ check: 'district', district, declared: 0, engine });
        setupCheck(setupRows, 'districts', 0, engine, false, { district });
      }
    }
  }

  const declaredDesignation = declaredList(setup.designation);
  if (declaredDesignation) {
    for (const designation of declaredDesignation) {
      const ok = parsed.designations.includes(designation);
      setupCheck(setupRows, 'designation', designation, parsed.designations, ok);
      if (!ok) addIssue({ check: 'designation', declared: designation, engine: parsed.designations });
    }
    for (const designation of parsed.designations) {
      if (!declaredDesignation.includes(designation)) {
        addIssue({ check: 'designation', declared: declaredDesignation, engine: designation });
        setupCheck(setupRows, 'designation', declaredDesignation, designation, false);
      }
    }
  }

  const declaredClass = declaredList(setup.class ?? setup.planetClass);
  if (declaredClass) {
    for (const planetClass of declaredClass) {
      const ok = parsed.classes.includes(planetClass);
      setupCheck(setupRows, 'class', planetClass, parsed.classes, ok);
      if (!ok) addIssue({ check: 'class', declared: planetClass, engine: parsed.classes });
    }
  }

  if (setup.size !== undefined) {
    const declaredSize = numberOrNull(setup.size);
    const engineSize = numberOrNull(parsed.values.planet_size);
    const ok = declaredSize !== null && engineSize !== null && declaredSize === engineSize;
    setupCheck(setupRows, 'size', declaredSize, engineSize, ok);
    if (!ok) addIssue({ check: 'size', declared: declaredSize, engine: engineSize });
  }

  const declaredModifiers = declaredList(setup.modifiers);
  if (declaredModifiers) {
    for (const modifier of declaredModifiers) {
      const ok = parsed.modifiers.includes(modifier);
      setupCheck(setupRows, 'modifiers', modifier, parsed.modifiers, ok, { modifier });
      if (!ok) addIssue({ check: 'modifier', declared: modifier, engine: parsed.modifiers });
    }
    for (const modifier of parsed.modifiers) {
      if (!declaredModifiers.includes(modifier)) {
        addIssue({ check: 'modifier', declared: declaredModifiers, engine: modifier });
        setupCheck(setupRows, 'modifiers', declaredModifiers, modifier, false, { modifier });
      }
    }
  }

  const declaredDeposits = declaredList(setup.deposits);
  const engineDeposits = numberOrNull(parsed.values.num_deposits);
  if (declaredDeposits) {
    const ok = engineDeposits !== null && engineDeposits === declaredDeposits.length;
    setupCheck(setupRows, 'deposits', declaredDeposits.length, engineDeposits, ok);
    if (!ok) addIssue({ check: 'deposits', declared: declaredDeposits.length, engine: engineDeposits });
  }

  const declaredPops = declaredPopTotal(setup);
  const enginePops = enginePopTotal(parsed);
  if (declaredPops !== null) {
    const ok = enginePops !== null && Math.abs(enginePops - declaredPops) < 1e-6;
    setupCheck(setupRows, 'pops', declaredPops, enginePops, ok);
    if (!ok) addIssue({ check: 'pops', declared: declaredPops, engine: enginePops });
  }

  const independent = independentJobs && independentBuildings;
  const economy = Economy.calculate(build);

  const engineBuildingCount = Object.values(parsed.buildings).reduce((sum, count) => sum + count, 0);
  const engineDistrictCount = Object.values(parsed.districts).reduce((sum, count) => sum + count, 0);
  if (numberOrNull(parsed.values.num_buildings) !== null && parsed.buildingsPresentOnly.length === 0
      && parsed.values.num_buildings !== engineBuildingCount) {
    addIssue({ check: 'probe', marker: 'buildingTotal', logged: parsed.values.num_buildings, sum: engineBuildingCount });
  }
  if (numberOrNull(parsed.values.num_districts) !== null && parsed.districtsPresentOnly.length === 0
      && parsed.values.num_districts !== engineDistrictCount) {
    addIssue({ check: 'probe', marker: 'districtTotal', logged: parsed.values.num_districts, sum: engineDistrictCount });
  }

  const plannerNet = economy.net || {};
  const resourceRows = [];
  const resources = [...new Set([...PROBE_RESOURCES, ...Object.keys(plannerNet)])].sort();
  for (const resource of resources) {
    const plannerNetValue = round(Number(plannerNet[resource] ?? 0));
    const instrumented = PROBE_RESOURCES.includes(resource);
    const passed = parsed.resource.balance[resource] || [];
    const bracket = instrumented ? bracketFromTiers(passed, PROBE_LADDERS.balance) : null;
    const within = instrumented ? bracketContains(plannerNetValue, bracket) : null;
    const row = {
      kind: 'resource',
      resource,
      plannerNet: plannerNetValue,
      engineBalanceRange: bracket ? bracketReport(bracket) : null,
      enginePassedThresholds: passed.slice().sort((a, b) => a - b),
      within,
      independent,
      derived: !independent,
    };
    resourceRows.push(row);
    if (instrumented && independent && !within) {
      addIssue({
        check: 'resource',
        resource,
        plannerNet: plannerNetValue,
        engineMin: bracket.lower,
        engineMax: bracket.upper,
      });
    }
  }

  const plannerJobLocal = {};
  for (const row of economy.jobs || []) {
    const ledger = Economy.ledger(row, build);
    for (const group of [ledger.produces?.stats, ledger.upkeep?.stats, ledger.planet]) {
      for (const stat of group || []) {
        if (!stat.key) continue;
        plannerJobLocal[stat.key] = round((plannerJobLocal[stat.key] || 0) + Number(stat.total || 0));
      }
    }
  }
  const engineStats = {
    planet_size: numberOrNull(parsed.values.planet_size),
    free_housing: numberOrNull(parsed.values.free_housing),
    num_housing: numberOrNull(parsed.values.num_housing),
    total_amenities: numberOrNull(parsed.values.total_amenities),
    free_amenities: numberOrNull(parsed.values.free_amenities),
    free_jobs: numberOrNull(parsed.values.free_jobs),
    num_unemployed: numberOrNull(parsed.values.num_unemployed),
    planet_stability: numberOrNull(parsed.values.planet_stability),
    planet_crime: numberOrNull(parsed.values.planet_crime),
    planet_devastation: numberOrNull(parsed.values.planet_devastation),
    num_modifiers: numberOrNull(parsed.values.num_modifiers),
    num_deposits: numberOrNull(parsed.values.num_deposits),
    total_pops: enginePops,
    num_buildings: numberOrNull(parsed.values.num_buildings),
    num_districts: numberOrNull(parsed.values.num_districts),
  };
  const plannerStatMap = {
    total_amenities: plannerJobLocal.planet_amenities_add ?? 0,
    planet_stability: plannerJobLocal.planet_stability_add ?? 0,
    planet_crime: (plannerJobLocal.planet_crime_add ?? 0) + (plannerJobLocal.planet_crime_no_happiness_add ?? 0),
    num_housing: plannerJobLocal.planet_housing_add ?? 0,
  };

  const planRows = (economy.jobs || []).map(row => ({
    kind: 'job',
    id: row.id,
    variant: row.variant || '',
    pops: row.pops,
    enginePops: parsed.jobs[row.id] ?? (parsed.jobsPresent[row.id] ? null : 0),
    declaredPops: declaredJobs ? (declaredJobs[row.id] ?? 0) : null,
    derived: !independentJobs,
  }));

  const report = {
    ok: issues.length === 0,
    caseId: caseDef?.id || options.caseId || null,
    planet: parsed,
    independent,
    setupChecks: setupRows,
    plannerInput: {
      basis: independent ? 'case planet block' : 'engine job/building counts',
      independent,
      derivedJobs: !independentJobs,
      derivedBuildings: !independentBuildings,
      build,
    },
    planner: {
      net: Object.fromEntries(Object.entries(plannerNet).map(([key, value]) => [key, round(value)])),
      jobs: planRows,
      jobLocal: plannerJobLocal,
    },
    engine: {
      jobs: parsed.jobs,
      jobsPresent: parsed.jobsPresent,
      buildings: parsed.buildings,
      districts: parsed.districts,
      modifiers: parsed.modifiers,
      designations: parsed.designations,
      classes: parsed.classes,
      popGroups: parsed.popGroups,
      stats: engineStats,
      resource: parsed.resource,
    },
    planetStats: {
      comparable: false,
      note: 'Engine planet totals include colony base, buildings, districts, designation and pop effects; the planner sums job-local additions only. Reported side by side, not compared.',
      engine: engineStats,
      plannerJobLocal: plannerJobLocal,
      plannerMapped: plannerStatMap,
    },
    rows: resourceRows,
    issues,
  };
  return report;
}

if (require.main === module) {
  const file = process.argv[2];
  if (!file) {
    console.error('Usage: node compare_planet.js <probe-log-or-game-log> [case.json]');
    process.exit(2);
  }
  const parsed = parsePlanetLog(fs.readFileSync(file, 'utf8'));
  const options = process.argv[3]
    ? { caseDef: JSON.parse(fs.readFileSync(path.resolve(process.argv[3]), 'utf8')) }
    : {};
  const report = comparePlanet(parsed, options);
  console.log(JSON.stringify(report, null, 2));
  process.exitCode = report.ok ? 0 : 1;
}

module.exports = {
  parsePlanetLog,
  comparePlanet,
  bracketFromTiers,
  bracketContains,
  PROBE_LADDERS,
  PROBE_RESOURCES,
};
