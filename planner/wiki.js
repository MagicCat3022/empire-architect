// The Encyclopedia shell: hash routes, history, the category rail, the top strip and breadcrumbs.
// Views register themselves and render into the content area; none of them reads the open build.
import { RichText } from './richtext.js';

  const PREFIX = '#/wiki';
  const storeKey = 'eac.wiki';
  const maxKey = 'eac.wiki.depth';
  const escape = RichText.escape;
  const count = new Intl.NumberFormat('en').format;
  const GROUPS = [['empire', 'Empire'], ['world', 'World'], ['reference', 'Reference']];
  // Variant entries belong to the category of the thing they vary.
  const BASE_KIND = {variant: 'job', authority_variant: 'government', tradition_variant: 'tradition'};

  const categories = () => DATA.wiki?.categories || [];
  const category = kind => categories().find(c => c.kind === kind);
  const entryName = id => DATA.entries[id]?.name || GLOSSARY.terms[id]?.name || id;

  function categoryOf(id) {
    const kind = DATA.entries[id]?.kind || GLOSSARY.terms[id]?.kind;
    const listed = DATA.wiki?.entries?.[id]?.kind;
    return listed || (category(kind) ? kind : BASE_KIND[kind]) || '';
  }

  // A route is {kind, id, section, params}; a missing kind means the category viewed last.
  function parse(hash) {
    if (hash !== PREFIX && !hash.startsWith(`${PREFIX}/`) && !hash.startsWith(`${PREFIX}?`)) return null;
    const [path, query = ''] = hash.slice(PREFIX.length).split(/\?(.*)/s);
    const [kind = '', id = '', section = ''] = path.split('/').slice(1).map(decodeURIComponent);
    return {kind, id, section, params: new URLSearchParams(query)};
  }

  // Ids such as resource:unity stay readable; only characters that end a path segment are encoded.
  const segment = text => String(text).replace(/[%/?#\s]/g, encodeURIComponent);
  /** @param {{kind?: string, id?: string, section?: string, params?: URLSearchParams|string|Record<string, string>}} [route] */
  function href({kind = '', id = '', section = '', params} = {}) {
    const path = [kind, id, id && section].filter(Boolean).map(part => `/${segment(part)}`).join('');
    const query = String(new URLSearchParams(params || ''));
    return PREFIX + path + (query ? `?${query}` : '');
  }

  const views = new Map();
  let root, api, rail, crumbs, view, search, back, forward;
  let visible = false;
  // Until the first show or hide, the page is still loading, and a route replaces the entry it
  // loaded on instead of adding one behind the Back button.
  let fresh = true;
  let rendered = '';
  let current = null;

  function stored() {
    try { return JSON.parse(localStorage.getItem(storeKey)) || {}; }
    catch { return {}; }
  }
  function remember(record) {
    try { localStorage.setItem(storeKey, JSON.stringify({...stored(), ...record})); }
    catch { /* Without storage the Encyclopedia opens on Civics. */ }
  }
  const lastKind = () => category(stored().kind) ? stored().kind : 'civic';

  // Fills in the category of a route: from its entry, from the last visit, or Civics.
  function complete(route) {
    const kind = category(route.kind) ? route.kind : route.id && categoryOf(route.id) || lastKind();
    return {section: '', ...route, id: route.id || '', kind, params: new URLSearchParams(route.params || '')};
  }

  // Each wiki history entry knows its depth, so Back stays inside the Encyclopedia and Forward
  // is live only when there is a newer wiki entry.
  let at = 0;
  const depth = () => history.state?.wiki?.depth || 0;
  const maxDepth = () => {
    try { return +sessionStorage.getItem(maxKey) || 0; }
    catch { return 0; }
  };
  function write(method, url, state) {
    history[method]({wiki: state}, '', url);
    at = state.depth;
    if (method !== 'pushState') return;
    try { sessionStorage.setItem(maxKey, state.depth); }
    catch { /* Without storage Forward stays disabled after a reload. */ }
  }
  function saveScroll() {
    if (visible && history.state?.wiki) write('replaceState', location.href, {depth: depth(), scroll: view.scrollTop});
  }

  function navigate(route) {
    const target = href(complete(route));
    if (target === location.hash) return render();
    saveScroll();
    write('pushState', target, {depth: visible ? depth() + 1 : 0, scroll: 0});
    render();
  }

  // Changes the current history entry, for state that should not get its own step, such as
  // each keystroke in a filter field.
  function replace(route) {
    write('replaceState', href(complete(route)), {depth: depth(), scroll: view.scrollTop});
    render();
  }

  function renderRail() {
    rail.innerHTML = GROUPS.map(([group, label]) => {
      const rows = categories().filter(c => c.group === group).sort((a, b) => a.order - b.order);
      if (!rows.length) return '';
      return `<div class="wiki-group"><h2>${label}</h2>${rows.map(c => `<a class="wiki-link" data-kind="${escape(c.kind)}" href="${escape(href({kind: c.kind}))}">
        <span class="wiki-icon">${c.icon ? `<img src="${escape(c.icon)}" alt="">` : ''}</span><span>${escape(c.name)}</span><span class="wiki-count">${count(c.count)}</span></a>`).join('')}</div>`;
    }).join('');
  }

  function renderStrip(route) {
    const c = category(route.kind);
    const name = escape(c?.name || '');
    crumbs.innerHTML = route.id
      ? `<a href="${escape(href({kind: route.kind}))}">${name}</a><span class="sep" aria-hidden="true">›</span><span class="here" aria-current="page">${escape(entryName(route.id))}</span>`
      : `<span class="here" aria-current="page">${name}</span>`;
    back.disabled = !depth();
    forward.disabled = depth() >= maxDepth();
    for (const link of rail.querySelectorAll('.wiki-link')) {
      if (link.dataset.kind === route.kind) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    }
  }

  // Stands in until the category and entry views are registered.
  function placeholder(el, {route}) {
    const name = route.id ? entryName(route.id) : category(route.kind)?.name || '';
    el.innerHTML = `<p class="wiki-empty">The ${escape(name)} page is not built yet.</p>`;
  }

  function render() {
    const parsed = parse(location.hash);
    if (!parsed) return;
    current = complete(parsed);
    const target = href(current);
    // `#/wiki` and a route with an unknown category are rewritten to the page they show.
    if (target !== location.hash) write('replaceState', target, {depth: depth(), scroll: 0});
    renderStrip(current);
    if (rendered === target) return;
    rendered = target;
    remember({kind: current.kind, route: target});
    const type = current.id ? 'entry' : 'category';
    (views.get(`${type}:${current.kind}`) || views.get(type) || placeholder)(view, context());
    view.scrollTop = history.state?.wiki?.scroll || 0;
  }

  const context = () => ({route: current, category: category(current.kind), api});

  function show(route) {
    const fromHash = parse(location.hash);
    const target = href(complete(route || fromHash || parse(stored().route || '') || {}));
    if (!visible) {
      visible = true;
      root.hidden = false;
      rendered = '';
      // A route already in the address bar keeps its history entry.
      const method = fresh || fromHash && !route ? 'replaceState' : 'pushState';
      if (!history.state?.wiki || target !== location.hash) write(method, target, {depth: 0, scroll: 0});
      else at = depth();
      fresh = false;
    } else if (route && target !== location.hash) return navigate(route);
    render();
  }

  function hide() {
    fresh = false;
    if (!visible) return;
    visible = false;
    root.hidden = true;
    // A copied address starts in the Planner again; the Encyclopedia remembers its own route.
    if (parse(location.hash)) history.replaceState(null, '', location.pathname + location.search);
  }

  function mount(element, hooks) {
    root = element;
    api = hooks;
    // Back, forward and a typed address. The planner handles the steps into and out of the view.
    window.addEventListener('popstate', () => {
      if (!visible || !parse(location.hash)) return;
      if (history.state?.wiki) at = depth();
      else {
        // A typed address is a new step: it drops the entries ahead of the one it left.
        write('replaceState', location.href, {depth: at + 1, scroll: 0});
        try { sessionStorage.setItem(maxKey, String(at)); }
        catch { /* Forward stays disabled. */ }
      }
      render();
    });
    root.innerHTML = `<aside class="wiki-rail"><nav aria-label="Categories"></nav></aside>
      <div class="wiki-main">
        <div class="wiki-strip">
          <button type="button" class="wiki-history" data-step="-1" aria-label="Back">←</button>
          <button type="button" class="wiki-history" data-step="1" aria-label="Forward">→</button>
          <nav class="wiki-crumbs" aria-label="Breadcrumb"></nav>
          <label class="wiki-search"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21"/></svg>
            <input type="search" placeholder="Search by name or effect" aria-label="Search the encyclopedia" autocomplete="off"><kbd>/</kbd></label>
        </div>
        <div class="wiki-view" tabindex="-1"></div>
      </div>`;
    rail = root.querySelector('.wiki-rail nav');
    crumbs = root.querySelector('.wiki-crumbs');
    view = root.querySelector('.wiki-view');
    search = root.querySelector('.wiki-search input');
    [back, forward] = root.querySelectorAll('.wiki-history');
    renderRail();
    views.get('search')?.(search, {api});
    root.addEventListener('click', event => {
      const step = event.target.closest('.wiki-history');
      if (step) return history.go(+step.dataset.step);
      const link = event.target.closest(`a[href^="${PREFIX}"]`);
      if (!link || event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      navigate(parse(link.getAttribute('href')));
    });
    let scrolled;
    view.addEventListener('scroll', () => {
      clearTimeout(scrolled);
      scrolled = setTimeout(saveScroll, 120);
    }, {passive: true});
  }

  export const Wiki = {
    mount, show, hide, navigate, replace, parse, href, categoryOf, category, categories,
    open: id => navigate({kind: categoryOf(id), id}),
    route: () => current,
    // 'category' and 'entry' render (element, {route, category, api}); 'category:<kind>' and
    // 'entry:<kind>' take precedence for one kind; 'search' receives (input, {api}) once.
    register: (name, render) => views.set(name, render)
  };
