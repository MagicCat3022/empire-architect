import { $, iconButton, stageTitle } from './dom.js';
import { build, check, creation, creationOptions, effectText, entries, escape, inspected, name, offTag, originSort, possible, query, shows, selected } from './state.js';
import { candidate } from './state.js';
import { Possible } from '../possible.js';
import { blockReason } from './effects.js';
import { filterRow, namesakes, rowObserver, searchable, setPageRows } from './list.js';

export function head() { return stageTitle('Origin', 'Choose how your empire begins.') + filterRow(); }

export function render() {
  const clear = $('clear-query');
  if (clear) clear.hidden = !query;
  const q = query.trim().toLowerCase().replaceAll('_',' ');
  const mode = shows.origin;
  const active = new Set(selected(build, 'origin'));
  let rows = creationOptions.filter(e => e.kind === 'origin' && (!q || searchable(e).includes(q)));
  if (originSort === 'game') rows.sort((a, b) => a.order - b.order);
  const known = new Set([...check.errors, check.ethicsText]);
  const blockers = result => result.blocking.filter(text => !known.has(text));
  const available = e => !active.has(e.id) && !blockers(candidate(e.id)).length;
  if (mode === 'fit') rows = rows.filter(e => active.has(e.id) || available(e));
  if (mode === 'possible') rows = rows.filter(e => {
    if (active.has(e.id) || available(e)) return true;
    if (!possible.has(e.id)) possible.set(e.id, Possible.canTake(creation, e.id));
    return possible.get(e.id);
  });
  if (q) {
    const rank = e => e.name.toLowerCase() === q ? 4 : e.name.toLowerCase().includes(q) ? 2 : e.id.toLowerCase().replaceAll('_',' ').includes(q) ? 1 : 0;
    rows.sort((a,b) => rank(b) - rank(a));
  }
  const duplicateNotes = namesakes(rows);
  const tile = e => {
    const chosen = active.has(e.id);
    const result = chosen ? null : candidate(e.id);
    const reason = result && blockers(result).length ? blockReason(e, result) || 'Your picks rule this origin out' : '';
    const note = duplicateNotes.get(e.id);
    const label = `${e.name}${note ? `, ${note}` : ''}${chosen ? ', picked' : ''}${reason ? `. ${reason}` : ''}`;
    return `<div class="origin-tile ${e.id === inspected ? 'current' : ''} ${chosen ? 'is-chosen' : ''} ${reason ? 'is-conflict' : ''}">
      <button class="origin-face" data-action="focus" data-value="${escape(e.id)}" title="${escape(reason)}" aria-label="${escape(label)}" ${e.id === inspected ? 'aria-current="true"' : ''}>
        <img class="origin-picture" src="${escape(e.picture)}" alt="" width="220" height="115" loading="lazy">
        <span class="origin-name">${name(e.id)}${note ? `<small>${effectText(note, e.id, escape)}</small>` : ''}${offTag(build, e.id)}</span>
      </button>
      ${iconButton('toggle', chosen ? '−' : '+', e.id, `pick ${chosen ? 'is-remove' : ''}`, `${chosen ? 'Remove' : 'Add'} ${e.name}`)}
    </div>`;
  };
  $('stage-body').innerHTML = rows.length ? `<div class="origin-grid">${rows.map(tile).join('')}</div>`
    : '<p class="empty-state">Nothing matches. Clear the search or change what is shown.</p>';
  setPageRows(null);
  rowObserver?.disconnect();
}
