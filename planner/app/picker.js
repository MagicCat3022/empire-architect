// What the Civics and Origin screens share: the one field with its filters and typed search, the
// "Can take now" switch, the reason groups and the detail panel.
import { $, button, stageTitle } from './dom.js';
import { amount, artOf, limits, ref, targets, blank, build, candidate, candidateBuild, check, creationOptions, effectText, entries, everyName, escape, filters, finder, inspected, link, name, originSort, query, shows, socket, stepOf, stripBullet, tokenText, paragraphs, baseJob, valid, view } from './state.js';
import { blockReason, conditionalEffects, councilorPositions, effects, jobChanges, jobImpact, startBuildings } from './effects.js';
import { conditionRows } from './report.js';
import { jobTags } from './list.js';
import { Filters, positiveEthics } from '../filters.js';
import { Economy } from '../economy.js';
import { Rules } from '../rules.js';
import { Views } from '../views.js';

export const KINDS = {civics: 'civic', origin: 'origin'};
export const isPicker = id => Object.hasOwn(KINDS, id);
// Jobs an empire in the planner cannot have get no filter.
const NEVER = ['Primitive', 'Fallen empire', 'Event purge', 'Crisis purge'];

const built = new Map();
export function filtersFor(screen) {
  if (!built.has(screen)) {
    const kind = KINDS[screen];
    built.set(screen, Filters({
      kind, entries, finder, modifierGroups: DATA.modifierGroups, modifierNames: DATA.modifierNames || {}, canonical: baseJob,
      options: creationOptions.filter(e => e.kind === kind),
      excluded: id => jobTags(entries[id]).some(tag => NEVER.includes(tag)),
      needs: id => positiveEthics(Rules.requirements(id, blank())),
    }));
  }
  return built.get(screen);
}

const WITHHELD = /is unavailable (?:at empire creation|to player empires)\.$/;
// What stops the build from taking an entry: null when nothing does, '' when the game withholds
// it at empire creation, else the reason.
export function obstacle(e) {
  const result = candidate(e.id);
  const known = new Set([...check.errors, check.ethicsText]);
  const blockers = result.blocking.filter(text => !known.has(text));
  if (!blockers.length) return null;
  if (blockers.some(text => WITHHELD.test(text))) return '';
  return blockReason(e, result) || blockers[0];
}

// Whether another civic goes over the slot limit.
export const slotsBlock = e => e.kind === 'civic' && candidate(e.id).slotsFull;
export const fullNotice = () => `All ${check.civicLimit} slots are used. Remove a civic to take another.`;
export const canAdd = e => obstacle(e) === null && !slotsBlock(e);
// What the build's own checks say against a picked entry.
export const conflictsOf = e => check.errors.filter(text => text.startsWith(`${e.name} `));

// Entries in the order the screen lists them: the picked ones, the open ones, then one group per
// reason. Picked entries stay listed whatever the filters say.
export function sections(screen) {
  const filter = filtersFor(screen), kind = KINDS[screen];
  const keys = filters[screen];
  const met = filter.meeting(keys, (id, fact) => finder.applies(fact, candidateBuild(id)));
  let typed = query.trim() ? filter.text(query) : null;
  // A word only a tag knows lists the entries of that tag.
  const tag = typed && !typed.ids.length ? filter.suggest(query, keys)[0] : undefined;
  const tagged = tag && filter.meeting([tag.key], (id, fact) => finder.applies(fact, candidateBuild(id)));
  if (tagged) typed = {ids: [...tagged].sort((a, b) => b[1] - a[1]).map(([id]) => id), words: typed.words};
  const chosen = new Set(screen === 'civics' ? build.civics : build.origin ? [build.origin] : []);
  const all = creationOptions.filter(e => e.kind === kind);
  const place = typed && new Map(typed.ids.map((id, i) => [id, i]));
  const rows = all.filter(e => !chosen.has(e.id) && (!typed || place.has(e.id)) && (!met || met.has(e.id)));
  if (typed) rows.sort((a, b) => place.get(a.id) - place.get(b.id));
  else if (met) rows.sort((a, b) => met.get(b.id) - met.get(a.id));
  // The Origin grid keeps the game's order or goes by name, unless typed text ranks it.
  if (screen === 'origin' && !query.trim()) {
    rows.sort(originSort === 'game' ? (a, b) => a.order - b.order : (a, b) => a.name.localeCompare(b.name));
  }
  const open = [], groups = new Map();
  for (const e of rows) {
    const reason = obstacle(e);
    if (reason === null) open.push(e);
    else if (reason) (groups.get(reason) || groups.set(reason, []).get(reason)).push(e);
  }
  const conflict = reason => /^(?:Conflicts|Remove|Swap|Not with)/.test(reason) ? 0 : 1;
  const blocked = [...groups].sort(([a, x], [b, y]) => conflict(a) - conflict(b) || y.length - x.length || a.localeCompare(b));
  const words = [...typed?.words || [], ...keys.flatMap(key => filter.get(key)?.words || []).map(word => word.toLowerCase())];
  return {
    chosen: all.filter(e => chosen.has(e.id)), open, blocked, words,
    hidden: blocked.reduce((sum, [, list]) => sum + list.length, 0),
    filtered: !!(typed || met),
    // What to say when the entries listed are a tag's and not the typed word's.
    tag: tagged && open.length + blocked.length ? tag : undefined,
  };
}
// The line above a tag's entries, shown when no name or text holds the typed word.
export const tagNote = state => state.tag
  ? `<p class="empty-state">Nothing is named “${escape(query.trim())}”. These match ${escape(state.tag.label)}.</p>` : '';

const specials = /[.*+?^${}()|[\]\\]/g;
// Marks the words that matched, leaving tags and entities alone.
export function mark(html, words) {
  if (!words.length) return html;
  const found = new RegExp(`(?<![\\p{L}])(?:${words.map(word => word.replace(specials, '\\$&')).join('|')})`, 'giu');
  return html.split(/(<[^>]*>|&[#\w]+;)/).map((part, i) => i % 2 ? part : part.replace(found, '<mark>$&</mark>')).join('');
}

// Every name with a game icon gets one, in the labels and titles the game text leaves bare.
// Lore, titles and the names of councilor positions stay as written.
export function iconized(html, context) {
  const box = document.createElement('template');
  box.innerHTML = html.replace(/⟦([^|⟦⟧]*)\|([^⟦⟧]*)⟧/g, (_all, id, label) => entries[id] ? link(id, label) : escape(label));
  const walker = document.createTreeWalker(box.content, NodeFilter.SHOW_TEXT);
  const texts = [];
  for (let node; (node = walker.nextNode());) {
    if (!node.parentElement?.closest('button, .flavor-quote, .councilor-name, .dossier-header')) texts.push(node);
  }
  for (const node of texts) {
    const linked = document.createElement('template');
    linked.innerHTML = everyName(node.textContent, context);
    if (linked.content.firstElementChild) node.replaceWith(linked.content);
  }
  // A concept the game gives no picture shows the one of the entry it is named after.
  for (const link of box.content.querySelectorAll('button.term:not(:has(img))')) {
    const picture = artOf(link.textContent);
    if (picture) link.insertAdjacentHTML('afterbegin', `<img class="resource-icon" alt="" src="${escape(picture)}">`);
  }
  // A name pictured twice, by its text and by its link, keeps one picture.
  for (const img of box.content.querySelectorAll('img')) {
    let before = img.previousSibling || (img.parentElement?.matches('button') ? img.parentElement.previousSibling : null);
    while (before?.nodeType === 3 && !before.textContent.trim()) before = before.previousSibling;
    if (before?.nodeName === 'IMG' && /** @type {HTMLImageElement} */ (before).getAttribute('src') === img.getAttribute('src')) before.remove();
  }
  return box.innerHTML;
}

// The heading of a reason group. A name in it opens the step where that pick is made.
export function reasonHeading(reason) {
  const box = document.createElement('h3');
  box.className = 'pick-why';
  box.innerHTML = iconized(reason);
  jumpLinks(box);
  return box.outerHTML;
}
// A link to a pick of another step opens that step.
function jumpLinks(box) {
  for (const link of box.querySelectorAll('button[data-action="inspect"]')) {
    const step = stepOf[entries[/** @type {HTMLElement} */ (link).dataset.value]?.kind];
    if (step && step !== view) link.setAttribute('data-action', 'jump');
  }
}

const filterButton = (f, on) => `<button class="pick-filter" data-action="filter" data-value="${escape(f.key)}" aria-pressed="${on}" title="${escape(f.label)}">${f.icon ? socket(f.icon, '', true) : ''}<span>${escape(f.short || f.label)}</span></button>`;

export function head(screen, title, aside = '', extra = '') {
  const filter = filtersFor(screen), picked = filters[screen];
  const chips = picked.map(key => filter.get(key)).filter(Boolean).map(f =>
    `<button class="pick-chip" data-action="filter-remove" data-value="${escape(f.key)}" aria-label="Remove the filter ${escape(f.label)}">${f.icon ? socket(f.icon, '', true) : ''}${escape(f.label)} <span aria-hidden="true">×</span></button>`).join('');
  const row = (label, group) => {
    const list = filter.row(group);
    return list.length ? `<div class="pick-row" role="group" aria-label="${label}"><span class="pick-label">${label}</span><div class="pick-options">${list.map(f => filterButton(f, picked.includes(f.key))).join('')}</div></div>` : '';
  };
  return `${stageTitle(title, '', aside)}
    <div class="pick-top">
    <div class="pick-query">
      <svg class="search-icon nav-icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg>
      ${chips}
      <input type="search" id="query" autocomplete="off" aria-label="Filter ${title.toLowerCase()} by name, job or effect" placeholder="Add a filter, or type a name, job or effect" value="${escape(query)}">
      <button id="clear-query" class="clear-btn" data-action="clear-query" aria-label="Clear search" ${query ? '' : 'hidden'}>×</button>
      <kbd>/</kbd>
    </div>
      <label class="pick-now"><input type="checkbox" id="can-take" ${shows[screen] === 'fit' ? 'checked' : ''}> Can take now</label>${extra}
    </div>
    ${row('Raises', 'raises')}
    ${row('Needs ethic', 'ethic')}
    <div id="suggest" class="pick-suggest"></div>`;
}

export function suggestions(screen) {
  const list = query.trim() ? filtersFor(screen).suggest(query, filters[screen]) : [];
  const box = $('suggest');
  if (!box) return;
  box.innerHTML = list.length ? `<h3>Add as a filter</h3>${list.map(f =>
    `<button class="pick-suggestion" data-action="filter-add" data-value="${escape(f.key)}">${f.icon ? socket(f.icon, '', true) : '<span class="icon-socket"></span>'}${escape(f.label)}</button>`).join('')}` : '';
}

// The id the panel shows when nothing was clicked: the first open match.
export function defaultPick(screen, state = sections(screen)) {
  const {chosen, open, blocked} = state;
  return (!query.trim() && chosen[0] || open[0] || blocked[0]?.[1][0] || chosen[0])?.id || '';
}

// The step where another pick lifts a reason that names no pick itself.
function reasonStep(reason) {
  if (/species|lithoid|machine/i.test(reason)) return ['species', 'Species'];
  if (/nomad|settled/i.test(reason)) return ['origin', 'Origin'];
  if (/ethic|authority/i.test(reason)) return ['ethics', 'Ethics & authority'];
  return null;
}
// Why the build cannot take an entry, with a link to the pick or step that changes it.
function reasonHtml(e, reason) {
  if (!reason) return '<p class="pick-reason">The game does not offer it at empire creation.</p>';
  const box = document.createElement('p');
  box.className = 'pick-reason';
  box.innerHTML = iconized(reason, e.id);
  jumpLinks(box);
  const step = !box.querySelector('button') && reasonStep(reason);
  if (step && step[0] !== view) box.insertAdjacentHTML('beforeend', ` ${button('go', `Go to ${step[1]}`, step[0], 'link')}`);
  return box.outerHTML;
}

// Which picks, other than this one, change a job.
function pickedChanging(job, id) {
  return [...build.civics, build.origin].filter(pick => pick && pick !== id && (targets.get(pick)?.has(job)
    || (finder.facts.get(pick) || []).some(f => f.subjects.has(`job:${job}`))));
}
// One line per job the entry changes: the amounts, and the picks that change the same job.
function jobLines(e) {
  const impact = jobImpact(e.id, valid);
  if (!impact) return '';
  const lines = new Map();
  for (const j of impact.after.jobs) {
    const prev = Economy.rowFor(impact.before, j.id);
    const swap = prev && prev.variant !== j.variant && j.variant ? `${ref(j.id)} → ${ref(j.variant)}` : '';
    const diff = jobChanges(j, prev);
    if (swap || diff) lines.set(j.id, [swap || ref(j.id), diff || 'same output']);
  }
  for (const {job, value} of impact.perPop) {
    const [label, change] = lines.get(job) || [ref(job), ''];
    lines.set(job, [label, [change, `${amount(value)} jobs per pop`].filter(Boolean).join(', ')]);
  }
  if (!lines.size) return '';
  const rows = [...lines].map(([job, [label, change]]) => {
    const others = pickedChanging(job, e.id);
    return `<li><b>${label}</b> ${change}${others.length ? ` <span class="pick-with">with ${others.map(ref).join(', ')}</span>` : ''}</li>`;
  });
  const shown = rows.slice(0, 6), rest = rows.slice(6);
  return `<h3>Jobs it changes, per ${limits.popUnit} pops</h3><ul class="pick-jobs">${shown.join('')}</ul>${rest.length ? `<details><summary>${rest.length} more jobs</summary><ul class="pick-jobs">${rest.join('')}</ul></details>` : ''}`;
}

export function detail(id) {
  const e = entries[id];
  if (!e) return `<p class="inspector-hint">No ${KINDS[view]} matches. Remove a filter.</p>`;
  const picked = e.kind === 'civic' ? build.civics.includes(id) : build.origin === id;
  const reason = picked ? null : obstacle(e);
  const conflicts = picked ? conflictsOf(e) : [];
  const action = picked ? button('toggle', `Remove ${e.kind}`, id, 'btn-danger pick-add')
    : reason !== null ? ''
    : slotsBlock(e) ? `<button class="primary pick-add" disabled>Add ${e.kind}</button>`
    : button('toggle', `Add ${e.kind}`, id, 'primary pick-add');
  const {stats, attunement, description, drawbacks} = effects(e, valid);
  const open = attunement.replace('<details class="drawer" >', '<details class="drawer" open>');
  const body = stats + startBuildings(e, valid) + description + drawbacks + open
    + councilorPositions(e, valid) + (e.lock ? `<p class="bad">${escape(e.lock)}</p>` : '');
  const needs = Rules.requirements(e, valid).flatMap(s => s.granted ? [] : s.tree.items);
  return `<div class="pick-detail" data-context="${escape(id)}">
    ${e.kind === 'origin' ? `<img class="origin-hero" src="${escape(e.picture)}" alt="" width="220" height="115">` : ''}
    <div class="dossier-header">${socket(id, 'is-hero', true)}<h2>${name(id)}</h2></div>
    ${reason === null ? '' : reasonHtml(e, reason) + (slotsBlock(e) ? `<p class="pick-reason">${fullNotice()}</p>` : '')}
    ${conflicts.map(text => `<p class="pick-reason">${iconized(escape(text), id)}</p>`).join('')}
    ${e.desc && e.desc !== e.effects ? `<div class="flavor-quote">${paragraphs(e.desc, id, tokenText)}</div>` : ''}
    ${body ? `<h3>Effects</h3>${iconized(body, id)}` : ''}
    ${jobLines(e)}
    ${needs.length ? `<h3>Requirements</h3>${iconized(conditionRows(needs, id), id)}` : ''}
    ${action}
  </div>`;
}

// The lines of an entry's effects for its row: the game's text, then the modifiers it does
// not spell out. Conditional drawers stay in the panel. Drawbacks come apart from the rest.
const lineCache = new Map();
// What the text takes away: a number in red, or something the empire can no longer do.
const isDrawback = line => line.includes('class="bad"') || Views.LOSS.test(line.replace(/<[^>]*>/g, ''));
const plain = html => {
  const box = document.createElement('div');
  box.innerHTML = html;
  return box.textContent.replace(/^[\s-]+/, '').replace(/\s+/g, ' ').trim();
};
function textLines(html, context) {
  const box = document.createElement('div');
  box.innerHTML = iconized(html, context);
  for (const drawer of box.querySelectorAll('details')) drawer.remove();
  // The row is one control; its links stay clickable and leave the tab order.
  for (const link of box.querySelectorAll('button')) link.setAttribute('tabindex', '-1');
  const lines = [];
  for (const node of box.querySelectorAll('li, p:not(.effect-heading, .councilor-name), .stat-row')) {
    const own = /** @type {HTMLElement} */ (node.cloneNode(true));
    for (const nested of own.querySelectorAll('ul')) nested.remove();
    // A stat's name and number sit in separate elements.
    if (own.matches('.stat-row')) lines.push([...own.children].map(part => part.outerHTML).join(' '));
    else for (const line of own.innerHTML.split(/<br>/)) if (line.trim()) lines.push(stripBullet(line));
  }
  return lines;
}
/** @returns {{good: string[], bad: string[]}} */
let cachedFor;
export function effectRows(e) {
  if (cachedFor !== check) {
    lineCache.clear();
    cachedFor = check;
  }
  if (!lineCache.has(e.id)) {
    const {stats, description, drawbacks} = effects(e, valid);
    let lines = textLines(description + stats, e.id);
    const harm = textLines(drawbacks, e.id);
    if (!lines.length && !harm.length) lines = textLines(councilorPositions(e, valid), e.id);
    if (!lines.length && !harm.length && e.desc) lines = [iconized(effectText(e.desc.split('\n')[0], e.id), e.id)];
    // The items of a list of losses, such as agreement terms a subject cannot have, state no loss themselves.
    const losses = new Set(Views.drawbackLines(conditionalEffects(e, valid).stated, []).map(({text}) => plain(effectText(text, e.id))));
    const taken = line => isDrawback(line) || losses.has(plain(line));
    lineCache.set(e.id, {good: lines.filter(line => !taken(line)), bad: [...lines.filter(taken), ...harm]});
  }
  return lineCache.get(e.id);
}

export const slotsUsed = () => `<span class="slot-counter ${check.slotsFull ? 'is-over' : ''}">Slots used <b>${check.civicPoints}</b> of ${check.civicLimit}</span>`;
export const emptyNote = screen => `<p class="empty-state">No ${KINDS[screen]} meets all of these. ${filters[screen].length ? 'Remove a filter.' : 'Change the search.'}</p>`;
export const moreLink = hidden => hidden ? button('show-more', `Show ${hidden} more that need a change`, '', 'link pick-more') : '';
export const openHeading = state => !state.open.length && state.blocked.length ? '<h3>None can be taken now</h3>' : '';

// A list longer than its space ends on a whole row above its bottom edge.
export function trimList() {
  const body = $('stage-body');
  if (view !== 'civics') { body.style.marginBottom = ''; return; }
  body.style.marginBottom = '';
  if (getComputedStyle(body).overflowY === 'visible' || body.scrollHeight <= body.clientHeight + 1) return;
  const top = body.getBoundingClientRect().top - body.scrollTop, height = body.clientHeight;
  const bottom = body.scrollTop + height;
  let cut = 0;
  for (const el of body.querySelectorAll('.entry')) {
    const end = el.getBoundingClientRect().bottom - top;
    if (end <= bottom + .5 && end > cut) cut = end;
  }
  if (cut > body.scrollTop) body.style.marginBottom = `${Math.floor(bottom - cut - 1)}px`;
}

// Keyboard: "/" reaches the field; in it Enter takes the first filter or opens the first match,
// Backspace on an empty field drops the last filter, and the arrows walk suggestions and rows.
export function pickerKeys(event) {
  if (!isPicker(view)) return false;
  const target = /** @type {HTMLElement} */ (event.target);
  const input = /** @type {HTMLInputElement} */ ($('query'));
  if (!input) return false;
  if (event.key === '/' && !target.closest('input, select, textarea, dialog')) {
    input.focus();
    event.preventDefault();
    return true;
  }
  const stops = /** @type {HTMLElement[]} */ ([...document.querySelectorAll('#suggest button, #stage-body .item, #stage-body .origin-face')]);
  const at = stops.indexOf(target);
  if (target === input) {
    if (event.key === 'Enter') { stops[0]?.click(); return true; }
    if (event.key === 'Escape' && input.value) {
      event.preventDefault();
      /** @type {HTMLElement} */ (document.querySelector('[data-action="clear-query"]')).click();
      return true;
    }
    if (event.key === 'Backspace' && !input.value) {
      /** @type {HTMLElement} */ ([...document.querySelectorAll('.pick-chip')].at(-1))?.click();
      return true;
    }
    if (event.key === 'ArrowDown' && stops.length) { stops[0].focus(); event.preventDefault(); return true; }
    return false;
  }
  if (at < 0 || (event.key !== 'ArrowDown' && event.key !== 'ArrowUp')) return false;
  event.preventDefault();
  const next = event.key === 'ArrowDown' ? stops[Math.min(at + 1, stops.length - 1)] : at ? stops[at - 1] : input;
  next.focus();
  return true;
}

export const inspectedPick = () => entries[inspected]?.kind === KINDS[view] || !inspected;
