import { $, button, iconButton } from './dom.js';
import { build, check, entries, escape, filters, inspected, name, offTag, query, shows, socket } from './state.js';
import { conflictsOf, defaultPick, emptyNote, effectRows, fullNotice, iconized, slotsBlock, head as pickerHead, mark, moreLink, openHeading, reasonHeading, sections, slotsUsed, suggestions, tagNote, trimList } from './picker.js';
import { namesakes, rowObserver, setPageRows } from './list.js';

export function head() {
  return pickerHead('civics', 'Civics', slotsUsed());
}

const rest = n => n ? ` <span class="pick-rest" data-more="${n}">+${n} more</span>` : '';
// The lines a row shows: two effects, the ones that hold a marked word first, or one effect and
// then every drawback on lines of their own.
function rowEffects(e, words) {
  const {good, bad} = effectRows(e);
  const hit = line => line.includes('<mark>') ? 0 : 1;
  const lines = good.map(line => mark(line, words)).sort((a, b) => hit(a) - hit(b));
  const shown = lines.slice(0, bad.length ? 1 : 2), more = lines.length - shown.length;
  const gains = shown.map((line, i) => `<span class="fx">${line}${i === shown.length - 1 ? rest(more) : ''}</span>`).join('');
  const harm = bad.map(line => `<span>${mark(line, words)}</span>`).join('');
  return `${gains ? `<span class="fx-given">${gains}</span>` : ''}${harm ? `<span class="fx fx-drawbacks">${harm}</span>` : ''}`;
}

// A row holds two lines of effect text, one above drawbacks: a second effect that does not fit
// them counts under "+N more".
function fitRows(body) {
  const boxes = /** @type {HTMLElement[]} */ ([...body.querySelectorAll('.fx-given')]);
  if (!boxes.length) return;
  const line = parseFloat(getComputedStyle(boxes[0]).lineHeight);
  const height = line * 2 + 2;
  const long = boxes.filter(box => box.children.length > 1 && box.offsetHeight > height);
  for (const box of long) {
    const [first, second] = box.children;
    const more = Number(/** @type {HTMLElement} */ (second.querySelector('.pick-rest'))?.dataset.more || 0) + 1;
    second.remove();
    first.insertAdjacentHTML('beforeend', rest(more));
  }
  // One effect longer than its space is clamped; the count moves below it.
  const space = box => box.nextElementSibling ? line + 2 : height;
  for (const box of boxes.filter(box => box.offsetHeight > space(box))) {
    const first = box.firstElementChild, count = first.querySelector('.pick-rest');
    if (count) box.append(count);
    first.classList.add('fx-clamp');
  }
}

export function render() {
  const clear = $('clear-query');
  if (clear) clear.hidden = !query;
  const state = sections('civics');
  const {chosen, open, blocked, words} = state;
  const notes = namesakes([...chosen, ...open, ...blocked.flatMap(([, list]) => list)]);
  // The row the panel describes.
  const shown = inspected || defaultPick('civics', state);
  const row = (e, kind) => {
    const on = kind === 'on', note = notes.get(e.id);
    const conflict = on && conflictsOf(e)[0];
    return `<li class="entry civic ${on ? 'is-chosen' : kind === 'off' ? 'is-conflict' : ''} ${e.id === shown ? 'current' : ''}">
      ${socket(e.id, 'is-round')}
      ${button('focus', `<b>${mark(name(e.id), words)}</b>${note ? `<small>${escape(note)}</small>` : ''}${offTag(build, e.id)}`, e.id, 'item')}
      <span class="pick-effects">${conflict ? `<span class="fx bad">${iconized(escape(conflict), e.id)}</span>` : rowEffects(e, words)}</span>
      ${kind === 'off' || !on && slotsBlock(e) ? '' : iconButton('toggle', on ? '×' : '+', e.id, `pick ${on ? 'is-remove' : ''}`, `${on ? 'Remove' : 'Add'} ${entries[e.id].name}`)}
    </li>`;
  };
  const group = (title, list, kind) => list.length ? `${title}<ul class="pick-list">${list.map(e => row(e, kind)).join('')}</ul>` : '';
  const takeable = shows.civics === 'fit';
  const full = open.length && open.every(slotsBlock);
  // With nothing open the full slots still block, beside whatever the reasons below say.
  const matches = (!open.length && check.civicPoints >= check.civicLimit ? `<h3>${fullNotice()}</h3>` : '')
    + tagNote(state)
    + openHeading(state)
    + group(full ? `<h3>${fullNotice()}</h3>` : '<h3>Open to you</h3>', open, 'open')
    + (takeable ? moreLink(state.hidden) : blocked.map(([reason, list]) => group(reasonHeading(reason), list, 'off')).join(''))
    + (!open.length && !blocked.length && (state.filtered || filters.civics.length) ? emptyNote('civics') : '');
  const yours = group('<h3>Your civics</h3>', chosen, 'on');
  // Typed text brings its matches to the top; the picks follow them.
  $('stage-body').innerHTML = query.trim() ? matches + yours : yours + matches;
  fitRows($('stage-body'));
  suggestions('civics');
  setPageRows(null);
  rowObserver?.disconnect();
  trimList();
}
