// The Review step: the picks on the left, and beside them four views of what they do: the jobs they
// change, the empire-wide numbers, the start and the policies. The numbers come from views.js.
import { build, check, effectLines, effectText, stripBullet, unmark, entries, escape, everyName, iconImg, modifierLabel, plainNumber, pretty, ref, resource, speciesName, stepOf, valid, view } from './state.js';
import { button, plural, iconButton } from './dom.js';
import { conditionalEffects, effectConditions, governmentTitles, loadScripts, modifierHTML, percentStat, scaleLabel } from './effects.js';
import { homeworld, iconize, planetName, scene } from './species.js';
import { Views } from '../views.js';
import { Economy } from '../economy.js';
import { Governments } from '../governments.js';
import { Traits } from '../traits.js';

const TABS = [['jobs', 'Jobs'], ['effects', 'Empire effects'], ['start', 'Start and unlocks'], ['policies', 'Policies']];
let tab = 'jobs', filter = '', opened = '', search = '', allDraws = false, scripts, loading = false;
let allGains = false, scrolled = 0;
let redraw = () => {};
export function setRedraw(fn) { redraw = fn; }

export function act(action, value) {
  scrolled = document.querySelector('.rv-jobs')?.scrollTop || 0;
  if (action === 'review-tab') { tab = value; opened = ''; allDraws = false; }
  if (action === 'review-filter') { filter = value === filter ? '' : value; opened = ''; }
  if (action === 'review-open') opened = value === opened ? '' : value;
  if (action === 'review-close') opened = '';
  if (action === 'review-more') allGains = !allGains;
  if (action === 'review-show') { tab = 'effects'; filter = ''; opened = value; }
  if (action === 'review-draws') allDraws = !allDraws;
}

const entryName = id => entries[id]?.name || DATA.traits?.[id]?.name || pretty(id);
const signed = new Intl.NumberFormat('en', {maximumFractionDigits: 2, signDisplay: 'exceptZero'}).format;
const rounded = new Intl.NumberFormat('en', {maximumFractionDigits: 2}).format;
const tone = benefit => benefit > 0 ? 'good' : benefit < 0 ? 'bad' : '';

// The planner's own picks, in the order the game applies them. A pick the playset lacks counts
// nowhere, and a planet's switched-off civics still count here.
const counted = () => ({...valid, disabled: []});
const hasEmpire = () => !!(valid.ethics.length || valid.authority || valid.civics.length);

function model() {
  const b = counted();
  const effects = Views.effects(b);
  if (!effects.picks.includes(filter)) filter = '';
  return {b, effects};
}

// ---------- names ----------

// A pick's icon alone, where its name would not fit; hovering it shows the game's tooltip.
function pickIcon(id) {
  const trait = DATA.traits?.[id];
  if (trait) return `<span class="rv-pick trait-named" data-trait="${escape(id)}" aria-label="${escape(trait.name)}">${trait.icon ? `<img class="trait-icon" src="${escape(trait.icon)}" alt="${escape(trait.name)}">` : escape(trait.name)}</span>`;
  return `<button type="button" class="rv-pick" data-action="inspect" data-value="${escape(id)}" aria-label="${escape(entryName(id))}">${iconImg(id, true)}</button>`;
}
const pickIcons = ids => `<span class="rv-picks">${ids.map(pickIcon).join('')}</span>`;
const picture = id => DATA.traits?.[id]?.icon ? `<img src="${escape(DATA.traits[id].icon)}" alt="">` : entries[id] ? iconImg(id, true) : '';

// ---------- numbers ----------

const perPop = stat => /^job_(\w+?)_per_pop$/.exec(stat)?.[1];
const jobSlots = stat => /^job_(\w+?)_add$/.exec(stat)?.[1];
const jobShown = id => Economy.activeVariant(entries[id], counted()) || id;

// A change as the game words it: extra jobs per so many pops, a percentage, or a number.
function change(stat, value) {
  if (perPop(stat)) return `+1 per ${plainNumber(Math.round(1 / value))} pops`;
  return percentStat(stat) ? `${signed(value * 100)}%` : signed(value);
}
// A job's amount: a rate for a percentage, a number otherwise.
function amount(row, value) {
  const shown = Math.abs(value) < 1e-9 ? 0 : value;
  return row.side === 'local' && percentStat(row.stat) ? `${rounded(shown * 100)}%` : rounded(shown);
}
const coloured = (text, benefit) => `<b class="${tone(benefit)}">${text}</b>`;

// Text whose first icon stands at the start of its row already.
const withoutIcon = html => html.replace(/<img[^>]*>/, '');
// The name of the number an empire-wide row is about.
function subject(row) {
  const job = perPop(row.stat) || jobSlots(row.stat);
  if (job && entries[job]?.kind === 'job') return `${withoutIcon(ref(jobShown(job)))} jobs`;
  return withoutIcon(modifierHTML(row.stat));
}
// The icon of the number itself, or of the job or pick that gives it when the game has none.
function subjectIcon(row) {
  const job = perPop(row.stat) || jobSlots(row.stat);
  if (job && entries[job]) return picture(jobShown(job));
  const own = /<img[^>]*src="([^"]+)"/.exec(modifierHTML(row.stat))?.[1];
  return own ? `<img src="${own}" alt="">` : picture(row.picks[0]);
}
const subjectText = row => perPop(row.stat) ? `${entryName(jobShown(perPop(row.stat)))} jobs` : modifierLabel(row.stat);

// One pick's own part of an empire-wide number.
const shareOf = (row, pick) => row.lines.filter(line => line.pick === pick).reduce((total, line) => total + line.change, 0);
const share = (row, pick) => coloured(change(row.stat, shareOf(row, pick)), Views.goodness(row.stat, shareOf(row, pick)));
const cancelledText = row => {
  const good = row.lines.filter(line => Views.goodness(row.stat, line.value) > 0);
  const penalties = row.lines.length - good.length;
  const bonus = good.reduce((sum, line) => sum + line.value, 0);
  return `Your ${change(row.stat, bonus)} bonus is used up by ${penalties === 1 ? 'a penalty' : `${['', '', 'two', 'three', 'four'][penalties] || penalties} penalties`}.`;
};
// A penalty the game lifts under a condition its own concept names, such as Progenitor Hive's ships.
function liftedNote(row) {
  for (const id of row.picks) {
    const concept = /⟦(concept:insufficient_\w+)\|/.exec(entries[id]?.effects || '')?.[1];
    if (concept && entries[concept]?.desc?.includes(`${modifierLabel(row.stat)}:`)) return `Only under ${ref(concept)}.`;
  }
  return '';
}

// ---------- the breakdown ----------

function breakdown(row) {
  if (!row) return '';
  let running = 0;
  const lines = row.picks.map(pick => {
    running += shareOf(row, pick);
    return `<li><span class="rv-line-name">${ref(pick)}</span>${share(row, pick)}<span class="rv-running">${perPop(row.stat) ? '' : change(row.stat, running)}</span></li>`;
  }).join('');
  return `<aside class="rv-breakdown" aria-label="Breakdown">
    <header>${subjectIcon(row)}<div><h3>${subject(row)}</h3><small>for the whole empire</small></div>
      ${button('review-close', 'Close', '', 'link')}</header>
    <ol>${lines}
    <li class="rv-total"><span class="rv-line-name">You get</span><span></span><span class="rv-running">${coloured(change(row.stat, row.value), row.benefit)}</span></li></ol>
    ${percentStat(row.stat) && row.picks.length > 1 ? '<p>Percentages add up.</p>' : ''}
  </aside>`;
}

// ---------- the picks ----------

function governmentLine() {
  const result = Governments.current(valid);
  if (!valid.authority && !valid.ethics.length) return {name: '', line: ''};
  if (result.id && entries[result.id]) {
    const ruler = governmentTitles(entries[result.id]).ruler;
    return {name: entries[result.id].name, title: ref(result.id), ruler};
  }
  const open = [...result.ties, ...result.unknown].filter(id => entries[id]);
  return {name: '', title: open.length ? `Government depends on ${open.map(ref).join(', ')}` : '', ruler: ''};
}

const pickLine = id => `<li>${ref(id)}</li>`;

function banner() {
  if (!DATA.speciesClasses?.some(c => c.id === valid.species)) return '';
  const design = build.design?.match(/^"(.*)"=/)?.[1];
  return `<div class="rv-scene species-stage">${scene()}${design ? `<img class="rv-flag" data-portrait src="api/art/flag?design=${encodeURIComponent(design)}" alt="Empire flag">` : ''}</div>`;
}

function speciesPicture() {
  const portrait = DATA.speciesClasses?.find(c => c.id === valid.species)?.portrait;
  return portrait ? `<img src="icons/portraits/${escape(portrait)}.webp" alt=""> ` : '';
}

// An origin's effects. A colony modifier it names that runs out lists its bonuses under the years
// they last, without the modifier's flavour text.
function originEffects(origin) {
  const timed = [...(origin.effects || '').matchAll(/⟦(concept:\w+)\|/g)].map(([, concept]) => {
    const found = /^([\s\S]*?)\n- Will expire in (\d+) Years?\./.exec(entries[concept]?.desc || '');
    return found ? `<p class="rv-rule">${ref(concept)}, for the first ${found[2]} years:</p>${effectLines(found[1], concept)}` : '';
  });
  return `${effectLines(origin.effects, origin.id)}${timed.join('')}`;
}

function rail() {
  const government = governmentLine();
  // The world the empire starts on, which an origin may set apart from the species' own.
  const {colony} = homeworld();
  const list = (title, items, none) => `<h4>${title}</h4><ul>${items.join('') || `<li class="rv-none">${none}</li>`}</ul>`;
  const species = valid.species ? `<li>${speciesPicture()}${escape(speciesName(valid))}</li>` : '<li class="rv-none">Automatic species</li>';
  const world = `<li>${DATA.homeworlds?.[colony] ? `<img src="icons/planets/${escape(colony)}.webp" alt=""> ` : ''}${escape(planetName(colony))}</li>`;
  return `<aside class="rv-rail" aria-label="Your picks">
    ${banner()}
    <h3>${escape(build.name && build.name !== 'New Empire' ? build.name : government.name || build.name)}</h3>
    ${government.title ? `<p>${government.title}</p>` : ''}${government.ruler ? `<p class="rv-from">${escape(government.ruler)}</p>` : ''}
    ${list('Authority and ethics', [valid.authority, ...valid.ethics].filter(Boolean).map(pickLine), 'None yet')}
    ${list('Civics', valid.civics.map(pickLine), 'None yet')}
    ${list('Origin and homeworld', [valid.origin ? pickLine(valid.origin) : '<li class="rv-none">No origin yet</li>', world], '')}
    ${list('Species and traits', [species, ...[...Traits.active(valid)].map(pickLine)], '')}
  </aside>`;
}

// The step that fixes a conflict: the one that holds what the text asks for.
function stepFor(text) {
  const needed = /requires (.*)$/.exec(text)?.[1] || text;
  const mentions = kind => Object.values(entries).some(e => e.kind === kind && needed.includes(e.name));
  if (/ethic/i.test(needed) || mentions('ethic')) return 'ethics';
  if (/authority/i.test(needed) || mentions('authority')) return 'ethics';
  if (/species|trait|portrait/i.test(needed)) return 'species';
  if (/civic/i.test(needed)) return 'civics';
  if (/origin/i.test(needed) && mentions('origin')) return 'origin';
  const issue = check.issues?.get(text);
  return stepOf[entries[issue?.id]?.kind] || 'civics';
}
const STEP_BUTTON = {ethics: 'Choose ethics', civics: 'Change civics', species: 'Change species', origin: 'Change origin'};
const fix = step => button('go', STEP_BUTTON[step], step, 'link');
// A missing ethic, authority, origin or civic named in a failed check opens the step where it
// is picked, with the entry in the inspector and nothing added.
function missingChoices(html) {
  const box = document.createElement('div');
  box.innerHTML = html;
  for (const link of box.querySelectorAll('button[data-action="inspect"]')) {
    const id = /** @type {HTMLElement} */ (link).dataset.value;
    if (!stepOf[entries[id]?.kind] || [valid.origin, valid.authority, ...valid.ethics, ...valid.civics].includes(id)) continue;
    link.setAttribute('data-action', 'jump');
  }
  return box.innerHTML;
}
const statusRow = (tone, text, extra = '') => `<p class="rv-status is-${tone}">${tone === 'note' ? '' : `<img src="icons/text_icons/trigger_${tone === 'ok' ? 'yes' : 'no'}.png" alt="">`}<span>${text}</span>${extra}</p>`;

// The checks: a line beside the views when all is well, else rows above them.
function status() {
  const rows = [];
  const conflicts = check.errors.filter(text => text !== check.ethicsText);
  for (const text of conflicts) rows.push(statusRow('bad', missingChoices(everyName(escape(text))), fix(stepFor(text))));
  const short = Math.max(0, (DATA.limits.minEthics ?? 0) - check.points);
  if (short) rows.push(statusRow('bad', `Spend ${plural(short, 'more ethic point')}.`, fix('ethics')));
  if (!valid.authority) rows.push(statusRow('bad', 'No authority picked.', button('go', 'Choose an authority', 'ethics', 'link')));
  let fine = '';
  if (!rows.length) {
    const free = DATA.limits.ethics - check.points;
    const gestalt = valid.ethics.includes('ethic_gestalt_consciousness');
    const points = gestalt || !free ? '' : ` ${plural(free, 'ethic point')} ${free === 1 ? 'is' : 'are'} free: ${check.points} of ${DATA.limits.ethics} spent.`;
    fine = statusRow('ok', `No conflicts.${points} ${check.civicPoints} of ${plural(check.civicLimit, 'civic')}.`,
      !gestalt && free ? button('go', free === 1 ? 'Spend it' : 'Spend them', 'ethics', 'link') : '');
  }
  for (const text of check.unknown) rows.push(statusRow('note', `Depends on what the planner cannot check: ${everyName(escape(text))}`));
  const off = [build.origin, ...build.civics].filter(id => build.disabled.includes(id));
  if (off.length) rows.push(statusRow('note', `Off on the planet, counted here: ${off.map(ref).join(', ')}.`,
    off.map(id => button('power', 'Turn on', id, 'link', `Turn ${entryName(id)} on for the planet`)).join(' ')));
  const section = html => html && `<section class="rv-checks" aria-label="Checks">${html}</section>`;
  return {fine: section(fine), rows: section(rows.join(''))};
}

// ---------- Jobs ----------

const list = ids => ids.length > 2 ? pickIcons(ids) : ids.map(id => `<span>${ref(id)}</span>`).join('');
const what = (row, job) => row.side === 'local' ? modifierHTML(row.stat, job) : resource(row.stat);
const EFFICIENCY = ['workforce', 'bonus'];
const sum = (lines, field = 'value') => lines.reduce((total, line) => total + line[field], 0);

const amountText = (row, job) => `<span class="rv-amount">${what(row, job)} <span class="rv-from">${amount(row, row.without)}</span> → ${coloured(amount(row, row.value), row.benefit)}</span>`;

// How a number adds up: its amounts, times the percentages, times the efficiency. Nothing when the
// game's limits or roundings make it come out another way.
function formula(row) {
  const flat = row.lines.filter(line => line.kind === 'base' || line.kind === 'flat');
  const rate = kinds => 1 + sum(row.lines.filter(line => kinds.includes(line.kind)));
  const factors = [rate(['mult']), rate(['workforce']) * rate(['bonus'])].filter(factor => Math.abs(factor - 1) > 1e-9);
  const total = factors.reduce((product, factor) => product * factor, sum(flat));
  if (Math.abs(total - row.value) > 1e-4) return '';
  const percent = row.side === 'local' && percentStat(row.stat);
  const say = value => percent ? `${plainNumber(value * 100)}%` : plainNumber(value);
  const terms = flat.filter(line => Math.abs(line.value) > 1e-9);
  const added = terms.map((line, i) => `${line.value < 0 ? '−' : i ? '+' : ''}${i ? ' ' : ''}${say(Math.abs(line.value))}`).join(' ') || '0';
  const start = factors.length && terms.length > 1 ? `(${added})` : added;
  return `${start}${factors.map(factor => ` × ${plainNumber(factor)}`).join('')} = `;
}

// What one pick does to the job: its efficiency once, then its part of each number.
function pickParts(group, pick) {
  const parts = [];
  const efficiency = group.rows.map(row => row.lines.filter(line => line.pick === pick && EFFICIENCY.includes(line.kind))).find(lines => lines.length);
  if (efficiency) parts.push(`${coloured(`${signed(sum(efficiency) * 100)}%`, Math.sign(sum(efficiency)))} efficiency`);
  for (const row of group.rows) {
    const mine = row.lines.filter(line => line.pick === pick && !EFFICIENCY.includes(line.kind) && line.kind !== 'limit');
    const benefit = change => Math.sign(change) * (row.side === 'upkeep' ? -1 : row.side === 'produces' ? 1 : Views.goodness(row.stat, 1));
    const flat = sum(mine.filter(line => line.kind !== 'mult')), rate = sum(mine.filter(line => line.kind === 'mult'));
    const percent = row.side === 'local' && percentStat(row.stat);
    const rates = mine.filter(line => line.kind === 'mult').map(line => coloured(`${signed(line.value * 100)}%`, benefit(line.value)));
    if (!flat && !rate && !rates.length) continue;
    parts.push(`${[flat ? coloured(percent ? `${signed(flat * 100)}%` : signed(flat), benefit(flat)) : '', ...rates].filter(Boolean).join(' ')} ${what(row, group.job)}${row.side === 'upkeep' ? ' used' : ''}`);
  }
  for (const row of group.slots) if (row.picks.includes(pick)) parts.push(`${share(row, pick)} extra jobs`);
  return parts.map(part => `<span>${part}</span>`).join('');
}

// The lines of the picks' effect texts that name the job, such as a building that adds more of it.
function namedLines(group) {
  const ids = new Set([group.base, group.job, group.job.split('--').at(-1)]);
  return [valid.authority, valid.origin, ...valid.ethics, ...valid.civics].filter(id => entries[id]).flatMap(id => {
    const lines = conditionalEffects(entries[id], valid).stated.flatMap(text => String(text || '').split('\n'))
      .filter(line => [...line.matchAll(/⟦([^|⟦⟧?]+)\|/g)].some(([, token]) => ids.has(token)));
    return [...new Set(lines)].map(line => ({id, line}));
  });
}

function jobDetail(group, apart) {
  const conditions = apart.filter(item => Views.touchesJob(item.stat, group.base));
  const lines = namedLines(group);
  const efficient = group.rows.some(row => row.lines.some(line => line.pick && EFFICIENCY.includes(line.kind)));
  return `<div class="rv-job-detail">
    <section><h4>From your picks</h4><ul class="rv-parts">${group.picks.map(pick => `<li><span>${ref(pick)}</span><span>${pickParts(group, pick)}</span></li>`).join('')}</ul>
      ${efficient ? '<p class="rv-rule">Efficiency raises or lowers what the job makes and what it uses.</p>' : ''}</section>
    ${group.rows.length ? `<section><h4>How it adds up</h4><ul class="rv-sums">${group.rows.map(row =>
      `<li><span>${what(row, group.job)}${row.side === 'upkeep' ? ' used' : ''}</span><span>${formula(row)}${coloured(row.side === 'local' && percentStat(row.stat) ? `${plainNumber(row.value * 100)}%` : plainNumber(row.value), row.benefit)}</span></li>`).join('')}</ul></section>` : ''}
    ${conditions.length ? `<section><h4>Only under a condition, not counted</h4><ul class="rv-parts">${conditions.map(conditionLine).join('')}</ul></section>` : ''}
    ${lines.length ? `<section><h4>In the game’s words</h4><ul class="rv-parts">${lines.map(({id, line}) => `<li><span>${ref(id)}</span><span>${iconize(effectText(stripBullet(line).trim()))}</span></li>`).join('')}</ul></section>` : ''}
  </div>`;
}
const conditionLine = item => `<li><span>${ref(item.id)}</span><span><span>${coloured(change(item.stat, item.value), Views.goodness(item.stat, item.value))} ${modifierHTML(item.stat, item.id)}</span>${conditionNote(item, valid)}</span></li>`;

function jobRow(group, apart) {
  const open = opened === group.base;
  const gives = group.rows.filter(row => row.side !== 'upkeep'), uses = group.rows.filter(row => row.side === 'upkeep');
  const slots = group.slots.map(row => `<small>${coloured(change(row.stat, row.value), row.benefit)} extra jobs</small>`).join('');
  return `<li class="rv-job${open ? ' is-open' : ''}" data-job="${escape(entryName(group.job).toLowerCase())}">
    <div class="rv-job-row">
      <div class="rv-job-name"><b>${ref(group.job)}</b>${group.replaces ? `<small>Replaces ${ref(group.replaces)}</small>` : ''}${slots}</div>
      <div class="rv-job-change">${gives.length ? `<div>${gives.map(row => amountText(row, group.job)).join('')}</div>` : ''}
        ${uses.length ? `<div><span class="rv-from">Uses</span>${uses.map(row => amountText(row, group.job)).join('')}</div>` : ''}</div>
      <div class="rv-by">${list(group.picks)}</div>
      <button class="rv-open" data-action="review-open" data-value="${escape(group.base)}" aria-expanded="${open}" aria-label="${escape(`How ${entryName(group.job)} changes`)}">${open ? '−' : '+'}</button>
    </div>
    ${open ? jobDetail(group, apart) : ''}
  </li>`;
}

function restrictions(b) {
  const {closed} = Views.policies(b);
  return closed.length ? `<section><h4>Policy options you cannot choose</h4><ul class="rv-lines">${closed.map(option =>
    `<li><span>${ref(option.policy)}: ${escape(optionName(option))}</span>${pickIcons(option.from)}</li>`).join('')}</ul></section>` : '';
}

function jobsView(b, effects) {
  const groups = Views.jobGroups(b, effects.rows);
  const buildings = Views.startBuildings(b);
  return `<div class="rv-glance">
    <div class="rv-jobs">
      <header><h3>Changed jobs</h3><input id="rv-find" type="search" placeholder="Find a job" aria-label="Find a job" value="${escape(search)}"></header>
      <p class="rv-rule">Without your picks → with them. Each month per 100 workforce, before planet bonuses.</p>
      ${groups.length ? `<ul class="rv-joblist">${groups.map(group => jobRow(group, effects.apart)).join('')}</ul>` : '<p class="rv-none">Your picks change no job.</p>'}
      <p class="rv-none" id="rv-unfound" hidden></p>
      <div class="rv-below">
        <section><h4>Starting buildings</h4><ul class="rv-lines">${buildings.map(({id, from}) => `<li><span>${ref(id)}</span>${pickIcons(from)}</li>`).join('') || '<li class="rv-none">None</li>'}</ul></section>
        ${restrictions(b)}
      </div>
    </div>
    ${side(b, effects)}
  </div>`;
}

// Shows the jobs that match the search, and says so when the picks leave the job alone.
function find() {
  const wanted = search.trim().toLowerCase();
  const rows = /** @type {HTMLElement[]} */ ([...document.querySelectorAll('.rv-job')]);
  for (const row of rows) row.hidden = !row.dataset.job.includes(wanted);
  const none = document.getElementById('rv-unfound');
  if (!none) return;
  none.hidden = !wanted || !rows.length || rows.some(row => !row.hidden);
  none.textContent = `Your picks do not change a job named “${search.trim()}”.`;
}
document.addEventListener('input', event => {
  const field = /** @type {HTMLInputElement} */ (event.target);
  if (field.id !== 'rv-find') return;
  search = field.value;
  find();
});

// ---------- the empire beside the jobs ----------

// One empire-wide number. The whole row opens it among the empire effects.
function sideRow(row) {
  const note = row.cancelled ? cancelledText(row) : liftedNote(row);
  return `<li>${subjectIcon(row)}<div class="rv-what"><span class="rv-subject">${subject(row)}</span>${note ? `<small>${note}</small>` : ''}</div>
    <span class="rv-number">${row.cancelled ? '<b>0%</b>' : coloured(change(row.stat, row.value), row.benefit)}</span>${pickIcons(row.picks)}
    ${iconButton('review-show', '›', row.key, 'rv-open', `Show how ${subjectText(row)} adds up`)}</li>`;
}

// What each pick takes in words, which no number above says.
function statedPicks() {
  const describe = id => entries[id]?.desc;
  const picks = [valid.origin, ...valid.civics, ...valid.ethics, valid.authority].filter(id => entries[id]).map(id => {
    const {stated, statedDrawbacks} = conditionalEffects(entries[id], valid);
    return {stated: id, lines: Views.drawbackLines(stated, statedDrawbacks, describe)};
  });
  const traits = [...Traits.active(valid)].filter(id => DATA.traits[id]).map(id =>
    ({stated: id, lines: Views.drawbackLines(DATA.traits[id].tooltip || [], [], describe)}));
  return [...picks, ...traits].filter(item => item.lines.length);
}

// The game's lines run on in one paragraph, so a long list of losses stays one row. A heading
// that ends in a colon leads the lines after it.
function statedRow({stated: id, lines}) {
  const words = line => iconize(effectText(stripBullet(line).trim()));
  const run = (list, mark, say) => list.reduce((html, line, i) =>
    `${html}${!i ? '' : /:\s*$/.test(unmark(list[i - 1].text ?? list[i - 1])) ? ' ' : mark}${say(line)}`, '');
  const text = run(lines, ' · ', ({text, detail}) =>
    `${words(text)}${detail.length ? ` <span class="rv-detail">(${run(detail, '; ', words)})</span>` : ''}`);
  return `<li class="rv-stated">${picture(id)}<div class="rv-what"><b>${withoutIcon(ref(id))}</b><p>${text}</p></div></li>`;
}

// Gains count only the picks no conflict names.
function strengths(b, effects) {
  const broken = new Set(check.errors.map(text => check.issues?.get(text)?.id).filter(Boolean));
  const wide = items => items.flatMap(item => item.rows).filter(row => row.type === 'stat' && !perPop(row.stat) && !jobSlots(row.stat));
  const {good, held} = Views.summary(effects.rows);
  if (!broken.size) return {gains: wide(good), losses: wide(held)};
  const sound = {...b, civics: b.civics.filter(id => !broken.has(id)), origin: broken.has(b.origin) ? '' : b.origin};
  return {gains: wide(Views.summary(Views.effects(sound).rows).good), losses: wide(held)};
}

const optionName = option => DATA.names?.policyOptions?.[option.option] || pretty(option.option);

function side(b, effects) {
  const {gains, losses} = strengths(b, effects);
  const stated = statedPicks();
  const none = '<p class="rv-none">Nothing from your picks</p>';
  return `<div class="rv-side">
    <section class="rv-gains"><h3>Empire gains</h3>
      ${gains.length ? `<ul class="rv-wide">${gains.map(sideRow).join('')}</ul><button class="link rv-more" data-action="review-more" hidden></button>` : none}</section>
    <section class="rv-held"><h3>Held back</h3>
      ${losses.length || stated.length ? `<ul class="rv-wide">${losses.map(sideRow).join('')}${stated.map(statedRow).join('')}</ul>` : none}</section>
    ${effects.apart.length ? `<section><h3>Only under a condition, not counted</h3><ul class="rv-parts">${effects.apart.map(conditionLine).join('')}</ul></section>` : ''}
  </div>`;
}

// The right column scrolls as one. The gains fold their last rows away, down to six, when that
// keeps what holds the empire back in sight.
export function fit(root) {
  find();
  const jobs = root.querySelector('.rv-jobs');
  if (jobs) {
    jobs.scrollTop = scrolled;
    jobs.querySelector('.is-open')?.scrollIntoView({block: 'nearest'});
  }
  const column = root.querySelector('.rv-side');
  const more = column?.querySelector('.rv-more');
  if (!more) return;
  const rows = [...column.querySelectorAll('.rv-gains li')];
  for (const row of rows) row.hidden = false;
  more.hidden = !allGains;
  more.textContent = 'Show fewer';
  let kept = rows.length;
  while (!allGains && kept > 6 && column.scrollHeight > column.clientHeight) {
    rows[--kept].hidden = true;
    more.hidden = false;
    more.textContent = `Show ${rows.length - kept} more`;
  }
}
addEventListener('resize', () => { if (view === 'review') fit(document); });

// ---------- Empire effects ----------

function effectRow(row) {
  const note = row.cancelled ? cancelledText(row) : liftedNote(row);
  const total = change(row.stat, row.value);
  const by = filter ? `${ref(filter)} gives ${share(row, filter)}`
    : row.picks.map(pick => `<span>${ref(pick)}${row.picks.length > 1 ? ` ${share(row, pick)}` : ''}</span>`).join('');
  const number = filter && row.picks.length > 1 ? `<span class="rv-from">total ${total}</span>` : coloured(total, row.benefit);
  return `<li class="${row.key === opened ? 'is-open' : ''}">${subjectIcon(row)}<div class="rv-what"><span class="rv-subject">${subject(row)}</span>${note ? `<small>${note}</small>` : ''}</div>
    <span class="rv-by">${by}</span><span class="rv-number">${number}</span>${iconButton('review-open', '›', row.key, 'rv-open', `Show how ${subjectText(row)} adds up`)}</li>`;
}

// Conditions the planner has no name for, which only the full list can show.
const UNNAMED = /special story event|special star system condition|a policy choice|fromfrom|^colony$/;
// What a conditional modifier waits on: its condition when it fits a line, else the list of its
// conditions, or the count the game scales it with.
export function conditionNote({id, trigger, scale, applies}, b) {
  if (scale !== undefined) {
    const label = scaleLabel(scale);
    return `<small>${label ? `Scaled by ${escape(label)} in game.` : 'Scaled in game.'}</small>`;
  }
  const words = trigger ? Economy.describe(trigger, b).replace(/^\((.*)\)$/, '$1').replace(/^the empire: |^When /, '') : '';
  const short = words && words.length <= 90 && !UNNAMED.test(words);
  return `${short ? `<small>When: ${escape(words)}</small>` : effectConditions(trigger, id, b)}${applies === false ? '<small>Condition not met.</small>' : ''}`;
}

function conditionalRows(apart) {
  const rows = apart.filter(item => !filter || item.id === filter);
  if (!rows.length) return '';
  return `<section><h3>Depends on conditions, not counted above</h3><ul class="rv-rows is-apart">${rows.map(item => {
    const {id, stat, value} = item;
    return `<li>${picture(id)}<div class="rv-what"><span class="rv-subject">${modifierHTML(stat, id)}</span>
      ${conditionNote(item, valid)}</div>
      <span class="rv-by">${ref(id)}</span><span class="rv-number">${coloured(change(stat, value), Views.goodness(stat, value))}</span></li>`;
  }).join('')}</ul></section>`;
}

function effectsView(effects) {
  const wide = effects.rows.filter(row => row.type === 'stat');
  const rows = filter ? wide.filter(row => row.picks.includes(filter)) : wide;
  const {shared, groups} = Views.effectGroups([...rows]);
  const chips = `<div class="rv-filter" role="group" aria-label="Show what one pick does"><span>Show what one pick does</span>
    <button data-action="review-filter" data-value="" aria-pressed="${!filter}">All picks</button>
    ${effects.picks.filter(id => wide.some(row => row.picks.includes(id)) || effects.apart.some(item => item.id === id)).map(id => `<button data-action="review-filter" data-value="${escape(id)}" aria-pressed="${filter === id}">${picture(id)}${escape(entryName(id))}</button>`).join('')}</div>`;
  const section = (title, list) => `<section><h3>${title}</h3><ul class="rv-rows">${list.map(effectRow).join('')}</ul></section>`;
  const body = [
    shared.length ? section('Picks working together', shared) : '',
    `<div class="rv-groups">${groups.map(group => section(group.title, group.rows)).join('')}${conditionalRows(effects.apart)}</div>`,
  ].join('');
  const open = wide.find(row => row.key === opened);
  return `${chips}<div class="rv-effects-view${open ? ' has-open' : ''}">
    <div class="rv-list">${rows.length || effects.apart.length ? body : '<p class="rv-none">These picks change no numbers the planner counts.</p>'}</div>
    ${breakdown(open)}
  </div>`;
}

// ---------- Start and unlocks ----------

const onlyWith = (from, word = 'Only with') => from.length ? `<span class="rv-by"><span class="rv-from">${word}</span> ${from.map(ref).join(', ')}</span>` : '';
const column = (title, body) => `<section class="rv-column"><h3>${title}</h3>${body}</section>`;
const nothing = '<p class="rv-none">Nothing from your picks</p>';
const unlockTitles = {job: 'Jobs', technology: 'Technologies you can research', edict: 'Edicts', building: 'Buildings', decision: 'Decisions', tradition: 'Traditions'};

function startsWith(b) {
  const buildings = Views.startBuildings(b);
  const origin = entries[valid.origin];
  return `<p class="rv-rule">On top of the standard technologies.</p>
    <h4>Buildings on the homeworld</h4>
    <ul>${buildings.map(({id, from}) => `<li>${ref(id)}${onlyWith(from, 'With')}</li>`).join('') || '<li class="rv-none">None</li>'}</ul>
    ${origin ? `<h4>From ${ref(origin.id)}</h4>${origin.picture ? `<img class="rv-origin" src="${escape(origin.picture)}" alt="">` : ''}<div class="rv-effects">${originEffects(origin)}</div>` : ''}`;
}

function unlocks(b) {
  const groups = Views.unlocks(b).groups.filter(group => group.kind !== 'policy');
  const jobs = groups.filter(group => group.kind === 'job' || group.kind === 'variant').flatMap(group => group.items);
  const sections = [['job', jobs], ...groups.filter(group => !['job', 'variant'].includes(group.kind)).map(group => [group.kind, group.items])]
    .filter(([, items]) => items.length)
    .map(([kind, items]) => `<h4>${unlockTitles[kind]}</h4><ul>${items.map(({id, from}) => `<li>${ref(id)}${onlyWith(from)}</li>`).join('')}</ul>`);
  return sections.join('') || nothing;
}

const factor = value => `×${plainNumber(Number(value.toFixed(2)))}`;
const drawRow = row => `<li>${ref(row.id)}<span class="rv-by">${pickIcons(row.from)} ${coloured(factor(row.factor), 0)}</span></li>`;

function research(odds) {
  if (!odds) return '<p class="rv-none">Reading the game’s research weights…</p>';
  const more = odds.filter(row => row.factor > 1), less = odds.filter(row => row.factor < 1);
  if (!odds.length) return nothing;
  const shown = (title, rows) => rows.length
    ? `<h4>${title}: ${allDraws || rows.length <= 5 ? rows.length : `the strongest 5 of ${rows.length}`}</h4><ul${allDraws ? ' class="rv-draws"' : ''}>${(allDraws ? rows : rows.slice(0, 5)).map(drawRow).join('')}</ul>` : '';
  const total = more.length + less.length;
  return `<p class="rv-rule">×3 means three times the usual weight when research picks its options.</p>
    ${shown('More likely to be offered', more)}${shown('Less likely to be offered', less)}
    ${more.length > 5 || less.length > 5 ? button('review-draws', allDraws ? 'Show the strongest' : `All ${total} technologies`, '', 'link') : ''}`;
}

// Each policy once, with its options and the picks behind them.
function policiesView(b) {
  const {closed, opened: open} = Views.policies(b);
  const byPolicy = (options, word) => {
    const policies = new Map();
    for (const option of options) policies.set(option.policy, [...policies.get(option.policy) || [], option]);
    return `<ul class="rv-policies">${[...policies].map(([policy, own]) => `<li><b>${ref(policy)}</b><ul>${own.map(option =>
      `<li><span>${escape(optionName(option))}</span>${onlyWith(option.from, word)}</li>`).join('')}</ul></li>`).join('')}</ul>`;
  };
  return `<div class="rv-start rv-policy">
    ${column('Options you cannot choose', closed.length ? byPolicy(closed, 'Closed by') : '<p class="rv-none">Your picks close none.</p>')}
    ${column('Options only your picks open', open.length ? byPolicy(open, 'Only with') : nothing)}
  </div>`;
}

function startView(b) {
  if (!scripts && !loading) {
    loading = true;
    loadScripts().then(found => { scripts = found; loading = false; if (view === 'review') redraw(); }, () => { loading = false; });
  }
  const odds = scripts && Views.researchOdds(b, scripts);
  return `<div class="rv-start${allDraws ? ' is-all' : ''}">
    ${column('You start with', startsWith(b))}
    ${column('Your picks unlock', unlocks(b))}
    ${column('Research', research(odds))}
  </div>`;
}

// ---------- the step ----------

export const head = () => '<h2 class="rv-heading" tabindex="-1">Review</h2>';

function emptyView() {
  const next = !valid.origin ? ['origin', 'Choose an origin'] : !valid.ethics.length ? ['ethics', 'Choose ethics']
    : !valid.authority ? ['ethics', 'Choose an authority'] : ['civics', 'Choose civics'];
  return `<div class="rv-empty"><h3>No empire to review yet</h3>
    <p>Pick an origin first, then ethics, an authority and civics.</p>
    <div>${button('go', next[1], next[0], 'primary')}${button('game-import', 'Import from game', '')}</div></div>`;
}

export function body() {
  if (!hasEmpire()) return emptyView();
  const {b, effects} = model();
  const {fine, rows} = status();
  const views = {jobs: () => jobsView(b, effects), effects: () => effectsView(effects), start: () => startView(b), policies: () => policiesView(b)};
  return `<div class="rv-page">
    ${rail()}
    <div class="rv-main">
      <div class="rv-bar"><div class="rv-tabs" role="group" aria-label="Review views">${TABS.map(([id, label]) =>
        `<button data-action="review-tab" data-value="${id}" aria-pressed="${tab === id}">${label}</button>`).join('')}</div>${fine}</div>
      ${rows}
      ${views[tab]()}
    </div>
  </div>`;
}
