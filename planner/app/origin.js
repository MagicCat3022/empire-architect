import { $, iconButton } from './dom.js';
import { build, effectText, entries, escape, inspected, name, offTag, originSort, query } from './state.js';
import { RichText } from '../richtext.js';
import { canBePicked, conflictsOf, defaultPick, emptyNote, detail, effectRows, head as pickerHead, mark, moreLink, openHeading, reasonLine, explain, sections, suggestions, tagNote, warm } from './picker.js';
import { namesakes, rowObserver, selectField, setPageRows } from './list.js';

export function head() {
  return pickerHead('origin', 'Origin', '', selectField('origin-sort', 'Order', [['game', 'Game order'], ['name', 'Name']], originSort));
}

export function render() {
  const clear = $('clear-query');
  if (clear) clear.hidden = !query;
  const state = sections('origin');
  const {chosen, open, blocked, words} = state;
  // The tile the panel describes.
  const shown = inspected || defaultPick('origin', state);
  const notes = namesakes([...chosen, ...open, ...blocked.flatMap(([, list]) => list)]);
  const tile = (e, reason = '') => {
    const on = e.id === build.origin, note = notes.get(e.id);
    const label = `${e.name}${note ? `, ${note}` : ''}${on ? ', picked' : ''}${reason ? `. ${RichText.plain(reason)}` : ''}`;
    const why = explain('origin', state, e.id).why;
    const harm = on ? effectRows(e).bad : [];
    const notesHtml = on
      ? `<div class="origin-notes">${why}${conflictsOf(e).map(text => reasonLine(text, 'span', 'fx bad')).join('')}${
        harm.length ? `<span class="fx fx-drawbacks">${harm.map(line => `<span>${mark(line, words)}</span>`).join('')}</span>` : ''}</div>`
      : why;
    return `<li class="origin-tile ${e.id === shown ? 'current' : ''} ${on ? 'is-chosen' : ''} ${reason ? 'is-conflict' : ''}">
      <button class="origin-face" data-action="focus" data-value="${escape(e.id)}" aria-label="${escape(label)}" ${e.id === shown ? 'aria-current="true"' : ''}>
        <img class="origin-picture" src="${escape(e.picture)}" alt="" width="220" height="115" loading="lazy">
        <span class="origin-name">${mark(name(e.id), words)}${note ? `<small>${effectText(note, e.id, escape)}</small>` : ''}${offTag(build, e.id)}</span>
      </button>
      ${notesHtml}
      ${reason && !canBePicked(e) ? '' : iconButton('toggle', on ? '×' : '+', e.id, `pick ${on ? 'is-remove' : ''}`, `${on ? 'Remove' : 'Add'} ${entries[e.id].name}`)}
    </li>`;
  };
  const group = (title, list, reason = '') => list.length ? `${title}<ul class="origin-grid">${list.map(e => tile(e, reason)).join('')}</ul>` : '';
  // As many columns as fit; each reason group takes the columns its tiles need, so short groups
  // share a row.
  const style = getComputedStyle($('stage-body'));
  const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
  const room = $('stage-body').clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
  const columns = Math.max(1, Math.floor((room + .8 * rem) / (11.3 * rem)));
  const reasons = blocked.map(([reason, list]) =>
    `<section style="grid-column: span ${Math.min(list.length, columns)}; --cols: ${Math.min(list.length, columns)}">${group(reasonLine(reason), list, reason)}</section>`).join('');
  const matches = tagNote(state)
    + openHeading(state)
    + group('<h3>Available</h3>', open)
    + (reasons ? `<div class="origin-reasons" style="--cols: ${columns}">${reasons}</div>` : '')
    + (!open.length && !blocked.length && (state.filtered || state.hidden) ? emptyNote('origin') : moreLink(state.hidden));
  const yours = group('<h3>Your origin</h3>', chosen);
  $('stage-body').style.setProperty('--cols', String(columns));
  $('stage-body').innerHTML = query.trim() ? matches + yours : yours + matches;
  suggestions('origin');
  warm('origin');
  setPageRows(null);
  rowObserver?.disconnect();
}

// The panel shows the origin under the pointer or the focus. Off the tiles it shows the clicked
// or chosen one again, so its button adds that one whatever the pointer crossed on the way.
let hovered = '';
function preview(id) {
  if (id === hovered) return;
  hovered = id;
  // A followed link keeps the panel on the entry it opened: only the origin detail changes.
  const current = $('inspector').querySelector('.pick-detail');
  if (!current) return;
  const shown = id || inspected || defaultPick('origin');
  if (!shown) return;
  const box = document.createElement('div');
  box.innerHTML = detail(shown);
  current.replaceWith(box.firstElementChild);
}
for (const type of ['pointerover', 'focusin']) {
  document.addEventListener(type, event => {
    const tile = /** @type {HTMLElement} */ (event.target).closest?.('#stage-body .origin-tile');
    if (tile) preview(/** @type {HTMLElement} */ (tile.querySelector('.origin-face')).dataset.value);
  });
}
document.addEventListener('pointerout', event => {
  const grid = /** @type {HTMLElement} */ (event.target).closest?.('#stage-body .origin-grid');
  if (grid && !grid.contains(/** @type {Node} */ (event.relatedTarget))) preview('');
});
