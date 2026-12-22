import { $ } from './dom.js';
import { EFFECT_WEIGHT, FINDER_EFFECTS, SUBJECT_KINDS, build, candidate, check, creation, creationOptions, effectText, entries, escape, fields, finder, finderEffects, finderEffectsOpen, finderKeys, inspected, limit, list, modifierLabel, name, names, offTag, playableCivics, possible, pretty, query, resource, selected, shared, shows, socket, slotText, toggle } from './state.js';
import { button, iconButton, plural, stageTitle } from './dom.js';
import { blockReason, percentStat } from './effects.js';
import { Possible } from '../possible.js';
import { filterRow, keepOrder, namesakes, picked, rowObserver, searchable, setPageRows, setShownIds, sharedNote, shownIds, swapOf, watchRows } from './list.js';
import { subjectAliases, subjectLabel, subjectLabels } from './list.js';

export function subjectSuggestions(q) {
  if (!q) return [];
  const hit = text => { text = text.toLowerCase(); return text.includes(q) || (q.length > 3 && q.includes(text)); };
  const found = [];
  for (const {key, civics} of finder.subjects.values()) {
    if (finderKeys.includes(key)) continue;
    const count = [...civics].filter(id => playableCivics.has(id)).length;
    if (!count) continue;
    const label = subjectLabel(key);
    const alias = hit(label) ? '' : [...subjectAliases.get(key) || []].find(hit);
    if (!hit(label) && !alias) continue;
    found.push({key, label, alias, count, starts: label.toLowerCase().startsWith(q)});
  }
  return found.sort((a, b) => b.starts - a.starts || b.count - a.count).slice(0, 8);
}
export function finderHtml(q) {
  const lines = [];
  const suggestions = subjectSuggestions(q);
  if (suggestions.length) {
    lines.push(['Find civics that affect', suggestions.map(s => button('finder-add',
      `${escape(s.label)}${s.alias ? ` <small>(${escape(s.alias)})</small>` : ''} <small>${SUBJECT_KINDS[finder.subjects.get(s.key).kind]} · ${s.count}</small>`,
      s.key, '', `${plural(s.count, 'civic')} ${s.count === 1 ? 'affects' : 'affect'} ${s.label}`)).join(''), '', 'data-kind="suggest"']);
  }
  if (finderKeys.length) {
    // The effect chips fold behind a toggle that shows how many are on.
    const toggle = `<div class="pills finder-more"><button class="finder-toggle" data-action="finder-toggle" aria-expanded="${finderEffectsOpen}" aria-controls="finder-effects" title="Choose which effects count as a match">Filter by effect <small>${finderEffects.size} of ${FINDER_EFFECTS.length}</small></button></div>`;
    const names = subjectLabels(finderKeys);
    lines.push(['Affects', finderKeys.map(key => button('finder-remove', `${escape(names.get(key))} <span aria-hidden="true">×</span>`,
      key, 'active', `Remove ${names.get(key)}`)).join(''), toggle]);
    lines.push(['How', FINDER_EFFECTS.map(([effect, label, title]) =>
      `<button class="${finderEffects.has(effect) ? 'active' : ''}" data-action="finder-effect" data-value="${effect}" aria-pressed="${finderEffects.has(effect)}" title="${title}">${label}</button>`).join(''),
      '', `id="finder-effects" ${finderEffectsOpen ? '' : 'hidden'}`]);
  } else if (!q && build.civics.length) {
    const counts = finder.touched(build.civics);
    const order = {job: 0, topic: 1, resource: 2, stratum: 3};
    const top = [...counts].sort(([a, x], [b, y]) => order[finder.subjects.get(a).kind] - order[finder.subjects.get(b).kind] || y - x).slice(0, 6);
    const names = subjectLabels(top.map(([key]) => key));
    if (top.length) lines.push(['Your civics affect', top.map(([key]) => button('finder-add', escape(names.get(key)), key, '', `Show civics that also affect ${names.get(key)}`)).join('')]);
  } else if (!q) {
    lines.push(['', '<small class="finder-hint">Search a job, resource or topic, such as Politician, Unity or Slaves.</small>']);
  }
  return lines.map(([label, html, after = '', attrs = '']) =>
    `<div class="finder-line" ${attrs}>${label ? `<span>${label}</span>` : ''}<div class="pills">${html}</div>${after}</div>`).join('');
}
export function statValue(stat, value) {
  const n = Number(value);
  if (!Number.isFinite(n)) return value;
  const shown = percentStat(stat) ? `${+(n * 100).toFixed(2)}%` : `${+n.toFixed(2)}`;
  return n > 0 ? `+${shown}` : shown.replace('-', '−');
}
export function factText(f) {
  const job = f.job ? entries[f.job]?.name || pretty(f.job) : '';
  const via = f.via ? ` through ${entries[f.via]?.name || pretty(f.via)}` : '';
  const conditions = f.conditional ? ' (with conditions)' : '';
  const resource = key => entries[`resource:${key}`]?.name || pretty(key);
  if (f.effect === 'jobs') return `Adds ${job} jobs${via}${conditions}`;
  if (f.removes) return `Removes ${job} jobs${conditions}`;
  if (f.effect === 'change') {
    if (f.variant) return `Turns ${job} into ${entries[f.variant].name}${conditions}`;
    return (f.relation === 'gates' ? `Changes who can work ${job}` : `Changes which pops take ${job}`) + conditions;
  }
  const change = f.resource ? `${f.side === 'upkeep' ? 'upkeep' : 'produces'} ${statValue('', f.value)} ${resource(f.resource)}`
    : `${modifierLabel(f.stat)} ${statValue(f.stat, f.value)}`;
  if (f.effect === 'via') return `Grants ${job}${via}: ${change}${conditions}`;
  if (job && f.resource) return `${job} ${change}${conditions}`;
  return `${job ? `${job}: ` : ''}${change}${conditions}`;
}
export const factScore = list => list.reduce((sum, f) => sum + EFFECT_WEIGHT[f.effect], 0);
export function factLines(list) {
  const hits = f => finderKeys.filter(key => f.subjects.has(key)).length;
  const ranked = [...list].sort((a, b) => hits(b) - hits(a) || EFFECT_WEIGHT[b.effect] - EFFECT_WEIGHT[a.effect]);
  // Facts that name a chosen subject no earlier fact named come first, so the visible
  // lines show why the civic matches each subject.
  const covered = new Set(), first = [], rest = [];
  for (const f of ranked) {
    const fresh = finderKeys.filter(key => f.subjects.has(key) && !covered.has(key));
    (fresh.length ? first : rest).push(f);
    for (const key of fresh) covered.add(key);
  }
  const sorted = [...first, ...rest];
  const grants = new Map(), texts = [];
  for (const f of sorted) {
    if (f.effect !== 'jobs') { texts.push(factText(f)); continue; }
    if (!grants.has(f.job)) {
      grants.set(f.job, {direct: false, vias: new Set(), conditional: true});
      texts.push(f.job);
    }
    const grant = grants.get(f.job);
    if (f.via) grant.vias.add(entries[f.via]?.name || pretty(f.via));
    else grant.direct = true;
    grant.conditional &&= f.conditional;
  }
  return [...new Set(texts.map(text => {
    const grant = grants.get(text);
    if (!grant) return text;
    const vias = [...grant.vias];
    const through = vias.length > 2 ? `${vias.slice(0, 2).join(', ')} and others` : vias.join(' and ');
    return `Adds ${entries[text]?.name || pretty(text)} jobs${through ? `${grant.direct ? ', also' : ''} through ${through}` : ''}${grant.conditional ? ' (with conditions)' : ''}`;
  }))];
}

export function head() {
  return stageTitle('Civics', `Choose up to ${plural(check.civicLimit, 'civic')}.`, `<span class="slot-counter ${check.slotsFull ? 'is-over' : ''}">${slotText(check)}</span>`) + filterRow();
}
export function render() {
  const clear = $('clear-query');
  if (clear) clear.hidden = !query;
  const q = query.trim().toLowerCase().replaceAll('_',' ');
  const mode = shows.civics;
  const active = new Set(selected(build, 'civic'));
  if ($('finder')) $('finder').innerHTML = finderHtml(q);
  let rows = creationOptions.filter(e => e.kind === 'civic' && (!q || searchable(e).includes(q)));
  const found = finderKeys.length ? finder.search(finderKeys, finderEffects) : null;
  if (found) {
    rows = rows.filter(e => found.has(e.id));
    rows.sort((a, b) => factScore(found.get(b.id)) - factScore(found.get(a.id)));
  }
  const known = new Set([...check.errors, check.ethicsText]);
  const blockers = result => result.blocking.filter(text => !known.has(text));
  const available = e => !active.has(e.id) && !blockers(candidate(e.id)).length;
  if (mode === 'shared') {
    rows = rows.filter(e => shared.has(e.id));
    rows.sort((a,b) => shared.get(b.id).size - shared.get(a.id).size);
  }
  if (mode === 'fit') rows = rows.filter(e => active.has(e.id) || available(e));
  if (mode === 'possible') rows = rows.filter(e => {
    if (active.has(e.id) || available(e)) return true;
    if (!possible.has(e.id)) possible.set(e.id, Possible.canTake(creation, e.id));
    return possible.get(e.id);
  });
  if (q) {
    const rank = e => e.name.toLowerCase() === q ? 4 : e.variants?.some(id=>entries[id].name.toLowerCase()===q) ? 3 : e.name.toLowerCase().includes(q) ? 2 : e.id.toLowerCase().replaceAll('_',' ').includes(q) ? 1 : 0;
    rows.sort((a,b) => rank(b) - rank(a));
  }
  rows.sort((a,b) => Number(available(b)) - Number(available(a)));
  rows.sort((a,b) => Number(active.has(b.id)) - Number(active.has(a.id)));
  if (picked) rows = keepOrder(rows, shownIds);
  setShownIds(rows.map(e => e.id));
  const duplicateNotes = namesakes(rows);
  const entryRow = e => {
    const chosen = active.has(e.id);
    const result = !chosen ? candidate(e.id) : null;
    const conflict = result && blockers(result).length;
    const reason = conflict ? blockReason(e, result) : '';
    const lines = found ? factLines(found.get(e.id)) : [];
    const jobNote = found ? lines.slice(0, 2).join('; ')
      : mode === 'shared' && shared.has(e.id) ? sharedNote(shared.get(e.id)) : '';
    const swap = swapOf(e);
    const display = swap || e.id;
    const matched = q && e.variants?.find(id=>entries[id].name.toLowerCase()===q);
    const duplicateNote = duplicateNotes.get(e.id);
    const swapNote = swap && entries[swap].name !== entries[e.id].name ? duplicateNote || e.name : '';
    const note = swapNote || (matched ? `Can become ${entries[matched].name}` : jobNote || duplicateNote || '');
    const isRound = e.kind === 'civic';
    return `<div class="entry ${e.id === inspected ? 'current' : ''} ${chosen?'is-chosen':''} ${conflict?'is-conflict':''}">
      ${button('focus', `${socket(display, `is-lg ${isRound?'is-round':''}`)}<span class="item-meta"><b>${name(display)}</b>${note ? `<small>${effectText(note,e.id,escape)}${lines.length > 2 && note === jobNote ? `; and ${lines.length - 2} more` : ''}</small>` : ''}${offTag(build, e.id)}</span>`, e.id, 'item')}
      ${fields[e.kind] ? iconButton('toggle', chosen ? '−' : '+', e.id, `pick ${chosen?'is-remove':''}`, `${chosen?'Remove':'Add'} ${entries[display].name}`) : ''}
      ${reason ? `<div class="block-reason">${names(reason,e.id)}</div>` : ''}
    </div>`;
  };
  $('stage-body').innerHTML = rows.slice(0, limit).map(e => entryRow(e)).join('') + (rows.length > limit ? '<div class="more-rows" aria-hidden="true"></div>'
    : rows.length ? '' : '<p class="empty-state">Nothing matches. Clear the search or change what is shown.</p>');
  const paged = rows.length > limit ? {rows, entryRow} : null;
  setPageRows(paged);
  rowObserver?.disconnect();
  if (paged) watchRows($('stage-body').querySelector('.more-rows'));
}
