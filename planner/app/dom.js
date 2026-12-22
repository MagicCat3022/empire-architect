
import { escape } from '../richtext.js';

/** @param {string} id @returns {any} */
export const $ = id => document.getElementById(id);
export const button = (action, text, value='', cls='', title='') => `<button class="${cls}" data-action="${action}" data-value="${escape(value)}" title="${escape(title)}">${text}</button>`;
export const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
export const iconButton = (action, symbol, value, cls, label) => `<button class="${cls}" data-action="${action}" data-value="${escape(value)}" title="${escape(label)}" aria-label="${escape(label)}">${symbol}</button>`;
export const drawer = (title, body, open=false) => body ? `<details class="drawer" ${open?'open':''}><summary>${title}</summary><div class="drawer-body">${body}</div></details>` : '';
export const dialog = /** @type {HTMLDialogElement} */ ($('modal'));
export const trail = [];
export function sheet(html, follow=false) {
  const body = $('sheet');
  if (follow && dialog.open) {
    const page = {nodes:document.createDocumentFragment(), focus:document.activeElement, top:body.scrollTop};
    page.nodes.append(...body.childNodes);
    trail.push(page);
  } else trail.length = 0;
  $('back').hidden = !trail.length;
  body.innerHTML = html;
  body.scrollTop = 0;
  if (!dialog.open) dialog.showModal();
  /** @type {HTMLElement} */ (dialog.querySelector('.modal-close')).focus({preventScroll:true});
}
export function goBack() {
  const previous = trail.pop();
  $('sheet').replaceChildren(previous.nodes);
  $('sheet').scrollTop = previous.top;
  $('back').hidden = !trail.length;
  previous.focus.focus({preventScroll:true});
}
dialog.addEventListener('close',()=>{ trail.length=0; });
export let timer;
export function notify(text) {
  clearTimeout(timer);
  $('notice').textContent = text;
  timer = setTimeout(() => $('notice').textContent = '', 2600);
}
export function copyText(text, done) {
  navigator.clipboard.writeText(text).then(() => notify(done), () => notify('Could not copy. Allow clipboard access and try again.'));
}
export let confirmed = null;
export function confirmSheet(title, text, label, run) {
  confirmed = run;
  sheet(`<h2>${title}</h2><p>${text}</p>
    <div class="saved-actions">${button('confirm-yes', label, '', 'btn-danger')}${button('confirm-no', 'Cancel')}</div>`, true);
  /** @type {HTMLElement} */ (dialog.querySelector('[data-action="confirm-no"]')).focus({preventScroll:true});
}
dialog.addEventListener('close', () => { confirmed = null; });
export function pills(action, label, options, value) {
  return `<div class="field"><span>${label}</span><div class="pills" role="group" aria-label="${label}">${options.map(([v, text, title = '']) =>
    `<button class="${v === value ? 'active' : ''}" data-action="${action}" data-value="${escape(v)}" aria-pressed="${v === value}" title="${escape(title)}">${escape(text)}</button>`).join('')}</div></div>${
    (note => note ? `<small class="pill-note">${escape(note)}</small>` : '')(options.find(([v]) => v === value)?.[2])}`;
}

export function stageTitle(title, hint, aside = '') {
  return `<div class="stage-title"><h2 tabindex="-1">${title}</h2>${aside}</div>${hint ? `<p class="stage-hint">${hint}</p>` : ''}`;
}
export function takeConfirmed() { const run = confirmed; confirmed = null; return run; }
