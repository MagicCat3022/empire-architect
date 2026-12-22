import { confirmSheet, notify, plural } from './dom.js';
import { Rules } from '../rules.js';
import { Economy } from '../economy.js';
import { Connections } from '../connections.js';
import { Finder } from '../finder.js';
import { Views } from '../views.js';
import { Saves } from '../saves.js';
import { RichText } from '../richtext.js';

export const {relations, limits} = DATA;
export const entries = {...DATA.entries};
export const {terms, aliases} = globalThis.GLOSSARY || {terms:{},aliases:{}};
for (const [id, term] of Object.entries(terms)) entries[id] = {...term,id,script:[]};
export const connections = Connections(DATA);
export const {links, targets, modifiers, conditional, matches} = connections;
export const {plain: unmark, escape, colored, amount, percent, lowerIsBetter, stripBullet, signed: number} = RichText;
export const {link, exact, names, icon: iconImg, flavor: tokenText, marked, inline: effectText, paragraphs, lines: effectLines} = RichText.init({entries, aliases, links});
export const finder = Finder(DATA, connections);
export const jobAliases = Economy.aliases();
export const baseJob = id => jobAliases.get(id)?.job || (entries[id]?.kind === 'variant' ? entries[id].base : id);
export const catalog = Object.values(entries).filter(e=>!jobAliases.has(e.id) && !e.glossaryOnly).sort((a,b) => a.name.localeCompare(b.name));
export const creationOptions = catalog.filter(e => {
  if (!['authority','origin','civic'].includes(e.kind)) return false;
  for (const [key,,block] of e.script) {
    if ((key!=='playable' && key!=='potential') || !Array.isArray(block)) continue;
    for (const [gate,,value] of block) {
      if (gate==='always' && value==='no') return false;
      if (!Array.isArray(value) || value.length!==1 || value[0][0]!=='value') continue;
      const required = value[0][2];
      if (gate==='country_type' && required!=='default') return false;
      // Some event civics require the empire to already have that civic.
      if (gate==='civics' && required===e.id) return false;
    }
  }
  return true;
});
export const civicRelations = new Map();
for (const r of relations) {
  if (!r.civic) continue;
  if (!civicRelations.has(r.civic)) civicRelations.set(r.civic, []);
  civicRelations.get(r.civic).push(r);
}
export const playableCivics = new Set(creationOptions.filter(e => e.kind === 'civic').map(e => e.id));
export const SUBJECT_KINDS = {job: 'Job', stratum: 'Pop group', resource: 'Resource', topic: 'Topic'};
export const FINDER_EFFECTS = [
  ['jobs', 'Adds jobs', 'The civic adds these jobs, directly or through a building.'],
  ['boost', 'Boosts', 'The civic raises output, job efficiency or another stat.'],
  ['via', 'Through new jobs', 'The civic adds a job, and that job improves what you searched for.'],
  ['change', 'Changes jobs', 'The civic swaps a job for a variant or changes who works it.'],
  ['penalty', 'Drawbacks', 'The civic lowers output, raises upkeep or removes jobs.'],
];
export const EFFECT_WEIGHT = {jobs: 3, boost: 2, via: 2, change: 1, penalty: 0};
export const labels = {
  civic:'Civics', ethic:'Ethics', authority:'Authorities', origin:'Origins',
  job:'Jobs', variant:'Job variants', building:'Buildings', tradition:'Traditions',
  technology:'Technologies', policy:'Policies', decision:'Decisions', edict:'Edicts',
  resource:'Resources', concept:'Concepts', government:'Governments', authority_variant:'Authority variants',
  tradition_variant:'Tradition variants'
};
export const fields = {
  civic:'civics', ethic:'ethics', authority:'authority', origin:'origin',
  job:'jobs', building:'buildings', tradition:'traditions', technology:'technologies'
};
export const empire = ['civic','ethic','authority','origin'];
export const planet = ['job','building','technology','tradition'];
export const WHEEL_SPOKES = [
  { angle: 0,   normal: 'ethic_egalitarian',  fanatic: 'ethic_fanatic_egalitarian',  axis: 'col' },
  { angle: 30,  normal: 'ethic_militarist',   fanatic: 'ethic_fanatic_militarist',   axis: 'mil' },
  { angle: 60,  normal: 'ethic_xenophobe',    fanatic: 'ethic_fanatic_xenophobe',    axis: 'xen' },
  { angle: 90,  normal: 'ethic_capitalism',   fanatic: 'ethic_fanatic_capitalism',   axis: 'soc' },
  { angle: 120, normal: 'ethic_materialist',  fanatic: 'ethic_fanatic_materialist',  axis: 'spi' },
  { angle: 150, normal: 'ethic_industrial',   fanatic: 'ethic_fanatic_industrial',   axis: 'grn' },
  { angle: 180, normal: 'ethic_authoritarian',fanatic: 'ethic_fanatic_authoritarian',axis: 'col' },
  { angle: 210, normal: 'ethic_pacifist',     fanatic: 'ethic_fanatic_pacifist',     axis: 'mil' },
  { angle: 240, normal: 'ethic_xenophile',    fanatic: 'ethic_fanatic_xenophile',    axis: 'xen' },
  { angle: 270, normal: 'ethic_socialism',    fanatic: 'ethic_fanatic_socialism',    axis: 'soc' },
  { angle: 300, normal: 'ethic_spiritualist', fanatic: 'ethic_fanatic_spiritualist', axis: 'spi' },
  { angle: 330, normal: 'ethic_green',        fanatic: 'ethic_fanatic_green',        axis: 'grn' }
];
export const GESTALT_ID = 'ethic_gestalt_consciousness';
export const ETHIC_AXIS = new Map();
for (const s of WHEEL_SPOKES) {
  ETHIC_AXIS.set(s.normal, s.axis);
  ETHIC_AXIS.set(s.fanatic, s.axis);
}
export const ethicCost = id => {
  const row = entries[id]?.script?.find(r => r[0] === 'cost');
  const value = Number(row?.[2]);
  return Number.isFinite(value) && value > 0 ? value : 1;
};
export const ethicArt = id => entries[id]?.icon ? iconImg(id, true)
  : `<span class="ethic-node-fallback" aria-hidden="true">${escape(String(entries[id]?.name || pretty(id)).split(/\s+/).map(w => w[0] || '').join('').slice(0, 2).toUpperCase())}</span>`;
export const blank = () => ({name:'New Empire', species:'', ethics:[], authority:'', origin:'', civics:[], jobs:{}, buildings:{}, technologies:[], traditions:[], months:12, climate:'wet', resort:false, disabled:[], design:''});
export const speciesName = b => Rules.speciesTypes.find(s=>s.id===b.species)?.name || 'Automatic';
export const pretty = key => key.replaceAll('_',' ').replace(/^./, c => c.toUpperCase());
export const name = id => escape(entries[id]?.name || pretty(id));
export const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];
export function displayName(id) {
  const entry = entries[id];
  if (entry?.kind === 'technology' && Number.isFinite(+entry.tier) && +entry.tier > 0)
    return `${escape(entry.name)} (${ROMAN[+entry.tier] || entry.tier})`;
  return name(id);
}
export const socket = (id, cls='', eager=false) => `<span class="icon-socket ${cls}">${iconImg(id, eager)}</span>`;
export const plainNumber = new Intl.NumberFormat('en', {maximumFractionDigits:4}).format;
export const offTag = (b, id, inline = false) => b.disabled.includes(id) ? `<small class="off-tag">${inline ? ' (off on this planet)' : 'Off on this planet'}</small>` : '';
export const slotText = c => c.slotsFull ? `${plural(c.civicPoints - c.civicLimit, 'slot')} over` : `${c.civicPoints} of ${plural(c.civicLimit, 'slot')}`;
export const whole = (label, context) => { const id = exact(label, context); return id ? link(id, label) : escape(label); };
export const ref = id => entries[id] ? link(id) : whole(modifierLabel(id));
export const list = (items,context,render=names) => items.length ? `<ul>${items.map(s => `<li>${render(s,context)}</li>`).join('')}</ul>` : '';
export function resource(key) {
  const id = `resource:${key}`;
  return entries[id] ? link(id) : names(pretty(key));
}
export const storageKey = 'eac.planner.1';
export let saved = [], build = blank();
try {
  const data = JSON.parse(localStorage.getItem(storageKey));
  if (data) ({saved, build} = data);
  for (const b of [build,...saved]) normalize(b);
  Saves.ensureIds(saved);
} catch { notify('Browser storage is unavailable. Changes stay in this tab.'); }
export function normalize(b) {
  b.species ??= '';
  b.climate ??= 'wet';
  b.resort ??= false;
  b.disabled ??= [];
  b.design ??= '';
  for (const id of Object.keys(b.jobs)) {
    const base = baseJob(id);
    if (base === id) continue;
    b.jobs[base] = (b.jobs[base] || 0) + b.jobs[id];
    delete b.jobs[id];
  }
}
export const sameBuild = (a, b) => JSON.stringify(a) === JSON.stringify(b);
export const unsavedDraft = () => !sameBuild(build, blank()) && !saved.some(b => sameBuild(b, build));
export function openDraft(next) {
  const kept = unsavedDraft();
  if (kept) Saves.keepDraft(saved, build);
  normalize(next);
  build = next;
  ethicsSeen = Views.ethicsSeen(ethicsSeen, '', true);
  persist();
  return kept ? `Opened "${build.name}". Your earlier draft is in Load.` : `Opened "${build.name}".`;
}
export function openShared() {
  if (!Saves.isLink(location.hash)) return false;
  const shared = Saves.decode(location.hash, blank());
  history.replaceState(null, '', location.pathname + location.search);
  if (!shared) { notify('The share link is not valid. Your draft is unchanged.'); return false; }
  notify(openDraft(shared));
  return true;
}
export function discardable(run) {
  if (!unsavedDraft()) return run();
  confirmSheet('Discard the unsaved draft?', `"${escape(build.name)}" has changes that are not saved.`, 'Discard draft', run);
}
export function persist() {
  try { localStorage.setItem(storageKey, JSON.stringify({saved, build})); }
  catch { notify('Could not save. Check browser storage permissions.'); }
}
export function unavailable(b) {
  return Object.keys(fields).flatMap(k => selected(b, k)).filter(id => !Object.hasOwn(entries, id));
}
export function selected(b, kind) {
  const field = b[fields[kind]];
  if (typeof field === 'string') return field ? [field] : [];
  return Array.isArray(field) ? field : Object.keys(field || {});
}
export function toggle(b, id) {
  if (b.disabled?.includes(id)) b.disabled = b.disabled.filter(x => x !== id);
  if (!entries[id]) {
    for (const field of Object.values(fields)) {
      if (Array.isArray(b[field])) b[field] = b[field].filter(x => x !== id);
      else if (b[field] === id) b[field] = '';
      else if (typeof b[field] === 'object') delete b[field][id];
    }
    return;
  }
  const k = entries[id].kind, field = fields[k], current = b[field];
  if (typeof current === 'string') b[field] = current === id ? '' : id;
  else if (Array.isArray(current)) b[field] = current.includes(id) ? current.filter(x => x !== id) : [...current, id];
  else if (current[id]) delete current[id];
  else current[id] = k === 'job' ? 100 : 1;
}
export function pickWheelEthic(b, id) {
  if (b.ethics.includes(id)) {
    b.ethics = b.ethics.filter(x => x !== id);
    return;
  }
  if (entries[id]?.kind !== 'ethic') return;
  const axis = ETHIC_AXIS.get(id);
  const held = axis ? b.ethics.find(x => ETHIC_AXIS.get(x) === axis) : null;
  const next = [...b.ethics.filter(x => x !== held), id];
  if (next.reduce((sum, x) => sum + ethicCost(x), 0) > limits.ethics) return;
  b.ethics = next;
}
export const STEPS = [
  {id:'species', label:'Species'}, {id:'origin', label:'Origin'}, {id:'ethics', label:'Ethics & authority'},
  {id:'civics', label:'Civics'}, {id:'review', label:'Review'}
];
export const VIEWS = [...STEPS.map(s => s.id), 'planet', 'compare', 'wiki'];
export const PLANET_TABS = [['job','Jobs'], ['building','Buildings'], ['technology','Technologies'], ['tradition','Traditions'], ['effects','Civic effects on jobs']];
export const stepOf = {origin:'origin', ethic:'ethics', authority:'ethics', civic:'civics'};
export const uiKey = 'eac.planner.ui';
export let view = 'species', tab = 'job', originSort = 'game', hintDismissed = false;
try {
  const ui = JSON.parse(localStorage.getItem(uiKey));
  if (VIEWS.includes(ui?.view)) view = ui.view;
  if (ui?.originSort === 'name') originSort = 'name';
  if (PLANET_TABS.some(([id]) => id === ui?.tab)) tab = ui.tab;
  hintDismissed = ui?.hintDismissed === true;
} catch { /* A missing or unreadable record starts on Species. */ }
export function saveUi() {
  try { localStorage.setItem(uiKey, JSON.stringify({view, tab, originSort, hintDismissed})); }
  catch { /* The build's own save reports storage problems. */ }
}
export let query = '', limit = 50, compareIndex = 0;
export let finderKeys = [];
export const finderEffects = new Set(['jobs', 'boost', 'via', 'change']);
export let finderEffectsOpen = false;
export let inspected = '', inspectTrail = [];
export let baseOutput = false;
export let check, planetCheck, shared, economy, valid, creation, effectRows;
export const shows = {origin:'all', civics:'all', planet:'fit'};
export let pendingPreset = '';
export const checks = new Map(), possible = new Map(), search = new Map(), usable = new Map();
export function candidate(id) {
  if (!checks.has(id)) {
    const next = {...creation};
    if (entries[id].kind==='ethic') pickWheelEthic(next,id);
    else toggle(next, id);
    checks.set(id, Rules.check(next));
  }
  return checks.get(id);
}
export let foldedModifierNames;
export function modifierName(stat) {
  const names = DATA.modifierNames || {};
  if (Object.hasOwn(names, stat)) return names[stat];
  if (!foldedModifierNames) foldedModifierNames = new Map(Object.entries(names).map(([key, label]) => [key.toLowerCase(), label]));
  return foldedModifierNames.get(String(stat).toLowerCase());
}
export function modifierLabel(stat) {
  const [, job, perPop] = stat.match(/^job_(\w+?)_(?:add|(per_pop))$/) || [];
  if (entries[job]?.kind === 'job') return `${entries[job].name} jobs${perPop ? ' per pop' : ''}`;
  return modifierName(stat) || pretty(stat.replace(/_(add|mult)$/,'')
    .replace(/^planet_jobs_/, '').replace(/^add_attunement_/, 'attunement_to_')
    .replace(/^empire_size_/, 'empire_size_from_').replace(/_produces$/, '_output'));
}
export function eligible(key, b) {
  const e = entries[key];
  if (e?.kind !== 'job') return true;
  const category = e.script.find(([k]) => k === 'category')?.[2];
  if (['simple_drone','complex_drone'].includes(category) && Rules.test([['is_gestalt','=','yes']], b) === false) return false;
  return e.script.every(([k,,rule]) => k !== 'possible' || Rules.test(rule, b) !== false);
}
export let wikiRoute, plannerView = 'species';
export let ethicsSeen = Views.ethicsSeen(false, view);

export function setView(v) { view = v; }
export function setTab(v) { tab = v; }
export function setOriginSort(v) { originSort = v; }
export function setHintDismissed(v) { hintDismissed = v; }
export function setQuery(v) { query = v; }
export function setLimit(v) { limit = v; }
export function setFinderKeys(v) { finderKeys = v; }
export function setFinderEffectsOpen(v) { finderEffectsOpen = v; }
export function setBaseOutput(v) { baseOutput = v; }
export function setPendingPreset(v) { pendingPreset = v; }
export function setCompareIndex(v) { compareIndex = v; }
export function setEffectRows(v) { effectRows = v; }
export function setInspected(v) { inspected = v; }
export function setInspectTrail(v) { inspectTrail = v; }
export function pushInspectTrail(v) { inspectTrail.push(v); }
export function popInspectTrail() { return inspectTrail.pop(); }
export function setEthicsSeen(v) { ethicsSeen = v; }
export function loadBuild(next) {
  build = next;
  ethicsSeen = Views.ethicsSeen(ethicsSeen, '', true);
}
export function prepare() {
  checks.clear();
  usable.clear();
  effectRows = undefined;
  const missing = unavailable(build);
  valid = missing.length ? structuredClone(build) : build;
  for (const id of missing) toggle(valid, id);
  creation = {...valid, technologies:[], buildings:{}, traditions:[]};
  possible.clear();
  if (!build.civics.length && shows.civics === 'shared') shows.civics = 'all';
  check = Views.deferEthics(Rules.check(creation, true), {seen: ethicsSeen, ethicsCount: build.ethics.length});
  const unavailableError = `Remove unavailable entries: ${missing.join(', ')}`;
  if (missing.length) check.errors.push(unavailableError);
  shared = matches(build.civics);
  for (const [id, keys] of shared) {
    const next = {...valid, civics:[...valid.civics, id]};
    for (const key of keys) if (!eligible(key, next)) keys.delete(key);
    if (!keys.size) shared.delete(id);
  }
  if (view === 'planet' || view === 'compare') {
    economy = Economy.calculate(valid);
    planetCheck = Views.deferEthics(Rules.check(valid, true), {seen: ethicsSeen, ethicsCount: build.ethics.length});
    if (missing.length) planetCheck.errors.push(unavailableError);
  }
}

export function setWikiRoute(v) { wikiRoute = v; }
export function setPlannerView(v) { plannerView = v; }
