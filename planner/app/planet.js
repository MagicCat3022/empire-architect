import { $, button, drawer, iconButton, notify, pills, plural, stageTitle } from './dom.js';
import { PLANET_TABS, amount, baseJob, build, catalog, effectRows, effectText, eligible, entries, escape, fields, iconImg, inspected, labels, limit, limits, link, list, name, offTag, pendingPreset, pretty, query, ref, resource, selected, setEffectRows, shows, socket, tab, toggle, valid, view } from './state.js';
import { conditionRows, mark } from './report.js';
import { description, getAffectedJobs } from './effects.js';
import { filterRow, fits, jobLabels, namesakes, pageRows, planetRows, rowObserver, searchable, setPageRows, swapOf, watchRows } from './list.js';
import { Rules } from '../rules.js';
import { Economy } from '../economy.js';
import { Traditions } from '../traditions.js';

export const PRESETS = [
  {id:'tech', name:'Tech World', jobs:{physicist:100, biologist:100, engineer:100, clerk:100, entertainer:100}},
  {id:'forge', name:'Forge World', jobs:{foundry:100, miner:200, technician:100}},
  {id:'industrial', name:'Industrial World', jobs:{artisan:100, miner:200, technician:100}},
  {id:'unity', name:'Unity World', jobs:{bureaucrat:200, artisan:100, miner:100}},
  {id:'trade', name:'Trade World', jobs:{clerk:200, artisan:100, miner:100}},
  {id:'mining', name:'Mining World', jobs:{miner:200, technician:100}},
  {id:'agri', name:'Agri World', jobs:{farmer:200, technician:100}},
  {id:'generator', name:'Generator World', jobs:{technician:200, entertainer:100}}
];
export function applyPreset(id) {
  const preset = PRESETS.find(p => p.id === id);
  if (!preset) return false;
  const next = Object.entries(preset.jobs).map(([job,pops]) => [baseJob(job), pops]).filter(([job]) => entries[job] && eligible(job, valid));
  if (!next.length) { notify(`${preset.name} has no jobs this empire can staff.`); return false; }
  for (const job of Object.keys(build.jobs)) toggle(build, job);
  for (const [job,pops] of next) {
    toggle(build, job);
    build.jobs[job] = pops;
  }
  return true;
}
export function planetSettings() {
  return `<div class="planet-settings">
    <label>Climate <select id="climate">${['wet','dry','cold'].map(c=>`<option value="${c}" ${build.climate===c?'selected':''}>${pretty(c)}</option>`).join('')}</select></label>
    <label><input id="resort" type="checkbox" ${build.resort?'checked':''}> Resort world</label>
  </div>`;
}
export function matchingPreset() {
  const keys = Object.keys(build.jobs);
  if (!keys.length) return '';
  return PRESETS.find(p => {
    const next = Object.entries(p.jobs).map(([job,pops]) => [baseJob(job), pops]).filter(([job]) => entries[job] && eligible(job, valid));
    return next.length === keys.length && next.every(([job,pops]) => build.jobs[job] === pops);
  })?.id || '';
}
export function presetControl() {
  const pending = PRESETS.find(p => p.id === pendingPreset);
  const shown = pending?.id || matchingPreset();
  return `<div class="preset-box">
    <label class="preset-pick">Preset
      <select id="preset" aria-label="Planet preset"><option value="">Choose a preset</option>${PRESETS.map(p =>
        `<option value="${p.id}" ${shown===p.id?'selected':''}>${escape(p.name)}</option>`).join('')}</select>
    </label>
    ${pending ? `<div class="preset-confirm" role="alert"><span>Replace your jobs with ${escape(pending.name)}?</span>
      ${button('preset-apply','Replace',pending.id,'primary')}${button('preset-cancel','Keep jobs')}</div>` : ''}
  </div>`;
}
export const planetTabs = () => `<div class="subtabs" role="tablist" aria-label="Planet sections">${PLANET_TABS.map(([id, label]) =>
  `<button role="tab" id="tab-${id}" aria-selected="${tab === id}" aria-controls="stage-body" tabindex="${tab === id ? 0 : -1}" data-action="planet-tab" data-value="${id}">${label}</button>`).join('')}</div>`;
export const treeOpen = () => tab === 'tradition' && !query && !!Traditions.tree(traditionTree);
export function jobEffectRows() {
  if (effectRows) return effectRows;
  const jobIds = getAffectedJobs(valid);
  if (!jobIds.length) { setEffectRows([]); return effectRows; }
  const sampleJobs = Object.fromEntries(jobIds.map(id => [id, valid.jobs[id] || limits.popUnit]));
  const withBuild = Economy.calculate({...valid, jobs: sampleJobs});
  const withoutCivics = Economy.calculate({...valid, civics: [], jobs: sampleJobs});
  const baseById = new Map(withoutCivics.jobs.map(j => [j.id, j]));

  // Sort: swapped jobs first, then jobs with resource deltas, then alphabetical
  const rows = withBuild.jobs.map(j => {
    const base = baseById.get(j.id);
    const swapped = j.variant && j.variant !== base?.variant;
    const deltaKeys = [...new Set([...Object.keys(j.net), ...Object.keys(base?.net || {})])];
    const deltas = deltaKeys.map(k => ({ key: k, delta: (j.net[k] || 0) - (base?.net?.[k] || 0) })).filter(d => Math.abs(d.delta) > 1e-8);
    return { j, base, swapped, deltas };
  }).sort((a, b) => Number(!!b.swapped) - Number(!!a.swapped) || b.deltas.length - a.deltas.length || (entries[a.j.id]?.name || a.j.id).localeCompare(entries[b.j.id]?.name || b.j.id));
  setEffectRows(rows);
  return rows;
}
export function jobEffectsHTML() {
  const rows = jobEffectRows();
  if (!rows.length) return valid.civics.length ? `<div class="empty-state">
    <p>Your civics change no jobs. Add jobs on the Jobs tab to see how they respond.</p>
    ${button('planet-tab', 'Open Jobs', 'job', 'primary')}
  </div>` : `<div class="empty-state">
    <p>Choose a civic or add jobs to your planet.</p>
    ${button('go', 'Choose civics', 'civics', 'primary')}
  </div>`;
  const byName = new Map();
  for (const {j} of rows) {
    const key = entries[j.id]?.name || j.id;
    if (!byName.has(key)) byName.set(key, []);
    byName.get(key).push(j);
  }
  const labels = new Map();
  for (const group of byName.values()) {
    if (group.length < 2) continue;
    jobLabels(group.map(j => entries[j.id])).forEach((label, i) => labels.set(group[i].id, label === 'Standard' ? '' : label));
  }
  const jobName = id => {
    const label = labels.get(id), e = entries[id];
    return label ? link(id, `${label} ${e?.name || id}`) : ref(id);
  };
  return `<div class="effects-list">
    <h3>Monthly change from civics</h3>
    ${rows.map(({j, deltas}) => `
      <div class="job-impact-card ${`#effects:${j.id}` === inspected ? 'current' : ''}" data-job-focus="${escape(j.id)}">
        <div class="row">
          <div class="row" style="justify-content:flex-start;gap:.65rem;min-width:0">
            <div style="min-width:0">
              <div class="row" style="justify-content:flex-start;flex-wrap:wrap;gap:.4rem">
                <strong>${jobName(j.id)}</strong>
                ${j.variant ? `<span class="swap-badge">→ ${ref(j.variant)}</span>` : ''}
              </div>
              <small>${plural(j.pops, 'pop')}</small>
            </div>
          </div>
          ${button('simulate', 'Test on Planet', j.id, 'link')}
        </div>
        ${deltas.length ? `<div class="delta-strip">${deltas.map(d => `<span class="delta-pill">${resource(d.key)} ${amount(d.delta)}</span>`).join('')}</div>`
          : '<small>No change in output</small>'}
      </div>`).join('')}
  </div>`;
}
export let traditionTree = '', traditionVariants = 'fit';
export const setTraditionTree = v => { traditionTree = v; };
export const setTraditionVariants = v => { traditionVariants = v; };
export const TREE_TILE = 6.5, TREE_GAP = 1.75;
export const shownTradition = id => Traditions.variants(id, valid).active || id;
export const treeIcon = (id, category, cls = 'is-lg') => entries[id].icon ? socket(id, cls)
  : `<span class="icon-socket ${cls}"><img src="${escape(category.icon)}" alt=""></span>`;
export const treeStrip = category => Traditions.ids(category).map(id => entries[id].icon ? iconImg(id)
  : `<img src="${escape(category.icon)}" alt="">`).join('');
export function conditionPhrase(node) {
  if (node.type === 'leaf') return node.text;
  const parts = (node.items || []).map(conditionPhrase).filter(Boolean);
  return node.op === 'or' ? parts.join(' or ') : node.op === 'nor' ? `none of: ${parts.join(', ')}` : parts.join(' and ');
}
export function variantCondition(id) {
  const trigger = entries[id].script.find(([key]) => key === 'trigger')?.[2];
  if (!trigger) return '';
  const text = Rules.conditions(trigger, valid, '', {scope: 'the empire', rootScope: 'the empire'}).items.map(conditionPhrase).join(', ');
  return text.charAt(0).toUpperCase() + text.slice(1);
}
export function treeCards(q) {
  const fitOnly = shows[view] === 'fit';
  const cards = [];
  for (const category of Traditions.trees()) {
    const open = Traditions.available(category, valid);
    if (fitOnly && open === false) continue;
    const found = q ? [...new Set(Traditions.ids(category).flatMap(id => [id, ...(entries[id].swaps || [])])
      .filter(id => searchable(entries[id]).includes(q)).map(id => entries[id].base || id))] : [];
    const named = !!q && (category.name.toLowerCase().includes(q) || category.id.replaceAll('_', ' ').includes(q));
    if (q && !named && !found.length) continue;
    cards.push({category, open, found, named});
  }
  if (q) cards.sort((a, b) => Number(b.named) - Number(a.named) || b.found.length - a.found.length);
  return cards;
}
export function treeCard({category, open, found}) {
  const ids = Traditions.ids(category);
  const mine = ids.filter(id => selected(build, 'tradition').includes(id)).length;
  const note = open === false ? 'Not open to your empire' : open === null ? 'Requirements not verified'
    : mine ? `${mine} of ${ids.length} adopted` : '';
  const hits = found.slice(0, 4);
  return `<div class="tree-card ${open === false ? 'is-closed' : ''}">
    <button class="tree-face" data-action="tree-open" data-value="${escape(category.id)}">
      <span class="tree-card-head"><span class="icon-socket is-lg"><img src="${escape(category.icon)}" alt=""></span>
        <span class="item-meta"><b>${escape(category.name)}</b>${note ? `<small>${escape(note)}</small>` : ''}</span></span>
      <span class="tree-strip" aria-hidden="true">${treeStrip(category)}</span>
    </button>
    ${hits.length ? `<div class="tree-hits">${hits.map(id => `<button class="tree-chip" data-action="tree-open" data-value="${escape(category.id)}" data-focus="${escape(id)}">${name(id)}</button>`).join('')}${found.length > hits.length ? `<small>and ${found.length - hits.length} more</small>` : ''}</div>` : ''}
  </div>`;
}
export function treeTile(category, member) {
  const id = member.id, shown = shownTradition(id);
  const chosen = selected(build, 'tradition').includes(id);
  return `<div class="tree-slot ${chosen ? 'is-chosen' : ''}" style="grid-column:${member.column + 1} / span 2;grid-row:${member.row + 1}">
    <button class="tree-tile ${shown === inspected || id === inspected ? 'current' : ''}" data-action="focus" data-value="${escape(shown)}">
      ${treeIcon(shown, category)}<b>${name(shown)}</b>${shown !== id ? '<small>Variant for your empire</small>' : ''}</button>
    ${iconButton('toggle', chosen ? '−' : '+', id, `pick ${chosen ? 'is-remove' : ''}`, `${chosen ? 'Remove' : 'Add'} ${entries[shown].name}`)}</div>`;
}
export const openEffects = html => html.replace(/<details class="(drawer|conditional-group)" ?>(?=<summary>(?!Not met))/g, '<details class="$1" open>');
export function treeBonus(category, id, label) {
  const shown = shownTradition(id), e = entries[shown];
  const chosen = selected(build, 'tradition').includes(id);
  return `<section class="tree-bonus ${id === category.finish ? 'is-finish' : ''}" aria-label="${escape(label)}">
    <div class="tree-bonus-head">
      ${button('focus', `${treeIcon(shown, category)}<span class="item-meta"><small>${escape(label)}</small><b>${name(shown)}</b></span>`, shown, `item ${shown === inspected ? 'current' : ''}`)}
      ${iconButton('toggle', chosen ? '−' : '+', id, `pick ${chosen ? 'is-remove' : ''}`, `${chosen ? 'Remove' : 'Add'} ${e.name}`)}
    </div>
    <div class="tree-bonus-body">${openEffects(description(e, valid))}</div>
  </section>`;
}
export function treeVariantList(category) {
  const all = traditionVariants === 'all';
  const groups = Traditions.ids(category).map(id => {
    const found = Traditions.variants(id, valid);
    const list = all ? [...found.fits, ...found.others] : found.fits;
    if (!list.length) return '';
    return `<div class="tree-variant-group"><h4>${name(id)}</h4>${list.map(v => {
      const note = variantCondition(v);
      return `<div class="entry ${v === inspected ? 'current' : ''} ${v === found.active ? 'is-chosen' : ''}">
        ${button('focus', `${treeIcon(v, category)}<span class="item-meta"><b>${name(v)}</b>${note ? `<small>${escape(note)}</small>` : ''}</span>`, v, 'item')}
        ${v === found.active ? '<small class="tree-applies">Applies to your empire</small>' : found.fits.includes(v) ? '<small class="tree-applies">Fits your empire</small>' : ''}
      </div>`;
    }).join('')}</div>`;
  }).filter(Boolean);
  return groups.join('') || `<p class="tree-note">${all ? 'These traditions have no variants.' : 'No variant of these traditions applies to your empire.'}</p>`;
}
export function treeView(category) {
  const {rows} = Traditions.grid(category);
  const height = rows * (TREE_TILE + TREE_GAP) - TREE_GAP;
  const paths = Traditions.paths(category, TREE_TILE, TREE_GAP);
  const open = Traditions.available(category, valid);
  const tree = category.potential.length ? Rules.conditions(category.potential, valid, '', {scope: 'the empire', rootScope: 'the empire'}) : null;
  const variantCount = Traditions.ids(category).reduce((n, id) => n + (entries[id].swaps?.length || 0), 0);
  return `<div class="tree-view">
    ${button('tree-back', '← All tradition trees', '', 'link back-link')}
    <div class="tree-title"><span class="icon-socket is-hero"><img src="${escape(category.icon)}" alt=""></span>
      <div><h3>${escape(category.name)}</h3><p>${escape(Traditions.description(category, valid))}</p></div></div>
    ${tree?.items.length ? `<details class="requirements"><summary>${mark(open)}Requirements</summary>${conditionRows(tree.items, category.id)}</details>` : ''}
    ${treeBonus(category, category.adopt, 'Adoption effect')}
    <div class="tree-board" style="--tile-h:${TREE_TILE}rem;--tile-gap:${TREE_GAP}rem;--rows:${rows}">
      <svg class="tree-links" viewBox="0 0 6 ${height}" preserveAspectRatio="none" aria-hidden="true">${paths.map(d => `<path d="${d}"/>`).join('')}</svg>
      ${category.members.map(m => treeTile(category, m)).join('')}
    </div>
    ${treeBonus(category, category.finish, 'Finishing effect')}
    ${variantCount ? `<section class="tree-variants"><div class="tree-variants-head"><h3>Variants (${variantCount})</h3>
      ${pills('tree-variants', 'Show', [['fit', 'Fits my empire', 'Variants that apply to the open build.'], ['all', 'All variants', 'Variants for every kind of empire.']], traditionVariants)}</div>
      ${treeVariantList(category)}</section>` : ''}
  </div>`;
}
export function traditionBrowser(q) {
  setPageRows(null);
  rowObserver?.disconnect();
  if (q) traditionTree = '';
  const category = Traditions.tree(traditionTree);
  if (!category) traditionTree = '';
  if (category) { $('stage-body').innerHTML = treeView(category); return; }
  const cards = treeCards(q);
  $('stage-body').innerHTML = cards.length ? `<div class="tree-grid">${cards.map(treeCard).join('')}</div>`
    : '<p class="empty-state">Nothing matches. Clear the search or change what is shown.</p>';
}
export function traditionFacts(e) {
  const base = e.kind === 'tradition_variant' ? entries[e.base] : e;
  const category = Traditions.treeOf(base.id);
  if (!category) return '';
  const link = button('tree-open', `${escape(category.name)} tree`, category.id, 'link', 'Show the whole tree');
  const slot = base.id === category.adopt ? 'the adoption effect' : base.id === category.finish ? 'the finishing effect'
    : `tradition ${category.members.findIndex(m => m.id === base.id) + 1} of ${category.members.length}`;
  const needs = category.members.find(m => m.id === base.id)?.requires || [];
  const lines = [`<p>${e.kind === 'tradition_variant' ? `Variant of ${ref(base.id)}, ` : ''}${e.kind === 'tradition_variant' ? slot : slot.charAt(0).toUpperCase() + slot.slice(1)} in the ${link}.</p>`];
  if (needs.length) lines.push(`<p>Needs ${needs.map(ref).join(' and ')}.</p>`);
  if (e.kind === 'tradition_variant') {
    lines.push(`<p>Replaces ${ref(base.id)} for empires that meet its requirements.</p>`);
  }
  return `<div class="tree-facts" data-tree="${escape(category.id)}">${lines.join('')}</div>`;
}
export function traditionVariantsDrawer(e) {
  if (e.kind !== 'tradition' || !e.swaps?.length) return '';
  const found = Traditions.variants(e.id, valid);
  return drawer(`Variants (${e.swaps.length})`, e.swaps.map(v => {
    const note = variantCondition(v);
    return `<div class="tree-variant-row">${ref(v)}${v === found.active ? ' <small class="tree-applies">Applies to your empire</small>' : ''}${note ? `<small>${escape(note)}</small>` : ''}</div>`;
  }).join(''));
}

export function head() {
  return stageTitle('Planet', 'Test your empire on one planet.')
    + `<div class="planet-controls">${planetSettings()}${presetControl()}</div>` + planetTabs()
    + (tab === 'effects' || treeOpen() ? '' : filterRow());
}
export function effectsBody() { return jobEffectsHTML(); }
export function render() {
  const clear = $('clear-query');
  if (clear) clear.hidden = !query;
  const q = query.trim().toLowerCase().replaceAll('_',' ');
  const kind = tab;
  if (kind === 'tradition') return traditionBrowser(q);
  const mode = shows.planet;
  const active = new Set(selected(build, kind));
  let rows = catalog.filter(e => e.kind === kind && (!q || searchable(e).includes(q)));
  if (kind === 'job') {
    const shown = new Map(rows.map(e => [e.id, entries[swapOf(e) || e.id].name]));
    rows.sort((a, b) => shown.get(a.id).localeCompare(shown.get(b.id)));
  }
  if (q) {
    const rank = e => e.name.toLowerCase() === q ? 4 : e.variants?.some(id=>entries[id].name.toLowerCase()===q) ? 3 : e.name.toLowerCase().includes(q) ? 2 : e.id.toLowerCase().replaceAll('_',' ').includes(q) ? 1 : 0;
    rows.sort((a,b) => rank(b) - rank(a));
  }
  let duplicateNotes;
  if (kind === 'job' || kind === 'building') {
    if (mode !== 'all') rows = rows.filter(e => active.has(e.id) || fits(e));
    ({rows, notes:duplicateNotes} = planetRows(rows, active));
  } else duplicateNotes = namesakes(rows);
  const entryRow = e => {
    const chosen = active.has(e.id);
    const swap = swapOf(e);
    const display = swap || e.id;
    const matched = q && e.variants?.find(id=>entries[id].name.toLowerCase()===q);
    const duplicateNote = duplicateNotes.get(e.id);
    const swapNote = swap && entries[swap].name !== entries[e.id].name ? duplicateNote || e.name : '';
    const note = swapNote || (matched ? `Can become ${entries[matched].name}` : duplicateNote || '');
    const isRound = e.kind === 'civic';
    return `<div class="entry ${e.id === inspected ? 'current' : ''} ${chosen?'is-chosen':''}">
      ${button('focus', `${socket(display, `is-lg ${isRound?'is-round':''}`)}<span class="item-meta"><b>${name(display)}</b>${note ? `<small>${effectText(note,e.id,escape)}</small>` : ''}${offTag(build, e.id)}</span>`, e.id, 'item')}
      ${fields[e.kind] ? iconButton('toggle', chosen ? '−' : '+', e.id, `pick ${chosen?'is-remove':''}`, `${chosen?'Remove':'Add'} ${entries[display].name}`) : ''}
    </div>`;
  };
  $('stage-body').innerHTML = rows.slice(0, limit).map(e => entryRow(e)).join('') + (rows.length > limit ? '<div class="more-rows" aria-hidden="true"></div>'
    : rows.length ? '' : '<p class="empty-state">Nothing matches. Clear the search or change what is shown.</p>');
  const paged = rows.length > limit ? {rows, entryRow} : null;
  setPageRows(paged);
  rowObserver?.disconnect();
  if (paged) watchRows($('stage-body').querySelector('.more-rows'));
}
