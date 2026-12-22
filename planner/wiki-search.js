// Encyclopedia search: the index, the ranking, the grouped dropdown under the field in the top
// strip and its keyboard handling. Nothing here reads the open build.
import { RichText } from './richtext.js';
import { Wiki } from './wiki.js';

  // How a name can match, best first. A match found only after correcting a typo ranks TYPO lower.
  const [EXACT, PREFIX, WORD, PART, ALIAS, ALIAS_PREFIX, ALIAS_PART, LETTERS, EFFECT, TEXT, TYPO] = [0,1,2,3,4,5,6,7,8,9,10];
  const PER_GROUP = 3;
  // Id words that name the side of the game an entry belongs to, for entries that share a name.
  const SIDES = {hive: 'Hive Mind', machine: 'Machine Intelligence', robot: 'Robot', corporate: 'Corporate', megacorp: 'Corporate',
    lithoid: 'Lithoid', infernal: 'Infernal', wilderness: 'Wilderness', gestalt: 'Gestalt', drone: 'Gestalt',
    primitive: 'Primitive', primplayer: 'Primitive', nomad: 'Nomadic', nomadic: 'Nomadic', overlord: 'Overlord', fe: 'Fallen Empire'};
  const TYPES = {standard: 'Standard', corporate: 'Corporate', hive: 'Hive Mind', machine: 'Machine Intelligence'};
  const idWords = id => id.toLowerCase().split(/[_:-]+/);
  const unique = (list, joiner = ', ') => [...new Set(list.filter(Boolean))].join(joiner);
  // Words players type for an entry that the glossary has no alias for.
  const EXTRA_ALIASES = {auth_machine_intelligence: ['Robot'], civic_slaver_guilds: ['Slavery'], origin_imperial_vassal: ['Vassal']};
  // The game names some families of civics in a concept that lists them ("Genocidal Civics
  // consist of"): each listed civic answers to that name too.
  function familyAliases(entries, terms) {
    const named = new Map();
    for (const [id, entry] of Object.entries(entries)) {
      if (entry.kind === 'civic' || entry.kind === 'origin') named.set(entry.name, [...named.get(entry.name) || [], id]);
    }
    const found = new Map();
    for (const term of Object.values(terms)) {
      const list = String(term.desc || '').match(/^.+ Civics consist of:?\n((?:- .*\n?)+)/);
      if (!list) continue;
      for (const line of list[1].split('\n')) {
        for (const id of named.get(RichText.plain(line).replace(/^- /, '').trim()) || []) {
          found.set(id, [...found.get(id) || [], term.name]);
        }
      }
    }
    return found;
  }
  const TOKEN = /⟦(\?)?([^|⟦⟧]*?)(?:\|([^⟦⟧]*))?⟧/g;

  const normalize = text => String(text ?? '').normalize('NFKD').toLowerCase()
    .replace(/[\p{M}'’]+/gu, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();

  // The normalized text with, for each of its characters, the position it came from.
  function mapped(text) {
    let norm = '';
    const at = [];
    for (let i = 0; i < text.length; i++) {
      for (const c of text[i].normalize('NFKD').toLowerCase()) {
        if (/[\p{L}\p{N}]/u.test(c)) { norm += c; at.push(i); }
        else if (!/[\p{M}'’]/u.test(c) && norm && !norm.endsWith(' ')) { norm += ' '; at.push(i); }
      }
    }
    return {norm, at};
  }

  // Edits between two words, a swap of neighbours counting as one; anything over `max` is max + 1.
  function distance(a, b, max) {
    if (Math.abs(a.length - b.length) > max) return max + 1;
    let before, row = Array.from({length: b.length + 1}, (_, j) => j);
    for (let i = 1; i <= a.length; i++) {
      const next = [i];
      let low = i;
      for (let j = 1; j <= b.length; j++) {
        let cost = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
        if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) cost = Math.min(cost, before[j - 2] + 1);
        next.push(cost);
        low = Math.min(low, cost);
      }
      if (low > max) return max + 1;
      before = row;
      row = next;
    }
    return Math.min(row[b.length], max + 1);
  }

  // Where the letters of `query` appear in order in `name`, starting at a word and staying close
  // together, as positions in `name`; null when they do not.
  function letters(name, query) {
    const wanted = query.replaceAll(' ', '');
    if (wanted.length < 3) return null;
    for (let start = 0; start < name.length; start++) {
      if (name[start] !== wanted[0] || start && name[start - 1] !== ' ') continue;
      const found = [start];
      for (let i = start + 1; i < name.length && found.length < wanted.length; i++) {
        if (name[i] === wanted[found.length]) found.push(i);
      }
      if (found.length === wanted.length && found.at(-1) - start < wanted.length * 1.5) return found;
    }
    return null;
  }

  // The text lines of an entry, in the order the matching line is picked from: what the entry
  // does first, what it says second.
  function textLines(entry, listed) {
    const split = text => String(text ?? '').split('\n').map(line => RichText.stripBullet(line.trim())).filter(Boolean);
    const effects = [
      ...(listed.summary || []).flatMap(line => split(line.text)),
      ...split(entry.effects),
      ...(entry.triggeredDescs || []).flatMap(tip => split(tip.text)),
      ...Object.values(entry.modifierTips || {}).flatMap(split),
      ...(entry.councilors || []).map(councilor => councilor.name).filter(Boolean)
    ];
    const prose = split(entry.desc).flatMap(line => line.split(/(?<=[.!?])\s+(?=[\p{Lu}⟦])/u));
    return {effects: [...new Set(effects)], prose: [...new Set(prose)].filter(line => !effects.includes(line))};
  }

  // Builds the searchable index of every Encyclopedia entry.
  function index(data, glossary) {
    const {categories, entries} = data.wiki;
    const rail = new Map([...categories].sort((a, b) => a.order - b.order).map((c, i) => [c.kind, {...c, at: i}]));
    const vocabulary = new Set();
    const docs = [];
    const families = familyAliases(data.entries, glossary.terms);
    for (const [id, listed] of Object.entries(entries)) {
      const entry = data.entries[id] || glossary.terms[id];
      if (!entry || !rail.has(listed.kind)) continue;
      const name = normalize(entry.name);
      const aliases = [...(glossary.aliases[id] || []), ...(EXTRA_ALIASES[id] || []), ...(families.get(id) || [])]
        .map(normalize).filter(a => a && a !== name);
      const {effects, prose} = textLines(entry, listed);
      const hay = lines => ` ${lines.map(line => normalize(RichText.plain(line))).join(' \n ')} `;
      const doc = {id, kind: listed.kind, title: entry.name, name, aliases, lines: [...effects, ...prose],
        effects: hay(effects), all: hay([entry.name, ...effects, ...prose])};
      for (const word of [doc.all, ...aliases].join(' ').split(/\s+/)) if (word) vocabulary.add(word);
      docs.push(doc);
    }
    const words = [...vocabulary];

    function tier(doc, query, parts) {
      const {name} = doc;
      if (name === query) return EXACT;
      if (name.startsWith(query)) return PREFIX;
      const spaced = ` ${name}`;
      if (parts.every(part => spaced.includes(` ${part}`))) return WORD;
      if (name.includes(query)) return PART;
      let best = Infinity;
      for (const alias of doc.aliases) {
        if (alias === query) return ALIAS;
        if (alias.startsWith(query)) best = ALIAS_PREFIX;
        else if (alias.includes(query)) best = Math.min(best, ALIAS_PART);
      }
      if (best < Infinity) return best;
      if (letters(name, query)) return LETTERS;
      if (parts.every(part => doc.effects.includes(` ${part}`))) return EFFECT;
      if (parts.every(part => doc.all.includes(` ${part}`))) return TEXT;
      return -1;
    }

    // Spellings to try when a word of the query appears nowhere: the closest words of the index.
    function corrections(parts) {
      let queries = [[]], cost = 0;
      for (const part of parts) {
        let options = [part];
        const max = part.length > 6 ? 2 : part.length > 3 ? 1 : 0;
        if (max && !words.some(word => word.includes(part))) {
          let best = max + 1;
          for (const word of words) {
            const d = distance(part, word, max);
            if (d > max || d > best) continue;
            if (d < best) { best = d; options = []; }
            options.push(word);
          }
          if (best <= max) cost += best;
        }
        queries = queries.flatMap(done => options.slice(0, 4).map(option => [...done, option])).slice(0, 8);
      }
      return cost ? {cost, queries} : null;
    }

    // Every matching entry, best first. `terms` are the words to mark in the result.
    function rank(text, kind) {
      const query = normalize(text);
      if (!query) return [];
      const parts = query.split(' ');
      const pool = kind ? docs.filter(doc => doc.kind === kind) : docs;
      const found = new Map();
      for (const doc of pool) {
        const at = tier(doc, query, parts);
        if (at >= 0) found.set(doc, {doc, tier: at, query, terms: parts});
      }
      const fix = corrections(parts);
      if (fix) {
        for (const terms of fix.queries) {
          const corrected = terms.join(' ');
          for (const doc of pool) {
            const at = tier(doc, corrected, terms);
            const score = TYPO * fix.cost + at;
            if (at >= 0 && !(found.get(doc)?.tier <= score)) found.set(doc, {doc, tier: score, query: corrected, terms});
          }
        }
      }
      return [...found.values()].sort((a, b) => a.tier - b.tier
        || a.doc.name.length - b.doc.name.length
        || a.doc.title.localeCompare(b.doc.title)
        // Of two entries with one name, the plain one has the shorter id.
        || a.doc.id.length - b.doc.id.length
        || (a.doc.id < b.doc.id ? -1 : 1));
    }

    // What tells entries with one name apart: the first facet that differs between all of them,
    // else the words of their ids that they don't share.
    const facets = [
      id => unique(idWords(id).map(word => SIDES[word])),
      id => unique((data.wiki.entries[id]?.types || []).map(type => TYPES[type])),
      id => data.wiki.entries[id]?.source?.mod || '',
      id => (data.traditionCategories || []).find(tree => tree.id === data.wiki.entries[id]?.tree)?.name || '',
      id => data.wiki.entries[id]?.tierLabel || data.wiki.entries[id]?.category || ''
    ];
    function apart(hits) {
      const named = Map.groupBy(hits, hit => hit.name);
      for (const same of named.values()) {
        if (same.length < 2) continue;
        const ids = same.map(hit => hit.id);
        const facet = facets.find(of => new Set(ids.map(of)).size === ids.length);
        const shared = idWords(ids[0]).filter(word => ids.every(id => idWords(id).includes(word)));
        same.forEach(hit => {
          const own = idWords(hit.id).filter(word => !shared.includes(word))
            .map(word => SIDES[word] || word.replace(/^./, c => c.toUpperCase()));
          const which = facet ? facet(hit.id) : unique(own, ' ');
          if (which) hit.which = which;
        });
      }
      return hits;
    }

    // The hits by category: the category with the best hit first, ties in rail order.
    function groups(text) {
      const byKind = new Map();
      for (const hit of rank(text)) {
        if (!byKind.has(hit.doc.kind)) byKind.set(hit.doc.kind, []);
        byKind.get(hit.doc.kind).push(hit);
      }
      return [...byKind]
        .sort(([a, x], [b, y]) => x[0].tier - y[0].tier || rail.get(a).at - rail.get(b).at)
        .map(([kind, hits]) => ({kind, name: rail.get(kind).name, total: hits.length,
          hits: apart(hits.slice(0, PER_GROUP).map(hit => ({id: hit.doc.id, name: hit.doc.title, line: line(hit), terms: hit.terms, query: hit.query})))}));
    }

    // The line of text that matched: one holding the whole query, else the most of its words.
    // A match on the name alone shows what the entry does.
    function line({doc, query, terms}) {
      let best = doc.lines[0] || '', most = 0;
      for (const text of doc.lines) {
        const hay = ` ${normalize(RichText.plain(text))}`;
        if (hay.includes(` ${query}`)) return text;
        const hits = terms.filter(term => hay.includes(` ${term}`)).length;
        if (hits > most) { best = text; most = hits; }
      }
      return best;
    }

    const byId = new Map(docs.map(doc => [doc.id, doc]));
    const entry = id => {
      const doc = byId.get(id);
      return doc && {id, kind: doc.kind, name: doc.title, line: doc.lines[0] || '', terms: [], query: ''};
    };
    // The query and, when a word of it appears nowhere, the closest spellings of the index.
    function spellings(text) {
      const query = normalize(text);
      if (!query) return [];
      return [query, ...corrections(query.split(' '))?.queries.map(words => words.join(' ')) || []];
    }
    return {rank, groups, entry, apart, spellings};
  }

  // Positions of `text` to mark for a query: the whole phrase, else each of its words.
  function marks(text, query, terms) {
    if (!query) return [];
    const {norm, at} = mapped(text);
    const spaced = ` ${norm}`;
    const ranges = [];
    const add = term => {
      let from = spaced.indexOf(` ${term}`);
      if (from < 0) from = norm.indexOf(term);
      if (from >= 0) ranges.push([at[from], at[from + term.length - 1] + 1]);
      return from >= 0;
    };
    if (!add(query)) terms.forEach(add);
    return ranges.sort((a, b) => a[0] - b[0]);
  }

  // The same for a name, which can also match by letters spread over it.
  function nameMarks(name, query, terms) {
    const ranges = marks(name, query, terms);
    if (ranges.length || !query) return ranges;
    const {norm, at} = mapped(name);
    return (letters(norm, query) || []).map(i => [at[i], at[i] + 1]);
  }

  let built = null;
  const current = () => built ||= index(DATA, globalThis.GLOSSARY || {terms: {}, aliases: {}});

  // Ids of one category that match a filter query, or null when the query filters nothing.
  const matches = (query, kind) => normalize(query) ? current().rank(query, kind).map(hit => hit.doc.id) : null;

  const spellings = query => current().spellings(query);

  export const WikiSearch = {index, matches, spellings};

  const {escape} = RichText;
  const count = new Intl.NumberFormat('en').format;
  const recentKey = 'eac.wiki.recent';
  const RECENT = 8;

  function recent() {
    try { return JSON.parse(localStorage.getItem(recentKey)) || []; }
    catch { return []; }
  }
  function visit(id) {
    try { localStorage.setItem(recentKey, JSON.stringify([id, ...recent().filter(other => other !== id)].slice(0, RECENT))); }
    catch { /* Without storage the empty field lists nothing. */ }
  }

  const iconOf = id => DATA.entries[id]?.icon || globalThis.GLOSSARY?.terms?.[id]?.icon || '';

  // Escaped text with the marked ranges in bold and an entry's icon before each of its names.
  function marked(text, ranges, icons = new Map(), from = 0) {
    let html = '', open = false;
    for (let i = from; i < text.length; i++) {
      const bold = ranges.some(([a, b]) => i >= a && i < b);
      const icon = icons.get(i);
      if (open && (!bold || icon)) { html += '</b>'; open = false; }
      if (icon) html += `<img class="wiki-inline-icon" alt="" src="${escape(icon)}">`;
      if (bold && !open) { html += '<b>'; open = true; }
      html += escape(text[i]);
    }
    return html + (open ? '</b>' : '');
  }

  // A token line as plain text with icons, starting near the first match when that lies far in.
  function snippet(raw, query, terms) {
    let text = '', start = 0;
    const icons = new Map();
    for (const match of raw.matchAll(TOKEN)) {
      const [all, guess, a, b] = match;
      text += raw.slice(start, match.index);
      start = match.index + all.length;
      const label = guess ? a : b ?? a;
      const icon = iconOf(guess ? RichText.exact?.(a) : a);
      if (icon) icons.set(text.length, icon);
      text += label;
    }
    text += raw.slice(start);
    const ranges = marks(text, query, terms);
    let from = 0;
    if (ranges.length && ranges[0][0] > 90) from = text.lastIndexOf(' ', ranges[0][0] - 50) + 1;
    return (from ? '…' : '') + marked(text, ranges, icons, from);
  }

  function mount(input, {_api}) {
    const field = input.closest('.wiki-search');
    const hint = field.querySelector('kbd');
    const root = input.closest('#wiki-view');
    const main = input.closest('.wiki-main');
    const view = main.querySelector('.wiki-view');
    const panel = document.createElement('div');
    panel.className = 'wiki-results';
    panel.id = 'wiki-results';
    panel.hidden = true;
    main.append(panel);
    for (const [name, value] of Object.entries({role: 'combobox', 'aria-autocomplete': 'list', 'aria-controls': panel.id, 'aria-expanded': 'false'})) {
      input.setAttribute(name, value);
    }

    let options = [], active = -1, returnTo = null;

    function select(next) {
      options[active]?.classList.remove('is-focus');
      options[active]?.setAttribute('aria-selected', 'false');
      active = next;
      const option = options[active];
      if (!option) return input.removeAttribute('aria-activedescendant');
      option.classList.add('is-focus');
      option.setAttribute('aria-selected', 'true');
      input.setAttribute('aria-activedescendant', option.id);
    }

    function row(hit, kind) {
      return `<a class="wiki-sres" role="option" tabindex="-1" href="${escape(Wiki.href({kind, id: hit.id}))}">
        <span class="wiki-sicon">${iconOf(hit.id) ? `<img alt="" src="${escape(iconOf(hit.id))}">` : ''}</span><span class="nm">${marked(hit.name, nameMarks(hit.name, hit.query, hit.terms))}${hit.which ? `<span class="which">${escape(hit.which)}</span>` : ''}</span><span class="sum">${snippet(hit.line, hit.query, hit.terms)}</span></a>`;
    }

    function group(name, rows, more = '') {
      return `<div class="wiki-sgroup" role="group" aria-label="${escape(name)}"><div class="wiki-shead"><h2>${escape(name)}</h2>${more}</div>${rows}</div>`;
    }

    function markup(query) {
      if (!normalize(query)) {
        const ids = recent();
        if (!ids.length) return '';
        const search = current();
        const rows = search.apart(ids.map(search.entry).filter(Boolean)).map(hit => row(hit, hit.kind)).join('');
        return rows && group('Recent', rows);
      }
      const found = current().groups(query);
      if (!found.length) return `<p class="wiki-snone">No entries match “${escape(query.trim())}”.</p>`;
      return found.map(({kind, name, total, hits}) => group(name, hits.map(hit => row(hit, kind)).join(''),
        total > hits.length ? `<a class="wiki-more" role="option" tabindex="-1" href="${escape(Wiki.href({kind, params: {q: query.trim()}}))}">See all ${count(total)}</a>` : '')).join('');
    }

    function render() {
      const html = markup(input.value);
      panel.innerHTML = html;
      panel.hidden = !html;
      panel.scrollTop = 0;
      panel.setAttribute('role', panel.querySelector('.wiki-sres') ? 'listbox' : 'status');
      panel.setAttribute('aria-label', 'Search results');
      options = [...panel.querySelectorAll('[role="option"]')];
      options.forEach((option, i) => { option.id = `wiki-result-${i}`; });
      input.setAttribute('aria-expanded', String(!panel.hidden));
      hint.textContent = 'Esc';
      active = -1;
      // Enter opens the first entry, not the See all link above it.
      select(options.findIndex(option => option.classList.contains('wiki-sres')));
    }

    function close() {
      panel.hidden = true;
      panel.innerHTML = '';
      options = [];
      active = -1;
      input.setAttribute('aria-expanded', 'false');
      input.removeAttribute('aria-activedescendant');
      hint.textContent = '/';
    }

    // After a result is opened the field empties, so it next offers the recent entries.
    function leave() {
      close();
      input.value = '';
      returnTo = null;
      input.blur();
      view.focus({preventScroll: true});
    }

    input.addEventListener('focus', event => {
      returnTo = event.relatedTarget;
      input.select();
      render();
    });
    input.addEventListener('click', () => { if (panel.hidden) render(); });
    input.addEventListener('blur', close);
    input.addEventListener('input', render);
    input.addEventListener('keydown', event => {
      if (event.isComposing) return;
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        const back = returnTo;
        close();
        input.blur();
        if (back?.isConnected) back.focus({preventScroll: true});
      } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault();
        if (panel.hidden) return render();
        if (!options.length) return;
        const step = event.key === 'ArrowDown' ? 1 : -1;
        select((active + step + options.length) % options.length);
        options[active].scrollIntoView({block: 'nearest'});
      } else if (event.key === 'Enter') {
        event.preventDefault();
        const option = options[active];
        if (!option) return;
        const route = Wiki.parse(option.getAttribute('href'));
        leave();
        Wiki.navigate(route);
      }
    });

    // A press on the panel keeps focus in the field; the shell follows the link that was clicked.
    panel.addEventListener('mousedown', event => event.preventDefault());
    panel.addEventListener('click', event => {
      if (event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      if (/** @type {HTMLElement} */ (event.target).closest('a')) leave();
    });

    document.addEventListener('keydown', event => {
      if (root.hidden || event.defaultPrevented || event.altKey || document.querySelector('dialog[open]')) return;
      const command = (event.ctrlKey || event.metaKey) && !event.shiftKey && event.key.toLowerCase() === 'k';
      const slash = event.key === '/' && !event.ctrlKey && !event.metaKey
        && !/** @type {HTMLElement} */ (event.target).closest?.('input, textarea, select, [contenteditable]');
      if (!command && !slash) return;
      event.preventDefault();
      if (document.activeElement === input) input.select();
      else input.focus();
    });

    // The shell rewrites the breadcrumbs on every route, which is where a visited entry shows.
    new MutationObserver(() => {
      const route = Wiki.route();
      if (route?.id) visit(route.id);
    }).observe(main.querySelector('.wiki-crumbs'), {childList: true});
  }

  Wiki.register('search', mount);
