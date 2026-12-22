import { $, button, dialog, drawer, iconButton, plural, sheet } from './dom.js';
import { canAdd, defaultPick, detail, inspectedPick, isPicker } from './picker.js';
import { advancedDrawer, authorityVariantFacts, contextBuild, contextNote, contextOf, description, evidence, governmentDossier, jobEffectsDossier, modifierHTML, preview, projectionHTML, renderSourceBreakdown, sampleJob, statAmount } from './effects.js';
import { amount, baseJob, baseOutput, build, limits, check, displayName, economy, empire, entries, escape, ethicsSeen, fields, iconImg, inspectTrail, inspected, jobAliases, labels, links, matches, modifierLabel, name, planetCheck, pretty, ref, resource, saved, selected, slotText, socket, speciesName, terms, valid, view , setInspected, setInspectTrail, pushInspectTrail, popInspectTrail } from './state.js';
import { jobEffectRows, traditionFacts, traditionVariantsDrawer } from './planet.js';
import { mark, report, requirements } from './report.js';
import { filtered, traitTip } from './species.js';
import { importedBuild } from './import.js';
import { unlocksHTML } from './review.js';
import { Economy } from '../economy.js';
import { Views } from '../views.js';
import { WikiEntry } from '../wiki-entry.js';

export function sheetRow(id) {
  const k = entries[id]?.kind;
  if (!k) return `<div class="slot-card"><span class="slot-name bad">${name(id)} (unavailable)</span>${iconButton('toggle', '×', id, 'slot-remove', `Remove ${id}`)}</div>`;
  const display = k === 'job' ? Economy.rowFor(economy,id)?.variant || Economy.rowFor(economy,id)?.id || id : id;
  const disabled = build.disabled.includes(id);
  let qty = '';
  if (k === 'job' || k === 'building') {
    const step = k === 'job' ? 100 : 1;
    qty = `<span class="qty-stepper">
      <button data-action="step" data-value="${escape(id)}" data-delta="${-step}" aria-label="Decrease ${name(display)}">−</button>
      <input type="number" min="1" step="1" data-id="${escape(id)}" value="${build[fields[k]][id]}" aria-label="${name(display)} ${k==='job'?'pops':'count'}">
      <button data-action="step" data-value="${escape(id)}" data-delta="${step}" aria-label="Increase ${name(display)}">+</button>
    </span>`;
  }
  // Outside the Planet page only an Off civic or origin gets the control, so the way back is always beside the tag.
  const power = (view === 'planet' || disabled) && (k === 'origin' || k === 'civic')
    ? `<button class="power" data-action="power" data-value="${escape(id)}" aria-pressed="${!disabled}" aria-label="${escape(entries[id].name)} on this planet" title="Turn ${escape(entries[id].name)} ${disabled?'on':'off'} for this planet">${view !== 'planet' ? 'Off on this planet' : '<span class="switch" aria-hidden="true"></span>Counts on this planet'}</button>` : '';
  return `<div class="slot-card ${disabled?'is-disabled':''}">
    ${button('jump', `${socket(display, k === 'ethic' || k === 'civic' ? 'is-round' : '', true)}<span>${name(display)}</span>`, id, 'slot-name')}
    ${qty}${power}
    ${iconButton('toggle', '×', id, 'slot-remove', `Remove ${entries[display].name}`)}
  </div>`;
}
export function renderSheet() {
  const picks = k => selected(build, k);
  const block = (title, ids, empty, counter = '') => `<section class="sheet-block">
    <h3>${title}${counter ? `<span class="slot-counter ${/over/.test(counter) ? 'is-over' : ''}">${counter}</span>` : ''}</h3>
    ${ids.length ? ids.map(sheetRow).join('') : empty}
  </section>`;
  const toStep = (text, step) => button('go', text, step, 'empty-slot');
  const toTab = (text, id) => button('planet-tab', text, id, 'empty-slot');
  const remaining = limits.ethics - check.points;
  const pops = Object.values(build.jobs).reduce((a, b) => a + b, 0);
  const species = `<section class="sheet-block"><h3>Species type</h3>
    <div class="slot-card ${build.species ? '' : 'is-auto'}">
      ${button('go', escape(speciesName(build)), 'species', 'slot-name')}
      ${build.species ? iconButton('pick-species', '×', '', 'slot-remove', 'Use automatic species type') : ''}
    </div></section>`;
  $('build').innerHTML = `
    <button class="sheet-close" data-action="toggle-sheet" aria-label="Close your empire">×</button>
    <div class="capital-hero">
      <input id="name" maxlength="80" value="${escape(build.name)}" aria-label="Empire name" placeholder="Name your empire">
    </div>
    <div class="sheet-body">
      ${species}
      ${block('Origin', picks('origin'), toStep('Choose an origin', 'origin'))}
      ${block('Ethics', picks('ethic'), toStep('Choose ethics', 'ethics'), remaining < 0 ? `${plural(-remaining, 'point')} over` : `${check.points} of ${limits.ethics} points`)}
      ${block('Authority', picks('authority'), toStep('Choose an authority', 'ethics'))}
      ${block('Civics', picks('civic'), toStep('Choose civics', 'civics'), slotText(check))}
      ${report(view === 'planet' ? planetCheck : check)}
      ${view === 'planet' ? block('Jobs', picks('job'), toTab('Add jobs', 'job'), pops ? plural(pops, 'pop') : '')
        + block('Buildings', picks('building'), toTab('Add buildings', 'building'))
        + block('Technologies', picks('technology'), toTab('Add technologies', 'technology'))
        + block('Traditions', picks('tradition'), toTab('Add traditions', 'tradition')) : ''}
      <button class="link about-link" data-action="about">About Empire Architect</button>
    </div>`;
}
export function renderNav() {
  const remaining = limits.ethics - check.points;
  const {conflicts, short: needed} = Views.tally(check);
  const morePoints = `${needed} more point${needed === 1 ? '' : 's'}`;
  const tone = Views.ethicsTone(check, {seen: ethicsSeen});
  const tick = (ok, text, title = '') => `<img class="condition-mark" src="icons/text_icons/trigger_${ok ? 'yes' : 'no'}.png" alt=""><span${title ? ` title="${escape(title)}"` : ''}>${escape(text)}</span>`;
  const count = text => `<span>${escape(text)}</span>`;
  // A step with no picks yet is not an error: it shows an empty circle until something is picked.
  const idle = text => `<span class="nav-dot" aria-hidden="true"></span><span>${escape(text)}</span>`;
  const state = {
    species: tick(!check.traitErrors?.length, speciesName(build)),
    origin: build.origin ? tick(true, entries[build.origin]?.name || 'Unavailable') : idle('Not picked'),
    // The game requires minEthics points; more points up to the maximum are optional.
    ethics: remaining < 0 ? tick(false, `${plural(-remaining, 'point')} over`)
      : tone.points === 'note' ? idle(`Spend ${plural(needed, 'point')}`)
      : needed > 0 ? tick(false, `Spend ${morePoints}`, check.ethicsText || '')
      : build.authority ? tick(true, 'Done') : count('No authority'),
    civics: check.slotsFull ? tick(false, slotText(check))
      : check.civicPoints === check.civicLimit ? tick(true, slotText(check))
      : count(slotText(check)),
    review: conflicts.length ? tick(false, `${conflicts.length} conflict${conflicts.length === 1 ? '' : 's'}`)
      : needed > 0 && tone.points === 'note' ? idle('Not finished')
      : needed > 0 ? tick(false, `Spend ${morePoints}`, check.ethicsText || '')
      : check.unknown.length ? `${mark(null)}<span>${plural(check.unknown.length, 'requirement')} to verify</span>`
      : tick(true, 'No conflicts')
  };
  for (const b of $('nav').querySelectorAll('button')) {
    b.setAttribute('aria-current', b.dataset.value === view ? 'page' : 'false');
    const slot = b.querySelector('.nav-state');
    if (slot) slot.innerHTML = state[b.dataset.value];
  }
  $('menu-save').title = build.savedId && saved.some(b => b.savedId === build.savedId) ? 'Update the saved empire' : 'Add to saved empires';
  const toggle = document.querySelector('[data-action="toggle-sheet"][aria-expanded]');
  toggle.setAttribute('aria-expanded', String(document.body.classList.contains('show-build')));
}
export function tooltip(id, anchor) {
  // Encyclopedia tips, and the tips opened from them, never read the build.
  if (anchor?.closest('#wiki-view, .wiki-tip')) return WikiEntry.tip(id);
  // A job-filtered trait list shows the detail under the list instead of a tooltip.
  if (anchor?.dataset.trait) return filtered() && anchor.hasAttribute('data-trait-row') ? '' : traitTip(anchor.dataset.trait);
  // The inspector already shows the entry it is open on.
  const e = entries[jobAliases.get(id)?.variant || id];
  // The inspector already shows the entry it is open on, and the Origin panel the hovered tile.
  if (!e || e.id === inspected || id === inspected || anchor?.closest('.origin-tile')) return '';
  const chain = [...contextOf(anchor), e.id];
  const imported = importedBuild(anchor);
  const b = imported || contextBuild(chain);
  let facts = '';
  if (e.kind==='job' || e.kind==='variant') {
    const row = sampleJob(id, b);
    // The job's own output and upkeep, before civics, technologies and other modifiers.
    const base = {};
    for (const {resource, lines} of row.breakdown)
      for (const line of lines) if (line.kind === 'base') base[resource] = (base[resource] || 0) + line.delta;
    const local = new Map();
    for (const {key, value} of row.local) local.set(key, (local.get(key) || 0) + value);
    const planet = [...local].map(([key, value]) => `<span>${statAmount(key, value, undefined, modifierLabel(key))} ${modifierHTML(key, e.id)}</span>`);
    const factList = net => [...Object.entries(net).map(([key,value])=>`<span>${amount(value)} ${resource(key)}</span>`), ...planet].join('');
    const changed = Object.keys({...base, ...row.net}).some(key => Math.abs((base[key] || 0) - (row.net[key] || 0)) > 1e-8);
    const toggle = changed ? `<button type="button" class="tip-toggle" data-action="base-output" aria-pressed="${baseOutput}">Base values</button>` : '';
    if (row.breakdown.length || planet.length) facts = `<div class="tip-stats${changed && baseOutput ? ' show-base' : ''}">
      <div class="tip-stats-head"><span class="tip-build">Monthly output</span><span class="tip-base">Base monthly output</span>${toggle}</div>
      <div class="tip-facts tip-build">${factList(row.net)}</div>
      ${changed ? `<div class="tip-facts tip-base">${factList(base)}</div>` : ''}</div>`;
    if (e.base) facts += `<p>Base job: ${ref(e.base)}</p>`;
    if (row.variant && row.variant!==e.id) facts += `<p>Works as ${ref(row.variant)}</p>`;
    if (e.base && !row.variant) facts += `<p>Current output: ${ref(e.base)}</p>`;
  } else if (empire.includes(e.kind)) {
    if (e.kind==='ethic') {
      const cost = e.script.find(([k])=>k==='cost')?.[2];
      facts = `<small>${escape(cost)} ethic point${+cost===1?'':'s'}</small>`;
    }
  }
  return `<div data-context="${escape(chain.join(' '))}"><div class="tip-title">${e.icon ? iconImg(e.id,true) : ''}<b>${displayName(e.id)}</b></div>${imported ? '' : contextNote(b, e.id)}${facts}${requirements(e, b)}${description(e, b)}</div>`;
}
export function dossier(id) {
  // A stub job opens as the variant it stands for; its own replacements still apply.
  const stub = jobAliases.has(id) ? id : [...jobAliases].find(([, alias]) => alias.variant === id)?.[0];
  id = jobAliases.get(id)?.variant || id;
  const e = entries[id];
  if (!e) return '';
  const replacements = e.variants?.length ? e.variants : entries[stub]?.variants || [];
  const b = contextBuild([...inspectTrail.filter(x => entries[x]), id]);
  if (e.kind === 'government') return governmentDossier(e, b);
  const picture = e.kind === 'origin' ? `<img class="origin-hero" src="${escape(e.picture)}" alt="" width="220" height="115">` : '';
  const title = `${picture}<div class="dossier-header">${e.icon ? socket(id,'is-hero',true) : ''}<h2>${displayName(id)}</h2></div>`;
  if (terms[id]) {
    const net = e.kind==='resource' ? (view==='planet' || view==='compare' ? economy : Economy.calculate(valid)).net[id.slice('resource:'.length)] : undefined;
    return title + description(e, b) + (net===undefined ? '' : `<div class="stat-row">Your planet per month ${amount(net)}</div>`);
  }
  const pick = e.kind === 'tradition_variant' ? e.base : baseJob(id);
  const chosen = selected(build,entries[pick].kind).includes(pick);
  const job = entries[pick].kind==='job' ? sampleJob(pick, b) : null;
  const related = [...(links.get(id)||[])].sort((a,b) => entries[a].kind.localeCompare(entries[b].kind));
  const common = e.kind === 'civic' ? [...matches([id])].sort((a,b) => b[1].size - a[1].size) : [];
  const kind = entries[pick].kind;
  const addLabel = chosen ? 'Remove' : kind === 'job' ? `Add ${plural(limits.popUnit, 'pop')}` : kind === 'building' ? 'Add building' : kind === 'technology' ? 'Add technology' : kind === 'tradition' ? 'Add tradition' : 'Add';
  return `
    ${title}
    ${contextNote(b, id)}
    ${e.kind === 'tradition' || e.kind === 'tradition_variant' ? traditionFacts(e) : ''}
    ${requirements(e, b)}

    <div class="row" style="gap:.5rem">
      ${fields[kind] && (chosen || !['civic', 'origin'].includes(kind) || canAdd(entries[pick])) ? button('toggle', addLabel, pick, `wide ${chosen ? 'btn-danger' : 'primary'}`) : ''}
      ${job && view !== 'planet' ? button('simulate', 'Add to Planet', pick, 'wide') : ''}
    </div>

    ${job ? `<section class="dossier-section"><h3>Monthly output</h3>
      ${e.base ? `<small>Base job: ${ref(e.base)}</small>` : ''}
      ${(job.variant || job.id) !== id ? `<small>Works as ${ref(job.variant || job.id)}</small>` : ''}
      ${renderSourceBreakdown(job, b)}</section>` : ''}
    ${e.kind === 'authority_variant' ? authorityVariantFacts(e) : ''}
    ${description(e, b, [
      replacements.length ? drawer(e.kind === 'authority' ? `Authority variants (${replacements.length})` : 'Job replacements',
        replacements.map(v=>`<div>${ref(v)}${e.kind === 'authority' ? '' : requirements(entries[v], b)}</div>`).join('')) : '',
      e.kind === 'civic' || e.kind === 'origin'
        ? `<details class="drawer lazy-job-effects" data-value="${escape(id)}" data-chain="${escape([...inspectTrail.filter(x => entries[x]), id].join(' '))}"><summary>Job effects</summary><div class="drawer-body"></div></details>` : '',
      traditionVariantsDrawer(e),
      drawer('Overlap with your civics',preview(id)),
      drawer('Shared targets', common.map(([other, set]) => `<p>${ref(other)}: ${[...set].slice(0,4).map(ref).join(', ')}${set.size > 4 ? ` and ${set.size - 4} more` : ''}</p>`).join('')),
      drawer('Job interactions', evidence(pick, b)),
      drawer('Related entries', related.map(x => `<div class="row" style="padding:.15rem 0">${ref(x)}<small>${labels[entries[x].kind]}</small></div>`).join('')),
      advancedDrawer(e),
    ].join(''))}`;
}
export const inspectorHint = {
  origin: 'Select an origin to read what it does.',
  ethics: 'Select an ethic or authority to read what it does.',
  compare: 'Select an entry to read about it.'
};
export const hasDefault = () => view === 'planet' || view === 'review';
export function inspectLabel(id) {
  if (!id) return isPicker(view) ? entries[defaultPick(view)]?.name : view === 'planet' ? 'Colony balance' : 'Unlocks';
  if (id.startsWith('#effects:')) return 'Civic effects on jobs';
  if (id === '#about') return 'About Empire Architect';
  return entries[id]?.name || pretty(id);
}
export function inspectorBody() {
  if (isPicker(view) && inspectedPick()) return detail(inspected || defaultPick(view));
  if (!inspected) {
    if (view === 'planet') return projectionHTML();
    if (view === 'review') return unlocksHTML();
    return `<p class="inspector-hint">${inspectorHint[view]}</p>`;
  }
  if (inspected.startsWith('#effects:')) {
    const row = jobEffectRows().find(r => r.j.id === inspected.slice(9));
    return row ? jobEffectsDossier(row.j) : '';
  }
  if (inspected === '#about') {
    const mods = DATA.playset.length;
    const warnings = DATA.warnings || [];
    return `<h2>About Empire Architect</h2>
    <p class="about-tagline">Build planner for Stellaris.</p>
    <p>Version 1.0.0. Free and open source under the MIT licence.</p>
    <p>Game data comes from Stellaris ${escape(DATA.version)}${mods ? ` and the ${plural(mods, 'mod')} in your active playset` : ''}.</p>
    ${mods ? `<details class="drawer"><summary>Playset mods (${mods})</summary><div class="drawer-body"><ol class="playset">${DATA.playset.map(mod => `<li>${escape(mod.name)}</li>`).join('')}</ol></div></details>` : ''}
    ${warnings.length ? `<details class="drawer"><summary>Data build details (${warnings.length})</summary><div class="drawer-body">${dataDetails(warnings)}</div></details>` : ''}
    <p class="about-note">Unofficial fan tool. Not affiliated with or endorsed by Paradox Interactive. Stellaris is a trademark of Paradox Interactive AB.</p>`;
  }
  return `<div data-context="${escape([...inspectTrail, inspected].filter(id => entries[id]).join(' '))}">${dossier(inspected)}</div>`;
}
export function dataDetails(warnings) {
  const count = text => text.split(',').map(x => x.trim()).filter(Boolean).length;
  let icons = 0, names = 0, origins = 0, scripts = 0, optional = 0, relations = 0, unread = 0, other = 0;
  for (const warning of warnings) {
    let match = warning.match(/^(Origins with no picture[^:]*):(.*)$/);
    if (warning.startsWith('Missing icons:')) icons += count(warning.slice('Missing icons:'.length));
    else if (warning.startsWith('Missing names:')) names += count(warning.slice('Missing names:'.length));
    else if (match) origins += count(match[2]);
    else if (warning.startsWith('Unknown relationship:')) relations++;
    else if ((match = warning.match(/^(\d+) optional compatibility scripts/))) optional += +match[1];
    else if (warning.includes('Missing inline script') || warning.includes('Cannot resolve')) scripts++;
    else if (warning.startsWith('Could not read')) unread++;
    else other++;
  }
  const lines = [];
  const add = (n, text) => { if (n) lines.push(`<li>${escape(text)}</li>`); };
  add(icons, `${icons} game ${icons === 1 ? 'entry has' : 'entries have'} no icon.`);
  add(names, `${names} game ${names === 1 ? 'entry has' : 'entries have'} no name.`);
  add(origins, `${plural(origins, 'origin')} ${origins === 1 ? 'has' : 'have'} no picture, so the fallback image is used.`);
  add(scripts, `${plural(scripts, 'game script value')} could not be resolved.`);
  add(optional, `${plural(optional, 'optional compatibility script')} ${optional === 1 ? 'is' : 'are'} not installed.`);
  add(relations, `${plural(relations, 'relationship')} between entries could not be matched.`);
  add(unread, `${unread} game ${unread === 1 ? 'entry' : 'entries'} could not be read.`);
  add(other, `${plural(other, 'other note')} came from the data build.`);
  return `<p>The last data build recorded ${plural(warnings.length, 'note')}. Affected entries use fallback names, icons or pictures.</p><ul>${lines.join('')}</ul>`;
}
export function renderInspector() {
  const previous = inspectTrail.at(-1);
  const back = inspectTrail.length ? button('inspect-back', `← Back to ${escape(inspectLabel(previous))}`, '', 'link back-link') : '';
  $('inspector').innerHTML = `<button class="inspector-close" data-action="close-inspector" aria-label="Close details">×</button>${back}${inspectorBody()}`;
}
export function renderLayout() {
  document.body.dataset.view = view;
  const spans = (view === 'compare' || view === 'species') && !inspected;
  $('workspace').classList.toggle('spans', spans);
  $('workspace').classList.toggle('species-view', view === 'species');
  $('inspector').hidden = spans;
  $('inspector').classList.toggle('closable', view === 'compare');
}
export function select(id, within = false) {
  if (within) { if (id !== inspected) pushInspectTrail(inspected); }
  else setInspectTrail(hasDefault() ? [''] : []);
  setInspected(id);
  document.body.classList.add('show-inspector');
}
export function closeInspector() {
  setInspected('');
  setInspectTrail([]);
  document.body.classList.remove('show-inspector');
  renderLayout();
  renderInspector();
}
export function inspectBack() {
  setInspected(popInspectTrail());
  renderLayout();
  renderInspector();
  $('inspector').scrollTop = 0;
}
export function markCurrent() {
  const id = inspected.replace(/^#effects:/, '');
  for (const el of /** @type {NodeListOf<HTMLElement>} */ (document.querySelectorAll('#stage-body .current'))) el.classList.remove('current');
  for (const el of /** @type {NodeListOf<HTMLElement>} */ (document.querySelectorAll('#stage-body [data-value], #stage-body [data-job-focus]'))) {
    if ((el.dataset.value || el.dataset.jobFocus) === id) (el.closest('.entry, .job-impact-card') || el).classList.add('current');
  }
}
export function inspect(id, within = false) {
  if (dialog.open) dialog.close();
  select(id, within);
  renderLayout();
  renderInspector();
  $('inspector').scrollTop = 0;
  markCurrent();
}
export function openScript(id) {
  sheet(`<h2>${name(id)}</h2>${advancedDrawer(entries[id])}`);
  $('sheet').querySelector('.lazy-script').open = true;
}
export function closeMenu() {
  $('menu').hidden = true;
  $('menu-btn').setAttribute('aria-expanded', 'false');
}
export function openMenu(last = false) {
  $('menu').hidden = false;
  $('menu-btn').setAttribute('aria-expanded', 'true');
  const items = $('menu').querySelectorAll('[role="menuitem"]');
  items[last ? items.length - 1 : 0].focus({preventScroll: true});
}
export const stepKey = (key, at, count, [back, forward]) =>
  key === 'Home' ? 0 : key === 'End' ? count - 1 : key === forward ? (at + 1) % count : key === back ? (at - 1 + count) % count : -1;
