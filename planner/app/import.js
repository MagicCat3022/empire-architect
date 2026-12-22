import { Governments } from '../governments.js';
import { Saves } from '../saves.js';
import { Views } from '../views.js';
import { Rules } from '../rules.js';
import { $, button, dialog, notify, plural, sheet } from './dom.js';
import { blank, build, check, entries, escape, name, offTag, openDraft, ref, saved, speciesName, unavailable } from './state.js';
import { go } from './routing.js';

export async function designsApi(title, path, options) {
  let data = null, status = 0;
  try {
    const response = await fetch(path, options);
    status = response.status;
    data = await response.json().catch(() => null);
    if (response.ok && data) return data;
  } catch { /* The sheet below reports the failure. */ }
  const reason = data?.error || (status ? 'Empire Architect could not reach the game\'s design file.' : 'Empire Architect could not reach its data service.');
  // A JSON error comes from the designs API, so the app reached the service.
  const hint = data?.error ? '' : '<p>Reload the page or reopen Empire Architect, then try again.</p>';
  sheet(`<h2>${title}</h2><p>${escape(reason)}</p>${hint}`, true);
  return null;
}
export const pickKinds = {species:'Species type', origin:'Origin', authority:'Authority', ethic:'Ethic', civic:'Civic'};
export const inPlayset = (kind, id) => kind === 'species' ? Rules.speciesTypes.some(s => s.id === id) : entries[id]?.kind === kind;
export const designPick = (kind, id) => {
  const label = kind === 'species' ? Rules.speciesTypes.find(s => s.id === id)?.name : inPlayset(kind, id) && entries[id].name;
  return label ? escape(label) : `<span class="bad">${escape(id)} (not in the playset)</span>`;
};
export async function gameDesigns() {
  const data = await designsApi('Import from game', 'api/designs');
  if (!data) return;
  const row = d => [d.species && designPick('species', d.species), d.origin && designPick('origin', d.origin),
    d.authority && designPick('authority', d.authority), ...d.civics.map(id => designPick('civic', id))].filter(Boolean).join(', ');
  sheet(`<h2>Import from game</h2>
    <p>Choose a design to open as the draft.</p>` + (data.designs.length ? data.designs.map(d => `<div class="saved-card">
      <div class="row"><h3>${escape(d.name)}</h3><small>${plural(d.ethics.length, 'ethic')}, ${plural(d.civics.length, 'civic')}</small></div>
      <small>${row(d)}</small>
      <div class="saved-actions">${button('game-open', 'Open as draft', d.name, 'primary')}</div>
    </div>`).join('') : '<p>The file holds no designs.</p>') +
    `<details class="drawer"><summary>Show details</summary><div class="drawer-body"><p>Designs file: <code>${escape(data.file)}</code></p></div></details>`, true);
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
