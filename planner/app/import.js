import { Governments } from '../governments.js';
import { Saves } from '../saves.js';
import { Views } from '../views.js';
import { Rules } from '../rules.js';
import { $, button, dialog, notify, plural, sheet } from './dom.js';
import { blank, build, check, entries, escape, iconImg, name, offTag, openDraft, ref, saved, speciesName, tokenText, unavailable, view } from './state.js';
import { go } from './routing.js';

// Asks the designs API. A failure gives the reason to show and, when the API sent it, the file's path.
async function request(path, options) {
  let data = null, status = 0;
  try {
    const response = await fetch(path, options);
    status = response.status;
    data = await response.json().catch(() => null);
    if (response.ok && data) return {data};
  } catch { /* The reason below reports the failure. */ }
  const reason = data?.error || (status ? 'Empire Architect could not reach the game\'s design file.' : 'Empire Architect could not reach its data service.');
  // A JSON error comes from the designs API, so the app reached the service.
  const hint = data?.error ? '' : 'Reload the page or reopen Empire Architect, then try again.';
  return {reason, hint, file: data?.file || ''};
}
export async function designsApi(title, path, options) {
  const {data, reason, hint} = await request(path, options);
  if (data) return data;
  sheet(`<h2>${title}</h2><p>${escape(reason)}</p>${hint ? `<p>${hint}</p>` : ''}`, true);
  return null;
}
export const pickKinds = {species:'Species Class', origin:'Origin', authority:'Authority', ethic:'Ethic', civic:'Civic', trait:'Trait'};
export const inPlayset = (kind, id) => kind === 'species' ? Rules.speciesTypes.some(s => s.id === id)
  : kind === 'trait' ? Boolean(DATA.traits?.[id]) : entries[id]?.kind === kind;

// --- The Import from game screen ----------------------------------------------------------------

// What the screen read last: {data} with the file's designs, or the reason it could not.
let listing = null, picked = '', filter = '';

const designs = () => listing?.data?.designs || [];
const pickedDesign = () => designs().find(d => d.name === picked);
// The design's picks as the planner's rules read them: what the playset lacks is left out.
const designBuild = d => Saves.prune(Saves.shape({name: d.name, species: d.species, origin: d.origin, authority: d.authority,
  ethics: d.ethics, civics: d.civics}, blank()), inPlayset).build;
// The government the game saved, else the planner's own: several when the game's weights tie.
function governmentsOf(d) {
  if (d.government) return [d.government];
  const own = Governments.current(designBuild(d));
  return own.id ? [own.id] : own.ties;
}
const className = id => Rules.speciesTypes.find(s => s.id === id)?.name || id;
// The build a tooltip on the overview reads: the shown design's, not the open draft's.
export const importedBuild = anchor => anchor?.closest('#import') && pickedDesign() ? designBuild(pickedDesign()) : null;

export function openImport() {
  dialog.close();
  listing = null;
  filter = '';
  go('import');
}
async function load() {
  const result = await request('api/designs');
  listing = result;
  if (!pickedDesign()) picked = designs()[0]?.name || '';
  if (view === 'import') drawImport();
}

const missingName = id => `<code>${escape(id)}</code> <span>not in your playset</span>`;
function pickRow(kind, id, note = '') {
  if (!inPlayset(kind, id)) return `<li class="ov-row is-missing">${missingName(id)}</li>`;
  const label = escape(entries[id].name);
  return `<li><button type="button" class="ov-row" data-action="inspect" data-value="${escape(id)}">${iconImg(id, true)}<span>${note ? `<b>${label}</b><br><span class="muted">${escape(note)}</span>` : label}</span></button></li>`;
}
function traitRows(ids) {
  if (!DATA.traits) return '<p class="muted">Update the game data to see traits.</p>';
  return `<ul>${ids.map(id => {
    const trait = DATA.traits[id];
    if (!trait) return `<li class="ov-row is-missing">${missingName(id)}</li>`;
    const ring = trait.cost > 0 ? 'ring-good' : trait.cost < 0 ? 'ring-bad' : '';
    return `<li class="ov-row" tabindex="0" data-trait="${escape(id)}">${trait.icon ? `<img class="${ring}" src="${escape(trait.icon)}" alt="">` : ''}<span>${escape(trait.name)}</span></li>`;
  }).join('')}</ul>`;
}
function speciesBlock(species, title) {
  return `<h3>${title}</h3>
    <p class="ov-species">${species.speciesName ? `<b>${escape(species.speciesName)}</b><br>` : ''}<span class="${species.speciesName ? 'muted' : ''}">${escape(className(species.species))}</span></p>
    ${species.traits.length ? `<h3>Traits</h3>${traitRows(species.traits)}` : ''}`;
}

function card(d) {
  const government = governmentsOf(d).map(id => entries[id]?.name || id).join(' or ');
  return `<li><button type="button" class="design-card" data-action="design-pick" data-value="${escape(d.name)}" aria-pressed="${d.name === picked}">
    <span class="face"><img loading="lazy" data-art="portrait" data-flag="${escape(d.art.flag)}" data-src="${escape(d.art.portrait)}" alt=""></span>
    <span class="cardtext"><b>${escape(d.name)}</b><span>${escape(government)}</span><span class="muted">${escape(className(d.species))}</span></span>
    <img loading="lazy" class="cardflag" data-art="flag" data-src="${escape(d.art.flag)}" alt="">
  </button></li>`;
}
function cards() {
  const found = designs().filter(d => d.name.toLocaleLowerCase().includes(filter.toLocaleLowerCase()));
  return found.length ? found.map(card).join('') : '<li class="cards-none">No empire has this name.</li>';
}

function overview(d) {
  const governments = governmentsOf(d);
  const missing = [['species', d.species], ['origin', d.origin], ['authority', d.authority],
    ...d.ethics.map(id => ['ethic', id]), ...d.civics.map(id => ['civic', id]),
    ...(DATA.traits ? d.traits.map(id => ['trait', id]) : [])].filter(([kind, id]) => id && !inPlayset(kind, id)).length;
  const origin = entries[d.origin]?.kind === 'origin' ? entries[d.origin] : null;
  const authority = entries[d.authority]?.name || '';
  const home = DATA.names?.planetClasses?.[d.planet.class] || '';
  return `<div class="ov-panel">
    <h2 class="ov-name">${escape(d.name)}</h2>
    <div class="ov-banner">
      <img class="ov-flag" data-art="flag" src="${escape(d.art.flag)}" alt="Flag">
      <div class="stage-art"><div class="stage-frame"><img class="room" data-art="room" fetchpriority="high" src="${escape(d.art.room)}" alt=""><img class="portrait" data-art="portrait" fetchpriority="high" data-flag="${escape(d.art.flag)}" src="${escape(d.art.portrait)}" alt="Portrait"></div></div>
      <div class="world"><img class="globe" data-art="globe" src="${escape(d.art.globe)}" alt=""><b>${escape(d.planet.name)}</b><span>${escape(home)}</span></div>
    </div>
    <div class="ov-cols">
      <div><h3>Government</h3><ul>${governments.length ? governments.map(id => pickRow('government', id, authority)).join('') : pickRow('authority', d.authority)}</ul>
        ${d.ethics.length ? `<h3>Ethics</h3><ul>${d.ethics.map(id => pickRow('ethic', id)).join('')}</ul>` : ''}
        ${d.civics.length ? `<h3>Civics</h3><ul>${d.civics.map(id => pickRow('civic', id)).join('')}</ul>` : ''}</div>
      <div>${speciesBlock(d, 'Species')}</div>${d.secondary ? `<div>${speciesBlock(d.secondary, 'Second species')}</div>` : ''}
      <div><h3>Origin</h3>${origin?.picture ? `<img class="originpic" src="${escape(origin.picture)}" alt="">` : ''}
        <ul>${d.origin ? pickRow('origin', d.origin) : ''}</ul>${origin?.desc ? `<p class="lore">${tokenText(origin.desc, d.origin)}</p>` : ''}</div>
    </div>
    <div class="ov-actions">
      <span class="${missing ? 'is-warn' : 'muted'}">${missing ? `Opens without ${plural(missing, 'pick')} your playset lacks` : 'Opens as a new draft. The game\'s file is not changed.'}</span>
      ${button('game-open', 'Open as draft', d.name, 'primary')}
    </div>
  </div>`;
}

export function drawImport() {
  const root = $('import');
  document.querySelector('.nav-import').setAttribute('aria-current', 'page');
  if (!listing) {
    root.innerHTML = '<p class="import-note">Reading your empires…</p>';
    return load();
  }
  const {data, reason, hint, file} = listing;
  if (!data) {
    root.innerHTML = `<div class="import-note"><p>${escape(reason)}</p>${hint ? `<p>${hint}</p>` : ''}${file ? `<p><code>${escape(file)}</code></p>` : ''}${button('game-import', 'Try again', '', 'primary')}</div>`;
    return;
  }
  if (!data.designs.length) {
    root.innerHTML = `<div class="import-note"><p>No empires yet. Save one in the game's empire designer and it shows here.</p><p><code>${escape(data.file)}</code></p></div>`;
    return;
  }
  const scrolled = root.querySelector('.cards')?.scrollTop || 0;
  root.innerHTML = `<section class="design-list" aria-label="Your empires">
      <h2>Your empires</h2>
      <input id="design-filter" type="search" placeholder="Find by name" aria-label="Find by name" value="${escape(filter)}" autocomplete="off">
      <div class="cards-box"><ul class="cards">${cards()}</ul></div>
    </section>
    <section class="overview" aria-label="Overview">${overview(pickedDesign())}</section>`;
  root.querySelector('.cards').scrollTop = scrolled;
  drawCardArt(root);
}
// The server draws one picture at a time and the browser holds few requests open, so the list asks
// for its pictures after the shown empire has its own.
async function drawCardArt(root) {
  await Promise.all([...root.querySelectorAll('.overview img[data-art]')].map(image => image.complete || new Promise(done => {
    image.addEventListener('load', done, {once: true});
    image.addEventListener('error', done, {once: true});
  })));
  for (const image of root.querySelectorAll('.cards img[data-src]')) {
    image.src = image.dataset.src;
    delete image.dataset.src;
  }
}
export function pickDesign(designName) {
  picked = designName;
  drawImport();
  $('import').querySelector('.design-card[aria-pressed="true"]')?.focus({preventScroll: true});
}
export function filterDesigns(text) {
  filter = text;
  $('import').querySelector('.cards').innerHTML = cards();
  drawCardArt($('import'));
}
// Enter opens the shown empire, or the one whose card has the focus.
export function importEnter(target) {
  const button = target.closest('button');
  if (button && !button.matches('.design-card')) return false;
  const designName = button ? button.dataset.value : picked;
  if (!designName) return false;
  openDesign(designName);
  return true;
}
// The server draws a picture when it is first asked for, which takes seconds.
globalThis.document?.addEventListener('load', event => {
  const image = /** @type {HTMLElement} */ (event.target);
  if (image.matches?.('#import img[data-art]')) image.classList.add('loaded');
}, true);

// A picture the playset's files cannot make: the flag stands in for a portrait, the rest leave their space.
export function artMissing(image) {
  if (image.dataset.art !== 'portrait') return image.remove();
  const flag = document.createElement('img');
  flag.src = image.dataset.flag;
  flag.alt = 'Flag';
  if (image.closest('.design-card')) {
    image.parentElement.classList.add('noface');
    return image.replaceWith(flag);
  }
  const note = document.createElement('div');
  note.className = 'noart';
  note.innerHTML = '<p>No picture for this portrait</p>';
  note.prepend(flag);
  image.replaceWith(note);
}
export async function openDesign(designName) {
  const data = await designsApi('Import from game', `api/design?name=${encodeURIComponent(designName)}`);
  if (!data) return;
  const shaped = Saves.shape(data.build, blank());
  if (!shaped) return sheet(`<h2>Import from game</h2><p>Empire Architect cannot read the design "${escape(designName)}".</p>`, true);
  const {build: next, dropped} = Saves.prune(shaped, inPlayset);
  const opened = openDraft(next);
  go('review');
  if (!dropped.length) {
    dialog.close();
    return notify(opened);
  }
  sheet(`<h2>${escape(opened)}</h2><p>The playset lacks these parts of the design, so Empire Architect left them out:</p>
    <ul>${dropped.map(({kind, id}) => `<li>${pickKinds[kind]}: <code>${escape(id)}</code></li>`).join('')}</ul>
    <div class="saved-actions">${button('close-modal', 'Done', '', 'primary')}</div>`);
}
export async function exportForm() {
  const data = await designsApi('Export to game', 'api/designs');
  if (!data) return;
  const missing = unavailable(build);
  if (missing.length) return sheet(`<h2>Export to game</h2><p>Remove the unavailable entries first: ${missing.map(name).join(', ')}.</p>`, true);
  const {conflicts} = Views.tally(check);
  const warnings = [
    conflicts.length && `This build has ${plural(conflicts.length, 'conflict')}. Fix ${conflicts.length === 1 ? 'it' : 'them'} here or in the game's empire designer.`,
    !build.design && 'This build did not come from a game design, so the design gets the game\'s default names, portrait, flag and ruler.',
  ].filter(Boolean);
  sheet(`<h2>Export to game</h2>
    <label class="field">Design name <input id="design-name" maxlength="80" value="${escape(build.name)}"></label>
    <p>Adds this build as a new design at the end of the game's design file. It keeps a backup copy and leaves existing designs unchanged.</p>
    ${warnings.map(text => `<p class="is-warn">${escape(text)}</p>`).join('')}
    <details class="drawer"><summary>Show details</summary><div class="drawer-body"><p>Designs file: <code>${escape(data.file)}</code></p><p>The backup copy sits in the same folder with the date and time in its name. A name the file already holds gets a number.</p></div></details>
    <div class="saved-actions">${button('game-export', 'Add to game', '', 'primary')}${dialog.open ? '' : button('confirm-no', 'Cancel')}</div>`, true);
  $('design-name').focus({preventScroll: true});
}
export async function exportDesign() {
  const designName = $('design-name').value.trim();
  if (!designName) {
    $('design-name').focus({preventScroll: true});
    return notify('Name the design first.');
  }
  // One click or Enter adds one design: the button stays off until the server answers.
  const control = /** @type {HTMLButtonElement} */ (dialog.querySelector('[data-action="game-export"]'));
  if (control.disabled) return;
  control.disabled = true;
  const {savedId, ...plain} = build;
  const body = JSON.stringify({build:plain, name:designName, government:Governments.current(build).id || ''});
  const data = await designsApi('Export to game', 'api/designs', {method:'POST', headers:{'Content-Type':'application/json'}, body});
  control.disabled = false;
  if (!data) return;
  sheet(`<h2>Exported "${escape(data.name)}"</h2>
    <p>The new design is the last one in the game's design file.</p>
    ${data.notes.length ? `<p>Notes on the design:</p><ul>${data.notes.map(note => `<li>${escape(note)}</li>`).join('')}</ul>` : ''}
    <details class="drawer"><summary>Show details</summary><div class="drawer-body"><p>Designs file: <code>${escape(data.file)}</code></p>${data.backup ? `<p>Backup file: <code>${escape(data.backup)}</code></p>` : ''}</div></details>
    <div class="saved-actions">${button('close-modal', 'Done', '', 'primary')}</div>`);
}
export function downloadBuild() {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([Saves.toFile(build)], {type:'application/json'}));
  link.download = Saves.fileName(build);
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  notify(`Downloaded ${link.download}.`);
}
export async function openBuildFile(file) {
  const loaded = Saves.fromFile(await file.text(), blank());
  if (!loaded) return notify(`${file.name} is not a build file from Empire Architect.`);
  const opened = openDraft(loaded);
  dialog.close();
  go('review');
  notify(opened);
}
export function pickBuildFile() {
  let input = $('build-file');
  if (!input) {
    input = document.createElement('input');
    input.type = 'file';
    input.id = 'build-file';
    input.accept = '.json,application/json';
    input.hidden = true;
    document.body.append(input);
  }
  input.value = '';
  input.click();
}
export function stored() {
  sheet(`<h2>Saved empires</h2>
    <h3>Transfer</h3>
    <p class="inspector-hint">Import, export or move the open build as a file.</p>
    <div class="saved-actions transfer-actions">
      ${button('game-import', 'Import from game', '', '', 'Open a design from the game\'s empire designs')}
      ${button('game-export-form', 'Export to game', '', '', 'Add the open build to the game\'s empire designs')}
      ${button('download-build', 'Download build', '', '', 'Save the open build as a .json file')}
      ${button('load-build-file', 'Load build file', '', '', 'Open a build from a .json file')}
    </div>
    <h3>Saved in this browser</h3>` +
    (saved.length ? saved.map((b, i) => `<div class="saved-card">
      <div class="row"><h3>${escape(b.name)}</h3><small>${b.savedId === build.savedId ? 'Open now. ' : ''}${plural(b.ethics.length, 'ethic')}, ${plural(b.civics.length, 'civic')}</small></div>
      ${(parts => parts.length ? `<div class="saved-parts">${parts.map(part => `<span>${part}</span>`).join('')}</div>` : '<small>Blank draft</small>')(
        [b.species && escape(speciesName(b)), ...[b.origin, b.authority, ...b.civics].filter(Boolean).map(id => ref(id) + offTag(b, id, true))].filter(Boolean))}
      <div class="saved-actions">
        ${button('load', 'Open', String(i), 'primary')}
        ${button('against', 'Compare', String(i))}
        ${button('copy', 'Save as copy', String(i))}
        ${button('delete', 'Delete', String(i), 'btn-danger')}
      </div>
    </div>`).join('') : '<p>No saved empires in this browser.</p>'));
}
