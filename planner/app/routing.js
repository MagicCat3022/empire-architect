import { $ } from './dom.js';
import { entries, ethicsSeen, planet, saveUi, setEthicsSeen, setInspected, setInspectTrail, setLimit, setQuery, setTab, setView, setWikiRoute, stepOf, } from './state.js';
import { setTraditionTree } from './planet.js';
import { Views } from '../views.js';

let renderHook = () => {};
export function setRenderer(fn) { renderHook = fn; }

export function homeOf(id) {
  const k = entries[id]?.kind;
  return planet.includes(k) ? {view:'planet', tab:k} : stepOf[k] ? {view:stepOf[k]} : {view:'wiki', kind:k, id};
}

export function go(next, options = {}) {
  setView(next);
  setEthicsSeen(Views.ethicsSeen(ethicsSeen, next));
  if (options.tab) setTab(options.tab);
  if (next === 'wiki' && options.kind !== undefined) setWikiRoute({kind: options.kind, id: options.id, params: options.tree ? {tree: options.tree} : ''});
  setTraditionTree('');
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
