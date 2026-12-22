// The Encyclopedia's category pages: a filter row and a sortable table that loads 50 rows at a time.
// The filter, sort and query state lives in the route. Nothing here reads the open build.
import { RichText } from './richtext.js';
import { Rules } from './rules.js';
import { Wiki } from './wiki.js';
import { WikiSearch } from './wiki-search.js';

  const PAGE = 50;
  const TYPES = [['standard', 'Standard'], ['corporate', 'Corporate'], ['hive', 'Hive Mind'], ['machine', 'Machine Intelligence'], ['none', 'Not for players']];
  const TYPE_LABEL = Object.fromEntries(TYPES);
  const ALL_TYPES = ['standard', 'corporate', 'hive', 'machine'];
  const SOURCE_LABEL = {base: 'Base game', eac: 'EAC', giga: 'Gigastructures'};
  const count = new Intl.NumberFormat('en').format;
  const compare = new Intl.Collator('en', {numeric: true, sensitivity: 'base'}).compare;
  const escape = text => RichText.escape(text);
  const plain = text => RichText.plain(text);

  const typesOf = row => row.wiki.types?.length ? row.wiki.types : ['none'];
  const isAny = types => ALL_TYPES.every(type => types.includes(type));
  const typeLabel = types => isAny(types) ? 'Any' : types.map(type => TYPE_LABEL[type] || type).join(', ');
  const typeRank = row => TYPES.findIndex(([id]) => id === typesOf(row)[0]);
  const sourceTag = row => row.wiki.tags?.findLast(tag => !(tag in TYPE_LABEL)) || row.wiki.source?.mod || '';
  const sourceLabel = row => SOURCE_LABEL[sourceTag(row)] || row.wiki.source?.mod || '';

  // ---------- Cells ----------
  // The lines the entry page lists as effects: the number behind "+N more".
  function effectCount(entry) {
    const lines = new Set();
    const texts = [entry?.effects, ...(entry?.triggeredDescs || []).map(item => item.text), ...Object.values(entry?.modifierTips || {})];
    for (const text of texts) {
      if (typeof text !== 'string') continue;
      for (const line of text.split('\n')) {
        const item = RichText.stripBullet(line.trim()).trim();
        if (item) lines.add(item);
      }
    }
    return lines.size;
  }

  const DASH = '<span class="wiki-dim">—</span>';
  const more = (row, extra, title, section) => extra > 0
    ? ` <a class="wiki-more" href="${escape(Wiki.href({kind: row.kind, id: row.id, section}))}"${title ? ` title="${escape(title)}"` : ''}>+${count(extra)} more</a>` : '';

  function effectsCell(row) {
    const shown = (row.wiki.summary || []).slice(0, 2);
    if (!shown.length) return DASH;
    const extra = effectCount(row.entry) - shown.length;
    return shown.map((line, i) => `<div>${RichText.inline(line.text, row.id)}${i === shown.length - 1 ? more(row, extra) : ''}</div>`).join('');
  }

  // Lines that only restate the Type column are the entry page's to show.
  const requirementLines = row => Rules.lines(row.id).filter(line => !line.implied);

  function requiresCell(row) {
    const lines = requirementLines(row);
    if (!lines.length) return Rules.lines(row.id).length ? '<span class="wiki-dim" title="Covered by the Type column">—</span>' : DASH;
    const shown = lines.slice(0, 2);
    const full = lines.map(line => plain(line.text)).join('\n');
    const or = ' <span class="wiki-or">or</span> ';
    return `<div title="${escape(full)}">${shown.map((line, i) =>
      `<div>${line.text.split(' or ').map(part => RichText.marked(part, row.id)).join(or)}${i === shown.length - 1 ? more(row, lines.length - shown.length, full, 'requirements') : ''}</div>`).join('')}</div>`;
  }

  // ---------- Columns and facets ----------
  const COLUMNS = {
    effects: {label: 'Effects', width: 'minmax(0, 1.5fr)', cell: effectsCell},
    requires: {label: 'Requires', width: 'minmax(0, 1.1fr)', cell: requiresCell, className: 'wiki-req'},
    type: {
      label: 'Type', width: 'var(--wiki-type)', className: 'wiki-secondary',
      sort: row => typeRank(row), cell: row => escape(typeLabel(typesOf(row)))
    },
    source: {label: 'Source', width: 'var(--wiki-source)', className: 'wiki-dim', sort: sourceLabel, cell: row => escape(sourceLabel(row))}
  };
  const FACETS = {
    type: {label: 'Type', values: typesOf, options: TYPES},
    source: {label: 'Source', values: row => [sourceTag(row)], label_of: sourceLabel, order: ['base', 'eac']}
  };

  const configs = new Map();
  const entryRows = kind => Object.keys(DATA.wiki?.entries || {}).filter(id => DATA.wiki.entries[id].kind === kind);
  function configure(kind) {
    const config = configs.get(kind) || {};
    const category = Wiki.category?.(kind);
    const plural = (category?.name || kind).toLowerCase();
    return {
      noun: config.noun || [plural.replace(/ies$/, 'y').replace(/s$/, ''), plural],
      columns: (config.columns || ['effects', 'requires', 'type', 'source']).map(c => typeof c === 'string' ? {id: c, ...COLUMNS[c]} : c),
      facets: (config.facets || ['type', 'source']).map(f => typeof f === 'string' ? {id: f, ...FACETS[f]} : f),
      sections: config.sections,
      sort: config.sort || {key: 'name', dir: 'asc'},
      rows: config.rows || (() => entryRows(kind))
    };
  }

  function rowsFor(kind, config) {
    return config.rows().map(id => ({
      id, kind,
      name: DATA.entries[id]?.name || GLOSSARY.terms[id]?.name || id,
      entry: DATA.entries[id] || GLOSSARY.terms[id],
      wiki: DATA.wiki.entries[id] || {}
    }));
  }

  // The options a facet offers: those the category has, in the facet's order.
  function options(facet, rows) {
    const found = new Map();
    for (const row of rows) for (const value of facet.values(row)) if (!found.has(value)) found.set(value, facet.label_of?.(row) ?? value);
    if (facet.options) return facet.options.filter(([value]) => found.has(value));
    const first = value => { const at = facet.order?.indexOf(value) ?? -1; return at < 0 ? Infinity : at; };
    return [...found].sort((a, b) => first(a[0]) - first(b[0]) || compare(a[1], b[1]));
  }

  // ---------- State ----------
  function readState(params, config) {
    const sortable = new Set(['name', ...config.columns.filter(c => c.sort).map(c => c.id)]);
    const key = sortable.has(params.get('sort')) ? params.get('sort') : config.sort.key;
    const dir = params.get('dir');
    const facets = {};
    for (const {id} of config.facets) if (params.get(id)) facets[id] = params.get(id);
    return {q: params.get('q') || '', facets, sort: key, dir: dir === 'asc' || dir === 'desc' ? dir : key === config.sort.key ? config.sort.dir : 'asc'};
  }

  // Keeps the parameters that belong to someone else, such as a view switch.
  function writeState(params, state, config) {
    const next = new URLSearchParams(params);
    for (const key of ['q', 'sort', 'dir', ...config.facets.map(f => f.id)]) next.delete(key);
    for (const {id} of config.facets) if (state.facets[id]) next.set(id, state.facets[id]);
    if (state.sort !== config.sort.key || state.dir !== config.sort.dir) {
      next.set('sort', state.sort);
      next.set('dir', state.dir);
    }
    if (state.q) next.set('q', state.q);
    return next;
  }

  // Facets first, then the text matches (a set of ids, or null for no text), then the sort.
  function select(rows, state, config, matches) {
    const active = config.facets.filter(f => state.facets[f.id]);
    const column = config.columns.find(c => c.id === state.sort);
    const sign = state.dir === 'desc' ? -1 : 1;
    const sectionRank = row => {
      const at = config.sections.order.findIndex(([key]) => key === config.sections.of(row));
      return at < 0 ? config.sections.order.length : at;
    };
    const missing = value => value === undefined || value === null || value === '';
    return rows
      .filter(row => active.every(f => f.values(row).includes(state.facets[f.id])) && (!matches || matches.has(row.id)))
      .map(row => ({row, section: config.sections ? sectionRank(row) : 0, value: column ? column.sort(row) : row.name}))
      .sort((a, b) => (a.section - b.section) * (column?.bySection ? sign : 1)
        // A row with no value stays at the end in both directions.
        || Number(missing(a.value)) - Number(missing(b.value))
        || sign * (typeof a.value === 'number' ? a.value - b.value : compare(a.value ?? '', b.value ?? ''))
        || compare(a.row.name, b.row.name))
      .map(item => item.row);
  }

  // ---------- Page ----------
  const matching = (kind, q) => {
    const ids = q.trim() && WikiSearch.matches(q, kind);
    return ids ? new Set(ids) : null;
  };

  const search = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21"/></svg>';

  function skeleton(kind, config, rows, extra) {
    const groups = config.facets.map(facet => {
      const choices = options(facet, rows);
      return `<div class="wiki-facet" role="group" aria-label="${escape(facet.label)}"><span class="wiki-flabel">${escape(facet.label)}</span>${[['', 'All'], ...choices].map(([value, label]) =>
        `<button type="button" class="wiki-toggle" data-facet="${escape(facet.id)}" data-value="${escape(value)}">${escape(label)}</button>`).join('')}</div>`;
    }).join('');
    const [singular] = config.noun;
    const head = [{id: 'name', label: singular[0].toUpperCase() + singular.slice(1), sort: true}, ...config.columns];
    const template = ['var(--wiki-name)', ...config.columns.map(c => c.width || 'minmax(0, 1fr)')].join(' ');
    return `<div class="wiki-catalog" data-kind="${escape(kind)}" style="--wiki-columns:${escape(template)}">
      <div class="wiki-filters" role="group" aria-label="Filter ${escape(config.noun[1])}">
        <label class="wiki-filter">${search}<input type="search" placeholder="Filter ${escape(config.noun[1])}" aria-label="Filter ${escape(config.noun[1])}" autocomplete="off"></label>
        ${groups}${extra || ''}<span class="wiki-result" aria-live="polite"></span>
      </div>
      <div role="table" aria-label="${escape(Wiki.category(kind)?.name || kind)}">
        <div class="wiki-thead" role="row">${head.map(c => `<div class="wiki-th${c.num ? ' wiki-num' : ''}" role="columnheader" data-column="${escape(c.id)}">${c.sort
          ? `<button type="button" data-sort="${escape(c.id)}">${escape(c.label)}<span class="wiki-arrow" aria-hidden="true"></span></button>` : escape(c.label)}</div>`).join('')}</div>
        <div class="wiki-tbody" role="rowgroup"></div>
      </div>
    </div>`;
  }

  function rowHtml(row, config) {
    const flavor = plain(row.entry?.desc || '').split('\n')[0];
    return `<div class="wiki-row" role="row" data-id="${escape(row.id)}">
      <div class="wiki-name" role="cell"><span class="wiki-picture">${RichText.icon(row.id)}</span><a href="${escape(Wiki.href({kind: row.kind, id: row.id}))}"${flavor ? ` title="${escape(flavor)}"` : ''}>${escape(row.name)}</a></div>
      ${config.columns.map(c => `<div class="${[c.className, c.num && 'wiki-num'].filter(Boolean).join(' ')}" role="cell">${c.cell(row)}</div>`).join('')}
    </div>`;
  }

  // What each mounted table still has to show.
  const tables = new WeakMap();

  function addPage(table) {
    const {shown, rows, config, body} = tables.get(table);
    const page = rows.slice(shown, shown + PAGE);
    let previous = config.sections && shown ? config.sections.of(rows[shown - 1]) : undefined;
    body.insertAdjacentHTML('beforeend', page.map(row => {
      let heading = '';
      if (config.sections && config.sections.of(row) !== previous) {
        previous = config.sections.of(row);
        const label = config.sections.order.find(([key]) => key === previous)?.[1] ?? previous;
        heading = `<div class="wiki-section" role="row"><h2 role="cell">${escape(label)}</h2></div>`;
      }
      return heading + rowHtml(row, config);
    }).join(''));
    tables.get(table).shown += page.length;
  }

  // Loads rows until the table reaches past `bottom`, a scroll offset plus the view's height.
  function fill(el, table, bottom) {
    const state = tables.get(table);
    while (state.shown < state.rows.length && el.scrollHeight <= bottom) addPage(table);
  }

  const watched = new WeakSet();
  function watch(el) {
    if (watched.has(el)) return;
    watched.add(el);
    el.addEventListener('scroll', () => {
      const table = el.querySelector(':scope > .wiki-catalog');
      if (table && tables.has(table)) fill(el, table, el.scrollTop + el.clientHeight * 2);
    }, {passive: true});
  }

  function bind(table) {
    const current = () => tables.get(table);
    const go = (change, method = 'navigate') => {
      const {kind, config, state, params} = current();
      Wiki[method]({kind, params: writeState(params, {...state, ...change}, config)});
    };
    table.addEventListener('click', event => {
      const toggle = event.target.closest('[data-facet]');
      if (toggle) return go({facets: {...current().state.facets, [toggle.dataset.facet]: toggle.dataset.value}});
      const sort = event.target.closest('[data-sort]');
      if (sort) {
        const {state} = current();
        return go({sort: sort.dataset.sort, dir: state.sort === sort.dataset.sort && state.dir === 'asc' ? 'desc' : 'asc'});
      }
      if (event.target.closest('.wiki-clear')) return go({q: '', facets: {}});
      const row = event.target.closest('.wiki-row');
      // Links and terms inside a row open their own targets; selecting text opens nothing.
      if (row && !event.target.closest('a, button') && !String(getSelection())) Wiki.navigate({kind: current().kind, id: row.dataset.id});
    });
    table.querySelector('.wiki-filter input').addEventListener('input', event => go({q: event.target.value}, 'replace'));
  }

  // Renders a category table into `el`, reusing the one already there so typing keeps its focus.
  // `extra` is HTML for the filter row, before the result count.
  function render(el, {route}, {extra = ''} = {}) {
    const kind = route.kind;
    const config = configure(kind);
    let table = el.querySelector(':scope > .wiki-catalog');
    if (!table || table.dataset.kind !== kind || tables.get(table)?.extra !== extra) {
      const rows = rowsFor(kind, config);
      el.innerHTML = skeleton(kind, config, rows, extra);
      table = el.firstElementChild;
      tables.set(table, {kind, extra, all: rows});
      bind(table);
      watch(el);
    }
    const state = readState(route.params, config);
    const view = tables.get(table);
    const body = table.querySelector('.wiki-tbody');
    Object.assign(view, {config, state, params: route.params, body, shown: 0, rows: select(view.all, state, config, matching(kind, state.q))});

    const input = table.querySelector('.wiki-filter input');
    if (input.value !== state.q) input.value = state.q;
    for (const toggle of table.querySelectorAll('[data-facet]')) toggle.setAttribute('aria-pressed', (state.facets[toggle.dataset.facet] || '') === toggle.dataset.value);
    for (const head of table.querySelectorAll('[data-column]')) {
      const sorted = head.dataset.column === state.sort;
      if (sorted) head.setAttribute('aria-sort', state.dir === 'desc' ? 'descending' : 'ascending');
      else head.removeAttribute('aria-sort');
      const arrow = head.querySelector('.wiki-arrow');
      if (arrow) arrow.textContent = sorted ? state.dir === 'desc' ? '▼' : '▲' : '';
    }
    table.querySelector('.wiki-result').textContent = `${count(view.rows.length)} ${config.noun[view.rows.length === 1 ? 0 : 1]}`;

    body.innerHTML = view.rows.length ? ''
      : `<p class="wiki-empty">No ${escape(config.noun[1])} match. <button type="button" class="wiki-toggle wiki-clear">Clear filters</button></p>`;
    if (!view.rows.length) return;
    addPage(table);
    // Back and Forward return to a scroll position, which needs its rows first.
    fill(el, table, (history.state?.wiki?.scroll || 0) + el.clientHeight);
  }

  export const WikiCatalog = {
    // Sets one category's noun, columns, facets, sections, rows or default sort.
    /** @param {string} kind @param {Record<string, any>} config */
    kind: (kind, config) => configs.set(kind, config),
    render, configure, readState, writeState, select, rowsFor, effectCount, cells: {effects: effectsCell, requires: requiresCell}
  };
  Wiki?.register('category', render);
