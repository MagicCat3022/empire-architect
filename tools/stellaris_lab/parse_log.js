'use strict';

const fs = require('node:fs');
const path = require('node:path');

// Parser for the LAB_* lines the lab mod writes to game.log. Every game.log line
// carries an engine prefix, so the parser looks for LAB_ anywhere in the line.
// Records after the marker are pipe-delimited, e.g. LAB_JOB|Planet Name|bureaucrat|100.
// Case files wrap their records in LAB_CASE_BEGIN|<id> ... LAB_CASE_END|<id>.
// The engine prefixes localized text with a backslash, e.g. LAB_PLANET|\A02.
function engineText(value) {
  return String(value ?? '').replace(/^\\/, '');
}

function parseLog(text) {
  const parsed = {
    started: false,
    done: false,
    hook: false,
    applied: false,
    caseId: null,
    caseBegun: false,
    caseComplete: false,
    country: null,
    picks: {},
    planets: {},
    planetOrder: [],
    refPlanet: null,
    swaps: {},
    ascension: { potential: {}, possible: {}, perks: [], perksQueried: null },
    dlc: {},
    dlcQueried: null,
    resources: {},
    countryJobs: {},
    lineCount: 0,
  };

  const planetOf = name => {
    if (!parsed.planets[name]) {
      parsed.planets[name] = { name, popgroups: [], jobs: {}, jobsPresent: {}, popjobs: [] };
      parsed.planetOrder.push(name);
    }
    return parsed.planets[name];
  };

  for (const raw of String(text).split(/\r?\n/)) {
    const at = raw.indexOf('LAB_');
    if (at < 0) continue;
    const parts = raw.slice(at).trim().split('|').map(part => part.trim());
    const marker = parts[0];
    const a = parts.slice(1);
    parsed.lineCount += 1;
    switch (marker) {
      case 'LAB_HOOK':
        parsed.hook = true;
        break;
      case 'LAB_START':
        parsed.started = true;
        break;
      case 'LAB_CASE_BEGIN':
        parsed.caseId = a[0] || null;
        parsed.caseBegun = true;
        parsed.started = true;
        break;
      case 'LAB_CASE_END':
        if (parsed.caseId && a[0] && a[0] !== parsed.caseId) {
          parsed.caseMismatch = { begun: parsed.caseId, ended: a[0] };
        }
        parsed.caseComplete = !a[0] || !parsed.caseId || a[0] === parsed.caseId;
        if (a[0] && !parsed.caseId) parsed.caseId = a[0];
        parsed.done = true;
        break;
      case 'LAB_COUNTRY':
        parsed.country = {
          name: engineText(a[0]),
          species: engineText(a[1]),
          class: engineText(a[2]).toUpperCase(),
          government: engineText(a[3]),
          origin: engineText(a[4]),
        };
        break;
      case 'LAB_APPLY':
        break;
      case 'LAB_PICK':
        if (a[1]) parsed.picks[a[1]] = { kind: a[0] || '', value: a[2] || '' };
        break;
      case 'LAB_APPLIED':
        parsed.applied = true;
        break;
      case 'LAB_PLANET':
        if (a[0]) planetOf(engineText(a[0]));
        break;
      case 'LAB_PLANET_BEGIN':
        if (a[0]) parsed.refPlanet = engineText(a[0]);
        break;
      case 'LAB_POPGROUP':
        if (a[0]) {
          planetOf(engineText(a[0])).popgroups.push({ species: engineText(a[1]), pops: Number(engineText(a[2])) });
        }
        break;
      case 'LAB_JOB_PRESENT':
        if (a[0] && a[1]) planetOf(a[0]).jobsPresent[a[1]] = true;
        break;
      case 'LAB_JOB':
        if (a[0] && a[1]) {
          const planet = planetOf(a[0]);
          if (a[2] !== undefined && a[2] !== '' && Number.isFinite(Number(a[2]))) {
            planet.jobs[a[1]] = Number(a[2]);
            if (Number(a[2]) !== 0) planet.jobsPresent[a[1]] = true;
          }
        }
        break;
      case 'LAB_COUNTRY_JOB':
        if (a[0] && a[1] !== undefined && a[1] !== '' && Number.isFinite(Number(a[1]))) {
          parsed.countryJobs[a[0]] = Number(a[1]);
        }
        break;
      case 'LAB_POPJOB':
        if (a[0] && a[1]) {
          planetOf(engineText(a[0])).popjobs.push({
            job: a[1],
            species: engineText(a[2]),
            groupPops: Number(engineText(a[3])),
          });
        }
        break;
      case 'LAB_SWAP':
        if (a[0] && a[1] && a[2]) {
          const byPlanet = parsed.swaps[a[0]] || (parsed.swaps[a[0]] = {});
          const list = byPlanet[a[1]] || (byPlanet[a[1]] = []);
          if (!list.includes(a[2])) list.push(a[2]);
        }
        break;
      case 'LAB_ASCENSION_POTENTIAL':
      case 'LAB_ASCENSION_POSSIBLE':
        if (a[0] && a[1]) {
          const kind = marker === 'LAB_ASCENSION_POTENTIAL' ? 'potential' : 'possible';
          const byPerk = parsed.ascension[kind][a[0]] || (parsed.ascension[kind][a[0]] = {});
          byPerk[a[1]] = a[2] === 'yes';
        }
        break;
      case 'LAB_ASCENSION_PERK':
        if (a[0] && !parsed.ascension.perks.includes(a[0])) parsed.ascension.perks.push(a[0]);
        break;
      case 'LAB_ASCENSION_PERKS_QUERIED':
        parsed.ascension.perksQueried = Number(a[0]);
        break;
      case 'LAB_DLC':
        if (a[0]) parsed.dlc[a[0]] = a[1] === 'yes';
        break;
      case 'LAB_DLC_QUERIED':
        parsed.dlcQueried = Number(a[0]);
        break;
      case 'LAB_RESOURCE':
        if (a[0]) {
          parsed.resources[a[0]] = { produce: Number(a[1]), income: Number(a[2]) };
        }
        break;
      case 'LAB_DONE':
        parsed.done = true;
        break;
      default:
        break;
    }
  }
  return parsed;
}

function markerOfLine(raw) {
  const at = raw.indexOf('LAB_');
  if (at < 0) return null;
  const parts = raw.slice(at).trim().split('|').map(part => part.trim());
  return { marker: parts[0], args: parts.slice(1) };
}

// Split a full game.log into the lines of each case block. BEGIN opens a case and
// END with the same id closes it; everything between belongs to that case.
function splitCases(text) {
  const lines = String(text).split(/\r?\n/);
  const preambleLines = [];
  const cases = [];
  const errors = [];
  let current = null;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const parsedMarker = markerOfLine(line);
    if (!parsedMarker) {
      if (current) current.lines.push(line);
      else preambleLines.push(line);
      continue;
    }
    const { marker, args } = parsedMarker;
    if (marker === 'LAB_CASE_BEGIN') {
      const id = args[0] || '';
      if (current) {
        errors.push({ line: i + 1, message: `LAB_CASE_BEGIN|${id} while case ${current.id || '(none)'} is still open` });
        current.complete = false;
        current.endLine = i;
        current.text = current.lines.join('\n');
        cases.push(current);
      }
      current = { id, startLine: i + 1, endLine: null, lines: [line], complete: false };
      if (!id) errors.push({ line: i + 1, message: 'LAB_CASE_BEGIN without an id' });
      continue;
    }
    if (marker === 'LAB_CASE_END') {
      const id = args[0] || '';
      if (!current) {
        errors.push({ line: i + 1, message: `LAB_CASE_END|${id} without an open case` });
        continue;
      }
      current.lines.push(line);
      if (id && current.id && id !== current.id) {
        errors.push({ line: i + 1, message: `LAB_CASE_END|${id} closes open case ${current.id}` });
      } else {
        current.complete = true;
      }
      current.endLine = i + 1;
      if (!id) errors.push({ line: i + 1, message: 'LAB_CASE_END without an id' });
      current.text = current.lines.join('\n');
      cases.push(current);
      current = null;
      continue;
    }
    if (current) current.lines.push(line);
    else preambleLines.push(line);
  }
  if (current) {
    errors.push({ line: lines.length, message: `case ${current.id || '(none)'} has no LAB_CASE_END` });
    current.endLine = lines.length;
    current.text = current.lines.join('\n');
    cases.push(current);
  }
  return { preamble: preambleLines.join('\n'), cases, errors };
}

function buildFixture(a, b, c) {
  let caseId;
  let parsed;
  let meta;
  if (typeof a === 'string') {
    caseId = a;
    parsed = b;
    meta = c || {};
  } else if (a && typeof a === 'object' && a.parsed) {
    parsed = a.parsed;
    meta = b || {};
    caseId = a.id || a.caseId || parsed.caseId || '';
  } else {
    parsed = a || {};
    meta = b || {};
    caseId = parsed.caseId || meta.caseId || '';
  }
  return {
    caseId: caseId || parsed.caseId || '',
    save: meta.save || parsed.save || '',
    gameVersion: meta.gameVersion || '',
    modListHash: meta.modListHash || '',
    dlc: {
      table: parsed.dlc || {},
      queried: parsed.dlcQueried ?? null,
      note: meta.dlcNote || 'no-DLC game',
      source: 'LAB_DLC (host_has_dlc)',
    },
    parsed,
  };
}

function writeFixtures(options = {}) {
  const {
    logText = '',
    meta = {},
    fixturesRoot = path.join(__dirname, 'fixtures'),
    outDir = null,
    casesPath = null,
    caseIds = null,
  } = options;
  let save = options.save || '';
  const errors = [];
  const written = [];
  const missing = [];
  let expectedIds = null;
  if (casesPath) {
    try {
      const caseData = JSON.parse(fs.readFileSync(casesPath, 'utf8'));
      if (Array.isArray(caseData.cases)) expectedIds = caseData.cases.map(item => item.id);
      if (!save && caseData.save) save = caseData.save;
    } catch (error) {
      errors.push(`cannot read cases file ${casesPath}: ${error.message}`);
      return { ok: false, written, missing, errors };
    }
  }
  if (Array.isArray(caseIds) && caseIds.length) expectedIds = caseIds;
  const split = splitCases(logText);
  for (const item of split.errors) errors.push(`line ${item.line}: ${item.message}`);
  const targetDir = outDir || path.join(fixturesRoot, save || '');
  if (!outDir && !save) errors.push('save key is required when outDir is not supplied');
  const seen = new Set();
  for (const entry of split.cases) {
    if (!entry.complete) {
      errors.push(`case ${entry.id || '(none)'} is incomplete`);
      continue;
    }
    if (expectedIds && !expectedIds.includes(entry.id)) continue;
    if (!entry.id) {
      errors.push('case without an id cannot be written');
      continue;
    }
    if (seen.has(entry.id)) {
      errors.push(`duplicate complete case id ${entry.id}`);
      continue;
    }
    seen.add(entry.id);
    const parsed = parseLog(entry.text);
    if (!parsed.caseComplete) errors.push(`case ${entry.id} markers are incomplete`);
    const fixture = buildFixture(entry.id, parsed, { ...meta, save: save || meta.save || '' });
    fs.mkdirSync(targetDir, { recursive: true });
    const file = path.join(targetDir, `${entry.id}.json`);
    fs.writeFileSync(file, `${JSON.stringify(fixture, null, 2)}\n`, 'utf8');
    written.push(file);
  }
  if (expectedIds) {
    for (const id of expectedIds) if (!seen.has(id)) missing.push(id);
    for (const id of missing) errors.push(`missing fixture for case ${id}`);
  }
  return { ok: errors.length === 0, written, missing, errors, outDir: targetDir };
}

function jobCounts(parsed) {
  const counts = {};
  if (parsed.countryJobs && Object.keys(parsed.countryJobs).length) {
    for (const [job, pops] of Object.entries(parsed.countryJobs)) {
      if (pops) counts[job] = pops;
    }
    return counts;
  }
  for (const name of parsed.planetOrder) {
    for (const [job, pops] of Object.entries(parsed.planets[name].jobs)) {
      if (!pops) continue;
      counts[job] = (counts[job] || 0) + pops;
    }
  }
  return counts;
}

function variantWeight(entry) {
  const raw = entry?.script?.find(row => row[0] === 'weight')?.[2];
  const num = Number(raw);
  return Number.isFinite(num) ? num : 0;
}

// Engine swap resolution from the mod's trigger probes: highest true weight,
// first in DATA order on a tie (pop_jobs 00_README.txt).
function resolveActiveVariant(parsed, DATA, planet, base) {
  const trueVariants = new Set(parsed.swaps?.[planet]?.[base] || []);
  if (!trueVariants.size) return null;
  let best = null;
  let bestWeight = -Infinity;
  for (const entry of Object.values(DATA.entries)) {
    if (entry.kind !== 'variant' || entry.base !== base) continue;
    if (!trueVariants.has(entry.id)) continue;
    const weight = variantWeight(entry);
    if (weight > bestWeight) {
      best = entry.id;
      bestWeight = weight;
    }
  }
  return best;
}

function parseArgs(argv) {
  const args = { log: null, save: '', meta: null, cases: null, out: null, fixturesRoot: null, gameVersion: '', modListHash: '', dlcNote: '' };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--log') args.log = argv[++i];
    else if (arg === '--save') args.save = argv[++i];
    else if (arg === '--meta') args.meta = argv[++i];
    else if (arg === '--cases') args.cases = argv[++i];
    else if (arg === '--out') args.out = argv[++i];
    else if (arg === '--fixtures-root') args.fixturesRoot = argv[++i];
    else if (arg === '--game-version') args.gameVersion = argv[++i];
    else if (arg === '--mod-list-hash') args.modListHash = argv[++i];
    else if (arg === '--dlc-note') args.dlcNote = argv[++i];
    else if (arg === '--help') args.help = true;
    else if (!args.log && !arg.startsWith('--')) args.log = arg;
    else throw new Error(`unknown argument: ${arg}`);
  }
  return args;
}

function main(argv = process.argv.slice(2)) {
  const args = parseArgs(argv);
  if (args.help) {
    console.log('Usage: node parse_log.js --log <game.log> [--save <saveKey>] [--meta <meta.json>] [--cases <cases.json>] [--out <dir>] [--fixtures-root <dir>]');
    return 0;
  }
  if (!args.log) throw new Error('--log <game.log> is required');
  const meta = args.meta ? JSON.parse(fs.readFileSync(args.meta, 'utf8')) : {};
  if (args.gameVersion) meta.gameVersion = args.gameVersion;
  if (args.modListHash) meta.modListHash = args.modListHash;
  if (args.dlcNote) meta.dlcNote = args.dlcNote;
  const result = writeFixtures({
    logText: fs.readFileSync(args.log, 'utf8'),
    save: args.save || meta.save || '',
    meta,
    fixturesRoot: args.fixturesRoot || path.join(__dirname, 'fixtures'),
    outDir: args.out,
    casesPath: args.cases,
  });
  console.log(JSON.stringify(result, null, 2));
  return result.ok ? 0 : 1;
}

module.exports = {
  parseLog, splitCases, buildFixture, writeFixtures, jobCounts, resolveActiveVariant, main,
};

if (require.main === module) {
  try { process.exitCode = main(); } catch (error) { console.error(error.message); process.exitCode = 1; }
}
