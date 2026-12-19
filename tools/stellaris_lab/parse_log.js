'use strict';

// Parser for the LAB_* lines the lab mod writes to game.log. Every game.log line
// carries an engine prefix, so the parser looks for LAB_ anywhere in the line.
// Records after the marker are pipe-delimited, e.g. LAB_JOB|Planet Name|bureaucrat|100.
function parseLog(text) {
  const parsed = {
    started: false,
    done: false,
    hook: false,
    applied: false,
    country: null,
    picks: {},
    planets: {},
    planetOrder: [],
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
      case 'LAB_COUNTRY':
        parsed.country = {
          name: a[0] || '',
          species: a[1] || '',
          class: (a[2] || '').toUpperCase(),
          government: a[3] || '',
          origin: a[4] || '',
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
        if (a[0]) planetOf(a[0]);
        break;
      case 'LAB_POPGROUP':
        if (a[0]) {
          planetOf(a[0]).popgroups.push({ species: a[1] || '', pops: Number(a[2]) });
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
          planetOf(a[0]).popjobs.push({
            job: a[1],
            species: a[2] || '',
            groupPops: Number(a[3]),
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

module.exports = { parseLog, jobCounts, resolveActiveVariant };
