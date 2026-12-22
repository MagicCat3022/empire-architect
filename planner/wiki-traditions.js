// The Traditions category as trees or a table, and the small tree on a tradition's page. The trees
// come from the Traditions module. Nothing here reads the open build.
import { RichText } from './richtext.js';
import { Traditions } from './traditions.js';
import { Wiki } from './wiki.js';
import { WikiCatalog } from './wiki-catalog.js';

  const escape = text => RichText.escape(text);
  const TILE = 5.5, GAP = 1.25;

  // A type has no build of its own, so these stand for one: a gestalt with that authority.
  const TYPES = [['standard', 'Standard', null], ['hive', 'Hive Mind', 'auth_hive_mind'], ['machine', 'Machine Intelligence', 'auth_machine_intelligence']];
  const empire = authority => ({
    name: '', species: '', ethics: ['ethic_gestalt_consciousness'], authority, origin: 'origin_default',
    civics: [], jobs: {}, buildings: {}, technologies: [], traditions: [], months: 0, climate: 'wet', resort: false, disabled: []
  });

  // The id a tree shows in a tradition's place for a type: the swap the game would use, else itself.
  function shown(id, type) {
    const authority = TYPES.find(([key]) => key === type)?.[2];
    return authority && Traditions.variants(id, empire(authority)).active || id;
  }

  // The types whose tree differs from the standard one, with the standard one first; empty when none does.
  function types(tree) {
    const differing = TYPES.slice(1).filter(([type]) => Traditions.ids(tree).some(id => shown(id, type) !== id));
    return differing.length ? [TYPES[0], ...differing] : [];
  }

  const nameOf = id => DATA.entries[id]?.name || id;
  const iconOf = (id, tree) => DATA.entries[id]?.icon || DATA.entries[DATA.entries[id]?.base]?.icon || tree.icon;

  function node(tree, id, highlight, label = '') {
    const current = id === highlight ? ' is-current" aria-current="page' : '';
    return `<a class="wt-node${current}" data-id="${escape(id)}" href="${escape(Wiki.href({kind: 'tradition', id}))}" title="${escape(nameOf(id))}">
      <img src="${escape(iconOf(id, tree))}" alt="">${label ? `<small>${label}</small>` : ''}<b>${escape(nameOf(id))}</b></a>`;
  }

  // Adoption, the five traditions on the tree's grid with their lines, then the finisher.
  function board(tree, {type = 'standard', highlight = '', swap = ''} = {}) {
    // `swap` is a variant to draw in the place of its tradition, whatever the type.
    const pick = id => swap && DATA.entries[swap].base === id ? swap : shown(id, type);
    const {rows} = Traditions.grid(tree);
    const height = rows * (TILE + GAP) - GAP;
    return `<div class="wt-tree">
      ${node(tree, pick(tree.adopt), highlight, 'Adoption')}
      <div class="tree-board wt-board" style="--tile-h:${TILE}rem;--tile-gap:${GAP}rem">
        <svg class="tree-links" viewBox="0 0 6 ${height}" preserveAspectRatio="none" aria-hidden="true">${Traditions.paths(tree, TILE, GAP).map(d => `<path d="${d}"/>`).join('')}</svg>
        ${tree.members.map(member => `<div class="tree-slot" style="grid-column:${member.column + 1} / span 2;grid-row:${member.row + 1}">${node(tree, pick(member.id), highlight)}</div>`).join('')}
      </div>
      ${node(tree, pick(tree.finish), highlight, 'Finisher')}
    </div>`;
  }

  const toggle = (attribute, value, label, pressed) =>
    `<button type="button" class="wiki-toggle" ${attribute}="${value}" aria-pressed="${pressed}">${escape(label)}</button>`;
  const typeToggles = (list, type) => list.length
    ? `<div class="wiki-facet" role="group" aria-label="Type"><span class="wiki-flabel">Type</span>${list.map(([key, label]) => toggle('data-wt-as', key, label, key === type)).join('')}</div>` : '';

  // ---------- The mini-tree on an entry page ----------
  const miniHtml = (id, type) => {
    const base = DATA.entries[id]?.base || id;
    const tree = Traditions.treeOf(id);
    if (!tree) return '';
    const list = types(tree);
    // A variant's page shows the variant; choosing a type shows that type's tree.
    const swap = base !== id && !type ? id : '';
    const chosen = type || (swap ? list.find(([key]) => shown(base, key) === id)?.[0] || '' : 'standard');
    const highlight = swap || shown(base, chosen);
    return `<div class="wt-mini" data-wt-id="${escape(id)}">${typeToggles(list, chosen)}${board(tree, {type: chosen || 'standard', highlight, swap})}</div>`;
  };
  const mini = id => miniHtml(id, '');

  // ---------- The category page ----------
  const viewToggles = view => `<div class="wiki-facet" role="group" aria-label="View"><span class="wiki-flabel">View</span>${[['tree', 'Trees'], ['table', 'Table']]
    .map(([key, label]) => toggle('data-wt-view', key, label, key === view)).join('')}</div>`;

  const matching = q => {
    const needle = q.trim().toLowerCase();
    return Traditions.trees().filter(tree => !needle
      || [tree.name, ...Traditions.ids(tree).map(nameOf)].some(name => name.toLowerCase().includes(needle)))
      .sort((a, b) => a.name.localeCompare(b.name));
  };

  const trees = (q, type) => {
    const found = matching(q);
    if (!found.length) return '<p class="wiki-empty">No traditions match. <button type="button" data-wt-clear>Clear filters</button></p>';
    return found.map(tree => `<section class="wt-card" data-tree="${escape(tree.id)}" aria-label="${escape(tree.name)}">
      <h2><img src="${escape(tree.icon)}" alt="">${escape(tree.name)}</h2>${board(tree, {type, highlight: ''})}</section>`).join('');
  };

  const count = number => `${number} ${number === 1 ? 'tree' : 'trees'}`;

  function renderTrees(el, {route}) {
    const q = route.params.get('q') || '';
    const type = TYPES.some(([key]) => key === route.params.get('as')) ? route.params.get('as') : 'standard';
    let page = el.querySelector(':scope > .wt-page');
    if (!page) {
      el.innerHTML = `<div class="wt-page">
        <div class="wiki-filters" role="group" aria-label="Filter traditions">
          <label class="wiki-filter"><input type="search" placeholder="Filter by tradition name" aria-label="Filter traditions" autocomplete="off"></label>
          ${viewToggles('tree')}<span data-wt-types></span><span class="wiki-result" aria-live="polite"></span>
        </div>
        <div class="wt-grid"></div>
      </div>`;
      page = el.querySelector(':scope > .wt-page');
    }
    const input = page.querySelector('input');
    if (input.value !== q) input.value = q;
    page.querySelector('[data-wt-types]').innerHTML = typeToggles(TYPES, type);
    page.querySelector('.wiki-result').textContent = count(matching(q).length);
    page.querySelector('.wt-grid').innerHTML = trees(q, type);
  }

  // Sets or clears one parameter of the current route; typing changes the step, a button adds one.
  function change(key, value, typing) {
    const route = Wiki.route();
    const params = new URLSearchParams(route.params);
    if (value) params.set(key, value);
    else params.delete(key);
    Wiki[typing ? 'replace' : 'navigate']({kind: route.kind, params});
  }

  const listening = new WeakSet();
  function listen(el) {
    if (listening.has(el)) return;
    listening.add(el);
    el.addEventListener('click', event => {
      // The mini-tree handles its own clicks.
      if (event.target.closest('.wt-mini')) return;
      const view = event.target.closest('[data-wt-view]');
      if (view) return change('view', view.dataset.wtView === 'table' ? 'table' : '');
      const type = event.target.closest('[data-wt-as]');
      if (type) return change('as', type.dataset.wtAs === 'standard' ? '' : type.dataset.wtAs);
      if (event.target.closest('[data-wt-clear]')) change('q', '');
    });
    el.addEventListener('input', event => {
      if (event.target.closest('.wt-page')) change('q', event.target.value, true);
    });
  }

  function render(el, context) {
    listen(el);
    if (context.route.params.get('view') === 'table') WikiCatalog.render(el, context, {extra: viewToggles('table')});
    else renderTrees(el, context);
  }

  globalThis.document?.addEventListener('click', event => {
    const button = /** @type {HTMLElement} */ (/** @type {HTMLElement} */ (event.target).closest('.wt-mini [data-wt-as]'));
    if (!button) return;
    const box = /** @type {HTMLElement} */ (button.closest('.wt-mini'));
    box.outerHTML = miniHtml(box.dataset.wtId, button.dataset.wtAs);
  });

  Wiki?.register('category:tradition', render);
  export const WikiTraditions = {mini, shown, types, board};
