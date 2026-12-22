// The Review step's three views: the empire at a glance, what its picks change, and what it
// starts with. The numbers come from views.js; this module lays them out.
import { build, check, effectLines, effectText, stripBullet, unmark, entries, escape, everyName, iconImg, modifierLabel, plainNumber, pretty, ref, resource, speciesName, stepOf, valid, view } from './state.js';
import { button, plural, iconButton } from './dom.js';
import { conditionalEffects, effectConditions, governmentTitles, loadScripts, modifierHTML, percentStat, scaleLabel } from './effects.js';
import { homeworld, iconize, planetName, scene } from './species.js';
import { Views } from '../views.js';
import { Economy } from '../economy.js';
import { Governments } from '../governments.js';
import { Traits } from '../traits.js';

const TABS = [['empire', 'Empire'], ['effects', 'Effects'], ['start', 'Start and unlocks']];
let tab = 'empire', filter = '', opened = '', allDraws = false, scripts, loading = false;
let allGood = false;
let redraw = () => {};
export function setRedraw(fn) { redraw = fn; }

export function act(action, value) {
  if (action === 'review-tab') { tab = value; opened = ''; allDraws = false; }
  if (action === 'review-filter') { filter = value === filter ? '' : value; opened = ''; }
  if (action === 'review-open') opened = value === opened ? '' : value;
  if (action === 'review-close') opened = '';
  if (action === 'review-more') allGood = !allGood;
  if (action === 'review-effects') { tab = 'effects'; filter = value; opened = ''; }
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
const resourceName = key => entries[`resource:${key}`]?.name || pretty(key);

// A change as the game words it: extra jobs per so many pops, a percentage, or a number.
function change(stat, value) {
  if (perPop(stat)) return `+1 per ${plainNumber(Math.round(DATA.limits.popUnit / value))} pops`;
  return percentStat(stat) ? `${signed(value * 100)}%` : signed(value);
}
// A value of a row: job amounts are levels, empire modifiers are changes.
function level(row, value) {
  if (row.type === 'stat') return change(row.stat, value);
  if (row.side !== 'local') return rounded(Math.abs(value) < 1e-9 ? 0 : value);
  return percentStat(row.stat) ? `${rounded(value * 100)}%` : rounded(value);
}
const coloured = (text, benefit) => `<b class="${tone(benefit)}">${text}</b>`;

// The icon and name of the number a row is about.
function subject(row) {
  if (row.type === 'job') {
    const what = row.side === 'local' ? modifierHTML(row.stat, row.job)
      : `${resource(row.stat)}${row.side === 'upkeep' ? ' used' : ''}`;
    return `${ref(row.job)}: ${what}`;
  }
  const job = perPop(row.stat) || jobSlots(row.stat);
  if (job && entries[job]?.kind === 'job') return `${ref(jobShown(job))} jobs`;
  return modifierHTML(row.stat);
}
// The icon of the number itself, or of the job or pick that gives it when the game has none.
function subjectIcon(row) {
  if (row.type === 'job' && row.side !== 'local') return picture(`resource:${row.stat}`);
  const job = perPop(row.stat) || jobSlots(row.stat);
  if (row.type === 'stat' && job && entries[job]) return picture(jobShown(job));
  const own = /<img[^>]*src="([^"]+)"/.exec(modifierHTML(row.stat))?.[1];
  return own ? `<img src="${own}" alt="">` : picture(row.type === 'job' ? row.job : row.picks[0]);
}
const subjectText = row => row.type === 'job'
  ? `${entryName(row.job)}: ${row.side === 'local' ? modifierLabel(row.stat) : resourceName(row.stat)}`
  : perPop(row.stat) ? `${entryName(jobShown(perPop(row.stat)))} jobs` : modifierLabel(row.stat);

// One pick's own part of a row: amounts add up and percentages add up.
function share(row, pick) {
  const mine = row.lines.filter(line => line.pick === pick);
  const added = mine.filter(line => !['mult', 'bonus', 'workforce'].includes(line.kind));
  const rates = mine.filter(line => !added.includes(line));
  const sum = lines => lines.reduce((total, line) => total + line.value, 0);
  const parts = [];
  if (added.length) parts.push(row.type === 'stat' ? change(row.stat, sum(added))
    : percentStat(row.stat) && row.side === 'local' ? `${signed(sum(added) * 100)}%` : signed(sum(added)));
  if (rates.length) parts.push(`${signed(sum(rates) * 100)}%`);
  return parts.join(', ');
}
function shareBenefit(row, pick) {
  const total = row.lines.filter(line => line.pick === pick).reduce((sum, line) => sum + line.change, 0);
  if (row.type === 'stat') return Views.goodness(row.stat, total);
  return Math.sign(total) * (row.side === 'upkeep' ? -1 : row.side === 'produces' ? 1 : Views.goodness(row.stat, 1));
}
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
  const job = row.type === 'job';
  const rate = line => ['mult', 'bonus', 'workforce'].includes(line.kind);
  const before = job ? row.lines.filter(line => !line.pick && !rate(line)) : [];
  // Lines of one source and one kind read as one, in the order the game applies them.
  const steps = new Map();
  for (const line of row.lines) {
    if (before.includes(line)) continue;
    const key = `${line.pick || line.name}|${rate(line)}`;
    const step = steps.get(key) || {pick: line.pick, name: line.name, rate: rate(line), value: 0, change: 0};
    step.value += line.value;
    step.change += line.change;
    steps.set(key, step);
  }
  let running = before.reduce((sum, line) => sum + line.change, 0);
  const start = job ? `${entries[row.base] ? ref(row.base) : escape(entryName(row.job))} without your picks` : 'Without your picks';
  const lines = [...steps.values()].map(step => {
    running += step.change;
    const benefit = row.type === 'stat' ? Views.goodness(row.stat, step.change)
      : Math.sign(step.change) * (row.side === 'upkeep' ? -1 : row.side === 'produces' ? 1 : Views.goodness(row.stat, 1));
    const amount = step.rate ? `${signed(step.value * 100)}%`
      : row.type === 'stat' ? change(row.stat, step.value)
        : percentStat(row.stat) && row.side === 'local' ? `${signed(step.value * 100)}%` : signed(step.value);
    return `<li><span class="rv-line-name">${step.pick ? ref(step.pick) : everyName(escape(step.name))}</span>${coloured(amount, benefit)}<span class="rv-running">${perPop(row.stat) ? '' : level(row, running)}</span></li>`;
  }).join('');
  const mixed = [...steps.values()].some(step => step.rate) && [...steps.values()].some(step => !step.rate);
  const note = job && mixed ? 'Additions count first, then the percentages multiply the sum.'
    : !job && percentStat(row.stat) && row.lines.length > 1 ? 'Percentages add up.' : '';
  const replaces = job && row.job !== row.base && entries[row.base] ? ` · replaces ${ref(row.base)}` : '';
  return `<aside class="rv-breakdown" aria-label="Breakdown">
    <header>${subjectIcon(row)}<div><h3>${subject(row)}</h3><small>${job ? `per 100 workforce, each month${replaces}` : 'for the whole empire'}</small></div>
      ${button('review-close', 'Close', '', 'link')}</header>
    <ol><li><span class="rv-line-name">${start}</span><span></span><span class="rv-running">${perPop(row.stat) ? 'none' : job ? level(row, before.reduce((sum, line) => sum + line.change, 0)) : level(row, 0)}</span></li>
    ${lines}
    <li class="rv-total"><span class="rv-line-name">You get</span><span></span><span class="rv-running">${coloured(perPop(row.stat) ? change(row.stat, row.value) : level(row, row.value), row.benefit)}</span></li></ol>
    ${note ? `<p>${note}</p>` : ''}
  </aside>`;
}

// ---------- Empire ----------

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
  const cls = DATA.speciesClasses?.find(c => c.id === valid.species);
  // The world the empire starts on, which an origin may set apart from the species' own.
  const {colony} = homeworld();
  const design = build.design?.match(/^"(.*)"=/)?.[1];
  return `<div class="rv-banner">
    ${cls ? `<div class="rv-scene species-stage">${scene()}${design ? `<img class="rv-flag" data-portrait src="api/art/flag?design=${encodeURIComponent(design)}" alt="Empire flag">` : ''}</div>` : ''}
    <div class="rv-world">${DATA.homeworlds?.[colony] ? `<img src="icons/planets/${escape(colony)}.webp" alt="">` : ''}<span>Homeworld<b>${escape(planetName(colony))}</b></span></div>
  </div>`;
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

function sheet(government) {
  const origin = entries[valid.origin];
  const traits = [...Traits.active(valid)];
  const named = build.name && build.name !== 'New Empire' ? build.name : government.name || build.name;
  return `<div class="rv-sheet">
    <div class="rv-title"><h3>${escape(named)}</h3><p>${[government.title, valid.authority ? ref(valid.authority) : '', government.ruler ? escape(government.ruler) : ''].filter(Boolean).join('<span aria-hidden="true"> · </span>')}</p></div>
    ${banner()}
    <div class="rv-cols">
      <div>
        <h4>Ethics</h4><ul>${valid.ethics.map(pickLine).join('') || '<li class="rv-none">No ethics yet</li>'}</ul>
        <h4>Species</h4><ul>${valid.species ? `<li>${speciesPicture()}${escape(speciesName(valid))}</li>` : '<li class="rv-none">Automatic</li>'}${traits.map(id => `<li>${ref(id)}</li>`).join('')}</ul>
      </div>
      <div>
        <h4>Civics</h4><ul>${valid.civics.map(pickLine).join('') || '<li class="rv-none">No civics yet</li>'}</ul>
      </div>
      <div>
        <h4>Origin</h4>${origin ? `<ul>${pickLine(origin.id)}</ul>
          ${origin.picture ? `<img class="rv-origin" src="${escape(origin.picture)}" alt="">` : ''}
          <div class="rv-effects">${originEffects(origin)}</div>` : '<ul><li class="rv-none">No origin yet</li></ul>'}
      </div>
    </div>
  </div>`;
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

function status() {
  const rows = [];
  const conflicts = check.errors.filter(text => text !== check.ethicsText);
  for (const text of conflicts) rows.push(statusRow('bad', missingChoices(everyName(escape(text))), fix(stepFor(text))));
  const short = Math.max(0, (DATA.limits.minEthics ?? 0) - check.points);
  if (short) rows.push(statusRow('bad', `Spend ${plural(short, 'more ethic point')}.`, fix('ethics')));
  if (!valid.authority) rows.push(statusRow('bad', 'No authority picked.', button('go', 'Choose an authority', 'ethics', 'link')));
  if (!rows.length) {
    const free = DATA.limits.ethics - check.points;
    const gestalt = valid.ethics.includes('ethic_gestalt_consciousness');
    const points = gestalt || !free ? '' : ` ${plural(free, 'ethic point')} ${free === 1 ? 'is' : 'are'} free: ${check.points} of ${DATA.limits.ethics} spent.`;
    rows.push(statusRow('ok', `No conflicts.${points} ${check.civicPoints} of ${plural(check.civicLimit, 'civic')}.`,
      !gestalt && free ? button('go', free === 1 ? 'Spend it' : 'Spend them', 'ethics', 'link') : ''));
  }
  for (const text of check.unknown) rows.push(statusRow('note', `Depends on what the planner cannot check: ${everyName(escape(text))}`));
  const off = [build.origin, ...build.civics].filter(id => build.disabled.includes(id));
  if (off.length) rows.push(statusRow('note', `Off on the planet, counted here: ${off.map(ref).join(', ')}.`,
    off.map(id => button('power', 'Turn on', id, 'link', `Turn ${entryName(id)} on for the planet`)).join(' ')));
  return `<section class="rv-checks" aria-label="Checks">${rows.join('')}</section>`;
}

const listed = names => names.length > 2 ? `${names.slice(0, 2).join(', ')} and ${names.length - 2} more` : names.join(' and ');

// One row of Good at or Held back.
function verdictRow(item, held) {
  if (item.stated) return statedRow(item);
  if (item.closed) {
    const names = item.closed.map(option => escape(`${entryName(option.policy)}: ${optionName(option)}`));
    return `<li>${picture(item.closed[0].policy)}<div class="rv-what">${button('review-tab', 'Policy options', 'start', 'rv-open')}
      <span>${listed(names)} ${names.length === 1 ? 'is' : 'are'} closed.</span></div>
      <b class="bad">${names.length} closed</b>${pickIcons(item.picks)}<span aria-hidden="true">›</span></li>`;
  }
  const single = item.rows.length === 1 && item.rows[0];
  const title = item.jobs ? `${item.area} from jobs` : item.area;
  const parts = item.rows.map(row => {
    if (row.cancelled) return `${subject(row)}: ${cancelledText(row)}`;
    if (row.type === 'job') {
      const was = row.without && (held || row.side !== 'produces') ? ` <span class="rv-was">(${level(row, row.without)} without)</span>` : '';
      return `${subject(row)} ${coloured(level(row, row.value), row.benefit)}${was}`;
    }
    return `${subject(row)} ${coloured(change(row.stat, row.value), row.benefit)}`;
  });
  // A condition that lifts several penalties is named once, after them.
  const notes = [...new Set(item.rows.filter(row => row.type !== 'job' && !row.cancelled).map(liftedNote).filter(Boolean))];
  const open = single ? ['review-open', single.key] : ['review-effects', item.picks.length === 1 ? item.picks[0] : ''];
  const number = !single ? '' : single.cancelled ? '<b>0%</b>' : coloured(level(single, single.value), single.benefit);
  return `<li>${subjectIcon(item.rows[0])}<div class="rv-what">${button(open[0], escape(title), open[1], 'rv-open')}
    <span>${item.jobs ? 'Per 100 workforce: ' : ''}${parts.join('; ')}${notes.length ? `. ${notes.join(' ')}` : ''}</span></div>
    <span class="rv-number">${number}</span>${pickIcons(item.picks)}<span aria-hidden="true">›</span></li>`;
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
  return `<li class="rv-stated">${picture(id)}<div class="rv-what"><b>${ref(id)}</b><p>${text}</p></div></li>`;
}

// Strengths count only the picks no conflict names.
function strengths(b, effects) {
  const broken = new Set(check.errors.map(text => check.issues?.get(text)?.id).filter(Boolean));
  const closed = Views.policies(b).closed;
  if (!broken.size) return Views.summary(effects.rows, closed);
  const sound = {...b, civics: b.civics.filter(id => !broken.has(id)), origin: broken.has(b.origin) ? '' : b.origin};
  return {good: Views.summary(Views.effects(sound).rows).good, held: Views.summary(effects.rows, closed).held};
}

const optionName = option => DATA.names?.policyOptions?.[option.option] || pretty(option.option);

function empireView(b, effects) {
  const {good, held: numbers} = strengths(b, effects);
  const held = [...statedPicks(), ...numbers];
  const list = (title, items, isHeld) => `<section class="${isHeld ? 'rv-held' : 'rv-good'}"><h3>${title}</h3>
    ${items.length ? `<ul class="rv-verdicts">${items.map(item => verdictRow(item, isHeld)).join('')}</ul>
    ${isHeld ? '' : '<button class="rv-open rv-more" data-action="review-more" hidden></button>'}` : '<p class="rv-none">Nothing from your picks</p>'}</section>`;
  const open = effects.rows.find(row => row.key === opened);
  return `<div class="rv-glance">
    ${sheet(governmentLine())}
    <div class="rv-verdict">
      ${status()}
      ${open ? breakdown(open) : `${list('Good at', good, false)}
      ${list('Held back', held, true)}`}
    </div>
  </div>`;
}

// The right column scrolls as one. Good at folds its last rows away, down to four, when that keeps
// Held back in sight, and the column ends above a row it would cut in half.
export function fit(root) {
  const column = root.querySelector('.rv-verdict');
  if (!column) return;
  column.style.maxHeight = '';
  const more = column.querySelector('.rv-good .rv-more');
  if (more) {
    const rows = [...column.querySelectorAll('.rv-good li')];
    for (const row of rows) row.hidden = false;
    more.hidden = !allGood;
    more.textContent = 'Show fewer';
    let kept = rows.length;
    while (!allGood && kept > 4 && column.scrollHeight > column.clientHeight) {
      rows[--kept].hidden = true;
      more.hidden = false;
      more.textContent = `Show ${rows.length - kept} more`;
    }
  }
  const {top, bottom} = column.getBoundingClientRect();
  // The first row of a list stays, however tall, so that each heading keeps a row under it.
  const cut = [...column.querySelectorAll('li + li:not([hidden])')].find(row => {
    const box = row.getBoundingClientRect();
    return box.top < bottom && box.bottom > bottom + 1;
  });
  if (cut) column.style.maxHeight = `${cut.getBoundingClientRect().top - top}px`;
}
addEventListener('resize', () => { if (view === 'review') fit(document); });

// ---------- Effects ----------

function effectRow(row) {
  const what = row.cancelled ? `<small>${cancelledText(row)}</small>` : liftedNote(row) ? `<small>${liftedNote(row)}</small>` : '';
  const value = row.type === 'job' || row.cancelled
    ? `<span class="rv-from">${level(row, row.without)}</span> → ${coloured(level(row, row.value), row.benefit)}`
    : coloured(change(row.stat, row.value), row.benefit);
  let by, number = value;
  if (filter) {
    by = `<span class="rv-by">${ref(filter)} gives ${coloured(share(row, filter), shareBenefit(row, filter))}</span>`;
    number = row.picks.length > 1 ? `<span class="rv-from">total ${row.type === 'job' ? level(row, row.value) : change(row.stat, row.value)}</span>` : value;
  } else {
    by = `<span class="rv-by">${row.picks.map(pick => `<span>${ref(pick)}${row.picks.length > 1 ? ` ${coloured(share(row, pick), shareBenefit(row, pick))}` : ''}</span>`).join('')}</span>`;
  }
  return `<li class="${row.key === opened ? 'is-open' : ''}">${subjectIcon(row)}<div class="rv-what"><span class="rv-subject">${subject(row)}</span>${what}</div>${by}
    <span class="rv-number">${number}</span>${iconButton('review-open', '›', row.key, 'rv-open', `Show how ${subjectText(row)} adds up`)}</li>`;
}

// What a conditional modifier waits on: its conditions, or the count the game scales it with.
export function conditionNote({id, trigger, scale, applies}, b) {
  if (scale !== undefined) {
    const label = scaleLabel(scale);
    return `<small>${label ? `Scaled by ${escape(label)} in game.` : 'Scaled in game.'} Not included above.</small>`;
  }
  return `${effectConditions(trigger, id, b)}${applies === false ? '<small>Condition not met.</small>' : ''}`;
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
  const rows = filter ? effects.rows.filter(row => row.picks.includes(filter)) : effects.rows;
  const {shared, groups} = Views.effectGroups([...rows]);
  const chips = `<div class="rv-filter" role="group" aria-label="Show what one pick does"><span>Show what one pick does</span>
    <button data-action="review-filter" data-value="" aria-pressed="${!filter}">All picks</button>
    ${effects.picks.filter(id => effects.rows.some(row => row.picks.includes(id)) || effects.apart.some(item => item.id === id)).map(id => `<button data-action="review-filter" data-value="${escape(id)}" aria-pressed="${filter === id}">${picture(id)}${escape(entryName(id))}</button>`).join('')}</div>`;
  const section = (title, list) => `<section><h3>${title}</h3><ul class="rv-rows">${list.map(effectRow).join('')}</ul></section>`;
  const body = [
    shared.length ? section('Picks working together', shared) : '',
    `<div class="rv-groups">${groups.map(group => section(group.title, group.rows)).join('')}${conditionalRows(effects.apart)}</div>`,
  ].join('');
  const open = effects.rows.find(row => row.key === opened);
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
    ${origin ? `<h4>From ${ref(origin.id)}</h4><div class="rv-effects">${originEffects(origin)}</div>` : ''}`;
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

function policyList(b) {
  const {closed, opened: open} = Views.policies(b);
  const line = (option, word) => `<li><span>${ref(option.policy)}: ${escape(optionName(option))}</span>${onlyWith(option.from, word)}</li>`;
  return `${closed.length ? `<ul>${closed.map(option => line(option, 'closed by')).join('')}</ul>` : '<p class="rv-none">Your picks close none.</p>'}
    ${open.length ? `<h4>Only your picks open</h4><ul>${open.map(option => line(option, 'Only with')).join('')}</ul>` : ''}`;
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
    ${column('Policy options you cannot choose', policyList(b))}
  </div>`;
}

// ---------- the step ----------

export function head() {
  const government = governmentLine();
  const name = build.name && build.name !== 'New Empire' ? build.name : government.name || build.name;
  return `<div class="rv-head"><h2 tabindex="-1">Review</h2>
    <div class="rv-tabs" role="group" aria-label="Review views">${hasEmpire() ? TABS.map(([id, label]) =>
      `<button data-action="review-tab" data-value="${id}" aria-pressed="${tab === id}">${label}</button>`).join('') : ''}</div>
    ${hasEmpire() ? `<span class="rv-empire">${escape(name)}${government.name && government.name !== name ? ` · ${escape(government.name)}` : ''}</span>` : ''}</div>`;
}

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
  if (tab === 'effects') return effectsView(effects);
  if (tab === 'start') return startView(b);
  return empireView(b, effects);
}
