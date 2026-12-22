import { $, button, drawer, stageTitle } from './dom.js';
import { amount, build, compareIndex, conditional, economy, entries, escape, fields, modifierLabel, modifiers, name, offTag, planet, pretty, ref, resource, saved, selected, setCompareIndex, unavailable } from './state.js';
import { description, modifierHTML, statAmount } from './effects.js';
import { selectField } from './list.js';
import { verdict } from './report.js';
import { conditionNote } from './review.js';
import { costTag, rowEffects } from './species.js';
import { Rules } from '../rules.js';
import { Economy } from '../economy.js';
import { Traits } from '../traits.js';
import { Views } from '../views.js';
import { Saves } from '../saves.js';

const CATEGORIES = [
  ['species', 'Species class'], ['trait', 'Traits'], ['home', 'Homeworld'], ['origin', 'Origin'],
  ['authority', 'Authority'], ['ethic', 'Ethics'], ['civic', 'Civics'], ['job', 'Jobs'],
  ['building', 'Buildings'], ['technology', 'Technologies'], ['tradition', 'Traditions'],
];

// A pick of one empire: two empires hold the same pick when the keys match. `label` is the pick by
// name and `detail` is the pick with what it does.
const item = (key, label, detail = label) => ({ key, label, detail });

function speciesItems(b) {
  const cls = DATA.speciesClasses?.find(c => c.id === b.species);
  if (!cls) return [];
  const portrait = cls.portrait ? `<img class="compare-portrait" src="icons/portraits/${escape(cls.portrait)}.webp" alt="">` : '';
  return [item(cls.id, `<span class="compare-species">${portrait}${escape(cls.name)}</span>`)];
}

// An origin or civic can set the homeworld. Otherwise the empire has the climate it picked.
function homeItems(b) {
  const fixed = [b.origin, ...b.civics].flatMap(id => entries[id]?.script || [])
    .find(([key]) => key === 'habitability_preference' || key === 'homeworld')?.[2];
  const planetClass = fixed || { wet: 'pc_continental', dry: 'pc_desert', cold: 'pc_arctic' }[b.climate];
  const label = fixed ? DATA.homeworlds?.[fixed] || pretty(fixed.replace(/^pc_/, '')) : pretty(b.climate);
  const globe = DATA.homeworlds?.[planetClass] ? `<img class="globe" src="icons/planets/${escape(planetClass)}.webp" alt="">` : '';
  return [item(label, `<span class="compare-species">${globe}${escape(label)}</span>`)];
}

function traitItems(b) {
  return Traits.active(b).filter(id => DATA.traits?.[id]).map(id => item(id, ref(id),
    `<div class="compare-pick-name">${ref(id)}${DATA.traits[id].cost ? costTag(DATA.traits[id].cost) : ''}</div>
    <div class="compare-effects">${rowEffects(id)}</div>`));
}

function entryItems(b, kind) {
  return selected(b, kind).map(id => {
    const label = `${ref(id)}${offTag(b, id, true)}`;
    // The flavor text says nothing about the choice between two empires.
    return item(`${id}${b.disabled.includes(id) ? ' off' : ''}`, label,
      `<div class="compare-pick-name">${label}</div>
      <div class="compare-effects">${description({ ...entries[id], desc: '' }, b)}</div>`);
  });
}

// Planet page picks. A job shows the variant the empire works, as the sidebar does.
function planetItems(b, kind, result) {
  return selected(b, kind).map(id => {
    const row = kind === 'job' && Economy.rowFor(result, id);
    const shown = row ? row.variant || row.id : id;
    const count = kind === 'job' || kind === 'building' ? `${b[fields[kind]][id]} × ` : '';
    return item(`${count}${shown}`, `${count}${ref(shown)}`);
  });
}

const setup = (b, result) => ({
  species: speciesItems(b),
  trait: traitItems(b),
  home: homeItems(b),
  ...Object.fromEntries(['origin', 'authority', 'ethic', 'civic'].map(kind => [kind, entryItems(b, kind)])),
  ...Object.fromEntries(planet.map(kind => [kind, planetItems(b, kind, result)])),
});

// Splits two lists into what only the first holds, what only the second holds and what both hold.
function split(mine, theirs, key = x => x.key) {
  const keys = list => new Set(list.map(key));
  const own = keys(mine), other = keys(theirs);
  return {
    mine: mine.filter(x => !other.has(key(x))),
    theirs: theirs.filter(x => !own.has(key(x))),
    same: mine.filter(x => other.has(key(x))),
  };
}

// The modifiers of an empire's picks and traits. A civic or origin that is off on this planet adds
// nothing, as in the resource totals.
function summary(b) {
  const on = id => !b.disabled.includes(id);
  const live = { ...b, origin: on(b.origin) ? b.origin : '', civics: b.civics.filter(on) };
  const picks = [live.origin, live.authority, ...live.ethics, ...live.civics].filter(id => entries[id]);
  const { rows, conditional: apart } = Economy.summarize(picks, { modifiers, conditional }, live);
  return { rows: new Map(rows.map(row => [row.stat, row])), conditional: apart, live };
}

function modifierCell(stat, row) {
  if (!row) return '<td>—</td>';
  const label = modifierLabel(stat);
  const sources = row.sources.map(source => `<li>${ref(source.id)}${row.sources.length > 1 ? ` ${statAmount(stat, source.value, undefined, label)}` : ''}</li>`);
  return `<td>${statAmount(stat, row.total, undefined, label)}<ul class="compare-sources">${sources.join('')}</ul></td>`;
}

const round = value => Number(value.toFixed(6));

// The rows of a two-empire table, those that differ apart from those that do not. A row that
// differs ends with what the saved empire changes.
function compareTable(keys, value, row, change) {
  const delta = key => round(value(1, key) - value(0, key));
  return {
    differing: keys.filter(delta).map(key => `<tr>${row(key)}<td>${change(key, delta(key))}</td></tr>`),
    same: keys.filter(key => !delta(key)).map(key => `<tr>${row(key)}</tr>`),
  };
}

function table(first, names, rows, change = false) {
  if (!rows.length) return '';
  return `<table class="compare-table"><thead><tr><th>${first}</th>${names.map(n => `<th>${n}</th>`).join('')}${change ? '<th>Change</th>' : ''}</tr></thead>
    <tbody>${rows.join('')}</tbody></table>`;
}

function conditionalItem({ id, stat, value, trigger, scale, applies }, b) {
  const label = modifierHTML(stat, id);
  return item(JSON.stringify([id, stat, value, trigger, scale]), '',
    `<div class="compare-conditional">
      <div class="stat-row"><span>${ref(id)}: ${label}</span>${statAmount(stat, value, undefined, modifierLabel(stat))}</div>
      ${conditionNote({ id, trigger, scale, applies }, b)}
    </div>`);
}

const cell = (items, empty = '—') => `<div class="compare-side">${items.length ? items.map(x => x.detail).join('') : empty}</div>`;
const setupRow = (label, mine, theirs, empty, note = '') => `<section class="compare-row" aria-label="${label}"><h4>${label}${note ? `<small>${note}</small>` : ''}</h4>${cell(mine, empty)}${cell(theirs, empty)}</section>`;

export function renderCompare() {
  const head = $('stage-head'), body = $('stage-body');
  const choices = Views.compareRows(build, saved);
  const chosen = choices.find(([, i]) => i === compareIndex) || choices[0];
  const other = chosen?.[0];
  if (chosen) setCompareIndex(chosen[1]);
  head.innerHTML = stageTitle('Compare', '');
  if (!other) {
    body.innerHTML = `<div class="compare-empty">
      <h3>Nothing to compare yet</h3>
      <p>${saved.length ? 'Your saved empires match the open one. Change this empire or save another to compare them.'
        : 'Save this empire from the Empire menu, then change it or save another to see them side by side.'}</p>
      ${saved.length ? '' : button('save', 'Save empire', '', 'primary')}
    </div>`;
    return;
  }
  const missing = [...unavailable(other), ...unavailable(build)];
  if (missing.length) {
    body.innerHTML = `<div class="empty-state">
      <h3>Unavailable entries</h3>
      <p>Remove unavailable entries before comparing: ${missing.map(name).join(', ')}.</p>
      ${button('saved', 'Open saved empires', '', 'primary')}
    </div>`;
    return;
  }
  const when = b => new Date(Saves.savedAt(b)).toLocaleString(undefined, {dateStyle:'medium', timeStyle:'medium'});
  const againstOptions = choices.map(([b, i]) => [String(i), saved.some(o => o !== b && o.name === b.name) ? `${b.name} · ${when(b)}` : b.name]);
  head.innerHTML = `${stageTitle('Compare', '')}<div class="filter-row">${selectField('against', 'With', againstOptions, String(compareIndex))}</div>`;

  const builds = [build, other];
  const results = [economy, Economy.calculate(other)];
  const names = builds.map(b => escape(b.name));
  const [mine, theirs] = builds.map((b, i) => setup(b, results[i]));
  const picks = CATEGORIES.map(([kind, label]) => ({ kind, label, ...split(mine[kind], theirs[kind]) }));
  const differing = picks.filter(row => row.mine.length || row.theirs.length);

  const summaries = builds.map(summary);
  const stats = [...new Set(summaries.flatMap(s => [...s.rows.keys()]))]
    .sort((a, b) => modifierLabel(a).localeCompare(modifierLabel(b)));
  const total = (i, stat) => summaries[i].rows.get(stat)?.total ?? 0;
  const modifierRows = compareTable(stats, total,
    stat => `<th scope="row">${modifierHTML(stat)}</th>${summaries.map(s => modifierCell(stat, s.rows.get(stat))).join('')}`,
    (stat, delta) => statAmount(stat, delta, undefined, modifierLabel(stat)));

  const resources = [...new Set(results.flatMap(r => Object.keys(r.net)))];
  const net = (i, key) => results[i].net[key] || 0;
  const resourceRows = compareTable(resources.filter(key => net(0, key) || net(1, key)), net,
    key => `<th scope="row">${resource(key)}</th><td>${amount(net(0, key))}</td><td>${amount(net(1, key))}</td>`,
    (_key, delta) => amount(delta));

  const apart = split(...summaries.map(s => s.conditional.map(row => conditionalItem(row, s.live))));
  const conditionalDiffers = apart.mine.length || apart.theirs.length;

  // A conflict or an unverified requirement decides between two empires, whether or not they differ.
  const checks = builds.map(b => Rules.check(b, true));
  const troubled = checks.some(result => { const { conflicts, unknown } = Views.tally(result); return conflicts.length || unknown.length; });
  const equal = !differing.length && !modifierRows.differing.length && !resourceRows.differing.length && !conditionalDiffers;
  const anyOff = builds.some(b => [b.origin, ...b.civics].some(id => b.disabled.includes(id)));

  const column = (i, verb) => `<div><b>${names[i]}</b><small>${i ? 'Saved' : 'Open now'}${equal ? '' : ` · ${verb}`}</small></div>`;
  const grid = [
    troubled ? `<section class="compare-row" aria-label="Conflicts"><h4>Conflicts</h4>${checks.map(result => `<div class="compare-side">${verdict(result)}</div>`).join('')}</section>` : '',
    ...differing.map(row => setupRow(row.label, row.mine, row.theirs, row.kind === 'species' ? 'Automatic' : undefined)),
    conditionalDiffers ? setupRow('Conditional modifiers', apart.mine, apart.theirs, undefined, 'Not added to any total') : '',
  ].join('');

  const sameList = picks.filter(row => row.same.length)
    .map(row => `<dt>${row.label}</dt><dd>${row.same.map(x => `<span>${x.label}</span>`).join('')}</dd>`).join('');
  const same = [
    sameList ? `<dl class="compare-same">${sameList}</dl>` : '',
    table('Modifier', names, modifierRows.same),
    table('Monthly resource', names, resourceRows.same),
    apart.same.length ? `<h4>Conditional modifiers</h4><p class="inspector-hint">Not added to any total.</p>${apart.same.map(x => x.detail).join('')}` : '',
  ].join('');

  body.innerHTML = `
    <div class="compare-view">
    ${anyOff ? '<p class="inspector-hint">Totals leave out civics and origins that are off on this planet.</p>' : ''}
    ${equal ? '<p class="compare-equal">These two empires are the same.</p>' : ''}
    ${grid ? `<div class="compare-diff"><div class="compare-heads">${column(0, 'you give up')}${column(1, 'you gain')}</div>${grid}</div>` : ''}
    ${modifierRows.differing.length ? `<section class="dossier-section"><h3>Empire modifiers</h3>
      <p class="inspector-hint">From origin, authority, ethics, civics and traits.</p>
      ${table('Modifier', names, modifierRows.differing, true)}</section>` : ''}
    ${resourceRows.differing.length ? `<section class="dossier-section"><h3>Monthly resource balance</h3>
      ${table('Resource', names, resourceRows.differing, true)}</section>` : ''}
    ${drawer('Same in both', same)}
    </div>`;
  // What a pick does is the answer here, so its conditional effects are open, except those the empire cannot get.
  for (const fold of body.querySelectorAll('.compare-effects .drawer:has(.conditional-group), .compare-effects .conditional-group:not(:has(> .conditional-unmet))'))
    fold.setAttribute('open', '');
}

export function head() { return stageTitle('Compare', ''); }

export const render = renderCompare;
