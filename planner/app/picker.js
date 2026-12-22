// What the Civics and Origin screens share: the typed search, the filter menus and chips, the
// Show switch, the reason groups and the detail panel.
import { $, button, stageTitle } from './dom.js';
import { amount, artOf, limits, ref, targets, blank, build, candidate, candidateBuild, check, creationOptions, effectText, entries, everyName, escape, filters, finder, inspected, link, name, originSort, query, shows, socket, stepOf, stripBullet, tokenText, paragraphs, baseJob, valid, view, matchAny, creation, modifierLabel, modifierName, pretty, EMPIRE_TYPES, hiddenTypes } from './state.js';
import { blockReason, conditionalEffects, councilorPositions, effects, jobChanges, jobImpact, startBuildings } from './effects.js';
import { conditionRows } from './report.js';
import { jobTags } from './list.js';
import { CATEGORIES, Filters, VERBS, positiveEthics } from '../filters.js';
import { Possible } from '../possible.js';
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
      kind, entries, finder, modifierGroups: DATA.modifierGroups, modifierNames: DATA.modifierNames || {}, topicIcons: DATA.topicIcons, canonical: baseJob,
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
export const slotsUsedUp = () => check.civicPoints >= check.civicLimit;
export const fullNotice = () => `All ${check.civicLimit} slots are used. Remove a civic to take another.`;
const canAdd = e => obstacle(e) === null && !slotsBlock(e);
// What a picked entry still needs, and what else the build's own checks say against it.
export const conflictsOf = e => check.errors.filter(text => text.startsWith(`${e.name} `))
  .map(text => escape(text).replace(`${escape(e.name)} requires `, 'Needs ').replace(/\.$/, ''));

// The empire that takes an entry by adding picks and removing none, or null. Origins replace
// the picked one, as in the game.
const reached = new Map(), blankReached = new Map();
let reachedFor, knownErrors;
export function reachBuild(id) {
  if (reachedFor !== check) {
    reached.clear();
    reachedFor = check;
    knownErrors = new Map();
  }
  if (!reached.has(id)) {
    const kind = entries[id].kind;
    const choices = kind === 'origin' ? {...creation, origin: ''} : creation;
    if (!knownErrors.has(kind)) {
      // The empire must also supply what the picks still need, unless they rule each other out.
      const {errors, traitErrors} = Rules.check(choices), traits = new Set(traitErrors);
      knownErrors.set(kind, Possible.fillable(choices, traits) ? traits : new Set(errors));
    }
    reached.set(id, Possible.complete(choices, id, knownErrors.get(kind)));
  }
  return reached.get(id);
}
// A reason that names a pick in the way needs a removal; the others may only need an addition.
const REMOVAL = /^(?:Conflicts|Remove|Swap|Not with)/;
export function canBePicked(e) {
  if (slotsBlock(e)) return false;
  const reason = obstacle(e);
  return reason === null || reason !== '' && !REMOVAL.test(reason) && !!reachBuild(e.id);
}
const passes = (e, show) => show === 'now' ? canAdd(e) : show === 'reach' ? canBePicked(e) : obstacle(e) !== '';

// The empire that takes an entry: the current one after adding the picks it asks for, else any
// empire that can.
function takingBuild(id) {
  const reason = obstacle(entries[id]);
  const takes = reason !== '' && !REMOVAL.test(reason || '') && reachBuild(id);
  if (takes) return takes;
  if (!blankReached.has(id)) blankReached.set(id, Possible.complete(blank(), id, new Set(Rules.check(blank()).errors)));
  return blankReached.get(id) || candidateBuild(id);
}
const applies = (id, fact) => finder.applies(fact, takingBuild(id));

// Finding that empire and the types that can take an entry takes searches per entry. They run in short slices once a screen is drawn,
// so the first keystroke or menu finds it done.
let warming;
export function warm(screen) {
  clearTimeout(warming);
  const ids = creationOptions.filter(e => e.kind === KINDS[screen]).map(e => e.id);
  const slice = () => {
    const until = performance.now() + 12;
    while (ids.length && performance.now() < until) {
      const id = ids.pop();
      takingBuild(id);
      for (const type of EMPIRE_TYPES) Possible.fits(id, type);
    }
    if (ids.length) warming = setTimeout(slice);
  };
  warming = setTimeout(slice, 30);
}

// The type of the empire being built always counts as shown.
const typeShown = type => !hiddenTypes.has(type) || !!build.authority && Possible.typeOf(build.authority) === type;
const forShownTypes = e => EMPIRE_TYPES.every(typeShown) || EMPIRE_TYPES.some(type => typeShown(type) && Possible.fits(e.id, type));

// A typed verb works as one more filter, on top of the chips that are set.
function meetingAsk(filter, {value, verb}, chips) {
  const found = [...filter.meeting([{key: value.key, verb}], false, applies)].filter(([id]) => !chips || chips.has(id));
  return new Map(found.map(([id, hit]) => {
    const also = chips?.get(id);
    return [id, {score: hit.score + (also?.score || 0), why: [...hit.why, ...(also?.why || []).filter(each => each.chip.key !== value.key)]}];
  }));
}
// The entries of a screen that meet the typed text and the filters, picked ones left out, best first.
function matching(screen, chips, everyType = false) {
  const filter = filtersFor(screen), kind = KINDS[screen];
  const [ask] = filter.asked(query);
  const met = ask ? meetingAsk(filter, ask, filter.meeting(chips, matchAny[screen], applies)) : filter.meeting(chips, matchAny[screen], applies);
  let typed = query.trim() && !ask ? filter.text(query) : null;
  // A word only a job, resource or topic knows lists what affects it.
  const tag = typed && !typed.ids.length ? filter.named(query).find(v => !chips.some(c => c.key === v.key)) : undefined;
  const tagged = tag && filter.meeting([{key: tag.key, verb: 'affects'}], false, applies);
  if (tagged) typed = {ids: [...tagged].sort((a, b) => b[1].score - a[1].score).map(([id]) => id), words: typed.words};
  const chosen = new Set(screen === 'civics' ? build.civics : build.origin ? [build.origin] : []);
  const all = creationOptions.filter(e => e.kind === kind);
  const place = typed && new Map(typed.ids.map((id, i) => [id, i]));
  const rows = all.filter(e => !chosen.has(e.id) && (!typed || place.has(e.id)) && (!met || met.has(e.id)) && (everyType || forShownTypes(e)));
  if (typed) rows.sort((a, b) => place.get(a.id) - place.get(b.id));
  else if (met) rows.sort((a, b) => met.get(b.id).score - met.get(a.id).score);
  return {rows, met, typed, ask, tag: tagged ? tag : undefined, chosen: all.filter(e => chosen.has(e.id))};
}

// Entries in the order the screen lists them: the picked ones, the open ones, then one group per
// reason. Picked entries stay listed whatever the filters say.
export function sections(screen) {
  const filter = filtersFor(screen), show = shows[screen], chips = filters[screen];
  const {rows, met, typed, ask, tag, chosen} = matching(screen, chips);
  // The Origin grid keeps the game's order or goes by name, unless typed text ranks it.
  if (screen === 'origin' && !query.trim()) {
    rows.sort(originSort === 'game' ? (a, b) => a.order - b.order : (a, b) => a.name.localeCompare(b.name));
  }
  const open = [], groups = new Map();
  let hidden = 0;
  for (const e of rows) {
    const reason = obstacle(e);
    if (reason === '') continue;
    if (!passes(e, show)) hidden++;
    else if (reason === null) open.push(e);
    else (groups.get(reason) || groups.set(reason, []).get(reason)).push(e);
  }
  const addedOnly = id => {
    let added = false;
    for (const {chip, facts} of met?.get(id)?.why || []) {
      if (chip.verb !== 'adds' || filter.get(chip.key)?.category !== 'jobs') continue;
      for (const fact of facts) {
        if (fact.effect !== 'jobs') continue;
        added = true;
        if (takenJob(id, fact.job) === fact.job) return false;
      }
    }
    return added;
  };
  const byAdded = list => {
    if (!met) return list;
    const lead = [], swaps = [];
    for (const e of list) (addedOnly(e.id) ? swaps : lead).push(e);
    return [...lead, ...swaps];
  };
  const conflict = reason => REMOVAL.test(reason) ? 0 : 1;
  // Groups with a civic that adds the job itself come before the ones that only add its replacements.
  const swapsOnly = list => Number(list.every(e => addedOnly(e.id)));
  const blocked = [...groups].sort(([a, x], [b, y]) => conflict(a) - conflict(b) || swapsOnly(x) - swapsOnly(y) || y.length - x.length || a.localeCompare(b))
    .map(([reason, list]) => [reason, byAdded(list)]);
  const named = [...chips.map(c => filter.get(c.key)), ask?.value].flatMap(value => value?.words || []);
  const words = [...typed?.words || [], ...named.map(word => word.toLowerCase())];
  return {
    chosen, open: byAdded(open), blocked, words, hidden, met,
    filtered: !!(typed || met) || !EMPIRE_TYPES.every(typeShown),
    // What to say when the entries listed are a tag's and not the typed word's.
    tag: open.length + blocked.length ? tag : undefined,
  };
}
// The line above a tag's entries, shown when no name or text holds the typed word.
export const tagNote = state => state.tag
  ? `<p class="empty-state">Nothing is named “${escape(query.trim())}”. These affect ${escape(state.tag.name)}.</p>` : '';

const specials = /[.*+?^${}()|[\]\\]/g;
// Marks the words that matched, leaving tags and entities alone.
export function mark(html, words) {
  if (!words.length) return html;
  const found = new RegExp(`(?<![\\p{L}])(?:${words.map(word => word.replace(specials, '\\$&')).join('|')})`, 'giu');
  return html.split(/(<[^>]*>|&[#\w]+;)/).map((part, i) => i % 2 ? part : part.replace(found, '<mark>$&</mark>')).join('');
}

// Every name with a game icon gets one, in the labels and titles the game text leaves bare.
// Lore, titles, the names of councilor positions and their leader classes stay as written.
export function iconized(html, context) {
  const box = document.createElement('template');
  box.innerHTML = html.replace(/⟦([^|⟦⟧]*)\|([^⟦⟧]*)⟧/g, (_all, id, label) => entries[id] ? link(id, label) : escape(label));
  const walker = document.createTreeWalker(box.content, NodeFilter.SHOW_TEXT);
  const texts = [];
  for (let node; (node = walker.nextNode());) {
    if (!node.parentElement?.closest('button, .flavor-quote, .councilor-head, .councilor-classes, .dossier-header')) texts.push(node);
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

// The heading of a reason group, or a line of a row. A name in it opens the step where that pick
// is made.
export function reasonLine(reason, tag = 'h3', cls = 'pick-why') {
  const box = document.createElement(tag);
  box.className = cls;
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

const showOptions = kind => [['all', 'All', `Every ${kind}, including the ones your picks rule out.`],
  ['reach', 'Possible', `The ${kind}s you can still get without removing a pick. Some need another pick too, such as an ethic or an authority. You can pick those in any order.`],
  ['now', 'Available', `The ${kind}s that need nothing more than the picks you have.`]];
const showHelp = show => `<span class="pick-help"><button type="button" class="pick-info" aria-label="What All, Possible and Available mean" aria-describedby="show-help">i</button>`
  + `<dl id="show-help" role="tooltip">${show.map(([, text, meaning]) => `<div><dt>${text}</dt><dd>${meaning}</dd></div>`).join('')}</dl></span>`;
const segments = (action, label, options, value, help = '') => `<div class="pick-segments"><span class="pick-label">${label}</span><div class="pills" role="group" aria-label="${label}">${options.map(([v, text, title]) =>
  `<button class="${v === value ? 'active' : ''}" data-action="${action}" data-value="${v}" aria-pressed="${v === value}" title="${escape(title)}">${text}</button>`).join('')}</div>${help}</div>`;

const valueIcon = v => v.icon ? socket(v.icon, '', true)
  : v.art ? `<span class="icon-socket"><img class="game-icon" src="${escape(v.art)}" alt=""></span>` : '<span class="icon-socket"></span>';

// One switch per empire type, all on at first. A pressed one is shown.
const TYPE_LABELS = {
  regular: ['Regular', 'auth_democratic', 'regular empires'], corporate: ['Corporate', 'auth_corporate', 'Corporate empires'],
  hive: ['Hive Mind', 'auth_hive_mind', 'Hive Minds'], machine: ['Machine Intelligence', 'auth_machine_intelligence', 'Machine Intelligences'],
};
function typeSwitches(screen) {
  const own = build.authority && Possible.typeOf(build.authority);
  return `<div class="pick-types" role="group" aria-label="Empire types"><span class="pick-label">Empires</span>${EMPIRE_TYPES.map(type => {
    const [label, icon, who] = TYPE_LABELS[type], on = typeShown(type);
    const title = type === own ? 'Your empire is of this type.' : `${on ? 'Hide' : 'Show'} the ${KINDS[screen]}s only ${who} can take`;
    return `<button data-action="empire-type" data-value="${type}" aria-pressed="${on}" title="${title}" ${type === own ? 'disabled' : ''}>${socket(icon, '', true)}<span>${label}</span></button>`;
  }).join('')}</div>`;
}

export function head(screen, title, aside = '', extra = '') {
  const filter = filtersFor(screen), chips = filters[screen], many = `${KINDS[screen]}s`;
  // Origins add no jobs, so their screen has no Jobs menu.
  const categories = CATEGORIES.filter(([id]) => filter.named('', id).length);
  const listed = names => names.length > 1 ? `${names.slice(0, -1).join(', ')} or ${names.at(-1)}` : names.join('');
  const show = showOptions(KINDS[screen]);
  const chipRow = chips.map(({key, verb}) => {
    const v = filter.get(key);
    if (!v) return '';
    return `<span class="pick-chip">${valueIcon(v)}<b>${escape(v.name)}</b>`
      + `<button class="pick-verb" data-action="verb-menu" data-value="${escape(key)}" aria-haspopup="menu" title="Change what ${escape(v.name)} must do">${verb} ▾</button>`
      + `<button class="pick-drop" data-action="filter-remove" data-value="${escape(key)}" aria-label="Remove the filter ${escape(v.name)} ${verb}">×</button></span>`;
  }).join('');
  return `${stageTitle(title, '', aside)}
    <div class="pick-top">
    <div class="pick-query">
      <svg class="search-icon nav-icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg>
      <input type="search" id="query" autocomplete="off" aria-label="Search ${many} by name, job or effect" placeholder="Search ${many}, ${listed(categories.map(([, label]) => label.toLowerCase()))}" value="${escape(query)}">
      <button id="clear-query" class="clear-btn" data-action="clear-query" aria-label="Clear search" ${query ? '' : 'hidden'}>×</button>
      <kbd>/</kbd>
    </div>
      ${segments('show', 'Show', show, shows[screen], showHelp(show))}${extra}
    </div>
    <div class="pick-filters">
      ${categories.map(([id, label]) => `<button class="pick-category" data-action="filter-menu" data-value="${id}" aria-haspopup="menu" aria-expanded="false">${label} ▾</button>`).join('')}
      ${chipRow}
      ${chips.length > 1 ? segments('match', 'Match', [['all', 'All', 'Every filter holds.'], ['any', 'Any', 'At least one filter holds.']], matchAny[screen] ? 'any' : 'all') : ''}
      ${typeSwitches(screen)}
    </div>
    <div id="suggest" class="pick-suggest"></div>
    <div id="pick-menu" class="pick-menu" popover="manual"></div>`;
}

// How many of the entries listed under the current filters and Show setting each verb of a value
// would keep.
function counter(screen, chips) {
  const {rows} = matching(screen, matchAny[screen] ? [] : chips);
  const pool = new Set(rows.filter(e => passes(e, shows[screen])).map(e => e.id));
  return (value, verb) => {
    let n = 0;
    for (const [id, facts] of value.verbs[verb] || []) if (pool.has(id) && facts.some(fact => applies(id, fact))) n++;
    return n;
  };
}
const option = (value, verb, n, label, attrs = '') => `<button role="menuitem" data-action="${attrs ? 'filter-verb' : 'filter-add'}" data-value="${escape(value.key)}" data-verb="${verb}" ${attrs}>${label}<span class="pick-count">${n}</span></button>`;

// The list of a category menu, narrowed by what is typed in it.
export function menuList(screen, category, typed) {
  const filter = filtersFor(screen), picked = new Set(filters[screen].map(c => c.key));
  const count = counter(screen, filters[screen]);
  let heading = '', html = '';
  for (const v of filter.named(typed, category)) {
    const n = picked.has(v.key) ? 0 : count(v, 'affects');
    if (!n) continue;
    const group = v.group || '';
    // A search lists its matches by how well they fit, so group names would break them up.
    if (group !== heading && !v.heading && !typed) html += `<h4>${escape(group)}</h4>`;
    heading = group;
    html += option(v, 'affects', n, `${valueIcon(v)}<span>${v.heading ? 'All ' : ''}${escape(v.name)}</span>`)
      .replace('role="menuitem"', `role="menuitem" class="${v.heading ? 'pick-group' : ''}"`);
  }
  return html || `<p class="empty-state">No ${category.replace(/s$/, '')} matches.</p>`;
}

function popup(anchor, key, html) {
  const menu = $('pick-menu');
  closeMenu();
  menu.innerHTML = html;
  menu.dataset.open = key;
  anchor.setAttribute('aria-expanded', 'true');
  menu.showPopover();
  const at = anchor.getBoundingClientRect();
  menu.style.left = `${Math.max(8, Math.min(at.left, innerWidth - menu.offsetWidth - 8))}px`;
  menu.style.top = `${at.bottom + 4}px`;
  menu.style.maxHeight = `${innerHeight - at.bottom - 12}px`;
  return menu;
}
export function closeMenu() {
  const menu = $('pick-menu');
  if (!menu?.matches(':popover-open')) return false;
  menu.hidePopover();
  delete menu.dataset.open;
  for (const el of document.querySelectorAll('.pick-top ~ * [aria-expanded="true"]')) el.setAttribute('aria-expanded', 'false');
  return true;
}
export function openCategory(screen, category, anchor) {
  if ($('pick-menu').dataset.open === category) { closeMenu(); return; }
  const label = CATEGORIES.find(([id]) => id === category)[1];
  const menu = popup(anchor, category,
    `<input type="search" id="menu-query" autocomplete="off" aria-label="Search ${label.toLowerCase()}" placeholder="Search ${label.toLowerCase()}"><div class="pick-options" role="menu" aria-label="${label}">${menuList(screen, category, '')}</div>`);
  menu.dataset.category = category;
  /** @type {HTMLInputElement} */ (menu.querySelector('input')).focus({preventScroll: true});
}
export function openVerbs(screen, key, anchor) {
  if ($('pick-menu').dataset.open === key) { closeMenu(); return; }
  const value = filtersFor(screen).get(key), chips = filters[screen];
  const current = chips.find(c => c.key === key).verb;
  const count = counter(screen, chips.filter(c => c.key !== key));
  const list = VERBS[value.category].map(verb => [verb, count(value, verb)]).filter(([verb, n]) => n || verb === current);
  const menu = popup(anchor, key, `<div class="pick-options" role="menu" aria-label="What ${escape(value.name)} must do">${
    list.map(([verb, n]) => option(value, verb, n, `<span>${verb}</span>`, `aria-current="${verb === current}"`)).join('')}</div>`);
  /** @type {HTMLElement} */ (menu.querySelector('[aria-current="true"]')).focus({preventScroll: true});
}
export function searchMenu(typed) {
  const menu = $('pick-menu');
  menu.querySelector('.pick-options').innerHTML = menuList(isPicker(view) ? view : 'civics', menu.dataset.category, typed);
}

export function suggestions(screen) {
  const box = $('suggest');
  if (!box) return;
  const chips = filters[screen], picked = new Set(chips.map(c => c.key));
  let html = '';
  if (query.trim()) {
    // A suggestion replaces the typed text, so its counts leave that text out.
    const own = new Set(creationOptions.filter(e => e.kind === KINDS[screen] && forShownTypes(e) && passes(e, shows[screen])).map(e => e.id));
    const size = (v, verb) => [...v.verbs[verb] || []].filter(([id, facts]) => own.has(id) && facts.some(fact => applies(id, fact))).length;
    // A typed verb leads with that verb.
    const asked = new Map(filtersFor(screen).asked(query).map(({value, verb}) => [value, verb]));
    const values = asked.size ? [...asked.keys()] : filtersFor(screen).named(query);
    const found = values.filter(v => !picked.has(v.key) && size(v, asked.get(v) || 'affects')).slice(0, 3);
    const verbs = v => [...VERBS[v.category]].sort((a, b) => Number(b === asked.get(v)) - Number(a === asked.get(v)));
    html = found.map(v => `<div class="pick-suggestion" role="group" aria-label="${escape(v.name)}">${valueIcon(v)}<b>${escape(v.name)}</b>${
      verbs(v).map(verb => [verb, size(v, verb)]).filter(([, n]) => n).map(([verb, n]) =>
        `<button data-action="filter-add" data-value="${escape(v.key)}" data-verb="${verb}" aria-label="${escape(v.name)} ${verb}">${verb} <span class="pick-count">${n}</span></button>`).join('')}</div>`).join('');
  }
  box.innerHTML = html;
}

const jobName = id => entries[id] ? name(id) : escape(pretty(id));
// The name of a modifier, without the job it sits on.
function statName(fact) {
  const own = fact.job && `pop_${fact.job}_`;
  const key = own && fact.stat.startsWith(own) ? fact.stat.slice(own.length) : fact.stat;
  return escape(modifierName(key) || modifierLabel(key));
}
// The job as the empire that takes the entry knows it: the swap the game gives it, else itself.
const takenJob = (id, job) => entries[job] && Economy.resolveVariant(entries[job], takingBuild(id)).active || job;
// What a fact other than an added job does for the job, resource or topic of a filter.
function deed(value, fact, job) {
  if (fact.effect === 'change') return fact.variant ? `turns ${jobName(fact.job)} into ${name(fact.variant)}` : `changes the ${jobName(job)} job`;
  if (value.category === 'resources' && fact.resource) {
    if (fact.side === 'upkeep') return `${fact.effect === 'boost' ? 'less' : 'more'} upkeep for ${jobName(job)} jobs`;
    return `${fact.effect === 'penalty' ? 'less' : 'more'} from ${jobName(job)} jobs`;
  }
  // The number says which way a modifier or an upkeep goes, whether that is good or bad.
  const way = Number(fact.value) < 0 ? 'less' : 'more';
  const what = fact.stat ? statName(fact) : `${name(`resource:${fact.resource}`)}${fact.side === 'upkeep' ? ' upkeep' : ''}`;
  const who = job && value.category === 'topics' ? `${jobName(job)}: ` : '';
  // Under a job filter, a swapped job is named, so the number is not read as the filter's job.
  const from = value.category === 'jobs' && !value.heading && job !== fact.job ? ` from ${jobName(job)} jobs` : '';
  return `${who}${way} ${what}${from}`;
}

const holds = (text, word) => new RegExp(`(?<!\\p{L})${word.replace(specials, '\\$&')}(?:s|es)?(?!\\p{L})`, 'iu').test(text);
const LESS = /[-−]\s?\d|reduc|less|decreas|fewer|lower/i;
// "Noble Jobs", "Trader and Entrepreneur Jobs", "Job: Labour Hero" or "+2 Enforcers".
const gives = (text, job) => {
  const word = job.replace(specials, '\\$&');
  return new RegExp(`(?<!\\p{L})${word}s?(?:(?:,| and| or) [\\p{L} ]+?)? jobs?(?!\\p{L}| swap)|jobs?: ${word}|\\+\\s?\\d+ ${word}|(?:replac|transform).* (?:with|into) ${word}`, 'iu').test(text);
};
// The words by which a line of the game's text says what a fact does for a filter, or none.
function said(value, fact, job, text) {
  const jobs = [entries[job]?.name, entries[job]?.plural].filter(word => word && holds(text, word));
  if (fact.effect === 'change') return !fact.variant || /replac|chang|turn|becom|instead/i.test(text) ? jobs : [];
  // Under a job filter, a line that only names the swap does not say it is that job.
  if (value.category === 'jobs' && job !== fact.job && !holds(text, entries[fact.job]?.name || '')) return [];
  // A job from a building is said by a line that names both.
  if (fact.effect === 'jobs') {
    const through = !fact.via || holds(text, entries[fact.via]?.name || '');
    return through ? jobs.filter(word => gives(text, word)) : [];
  }
  if (fact.removes) return /cannot|replac|instead|remov|lose/i.test(text) ? jobs : [];
  if (value.category === 'jobs' && !jobs.length) return [];
  const label = fact.stat ? plain(statName(fact)) : entries[`resource:${fact.resource}`]?.name;
  if (!label || !holds(text, label) || Number(fact.value) < 0 && !LESS.test(text)) return [];
  if (!fact.stat && !jobs.length && !/produc|generat|additional|\+\s?\d/i.test(text)) return [];
  return [label, ...jobs];
}
// Why a filter lists an entry: nothing when the row's own lines say it, which go to `shown`
// with the words to mark in them, else the words for what they leave out.
function because(screen, {chip, facts}, id, lines, shown) {
  const value = filtersFor(screen).get(chip.key);
  let items = facts.map(fact => ({fact, job: fact.job && takenJob(id, fact.job)}));
  // The empire gets one swap of a job: the entry's other swaps are for other empires.
  const swapped = new Set(items.filter(({fact, job}) => fact.variant && fact.variant === job).map(({fact}) => fact.job));
  items = items.filter(({fact, job}) => !fact.variant || fact.variant === job || !swapped.has(fact.job));
  const unsaid = items.filter(({fact, job}) => {
    let found = false;
    for (const line of lines) {
      const words = said(value, fact, fact.variant || job, plain(line));
      if (!words.length) continue;
      found = true;
      shown.lines.add(line);
      shown.words.push(...words);
    }
    return !found;
  });
  // For a resource or a topic one line that says it is enough; a job filter names each job.
  if (!unsaid.length || value.category !== 'jobs' && unsaid.length < items.length) return '';
  // Each added job name once, with the buildings that give it unless the entry adds it outright.
  const added = new Map(), others = new Map();
  for (const {fact, job} of unsaid) {
    if (fact.effect === 'jobs') {
      const base = job !== fact.job ? fact.job : '';
      const key = `${jobName(job)}|${base && jobName(base)}`;
      const entry = added.get(key) || added.set(key, {job, base, vias: new Set()}).get(key);
      entry.vias.add(fact.via && name(fact.via));
      continue;
    }
    // A group filter names which of its jobs the deed is for.
    const text = deed(value, fact, job);
    const jobs = others.get(text) || others.set(text, new Set()).get(text);
    if (value.heading && job && !fact.variant) jobs.add(jobName(job));
  }
  const viasOf = vias => {
    if (vias.has('')) return '';
    const [first, second, ...more] = vias;
    return more.length > 1 ? `${first}, ${second} and ${more.length} more buildings` : [...vias].join(', ');
  };
  const bare = value.category === 'jobs' && !value.heading && added.size && !others.size
    && [...added.values()].every(entry => entry.base);
  const deedOf = entry => {
    const vias = viasOf(entry.vias);
    if (!entry.base) return `adds ${jobName(entry.job)} jobs${vias ? ` through ${vias}` : ''}`;
    return iconized(`${bare ? 'Adds' : 'adds'} ${jobName(entry.job)} jobs, which replace <mark>${jobName(entry.base)}</mark>${vias ? `, through ${vias}` : ''}`, id);
  };
  const deeds = [
    ...[...added.values()].map(deedOf),
    ...[...others].map(([text, jobs]) => jobs.size ? `${[...jobs].join(', ')}: ${text}` : text),
  ];
  const rest = deeds.length > 2 ? ` <span class="pick-rest">+${deeds.length - 2} more</span>` : '';
  const prefix = bare ? '' : `<mark>${escape(value.name)}</mark>: `;
  return `<span class="fx-why">${valueIcon(value)}<span>${prefix}${deeds.slice(0, 2).join('; ')}${rest}</span></span>`;
}
export function explain(screen, state, id, lines = []) {
  const shown = {lines: new Set(), words: []};
  const why = (state.met?.get(id)?.why || []).map(each => because(screen, each, id, lines, shown)).join('');
  return {why, ...shown};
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
    : reason !== null && !canBePicked(e) ? ''
    : slotsBlock(e) ? `<button class="primary pick-add" disabled>Add ${e.kind}</button>`
    : button('toggle', `Add ${e.kind}`, id, 'primary pick-add');
  const {stats, attunement, description, drawbacks} = effects(e, valid);
  const open = attunement.replace('<details class="drawer" >', '<details class="drawer" open>');
  const body = stats + startBuildings(e, valid) + description + drawbacks
    + councilorPositions(e, valid) + open + (e.lock ? `<p class="bad">${escape(e.lock)}</p>` : '');
  const needs = Rules.requirements(e, valid).flatMap(s => s.granted ? [] : s.tree.items);
  return `<div class="pick-detail" data-context="${escape(id)}">
    ${e.kind === 'origin' ? `<img class="origin-hero" src="${escape(e.picture)}" alt="" width="220" height="115">` : ''}
    <div class="dossier-header">${socket(id, 'is-hero', true)}<h2>${name(id)}</h2></div>
    ${reason === null ? '' : reasonHtml(e, reason) + (slotsBlock(e) ? `<p class="pick-reason">${fullNotice()}</p>` : '')}
    ${conflicts.map(text => reasonHtml(e, text)).join('')}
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
// What to say when nothing but the picks is left to list, with the step that helps.
export function emptyNote(screen) {
  const kind = KINDS[screen], chips = filters[screen], show = shows[screen];
  const {rows} = matching(screen, chips);
  const count = wanted => rows.filter(e => passes(e, wanted)).length;
  const all = count('all');
  const offer = (action, value, text) => `<p class="empty-state">${text}</p>`.replace('</p>', ` ${button(action, value[1], value[0], 'link')}</p>`);
  if (show !== 'all' && screen === 'civics' && slotsUsedUp()) return offer('show', ['all', 'Show all'], fullNotice());
  if (show === 'now' && count('reach')) return offer('show', ['reach', 'Show them'], `${count('reach')} match once you add picks.`);
  if (show !== 'all' && all) return offer('show', ['all', 'Show all'], `${all} match, but your picks rule them out.`);
  if (matching(screen, chips, true).rows.some(e => passes(e, show))) return offer('empire-type', ['all', 'Show every empire type'], `Only ${kind}s of hidden empire types match.`);
  const left = chip => matching(screen, chips.filter(c => c !== chip)).rows.filter(e => passes(e, 'all')).length;
  const [best] = [...chips].sort((a, b) => left(b) - left(a));
  // Removing a filter helps only when the typed text finds something on its own.
  const unknown = query.trim() && !matching(screen, []).rows.length;
  if (best && !unknown) {
    const value = filtersFor(screen).get(best.key);
    return offer('filter-remove', [value.key, `Remove the ${escape(value.name)} filter`], `No ${kind} meets all of these.`);
  }
  return offer('clear-query', ['', 'Clear search'], `No ${kind} matches “${escape(query.trim())}”.`);
}
export const moreLink = hidden => hidden ? button('show', `Show ${hidden} more that need a change`, 'all', 'link pick-more') : '';
export const openHeading = state => !state.open.length && state.blocked.length ? '<h3>None available</h3>' : '';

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
  if ($('pick-menu')?.matches(':popover-open')) return menuKeys(event, target);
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
      /** @type {HTMLElement} */ ([...document.querySelectorAll('.pick-drop')].at(-1))?.click();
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

// In an open menu the arrows walk its entries, Enter takes the first from the search field and
// Escape goes back to the button that opened it.
function menuKeys(event, target) {
  const menu = $('pick-menu');
  if (event.key === 'Escape' || event.key === 'Tab') {
    const anchor = /** @type {HTMLElement} */ (document.querySelector('[aria-expanded="true"]:is(.pick-category, .pick-verb)'));
    closeMenu();
    anchor?.focus({preventScroll: true});
    if (event.key === 'Escape') event.preventDefault();
    return true;
  }
  const items = /** @type {HTMLElement[]} */ ([...menu.querySelectorAll('[role="menuitem"]')]);
  const input = /** @type {HTMLElement} */ (menu.querySelector('input'));
  const at = items.indexOf(target);
  if (event.key === 'Enter' && target === input) { items[0]?.click(); event.preventDefault(); return true; }
  if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return target === input;
  event.preventDefault();
  const next = event.key === 'ArrowDown' ? items[Math.min(at + 1, items.length - 1)] : at > 0 ? items[at - 1] : input || items[0];
  next?.focus();
  return true;
}
document.addEventListener('pointerdown', event => {
  const target = /** @type {HTMLElement} */ (event.target);
  if (!target.closest('#pick-menu, .pick-category, .pick-verb')) closeMenu();
});

export const inspectedPick = () => entries[inspected]?.kind === KINDS[view] || !inspected;
