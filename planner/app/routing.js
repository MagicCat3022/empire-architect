import { $ } from './dom.js';
import { entries, ethicsSeen, planet, saveUi, setEthicsSeen, setInspected, setInspectTrail, setLimit, setQuery, setView, setWikiRoute, stepOf, } from './state.js';
import { leave } from './planet.js';
import { Views } from '../views.js';

let renderHook = () => {};
export function setRenderer(fn) { renderHook = fn; }

export function homeOf(id) {
  const k = entries[id]?.kind;
  return planet.includes(k) ? {view:'planet'} : stepOf[k] ? {view:stepOf[k]} : {view:'wiki', kind:k, id};
}

export function go(next, options = {}) {
  if (next !== 'planet') leave();
  setView(next);
  setEthicsSeen(Views.ethicsSeen(ethicsSeen, next));
  if (next === 'wiki' && options.kind !== undefined) setWikiRoute({kind: options.kind, id: options.id, params: options.tree ? {tree: options.tree} : ''});
  setQuery('');
  setLimit(50);
  setInspected('');
  setInspectTrail([]);
  document.body.classList.remove('show-inspector', 'show-build');
  saveUi();
  renderHook();
  $('stage-body').scrollTop = 0;
  $('inspector').scrollTop = 0;
  /** @type {HTMLElement} */ (document.querySelector('#stage-head h2, .species-title'))?.focus({preventScroll: true});
  window.scrollTo(0, 0);
}
