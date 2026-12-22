// The Planet screen: one colony, its jobs, what it is short of and what would close the gap.
import { $, button, confirmSheet, dialog, notify, sheet } from './dom.js';
import { build, displayName, entries, escape, eligible, everyName, iconImg, link, marked, modifierLabel, name, ref, socket, toggle, valid } from './state.js';
import { modifierHTML, statAmount } from './effects.js';
import { fits, jobLabels, planetRows, searchable } from './list.js';
import { homeworld } from './species.js';
import { Colony } from '../colony.js';
import { Economy } from '../economy.js';
import { Rules } from '../rules.js';
import { Traits } from '../traits.js';
import { Views } from '../views.js';

const STEP = Colony.WORKFORCE_STEP, EPS = 1e-9;
const RESOURCES = ['consumer_goods', 'energy', 'minerals', 'food', 'alloys', 'unity', 'trade',
  'physics_research', 'society_research', 'engineering_research'];
const RESEARCHERS = Colony.GOALS.find(goal => goal.id === 'research').jobs;
// Jobs listed before the others in the picker, besides those the empire's buildings give.
const COMMON = [...new Set([...Colony.GOALS.flatMap(goal => goal.jobs), 'foundry', 'artisan', 'translucer', 'gas_refiner',
  'chemist', 'enforcer', 'entertainer', 'healthcare', 'soldier', 'roboticist', 'clerk'])];

// What the page holds until the player leaves it: the open job, the last change that can be undone.
let open = '', undo = null, search = '', listing = null, bonusAll = false;
const cache = new Map();

export function leave() {
  open = '';
  undo = null;
  for (const [id, count] of Object.entries(build.jobs)) if (!count) delete build.jobs[id];
}
export const openJob = id => { open = open === id ? '' : id; };

const colonyBuild = () => ({...valid, jobs: build.jobs});
const memo = (key, make) => {
  const id = JSON.stringify([key, {...valid, jobs: 0, name: 0}]);
  if (!cache.has(id)) {
    if (cache.size > 40) cache.clear();
    cache.set(id, make());
  }
  return cache.get(id);
};

const format = new Intl.NumberFormat('en', {maximumFractionDigits: 2, signDisplay: 'exceptZero'});
const plain = new Intl.NumberFormat('en', {maximumFractionDigits: 2});
const number = n => format.format(n).replace('-', '−');
const signed = n => `<b class="${n > EPS ? 'good' : n < -EPS ? 'bad' : ''}">${number(n)}</b>`;
const resourceName = key => entries[`resource:${key}`]?.name || modifierLabel(key);
const resourceIcon = key => `<span class="ricon" title="${escape(resourceName(key))}">${iconImg(`resource:${key}`)}</span>`;
const rank = key => RESOURCES.indexOf(key) + 1 || 99;
const byResource = (a, b) => rank(a) - rank(b);
const byKey = (a, b) => byResource(a[0], b[0]);
const nonzero = net => Object.entries(net).filter(([, value]) => Math.abs(value) > EPS).sort(byKey);
const output = net => nonzero(net).map(([key, value]) => `<span>${resourceIcon(key)}${signed(value)}</span>`).join('');
const list = words => words.length > 1 ? `${words.slice(0, -1).join(', ')} and ${words.at(-1)}` : words[0] || '';

// The name the empire sees for a job, and its icon's entry.
const shown = row => row?.variant && entries[row.variant] ? row.variant : row?.id;
const seenAs = id => Economy.activeVariant(entries[id], valid) || id;
function names(ids) {
  const groups = new Map(), labels = new Map();
  for (const id of ids) {
    // A job the data lacks keeps its own group, since there is no entry to tell namesakes apart by.
    const text = entries[id]?.name || id;
    if (!groups.has(text)) groups.set(text, []);
    groups.get(text).push(id);
  }
  for (const group of groups.values()) {
    if (group.length < 2) continue;
    for (const [i, label] of jobLabels(group.map(id => entries[id])).entries()) labels.set(group[i], label === 'Standard' ? '' : label);
  }
  return id => `${name(id)}${labels.get(id) ? `<small class="source-note"> · ${escape(labels.get(id))}</small>` : ''}`;
}

const locals = row => Object.entries(Colony.locals(row)).filter(([, value]) => Math.abs(value) > EPS);
const localHTML = (row, context) => locals(row).map(([key, value]) =>
  `<span>${statAmount(key, value, undefined, modifierLabel(key))} ${modifierHTML(key, context)}</span>`).join('');
// The picks that would change a job's figures, the two strongest, each with what it changes.
function choiceLines(id, before) {
  const offered = pick => eligible(pick, valid) && (['edict', 'policy'].includes(entries[pick].kind) || fits(entries[pick]));
  const picks = memo(`choices ${JSON.stringify([id, build.jobs, build.buildings])}`,
    () => Colony.choices(colonyBuild(), id, offered, before));
  return picks.slice(0, 2).map(({id: pick, name: called, kind, net, local}) => {
    const values = [...Object.values(net), ...Object.values(local)];
    const gives = {local: Object.entries(local).map(([key, value]) => ({key, value}))};
    const lead = values.every(value => value > 0) ? 'More with' : values.every(value => value < 0) ? 'Less with' : 'With';
    const what = kind === 'building' ? '' : ` ${kind}`;
    return `<span class="choice">${lead}${kind === 'building' ? '' : ' the'} ${socket(pick)}${escape(called)}${what}: ${output(net)}${localHTML(gives, id)}</span>`;
  }).join('');
}

// The colony's figures, and one entry for each job row in the order the strata list them.
function colony() {
  const current = colonyBuild();
  const result = Colony.calculate(current);
  const places = Colony.places(result);
  const jobs = Colony.rows(current).map(row => {
    const state = entries[row.id] ? Colony.availability(row.id, current) : {state: 'no', needs: ['This job is not in the game data']};
    return {...row, state: state.state, needs: state.needs, out: result.jobs.find(job => job.id === row.id),
      places: places.get(row.id)?.count || 0};
  });
  const strata = new Map();
  for (const job of jobs) {
    const {order, name: title} = Colony.stratum(job.id);
    if (!strata.has(order)) strata.set(order, {title, jobs: []});
    strata.get(order).jobs.push(job);
  }
  return {current, result, jobs, strata: [...strata].sort(([a], [b]) => a - b).map(([, stratum]) => stratum)};
}

function goals() {
  return memo('goals', () => Colony.GOALS.map(goal => ({goal, plan: Colony.plan(goal, {...valid, jobs: {}})}))
    .filter(entry => entry.plan));
}
const goalIcon = goal => iconImg(Economy.resolveJob(goal.jobs[0], valid));
const goalButtons = () => goals().map(({goal, plan}) => button('planet-goal',
  `${goalIcon(goal)}<span>${goal.name}</span>`, goal.id, 'plan',
  `Workforce: ${Object.entries(plan.jobs).map(([id, count]) => `${entries[seenAs(id)].name} ${count}`).join(', ')}`)).join('');

function header(empty) {
  // The world the empire starts on, which an origin can set apart from the one its species is at home on.
  const planet = homeworld().colony;
  const className = DATA.names?.planetClasses?.[planet] || DATA.homeworlds?.[planet] || 'Homeworld';
  const climateName = Traits.climateOf(planet);
  const stated = (build.design || '').match(/(?:^|\n)\s*planet_name=\{\s*key="([^"%]*)"\s*literal=yes/)?.[1];
  const climate = climateName ? `${climateName} climate` : '';
  return `<header class="phead">
    <div class="who"><img class="globe" data-art src="icons/planets/${escape(planet)}.webp" alt="">
      <div><h2 tabindex="-1">${escape(stated || className)}</h2><small>${[stated && escape(className), climate].filter(Boolean).join(' · ')}</small></div></div>
    <div class="plans">${empty ? '' : `<span class="lab">${Colony.GOAL_WORKFORCE} workforce,<br>replacing your jobs</span>${goalButtons()}`}</div>
    <div class="art"><img src="icons/origin_pictures/metropolis.webp" alt=""></div>
  </header>`;
}

function balance({result}) {
  const users = key => [...result.jobs.map(job => ({who: entries[shown(job)].name, value: job.net[key]})),
    {who: 'Buildings and picks', value: restOf(result, key)}]
    .filter(({value}) => value).map(({who, value}) => `${who} ${number(value)}`).join(', ');
  const entry = ([key, value]) => `<button class="res ${value < 0 ? 'short' : ''}" data-action="inspect" data-value="resource:${key}" title="${escape(users(key))}">
    ${iconImg(`resource:${key}`)}${signed(value)}<small>${escape(resourceName(key))}</small></button>`;
  const all = nonzero(result.net);
  const short = all.filter(([, value]) => value < 0), made = all.filter(([, value]) => value > 0);
  return `<div class="balance">${all.length ? `${short.map(entry).join('')}${short.length && made.length ? '<span class="sep"></span>' : ''}${made.map(entry).join('')}`
    : '<span class="lab">Nothing is made or used.</span>'}</div>`;
}
// What buildings and picks add or take, beyond the jobs.
function restOf(result, key) {
  const jobs = result.jobs.reduce((sum, job) => sum + (job.net[key] || 0), 0);
  const rest = (result.net[key] || 0) - jobs;
  return Math.abs(rest) > EPS ? rest : 0;
}

function placesHTML(job) {
  if (!job.count && !job.places) return '';
  const fit = job.count && job.count <= job.places + EPS ? '<small class="good">all fit</small>' : '';
  return `<b>${job.places || 'None'} in buildings</b>${fit}`;
}

function jobRow(job, label, result) {
  const id = shown(job.out) || job.id;
  const icon = entries[id]?.icon ? iconImg(id) : iconImg(job.id);
  const title = `<button class="nm-name" data-action="planet-job" data-value="${escape(job.id)}" data-job-focus="${escape(id)}" aria-expanded="${open === job.id}">${entries[id] ? label(id) : escape(job.id)}</button>`;
  if (job.state === 'no') {
    return `<li class="job is-error">${icon}<span class="nm">${title}<span class="reason">${marked(job.needs.join(' and ') || 'Your empire cannot work this job')}. It counts nothing.</span></span>
      ${button('planet-remove', 'Remove', job.id, 'btn', `Remove ${entries[id]?.name || job.id}`)}</li>`;
  }
  const out = job.out;
  const made = out && nonzero(out.net).some(([, value]) => value > 0);
  const facts = `${output(out?.net || {})}${made ? '' : localHTML(out, id)}${out ? choiceLines(job.id, result) : ''}`;
  const note = job.state !== 'yes' ? `<span class="reason warn">Not certain your pops can work this. ${marked(job.needs.join(' and '))}</span>` : '';
  return `<li class="job ${open === job.id ? 'is-open' : ''}" data-planet-job="${escape(job.id)}">${icon}<span class="nm">${title}<span class="out">${facts}</span>${note}</span>
    <span class="slot">${placesHTML(job)}</span>
    <span class="step-n">${button('planet-less', '−', job.id, '', `${STEP} fewer ${entries[id]?.name || job.id}`)}<input type="number" min="0" step="${STEP}" value="${job.count}" data-planet-count="${escape(job.id)}" aria-label="${escape(entries[id]?.name || job.id)} workforce">${button('planet-more', '+', job.id, '', `${STEP} more ${entries[id]?.name || job.id}`)}</span></li>`;
}

// Prosperous Unification's first 20 years are not calculated, so a colony of that origin says so.
const prosperity = () => valid.origin === 'origin_default' && !build.disabled.includes(valid.origin)
  ? `Totals leave out ${socket(valid.origin)}${name(valid.origin)}, which adds 10% to job output for the first 20 years.` : '';

function work({jobs, strata, result}) {
  const label = names(jobs.map(job => shown(job.out) || job.id));
  return `<div class="work">
    <p class="work-note"><b>${STEP} workforce is one job.</b> Places are counted in buildings only. District jobs add more, so workers beyond the buildings are not checked. ${prosperity()}</p>
    ${strata.map(stratum => `<section class="stratum"><header><b>${stratum.jobs.reduce((sum, job) => sum + (job.state === 'no' ? 0 : job.count), 0)}</b><span>${stratum.title}</span></header>
      <ul class="jobs">${stratum.jobs.map(job => jobRow(job, label, result)).join('')}</ul></section>`).join('')}
    ${button('planet-add', '+ Add a job', '', 'add-job')}
  </div>`;
}

function emptyWork() {
  const start = startingBuildings();
  return `<div class="work is-empty">
    <h3>This colony has no jobs</h3>
    <p>Give it a goal, or add one job at a time.</p>
    ${goals().length ? `<p class="lab">${Colony.GOAL_WORKFORCE} workforce in one goal</p><div class="plans">${goalButtons()}</div>` : ''}
    ${button('planet-add', '+ Add a job', '', 'add-job')}
    ${start.length && !Object.keys(build.buildings).length ? button('planet-start', 'Add the starting buildings, with no workers', '', 'link') : ''}
    ${prosperity() ? `<p class="work-note">${prosperity()}</p>` : ''}
  </div>`;
}

// The buildings the empire's homeworld starts with, as Review lists them.
const startingBuildings = () => Views.startBuildings(valid).map(({id}) => id);

// What the workers a fix adds change, job by job.
function additions(current, result, plan) {
  const after = Colony.calculate({...current, jobs: plan.jobs});
  return plan.adds.map(({job: id, count}) => {
    const now = after.jobs.find(job => job.id === id), before = result.jobs.find(job => job.id === id);
    const delta = {};
    for (const key of Object.keys({...now?.net, ...before?.net})) delta[key] = (now?.net[key] || 0) - (before?.net[key] || 0);
    return {id, count, delta, shownAs: shown(now) || id};
  });
}

// One Artisan job feeds this many researchers, when the colony has both.
function researcherNote(current, result) {
  const researchers = result.jobs.filter(job => RESEARCHERS.includes(job.id) && job.net.consumer_goods < 0);
  const pops = researchers.reduce((sum, job) => sum + job.pops, 0);
  const used = -researchers.reduce((sum, job) => sum + job.net.consumer_goods, 0);
  const artisan = Economy.resolveJob('artisan', current);
  if (!used || !Colony.workableMakers(current).includes(artisan)) return '';
  const made = Colony.calculate({...current, jobs: {[artisan]: STEP}}).jobs[0].net.consumer_goods;
  const fed = Math.floor(made / (used / pops) + EPS);
  return fed > 0 ? `<p>For research alone, ${STEP} workforce of ${socket(artisan)}${escape(plural(entries[artisan].name))} supplies ${fed} workforce of researchers.</p>` : '';
}
const plural = word => word.endsWith('s') ? word : `${word}s`;

// The jobs that make or use a resource, the three research jobs as one line of researchers.
const RESEARCH = 'researchers';
function users(result, key) {
  const found = result.jobs.filter(job => job.net[key]).map(job => ({id: shown(job), job: job.id, pops: job.pops, value: job.net[key]}));
  const research = found.filter(entry => RESEARCHERS.includes(entry.job));
  if (research.length < 2) return found;
  const sum = field => research.reduce((total, entry) => total + entry[field], 0);
  return [...found.filter(entry => !research.includes(entry)),
    {id: RESEARCH, pops: sum('pops'), value: sum('value')}];
}

function shortageCard(view) {
  const {current, result} = view;
  const short = nonzero(result.net).filter(([, value]) => value < 0);
  if (!short.length) return undo ? `<div class="undo">Added the workers. ${button('planet-undo', 'Undo', '', 'btn')}</div>` : '';
  const row = (label, value, key) => `<tr><td>${label}</td><td>${signed(value)} ${resourceIcon(key)}</td></tr>`;
  const usage = short.flatMap(([key]) => [
    ...users(result, key).map(({id, pops, value}) =>
      row(`${socket(id === RESEARCH ? Economy.resolveJob('physicist', valid) : id)}${escape(id === RESEARCH ? 'Researchers' : plural(entries[id].name))}, ${pops} workforce`, value, key)),
    ...[restOf(result, key)].filter(Boolean).map(value => row(`Buildings and picks ${value < 0 ? 'use' : 'make'}`, value, key)),
  ]).join('');
  const plan = memo(`fix ${JSON.stringify(current.jobs)}`, () => Colony.fix(current));
  let fix = '';
  if (plan.ok) {
    const added = additions(current, result, plan);
    const touched = [...new Set([...short.map(([key]) => key), ...added.flatMap(a => Object.keys(a.delta))])];
    fix = `<table>${added.map(({count, delta, shownAs}) =>
      `<tr><td>${socket(shownAs)}${escape(plural(entries[shownAs].name))} +${count} workforce</td><td>${nonzero(delta).map(([key, value]) => `${signed(value)} ${resourceIcon(key)}`).join(' ')}</td></tr>`).join('')}</table>
      <p>After: ${list(touched.sort(byResource).map(key => `${resourceIcon(key)}${escape(resourceName(key))} ${signed(plan.net[key] || 0)}`))}.</p>
      ${button('planet-fix', 'Add these workers', '', 'btn')}`;
  } else {
    fix = `<p class="bad">No job your empire can work closes this: nothing it can work makes enough ${list(plan.missing.map(key => `${resourceIcon(key)}${escape(resourceName(key))}`))}.</p>`;
  }
  return `<section class="fix"><h3>Short each month</h3>
    <h4>${short.map(([key, value]) => `<span>${resourceIcon(key)}${plain.format(-value)} ${escape(resourceName(key))}</span>`).join('')}</h4>
    <table>${usage}</table>${researcherNote(current, result)}${fix}</section>`;
}

function buildingSlots(result, id) {
  const jobs = new Map();
  for (const slot of result.slots) {
    if (slot.source === id && !slot.perPop) jobs.set(slot.job, (jobs.get(slot.job) || 0) + slot.value);
  }
  return [...jobs].map(([job, value]) => `<span>${socket(seenAs(job))}<em>${name(seenAs(job))} ${value}</em></span>`).join('');
}

function buildings({result}) {
  const ids = Object.keys(build.buildings);
  const picked = [...build.technologies, ...build.traditions].length;
  return `<section class="built"><div class="built-head"><h3>Buildings</h3>${button('planet-buildings', '+ Add', '', 'btn', 'Add a building')}</div>
    <ul>${ids.map(id => `<li data-job-focus="${escape(id)}">${socket(id)}<div><b>${name(id)}</b>${build.buildings[id] > 1 ? ` × ${build.buildings[id]}` : ''}
      <div class="slots">${buildingSlots(result, id)}</div></div>${button('planet-unbuild', '×', id, 'unbuild', `Remove ${entries[id]?.name || id}`)}</li>`).join('')}</ul></section>
    ${button('planet-bonuses', `Technologies and traditions${picked ? ` (${picked})` : ''}`, '', 'btn')}`;
}

// The job panel between the rows and the right column.
function detail(view) {
  const job = view.jobs.find(row => row.id === open);
  if (!job) return '';
  const out = job.out, id = shown(out) || job.id;
  const sources = new Map();
  for (const {resource: key, lines} of out?.breakdown || []) {
    if (!sources.has(key)) sources.set(key, new Map());
    for (const line of lines) {
      const from = sources.get(key);
      const at = `${line.id || line.name}|${line.kind}`;
      if (!from.has(at)) from.set(at, {...line, delta: 0, rate: line.rate === undefined ? undefined : 0});
      from.get(at).delta += line.delta;
      if (line.rate !== undefined) from.get(at).rate += line.rate;
    }
  }
  const sourceLine = line => {
    const who = line.id && entries[line.id] ? line.id === job.id ? `${socket(id)}${name(id)}` : link(line.id)
      : line.id && DATA.traits?.[line.id] ? ref(line.id) : escape(line.name === 'base' ? 'Base' : line.name);
    const rate = line.rate === undefined ? '' : ` <small>${number(line.rate * 100)}%</small>`;
    return `<li>${who}${rate}<span class="r">${signed(line.delta)}</span></li>`;
  };
  const resources = [...sources].sort(byKey).map(([key, from]) =>
    `<section><h3>${resourceIcon(key)}${escape(resourceName(key))} ${signed(out.net[key] || 0)}</h3><ul>${[...from.values()].map(sourceLine).join('')}</ul></section>`).join('');
  const gives = localHTML(out, id);
  const from = view.result.slots.filter(slot => slot.job === job.id);
  const slots = from.map(slot => `<li>${link(slot.source)}<span class="r">${slot.value}${slot.perPop ? ' per pop, not counted' : ''}</span></li>`).join('');
  const needs = entries[job.id] ? Rules.lines(job.id).filter(line => !line.implied) : [];
  const depends = Colony.conditions(valid, out);
  return `<aside class="detail" aria-label="Job details">
    <header>${socket(id)}<h2>${displayName(id)}</h2>${button('planet-job', 'Close', job.id, 'btn')}</header>
    <div class="stack">
      <p>${job.count} workforce</p>
      ${job.state === 'no' ? `<p class="bad">${marked(job.needs.join(' and '))}. It counts nothing.</p>` : resources}
      ${depends.length ? `<section><h3>Not counted above, depends on</h3><ul>${depends.map(words => `<li><span>${everyName(words[0].toUpperCase() + words.slice(1))}</span></li>`).join('')}</ul></section>` : ''}
      ${gives ? `<section><h3>These workers also give</h3><div class="gives">${gives}</div></section>` : ''}
      <section><h3>Places in your buildings</h3>${slots ? `<ul>${slots}</ul>` : '<p>No building you have gives this job.</p>'}</section>
      ${needs.length ? `<section><h3>This job needs</h3><ul>${needs.map(line => `<li><span>${marked(Colony.requirementWords(line.text))}</span></li>`).join('')}</ul></section>` : ''}
    </div></aside>`;
}

export function screen() {
  const view = colony();
  const empty = !view.jobs.length;
  if (open && !view.jobs.some(job => job.id === open)) open = '';
  return `<div class="planet">
    ${header(empty)}
    ${balance(view)}
    <div class="pbody ${open ? 'with-detail' : ''}">
      ${empty ? emptyWork() : work(view)}
      ${detail(view)}
      <div class="side">${shortageCard(view)}${buildings(view)}</div>
    </div>
  </div>`;
}
export function render() {
  $('stage-body').innerHTML = screen();
}

// Add a job: every job the empire's pops can work, each with what one job of workforce gives.
function jobLists() {
  return memo(`jobs ${JSON.stringify([build.buildings, build.jobs])}`, () => {
    const current = colonyBuild();
    const all = Object.values(entries).filter(e => e.kind === 'job' && Colony.category(e.id) && Economy.resolveJob(e.id, current) === e.id);
    const lists = {yes: [], setting: [], unknown: [], never: []};
    for (const entry of all) {
      if (Colony.assignedByGame(entry.id)) lists.never.push({id: entry.id, needs: ['The game assigns this job itself']});
      else {
        const {state, needs} = Colony.availability(entry.id, current);
        lists[state === 'no' ? 'never' : state].push({id: entry.id, needs});
      }
    }
    const before = Colony.calculate(current);
    for (const job of lists.yes) {
      const change = Colony.added(current, job.id, before);
      job.out = change.row;
      job.net = change.net;
      job.gives = {local: Object.entries(change.local).map(([key, value]) => ({key, value}))};
    }
    const offered = Economy.calculate({...current, jobs: {}, buildings: Object.fromEntries(
      Object.values(entries).filter(e => e.kind === 'building' && fits(e)).map(e => [e.id, 1]))});
    const common = new Set([...COMMON.map(id => Economy.resolveJob(id, current)), ...offered.slots.map(slot => slot.job)]);
    for (const job of lists.yes) job.common = common.has(job.id);
    return lists;
  });
}

function pickerLists() {
  const lists = jobLists();
  const words = search.trim().toLowerCase();
  const label = names([...lists.yes, ...lists.setting, ...lists.unknown].map(job => shown(job.out) || job.id));
  const matches = job => {
    if (!words) return true;
    const id = shown(job.out) || job.id;
    return [entries[id].name, entries[job.id].name, ...Object.keys(job.net || {}).map(resourceName),
      ...locals(job.gives).map(([key]) => modifierLabel(key))].some(text => text.toLowerCase().includes(words));
  };
  const item = (job, extra = '') => {
    const id = shown(job.out) || job.id;
    return `<li data-job-focus="${escape(id)}">${socket(entries[id].icon ? id : job.id)}<span class="jn">${label(id)}${extra}</span>`;
  };
  const workable = jobs => jobs.map(job => {
    const gives = `${output(job.net)}${localHTML(job.gives, shown(job.out))}`;
    return `${item(job)}<span class="r">${gives}</span>
      ${button('planet-pick', '+ Add', job.id, 'btn', `Add ${STEP} ${entries[shown(job.out)].name}`)}</li>`;
  }).join('');
  const byName = (a, b) => entries[shown(a.out) || a.id].name.localeCompare(entries[shown(b.out) || b.id].name);
  const yes = lists.yes.filter(matches).sort(byName);
  const common = yes.filter(job => job.common), other = yes.filter(job => !job.common);
  const why = jobs => jobs.map(job => `${item(job, `<span class="why">${marked(job.needs.join(' and ') || 'The planner cannot tell')}</span>`)}</li>`).join('');
  const setting = lists.setting.filter(matches).sort(byName), unknown = lists.unknown.filter(matches).sort(byName);
  const never = words ? lists.never.filter(matches).sort(byName).slice(0, 20) : [];
  return `<div class="stack"><section><h3>Your empire can work these <span class="muted">what ${STEP} more workforce changes on this colony, each month</span></h3>
      <ul>${workable(common)}</ul>
      ${other.length ? `<details class="other" ${words ? 'open' : ''}><summary>Other jobs (${other.length})</summary><ul>${workable(other)}</ul></details>` : ''}
      ${yes.length ? '' : '<p>No job your empire can work matches.</p>'}</section></div>
    <div class="stack">
      ${setting.length ? `<section><h3>Needs another slavery type</h3><p>The planner cannot set a slavery type, so it cannot add these.</p><ul class="unsure">${why(setting)}</ul></section>` : ''}
      ${unknown.length ? `<section><h3>The planner cannot tell</h3><p>These depend on the planet or on what happens in the game.</p><ul class="unsure">${why(unknown)}</ul></section>` : ''}
      ${never.length ? `<section><h3>Your empire or this colony cannot have these</h3><ul class="unsure">${why(never)}</ul></section>` : ''}
    </div>`;
}

// A sheet with the app's search over its list; `list` renders what the typed words leave.
function searchSheet(head, what, placeholder, list, classes = '') {
  listing = list;
  sheet(`<div class="planet-sheet">${head}
    <input type="search" id="planet-search" placeholder="${placeholder}" aria-label="Search ${what}" value="${escape(search)}">
    <div class="${classes}" id="planet-list">${list()}</div></div>`);
  /** @type {HTMLElement} */ (dialog.querySelector('#planet-search')).focus({preventScroll: true});
}
export function searchList(value) {
  search = value;
  $('planet-list').innerHTML = listing();
}
// An entry matches when its name or anything its script gives holds every typed word.
const found = e => search.toLowerCase().split(/\s+/).every(word => searchable(e).includes(word));

function addDialog() {
  searchSheet(`<h2>Add a job</h2>
    <p>Jobs for ${Rules.test([['is_gestalt', '=', 'yes']], valid) ? 'a drone' : 'a full citizen'} of your founder species on an ordinary colony</p>`,
    'jobs', 'Search jobs by name or by what they make', pickerLists, 'dgrid add');
}

function buildingDialog() {
  const current = colonyBuild();
  const chosen = new Set(Object.keys(build.buildings));
  const {rows} = planetRows(Object.values(entries).filter(e => e.kind === 'building' && !chosen.has(e.id) && fits(e)), chosen);
  const offered = Economy.calculate({...current, jobs: {}, buildings: Object.fromEntries(rows.map(e => [e.id, 1]))});
  const needs = e => {
    const sections = Rules.requirements(e, valid);
    if (!sections.some(section => section.ok === null)) return '';
    const lines = Rules.lines(e.id).filter(line => !line.implied).map(line => line.text);
    return lines.length ? `<span class="why">${marked(lines.join('. '))}</span>` : '';
  };
  rows.sort((a, b) => a.name.localeCompare(b.name));
  searchSheet('<h2>Add a building</h2>', 'buildings', 'Search buildings by name, job or effect', () => {
    // Buildings whose name holds the words come first.
    const named = e => e.name.toLowerCase().includes(search.trim().toLowerCase());
    const shownRows = rows.filter(found).sort((a, b) => Number(named(b)) - Number(named(a)));
    return shownRows.length ? `<ul class="catalogue">${shownRows.map(e => `<li data-job-focus="${escape(e.id)}">${socket(e.id)}<span class="jn">${name(e.id)}${needs(e)}</span>
      <span class="r">${buildingSlots(offered, e.id)}</span>${button('planet-build', '+ Add', e.id, 'btn', `Add ${e.name}`)}</li>`).join('')}</ul>`
      : '<p>No building your empire can add matches.</p>';
  });
}

// The technologies and traditions that change this colony's numbers.
function bonusLists() {
  const current = colonyBuild();
  const figures = b => {
    const result = Colony.calculate(b);
    return JSON.stringify([result.net, result.slots.map(s => [s.job, s.value]), result.jobs.map(job => [job.net, locals(job)])]);
  };
  const base = figures(current);
  const changes = e => figures({...current, [e.kind === 'technology' ? 'technologies' : 'traditions']:
    [...current[e.kind === 'technology' ? 'technologies' : 'traditions'], e.id]}) !== base;
  return ['technology', 'tradition'].map(kind => {
    const chosen = new Set(build[kind === 'technology' ? 'technologies' : 'traditions']);
    const rows = Object.values(entries).filter(e => e.kind === kind && !e.glossaryOnly
      && (chosen.has(e.id) || (eligible(e.id, valid) && fits(e) && (bonusAll || changes(e)))));
    rows.sort((a, b) => Number(chosen.has(b.id)) - Number(chosen.has(a.id)) || a.name.localeCompare(b.name));
    const needs = e => {
      if (!Rules.requirements(e, valid).some(section => section.ok === null)) return '';
      const lines = Rules.lines(e.id).filter(line => !line.implied).map(line => line.text);
      return lines.length ? `<span class="why">${marked(lines.join('. '))}</span>` : '';
    };
    return () => { const left = rows.filter(found);
      return `<section><h3>${kind === 'technology' ? 'Technologies' : 'Traditions'}</h3><ul class="catalogue">${left.map(e =>
      `<li data-job-focus="${escape(e.id)}">${socket(e.id)}<span class="jn">${name(e.id)}${needs(e)}</span>
      ${button('planet-bonus', chosen.has(e.id) ? 'Remove' : '+ Add', e.id, 'btn', `${chosen.has(e.id) ? 'Remove' : 'Add'} ${e.name}`)}</li>`).join('')}</ul>
      ${left.length ? '' : `<p>${rows.length ? 'None matches.' : 'None changes this colony.'}</p>`}</section>`; };
  });
}
function bonusDialog() {
  const lists = bonusLists();
  searchSheet(`<h2>Technologies and traditions</h2>
    <p>${bonusAll ? 'Everything your empire can take.' : 'Those that change the numbers of this colony.'}</p>
    <label><input type="checkbox" id="planet-all" ${bonusAll ? 'checked' : ''}> All</label>`,
    'technologies and traditions', 'Search by name or effect', () => lists.map(list => list()).join(''), 'bonuses');
}
export function showAll(value) {
  bonusAll = value;
  bonusDialog();
}

export function setWorkforce(id, value) {
  undo = null;
  Colony.setCount(build, id, Math.max(0, Math.round(+value || 0)));
}

function applyGoal(goal, plan) {
  build.jobs = {...plan.jobs};
  open = '';
  undo = null;
  notify(`Staffed ${goal.name}.`);
}

// Runs a screen action. Returns true when the build changed; `redraw` shows a changed view.
export function action(kind, id, redraw, commit) {
  const rows = Colony.rows(build);
  const count = rows.find(row => row.id === id)?.count || 0;
  switch (kind) {
    case 'planet-job': openJob(id); redraw(); return;
    case 'planet-less': setWorkforce(id, count - STEP); return commit();
    case 'planet-more': setWorkforce(id, count + STEP); return commit();
    case 'planet-remove': Colony.removeJob(build, id); return commit();
    case 'planet-add': search = ''; return addDialog();
    case 'planet-pick': setWorkforce(id, count + STEP); dialog.close(); return commit();
    case 'planet-fix': {
      const plan = Colony.fix(colonyBuild());
      undo = {...build.jobs};
      for (const {job, count: added} of plan.adds) Colony.setCount(build, job, (rows.find(row => row.id === job)?.count || 0) + added);
      return commit();
    }
    case 'planet-undo': build.jobs = undo; undo = null; return commit();
    case 'planet-goal': {
      const found = goals().find(entry => entry.goal.id === id);
      if (!found) return;
      const current = rows.filter(row => row.count);
      if (!current.length) { applyGoal(found.goal, found.plan); return commit(); }
      const words = jobs => list(jobs.map(([job, value]) => `${value} workforce of ${socket(seenAs(job))}${escape(plural(entries[seenAs(job)]?.name || job))}`));
      return confirmSheet(`Replace your jobs with ${found.goal.name}?`,
        `You get ${words(Object.entries(found.plan.jobs))}. This removes ${words(current.map(row => [row.id, row.count]))}.`,
        'Replace jobs', () => {
          dialog.close();
          applyGoal(found.goal, found.plan);
          commit();
          /** @type {HTMLElement} */ (document.querySelector(`[data-action="planet-goal"][data-value="${id}"]`))?.focus({preventScroll: true});
        });
    }
    case 'planet-start':
      for (const building of startingBuildings()) build.buildings[building] = 1;
      return commit();
    case 'planet-buildings': search = ''; return buildingDialog();
    case 'planet-build': build.buildings[id] = 1; dialog.close(); return commit();
    case 'planet-unbuild': delete build.buildings[id]; return commit();
    case 'planet-bonuses': bonusAll = false; search = ''; return bonusDialog();
    case 'planet-bonus': toggle(build, id); commit(); return bonusDialog();
  }
}
