// The colony on the Planet screen: which jobs an empire's pops can work, the places its buildings
// give them, what the planet is short of and which workers close the gap.
import { Rules } from './rules.js';
import { Traits } from './traits.js';
import { Economy } from './economy.js';

const WORKFORCE_STEP = 100;

// The game fills these by itself from what happens to a pop, so a player never staffs them.
const ASSIGNED = new Set(['purge', 'compound_purge', 'assimilation', 'criminal', 'deviant_drone', 'corrupt_drone',
  'bio_trophy_unemployment', 'slave_unemployment', 'cruise_passenger_unemployment']);

const STRATA = [
  ['ruler', 'Elites'], ['specialist', 'Specialists'], ['worker', 'Workers'], ['complex_drone', 'Complex Drones'],
  ['simple_drone', 'Simple Drones'], ['maintenance_drone', 'Maintenance Drones'], ['bio_trophy', 'Bio-Trophies'],
  ['civilian', 'Civilians'],
];

const field = (script, key) => script.find(([k]) => k === key)?.[2];
const category = id => field(DATA.entries[id]?.script || [], 'category');
function stratum(id) {
  const at = STRATA.findIndex(([key]) => key === category(id));
  return at < 0 ? { order: STRATA.length, name: 'Other' } : { order: at, name: STRATA[at][1] };
}
const assignedByGame = id => ASSIGNED.has(category(id));

// Who works the job being tested: a full citizen of the founder species, not enslaved, on an
// ordinary colony with no planet modifier. A Bio-Trophy job is tested for a Bio-Trophy.
function popFacts(build, id) {
  const trophy = category(id) === 'bio_trophy';
  const robot = !trophy && DATA.speciesClasses?.find(cls => cls.id === build.species)?.archetype === 'MACHINE';
  const traits = new Set(trophy ? [] : Traits.active(build));
  const citizenship = trophy ? 'citizenship_organic_trophy' : 'citizenship_full';
  const ethics = new Set(build.ethics.map(ethic => ethic.replace('fanatic_', '')));
  return leaf => {
    const value = leaf.value;
    const typeOf = () => Array.isArray(value) ? field(value, 'type') : value;
    // Pops hold the plain form of an ethic, and any pop of the empire can hold the empire's.
    if (leaf.key === 'ethics' && leaf.scopeCtx?.scope === 'the pop') return ethics.has(value) ? true : null;
    if (leaf.key === 'scripted_trigger') return value === 'not enslaved' ? true : value === 'enslaved' ? false : null;
    switch (leaf.key) {
      case 'is_sapient': case 'has_planet': return true;
      case 'is_being_purged': case 'is_being_assimilated': case 'is_unemployed': case 'is_enslaved':
      case 'has_purge_type': case 'has_modifier': return false;
      case 'is_pop_category': return trophy ? value === 'bio_trophy' : false;
      case 'is_robotic': case 'is_robot_pop': return robot;
      case 'traits': return traits.has(value);
      case 'has_citizenship_type': return typeOf() === citizenship;
      case 'has_military_service_type': return false;
      // No galactic resolution is passed on an ordinary colony.
      case 'has_global_flag': return String(value).startsWith('galactic_community_resolution') ? false : null;
      case 'is_same_species': return value === 'owner' ? true : null;
      case 'is_planet_class': return value === 'pc_cosmogenesis_world' ? false : null;
      default: return null;
    }
  };
}

// A pop's own ethic is not the empire's, so its answer comes from the pop.
const ofPop = leaf => leaf.key === 'ethics' && leaf.scopeCtx?.scope === 'the pop';
const judge = (tree, facts) => Economy.judge(tree, facts, ofPop);
const all = values => values.includes(false) ? false : values.includes(null) ? null : true;

// What an unmet or undecided condition asks for, in words: 'Needs X' or 'Remove X'.
function asks(node, facts, wanted, out) {
  if (node.type === 'leaf') {
    const value = judge(node, facts);
    if (value !== null && value === wanted) return;
    const entry = DATA.entries[node.value];
    const text = String(node.text || '').replace(/\.+$/, '');
    // Whether the leaf's statement has to hold, its negation being part of the leaf or of its group.
    if (entry) out.add(wanted === !node.invert ? `Needs ${entry.name}` : `Remove ${entry.name}`);
    else if (text) out.add(`Needs ${wanted ? text : `not ${text}`}`);
    return;
  }
  if (node.op === 'if') {
    for (const { when, then } of node.branches) {
      if (when && judge(when, facts) === false) continue;
      asks(then, facts, wanted, out);
      return;
    }
    return;
  }
  const flipped = node.op === 'nor' || node.op === 'nand';
  const want = flipped ? !wanted : wanted;
  const items = node.items.filter(item => judge(item, facts) !== want);
  // Any one of the choices of a failed 'or' does it, so they read as one requirement.
  if (want && node.op === 'or' && items.length > 1) {
    const choices = new Set();
    for (const item of items) {
      const part = new Set();
      asks(item, facts, want, part);
      if (part.size) choices.add([...part].join(' and '));
    }
    if (choices.size) out.add([...choices].reduce((said, choice) => `${said} or ${choice.replace(/^Needs /, '')}`));
    return;
  }
  for (const item of items) asks(item, facts, want, out);
}

function blocks(id) {
  return (DATA.entries[id]?.script || []).filter(([key]) => key === 'possible' || key === 'possible_pre_triggers')
    .map(([, , block]) => block);
}

// The words of every slavery type the condition names.
const slaveryTypes = node => node.key === 'has_slavery_type' ? [String(node.text).replace(/\.+$/, '')] : [
  ...(node.items || []), ...(node.branches || []).flatMap(({ when, then }) => when ? [when, then] : [then]),
].flatMap(slaveryTypes);
const worded = need => need.replace(/^Needs enslaved$/, 'Needs an enslaved pop').replace(/^Needs has /, 'Needs ');

// Gestalt pops work drone jobs and other pops work the rest, whatever a job's own conditions say.
const DRONES = new Set(['complex_drone', 'simple_drone', 'maintenance_drone']);
const STANDARD = new Set(['ruler', 'specialist', 'worker']);
function caste(id, build) {
  const kind = category(id);
  if (!DRONES.has(kind) && !STANDARD.has(kind)) return '';
  const gestalt = Rules.test([['is_gestalt', '=', 'yes']], build);
  if (DRONES.has(kind) && gestalt === false) return 'Needs Gestalt Consciousness';
  if (STANDARD.has(kind) && gestalt === true) return 'Remove Gestalt Consciousness';
  return '';
}

// The colony modifier a job needs: every building that gives the job stands only on a colony of
// one type, such as a Resort World. The planner plans an ordinary colony.
let bound = null;
function colonyType(id) {
  if (!bound) {
    const types = new Map();
    const visit = (rows, type) => {
      for (const [key,, value] of rows) {
        const job = /^job_(\w+)_add$/.exec(key)?.[1];
        if (job) types.set(job, (types.get(job) || new Set()).add(type));
        if (Array.isArray(value)) visit(value, type);
      }
    };
    for (const entry of Object.values(DATA.entries)) {
      if (entry.kind !== 'building') continue;
      const potential = entry.script.find(([key]) => key === 'potential')?.[2] || [];
      visit(entry.script, potential.find(([key,, value]) => key === 'has_modifier' && value.endsWith('_colony'))?.[2] || '');
    }
    bound = new Map([...types].filter(([, found]) => found.size === 1 && !found.has('')).map(([job, found]) => [job, [...found][0]]));
  }
  return bound.get(id);
}

// Whether the empire's pops can work a job: 'yes', 'no', 'setting' when only a slavery type the
// planner does not hold stands in the way, or 'unknown' when a condition cannot be decided.
// `needs` words what is missing.
function availability(id, build) {
  const other = caste(id, build);
  if (other) return { state: 'no', needs: [other] };
  const type = colonyType(id);
  if (type) {
    const name = Economy.describe([['has_modifier', '=', type]], build).replace(/^Modifier: /, '');
    return { state: 'no', needs: [`Needs a ${name} colony`] };
  }
  const facts = popFacts(build, id);
  const trees = blocks(id).map(block => Rules.conditions(block, build, '', { scope: 'the pop', rootScope: 'the pop', lines: true }));
  const values = trees.map(tree => judge(tree, facts));
  const value = all(values);
  const needs = new Set();
  if (value !== true) for (const [i, tree] of trees.entries()) if (values[i] !== true) asks(tree, facts, true, needs);
  const state = value === true ? 'yes' : value === false ? 'no' : 'unknown';
  const types = value === true ? [] : [...new Set(trees.flatMap(slaveryTypes))];
  if (types.length) {
    // A job only a slave of some slavery type works depends on a setting of that pop.
    const lenient = leaf => ['has_citizenship_type', 'is_enslaved', 'scripted_trigger'].includes(leaf.key) ? null : facts(leaf);
    const without = leaf => leaf.key === 'has_slavery_type' ? false : lenient(leaf);
    if (all(trees.map(tree => judge(tree, without))) === false && all(trees.map(tree => judge(tree, lenient))) !== false) {
      return { state: 'setting', needs: [`Needs ${types.join(' or ')}`] };
    }
  }
  return { state, needs: [...needs].map(worded) };
}

// The jobs of the build, one row for each job the empire's pops work. A hive's Clerks and
// Entertainers are one row of Logistic Drones.
function rows(build) {
  const found = new Map();
  for (const [key, count] of Object.entries(build.jobs)) {
    const id = Economy.resolveJob(key, build);
    if (!found.has(id)) found.set(id, { id, keys: [], count: 0 });
    const row = found.get(id);
    row.keys.push(key);
    row.count += count;
  }
  return [...found.values()];
}

function setCount(build, id, count) {
  const keys = rows(build).find(row => row.id === id)?.keys || [];
  const [kept = id, ...rest] = keys;
  for (const key of rest) delete build.jobs[key];
  build.jobs[kept] = count;
}

function removeJob(build, id) {
  for (const key of rows(build).find(row => row.id === id)?.keys || []) delete build.jobs[key];
}

// The build as the colony counts it: a job the empire cannot work counts nothing.
function counted(build) {
  const blocked = rows(build).filter(row => !DATA.entries[row.id] || availability(row.id, build).state === 'no');
  if (!blocked.length) return build;
  const jobs = { ...build.jobs };
  for (const row of blocked) for (const key of row.keys) delete jobs[key];
  return { ...build, jobs };
}

// The colony's balance leaves out what the empire gets without it.
function colonyOnly(result) {
  for (const [resource, value] of Object.entries(result.empire)) result.net[resource] -= value;
  return result;
}
const calculate = build => colonyOnly(Economy.calculate(counted(build)));

// What a job gives besides resources, the same modifier added up.
function locals(row) {
  const sums = {};
  for (const {key, value} of row?.local || []) if (Number.isFinite(Number(value))) sums[key] = (sums[key] || 0) + Number(value);
  return sums;
}
function difference(after, before) {
  const changed = {};
  for (const key of Object.keys({ ...after, ...before })) {
    const value = (after[key] || 0) - (before[key] || 0);
    if (Math.abs(value) > EPS) changed[key] = value;
  }
  return changed;
}

// What one more job of workforce changes in this colony: `net` the balance, `local` what the
// job's row gives besides resources. `before` is the colony's calculation as it is.
function added(build, id, before = calculate(build)) {
  const next = { ...build, jobs: { ...build.jobs } };
  setCount(next, id, (rows(build).find(row => row.id === id)?.count || 0) + WORKFORCE_STEP);
  const after = calculate(next);
  const row = after.jobs.find(job => job.id === id);
  const local = difference(locals(row), locals(before.jobs.find(job => job.id === id)));
  return { row, net: difference(after.net, before.net), local };
}

// A calculation's condition in the player's words: 'Modifier: X' reads 'the X modifier'.
// A name ends where the next condition of the sentence starts.
const headed = head => new RegExp(`${head}(.+?)(?= or | and |\\)|$)`, 'g');
const CONDITION_HEADS = [
  [headed('Without modifier: '), 'no ', ' modifier'],
  [headed('Modifier: '), 'the ', ' modifier'],
  [headed('Without ascension perk: '), 'no ', ' perk'],
  [headed('Ascension perk: '), 'the ', ' perk'],
  [headed('Planetary feature: '), 'the ', ' feature'],
  [headed('Active edict: '), 'the ', ' edict'],
  [headed('Zone: '), 'the ', ' zone'],
  [headed('Planet type: '), 'a ', ''],
];
function conditionWords(text) {
  let words = String(text);
  for (const [head, before, after] of CONDITION_HEADS) words = words.replace(head, `${before}$1${after}`);
  return words.replace(/Policy: [^()]+ \(([^()]+)\)/g, 'the $1 policy')
    .replace(/has a special story event/g, 'a special story event')
    .replace(/does not have a special story event/g, 'no special story event')
    .replace(/has a special planet condition/g, 'a special planet condition');
}

// The workforce places each job has from buildings and other picks. `perPop` are places that
// grow with the population, which the planner does not count.
function places(result) {
  const found = new Map();
  for (const slot of result.slots) {
    if (!found.has(slot.job)) found.set(slot.job, { count: 0, from: [] });
    const job = found.get(slot.job);
    if (!slot.perPop) job.count += slot.value;
    job.from.push(slot);
  }
  return found;
}

const EPS = 1e-9;
// `floor` holds what is already used and need not be paid for.
const shortages = (net, floor = {}) => Object.entries(net).map(([resource, value]) =>
  ({ resource, amount: Math.min(0, floor[resource] || 0) - value })).filter(short => short.amount > EPS);

// The jobs that can pay for another job.
const MAKERS = ['foundry', 'artisan', 'translucer', 'gas_refiner', 'chemist', 'miner', 'farmer', 'technician',
  'physicist', 'biologist', 'engineer', 'bureaucrat', 'trader', 'clerk'];

function workableMakers(build) {
  const ids = [...new Set(MAKERS.map(id => Economy.resolveJob(id, build)))];
  return ids.filter(id => DATA.entries[id]?.kind === 'job' && availability(id, build).state === 'yes');
}

const withJobs = (build, jobs) => ({ ...build, jobs });
const add = (jobs, id, count) => ({ ...jobs, [id]: (jobs[id] || 0) + count });

// The workers that close every shortage without opening another. `ok` is false when no job the
// empire can work makes one of the short resources; `missing` names those.
function fix(build, floor = {}) {
  const makers = workableMakers(build);
  const base = counted(build);
  const net = jobs => colonyOnly(Economy.calculate(withJobs(base, jobs))).net;
  let jobs = { ...base.jobs };
  const added = new Map(), missing = new Set();
  let now = net(jobs);
  // What one job of workforce of each maker gives, from a single calculation.
  const each = Economy.calculate(withJobs(base, Object.fromEntries(makers.map(id => [id, WORKFORCE_STEP])))).jobs;
  for (let step = 0; step < 40; step++) {
    const short = shortages(now, floor).find(s => !missing.has(s.resource));
    if (!short) break;
    let best, gain = EPS;
    for (const row of each) {
      const made = row.net[short.resource] ?? 0;
      if (made > gain) { best = row.id; gain = made; }
    }
    if (!best) { missing.add(short.resource); continue; }
    const count = Math.ceil(short.amount / gain - 1e-6) * WORKFORCE_STEP;
    jobs = add(jobs, best, count);
    added.set(best, (added.get(best) || 0) + count);
    now = net(jobs);
  }
  // A later maker can make an earlier one more than needed.
  for (const id of added.keys()) {
    while (added.get(id) > 0) {
      const fewer = add(jobs, id, -WORKFORCE_STEP);
      const after = net(fewer);
      if (shortages(after, floor).some(s => !missing.has(s.resource))) break;
      jobs = fewer;
      now = after;
      added.set(id, added.get(id) - WORKFORCE_STEP);
    }
  }
  const left = shortages(now, floor);
  return {
    ok: !left.length,
    adds: [...added].filter(([, count]) => count).map(([job, count]) => ({ job, count })),
    jobs, net: now, missing: left.map(s => s.resource),
  };
}

const GOALS = [
  { id: 'research', name: 'Research', jobs: ['physicist', 'biologist', 'engineer'], resources: ['physics_research', 'society_research', 'engineering_research'] },
  { id: 'unity', name: 'Unity', jobs: ['bureaucrat'], resources: ['unity'] },
  { id: 'trade', name: 'Trade', jobs: ['trader'], resources: ['trade'] },
  { id: 'alloys', name: 'Alloys', jobs: ['foundry'], resources: ['alloys'] },
  { id: 'goods', name: 'Goods', jobs: ['artisan'], resources: ['consumer_goods'] },
  { id: 'food', name: 'Food', jobs: ['farmer'], resources: ['food'] },
  { id: 'minerals', name: 'Minerals', jobs: ['miner'], resources: ['minerals'] },
  { id: 'energy', name: 'Energy', jobs: ['technician'], resources: ['energy'] },
];
const GOAL_WORKFORCE = 600;

// The jobs a goal gives the colony in place of its jobs: the goal's job and the workers that pay
// its upkeep. What the buildings use stays for the shortage card. Null when the empire cannot work
// the job, the job makes nothing of the goal for it, or no job pays the upkeep.
function plan(goal, build) {
  const ids = [...new Set(goal.jobs.map(id => Economy.resolveJob(id, build)))];
  if (!ids.every(id => DATA.entries[id]?.kind === 'job' && availability(id, build).state === 'yes')) return null;
  const jobs = Object.fromEntries(ids.map(id => [id, GOAL_WORKFORCE / ids.length]));
  const idle = Economy.calculate(withJobs(build, {})).net;
  const result = fix(withJobs(build, jobs), idle);
  if (!result.ok || !goal.resources.some(resource => (result.net[resource] ?? 0) > (idle[resource] ?? 0) + EPS)) return null;
  return { jobs: result.jobs, net: result.net };
}

export const Colony = {
  WORKFORCE_STEP, GOALS, GOAL_WORKFORCE, category, stratum, assignedByGame, availability, rows, setCount, removeJob,
  counted, calculate, added, locals, conditionWords, places, shortages, workableMakers, fix, plan,
};
