import { $, button, iconButton } from './dom.js';
import { build, entries, escape, inspected, name, offTag, query, socket } from './state.js';
import { conflictsOf, defaultPick, emptyNote, effectRows, explain, fullNotice, iconized, slotsBlock, slotsUsedUp, head as pickerHead, mark, moreLink, openHeading, reasonHeading, sections, slotsUsed, suggestions, tagNote, trimList, warm } from './picker.js';
import { namesakes, rowObserver, setPageRows } from './list.js';

export function head() {
  return pickerHead('civics', 'Civics', slotsUsed());
}

const rest = n => n ? ` <span class="pick-rest" data-more="${n}">+${n} more</span>` : '';
// What a row says about an entry: why a filter lists it, then two effects, or one effect and then
// every drawback on lines of their own. The effects that say what the filter asks come first and
// are all shown, then the ones that hold a marked word. The drawbacks lead when only they say it.
function rowText(state, e) {
  const {good, bad} = effectRows(e);
  const {why, lines: said, words} = explain('civics', state, e.id, [...good, ...bad]);
  const marked = line => mark(line, [...state.words, ...words]);
  const rank = line => said.has(line) ? 0 : marked(line).includes('<mark>') ? 1 : 2;
  const gainsFirst = [...good].sort((a, b) => rank(a) - rank(b));
  const shown = gainsFirst.slice(0, Math.max(bad.length ? 1 : 2, good.filter(line => said.has(line)).length));
  const more = good.length - shown.length;
  const gains = shown.map((line, i) => `<span class="fx ${said.has(line) ? 'fx-said' : ''}">${marked(line)}${i === shown.length - 1 ? rest(more) : ''}</span>`).join('');
  const harm = [...bad].sort((a, b) => rank(a) - rank(b)).map(line => `<span>${marked(line)}</span>`).join('');
  const blocks = [gains && `<span class="fx-given">${gains}</span>`, harm && `<span class="fx fx-drawbacks">${harm}</span>`];
  if (bad.some(line => said.has(line)) && !good.some(line => said.has(line))) blocks.reverse();
  return why + blocks.join('');
}

// A row holds two lines of effect text, one above drawbacks: a second effect that does not fit
// them counts under "+N more".
function fitRows(body) {
  const boxes = /** @type {HTMLElement[]} */ ([...body.querySelectorAll('.fx-given')]);
  if (!boxes.length) return;
  const line = parseFloat(getComputedStyle(boxes[0]).lineHeight);
  // Under the line that says why a filter lists the civic, one line of effect text fits.
  const explained = box => !!box.previousElementSibling?.matches('.fx-why');
  const height = box => explained(box) ? line + 2 : line * 2 + 2;
  // A line that says what the filter asks stays whole.
  const long = boxes.filter(box => box.children.length > 1 && !box.children[1].matches('.fx-said') && box.offsetHeight > height(box));
  for (const box of long) {
    const [first, second] = box.children;
    const more = Number(/** @type {HTMLElement} */ (second.querySelector('.pick-rest'))?.dataset.more || 0) + 1;
    second.remove();
    first.insertAdjacentHTML('beforeend', rest(more));
  }
  // One effect longer than its space is clamped; the count moves below it.
  const space = box => box.nextElementSibling ? line + 2 : height(box);
  for (const box of boxes.filter(box => !box.querySelector('.fx-said') && box.offsetHeight > space(box))) {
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
      <span class="pick-effects">${conflict ? `${explain('civics', state, e.id).why}<span class="fx bad">${iconized(escape(conflict), e.id)}</span>` : rowText(state, e)}</span>
      ${kind === 'off' || !on && slotsBlock(e) ? '' : iconButton('toggle', on ? '×' : '+', e.id, `pick ${on ? 'is-remove' : ''}`, `${on ? 'Remove' : 'Add'} ${entries[e.id].name}`)}
    </li>`;
  };
  const group = (title, list, kind) => list.length ? `${title}<ul class="pick-list">${list.map(e => row(e, kind)).join('')}</ul>` : '';
  // With every slot used the list says so once: above the civics, or as the note when none is listed.
  const full = slotsUsedUp(), none = !open.length && !blocked.length && (state.filtered || state.hidden);
  const matches = tagNote(state)
    + (full ? none ? '' : `<h3>${fullNotice()}</h3>` : openHeading(state))
    + group(full ? '' : '<h3>Open to you</h3>', open, 'open')
    + blocked.map(([reason, list]) => group(reasonHeading(reason), list, 'off')).join('')
    + (none ? emptyNote('civics') : moreLink(state.hidden));
  const yours = group('<h3>Your civics</h3>', chosen, 'on');
  // Typed text brings its matches to the top; the picks follow them.
  $('stage-body').innerHTML = query.trim() ? matches + yours : yours + matches;
  fitRows($('stage-body'));
  suggestions('civics');
  warm('civics');
  setPageRows(null);
  rowObserver?.disconnect();
  trimList();
}
