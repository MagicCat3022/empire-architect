import { $, pills } from './dom.js';
import { aliases, baseJob, build, civicRelations, eligible, entries, finder, jobAliases, labels, limit, links, list, modifierName, name, names, originSort, escape, pretty, query, search, selected, setLimit, shows, shared, tab, targets, unmark, usable, valid, view } from './state.js';
import { failingLeaves } from './effects.js';
import { Rules } from '../rules.js';
import { Economy } from '../economy.js';

export function subjectLabel(key) {
  const {kind, id, label} = finder.subjects.get(key);
  if (label) return label;
  return entries[kind === 'resource' ? `resource:${id}` : id]?.name || pretty(id);
}
export function subjectLabels(keys) {
  const groups = new Map();
  for (const key of keys) {
    const name = subjectLabel(key);
    if (!groups.has(name)) groups.set(name, []);
    groups.get(name).push(key);
  }
  const labels = new Map();
  for (const [name, group] of groups) {
    const jobs = group.map(key => finder.subjects.get(key)).every(s => s.kind === 'job' && entries[s.id])
      ? jobLabels(group.map(key => entries[finder.subjects.get(key).id])) : [];
    group.forEach((key, i) => labels.set(key, group.length > 1 && jobs[i] && jobs[i] !== 'Standard' ? `${jobs[i]} ${name}` : name));
  }
  return labels;
}
export const subjectAliases = new Map();
for (const e of Object.values(entries)) {
  if (e.kind !== 'variant' && !jobAliases.has(e.id)) continue;
  const key = `job:${baseJob(e.id)}`;
  if (!finder.subjects.has(key) || e.name === subjectLabel(key)) continue;
  if (!subjectAliases.has(key)) subjectAliases.set(key, new Set());
  subjectAliases.get(key).add(e.name);
}
export function searchable(e) {
  if (!search.has(e.id)) {
    const text = [e.id, e.name, unmark(e.desc), unmark(e.effects), ...(aliases[e.id] || [])];
    function walk(script) {
      for (const [k,,v] of script) {
        text.push(k, modifierName(k));
        if (Array.isArray(v)) walk(v); else text.push(v, entries[v]?.glossaryOnly ? '' : entries[v]?.name);
      }
    }
    walk(e.script);
    for (const id of e.variants || []) text.push(entries[id]?.name,...(aliases[id] || []));
    for (const key of targets.get(e.id) || []) text.push(key, entries[key]?.name);
    for (const rel of civicRelations.get(e.id) || []) {
      text.push(rel.job, entries[rel.job]?.name, rel.variant, entries[rel.variant]?.name, rel.via, entries[rel.via]?.name, rel.detail, rel.relation);
    }
    for (const linked of links.get(e.id) || []) {
      if (entries[linked]?.kind === 'job' || entries[linked]?.kind === 'variant') text.push(linked, entries[linked].name);
    }
    search.set(e.id, text.join(' ').replaceAll('_',' ').toLowerCase());
  }
  return search.get(e.id);
}
export let picked = null, shownIds = [];
export const setPicked = v => { picked = v; };
export const setShownIds = v => { shownIds = v; };
export function keepOrder(rows, before) {
  const place = new Map(before.map((id, i) => [id, i]));
  const brought = new Map();
  let anchor = '';
  for (const e of rows) {
    if (place.has(e.id)) { anchor = e.id; continue; }
    if (!brought.has(anchor)) brought.set(anchor, []);
    brought.get(anchor).push(e);
  }
  const kept = rows.filter(e => place.has(e.id)).sort((a, b) => place.get(a.id) - place.get(b.id));
  return [...(brought.get('') || []), ...kept.flatMap(e => [e, ...(brought.get(e.id) || [])])];
}
export function holdRow({id, top}) {
  const row = document.querySelector(`#stage-body [data-action="toggle"][data-value="${id}"]`)?.closest('.entry');
  if (!row) return;
  const body = $('stage-body');
  const scroller = getComputedStyle(body).overflowY === 'visible' ? document.scrollingElement : body;
  scroller.scrollTop += row.getBoundingClientRect().top - top;
}
export let pageRows = null, rowObserver = null;
export const setPageRows = v => { pageRows = v; };
export function watchRows(marker) {
  const body = $('stage-body');
  const root = getComputedStyle(body).overflowY === 'visible' ? null : body;
  if (rowObserver?.root !== root) {
    rowObserver?.disconnect();
    rowObserver = new IntersectionObserver(moreRows, {root, rootMargin: '100% 0px'});
  }
  rowObserver.observe(marker);
}
export function moreRows(found, observer) {
  const marker = found.find(f => f.isIntersecting)?.target;
  if (!marker) return;
  observer.unobserve(marker);
  if (!pageRows || !marker.isConnected) return;
  const {rows, entryRow} = pageRows;
  marker.insertAdjacentHTML('beforebegin', rows.slice(limit, limit + 50).map(e => entryRow(e)).join(''));
  setLimit(limit + 50);
  if (limit >= rows.length) { marker.remove(); pageRows = null; }
  // Observing again reports the marker's position at once, so a tall screen keeps filling.
  else observer.observe(marker);
}
export const softKinds = new Set(['technology','tradition']);
export function fit(e) {
  if (!usable.has(e.id)) {
    const sections = eligible(e.id, valid) ? Rules.requirements(e, valid) : null;
    let rank = sections ? 2 : 0;
    for (const {ok, tree} of sections || []) {
      if (ok === false) {
        const leaves = failingLeaves(tree, []);
        if (!leaves.length || leaves.some(n => !softKinds.has(entries[n.value]?.kind))) { rank = 0; break; }
        rank = Math.min(rank, 1);
      } else if (ok === null) rank = Math.min(rank, 1);
    }
    usable.set(e.id, rank);
  }
  return usable.get(e.id);
}
export const fits = e => fit(e) > 0;
export const swapOf = e => view === 'planet' && e.variants?.length ? Economy.activeVariant(e,valid) : '';
export const jobTagRules = [
  ['is_lithoid', 'yes', 'Lithoid'],
  ['is_infernal', 'yes', 'Infernal'],
  ['is_robotic_species', 'yes', 'Robot'],
  ['is_robotic', 'yes', 'Robot'],
  ['is_hive_empire', 'yes', 'Hive'],
  ['is_machine_empire', 'yes', 'Machine'],
  ['is_wilderness_empire', 'yes', 'Wilderness'],
  ['is_fallen_empire', 'yes', 'Fallen empire'],
  ['is_pirate_empire', 'yes', 'Pirate'],
  ['has_trait', 'trait_nascent_stage', 'Nascent'],
  ['has_pop_group_flag', 'event_purge', 'Event purge'],
  ['has_global_flag', 'galactic_crisis_happened', 'Crisis purge'],
  ['is_low_tech_start', 'yes', 'Low-tech start'],
  ['has_modifier', 'slave_colony', 'Slave colony'],
];
export function jobTags(e) {
  const tags = [];
  const add = tag => { if (!tags.includes(tag)) tags.push(tag); };
  if (/PrimPlayer_primitive_jobs|PrimPlay_buildings|primitive_buildings/.test(e.source)) add('Primitive');
  if (/overlord_jobs/.test(e.source)) add('Overlord');
  if (/overlord_holdings/.test(e.source)) add('Holding');
  if (/13_fallen_empire_buildings/.test(e.source)) add('Fallen empire');
  if (/21_wilderness_buildings/.test(e.source)) add('Wilderness');
  if (/24_nomads_buildings/.test(e.source)) add('Nomad');
  if (/branch_office_buildings/.test(e.source)) add('Branch office');
  if (e.kind === 'building' && /hive/.test(e.id)) add('Hive');
  if (e.kind === 'building' && /_pc_gaia/.test(e.id)) add('Gaia');
  const walk = (block, collect = true) => {
    for (const row of block || []) {
      if (!Array.isArray(row) || row.length !== 3) continue;
      const [key, , value] = row;
      if (Array.isArray(value)) {
        if (key === 'OR') walk(value, false);
        else if (!['NOT', 'NOR', 'NAND'].includes(key)) walk(value, collect);
        continue;
      }
      if (!collect) continue;
      if (key === 'is_primitive' && value === 'yes') add('Primitive');
      if (key === 'is_situation_type' && value === 'PrimPlayer_situation') add('Primitive');
      const rule = jobTagRules.find(([k]) => k === key);
      if (rule && rule[1] === value) add(rule[2]);
    }
  };
  for (const field of ['possible', 'possible_pre_triggers', 'potential']) {
    const block = e.script.find(([key]) => key === field)?.[2];
    if (Array.isArray(block)) walk(block);
  }
  return tags;
}
export function jobCategory(e) {
  const category = e.script?.find(([key]) => key === 'category')?.[2];
  return entries[`concept:pop_cat_${category}`]?.name || '';
}
export function jobLabels(list) {
  const info = list.map(e => ({tags: jobTags(e), category: jobCategory(e)}));
  const categories = new Set(info.map(x => x.category).filter(Boolean));
  const tidy = parts => parts.map((part, i) => i ? part[0].toLowerCase() + part.slice(1) : part).join(', ');
  let labels = info.map(x => x.tags.length ? tidy(x.tags) : categories.size > 1 && x.category ? x.category : 'Standard');
  if (new Set(labels).size === labels.length) return labels;
  labels = info.map(x => {
    const parts = [...x.tags];
    if (categories.size > 1 && x.category && !parts.includes(x.category)) parts.push(x.category);
    return parts.length ? tidy(parts) : 'Standard';
  });
  return labels;
}
export function variantContexts(list) {
  const bases = list.map(e => entries[e.base]);
  return jobLabels(bases).map((label, i) => label === 'Standard' ? bases[i].name : `${label} ${bases[i].name}`);
}
export const audienceKey = /^(?:authority|species_archetype|species_class|is_nomadic)$/;
export const acronyms = {ai: 'AI', npc: 'NPC'};
export const contextWords = (words, skip) => words.flatMap((w, i) => {
  if (skip(w)) return [];
  if (w === 'non') return words[i + 1] ? [`non-${words[i + 1]}`] : [];
  if (/^\d+$/.test(w)) return [`tier ${w}`];
  return acronyms[w] ? [acronyms[w]] : /^[a-z]{3,}$/.test(w) ? [w] : [];
});
export const contextCache = new Map();
export function contextLabels(group) {
  const key = group.map(e => e.id).join();
  if (contextCache.has(key)) return contextCache.get(key);
  const wordsOf = e => e.id.replace(/^PrimPlayer_|^\w+:/, '').toLowerCase().split('_');
  const shared = wordsOf(group[0]).filter(w => group.every(e => wordsOf(e).includes(w)));
  const tidy = text => text.replace(/^(?:the|an?)\s+/i, '').replace(/^./, c => c.toUpperCase());
  const infos = group.map(e => {
    const leaves = Rules.requirements(e, valid).flatMap(s => s.granted ? [] : s.tree.items.filter(n => n.type === 'leaf' && !n.invert));
    const nameWords = e.name.toLowerCase().split(/[^a-z0-9]+/);
    return {
      primitive: e.id.startsWith('PrimPlayer_'),
      facts: [...new Set(leaves.filter(l => audienceKey.test(l.key)).map(l => tidy(l.text)))],
      added: tidy(contextWords(wordsOf(e), w => shared.includes(w) || nameWords.includes(w)).join(' ')),
    };
  });
  const labels = infos.map((info, i) => {
    const others = infos.filter((_, j) => j !== i);
    return [
      ...(info.primitive && others.every(o => !o.primitive) ? ['Primitive'] : []),
      ...info.facts.filter(f => others.every(o => !o.facts.includes(f) && o.added !== f)),
      ...(others.every(o => o.added !== info.added) ? [info.added] : []),
    ].find(Boolean) || 'Standard';
  });
  // A label two entries share tells them apart from neither, so those entries get no note.
  const distinct = labels.map(label => labels.filter(other => other === label).length === 1 ? label : '');
  contextCache.set(key, distinct);
  return distinct;
}
export function namesakes(list) {
  const groups = new Map(), notes = new Map();
  for (const e of list) {
    if (e.kind === 'authority_variant' || e.kind === 'tradition_variant') continue;
    const key = `${e.kind}|${e.name}`;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(e);
  }
  for (const group of groups.values()) {
    if (group.length < 2) continue;
    const kind = group[0].kind;
    if (kind === 'variant') {
      // Variants of one base job that share a name have nothing to tell them apart.
      const texts = variantContexts(group);
      if (new Set(texts).size === group.length) group.forEach((e, i) => { if (texts[i] !== e.name) notes.set(e.id, texts[i]); });
      continue;
    }
    const texts = kind === 'job' || kind === 'building' ? jobLabels(group) : contextLabels(group);
    group.forEach((e, i) => { if (texts[i]) notes.set(e.id, texts[i]); });
  }
  return notes;
}
export function planetRows(rows, active) {
  const groups = new Map();
  for (const e of rows) {
    const key = entries[swapOf(e) || e.id].name;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(e);
  }
  const keep = new Set(), notes = new Map();
  for (const group of groups.values()) {
    const rank = e => active.has(e.id) ? 3 : fit(e);
    const best = Math.max(...group.map(rank));
    const fitting = best ? group.filter(e => rank(e) === best) : [];
    if (fitting.length < 2) { keep.add((fitting[0] || group[0]).id); continue; }
    const labels = jobLabels(fitting);
    for (const [i,e] of fitting.entries()) {
      keep.add(e.id);
      const swapped = swapOf(e);
      notes.set(e.id, swapped && labels[i] !== 'Standard' ? `${labels[i]} ${e.name}` : labels[i]);
    }
  }
  return {rows: rows.filter(e => keep.has(e.id)), notes};
}
export function sharedNote(keys) {
  const sorted = [...keys].sort((a,b) => Number(entries[b]?.kind === 'job') - Number(entries[a]?.kind === 'job'));
  const names = [...new Set(sorted.map(k => entries[k]?.name || modifierName(k) || pretty(k.replace(/^resource:/, ''))))];
  return `Shares ${names.slice(0,3).join(', ')}${names.length > 3 ? ' and more' : ''}`;
}

export const listKind = () => view === 'origin' ? 'origin' : view === 'civics' ? 'civic' : tab;
export function selectField(id, label, options, value) {
  return `<label class="field"><span>${label}</span><select id="${id}">${options.map(([v, text]) =>
    `<option value="${escape(v)}" ${v === value ? 'selected' : ''}>${escape(text)}</option>`).join('')}</select></label>`;
}
export function filterRow() {
  const kind = listKind();
  const noun = labels[kind].toLowerCase();
  const fieldsHtml = [`<div class="search-bar">
    <svg class="search-icon nav-icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg>
    <input type="search" id="query" aria-label="Search ${noun}" placeholder="Search ${noun}" value="${escape(query)}">
    <button id="clear-query" class="clear-btn" data-action="clear-query" aria-label="Clear search" ${query ? '' : 'hidden'}>×</button>
  </div>`];
  if (view === 'origin' || view === 'civics') {
    const noun = view === 'civics' ? 'Civics' : 'Origins';
    const options = [
      ['fit', 'Available', `${noun} your current picks allow.`],
      ['possible', 'Reachable', `${noun} you can still unlock by adding picks, without removing any.`],
      ['all', 'Everything', `Every ${view === 'civics' ? 'civic' : 'origin'}, including ones your picks rule out.`],
    ];
    if (view === 'civics' && build.civics.length) options.push(['shared', 'Overlap', 'Civics that change the same job or resource as yours.']);
    if (view === 'origin') fieldsHtml.push(selectField('origin-sort', 'Order', [['game', 'Game order'], ['name', 'Name']], originSort));
    fieldsHtml.push(pills('show', 'Show', options, shows[view]));
  } else if (view === 'planet' && (kind === 'job' || kind === 'building')) {
    fieldsHtml.push(pills('show', 'Show', [['fit', 'Available', `${labels[kind]} this empire can use.`], ['all', 'Everything', `Every ${kind}.`]], shows.planet));
  }
  if (kind === 'tradition') {
    fieldsHtml.push(pills('show', 'Show', [['fit', 'Open to me', 'Trees this empire can adopt.'], ['all', 'All trees', 'Every tradition tree, including ones this empire cannot adopt.']], shows.planet));
  }
  const row = `<div class="filter-row">${fieldsHtml.join('')}</div>`;
  return row + (view === 'civics' ? '<div id="finder" class="finder"></div>' : '');
}
