import { build, check, checks, creation, effectLines, effectText, stripBullet, eligible, escape, everyName, iconImg, modifierLabel, name, pretty, ref, tokenText, unmark, entries, } from './state.js';
import { $, button } from './dom.js';
import { modifierHTML, statAmount } from './effects.js';
import { Rules } from '../rules.js';
import { Economy } from '../economy.js';
import { Traits } from '../traits.js';
import { Views } from '../views.js';
import { WikiSearch } from '../wiki-search.js';

export const archetypeName = a => pretty(String(a).toLowerCase());

// The text filter, the job filter ("job:<id>" or a modifier key) and the trait whose detail shows under a filtered list.
let query = '', jobFilter = '', focused = '';
// The build whose traits the search and the job filter narrow; opening another empire clears both.
let narrowed = null;
// The species class last brought into the grid's view.
let revealed = null;
export function setTraitQuery(value) { query = value; }
export function setJobFilter(value) { jobFilter = value === jobFilter ? '' : value; focused = ''; }
export const filtered = () => !!jobFilter;

const classOf = id => DATA.speciesClasses?.find(c => c.id === id);
const traitOf = id => DATA.traits?.[id];
const traitName = id => traitOf(id)?.name || pretty(id);
const sourceName = id => classOf(id)?.name || entries[id]?.name || pretty(id);
const traitIcon = id => traitOf(id)?.icon ? `<img class="trait-icon" loading="lazy" src="${escape(traitOf(id).icon)}" alt="">` : '<span class="trait-icon"></span>';

export function speciesCandidate(id) {
  const key = `species:${id}`;
  if (!checks.has(key)) checks.set(key, Rules.check({...creation, species:id}));
  return checks.get(key);
}

// The game has no icon for a climate, so a planet of that climate stands for it.
const CLIMATE_GLOBE = {Wet: 'pc_continental', Dry: 'pc_desert', Cold: 'pc_arctic'};
const globe = planet => DATA.homeworlds?.[planet] ? `<img class="globe" src="icons/planets/${planet}.webp" alt="">` : '';

const ENTITIES = {'&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&#39;': "'"};

// A picture before a link that opens with the same picture.
const DOUBLED = /<img [^>]*src="([^"]+)"[^>]*> ?(?=<button [^>]*><img [^>]*src="\1")/g;

// Gives a picture to the plain names in a piece of HTML. Links and highlighted words have theirs.
export function iconize(html) {
  let linked = 0, highlighted = false;
  return String(html).split(/(<[^>]*>)/).map((part, i) => {
    if (i % 2) {
      if (/^<(button|a)\b/.test(part)) linked++;
      else if (/^<\/(button|a)>/.test(part)) linked--;
      else if (part === '<span class="term-highlight">') { highlighted = true; linked++; }
      else if (highlighted && part === '</span>') { highlighted = false; linked--; }
      return part;
    }
    return linked ? part : everyName(part.replace(/&(?:amp|lt|gt|quot|#39);/g, entity => ENTITIES[entity]));
  }).join('');
}

// The classes, each a portrait tile. A class that breaks a rule says why above the grid.
function classGrid() {
  const known = new Set([...check.errors, check.ethicsText]);
  const blocked = [];
  const option = (id, label, portrait) => {
    const chosen = build.species === id;
    const result = id && !chosen ? speciesCandidate(id) : null;
    const note = result?.blocking.find(text => !known.has(text)) || '';
    if (note) blocked.push(note);
    return `<button class="species-class ${chosen ? 'is-chosen' : ''} ${note ? 'is-conflict' : ''}"
      data-action="pick-species" data-value="${escape(id)}" aria-pressed="${chosen}"${note ? ` aria-label="${escape(`${label}. ${note}`)}" title="${escape(note)}"` : ''}>
      ${id ? picture(portrait) : '<span class="portrait-box"><span class="no-picture">?</span></span>'}<span>${escape(label)}</span></button>`;
  };
  const tiles = option('', 'Automatic') + (DATA.speciesClasses || []).map(c => option(c.id, c.name, c.portrait)).join('');
  const causes = Views.speciesConflicts(blocked);
  const summary = causes.length ? `<div class="choice-note" role="note">${
    causes.map(text => `<p>${escape(text)}</p>`).join('')}</div>` : '';
  return `${summary}<div class="species-classes">${tiles}</div>`;
}

// A missing picture file is normal: the image removes itself and the note under it shows.
const picture = (key, design = '') => {
  const fallback = key ? `icons/portraits/${escape(key)}.webp` : '';
  const src = design ? `api/art/portrait?design=${encodeURIComponent(design)}` : fallback;
  return `<span class="portrait-box">${src ? `<img data-portrait ${design && fallback ? `data-fallback="${fallback}"` : ''} src="${src}" alt="">` : ''}<span class="no-picture">No picture</span></span>`;
};

// What a build from a game design states that the build itself does not hold.
function designFacts() {
  const text = build.design || '';
  const species = text.match(/(?:^|\n)\s*species\s*=\s*\{[\s\S]*?species_name\s*=\s*\{\s*key="([^"%]*)"\s*literal\s*=\s*yes/);
  return {name: text.match(/^"(.*)"=/)?.[1] || '', species: species?.[1] || '', planet: text.match(/(?:^|\n)\s*planet_class="([^"]*)"/)?.[1] || ''};
}

// The planet class of the homeworld: the one an origin or civic sets, else the design's or a
// planet of the build's climate.
export function homeworld() {
  return Traits.homeworld(build);
}

export const planetName = planet => DATA.names?.planetClasses?.[planet] || DATA.homeworlds?.[planet] || pretty(planet.replace(/^pc_/, ''));

// The homeworld, picked by planet class in columns of climate as the game shows it.
function homeworldPicker() {
  const home = homeworld();
  const world = home.fixed ? home.colony : home.planet;
  const shown = `<div class="species-home">${globe(world)}<span>Homeworld<b>${escape(planetName(world))}</b></span></div>`;
  const preference = planetName(home.planet) !== planetName(world) ? ` Habitability preference: ${escape(planetName(home.planet))}.` : '';
  const note = home.by ? `<p class="species-set">${home.fixed ? `Set by ${ref(home.by)}.${preference}` : `${ref(home.by)} starts the empire on the ${escape(planetName(home.colony))}.`}</p>` : '';
  if (home.fixed) return shown + note;
  const options = Traits.planets(build);
  const columns = [['Dry', 'dry'], ['Wet', 'wet'], ['Cold', 'cold'], ['Other', undefined]]
    .map(([label, climate]) => ({label, planets: options.filter(planet => Traits.climateOf(planet) === climate)}))
    .filter(column => column.planets.length);
  return `${shown}${note}<div class="species-planets" role="group" aria-label="Homeworld planet class">${columns.map(({label, planets}) =>
    `<div><span>${label}</span>${planets.map(planet =>
      `<button data-action="set-planet" data-value="${planet}" aria-pressed="${planet === home.planet}" aria-label="${escape(planetName(planet))}" title="${escape(planetName(planet))}">${globe(planet)}</button>`).join('')}</div>`).join('')}</div>`;
}

// The founder species in its room, as the Species and Review screens show it. A picture that
// fails to load falls back through the error listener below.
export function scene() {
  const cls = classOf(build.species), design = designFacts();
  return cls ? `<img class="room" data-portrait src="icons/rooms/${escape(cls.id)}_${CLIMATE_GLOBE[pretty(build.climate)]}.webp" alt="">${picture(cls.portrait, design.name)}` : '<span class="portrait-box"><span class="no-picture">?</span></span>';
}

function who() {
  const cls = classOf(build.species), design = designFacts();
  return `<section class="species-who" aria-label="Your species">
    <div class="species-scene">
      <div class="species-stage">${scene()}</div>
      <span class="species-caption"><b>${escape(design.species || cls?.name || 'Automatic')}</b>${cls ? `<span>${escape(design.species ? cls.name : archetypeName(cls.archetype))}</span>` : ''}</span></div>
    <h3>Species Class</h3>
    ${classGrid()}
    ${homeworldPicker()}
  </section>`;
}

// The short name of the jobs a modifier key changes, in the game's words.
const jobsName = key => modifierLabel(key).replace(/^Job Efficiency for /, '');
// The game's job files let any empire hold these, but only Twisted Experimenters provides them.
const offeredJob = job => !job.startsWith('experiment_engineer') || creation.civics.some(civic => civic.includes('twisted_experimenters'));
const jobsOfKey = key => (Traits.targets(key)?.jobs || []).filter(job => offeredJob(job) && eligible(job, creation));
// The icon of a group of jobs: its first job that has one of its own.
const groupIcon = key => iconImg(jobsOfKey(key).find(job => entries[job].icon) || jobsOfKey(key)[0] || Traits.targets(key).jobs[0]);
const filterJobs = () => jobFilter.startsWith('job:') ? [jobFilter.slice(4)] : jobsOfKey(jobFilter);
const filterName = () => jobFilter.startsWith('job:') ? entries[jobFilter.slice(4)]?.name || pretty(jobFilter.slice(4)) : jobsName(jobFilter);
const bonus = (id, jobs) => jobs.reduce((best, job) => {
  const value = Traits.jobBonus(id, job);
  return Math.abs(value) > Math.abs(best) ? value : best;
}, 0);

// The words of a condition, for the tooltip.
function when(trigger) {
  const text = trigger ? Economy.describe(trigger, creation) : '';
  return !text || text === 'colony' || text.includes('fromfrom') ? 'on a condition the game checks' : `when ${text}`;
}

function modifierLine({key, value, conditional, scaled, trigger}, explain = false) {
  const target = Traits.targets(key);
  const amount = scaled ? '' : statAmount(key, value, undefined, modifierLabel(key));
  const note = !conditional ? '' : explain ? `${scaled ? 'scales in game, ' : ''}${escape(when(trigger))}` : scaled ? 'scales in game' : 'conditional';
  const tail = note ? ` <em class="trait-conditional">${note}</em>` : '';
  if (target && !target.all && target.jobs.length && !target.categories.length) {
    return `<span class="jobfx">${amount} ${groupIcon(key)} ${escape(jobsName(key))}${tail}</span>`;
  }
  return `<span class="jobfx">${amount} ${iconize(modifierHTML(key)).replace(DOUBLED, '')}${tail}</span>`;
}

// The game's sentence, one piece a line. A line under a heading ("On Arkships:") keeps the heading.
function sentences(id) {
  let heading = '';
  return (traitOf(id).tooltip || []).flatMap(text => text.split('\n')).flatMap(line => {
    const bullet = /^\s*-\s/.test(line), body = stripBullet(line).trim();
    if (!body) return [];
    if (body.endsWith(':')) { heading = `${body} `; return []; }
    if (!bullet) heading = '';
    return [iconize(effectText(heading + body))];
  });
}

// What a row says: the benefits, then the drawbacks on lines of their own, so none is cut off.
export function rowEffects(id) {
  if (!traitOf(id)) return '';
  const pieces = [...Traits.shown(id).map(mod => modifierLine(mod)), ...sentences(id).map(html => `<span class="trait-sentence">${html}</span>`)];
  const drawback = piece => piece.includes('class="bad"');
  const good = pieces.filter(piece => !drawback(piece)), bad = pieces.filter(drawback);
  return `${good.length ? `<span class="fx-good">${good.join(' ')}</span>` : ''}${bad.length ? `<span class="fx-bad">${bad.join(' ')}</span>` : ''}`;
}

// A reason or a source, its ⟦id|name⟧ tokens shown with the icon of the entry or trait.
const token = id => classOf(id) ? sourceName(id) : `⟦${id}|${sourceName(id)}⟧`;
const reasonHtml = text => text.split(/⟦([^|⟧]+)\|[^⟧]*⟧/).map((part, i) => i % 2 ? ref(part) : everyName(escape(part))).join('');

// A conflict sentence with each trait it names shown with its icon. A trait's name is often an
// ordinary word, so only the build's own traits are marked.
function conflictHtml(text) {
  const names = new Map(Traits.active(build).filter(traitOf).map(id => [traitName(id), id]));
  const pattern = [...names.keys()].sort((a, b) => b.length - a.length).map(n => n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|');
  if (!pattern) return iconize(escape(text));
  return text.split(new RegExp(`(?<![\\p{L}])(${pattern})(?![\\p{L}])`, 'u')).map((part, i) => i % 2 ? ref(names.get(part)) : iconize(escape(part))).join('');
}

export const costTag = cost => `<span class="trait-cost ${cost < 0 ? 'good' : cost > 0 ? 'gold' : ''}">${cost}</span>`;

export function traitTip(id) {
  const trait = traitOf(id);
  if (!trait) return '';
  const lines = Traits.shown(id, true).map(mod => `<li>${modifierLine(mod, true)}</li>`).join('');
  const opposites = trait.opposites?.filter(traitOf) || [];
  return `<div class="trait-tip"><div class="tip-title">${traitIcon(id)}<b>${escape(trait.name)}</b>${costTag(trait.cost)}</div>
    ${lines ? `<ul class="trait-lines">${lines}</ul>` : ''}${(trait.tooltip || []).map(text => iconize(effectLines(text))).join('')}
    ${opposites.length ? `<p class="trait-opposites">Opposite of ${opposites.map(o => `${traitIcon(o)} ${escape(traitName(o))}`).join(', ')}</p>` : ''}
    ${trait.desc ? `<p class="flavor-quote">${tokenText(trait.desc)}</p>` : ''}</div>`;
}

// The jobs a trait names a bonus for, with what each produces unconditionally. A bonus to a whole stratum reaches
// many rare jobs, so it does not say which resources the trait helps.
const helpedWords = id => Traits.modifiers(id).flatMap(({key, value, conditional}) => {
  const target = !conditional && value > 0 && Traits.targets(key);
  return target && !target.all && !target.categories.length ? target.jobs : [];
}).filter(job => offeredJob(job) && eligible(job, creation)).flatMap(job => [entries[job].name,
  ...entries[job].script.flatMap(([key, , block]) => key !== 'resources' ? [] : block.flatMap(([side, , amounts]) =>
    side !== 'produces' || amounts.some(([name]) => name === 'trigger') ? [] : amounts.map(([resource]) => entries[`resource:${resource}`]?.name || '')))]).join(' ');

// The trait ids whose name, effects, helped jobs or those jobs' produce hold every word of the query, or of its corrected spelling.
function found(ids) {
  const spellings = WikiSearch.spellings(query).filter(Boolean).map(spelling => spelling.split(' '));
  if (!spellings.length) return ids;
  return ids.filter(id => {
    const text = ` ${traitName(id)} ${unmark(rowEffects(id).replace(/<[^>]*>/g, ' '))} ${helpedWords(id)}`.toLowerCase();
    return spellings.some(words => words.every(word => text.includes(` ${word}`)));
  });
}

// The rows of the list: the species' own traits first, then those it can take, then the others.
function rows() {
  const given = Traits.forced(build), chosen = Traits.active(build);
  const offered = Object.keys(DATA.traits).filter(id => !chosen.includes(id) && Traits.offered(creation, id));
  const jobs = jobFilter ? filterJobs() : [];
  const info = id => {
    const taken = chosen.includes(id);
    const reason = taken ? '' : Traits.blocked(creation, id);
    const note = reason || (given.has(id) ? `From ${token(given.get(id))}` : '');
    return {id, taken, given: given.has(id), off: !!reason, note};
  };
  const all = offered.sort((a, b) => traitName(a).localeCompare(traitName(b))).map(info);
  let list = [...chosen.map(info), ...all.filter(row => !row.off), ...all.filter(row => row.off)];
  const matching = new Set(found(list.map(row => row.id)));
  list = list.filter(row => matching.has(row.id));
  if (jobFilter) list = list.filter(({id}) => bonus(id, jobs)).sort((a, b) => bonus(b.id, jobs) - bonus(a.id, jobs));
  return list;
}

function row({id, taken, given, off, note}) {
  return `<li class="trait-row ${taken ? 'is-on' : ''} ${off ? 'is-off' : ''}" data-trait-row="${escape(id)}" data-trait="${escape(id)}">
    ${traitIcon(id)}
    <span class="trait-head"><button class="trait-name" data-action="pick-trait" data-value="${escape(id)}" aria-pressed="${taken}" ${given || off ? 'disabled' : ''}>${escape(traitName(id))}</button>${
      note ? `<span class="trait-note">${reasonHtml(note)}</span>` : ''}<span class="trait-more" hidden>More on hover</span></span>
    <span class="trait-effects" ${Traits.shown(id, true).length > Traits.shown(id).length ? 'data-more' : ''}>${rowEffects(id)}</span>
    ${costTag(traitOf(id)?.cost ?? 0)}</li>`;
}

function listHTML() {
  if (!build.species) return '<p class="empty-state">Pick a species class to see its traits.</p>';
  const list = rows();
  if (!list.length) return '<p class="empty-state">No trait matches.</p>';
  if (!list.some(r => r.id === focused)) focused = list[0].id;
  return `<ul class="trait-list">${list.map(row).join('')}</ul>${jobFilter ? `<div class="trait-detail">${traitTip(focused)}</div>` : ''}`;
}

export function focusTrait(id) {
  if (!jobFilter || focused === id) return;
  focused = id;
  const detail = document.querySelector('#trait-results .trait-detail');
  if (detail) detail.innerHTML = traitTip(id);
}

// A list longer than its space ends on a whole row.
// A row whose effects do not fit two lines, or leave some to the tooltip, says so.
function markCut(root) {
  for (const effects of root.querySelectorAll('.trait-effects')) {
    const more = effects.closest('.trait-row')?.querySelector('.trait-more'), good = effects.querySelector('.fx-good');
    if (more) more.hidden = !effects.hasAttribute('data-more') && !(good && good.scrollHeight > good.clientHeight + 1);
  }
}
function trim(list) {
  if (!list) return;
  list.style.maxHeight = '';
  if (list.scrollHeight <= list.clientHeight) return;
  const space = list.clientHeight, top = list.getBoundingClientRect().top - list.scrollTop;
  let end = 0;
  for (const item of list.children) {
    const bottom = item.getBoundingClientRect().bottom - top;
    if (bottom > space) break;
    end = bottom;
  }
  // The height counts the list's border.
  if (end) list.style.maxHeight = `${Math.ceil(end) + list.offsetHeight - list.clientHeight}px`;
}
const LISTS = ['.trait-list', '.species-classes', '.species-chosen', '.species-jobs'];
const trimLists = root => { markCut(root); for (const selector of LISTS) trim(root.querySelector(selector)); };
window.addEventListener('resize', () => trimLists(document));

export function renderTraitList() {
  $('trait-results').innerHTML = listHTML();
  trimLists($('trait-results'));
}

// The buttons of "Which traits help": each group of jobs a listed trait changes.
function jobButtons() {
  const keys = new Set();
  for (const id of new Set([...Traits.active(build), ...Object.keys(DATA.traits).filter(id => Traits.offered(creation, id))]))
    for (const {key, conditional} of Traits.modifiers(id)) {
      const target = !conditional && Traits.targets(key);
      if (target && !target.all && !target.categories.length && jobsOfKey(key).length) keys.add(key);
    }
  return [...keys].sort((a, b) => jobsName(a).localeCompare(jobsName(b))).map(key =>
    `<button class="job-filter ${jobFilter === key ? 'is-on' : ''}" data-action="trait-filter" data-value="${escape(key)}" aria-pressed="${jobFilter === key}">
      ${groupIcon(key)}<span>${escape(jobsName(key).replace(/ jobs$/, ''))}</span></button>`).join('');
}

function budgetHeader() {
  const totals = Traits.budget(build);
  if (!totals) return '<div class="species-budget"><h2 class="species-title" tabindex="-1">Traits</h2></div>';
  const points = totals.points - totals.spent, picks = totals.picks - totals.used;
  return `<div class="species-budget"><h2 class="species-title" tabindex="-1">Traits</h2>
    <span>Trait Points Left: <b class="${points < 0 ? 'bad' : ''}">${points}</b></span>
    <span>Trait Picks Left: <b class="${picks < 0 ? 'bad' : ''}">${picks}</b></span></div>`;
}

function traitsColumn() {
  if (!DATA.traits) return `<section class="species-traits"><p class="empty-state">Update the game data to see traits.</p>${
    /** @type {any} */ (window).__TAURI__ ? '<button data-action="rebuild-data">Rebuild the data</button>' : ''}</section>`;
  const conflicts = check.traitErrors?.length ? `<div class="choice-note" role="alert">${check.traitErrors.map(text => `<p>${conflictHtml(text)}</p>`).join('')}</div>` : '';
  return `<section class="species-traits" aria-label="Traits">
    ${budgetHeader()}${conflicts}
    ${build.species ? `<input id="trait-query" type="search" placeholder="Trait or effect" aria-label="Trait or effect" value="${escape(query)}">
      <div class="job-filters"><span>Which traits help</span>${jobButtons()}</div>
      ${jobFilter ? `<button class="filter-chip" data-action="trait-filter" data-value="${escape(jobFilter)}">${escape(filterName())} <span aria-hidden="true">×</span></button>` : ''}` : ''}
    <div id="trait-results">${listHTML()}</div>
  </section>`;
}

// How good the species is at each job its traits change. A conditional modifier is not added.
function jobRows() {
  const traits = Traits.active(build);
  const jobs = new Set(), wide = [];
  for (const id of traits)
    for (const {key, value, conditional} of Traits.modifiers(id)) {
      const target = !conditional && Traits.targets(key);
      if (!target) continue;
      if (target.all || target.categories.length) wide.push({id, key, value});
      else for (const job of jobsOfKey(key)) jobs.add(job);
    }
  if (jobFilter) for (const job of filterJobs()) jobs.add(job);
  const icons = ids => `<span class="job-from">${ids.map(traitIcon).join('')}</span>`;
  const list = [...jobs].sort((a, b) => entries[a].name.localeCompare(entries[b].name)).map(job => {
    const from = traits.filter(id => Traits.jobBonus(id, job));
    const total = from.reduce((sum, id) => sum + Traits.jobBonus(id, job), 0);
    return `<li><button class="job-row ${jobFilter === `job:${job}` ? 'is-on' : ''}" data-action="trait-filter" data-value="job:${escape(job)}">
      ${iconImg(job)}<span>${name(job)}</span>${icons(from)}<b>${statAmount('pop_bonus_workforce_mult', total)}</b></button></li>`;
  });
  for (const key of [...new Set(wide.map(w => w.key))]) {
    const from = wide.filter(w => w.key === key);
    const category = Traits.targets(key).categories[0];
    const label = key === 'pop_bonus_workforce_mult' ? 'All jobs' : iconize(escape(jobsName(key)));
    // A label whose names carry their own pictures takes no second one in front of it.
    const lead = label.includes('<img') ? '<span></span>' : iconImg(category ? `concept:pop_cat_${category}` : 'concept:job');
    list.push(`<li><span class="job-row">${lead}<span>${label}</span>${icons(from.map(w => w.id))}<b>${
      statAmount(key, from.reduce((sum, w) => sum + w.value, 0))}</b></span></li>`);
  }
  return list.join('');
}

function result() {
  if (!DATA.traits || !build.species) return '<aside class="species-result"></aside>';
  const given = Traits.forced(build);
  const chosen = Traits.active(build).map(id => `<li data-trait="${escape(id)}">${traitIcon(id)}<span>${escape(traitName(id))}${
    given.has(id) ? `<small>From ${escape(sourceName(given.get(id)))}</small>` : ''}</span>${costTag(traitOf(id)?.cost ?? 0)}${
    given.has(id) ? '' : button('pick-trait', '×', id, 'slot-remove')}</li>`).join('');
  const rowsOfJobs = jobRows();
  return `<aside class="species-result">
    <h3>Your species</h3>${chosen ? `<ul class="species-chosen">${chosen}</ul>` : '<p class="empty-state">No traits yet.</p>'}
    ${rowsOfJobs ? `<h3>Job efficiency</h3><ul class="species-jobs">${rowsOfJobs}</ul>` : ''}
  </aside>`;
}

document.addEventListener('error', event => {
  const img = /** @type {HTMLElement} */ (event.target);
  if (!(img instanceof HTMLImageElement) || !img.hasAttribute('data-portrait')) return;
  // A design picture the server cannot draw gives way to the class's portrait.
  if (img.dataset.fallback) {
    img.src = img.dataset.fallback;
    delete img.dataset.fallback;
  } else img.remove();
}, true);

export function head() { return ''; }

// Redraws keep the scroll places of the lists, so a click on a trait does not jump to the top.
export function render(body) {
  if (narrowed !== build) { narrowed = build; query = jobFilter = focused = ''; }
  const places = LISTS.map(selector => body.querySelector(selector)?.scrollTop || 0);
  body.innerHTML = `<div class="species-screen ${build.species ? '' : 'is-automatic'}">${who()}${traitsColumn()}${build.species ? result() : ''}</div>`;
  trimLists(body);
  LISTS.forEach((selector, i) => { const list = body.querySelector(selector); if (list) list.scrollTop = places[i]; });
  if (revealed !== build.species) { revealed = build.species; reveal(body.querySelector('.species-classes')); }
}

// Scrolls the grid, and nothing around it, so the chosen class is whole.
function reveal(grid) {
  const chosen = grid?.querySelector('.is-chosen');
  if (!chosen) return;
  const box = grid.getBoundingClientRect(), tile = chosen.getBoundingClientRect();
  grid.scrollTop += Math.max(0, tile.bottom - box.bottom) - Math.max(0, box.top - tile.top);
}
