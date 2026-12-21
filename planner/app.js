(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  if (!globalThis.DATA) {
    for (const selector of ['#nav', '#build', '#inspector', '.menu-wrap', '.mobile-bar']) {
      const el = document.querySelector(selector);
      if (el) el.style.display = 'none';
    }
    $('workspace').style.gridTemplateColumns = 'minmax(0, 1fr)';
    $('stage-body').innerHTML = `<div class="empty-state" style="width:100%;max-width:36rem;padding:1.5rem 1rem">
      <h2>The game data has not been built yet</h2>
      <p>Open Empire Architect from the Start menu, or ask whoever runs this page to rebuild the game data.</p>
      <button onclick="location.reload()">Try again</button>
    </div>`;
    return;
  }

  const {relations, limits} = DATA;
  const entries = {...DATA.entries};
  const {terms, aliases} = globalThis.GLOSSARY || {terms:{},aliases:{}};
  for (const [id, term] of Object.entries(terms)) entries[id] = {...term,id,script:[]};
  const connections = Connections(DATA);
  const {links, targets, modifiers, conditional, matches} = connections;
  const finder = Finder(DATA, connections);
  const jobAliases = Economy.aliases();
  const baseJob = id => jobAliases.get(id)?.job || (entries[id]?.kind === 'variant' ? entries[id].base : id);
  const catalog = Object.values(entries).filter(e=>!jobAliases.has(e.id) && !e.glossaryOnly).sort((a,b) => a.name.localeCompare(b.name));
  // Event and NPC choices are searchable in the encyclopedia.
  const creationOptions = catalog.filter(e => {
    if (!['authority','origin','civic'].includes(e.kind)) return false;
    for (const [key,,block] of e.script) {
      if ((key!=='playable' && key!=='potential') || !Array.isArray(block)) continue;
      for (const [gate,,value] of block) {
        if (gate==='always' && value==='no') return false;
        if (!Array.isArray(value) || value.length!==1 || value[0][0]!=='value') continue;
        const required = value[0][2];
        if (gate==='country_type' && required!=='default') return false;
        // Some event civics require the empire to already have that civic.
        if (gate==='civics' && required===e.id) return false;
      }
    }
    return true;
  });
  // Pre-index civic relations & jobs targeted by civics for fast job-synergy search/filtering
  const civicRelations = new Map();
  for (const r of relations) {
    if (!r.civic) continue;
    if (!civicRelations.has(r.civic)) civicRelations.set(r.civic, []);
    civicRelations.get(r.civic).push(r);
  }
  const playableCivics = new Set(creationOptions.filter(e => e.kind === 'civic').map(e => e.id));
  const SUBJECT_KINDS = {job: 'Job', stratum: 'Pop group', resource: 'Resource', topic: 'Topic'};
  const FINDER_EFFECTS = [
    ['jobs', 'Adds jobs', 'The civic adds these jobs, directly or through a building.'],
    ['boost', 'Boosts', 'The civic raises output, job efficiency or another stat.'],
    ['via', 'Through new jobs', 'The civic adds a job, and that job improves what you searched for.'],
    ['change', 'Changes jobs', 'The civic swaps a job for a variant or changes who works it.'],
    ['penalty', 'Drawbacks', 'The civic lowers output, raises upkeep or removes jobs.'],
  ];
  const EFFECT_WEIGHT = {jobs: 3, boost: 2, via: 2, change: 1, penalty: 0};
  function subjectLabel(key) {
    const {kind, id, label} = finder.subjects.get(key);
    if (label) return label;
    return entries[kind === 'resource' ? `resource:${id}` : id]?.name || pretty(id);
  }
  // Job subjects that share a name get their variant context in front, such as Elite Enforcer.
  function subjectLabels(keys) {
    const groups = new Map();
    for (const key of keys) {
      const name = subjectLabel(key);
      if (!groups.has(name)) groups.set(name, []);
      groups.get(name).push(key);
    }
    const labels = new Map();
    for (const [name, group] of groups) {
      const jobs = group.map(key => finder.subjects.get(key)).every(s => s.kind === 'job' && entries[s.id])
        ? jobLabels(group.map(key => entries[finder.subjects.get(key).id])) : [];
      group.forEach((key, i) => labels.set(key, group.length > 1 && jobs[i] && jobs[i] !== 'Standard' ? `${jobs[i]} ${name}` : name));
    }
    return labels;
  }
  // Other names a player may type for a job subject: Angler finds Farmer, Noble finds Politician.
  const subjectAliases = new Map();
  for (const e of Object.values(entries)) {
    if (e.kind !== 'variant' && !jobAliases.has(e.id)) continue;
    const key = `job:${baseJob(e.id)}`;
    if (!finder.subjects.has(key) || e.name === subjectLabel(key)) continue;
    if (!subjectAliases.has(key)) subjectAliases.set(key, new Set());
    subjectAliases.get(key).add(e.name);
  }
  const labels = {
    civic:'Civics', ethic:'Ethics', authority:'Authorities', origin:'Origins',
    job:'Jobs', variant:'Job variants', building:'Buildings', tradition:'Traditions',
    technology:'Technologies', policy:'Policies', decision:'Decisions', edict:'Edicts',
    resource:'Resources', concept:'Concepts', government:'Governments', authority_variant:'Authority variants',
    tradition_variant:'Tradition variants'
  };
  const fields = {
    civic:'civics', ethic:'ethics', authority:'authority', origin:'origin',
    job:'jobs', building:'buildings', tradition:'traditions', technology:'technologies'
  };
  const empire = ['civic','ethic','authority','origin'];
  const planet = ['job','building','technology','tradition'];

  // Exact 6-axis Stellaris Ethics & Civics Classic clock-face wheel (0° = 12 o'clock)
  const WHEEL_SPOKES = [
    { angle: 0,   normal: 'ethic_egalitarian',  fanatic: 'ethic_fanatic_egalitarian',  axis: 'col' },
    { angle: 30,  normal: 'ethic_militarist',   fanatic: 'ethic_fanatic_militarist',   axis: 'mil' },
    { angle: 60,  normal: 'ethic_xenophobe',    fanatic: 'ethic_fanatic_xenophobe',    axis: 'xen' },
    { angle: 90,  normal: 'ethic_capitalism',   fanatic: 'ethic_fanatic_capitalism',   axis: 'soc' },
    { angle: 120, normal: 'ethic_materialist',  fanatic: 'ethic_fanatic_materialist',  axis: 'spi' },
    { angle: 150, normal: 'ethic_industrial',   fanatic: 'ethic_fanatic_industrial',   axis: 'grn' },
    { angle: 180, normal: 'ethic_authoritarian',fanatic: 'ethic_fanatic_authoritarian',axis: 'col' },
    { angle: 210, normal: 'ethic_pacifist',     fanatic: 'ethic_fanatic_pacifist',     axis: 'mil' },
    { angle: 240, normal: 'ethic_xenophile',    fanatic: 'ethic_fanatic_xenophile',    axis: 'xen' },
    { angle: 270, normal: 'ethic_socialism',    fanatic: 'ethic_fanatic_socialism',    axis: 'soc' },
    { angle: 300, normal: 'ethic_spiritualist', fanatic: 'ethic_fanatic_spiritualist', axis: 'spi' },
    { angle: 330, normal: 'ethic_green',        fanatic: 'ethic_fanatic_green',        axis: 'grn' }
  ];
  const GESTALT_ID = 'ethic_gestalt_consciousness';
  const ETHIC_AXIS = new Map();
  for (const s of WHEEL_SPOKES) {
    ETHIC_AXIS.set(s.normal, s.axis);
    ETHIC_AXIS.set(s.fanatic, s.axis);
  }
  // A wheel node shows the cost the game script gives the ethic; unknown data falls back to 1 point.
  const ethicCost = id => {
    const row = entries[id]?.script?.find(r => r[0] === 'cost');
    const value = Number(row?.[2]);
    return Number.isFinite(value) && value > 0 ? value : 1;
  };
  const ethicArt = id => entries[id]?.icon ? iconImg(id, true)
    : `<span class="ethic-node-fallback" aria-hidden="true">${escape(String(entries[id]?.name || pretty(id)).split(/\s+/).map(w => w[0] || '').join('').slice(0, 2).toUpperCase())}</span>`;


  const blank = () => ({name:'New Empire', species:'', ethics:[], authority:'', origin:'', civics:[], jobs:{}, buildings:{}, technologies:[], traditions:[], months:12, climate:'wet', resort:false, disabled:[], design:''});
  const speciesName = b => Rules.speciesTypes.find(s=>s.id===b.species)?.name || 'Automatic';
  const escape = str => String(str ?? '').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
  const pretty = key => key.replaceAll('_',' ').replace(/^./, c => c.toUpperCase());
  const name = id => escape(entries[id]?.name || pretty(id));
  const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];
  function displayName(id) {
    const entry = entries[id];
    if (entry?.kind === 'technology' && Number.isFinite(+entry.tier) && +entry.tier > 0)
      return `${escape(entry.name)} (${ROMAN[+entry.tier] || entry.tier})`;
    return name(id);
  }
  // An entry the game has no picture for shows a line drawing of its kind.
  const GLYPHS = {
    job: '<circle cx="12" cy="8" r="3.5"/><path d="M5 20c0-4 3-6.5 7-6.5s7 2.5 7 6.5"/>',
    building: '<path d="M4 20V8l6-3v15"/><path d="M10 20v-9l10 3v6"/><path d="M3 20h18M13 16h3"/>',
    government: '<path d="M3 9l9-5 9 5z"/><path d="M5.5 9v9M9.5 9v9M14.5 9v9M18.5 9v9M3 20.5h18"/>',
    decision: '<path d="M6 3h9l4 4v14H6z"/><path d="M15 3v4h4M9 12h7M9 16h7"/>',
    tradition: '<path d="M6 21V4M6 5h12l-3 4 3 4H6"/>',
    technology: '<path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3M8 15h8"/>',
    civic: '<path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z"/>',
    ethic: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5l4.5 4.5-4.5 4.5L7.5 12z"/>',
    origin: '<circle cx="12" cy="12" r="5.5"/><ellipse cx="12" cy="12" rx="10" ry="3.8" transform="rotate(-25 12 12)"/>',
    other: '<circle cx="12" cy="12" r="5"/>'
  };
  const GLYPH_KIND = {variant: 'job', tradition_variant: 'tradition', authority: 'government', authority_variant: 'government', policy: 'decision', edict: 'decision'};
  const glyph = id => {
    const kind = entries[id]?.kind;
    return `<svg class="kind-glyph" viewBox="0 0 24 24" aria-hidden="true">${GLYPHS[GLYPH_KIND[kind] || kind] || GLYPHS.other}</svg>`;
  };
  const iconImg = (id, eager=false) => entries[id]?.icon ? `<img ${eager?'':'loading="lazy" '}src="${escape(entries[id].icon)}" alt="">` : glyph(id);
  const socket = (id, cls='', eager=false) => `<span class="icon-socket ${cls}">${iconImg(id, eager)}</span>`;
  const number = new Intl.NumberFormat('en', {maximumFractionDigits:4, signDisplay:'exceptZero'}).format;
  const plainNumber = new Intl.NumberFormat('en', {maximumFractionDigits:4}).format;
  const lowerIsBetter = /\b(?:upkeep|costs?|fees?|usage|crime|deviancy|empire size|war exhaustion|cooldown|penalty|damage taken|border friction|devastation|negative (?:leader )?traits|negative effects|negative opinion|speed loss|trust required|purchases from|planet(?:ary)? (?:orbital )?bombardment damage|clear blocker time|mia time|windup|winddown|starting age|difficulty|spends?|consumes?)\b/i;
  const colored = (label, benefit) => `<b class="${benefit > 0 ? 'good' : benefit < 0 ? 'bad' : ''}">${label}</b>`;
  function amount(n, inverse=false, suffix='') {
    const text = number(n);
    return colored(text + suffix, text === '0' ? 0 : inverse ? -n : n);
  }
  const percent = (rate, inverse) => amount(rate * 100, inverse, '%');
  const button = (action, text, value='', cls='', title='') => `<button class="${cls}" data-action="${action}" data-value="${escape(value)}" title="${escape(title)}">${text}</button>`;
  const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
  // A button that shows only a symbol still needs a name for screen readers.
  const iconButton = (action, symbol, value, cls, label) => `<button class="${cls}" data-action="${action}" data-value="${escape(value)}" title="${escape(label)}" aria-label="${escape(label)}">${symbol}</button>`;
  // Civics and origins turned off for the planet stay in the build, so every list that shows them says so.
  const offTag = (b, id, inline = false) => b.disabled.includes(id) ? `<small class="off-tag">${inline ? ' (off on this planet)' : 'Off on this planet'}</small>` : '';
  // The civic slots a build fills, or by how many it is over.
  const slotText = c => c.slotsFull ? `${plural(c.civicPoints - c.civicLimit, 'slot')} over` : `${c.civicPoints} of ${plural(c.civicLimit, 'slot')}`;
  const keyword = KeywordGuide.index(entries, aliases, links, escape);
  const {link,exact} = keyword;
  const names = (text, context) => glueTerms(keyword.names(text, context));
  // Links a label only when the whole of it names one entry; otherwise it stays plain.
  const whole = (label, context) => { const id = exact(label, context); return id ? link(id, label) : escape(label); };
  const ref = id => entries[id] ? link(id) : whole(modifierLabel(id));
  const list = (items,context,render=names) => items.length ? `<ul>${items.map(s => `<li>${render(s,context)}</li>`).join('')}</ul>` : '';
  function proseChange(before, after) {
    if (/^\s+(?:less|fewer)\b(?! likely)/i.test(after)) return -1;
    if (/^\s+(?:more|additional)\b/i.test(after)) return 1;
    if (/\b(?:reduc|decreas)\w*\b.*\bby\s*$/i.test(before)) return -1;
    if (/\bincreas\w*\b.*\bby\s*$/i.test(before)) return 1;
    if (/\b(?:produces?|provides?|gains?|consumes?|spends?|costs?|upkeep of)(?: an additional| additional| of| Influence| Unity)?\s*$/i.test(before)) return 1;
    return 0;
  }
  // Game text carries tokens where the game itself links or highlights a name (see generate.py):
  // ⟦id|label⟧ links to an entry, ⟦?label⟧ is a highlighted name the keyword index resolves.
  // Text outside the tokens stays plain, so lore and prose never gain links.
  const TOKEN = /⟦(\?)?([^|⟦⟧]*?)(?:\|([^⟦⟧]*))?⟧/g;
  const unmark = text => String(text ?? '').replace(TOKEN, (m, guess, a, b) => guess ? a : (b ?? a));
  // Flavor text stays plain except for the game's explicit concept references.
  function tokenText(text, context) {
    let html = '', start = 0;
    for (const match of String(text).matchAll(TOKEN)) {
      const [all, guess, a, b] = match;
      html += escape(text.slice(start, match.index));
      start = match.index + all.length;
      if (!guess) html += entries[a] && a !== context ? link(a, b) : escape(b ?? a);
      else html += escape(a);
    }
    return glueTerms(html + escape(text.slice(start)));
  }
  function marked(text, context) {
    let html = '', start = 0;
    for (const match of String(text).matchAll(TOKEN)) {
      const [all, guess, a, b] = match;
      html += names(text.slice(start, match.index), context);
      start = match.index + all.length;
      if (!guess) { html += entries[a] && a !== context ? link(a, b) : escape(b ?? a); continue; }
      html += keyword.highlight(a, context, text.slice(0, match.index), text.slice(start));
    }
    return glueTerms(html + names(text.slice(start), context));
  }
  // Keeps a term and the punctuation after it on one line; the term itself can still wrap.
  function glueTerms(html) {
    return String(html).replace(/(?<!term-glue">)(<button\b[^>]*>(?:(?!<\/button>)[\s\S])*<\/button>)([.,;:!?])/g, '<span class="term-glue">$1$2</span>');
  }
  // Read the surrounding words before colouring numbers. Counts in "per 100 Pops" are not changes.
  function effectText(text, context, render=marked) {
    // Tokens become one private-use character each, so number matching cannot split them.
    const tokens = [];
    text = String(text).replace(TOKEN, whole => String.fromCharCode(0xE000 + tokens.push(whole) - 1));
    const restore = part => part.replace(/[\uE000-\uF8FF]/g, c => tokens[c.charCodeAt(0) - 0xE000]);
    const numbers = /(?<![\w.+−/-])([+−-]?)(\d+(?:\.\d+)?)(?:\/\d+)?(?:%|[kK])?(?![\w+−-]|\/\d)/g;
    const calculation = /\b(output|upkeep|workforce): (?=[−\d])/i.exec(text);
    let html = '', start = 0;
    for (const {0:label, 1:sign, 2:value, index} of text.matchAll(numbers)) {
      if (!+value) continue;
      const end = index + label.length;
      const prefix = text.slice(start,index);
      let direction = sign === '-' || sign === '−' ? -1 : 1;
      if (calculation) {
        // Only the resource terms and the result have a sign, not the scale factors.
        if (!sign && !/(?:[:;+=] |\(limit )$/.test(prefix)) continue;
        if (calculation[1].toLowerCase() === 'upkeep') direction *= -1;
      } else {
        const before = prefix.split(/[,;.!?]/).at(-1);
        const after = text.slice(end).split(/[,;.!?]|\band\b/i,1)[0];
        if (!sign) direction = proseChange(before,after);
        if (!direction) continue;
        const sharedExpense = /\band\s*$/i.test(before) && /\b(?:spend|consume|cost)s? [^,;.!?]+$/i.test(text.slice(0,index));
        if (sharedExpense || lowerIsBetter.test(before) || lowerIsBetter.test(after)) direction *= -1;
      }
      html += render(restore(prefix),context) + colored(label,direction);
      start = end;
    }
    return html + render(restore(text.slice(start)),context);
  }
  function resource(key) {
    const id = `resource:${key}`;
    return entries[id] ? link(id) : names(pretty(key));
  }
  function paragraphs(text,context,render=marked) {
    if (!text) return '';
    return text.trim().split(/\n\s*\n/).map(block => {
      const lines = block.split('\n');
      let html = '', bullets = false;
      for (const line of lines) {
        const item = line.startsWith('- ');
        if (item !== bullets) html += item ? '<ul class="effect-list">' : '</ul>';
        bullets = item;
        html += item ? `<li>${effectText(line.slice(2),context,render)}</li>` : `<p>${effectText(line,context,render)}</p>`;
      }
      return html + (bullets ? '</ul>' : '');
    }).join('');
  }
  // A line ending in ":" followed by bullet lines is a heading with a nested list.
  // Plain lines sit at the outer level and stay plain.
  const effectBullet = /^(?:\\t|[ \t])*-[ \t]+/;
  const tightBullet = /^(?:\\t|[ \t])*-(?=[\p{L}⟦])/u;
  const isBullet = line => effectBullet.test(line) || tightBullet.test(line);
  const stripBullet = line => {
    let item = line;
    while (effectBullet.test(item) || tightBullet.test(item)) item = item.replace(effectBullet, '').replace(tightBullet, '');
    return item;
  };
  function effectLines(text,context,render=marked) {
    if (!text) return '';
    const list = (items, nested) => `<ul class="effect-list${nested ? ' nested' : ''}">${items.map(({item,children}) =>
      `<li>${effectText(item,context,render)}${children.length ? list(children,true) : ''}</li>`).join('')}</ul>`;
    const parse = (lines, start) => {
      const items = [];
      let i = start;
      while (i < lines.length && isBullet(lines[i])) {
        const item = stripBullet(lines[i++]);
        let children = [];
        if (item.endsWith(':') && i < lines.length && isBullet(lines[i])) {
          const parsed = parse(lines, i);
          children = parsed.items;
          i = parsed.next;
        }
        items.push({item, children});
      }
      return {items, next: i};
    };
    return text.trim().split(/\n\s*\n/).map(block => {
      const lines = block.split('\n').map(raw => raw.trim()).filter(Boolean);
      let html = '', plain = [];
      const flush = () => {
        if (!plain.length) return;
        html += `<p>${plain.map(line => effectText(line,context,render)).join('<br>')}</p>`;
        plain = [];
      };
      for (let i = 0; i < lines.length;) {
        const line = lines[i];
        if (isBullet(line)) {
          flush();
          const {items, next} = parse(lines, i);
          html += list(items, false);
          i = next;
          continue;
        }
        if (line.endsWith(':') && i + 1 < lines.length && isBullet(lines[i+1])) {
          flush();
          html += `<p class="effect-heading">${effectText(line,context,render)}</p>`;
          const {items, next} = parse(lines, i + 1);
          html += list(items, true);
          i = next;
          continue;
        }
        plain.push(line);
        i++;
      }
      flush();
      return html;
    }).join('');
  }
  const drawer = (title, body, open=false) => body ? `<details class="drawer" ${open?'open':''}><summary>${title}</summary><div class="drawer-body">${body}</div></details>` : '';

  const dialog = $('modal');
  const trail = [];
  function sheet(html, follow=false) {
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
    dialog.querySelector('.modal-close').focus({preventScroll:true});
  }
  function goBack() {
    const previous = trail.pop();
    $('sheet').replaceChildren(previous.nodes);
    $('sheet').scrollTop = previous.top;
    $('back').hidden = !trail.length;
    previous.focus.focus({preventScroll:true});
  }
  dialog.addEventListener('close',()=>{ trail.length=0; });

  let timer;
  function notify(text) {
    clearTimeout(timer);
    $('notice').textContent = text;
    timer = setTimeout(() => $('notice').textContent = '', 2600);
  }

  const storageKey = 'eac.planner.1';
  let saved = [], build = blank();
  try {
    const data = JSON.parse(localStorage.getItem(storageKey));
    if (data) ({saved, build} = data);
    for (const b of [build,...saved]) normalize(b);
    Saves.ensureIds(saved);
  } catch { notify('Browser storage is unavailable. Changes stay in this tab.'); }

  function normalize(b) {
    b.species ??= '';
    b.climate ??= 'wet';
    b.resort ??= false;
    b.disabled ??= [];
    b.design ??= '';
    for (const id of Object.keys(b.jobs)) {
      const base = baseJob(id);
      if (base === id) continue;
      b.jobs[base] = (b.jobs[base] || 0) + b.jobs[id];
      delete b.jobs[id];
    }
  }

  const sameBuild = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const unsavedDraft = () => !sameBuild(build, blank()) && !saved.some(b => sameBuild(b, build));

  // Makes a checked build the draft. An unsaved draft goes to the saved empires first.
  // Returns the notice that names the opened build.
  function openDraft(next) {
    const kept = unsavedDraft();
    if (kept) Saves.keepDraft(saved, build);
    normalize(next);
    build = next;
    ethicsSeen = Views.ethicsSeen(ethicsSeen, '', true);
    persist();
    return kept ? `Opened "${build.name}". Your earlier draft is in Load.` : `Opened "${build.name}".`;
  }

  // Opens a share link from the URL hash as the draft. The decoded data is checked once here.
  function openShared() {
    if (!Saves.isLink(location.hash)) return false;
    const shared = Saves.decode(location.hash, blank());
    history.replaceState(null, '', location.pathname + location.search);
    if (!shared) { notify('The share link is not valid. Your draft is unchanged.'); return false; }
    notify(openDraft(shared));
    return true;
  }

  // The game designs live in the Stellaris user folder, which only planner/serve.py reaches.
  // Returns the JSON answer, or null after the sheet shows what failed.
  async function designsApi(title, path, options) {
    let data = null, status = 0;
    try {
      const response = await fetch(path, options);
      status = response.status;
      data = await response.json().catch(() => null);
      if (response.ok && data) return data;
    } catch { /* The sheet below reports the failure. */ }
    const reason = data?.error || (status ? 'Empire Architect could not reach the game\'s design file.' : 'Empire Architect could not reach its data service.');
    // A JSON error comes from the designs API, so the app reached the service.
    const hint = data?.error ? '' : '<p>Reload the page or reopen Empire Architect, then try again.</p>';
    sheet(`<h2>${title}</h2><p>${escape(reason)}</p>${hint}`, true);
    return null;
  }

  const pickKinds = {species:'Species type', origin:'Origin', authority:'Authority', ethic:'Ethic', civic:'Civic'};
  const inPlayset = (kind, id) => kind === 'species' ? Rules.speciesTypes.some(s => s.id === id) : entries[id]?.kind === kind;
  const designPick = (kind, id) => {
    const label = kind === 'species' ? Rules.speciesTypes.find(s => s.id === id)?.name : inPlayset(kind, id) && entries[id].name;
    return label ? escape(label) : `<span class="bad">${escape(id)} (not in the playset)</span>`;
  };

  async function gameDesigns() {
    const data = await designsApi('Import from game', 'api/designs');
    if (!data) return;
    const row = d => [d.species && designPick('species', d.species), d.origin && designPick('origin', d.origin),
      d.authority && designPick('authority', d.authority), ...d.civics.map(id => designPick('civic', id))].filter(Boolean).join(', ');
    sheet(`<h2>Import from game</h2>
      <p>Choose a design to open as the draft.</p>` + (data.designs.length ? data.designs.map(d => `<div class="saved-card">
        <div class="row"><h3>${escape(d.name)}</h3><small>${plural(d.ethics.length, 'ethic')}, ${plural(d.civics.length, 'civic')}</small></div>
        <small>${row(d)}</small>
        <div class="saved-actions">${button('game-open', 'Open as draft', d.name, 'primary')}</div>
      </div>`).join('') : '<p>The file holds no designs.</p>') +
      `<details class="drawer"><summary>Show details</summary><div class="drawer-body"><p>Designs file: <code>${escape(data.file)}</code></p></div></details>`, true);
  }

  // Opens a game design as the draft, without the picks the playset lacks.
  async function openDesign(designName) {
    const data = await designsApi('Import from game', `api/design?name=${encodeURIComponent(designName)}`);
    if (!data) return;
    const shaped = Saves.shape(data.build, blank());
    if (!shaped) return sheet(`<h2>Import from game</h2><p>Empire Architect cannot read the design "${escape(designName)}".</p>`, true);
    const {build: next, dropped} = Saves.prune(shaped, inPlayset);
    const opened = openDraft(next);
    go('review');
    if (!dropped.length) {
      dialog.close();
      return notify(opened);
    }
    sheet(`<h2>${escape(opened)}</h2><p>The playset lacks these parts of the design, so Empire Architect left them out:</p>
      <ul>${dropped.map(({kind, id}) => `<li>${pickKinds[kind]}: <code>${escape(id)}</code></li>`).join('')}</ul>
      <div class="saved-actions">${button('close-modal', 'Done', '', 'primary')}</div>`);
  }

  async function exportForm() {
    const data = await designsApi('Export to game', 'api/designs');
    if (!data) return;
    const missing = unavailable(build);
    if (missing.length) return sheet(`<h2>Export to game</h2><p>Remove the unavailable entries first: ${missing.map(name).join(', ')}.</p>`, true);
    const {conflicts} = Views.tally(check);
    const warnings = [
      conflicts.length && `This build has ${plural(conflicts.length, 'conflict')}. Fix ${conflicts.length === 1 ? 'it' : 'them'} here or in the game's empire designer.`,
      !build.design && 'This build did not come from a game design, so the design gets the game\'s default names, portrait, flag and ruler.',
    ].filter(Boolean);
    sheet(`<h2>Export to game</h2>
      <label class="field">Design name <input id="design-name" maxlength="80" value="${escape(build.name)}"></label>
      <p>Adds this build as a new design at the end of the game's design file. It keeps a backup copy and leaves existing designs unchanged.</p>
      ${warnings.map(text => `<p class="is-warn">${escape(text)}</p>`).join('')}
      <details class="drawer"><summary>Show details</summary><div class="drawer-body"><p>Designs file: <code>${escape(data.file)}</code></p><p>The backup copy sits in the same folder with the date and time in its name. A name the file already holds gets a number.</p></div></details>
      <div class="saved-actions">${button('game-export', 'Add to game', '', 'primary')}${dialog.open ? '' : button('confirm-no', 'Cancel')}</div>`, true);
    $('design-name').focus();
  }

  async function exportDesign() {
    const designName = $('design-name').value.trim();
    if (!designName) {
      $('design-name').focus();
      return notify('Name the design first.');
    }
    // One click or Enter adds one design: the button stays off until the server answers.
    const control = dialog.querySelector('[data-action="game-export"]');
    if (control.disabled) return;
    control.disabled = true;
    const {savedId, ...plain} = build;
    const body = JSON.stringify({build:plain, name:designName, government:Governments.current(build).id || ''});
    const data = await designsApi('Export to game', 'api/designs', {method:'POST', headers:{'Content-Type':'application/json'}, body});
    control.disabled = false;
    if (!data) return;
    sheet(`<h2>Exported "${escape(data.name)}"</h2>
      <p>The new design is the last one in the game's design file.</p>
      ${data.notes.length ? `<p>Notes on the design:</p><ul>${data.notes.map(note => `<li>${escape(note)}</li>`).join('')}</ul>` : ''}
      <details class="drawer"><summary>Show details</summary><div class="drawer-body"><p>Designs file: <code>${escape(data.file)}</code></p>${data.backup ? `<p>Backup file: <code>${escape(data.backup)}</code></p>` : ''}</div></details>
      <div class="saved-actions">${button('close-modal', 'Done', '', 'primary')}</div>`);
  }

  function downloadBuild() {
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([Saves.toFile(build)], {type:'application/json'}));
    link.download = Saves.fileName(build);
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
    notify(`Downloaded ${link.download}.`);
  }

  async function openBuildFile(file) {
    const loaded = Saves.fromFile(await file.text(), blank());
    if (!loaded) return notify(`${file.name} is not a build file from Empire Architect.`);
    const opened = openDraft(loaded);
    dialog.close();
    go('review');
    notify(opened);
  }

  function copyText(text, done) {
    navigator.clipboard.writeText(text).then(() => notify(done), () => notify('Could not copy. Allow clipboard access and try again.'));
  }

  // Asks before a destructive step. Escape and Cancel leave everything as it is.
  let confirmed = null;
  function confirmSheet(title, text, label, run) {
    confirmed = run;
    sheet(`<h2>${title}</h2><p>${text}</p>
      <div class="saved-actions">${button('confirm-yes', label, '', 'btn-danger')}${button('confirm-no', 'Cancel')}</div>`, true);
    dialog.querySelector('[data-action="confirm-no"]').focus({preventScroll:true});
  }
  dialog.addEventListener('close', () => { confirmed = null; });

  function discardable(run) {
    if (!unsavedDraft()) return run();
    confirmSheet('Discard the unsaved draft?', `"${escape(build.name)}" has changes that are not saved.`, 'Discard draft', run);
  }

  function persist() {
    try { localStorage.setItem(storageKey, JSON.stringify({saved, build})); }
    catch { notify('Could not save. Check browser storage permissions.'); }
  }

  function unavailable(b) {
    return Object.keys(fields).flatMap(k => selected(b, k)).filter(id => !Object.hasOwn(entries, id));
  }

  function selected(b, kind) {
    const field = b[fields[kind]];
    if (typeof field === 'string') return field ? [field] : [];
    return Array.isArray(field) ? field : Object.keys(field || {});
  }

  function toggle(b, id) {
    if (b.disabled?.includes(id)) b.disabled = b.disabled.filter(x => x !== id);
    if (!entries[id]) {
      for (const field of Object.values(fields)) {
        if (Array.isArray(b[field])) b[field] = b[field].filter(x => x !== id);
        else if (b[field] === id) b[field] = '';
        else if (typeof b[field] === 'object') delete b[field][id];
      }
      return;
    }
    const k = entries[id].kind, field = fields[k], current = b[field];
    if (typeof current === 'string') b[field] = current === id ? '' : id;
    else if (Array.isArray(current)) b[field] = current.includes(id) ? current.filter(x => x !== id) : [...current, id];
    else if (current[id]) delete current[id];
    else current[id] = k === 'job' ? 100 : 1;
  }

  function pickWheelEthic(b, id) {
    if (b.ethics.includes(id)) {
      b.ethics = b.ethics.filter(x => x !== id);
      return;
    }
    if (entries[id]?.kind !== 'ethic') return;
    const axis = ETHIC_AXIS.get(id);
    const held = axis ? b.ethics.find(x => ETHIC_AXIS.get(x) === axis) : null;
    const next = [...b.ethics.filter(x => x !== held), id];
    if (next.reduce((sum, x) => sum + ethicCost(x), 0) > limits.ethics) return;
    b.ethics = next;
  }

  const STEPS = [
    {id:'species', label:'Species'}, {id:'origin', label:'Origin'}, {id:'ethics', label:'Ethics & authority'},
    {id:'civics', label:'Civics'}, {id:'review', label:'Review'}
  ];
  const VIEWS = [...STEPS.map(s => s.id), 'planet', 'compare', 'wiki'];
  const PLANET_TABS = [['job','Jobs'], ['building','Buildings'], ['technology','Technologies'], ['tradition','Traditions'], ['effects','Civic effects on jobs']];
  const stepOf = {origin:'origin', ethic:'ethics', authority:'ethics', civic:'civics'};
  const uiKey = 'eac.planner.ui';
  let view = 'species', tab = 'job', wikiKind = '', originSort = 'game', hintDismissed = false;
  try {
    const ui = JSON.parse(localStorage.getItem(uiKey));
    if (VIEWS.includes(ui?.view)) view = ui.view;
    if (ui?.originSort === 'name') originSort = 'name';
    if (PLANET_TABS.some(([id]) => id === ui?.tab)) tab = ui.tab;
    if (ui?.wikiKind === '' || labels[ui?.wikiKind]) wikiKind = ui.wikiKind;
    hintDismissed = ui?.hintDismissed === true;
  } catch { /* A missing or unreadable record starts on Species. */ }
  function saveUi() {
    try { localStorage.setItem(uiKey, JSON.stringify({view, tab, wikiKind, originSort, hintDismissed})); }
    catch { /* The build's own save reports storage problems. */ }
  }

  let query = '', limit = 50, compareIndex = 0;
  let finderKeys = [];
  const openGroups = new Set();
  const finderEffects = new Set(['jobs', 'boost', 'via', 'change']);
  let finderEffectsOpen = false;
  let inspected = '', inspectTrail = [];
  // Job tooltips show base output and upkeep instead of the values with the build applied.
  let baseOutput = false;
  let check, planetCheck, shared, economy, valid, creation, effectRows;
  const shows = {origin:'all', civics:'all', planet:'fit', wiki:'all'};
  let pendingPreset = '';
  const checks = new Map(), possible = new Map(), search = new Map(), usable = new Map();

  // Base job ids with pops per job. Jobs that fail the build are skipped when a preset applies.
  const PRESETS = [
    {id:'tech', name:'Tech World', jobs:{physicist:100, biologist:100, engineer:100, clerk:100, entertainer:100}},
    {id:'forge', name:'Forge World', jobs:{foundry:100, miner:200, technician:100}},
    {id:'industrial', name:'Industrial World', jobs:{artisan:100, miner:200, technician:100}},
    {id:'unity', name:'Unity World', jobs:{bureaucrat:200, artisan:100, miner:100}},
    {id:'trade', name:'Trade World', jobs:{clerk:200, artisan:100, miner:100}},
    {id:'mining', name:'Mining World', jobs:{miner:200, technician:100}},
    {id:'agri', name:'Agri World', jobs:{farmer:200, technician:100}},
    {id:'generator', name:'Generator World', jobs:{technician:200, entertainer:100}}
  ];

  function applyPreset(id) {
    const preset = PRESETS.find(p => p.id === id);
    if (!preset) return false;
    const next = Object.entries(preset.jobs).map(([job,pops]) => [baseJob(job), pops]).filter(([job]) => entries[job] && eligible(job, valid));
    if (!next.length) { notify(`${preset.name} has no jobs this empire can staff.`); return false; }
    for (const job of Object.keys(build.jobs)) toggle(build, job);
    for (const [job,pops] of next) {
      toggle(build, job);
      build.jobs[job] = pops;
    }
    return true;
  }


  function candidate(id) {
    if (!checks.has(id)) {
      const next = {...creation};
      if (entries[id].kind==='ethic') pickWheelEthic(next,id);
      else toggle(next, id);
      checks.set(id, Rules.check(next));
    }
    return checks.get(id);
  }

  function mark(ok) {
    if (ok===null) return '<span class="condition-mark warn" title="Requirements not verified" aria-label="Unknown">?</span>';
    return `<img class="condition-mark" src="icons/text_icons/trigger_${ok?'yes':'no'}.png" alt="${ok?'Met':'Not met'}">`;
  }

  const groupText = {and:'All must be true',or:'Any of:',nor:'None of:',nand:'Not all of:'};
  const everyOk = list => list.some(x => x.ok === false) ? false : list.some(x => x.ok === null) ? null : true;
  const someOk = list => list.some(x => x.ok === true) ? true : list.some(x => x.ok === null) ? null : false;
  function conditionRows(items,context,parentOp='and') {
    if (!items.length) return '';
    // Merge redundant headers: nested same-op groups flatten, a one-child group promotes its
    // child, and adjacent NOR groups under AND (or OR groups under OR) become one group.
    const flat = [];
    const add = (node, override) => {
      if (!node) return;
      if (node.type !== 'group' || node.op === 'if') { flat.push({node, ok: override ?? node.ok}); return; }
      if (!node.items.length) return;
      if (node.items.length === 1 && !node.tip) { add(node.items[0], override ?? node.ok); return; }
      if (node.op === parentOp && override === undefined && !node.tip) { node.items.forEach(child => add(child)); return; }
      flat.push({node, ok: override ?? node.ok});
    };
    items.forEach(node => add(node));
    const merged = [];
    for (const item of flat) {
      const prev = merged.at(-1);
      const op = item.node.op;
      if (prev && prev.node.type === 'group' && item.node.type === 'group' && prev.node.op === op &&
          !prev.node.tip && !item.node.tip &&
          ((parentOp === 'and' && op === 'nor') || (parentOp === 'or' && op === 'or'))) {
        merged[merged.length - 1] = {
          node: {...prev.node, items: [...prev.node.items, ...item.node.items]},
          ok: op === 'or' ? someOk([prev, item]) : everyOk([prev, item]),
        };
        continue;
      }
      merged.push(item);
    }
    const seen = new Set();
    return `<ul class="conditions">${merged.map(({node, ok})=>{
      let body;
      if (node.tip) {
        const contents = node.type === 'group' ? conditionRows(node.items, context, node.op) : '';
        body = marked(node.tip, context) +
          (contents ? `<details class="condition-members"><summary>${plural(node.items.length, 'condition')}</summary>${contents}</details>` : '');
      } else if (node.type==='leaf') {
        const label = node.text.charAt(0).toUpperCase()+node.text.slice(1);
        const key = `${ok}:${label}`;
        if (seen.has(key)) return '';
        seen.add(key);
        const entry = typeof node.value==='string' && entries[node.value];
        body = entry && entry.id!==context && label.endsWith(entry.name)
          ? escape(label.slice(0,-entry.name.length)) + ref(entry.id) : names(label,context);
        if (node.conflict) body += ` (conflicts with ${names(node.conflict,context)})`;
      } else if (node.op==='if') {
        body = node.branches.map(({when,then},i) =>
          (when ? `${i?'Else if':'If'}${conditionRows(when.items,context)}Then` : 'Otherwise') +
          conditionRows([then],context)).join('');
      } else {
        const contents = conditionRows(node.items,context,node.op);
        const title = groupText[node.op];
        body = node.items.length > 6 && ok!==false ? `<details><summary>${title} (${node.items.length})</summary>${contents}</details>` : title + contents;
      }
      return `<li>${mark(ok)}<div>${body}</div></li>`;
    }).join('')}</ul>`;
  }

  function requirements(e, b) {
    const sections = Rules.requirements(e, b);
    const nodes = sections.flatMap(s=>s.granted ? [{type:'leaf',ok:true,text:'Starting technology'}] : s.tree.items);
    if (!nodes.length) return '';
    const failed = nodes.filter(n=>n.ok===false);
    const other = nodes.filter(n=>n.ok!==false);
    const status = failed.length ? false : other.some(n=>n.ok===null) ? null : true;
    const rest = conditionRows(other,e.id);
    const more = failed.length && other.length ? `<details><summary>Other requirements</summary>${rest}</details>` : rest;
    return `<details class="requirements"${failed.length && e.kind !== 'civic' ? ' open' : ''}><summary>${mark(status)}Requirements</summary>${conditionRows(failed,e.id)}${more}</details>`;
  }

  // DLC ownership and species archetype requirements cannot be decided in Empire Architect.
  const gameCheckKey = /dlc$|^species_(?:archetype|class)$/;
  function unknownLeaves(node) {
    if (node.type === 'leaf') return node.ok === null ? [node] : [];
    if (node.op === 'if') return node.branches.flatMap(({when,then}) => [...(when?.items || []), then].flatMap(unknownLeaves));
    return node.items.flatMap(unknownLeaves);
  }

  function reportBody({errors, unknown, issues}) {
    const groups = new Map(), gameChecks = new Map();
    for (const text of errors) addToGroup(groups, text, issues, false);
    for (const text of unknown) {
      const issue = issues.get(text);
      const leaves = issue ? issue.tree.items.flatMap(unknownLeaves) : [];
      if (leaves.length && leaves.every(l => gameCheckKey.test(l.key || ''))) {
        if (!gameChecks.has(issue.id)) gameChecks.set(issue.id, new Set());
        for (const leaf of leaves) gameChecks.get(issue.id).add(leaf);
      } else addToGroup(groups, text, issues, true);
    }
    const rows = map => [...map].map(([id,nodes]) => `<div>${id ? ref(id) : '<b class="report-owner">Empire-wide</b>'}${conditionRows([...nodes],id)}</div>`).join('');
    const count = [...gameChecks.values()].reduce((n,s) => n + s.size, 0);
    const note = count ? `<div class="in-game-checks"><p>Empire Architect cannot tell which DLC you own or which species type you have. Confirm these in the game.</p>${rows(gameChecks)}</div>` : '';
    return rows(groups) + note;
  }

  function addToGroup(groups, text, issues, pending) {
    const issue = issues.get(text);
    const id = issue?.id || '';
    if (!groups.has(id)) groups.set(id,new Set());
    const group = groups.get(id);
    if (issue) {
      for (const item of issue.tree.items) if (!item.ok) group.add(item);
    } else group.add({type:'leaf',text,ok:pending ? null : false});
  }

  function report(result) {
    const {conflicts, unknown} = Views.tally(result);
    const todo = result.ethicsTodo ? `<p class="report-todo"><span class="nav-dot" aria-hidden="true"></span> To do: spend ${plural(result.ethicsTodo, 'ethic point')}.</p>` : '';
    if (!conflicts.length && !unknown.length) return todo;
    const summary = conflicts.length ? `${conflicts.length} conflict${conflicts.length===1?'':'s'}` : `${plural(unknown.length, 'requirement')} the app cannot verify`;
    return todo + `<details class="report-box ${conflicts.length?'is-bad':'is-warn'}" ${conflicts.length?'open':''}><summary>${summary}</summary>${reportBody({...result, errors: conflicts})}</details>`;
  }

  // One-line verdict for the Compare table; the requirement trees stay folded.
  function verdict(result) {
    const {conflicts, unknown, short} = Views.tally(result);
    if (!conflicts.length && !unknown.length && !short) return `<span class="verdict">${mark(true)} Valid</span>`;
    const badges = [];
    if (short) badges.push(`<span class="verdict is-bad">${mark(false)} ${plural(short, 'more ethic point')} needed</span>`);
    if (conflicts.length) badges.push(`<span class="verdict is-bad">${mark(false)} ${conflicts.length} conflict${conflicts.length===1?'':'s'}</span>`);
    if (unknown.length) badges.push(`<span class="verdict is-warn">${mark(null)} ${plural(unknown.length, 'requirement')} to verify</span>`);
    return `<div class="verdicts">${badges.join('')}</div><details class="report-box"><summary>Details</summary>${reportBody({...result, errors: conflicts})}</details>`;
  }

  function planetSettings() {
    return `<div class="planet-settings">
      <label>Climate <select id="climate">${['wet','dry','cold'].map(c=>`<option value="${c}" ${build.climate===c?'selected':''}>${pretty(c)}</option>`).join('')}</select></label>
      <label><input id="resort" type="checkbox" ${build.resort?'checked':''}> Resort world</label>
    </div>`;
  }

  function ethicPips(used, total) {
    const count = Math.max(total, used);
    return `<span class="pips" title="${used} of ${total} ethic points used">${Array.from({length:count}, (_,i) => `<span class="pip ${i < used ? (i >= total ? 'over' : 'filled') : ''}"></span>`).join('')}</span>`;
  }

  function homeOf(id) {
    const k = entries[id]?.kind;
    return planet.includes(k) ? {view:'planet', tab:k} : stepOf[k] ? {view:stepOf[k]} : {view:'wiki', kind:k};
  }

  function sheetRow(id) {
    const k = entries[id]?.kind;
    if (!k) return `<div class="slot-card"><span class="slot-name bad">${name(id)} (unavailable)</span>${iconButton('toggle', '×', id, 'slot-remove', `Remove ${id}`)}</div>`;
    const display = k === 'job' ? Economy.rowFor(economy,id)?.variant || Economy.rowFor(economy,id)?.id || id : id;
    const disabled = build.disabled.includes(id);
    let qty = '';
    if (k === 'job' || k === 'building') {
      const step = k === 'job' ? 100 : 1;
      qty = `<span class="qty-stepper">
        <button data-action="step" data-value="${escape(id)}" data-delta="${-step}" aria-label="Decrease ${name(display)}">−</button>
        <input type="number" min="1" step="1" data-id="${escape(id)}" value="${build[fields[k]][id]}" aria-label="${name(display)} ${k==='job'?'pops':'count'}">
        <button data-action="step" data-value="${escape(id)}" data-delta="${step}" aria-label="Increase ${name(display)}">+</button>
      </span>`;
    }
    // Outside the Planet page only an Off civic or origin gets the control, so the way back is always beside the tag.
    const power = (view === 'planet' || disabled) && (k === 'origin' || k === 'civic')
      ? `<button class="power" data-action="power" data-value="${escape(id)}" aria-pressed="${!disabled}" aria-label="${escape(entries[id].name)} on this planet" title="Turn ${escape(entries[id].name)} ${disabled?'on':'off'} for this planet">${view !== 'planet' ? 'Off on this planet' : '<span class="switch" aria-hidden="true"></span>Counts on this planet'}</button>` : '';
    return `<div class="slot-card ${disabled?'is-disabled':''}">
      ${button('jump', `${socket(display, k === 'ethic' || k === 'civic' ? 'is-round' : '', true)}<span>${name(display)}</span>`, id, 'slot-name')}
      ${qty}${power}
      ${iconButton('toggle', '×', id, 'slot-remove', `Remove ${entries[display].name}`)}
    </div>`;
  }

  // The preset that matches the jobs on the planet, so the select keeps showing it until a job is edited.
  function matchingPreset() {
    const keys = Object.keys(build.jobs);
    if (!keys.length) return '';
    return PRESETS.find(p => {
      const next = Object.entries(p.jobs).map(([job,pops]) => [baseJob(job), pops]).filter(([job]) => entries[job] && eligible(job, valid));
      return next.length === keys.length && next.every(([job,pops]) => build.jobs[job] === pops);
    })?.id || '';
  }

  function presetControl() {
    const pending = PRESETS.find(p => p.id === pendingPreset);
    const shown = pending?.id || matchingPreset();
    return `<div class="preset-box">
      <label class="preset-pick">Preset
        <select id="preset" aria-label="Planet preset"><option value="">Choose a preset</option>${PRESETS.map(p =>
          `<option value="${p.id}" ${shown===p.id?'selected':''}>${escape(p.name)}</option>`).join('')}</select>
      </label>
      ${pending ? `<div class="preset-confirm" role="alert"><span>Replace your jobs with ${escape(pending.name)}?</span>
        ${button('preset-apply','Replace',pending.id,'primary')}${button('preset-cancel','Keep jobs')}</div>` : ''}
    </div>`;
  }

  function renderSheet() {
    const picks = k => selected(build, k);
    const block = (title, ids, empty, counter = '') => `<section class="sheet-block">
      <h3>${title}${counter ? `<span class="slot-counter ${/over/.test(counter) ? 'is-over' : ''}">${counter}</span>` : ''}</h3>
      ${ids.length ? ids.map(sheetRow).join('') : empty}
    </section>`;
    const toStep = (text, step) => button('go', text, step, 'empty-slot');
    const toTab = (text, id) => button('planet-tab', text, id, 'empty-slot');
    const remaining = limits.ethics - check.points;
    const pops = Object.values(build.jobs).reduce((a, b) => a + b, 0);
    const species = `<section class="sheet-block"><h3>Species type</h3>
      <div class="slot-card ${build.species ? '' : 'is-auto'}">
        ${button('go', escape(speciesName(build)), 'species', 'slot-name')}
        ${build.species ? iconButton('pick-species', '×', '', 'slot-remove', 'Use automatic species type') : ''}
      </div></section>`;
    $('build').innerHTML = `
      <button class="sheet-close" data-action="toggle-sheet" aria-label="Close your empire">×</button>
      <div class="capital-hero">
        <input id="name" maxlength="80" value="${escape(build.name)}" aria-label="Empire name" placeholder="Name your empire">
      </div>
      <div class="sheet-body">
        ${species}
        ${block('Origin', picks('origin'), toStep('Choose an origin', 'origin'))}
        ${block('Ethics', picks('ethic'), toStep('Choose ethics', 'ethics'), remaining < 0 ? `${plural(-remaining, 'point')} over` : `${check.points} of ${limits.ethics} points`)}
        ${block('Authority', picks('authority'), toStep('Choose an authority', 'ethics'))}
        ${block('Civics', picks('civic'), toStep('Choose civics', 'civics'), slotText(check))}
        ${report(view === 'planet' ? planetCheck : check)}
        ${view === 'planet' ? block('Jobs', picks('job'), toTab('Add jobs', 'job'), pops ? plural(pops, 'pop') : '')
          + block('Buildings', picks('building'), toTab('Add buildings', 'building'))
          + block('Technologies', picks('technology'), toTab('Add technologies', 'technology'))
          + block('Traditions', picks('tradition'), toTab('Add traditions', 'tradition')) : ''}
        <button class="link about-link" data-action="about">About Empire Architect</button>
      </div>`;
  }

  function renderNav() {
    const remaining = limits.ethics - check.points;
    const {conflicts, short: needed} = Views.tally(check);
    const morePoints = `${needed} more point${needed === 1 ? '' : 's'}`;
    const tone = Views.ethicsTone(check, {seen: ethicsSeen});
    const tick = (ok, text, title = '') => `<img class="condition-mark" src="icons/text_icons/trigger_${ok ? 'yes' : 'no'}.png" alt=""><span${title ? ` title="${escape(title)}"` : ''}>${escape(text)}</span>`;
    const count = text => `<span>${escape(text)}</span>`;
    // A step with no picks yet is not an error: it shows an empty circle until something is picked.
    const idle = text => `<span class="nav-dot" aria-hidden="true"></span><span>${escape(text)}</span>`;
    const state = {
      species: tick(true, speciesName(build)),
      origin: build.origin ? tick(true, entries[build.origin]?.name || 'Unavailable') : idle('Not picked'),
      // The game requires minEthics points; more points up to the maximum are optional.
      ethics: remaining < 0 ? tick(false, `${plural(-remaining, 'point')} over`)
        : tone.points === 'note' ? idle(`Spend ${plural(needed, 'point')}`)
        : needed > 0 ? tick(false, `Spend ${morePoints}`, check.ethicsText || '')
        : build.authority ? tick(true, 'Done') : count('No authority'),
      civics: check.slotsFull ? tick(false, slotText(check))
        : check.civicPoints === check.civicLimit ? tick(true, slotText(check))
        : count(slotText(check)),
      review: conflicts.length ? tick(false, `${conflicts.length} conflict${conflicts.length === 1 ? '' : 's'}`)
        : needed > 0 && tone.points === 'note' ? idle('Not finished')
        : needed > 0 ? tick(false, `Spend ${morePoints}`, check.ethicsText || '')
        : check.unknown.length ? `${mark(null)}<span>${plural(check.unknown.length, 'requirement')} to verify</span>`
        : tick(true, 'No conflicts')
    };
    for (const b of $('nav').querySelectorAll('button')) {
      b.setAttribute('aria-current', b.dataset.value === view ? 'page' : 'false');
      const slot = b.querySelector('.nav-state');
      if (slot) slot.innerHTML = state[b.dataset.value];
    }
    $('menu-save').title = build.savedId && saved.some(b => b.savedId === build.savedId) ? 'Update the saved empire' : 'Add to saved empires';
    const toggle = document.querySelector('[data-action="toggle-sheet"][aria-expanded]');
    toggle.setAttribute('aria-expanded', document.body.classList.contains('show-build'));
  }

  const archetypeName = a => pretty(String(a).toLowerCase());
  function speciesCandidate(id) {
    const key = `species:${id}`;
    if (!checks.has(key)) checks.set(key, Rules.check({...creation, species:id}));
    return checks.get(key);
  }

  function speciesPicker() {
    const known = new Set([...check.errors, check.ethicsText]);
    // The reason a type conflicts is said once above the grid, not under every tile.
    const blocked = [];
    const option = (id, label) => {
      const chosen = build.species === id;
      const result = id && !chosen ? speciesCandidate(id) : null;
      const note = result?.blocking.find(text => !known.has(text)) || '';
      if (note) blocked.push(note);
      return `<button class="choice ${chosen ? 'is-chosen' : ''} ${note ? 'is-conflict' : ''} ${inspected === `species:${id}` ? 'current' : ''}"
        data-action="pick-species" data-value="${escape(id)}" aria-pressed="${chosen}"${note ? ` aria-label="${escape(`${label}. ${note}`)}" title="${escape(note)}"` : ''}>
        <b>${escape(label)}</b></button>`;
    };
    const groups = new Map();
    for (const c of DATA.speciesClasses || []) {
      if (!groups.has(c.archetype)) groups.set(c.archetype, []);
      groups.get(c.archetype).push(c);
    }
    // A group whose only type has the group's own name (Lithoid, Machine) needs no heading.
    const alone = [...groups].filter(([archetype, list]) => list.length === 1 && list[0].name.toLowerCase() === archetypeName(archetype).toLowerCase());
    const headed = [...groups].filter(([archetype]) => !alone.some(([other]) => other === archetype));
    const first = option('', 'Automatic') + alone.map(([, [c]]) => option(c.id, c.name)).join('');
    const grids = headed.map(([archetype, list]) => `<h3 class="choice-title">${archetypeName(archetype)}</h3>
        <div class="choice-grid">${list.map(c => option(c.id, c.name)).join('')}</div>`).join('');
    const {unavailable, causes} = Views.speciesConflicts(blocked);
    const summary = unavailable ? `<div class="choice-note" role="note"><b>${unavailable} species ${unavailable === 1 ? 'is' : 'are'} unavailable.</b>${
      causes.map(text => `<p>${escape(text)}</p>`).join('')}</div>` : '';
    return `${summary}<div class="choice-grid">${first}</div>${grids}`;
  }

  const speciesGroup = {
    BIOLOGICAL: 'Pops need food and consumer goods.',
    LITHOID: 'Pops eat minerals instead of food.',
    MACHINE: 'Pops are machines and do not need food or consumer goods.',
  };

  function speciesDossier(id) {
    const cls = DATA.speciesClasses?.find(c => c.id === id);
    if (id && !cls) return '';
    const chosen = build.species === id;
    const result = chosen ? check : id ? speciesCandidate(id) : null;
    return `<div class="dossier-header"><h2>${escape(cls?.name || 'Automatic')}</h2></div>
      <p>${cls ? `${escape(archetypeName(cls.archetype))} species. ${speciesGroup[cls.archetype] || ''}` : 'Empire Architect assumes no species type. Requirements that depend on it appear as checks to confirm in the game.'}</p>
      ${chosen ? '' : button('pick-species', 'Choose', id, 'wide primary')}
      ${result ? report(result) : ''}`;
  }

  function stageTitle(title, hint, aside = '') {
    return `<div class="stage-title"><h2 tabindex="-1">${title}</h2>${aside}</div>${hint ? `<p class="stage-hint">${hint}</p>` : ''}`;
  }

  const listKind = () => view === 'origin' ? 'origin' : view === 'civics' ? 'civic' : view === 'planet' ? tab : view === 'wiki' ? wikiKind : '';

  function selectField(id, label, options, value) {
    return `<label class="field"><span>${label}</span><select id="${id}">${options.map(([v, text]) =>
      `<option value="${escape(v)}" ${v === value ? 'selected' : ''}>${escape(text)}</option>`).join('')}</select></label>`;
  }

  function pills(action, label, options, value) {
    return `<div class="field"><span>${label}</span><div class="pills" role="group" aria-label="${label}">${options.map(([v, text, title = '']) =>
      `<button class="${v === value ? 'active' : ''}" data-action="${action}" data-value="${escape(v)}" aria-pressed="${v === value}" title="${escape(title)}">${escape(text)}</button>`).join('')}</div></div>${
      (note => note ? `<small class="pill-note">${escape(note)}</small>` : '')(options.find(([v]) => v === value)?.[2])}`;
  }

  function filterRow() {
    const kind = listKind();
    const noun = view === 'wiki' ? 'entries' : (labels[kind] || 'entries').toLowerCase();
    const fieldsHtml = [`<div class="search-bar">
      <svg class="search-icon nav-icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg>
      <input type="search" id="query" aria-label="Search ${noun}" placeholder="Search ${noun}" value="${escape(query)}">
      <button id="clear-query" class="clear-btn" data-action="clear-query" aria-label="Clear search" ${query ? '' : 'hidden'}>×</button>
    </div>`];
    if (view === 'origin' || view === 'civics') {
      const noun = view === 'civics' ? 'Civics' : 'Origins';
      const options = [
        ['fit', 'Available', `${noun} your current picks allow.`],
        ['possible', 'Reachable', `${noun} you can still unlock by adding picks, without removing any.`],
        ['all', 'Everything', `Every ${view === 'civics' ? 'civic' : 'origin'}, including ones your picks rule out.`],
      ];
      if (view === 'civics' && build.civics.length) options.push(['shared', 'Overlap', 'Civics that change the same job or resource as yours.']);
      if (view === 'origin') fieldsHtml.push(selectField('origin-sort', 'Order', [['game', 'Game order'], ['name', 'Name']], originSort));
      fieldsHtml.push(pills('show', 'Show', options, shows[view]));
    } else if (view === 'planet' && (kind === 'job' || kind === 'building')) {
      fieldsHtml.push(pills('show', 'Show', [['fit', 'Available', `${labels[kind]} this empire can use.`], ['all', 'Everything', `Every ${kind}.`]], shows.planet));
    }
    if (view === 'wiki') fieldsHtml.push(selectField('wiki-kind', 'Category', [['', 'All'], ...Object.entries(labels).filter(([k]) => k !== 'authority_variant' && k !== 'tradition_variant')], wikiKind));
    if (kind === 'tradition' && (view === 'wiki' || view === 'planet')) {
      fieldsHtml.push(pills('show', 'Show', [['fit', 'Open to me', 'Trees this empire can adopt.'], ['all', 'All trees', 'Every tradition tree, including ones this empire cannot adopt.']], shows[view] === 'fit' ? 'fit' : 'all'));
    }
    if (view === 'wiki' && wikiKind === 'government') {
      fieldsHtml.push(pills('show', 'Show', [['all', 'Everything', 'Every government.'], ['ascension', 'Ascension', 'Governments an ascension path unlocks.'],
        ['fit', 'Available', 'Governments your current picks allow.']], shows.wiki));
    }
    const row = `<div class="filter-row">${fieldsHtml.join('')}</div>`;
    return row + (view === 'civics' ? '<div id="finder" class="finder"></div>' : '');
  }

  // Subjects whose name or other job name contains the search text, best first.
  function subjectSuggestions(q) {
    if (!q) return [];
    const hit = text => { text = text.toLowerCase(); return text.includes(q) || (q.length > 3 && q.includes(text)); };
    const found = [];
    for (const {key, civics} of finder.subjects.values()) {
      if (finderKeys.includes(key)) continue;
      const count = [...civics].filter(id => playableCivics.has(id)).length;
      if (!count) continue;
      const label = subjectLabel(key);
      const alias = hit(label) ? '' : [...subjectAliases.get(key) || []].find(hit);
      if (!hit(label) && !alias) continue;
      found.push({key, label, alias, count, starts: label.toLowerCase().startsWith(q)});
    }
    return found.sort((a, b) => b.starts - a.starts || b.count - a.count).slice(0, 8);
  }

  function finderHtml(q) {
    const lines = [];
    const suggestions = subjectSuggestions(q);
    if (suggestions.length) {
      lines.push(['Find civics that affect', suggestions.map(s => button('finder-add',
        `${escape(s.label)}${s.alias ? ` <small>(${escape(s.alias)})</small>` : ''} <small>${SUBJECT_KINDS[finder.subjects.get(s.key).kind]} · ${s.count}</small>`,
        s.key, '', `${plural(s.count, 'civic')} ${s.count === 1 ? 'affects' : 'affect'} ${s.label}`)).join(''), '', 'data-kind="suggest"']);
    }
    if (finderKeys.length) {
      // The effect chips fold behind a toggle that shows how many are on.
      const toggle = `<div class="pills finder-more"><button class="finder-toggle" data-action="finder-toggle" aria-expanded="${finderEffectsOpen}" aria-controls="finder-effects" title="Choose which effects count as a match">Filter by effect <small>${finderEffects.size} of ${FINDER_EFFECTS.length}</small></button></div>`;
      const names = subjectLabels(finderKeys);
      lines.push(['Affects', finderKeys.map(key => button('finder-remove', `${escape(names.get(key))} <span aria-hidden="true">×</span>`,
        key, 'active', `Remove ${names.get(key)}`)).join(''), toggle]);
      lines.push(['How', FINDER_EFFECTS.map(([effect, label, title]) =>
        `<button class="${finderEffects.has(effect) ? 'active' : ''}" data-action="finder-effect" data-value="${effect}" aria-pressed="${finderEffects.has(effect)}" title="${title}">${label}</button>`).join(''),
        '', `id="finder-effects" ${finderEffectsOpen ? '' : 'hidden'}`]);
    } else if (!q && build.civics.length) {
      const counts = finder.touched(build.civics);
      const order = {job: 0, topic: 1, resource: 2, stratum: 3};
      const top = [...counts].sort(([a, x], [b, y]) => order[finder.subjects.get(a).kind] - order[finder.subjects.get(b).kind] || y - x).slice(0, 6);
      const names = subjectLabels(top.map(([key]) => key));
      if (top.length) lines.push(['Your civics affect', top.map(([key]) => button('finder-add', escape(names.get(key)), key, '', `Show civics that also affect ${names.get(key)}`)).join('')]);
    } else if (!q) {
      lines.push(['', '<small class="finder-hint">Search a job, resource or topic, such as Politician, Unity or Slaves.</small>']);
    }
    return lines.map(([label, html, after = '', attrs = '']) =>
      `<div class="finder-line" ${attrs}>${label ? `<span>${label}</span>` : ''}<div class="pills">${html}</div>${after}</div>`).join('');
  }

  function statValue(stat, value) {
    const n = Number(value);
    if (!Number.isFinite(n)) return value;
    const shown = percentStat(stat) ? `${+(n * 100).toFixed(2)}%` : `${+n.toFixed(2)}`;
    return n > 0 ? `+${shown}` : shown.replace('-', '−');
  }

  // One line of plain text per fact; effectText colours the numbers and links the names.
  function factText(f) {
    const job = f.job ? entries[f.job]?.name || pretty(f.job) : '';
    const via = f.via ? ` through ${entries[f.via]?.name || pretty(f.via)}` : '';
    const conditions = f.conditional ? ' (with conditions)' : '';
    const resource = key => entries[`resource:${key}`]?.name || pretty(key);
    if (f.effect === 'jobs') return `Adds ${job} jobs${via}${conditions}`;
    if (f.removes) return `Removes ${job} jobs${conditions}`;
    if (f.effect === 'change') {
      if (f.variant) return `Turns ${job} into ${entries[f.variant].name}${conditions}`;
      return (f.relation === 'gates' ? `Changes who can work ${job}` : `Changes which pops take ${job}`) + conditions;
    }
    const change = f.resource ? `${f.side === 'upkeep' ? 'upkeep' : 'produces'} ${statValue('', f.value)} ${resource(f.resource)}`
      : `${modifierLabel(f.stat)} ${statValue(f.stat, f.value)}`;
    if (f.effect === 'via') return `Grants ${job}${via}: ${change}${conditions}`;
    if (job && f.resource) return `${job} ${change}${conditions}`;
    return `${job ? `${job}: ` : ''}${change}${conditions}`;
  }

  const factScore = list => list.reduce((sum, f) => sum + EFFECT_WEIGHT[f.effect], 0);
  // Grants of one job merge into one line: "Adds Politician jobs, also through Noble Estates".
  function factLines(list) {
    const hits = f => finderKeys.filter(key => f.subjects.has(key)).length;
    const ranked = [...list].sort((a, b) => hits(b) - hits(a) || EFFECT_WEIGHT[b.effect] - EFFECT_WEIGHT[a.effect]);
    // Facts that name a chosen subject no earlier fact named come first, so the visible
    // lines show why the civic matches each subject.
    const covered = new Set(), first = [], rest = [];
    for (const f of ranked) {
      const fresh = finderKeys.filter(key => f.subjects.has(key) && !covered.has(key));
      (fresh.length ? first : rest).push(f);
      for (const key of fresh) covered.add(key);
    }
    const sorted = [...first, ...rest];
    const grants = new Map(), texts = [];
    for (const f of sorted) {
      if (f.effect !== 'jobs') { texts.push(factText(f)); continue; }
      if (!grants.has(f.job)) {
        grants.set(f.job, {direct: false, vias: new Set(), conditional: true});
        texts.push(f.job);
      }
      const grant = grants.get(f.job);
      if (f.via) grant.vias.add(entries[f.via]?.name || pretty(f.via));
      else grant.direct = true;
      grant.conditional &&= f.conditional;
    }
    return [...new Set(texts.map(text => {
      const grant = grants.get(text);
      if (!grant) return text;
      const vias = [...grant.vias];
      const through = vias.length > 2 ? `${vias.slice(0, 2).join(', ')} and others` : vias.join(' and ');
      return `Adds ${entries[text]?.name || pretty(text)} jobs${through ? `${grant.direct ? ', also' : ''} through ${through}` : ''}${grant.conditional ? ' (with conditions)' : ''}`;
    }))];
  }

  // Only the selected tab is in the tab order; the arrow keys move between tabs.
  const planetTabs = () => `<div class="subtabs" role="tablist" aria-label="Planet sections">${PLANET_TABS.map(([id, label]) =>
    `<button role="tab" id="tab-${id}" aria-selected="${tab === id}" aria-controls="stage-body" tabindex="${tab === id ? 0 : -1}" data-action="planet-tab" data-value="${id}">${label}</button>`).join('')}</div>`;

  function firstRunHint() {
    if (hintDismissed) return '';
    return `<div class="off-notice first-run-hint" role="note">
      <p>Empire Architect builds a Stellaris empire from your species, origin, ethics, authority and civics.</p>
      <small>Start with a species type, or keep Automatic. <button class="link" data-action="dismiss-hint">Dismiss</button></small>
    </div>`;
  }

  // While one tradition tree is open the list controls are out of the way; the back link returns to the trees.
  const treeOpen = () => ((view === 'wiki' && wikiKind === 'tradition') || (view === 'planet' && tab === 'tradition')) && !query && !!Traditions.tree(traditionTree);

  function stageHead() {
    switch (view) {
      case 'species': return stageTitle('Species type', 'Choose a species type, or keep Automatic to leave it open.') + firstRunHint();
      case 'origin': return stageTitle('Origin', 'Choose how your empire begins.') + filterRow();
      case 'ethics': return stageTitle('Ethics &amp; authority', `Spend ${(limits.minEthics ?? 0) < limits.ethics ? `${limits.minEthics ?? 0} to ${limits.ethics}` : limits.ethics} ethic points on the wheel. Then choose an authority.`);
      case 'civics': return stageTitle('Civics', `Choose up to ${plural(check.civicLimit, 'civic')}.`, `<span class="slot-counter ${check.slotsFull ? 'is-over' : ''}">${slotText(check)}</span>`) + filterRow();
      case 'review': return stageTitle('Review', 'What your picks add up to.');
      case 'planet': return stageTitle('Planet', 'Test your empire on one planet.')
        + `<div class="planet-controls">${planetSettings()}${presetControl()}</div>` + planetTabs()
        + (tab === 'effects' || treeOpen() ? '' : filterRow());
      case 'compare': return stageTitle('Compare', '') ;
      case 'wiki': return stageTitle('Encyclopedia', 'Look up any civic, ethic, tech, building or job.') + (treeOpen() ? '' : filterRow());
    }
  }

  function stageFoot() {
    const i = STEPS.findIndex(s => s.id === view);
    if (i < 0) return '';
    const back = STEPS[i - 1], next = STEPS[i + 1] || {id:'planet', label:'Planet'};
    return `${back ? button('go', 'Back', back.id, '', `Back to ${back.label}`) : '<span></span>'}${button('go', `Next: ${next.label}`, next.id, 'primary')}`;
  }

  function wheelHTML() {
    const selectedSet = new Set(build.ethics);
    const maxEthics = limits.ethics;
    const minEthics = limits.minEthics ?? 0;
    const remaining = maxEthics - check.points;
    const needed = Math.max(0, minEthics - check.points);
    const rangeText = minEthics < maxEthics ? `${minEthics} to ${maxEthics}` : `${maxEthics}`;
    const isGestalt = selectedSet.has(GESTALT_ID);
    const heldOn = axis => axis ? build.ethics.find(e => ETHIC_AXIS.get(e) === axis) : null;
    const itemName = id => entries[id]?.name || pretty(id);

    const cx = 174, cy = 174, rInner = 86, rOuter = 136;
    const polar = (angleDeg, radius) => {
      const rad = (angleDeg - 90) * Math.PI / 180;
      return [cx + radius * Math.cos(rad), cy + radius * Math.sin(rad)];
    };

    const spokeLines = [];
    for (let i = 0; i < 6; i++) {
      const [x1, y1] = polar(i * 30, rOuter + 14);
      const [x2, y2] = polar(i * 30 + 180, rOuter + 14);
      spokeLines.push(`<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="rgba(98,162,188,0.16)" stroke-width="1"/>`);
    }

    const activeRays = [];
    const nodes = [];
    const nodeState = new Map();
    for (const s of WHEEL_SPOKES) {
      for (const [tier, id, radius] of [['normal', s.normal, rInner], ['fanatic', s.fanatic, rOuter]]) {
        if (!entries[id]) continue;
        const [x, y] = polar(s.angle, radius);
        const sel = selectedSet.has(id);
        const cost = ethicCost(id);
        const held = heldOn(s.axis);
        const extra = cost - (held && !sel ? ethicCost(held) : 0);
        const canPick = sel || check.points + extra <= maxEthics;
        const note = `${itemName(id)} — ${plural(cost, 'ethic point')}`;
        const unavailable = `Unavailable: would put you over ${maxEthics} points`;
        nodeState.set(id, {sel, canPick});
        if (sel) {
          activeRays.push(`<line x1="${cx}" y1="${cy}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="rgba(232,198,120,0.55)" stroke-width="2" stroke-linecap="round"/>`);
        }
        nodes.push(`<button class="ethic-node ${tier==='fanatic'?'is-fanatic':''} ${sel?'is-selected':''} ${canPick?'':'is-unavailable is-dimmed'}"
          style="left:${(x/348*100).toFixed(2)}%;top:${(y/348*100).toFixed(2)}%"
          data-action="wheel-ethic" data-value="${id}"
          title="${escape(canPick ? note : `${note}. ${unavailable}`)}"
          aria-label="${escape(canPick ? note : `${note}. ${unavailable}`)}"
          aria-pressed="${sel}"${canPick ? '' : ' aria-disabled="true"'}>
          ${ethicArt(id)}
        </button>`);
      }
    }

    if (entries[GESTALT_ID]) {
      const sel = isGestalt;
      const cost = ethicCost(GESTALT_ID);
      const canPick = sel || check.points + cost <= maxEthics;
      const note = `${itemName(GESTALT_ID)} — ${plural(cost, 'ethic point')}. Can share the wheel with a 1-point ethic`;
      const unavailable = `Unavailable: would put you over ${maxEthics} points`;
      nodeState.set(GESTALT_ID, {sel, canPick});
      nodes.push(`<button class="ethic-node is-gestalt ${sel?'is-selected':''} ${canPick?'':'is-unavailable is-dimmed'}"
        style="left:50%;top:50%"
        data-action="wheel-ethic" data-value="${GESTALT_ID}"
        title="${escape(canPick ? note : `${note}. ${unavailable}`)}"
        aria-label="${escape(canPick ? note : `${note}. ${unavailable}`)}"
        aria-pressed="${sel}"${canPick ? '' : ' aria-disabled="true"'}>
        ${ethicArt(GESTALT_ID)}
      </button>`);
    }

    const authorities = creationOptions.filter(e => e.kind === 'authority');
    // Errors the build already has are not the candidate's fault.
    const known = new Set([...check.errors, check.ethicsText]);
    const authTiles = authorities.map(a => {
      const sel = build.authority === a.id;
      const reason = sel ? '' : candidate(a.id).blocking.find(text => !known.has(text)) || '';
      return `<button class="authority-tile ${sel?'is-selected':''} ${reason?'is-conflict':''}"
        data-action="wheel-authority" data-value="${a.id}"
        aria-label="${name(a.id)}${reason ? ' — ' + escape(reason) : ''}" aria-pressed="${sel}">
        ${iconImg(a.id, true)}
        <span>${name(a.id)}</span>
      </button>`;
    }).join('');


    // Every node's name, in the order the ring runs: the right column reads 12 o'clock to 5, the left 11 to 6.
    const nameLine = id => {
      const {sel, canPick} = nodeState.get(id);
      const full = itemName(id), [, prefix = '', rest = full] = /^(Fanatic )?(.*)$/.exec(full);
      return `<span class="wheel-name ${id.startsWith('ethic_fanatic_') ? 'is-fanatic' : ''} ${sel ? 'is-selected' : ''} ${canPick ? '' : 'is-unavailable'}">${ethicArt(id)}<span>${prefix ? `<span class="wheel-name-prefix">${prefix}</span>` : ''}<span class="wheel-name-rest">${escape(rest)}</span></span></span>`;
    };
    const nameGroup = s => `<div class="wheel-name-group">${[s.normal, s.fanatic].filter(id => nodeState.has(id)).map(nameLine).join('')}</div>`;
    const nameColumn = (spokes, extra = '') => `<div class="wheel-names" aria-hidden="true">${spokes.map(nameGroup).join('')}${extra}</div>`;
    const leftSpokes = WHEEL_SPOKES.filter(s => s.angle > 150).reverse();
    const rightSpokes = WHEEL_SPOKES.filter(s => s.angle <= 150);
    const gestaltName = nodeState.has(GESTALT_ID) ? `<div class="wheel-name-group">${nameLine(GESTALT_ID)}</div>` : '';

    const legend = `Inner ring: 1 point. Outer ring: Fanatic, 2 points.${entries[GESTALT_ID] ? ` Centre: Gestalt Consciousness, ${ethicCost(GESTALT_ID)} points.` : ''} Pick one ethic per axis;${entries[GESTALT_ID] ? ' a Gestalt empire can add one 1-point ethic.' : ''} Spend ${rangeText} points in all.`;
    const advice = remaining < 0
      ? `${plural(-remaining, 'point')} over the ${maxEthics}-point limit. Remove an ethic or replace a fanatic ethic with its normal version.`
      : needed > 0 ? (check.ethicsText || `Spend ${plural(needed, 'point')} more on the wheel.`) : '';

    return `
      <p class="wheel-legend">${escape(legend)}</p>
      <div class="wheel-card ethics-step">
        <div class="wheel-header">
          <h3>Ethics</h3>
          <div class="wheel-points">
            ${ethicPips(check.points, maxEthics)}
            <span>${check.points} of ${maxEthics} point${maxEthics === 1 ? '' : 's'}</span>
            ${build.ethics.length ? button('clear-ethics', 'Reset', '', 'link') : ''}
          </div>
        </div>
        <div class="wheel-body">
        ${nameColumn(leftSpokes)}
        <div class="wheel-canvas">
          <svg class="wheel-svg" viewBox="0 0 348 348" aria-hidden="true">
            <circle cx="${cx}" cy="${cy}" r="${rOuter + 14}" fill="none" stroke="rgba(88,152,178,0.12)" stroke-width="1" stroke-dasharray="3 5"/>
            <circle cx="${cx}" cy="${cy}" r="${rOuter}" fill="none" stroke="rgba(232,198,120,0.22)" stroke-width="1"/>
            <circle cx="${cx}" cy="${cy}" r="${rInner}" fill="none" stroke="rgba(60,216,178,0.28)" stroke-width="1"/>
            <circle cx="${cx}" cy="${cy}" r="36" fill="rgba(11,26,38,0.65)" stroke="rgba(108,186,212,0.28)" stroke-width="1"/>
            <g stroke="#dbbb7f" stroke-width=".8" opacity=".68">
              ${Array.from({length:120},(_,i)=>`<path transform="rotate(${i*3} 174 174)" d="M174 14v-${i%10===0?8:i%5===0?5:2}"/>`).join('')}
            </g>
            ${spokeLines.join('')}
            ${activeRays.join('')}
          </svg>
          ${nodes.join('')}
        </div>
        ${nameColumn(rightSpokes, gestaltName)}
        </div>
      </div>
      ${advice ? `<p class="wheel-advice" role="status">${escape(advice)}</p>` : ''}

      <div class="authority-section ethics-authority">
        <div class="row">
          <h3>Authority</h3>
        </div>
        <div class="authority-grid">${authTiles}</div>
      </div>`;
  }

  let foldedModifierNames;
  function modifierName(stat) {
    const names = DATA.modifierNames || {};
    if (Object.hasOwn(names, stat)) return names[stat];
    if (!foldedModifierNames) foldedModifierNames = new Map(Object.entries(names).map(([key, label]) => [key.toLowerCase(), label]));
    return foldedModifierNames.get(String(stat).toLowerCase());
  }
  const visibleRow = html => String(html).replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
  function uniqueRows(rows) {
    const seen = new Set();
    return rows.filter(row => {
      const key = visibleRow(row);
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }

  function searchable(e) {
    if (!search.has(e.id)) {
      const text = [e.id, e.name, unmark(e.desc), unmark(e.effects), ...(aliases[e.id] || [])];
      function walk(script) {
        for (const [k,,v] of script) {
          text.push(k, modifierName(k));
          if (Array.isArray(v)) walk(v); else text.push(v, entries[v]?.glossaryOnly ? '' : entries[v]?.name);
        }
      }
      walk(e.script);
      for (const id of e.variants || []) text.push(entries[id]?.name,...(aliases[id] || []));
      for (const key of targets.get(e.id) || []) text.push(key, entries[key]?.name);
      for (const rel of civicRelations.get(e.id) || []) {
        text.push(rel.job, entries[rel.job]?.name, rel.variant, entries[rel.variant]?.name, rel.via, entries[rel.via]?.name, rel.detail, rel.relation);
      }
      for (const linked of links.get(e.id) || []) {
        if (entries[linked]?.kind === 'job' || entries[linked]?.kind === 'variant') text.push(linked, entries[linked].name);
      }
      search.set(e.id, text.join(' ').replaceAll('_',' ').toLowerCase());
    }
    return search.get(e.id);
  }

  function getAffectedJobs(b) {
    const jobIds = new Set(Object.keys(b.jobs || {}));
    for (const cid of b.civics || []) {
      for (const key of targets.get(cid) || []) {
        if (entries[key]?.kind === 'job' && eligible(key, b)) jobIds.add(key);
      }
      for (const rel of civicRelations.get(cid) || []) {
        if (rel.job && entries[rel.job]?.kind === 'job' && eligible(rel.job, b)) jobIds.add(rel.job);
      }
    }
    return [...jobIds].sort((a, bId) => (entries[a]?.name || a).localeCompare(entries[bId]?.name || bId));
  }

  function effectConditions(trigger, jobId, b) {
    if (!trigger) return '';
    const conditions = Rules.conditions(trigger, b).items;
    return `<details class="ledger-condition"><summary>Conditions</summary>${conditionRows(conditions,jobId)}</details>`;
  }

  function resourceLedger(group, job, b) {
    const {resource: key, rows, total} = group;
    const upkeep = rows[0].side === 'upkeep';
    const resourceId = `resource:${key}`;
    const line = (source, modifier, value, cls='') =>
      `<div class="ledger-line ${cls}"><div>${source}</div><span>${modifier}</span><strong>${value}</strong></div>`;
    const body = [line('Source', 'Modifier', 'Monthly', 'ledger-head')];
    for (const row of rows) {
      let subtotal = 0, baseCount = 0, adjusted = false;
      for (const term of row.lines) {
        const {kind, id, trigger, rate, delta} = term;
        const workforce = kind === 'workforce' || kind === 'bonus';
        if (kind === 'base' || kind === 'flat') {
          subtotal += delta;
          baseCount++;
        } else if (!adjusted) {
          if (baseCount > 1) body.push(line('Subtotal', '', amount(subtotal), 'ledger-subtotal'));
          adjusted = true;
        }
        let source;
        if (kind === 'limit') source = escape(term.name);
        else if (kind === 'base' && !trigger) source = upkeep ? 'Base upkeep' : 'Base production';
        else if (kind === 'base' && id === job.id) source = 'Conditional base';
        else if (id && entries[id]) {
          source = ref(id);
          if (entries[id].kind === 'building' && b.buildings[id] > 1) source += ` × ${b.buildings[id]}`;
        } else source = trigger ? 'Conditional effect' : names(term.name,job.id);
        if (workforce) source += `<small>${kind === 'bonus' ? 'Bonus workforce' : 'Workforce'}</small>`;
        const modifier = kind === 'limit' ? `${number(rate * 100)}%`
          : workforce || kind === 'mult' ? percent(rate,upkeep) : kind === 'flat' ? 'Flat' : '';
        body.push(line(source, modifier, amount(delta)));
        if (trigger) body.push(effectConditions(trigger, job.id, b));
      }
      if (rows.length > 1) body.push(line('Subtotal', '', amount(row.net), 'ledger-subtotal'));
    }
    if (rows.length > 1 || rows[0].lines.length > 1) body.push(line('Total', '', amount(total), 'ledger-total'));
    return `<details class="output-resource">
      <summary><span class="resource-name">${socket(resourceId)}${name(entries[resourceId] ? resourceId : key)}</span><strong>${amount(total)}</strong></summary>
      <div class="output-ledger">${body.join('')}</div>
    </details>`;
  }

  function localLedgerRow(stat) {
    const {key, total, lines: records} = stat;
    const label = modifierLabel(key);
    const lines = records.map(rec => {
      let source, detail = '', status = '', cls = '';
      if (rec.status === true && !rec.condition) {
        source = 'Base';
      } else if (rec.status === true) {
        if (rec.sourceId) {
          source = ref(rec.sourceId);
          detail = escape(rec.condition);
        } else source = escape(rec.condition);
      } else if (rec.status === false) {
        source = escape(rec.condition || 'Conditional effect');
        status = 'Not met';
        cls = 'is-muted';
      } else {
        source = escape(rec.condition || 'Conditional effect');
        status = 'Unknown condition';
        cls = 'is-muted';
      }
      return `<div class="ledger-line ${cls}"><div><span>${source}</span>${detail ? `<small class="condition-text">${detail}</small>` : ''}${status ? `<small class="condition-status">${status}</small>` : ''}</div><span></span><strong>${statAmount(key, rec.value, undefined, label)}</strong></div>`;
    });
    if (records.length > 1) {
      lines.push(`<div class="ledger-line ledger-total"><div>Total</div><span></span><strong>${statAmount(key, total, undefined, label)}</strong></div>`);
    }
    return `<details class="output-resource output-stat">
      <summary><span class="resource-name">${whole(label)}</span><strong>${statAmount(key, total, undefined, label)}</strong></summary>
      <div class="output-ledger"><div class="ledger-line ledger-head"><div>Source</div><span></span><strong>Monthly</strong></div>${lines.join('')}</div>
    </details>`;
  }

  function sourceSideHTML(title, side, job, b, stats) {
    const content = side.resources.length || (stats && side.stats.length)
      ? `${side.resources.map(group => resourceLedger(group, job, b)).join('')}${stats ? side.stats.map(localLedgerRow).join('') : ''}`
      : '<small>None</small>';
    return `<section class="output-side"><h4>${title}</h4>${content}</section>`;
  }

  function renderSourceBreakdown(job, b) {
    const ledger = Economy.ledger(job, b);
    const resourceSummary = sourceSideHTML('Produces', ledger.produces, job, b, true)
      + sourceSideHTML('Upkeep', ledger.upkeep, job, b, false);
    const planet = ledger.planet.length
      ? `<section class="output-side"><h4>Planet and empire</h4>${ledger.planet.map(localLedgerRow).join('')}</section>`
      : '';
    return `<div class="job-output">
      ${ledger.hasOutput ? `<div class="output-summary">${resourceSummary}${planet}</div>` : '<small>No modeled resource output, upkeep or planet effects.</small>'}
      ${drawer('Calculation notes',list(job.notes,undefined,effectText))}
    </div>`;
  }

  // Each job with the civics' effect on its monthly output, for the Planet page.
  function jobEffectRows() {
    if (effectRows) return effectRows;
    const jobIds = getAffectedJobs(valid);
    if (!jobIds.length) return effectRows = [];
    const sampleJobs = Object.fromEntries(jobIds.map(id => [id, valid.jobs[id] || limits.popUnit]));
    const withBuild = Economy.calculate({...valid, jobs: sampleJobs});
    const withoutCivics = Economy.calculate({...valid, civics: [], jobs: sampleJobs});
    const baseById = new Map(withoutCivics.jobs.map(j => [j.id, j]));

    // Sort: swapped jobs first, then jobs with resource deltas, then alphabetical
    return effectRows = withBuild.jobs.map(j => {
      const base = baseById.get(j.id);
      const swapped = j.variant && j.variant !== base?.variant;
      const deltaKeys = [...new Set([...Object.keys(j.net), ...Object.keys(base?.net || {})])];
      const deltas = deltaKeys.map(k => ({ key: k, delta: (j.net[k] || 0) - (base?.net?.[k] || 0) })).filter(d => Math.abs(d.delta) > 1e-8);
      return { j, base, swapped, deltas };
    }).sort((a, b) => Number(!!b.swapped) - Number(!!a.swapped) || b.deltas.length - a.deltas.length || (entries[a.j.id]?.name || a.j.id).localeCompare(entries[b.j.id]?.name || b.j.id));
  }

  function jobEffectsHTML() {
    const rows = jobEffectRows();
    if (!rows.length) return valid.civics.length ? `<div class="empty-state">
      <p>Your civics change no jobs. Add jobs on the Jobs tab to see how they respond.</p>
      ${button('planet-tab', 'Open Jobs', 'job', 'primary')}
    </div>` : `<div class="empty-state">
      <p>Choose a civic or add jobs to your planet.</p>
      ${button('go', 'Choose civics', 'civics', 'primary')}
    </div>`;
    const byName = new Map();
    for (const {j} of rows) {
      const key = entries[j.id]?.name || j.id;
      if (!byName.has(key)) byName.set(key, []);
      byName.get(key).push(j);
    }
    const labels = new Map();
    for (const group of byName.values()) {
      if (group.length < 2) continue;
      jobLabels(group.map(j => entries[j.id])).forEach((label, i) => labels.set(group[i].id, label === 'Standard' ? '' : label));
    }
    const jobName = id => {
      const label = labels.get(id), e = entries[id];
      return label ? link(id, `${label} ${e?.name || id}`) : ref(id);
    };
    return `<div class="effects-list">
      <h3>Monthly change from civics</h3>
      ${rows.map(({j, deltas}) => `
        <div class="job-impact-card ${`#effects:${j.id}` === inspected ? 'current' : ''}" data-job-focus="${escape(j.id)}">
          <div class="row">
            <div class="row" style="justify-content:flex-start;gap:.65rem;min-width:0">
              <div style="min-width:0">
                <div class="row" style="justify-content:flex-start;flex-wrap:wrap;gap:.4rem">
                  <strong>${jobName(j.id)}</strong>
                  ${j.variant ? `<span class="swap-badge">→ ${ref(j.variant)}</span>` : ''}
                </div>
                <small>${plural(j.pops, 'pop')}</small>
              </div>
            </div>
            ${button('simulate', 'Test on Planet', j.id, 'link')}
          </div>
          ${deltas.length ? `<div class="delta-strip">${deltas.map(d => `<span class="delta-pill">${resource(d.key)} ${amount(d.delta)}</span>`).join('')}</div>`
            : '<small>No change in output</small>'}
        </div>`).join('')}
    </div>`;
  }

  const scaleKey = scale => String(scale).replace(/^(?:\w+\.)*/, '').replace(/\|+$/, '');
  const scaleBase = key => key.split('|')[0];
  function scaleInfo(scale) {
    const key = scaleKey(scale), labels = DATA.scaleLabels || {};
    const info = Object.hasOwn(labels, key) ? labels[key] : labels[scaleBase(key)];
    return info && (info.name || info.phrase) ? info : null;
  }
  function scaleSuffix(scale) {
    const info = scaleInfo(scale);
    if (!info) return ' (scaled in game)';
    const {name, phrase, suffix} = info;
    return phrase ? ` ${phrase}${suffix ? ` ${suffix}` : ''}` : ` × ${name}${suffix ? ` ${suffix}` : ''}`;
  }
  function scaleLabel(scale) {
    const info = scaleInfo(scale);
    if (!info) return '';
    const {name, phrase, suffix} = info;
    return [phrase ? phrase.replace(/^per\s+/i, '') : name, suffix].filter(Boolean).join(' ');
  }

  const pickList = () => [valid.origin, valid.authority, ...valid.ethics, ...valid.civics].filter(id => entries[id]);

  function ascensionCard(card) {
    const names = card.governments.map(gov =>
      button('focus', escape(gov.name || pretty(gov.id)), gov.id, 'link'))
      .join('<span class="ascension-or"> or </span>');
    const ruler = card.rulerTitle
      ? `Ruler title: ${card.rulerTitle.from ? `${escape(card.rulerTitle.from)} → ` : ''}${escape(card.rulerTitle.to)}`
      : '';
    const rows = card.modifiers.map(({stat, value}) => {
      const label = modifierHTML(stat, card.variantId);
      return `<div class="stat-row"><span>${label}</span>${statAmount(stat, value, undefined, label)}</div>`;
    });
    const chips = rows.length ? `<div class="stat-grid">${uniqueRows(rows).join('')}</div>` : '';
    return `<li class="ascension-card">
      ${socket(card.variantId || valid.authority, 'is-lg', true)}
      <div class="ascension-meta">
        <span class="ascension-path">${escape(card.path)} · ${escape(card.choice)}</span>
        <div class="ascension-gov">${names}</div>
        ${ruler ? `<small>${ruler}</small>` : ''}
        ${chips}
      </div>
    </li>`;
  }

  function ascensionSummaryHTML() {
    const rows = Governments.ascensionCards(valid).map(ascensionCard);
    return drawer(`After ascension${rows.length ? ` (${rows.length})` : ''}`,
      rows.length ? `<p class="inspector-hint">Governments your build can reach after an ascension path.</p><ul class="ascension-list">${rows.join('')}</ul>` : '<p>No ascension choice changes this government.</p>');
  }

  function governmentSummaryHTML() {
    const result = Governments.current(valid);
    const label = id => entries[id] ? ref(id) : escape(pretty(id));
    let current;
    if (result.id) {
      const titles = entries[result.id] ? governmentTitles(entries[result.id]) : { ruler: '' };
      current = `<div class="gov-current">
        <p>${ref(result.id)}</p>
        ${titles.ruler ? `<small>Ruler title: ${escape(titles.ruler)}</small>` : ''}
        ${result.unknown.length ? `<p>May also depend on ${result.unknown.map(label).join(', ')}.</p>` : ''}
      </div>`;
    } else if (result.ties.length) {
      const parts = [`<p>Depends on ${result.ties.map(label).join(', ')}${result.unknown.length ? ` or on ${result.unknown.map(label).join(', ')}` : ''}.</p>`];
      current = parts.join('');
    } else {
      current = `<p>Depends on ${result.unknown.length ? result.unknown.map(label).join(', ') : 'unknown conditions'}.</p>`;
    }
    return `<section class="gov-summary">
      <h3>Government</h3>
      ${current}
    </section>`;
  }

  // Civics and the origin that are off for the planet still count on the Review page.
  function offNotice() {
    const off = [build.origin, ...build.civics].filter(id => build.disabled.includes(id));
    if (!off.length) return '';
    const turnOn = id => button('power', 'turn on', id, 'link', `Turn ${entries[id]?.name || pretty(id)} on for this planet`);
    return `<div class="off-notice"><p>Off on this planet: ${off.map(id => `${ref(id)} (${turnOn(id)})`).join(', ')}.</p>
      <small>This page counts them. The Planet page and Compare leave them out.</small></div>`;
  }

  // The checks the nav and the sidebar show, in the stage: conflicts, ethic points, requirements the app cannot verify.
  function reviewStatus() {
    const {conflicts, short} = Views.tally(check);
    const tone = Views.ethicsTone(check, {seen: ethicsSeen});
    const lines = [];
    if (short && tone.points === 'note') lines.push(`<p class="review-line is-note"><span class="review-dot" aria-hidden="true"></span> <span>To do: spend ${plural(short, 'ethic point')}.</span> ${button('go', 'Choose ethics', 'ethics', 'link')}</p>`);
    else if (short) lines.push(`<p class="review-line">${mark(false)} <span>${plural(short, 'more ethic point')} needed.</span> ${button('go', 'Choose ethics', 'ethics', 'link')}</p>`);
    if (!build.authority) lines.push(`<p class="review-line${tone.authority === 'bad' ? '' : ' is-note'}">${tone.authority === 'bad' ? mark(false) : '<span class="review-dot" aria-hidden="true"></span>'} <span>No authority picked.</span> ${button('go', 'Choose an authority', 'ethics', 'link')}</p>`);
    const detail = report({...check, ethicsTodo: 0});
    if (!conflicts.length && !lines.length && !detail) lines.push(`<p class="review-line">${mark(true)} <span>No conflicts. Every requirement checks out.</span></p>`);
    else if (!conflicts.length && !short && build.authority) lines.unshift(`<p class="review-line">${mark(true)} <span>No conflicts.</span></p>`);
    return `<section class="review-status" aria-label="Checks">${lines.join('')}${detail}</section>`;
  }

  function summaryHTML() {
    const picks = pickList();
    if (!picks.length) return `<div class="summary-view">${governmentSummaryHTML()}${ascensionSummaryHTML()}<div class="empty-state">
      <p>Pick an origin, ethics and civics to see what they add up to.</p>
      ${button('go', 'Choose an origin', 'origin', 'primary')}
    </div></div>`;
    const {rows, conditional:apart} = Economy.summarize(picks, {modifiers, conditional}, valid);
    rows.sort((a, b) => modifierLabel(a.stat).localeCompare(modifierLabel(b.stat)));
    const modifierRows = rows.map(({stat, total, sources}) => `<details class="summary-row">
      <summary><span>${modifierHTML(stat)}</span>${statAmount(stat, total, undefined, modifierLabel(stat))}</summary>
      <div class="summary-sources">${sources.map(s => `<div class="stat-row"><span>${ref(s.id)}</span>${statAmount(stat, s.value, undefined, modifierLabel(stat))}</div>`).join('')}</div>
    </details>`).join('');
    const conditionalRows = apart.map(({id, stat, value, trigger, scale, applies}) => {
      const label = scale === undefined ? '' : scaleLabel(scale);
      const scaled = `<small>${label ? `Scaled by ${escape(label)} in game.` : 'Scaled in game.'} Not included above.</small>`;
      return `<div class="summary-conditional">
      <div class="stat-row"><span>${ref(id)}: ${modifierHTML(stat, id)}</span>${statAmount(stat, value, undefined, modifierLabel(stat))}</div>
      ${scale === undefined ? effectConditions(trigger, id, valid) : scaled}
      ${scale === undefined && applies === false ? '<small>Condition not met.</small>' : ''}
    </div>`;
    }).join('');
    return `<div class="summary-view">
      ${reviewStatus()}
      ${offNotice()}
      ${governmentSummaryHTML()}
      <h3>Empire modifiers</h3>
      ${modifierRows ? `<div class="summary-rows">${modifierRows}</div>` : '<p>These picks add no flat modifiers.</p>'}
      ${ascensionSummaryHTML()}
      ${drawer(`Conditional effects (${apart.length})`, conditionalRows)}
      ${sharedEffects()}
    </div>`;
  }

  // Variants are listed by their base job with the swap the empire works shown first.
  function variantUnlocks(bases) {
    const contexts = namesakes(bases.flatMap(base => base.items).map(item => entries[item.id]));
    const note = id => contexts.has(id) ? `<small>${escape(contexts.get(id))}</small>` : '';
    const credit = from => from.map(ref).join(', ');
    const statusText = {eligible: 'Eligible, not active', uncertain: 'Condition unconfirmed', inactive: 'Not active'};
    return bases.map(({base, active, activeFrom, items}) => {
      if (!active) {
        const list = items.map(({id, from}) =>
          `<li><span class="unlock-name">${ref(id)}${note(id)}</span><small>${credit(from)}</small></li>`).join('');
        return `<ul class="unlock-list">${list}</ul>`;
      }
      const activeItem = `<li data-base="${escape(base)}">
        <span class="unlock-name">${ref(base)} <span class="swap-badge">→ ${ref(active)}</span>${note(active)}</span>
        <small>${activeFrom ? credit(activeFrom) : 'Active for this empire'}</small>
      </li>`;
      const others = items.filter(item => item.id !== active);
      if (!others.length) return `<div class="unlock-variants" data-base="${escape(base)}"><ul class="unlock-list">${activeItem}</ul></div>`;
      const otherItems = others.map(({id, from, status}) =>
        `<li><span class="unlock-name">${ref(id)}${note(id)}</span><small>${statusText[status]} · ${credit(from)}</small></li>`).join('');
      return `<div class="unlock-variants" data-base="${escape(base)}">
        <ul class="unlock-list">${activeItem}</ul>
        <details class="more-details"><summary>Other variants unlocked (${others.length})</summary><ul class="unlock-list">${otherItems}</ul></details>
      </div>`;
    }).join('');
  }

  function unlocksHTML() {
    const {picks, groups} = Views.unlocks(valid);
    if (!picks.length) return '<p class="inspector-hint">Pick an origin, ethics or civics to see what they unlock.</p>';
    const unlocks = groups.map(group => {
      if (group.kind === 'variant') return drawer(`Job variants (${group.bases.length})`, variantUnlocks(group.bases));
      const contexts = namesakes(group.items.map(item => entries[item.id]));
      const items = group.items.map(({id, from}) =>
        `<li><span class="unlock-name">${ref(id)}${contexts.has(id) ? `<small>${escape(contexts.get(id))}</small>` : ''}</span><small>${from.map(ref).join(', ')}</small></li>`).join('');
      return drawer(`${labels[group.kind]} (${group.items.length})`, `<ul class="unlock-list">${items}</ul>`);
    });
    return `<div class="dossier-section"><h2>Unlocks</h2>
      <p class="inspector-hint">Entries your picks unlock, grouped by type.</p>
      ${unlocks.join('') || '<p>No linked buildings, policies or edicts.</p>'}
    </div>`;
  }

  // The effects a relation adds to a shared job, as short stat labels.
  function effectPartText(part) {
    if (part.kind === 'produces') return `Produces ${amount(part.value)} ${resource(part.key)}`;
    if (part.kind === 'upkeep') return `Upkeep ${resource(part.key)} ${plainNumber(part.value)}`;
    if (part.kind === 'stat') {
      const label = modifierLabel(part.key);
      return `${whole(label)} ${statAmount(part.key, part.value, undefined, label)}`;
    }
    if (part.kind === 'per_pop') return `Jobs per pop ${amount(part.value)}`;
    return names(part.detail, part.civic);
  }

  // Jobs and modifiers that two or more of the build's civics both change.
  function sharedEffects() {
    const {pairs} = Views.sharedEffects(valid);
    const overlapping = shared.size ? `<p class="inspector-hint">Civics that change the same job or resource as yours.</p>${button('partners', `Show overlapping civics (${shared.size})`, '', 'wide primary')}` : '';
    const jobEffects = effects => effects.map(({civic, parts}) => `<div class="source-row">
          <div class="source-row-head">${ref(civic)}</div>
          <div style="font-size:.82rem">${parts.map(effectPartText).join(', ')}</div>
        </div>`).join('');
    return pairs.length ? drawer(`Shared effects between your civics (${pairs.length})`, '<p class="inspector-hint">Jobs and modifiers that two or more of your civics change.</p>' + pairs.map(pair => `<div class="shared-item">
        <div class="source-row-head"><b>${ref(pair.key)}</b>${entries[pair.key]?.kind === 'job' ? button('simulate', 'Test on Planet', pair.key, 'link') : ''}</div>
        <span>${pair.civics.map(ref).join(', ')}</span>
        ${jobEffects(pair.effects)}
      </div>`).join('') + overlapping) : overlapping;
  }

  function jobEffectsDossier(jobRow) {
    const e = entries[jobRow.variant || jobRow.id];
    const affectingCivics = valid.civics.filter(cid =>
      (targets.get(cid)?.has(jobRow.id)) || (civicRelations.get(cid) || []).some(r => r.job === jobRow.id)
    );
    return `
      <div class="dossier-header">
        ${socket(jobRow.variant || jobRow.id, 'is-hero', true)}
        <div>
          <h2>${name(jobRow.variant || jobRow.id)}</h2>
          ${jobRow.variant ? `<small>Base job: ${ref(jobRow.id)}</small>` : ''}
        </div>
      </div>
      <div class="dossier-section">
        <h3>Monthly output for ${plural(jobRow.pops, 'pop')}</h3>
        ${renderSourceBreakdown(jobRow, valid)}
      </div>
      ${requirements(e, valid)}
      ${description(e, valid)}
      ${affectingCivics.length ? `<div class="dossier-section">
        <h3>Active civics</h3>
        <div class="source-chips">${affectingCivics.map(cid => `<span class="source-chip is-civic">${ref(cid)}</span>`).join('')}</div>
      </div>` : ''}
      ${view === 'planet' ? '' : button('simulate', 'Test on Planet', jobRow.id, 'wide primary')}
      ${drawer('All civic interactions for this job', evidence(jobRow.id, valid))}`;
  }

  // First unmet requirement of a civic as a short sentence, or an error from the candidate build.
  function blockReason(e, result) {
    const find = (items, inverted) => {
      for (const node of items) {
        if (node.ok !== false) continue;
        if (node.type === 'leaf') {
          const target = node.conflict || (typeof node.value === 'string' && entries[node.value] && node.value);
          const text = node.conflict || node.text.replace(/^./, c => c.toUpperCase());
          return inverted || node.conflict ? `Conflicts with ${text}` : target ? `Needs ${node.text}` : text;
        }
        if (node.op === 'if') continue;
        if (node.op === 'or' && node.items.every(n => n.type === 'leaf' && !n.conflict)) {
          const names = [...new Set(node.items.map(n => n.text))];
          return `Needs ${names.slice(0,2).join(' or ')}${names.length > 2 ? ' or more' : ''}`;
        }
        const found = find(node.items, inverted !== (node.op === 'nor' || node.op === 'nand'));
        if (found) return found;
      }
    };
    const fromTree = Rules.requirements(e, valid).flatMap(s => s.granted ? [] : s.tree.items);
    const reason = find(fromTree, false);
    if (reason) return reason;
    const known = new Set([...check.errors, check.ethicsText]);
    return result.blocking.find(text => !known.has(text)) || result.blocking[0] || '';
  }

  const authorityLabels = {
    is_democratic_authority: 'Democracy',
    is_oligarchic_authority: 'Oligarchic',
    is_dictatorial_authority: 'Dictatorial',
    is_imperial_authority: 'Imperial',
    is_megacorp: 'Corporate',
    is_hive_empire: 'Hive Mind',
    is_machine_empire: 'Machine Intelligence',
  };

  // All ascension flags absent unless an ascension is active.
  function governmentFlags(active = null) {
    const flags = {};
    for (const e of Governments.list()) if (e.ascension) flags[e.ascension.flag] = e.ascension.flag === active;
    return flags;
  }

  function governmentAuthority(e) {
    for (const [key, op, value] of e.possible || []) {
      if (op === '=' && value === 'yes' && authorityLabels[key]) return authorityLabels[key];
    }
    return '';
  }

  function governmentFits(e, ascensionResults) {
    if (Rules.test(e.possible || [], valid, governmentFlags(null)) === true) return true;
    return ascensionResults.some(r => r.id === e.id || (r.id === null && r.ties.includes(e.id)));
  }

  function governmentTitles(e) {
    const t = e.titles || {};
    const pair = (male, female) => {
      if (!male && !female) return '';
      return female && female !== male ? `${male} / ${female}` : (male || female);
    };
    return { ruler: pair(t.ruler, t.rulerFemale), heir: pair(t.heir, t.heirFemale) };
  }

  function ascensionHow(e) {
    const { path, choice, source } = e.ascension;
    const tradition = source.match(/^(.+?) \((tr_[a-z0-9_]+)\)/);
    let how;
    if (tradition && entries[tradition[2]]) {
      const step = source.includes('hive cyberization') ? ' during hive cyberization' : '';
      how = `Finish ${link(tradition[2], tradition[1])}, then choose ${escape(choice)} in the event that follows${step}.`;
    } else if (path === 'Psionic') {
      // shroud.20 rolls on Shroud delves and starts the Shroud Songs chain that offers the choice.
      how = `Delve into the Shroud until the Shroud Songs begin, then choose ${escape(choice)}.`;
    } else {
      const situation = source.split(' (')[0];
      how = `Progress the ${escape(situation)}, then choose ${escape(choice)}.`;
    }
    return `${escape(path)} path. ${how}`;
  }

  function governmentWeight(e, b) {
    const flags = governmentFlags(null);
    return (e.weight || []).map(([key, , value]) => {
      if (key === 'base' || key === 'add') return `<p>${key === 'base' ? 'Base' : 'Add'} ${escape(String(value))}</p>`;
      if (key !== 'modifier' || !Array.isArray(value)) return '';
      let factor = '', add = '', trigger = [];
      for (const row of value) {
        if (row[0] === 'factor') factor = row[2];
        else if (row[0] === 'add') add = row[2];
        else trigger.push(row);
      }
      const op = [add ? `+${add}` : '', factor ? `×${factor}` : ''].filter(Boolean).join(' ');
      const tree = trigger.length ? Rules.conditions(trigger, b, '', { flags }) : null;
      return `<div class="weight-modifier"><p>${escape(op)}${trigger.length ? ' when' : ''}</p>${tree ? conditionRows(tree.items, e.id) : ''}</div>`;
    }).join('');
  }

  function governmentDossier(e, b) {
    const titles = governmentTitles(e);
    const titleRows = [
      titles.ruler ? `<p>Ruler: <b>${escape(titles.ruler)}</b></p>` : '',
      titles.heir ? `<p>Heir: <b>${escape(titles.heir)}</b></p>` : '',
    ].join('');
    const flags = governmentFlags(null);
    const tree = Rules.conditions(e.possible || [], b, '', { flags });
    const conditions = tree.items.length ? `<div class="dossier-section"><h3>Conditions</h3>${conditionRows(tree.items, e.id)}</div>` : '';
    return `
      <div class="dossier-header"><h2>${name(e.id)}</h2></div>
      ${titleRows ? `<div class="gov-titles">${titleRows}</div>` : ''}
      ${e.ascension ? `<p>${ascensionHow(e)}</p>` : ''}
      ${conditions}
      ${description(e, b)}
      ${advancedDrawer(e, governmentWeight(e, b))}`;
  }

  function governmentListHTML(rows, ascensionResults, notes) {
    const groups = new Map();
    for (const r of ascensionResults) groups.set(`${r.path}\u0000${r.choice}`, { path: r.path, choice: r.choice, rows: [] });
    const standard = [];
    for (const e of rows) {
      if (e.ascension) {
        const group = groups.get(`${e.ascension.path}\u0000${e.ascension.choice}`);
        if (group) group.rows.push(e);
      } else standard.push(e);
    }
    const paths = [];
    for (const group of groups.values()) {
      if (!group.rows.length) continue;
      let path = paths.find(p => p.path === group.path);
      if (!path) { path = { path: group.path, choices: [] }; paths.push(path); }
      path.choices.push(group);
    }
    let html = '';
    const rowHtml = e => {
      const note = [notes.get(e.id), e.ascension ? governmentAuthority(e) : ''].filter(Boolean).join(' · ');
      return `<div class="entry ${e.id === inspected ? 'current' : ''}">
        ${button('focus', `${socket(e.id, 'is-lg')}<span class="item-meta"><b>${name(e.id)}</b>${note ? `<small>${escape(note)}</small>` : ''}</span>`, e.id, 'item')}
      </div>`;
    };
    for (const path of paths) {
      let body = '';
      for (const group of path.choices) {
        const sub = group.rows.map(rowHtml).join('');
        if (sub) body += `<h4>${escape(group.choice)}</h4>${sub}`;
      }
      if (body) html += `<section class="wiki-group"><h3>${escape(path.path)}</h3>${body}</section>`;
    }
    if (standard.length) {
      html += `<section class="wiki-group"><h3>Standard governments</h3>${standard.map(rowHtml).join('')}</section>`;
    }
    if (!rows.length) html += '<p class="empty-state">Nothing matches. Clear the search or change what is shown.</p>';
    return html;
  }

  function results() {
    const kind = listKind();
    const clear = $('clear-query');
    if (clear) clear.hidden = !query;
    const q = query.trim().toLowerCase().replaceAll('_',' ');
    if (kind === 'tradition' && (view === 'wiki' || view === 'planet')) return traditionBrowser(q);
    const mode = shows[view];
    const creating = view === 'origin' || view === 'civics';
    const active = new Set(kind && fields[kind] ? selected(build, kind) : []);
    const options = creating ? creationOptions : catalog;
    if ($('finder')) $('finder').innerHTML = finderHtml(q);
    // Authority variants list under Authorities, beside the authority each one replaces.
    const ofKind = e => !kind || e.kind === kind || (kind === 'authority' && e.kind === 'authority_variant');
    let rows = options.filter(e => ofKind(e) && (!q || searchable(e).includes(q)));
    if (view === 'origin' && originSort === 'game') rows.sort((a, b) => a.order - b.order);
    // A planet job shows the name of the variant the build works, so the list sorts by that name.
    if (view === 'planet' && kind === 'job') {
      const shown = new Map(rows.map(e => [e.id, entries[swapOf(e) || e.id].name]));
      rows.sort((a, b) => shown.get(a.id).localeCompare(shown.get(b.id)));
    }
    const found = kind === 'civic' && finderKeys.length ? finder.search(finderKeys, finderEffects) : null;
    if (found) {
      rows = rows.filter(e => found.has(e.id));
      rows.sort((a, b) => factScore(found.get(b.id)) - factScore(found.get(a.id)));
    }
    // Errors the build already has are not the candidate's fault.
    const known = new Set([...check.errors, check.ethicsText]);
    const blockers = result => result.blocking.filter(text => !known.has(text));
    const available = e => !active.has(e.id) && !blockers(candidate(e.id)).length;
    const pinned = kind === 'civic';
    if (kind === 'civic' && mode === 'shared') {
      rows = rows.filter(e => shared.has(e.id));
      rows.sort((a,b) => shared.get(b.id).size - shared.get(a.id).size);
    }
    if (creating && mode === 'fit') rows = rows.filter(e => active.has(e.id) || available(e));
    if (creating && mode === 'possible') rows = rows.filter(e => {
      if (active.has(e.id) || available(e)) return true;
      if (!possible.has(e.id)) possible.set(e.id, Possible.canTake(creation,e.id));
      return possible.get(e.id);
    });
    if (q) {
      const rank = e => e.name.toLowerCase() === q ? 4 : e.variants?.some(id=>entries[id].name.toLowerCase()===q) ? 3 : e.name.toLowerCase().includes(q) ? 2 : e.id.toLowerCase().replaceAll('_',' ').includes(q) ? 1 : 0;
      rows.sort((a,b) => rank(b) - rank(a));
    }
    if (pinned) {
      rows.sort((a,b) => Number(available(b)) - Number(available(a)));
      rows.sort((a,b) => Number(active.has(b.id)) - Number(active.has(a.id)));
      // A pick leaves the list in the order it had, so the row under the pointer stays where it is.
      if (picked) rows = keepOrder(rows, shownIds);
      shownIds = rows.map(e => e.id);
    }
    let duplicateNotes;
    if (view === 'planet' && (kind === 'job' || kind === 'building')) {
      if (mode !== 'all') rows = rows.filter(e => active.has(e.id) || fits(e));
      ({rows, notes:duplicateNotes} = planetRows(rows, active));
    } else duplicateNotes = namesakes(rows, view === 'wiki' && !kind);
    if (view === 'wiki' && kind === 'government') {
      if (mode === 'ascension') rows = rows.filter(e => e.ascension);
      if (mode === 'fit') {
        const ascensionResults = Governments.forAscension(valid);
        rows = rows.filter(e => governmentFits(e, ascensionResults));
      }
    }
    wikiEmpty = !rows.length;
    if (kind === 'government') {
      $('stage-body').innerHTML = governmentListHTML(rows, Governments.forAscension(valid), duplicateNotes);
      return;
    }
    const entryRow = (e, override) => {
      const chosen = active.has(e.id);
      const result = empire.includes(e.kind) && !chosen ? candidate(e.id) : null;
      const conflict = result && blockers(result).length;
      const reason = pinned && conflict ? blockReason(e, result) : '';
      const lines = found ? factLines(found.get(e.id)) : [];
      const jobNote = found ? lines.slice(0, 2).join('; ')
        : kind === 'civic' && mode === 'shared' && shared.has(e.id) ? sharedNote(shared.get(e.id)) : '';
      const swap = swapOf(e);
      const display = swap || e.id;
      const matched = q && e.variants?.find(id=>entries[id].name.toLowerCase()===q);
      const duplicateNote = duplicateNotes.get(e.id);
      const swapNote = swap && entries[swap].name !== entries[e.id].name ? duplicateNote || e.name : '';
      const kindNote = e.kind === 'tradition_variant' ? `Variant of ${entries[e.base].name}`
        : view === 'wiki' && !kind && !e.name.toLowerCase().endsWith((labels[e.kind] || '').toLowerCase()) ? labels[e.kind] : '';
      const note = override ?? (swapNote || (matched ? `Can become ${entries[matched].name}` : jobNote || duplicateNote
        || (e.kind === 'authority_variant' ? `Replaces ${entries[e.base].name}${e.ascension ? ` · ${e.ascension.path} ascension` : ''}` : '')
        || kindNote));
      const isRound = e.kind === 'ethic' || e.kind === 'civic';
      return `<div class="entry ${e.id === inspected ? 'current' : ''} ${chosen?'is-chosen':''} ${conflict?'is-conflict':''}">
        ${button('focus', `${socket(display, `is-lg ${isRound?'is-round':''}`)}<span class="item-meta"><b>${name(display)}</b>${note ? `<small>${effectText(note,e.id,escape)}${lines.length > 2 && note === jobNote ? `; and ${lines.length - 2} more` : ''}</small>` : ''}${offTag(build, e.id)}</span>`, e.id, 'item')}
        ${fields[e.kind] ? iconButton('toggle', chosen ? '−' : '+', e.id, `pick ${chosen?'is-remove':''}`, `${chosen?'Remove':'Add'} ${entries[display].name}`) : ''}
        ${reason ? `<div class="block-reason">${names(reason,e.id)}</div>` : ''}
      </div>`;
    };
    if (view === 'wiki' && kind === 'authority') {
      $('stage-body').innerHTML = authorityGroups(rows, entryRow, q) || '<p class="empty-state">Nothing matches. Clear the search or change what is shown.</p>';
      return;
    }
    if (view === 'origin') {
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
      pageRows = null;
      rowObserver?.disconnect();
      return;
    }
    $('stage-body').innerHTML = rows.slice(0, limit).map(e => entryRow(e)).join('') + (rows.length > limit ? '<div class="more-rows" aria-hidden="true"></div>'
      : rows.length ? '' : '<p class="empty-state">Nothing matches. Clear the search or change what is shown.</p>');
    pageRows = rows.length > limit ? {rows, entryRow} : null;
    rowObserver?.disconnect();
    if (pageRows) watchRows($('stage-body').querySelector('.more-rows'));
  }

  // The civic the last pick or removal changed, and the height its row had under the pointer.
  let picked = null, shownIds = [];

  // The rows in the order they had. Rows the change brings in follow the row that precedes them in the new order.
  function keepOrder(rows, before) {
    const place = new Map(before.map((id, i) => [id, i]));
    const brought = new Map();
    let anchor = '';
    for (const e of rows) {
      if (place.has(e.id)) { anchor = e.id; continue; }
      if (!brought.has(anchor)) brought.set(anchor, []);
      brought.get(anchor).push(e);
    }
    const kept = rows.filter(e => place.has(e.id)).sort((a, b) => place.get(a.id) - place.get(b.id));
    return [...(brought.get('') || []), ...kept.flatMap(e => [e, ...(brought.get(e.id) || [])])];
  }

  // Scrolls the list so the picked row is back at the height it had before the list changed.
  function holdRow({id, top}) {
    const row = document.querySelector(`#stage-body [data-action="toggle"][data-value="${id}"]`)?.closest('.entry');
    if (!row) return;
    const body = $('stage-body');
    const scroller = getComputedStyle(body).overflowY === 'visible' ? document.scrollingElement : body;
    scroller.scrollTop += row.getBoundingClientRect().top - top;
  }

  // The list renders 50 rows at a time. A marker after the last row loads the next 50 when it
  // comes within a screen of view, so scrolling never waits on a button or a full re-render.
  // The list scrolls in its own box on wide screens and with the window on narrow ones; the
  // observer's root is whichever scrolls, so its margin reaches below the visible rows.
  let pageRows = null, rowObserver = null, wikiEmpty = false;
  function watchRows(marker) {
    const body = $('stage-body');
    const root = getComputedStyle(body).overflowY === 'visible' ? null : body;
    if (rowObserver?.root !== root) {
      rowObserver?.disconnect();
      rowObserver = new IntersectionObserver(moreRows, {root, rootMargin: '100% 0px'});
    }
    rowObserver.observe(marker);
  }
  function moreRows(found, observer) {
    const marker = found.find(f => f.isIntersecting)?.target;
    if (!marker) return;
    observer.unobserve(marker);
    if (!pageRows || !marker.isConnected) return;
    const {rows, entryRow} = pageRows;
    marker.insertAdjacentHTML('beforebegin', rows.slice(limit, limit + 50).map(e => entryRow(e)).join(''));
    limit += 50;
    if (limit >= rows.length) { marker.remove(); pageRows = null; }
    // Observing again reports the marker's position at once, so a tall screen keeps filling.
    else observer.observe(marker);
  }

  // Tradition trees. The game's traditions screen groups traditions into trees: an adoption effect,
  // five traditions that unlock one another, and a finishing effect. The Encyclopedia and the
  // Planet's tradition tab browse them the same way; the Planet tab adds a pick button to each.
  let traditionTree = '', traditionVariants = 'fit';
  const TREE_TILE = 6.5, TREE_GAP = 1.75;

  // The entry the build sees in a tradition's place: the swap that applies, or the tradition itself.
  const shownTradition = id => Traditions.variants(id, valid).active || id;
  const treeIcon = (id, category, cls = 'is-lg') => entries[id].icon ? socket(id, cls)
    : `<span class="icon-socket ${cls}"><img src="${escape(category.icon)}" alt=""></span>`;
  const treeStrip = category => Traditions.ids(category).map(id => entries[id].icon ? iconImg(id)
    : `<img src="${escape(category.icon)}" alt="">`).join('');

  function conditionPhrase(node) {
    if (node.type === 'leaf') return node.text;
    const parts = (node.items || []).map(conditionPhrase).filter(Boolean);
    return node.op === 'or' ? parts.join(' or ') : node.op === 'nor' ? `none of: ${parts.join(', ')}` : parts.join(' and ');
  }
  function variantCondition(id) {
    const trigger = entries[id].script.find(([key]) => key === 'trigger')?.[2];
    if (!trigger) return '';
    const text = Rules.conditions(trigger, valid, '', {scope: 'the empire', rootScope: 'the empire'}).items.map(conditionPhrase).join(', ');
    return text.charAt(0).toUpperCase() + text.slice(1);
  }

  // The trees that match the search and the Show filter, each with the traditions the search found in it.
  function treeCards(q) {
    const fitOnly = shows[view] === 'fit';
    const cards = [];
    for (const category of Traditions.trees()) {
      const open = Traditions.available(category, valid);
      if (fitOnly && open === false) continue;
      const found = q ? [...new Set(Traditions.ids(category).flatMap(id => [id, ...(entries[id].swaps || [])])
        .filter(id => searchable(entries[id]).includes(q)).map(id => entries[id].base || id))] : [];
      const named = !!q && (category.name.toLowerCase().includes(q) || category.id.replaceAll('_', ' ').includes(q));
      if (q && !named && !found.length) continue;
      cards.push({category, open, found, named});
    }
    if (q) cards.sort((a, b) => Number(b.named) - Number(a.named) || b.found.length - a.found.length);
    return cards;
  }

  function treeCard({category, open, found}) {
    const ids = Traditions.ids(category);
    const mine = view === 'planet' ? ids.filter(id => selected(build, 'tradition').includes(id)).length : 0;
    const note = open === false ? 'Not open to your empire' : open === null ? 'Requirements not verified'
      : mine ? `${mine} of ${ids.length} adopted` : '';
    const hits = found.slice(0, 4);
    return `<div class="tree-card ${open === false ? 'is-closed' : ''}">
      <button class="tree-face" data-action="tree-open" data-value="${escape(category.id)}">
        <span class="tree-card-head"><span class="icon-socket is-lg"><img src="${escape(category.icon)}" alt=""></span>
          <span class="item-meta"><b>${escape(category.name)}</b>${note ? `<small>${escape(note)}</small>` : ''}</span></span>
        <span class="tree-strip" aria-hidden="true">${treeStrip(category)}</span>
      </button>
      ${hits.length ? `<div class="tree-hits">${hits.map(id => `<button class="tree-chip" data-action="tree-open" data-value="${escape(category.id)}" data-focus="${escape(id)}">${name(id)}</button>`).join('')}${found.length > hits.length ? `<small>and ${found.length - hits.length} more</small>` : ''}</div>` : ''}
    </div>`;
  }

  function treeTile(category, member, pickable) {
    const id = member.id, shown = shownTradition(id);
    const chosen = selected(build, 'tradition').includes(id);
    return `<div class="tree-slot ${chosen ? 'is-chosen' : ''}" style="grid-column:${member.column + 1} / span 2;grid-row:${member.row + 1}">
      <button class="tree-tile ${shown === inspected || id === inspected ? 'current' : ''}" data-action="focus" data-value="${escape(shown)}">
        ${treeIcon(shown, category)}<b>${name(shown)}</b>${shown !== id ? '<small>Variant for your empire</small>' : ''}</button>
      ${pickable ? iconButton('toggle', chosen ? '−' : '+', id, `pick ${chosen ? 'is-remove' : ''}`, `${chosen ? 'Remove' : 'Add'} ${entries[shown].name}`) : ''}</div>`;
  }

  // The conditional effects of a tree's bonus lie open, so the page shows what the bonus does.
  // The effects this empire cannot get stay folded.
  const openEffects = html => html.replace(/<details class="(drawer|conditional-group)" ?>(?=<summary>(?!Not met))/g, '<details class="$1" open>');

  // The adoption or finishing effect of a tree, with the effects the way a tradition's popup lists them.
  function treeBonus(category, id, label, pickable) {
    const shown = shownTradition(id), e = entries[shown];
    const chosen = selected(build, 'tradition').includes(id);
    return `<section class="tree-bonus ${id === category.finish ? 'is-finish' : ''}" aria-label="${escape(label)}">
      <div class="tree-bonus-head">
        ${button('focus', `${treeIcon(shown, category)}<span class="item-meta"><small>${escape(label)}</small><b>${name(shown)}</b></span>`, shown, `item ${shown === inspected ? 'current' : ''}`)}
        ${pickable ? iconButton('toggle', chosen ? '−' : '+', id, `pick ${chosen ? 'is-remove' : ''}`, `${chosen ? 'Remove' : 'Add'} ${e.name}`) : ''}
      </div>
      <div class="tree-bonus-body">${openEffects(description(e, valid))}</div>
    </section>`;
  }

  // Swaps of the tree's traditions: those that fit the build, or all of them.
  function treeVariantList(category) {
    const all = traditionVariants === 'all';
    const groups = Traditions.ids(category).map(id => {
      const found = Traditions.variants(id, valid);
      const list = all ? [...found.fits, ...found.others] : found.fits;
      if (!list.length) return '';
      return `<div class="tree-variant-group"><h4>${name(id)}</h4>${list.map(v => {
        const note = variantCondition(v);
        return `<div class="entry ${v === inspected ? 'current' : ''} ${v === found.active ? 'is-chosen' : ''}">
          ${button('focus', `${treeIcon(v, category)}<span class="item-meta"><b>${name(v)}</b>${note ? `<small>${escape(note)}</small>` : ''}</span>`, v, 'item')}
          ${v === found.active ? '<small class="tree-applies">Applies to your empire</small>' : found.fits.includes(v) ? '<small class="tree-applies">Fits your empire</small>' : ''}
        </div>`;
      }).join('')}</div>`;
    }).filter(Boolean);
    return groups.join('') || `<p class="tree-note">${all ? 'These traditions have no variants.' : 'No variant of these traditions applies to your empire.'}</p>`;
  }

  function treeView(category) {
    const pickable = view === 'planet';
    const {rows} = Traditions.grid(category);
    const pitch = TREE_TILE + TREE_GAP, height = rows * pitch - TREE_GAP;
    const at = new Map(category.members.map(m => [m.id, m]));
    const links = Traditions.links(category);
    const paths = links.map(({from, to}) => {
      const a = at.get(from), b = at.get(to);
      if (a.row === b.row) {
        // Tiles hide the line except across the gap between them.
        return `M${a.column + 1} ${a.row * pitch + TREE_TILE / 2}H${b.column + 1}`;
      }
      // Parents of one row bend at different heights, so a child with two parents reads as two lines.
      const siblings = [...new Set(links.filter(l => at.get(l.from).row === a.row).map(l => l.from))]
        .sort((x, y) => at.get(x).column - at.get(y).column);
      const top = a.row * pitch + TREE_TILE, bottom = b.row * pitch;
      const bend = top + (bottom - top) * (siblings.indexOf(from) + 1) / (siblings.length + 1);
      return `M${a.column + 1} ${top}V${bend}H${b.column + 1}V${bottom}`;
    });
    const open = Traditions.available(category, valid);
    const tree = category.potential.length ? Rules.conditions(category.potential, valid, '', {scope: 'the empire', rootScope: 'the empire'}) : null;
    const variantCount = Traditions.ids(category).reduce((n, id) => n + (entries[id].swaps?.length || 0), 0);
    return `<div class="tree-view">
      ${button('tree-back', '← All tradition trees', '', 'link back-link')}
      <div class="tree-title"><span class="icon-socket is-hero"><img src="${escape(category.icon)}" alt=""></span>
        <div><h3>${escape(category.name)}</h3><p>${escape(Traditions.description(category, valid))}</p></div></div>
      ${tree?.items.length ? `<details class="requirements"><summary>${mark(open)}Requirements</summary>${conditionRows(tree.items, category.id)}</details>` : ''}
      ${treeBonus(category, category.adopt, 'Adoption effect', pickable)}
      <div class="tree-board" style="--tile-h:${TREE_TILE}rem;--tile-gap:${TREE_GAP}rem;--rows:${rows}">
        <svg class="tree-links" viewBox="0 0 6 ${height}" preserveAspectRatio="none" aria-hidden="true">${paths.map(d => `<path d="${d}"/>`).join('')}</svg>
        ${category.members.map(m => treeTile(category, m, pickable)).join('')}
      </div>
      ${treeBonus(category, category.finish, 'Finishing effect', pickable)}
      ${variantCount ? `<section class="tree-variants"><div class="tree-variants-head"><h3>Variants (${variantCount})</h3>
        ${pills('tree-variants', 'Show', [['fit', 'Fits my empire', 'Variants that apply to the open build.'], ['all', 'All variants', 'Variants for every kind of empire.']], traditionVariants)}</div>
        ${treeVariantList(category)}</section>` : ''}
    </div>`;
  }

  function traditionBrowser(q) {
    pageRows = null;
    rowObserver?.disconnect();
    if (q) traditionTree = '';
    const category = Traditions.tree(traditionTree);
    if (!category) traditionTree = '';
    if (category) { wikiEmpty = false; $('stage-body').innerHTML = treeView(category); return; }
    const cards = treeCards(q);
    wikiEmpty = !cards.length;
    $('stage-body').innerHTML = cards.length ? `<div class="tree-grid">${cards.map(treeCard).join('')}</div>`
      : '<p class="empty-state">Nothing matches. Clear the search or change what is shown.</p>';
  }

  // The tradition's place in its tree, and the swaps that replace it.
  function traditionFacts(e) {
    const base = e.kind === 'tradition_variant' ? entries[e.base] : e;
    const category = Traditions.treeOf(base.id);
    if (!category) return '';
    const link = button('tree-open', `${escape(category.name)} tree`, category.id, 'link', 'Show the whole tree');
    const slot = base.id === category.adopt ? 'the adoption effect' : base.id === category.finish ? 'the finishing effect'
      : `tradition ${category.members.findIndex(m => m.id === base.id) + 1} of ${category.members.length}`;
    const needs = category.members.find(m => m.id === base.id)?.requires || [];
    const lines = [`<p>${e.kind === 'tradition_variant' ? `Variant of ${ref(base.id)}, ` : ''}${e.kind === 'tradition_variant' ? slot : slot.charAt(0).toUpperCase() + slot.slice(1)} in the ${link}.</p>`];
    if (needs.length) lines.push(`<p>Needs ${needs.map(ref).join(' and ')}.</p>`);
    if (e.kind === 'tradition_variant') {
      lines.push(`<p>Replaces ${ref(base.id)} for empires that meet its requirements.</p>`);
    }
    return `<div class="tree-facts" data-tree="${escape(category.id)}">${lines.join('')}</div>`;
  }

  function traditionVariantsDrawer(e) {
    if (e.kind !== 'tradition' || !e.swaps?.length) return '';
    const found = Traditions.variants(e.id, valid);
    return drawer(`Variants (${e.swaps.length})`, e.swaps.map(v => {
      const note = variantCondition(v);
      return `<div class="tree-variant-row">${ref(v)}${v === found.active ? ' <small class="tree-applies">Applies to your empire</small>' : ''}${note ? `<small>${escape(note)}</small>` : ''}</div>`;
    }).join(''));
  }

  // Each authority with its variants folded beneath it, ordered by ascension path. A search
  // keeps an authority whose variants match and opens its group.
  function authorityGroups(rows, entryRow, q) {
    const groups = new Map();
    for (const e of rows) {
      const base = e.kind === 'authority_variant' ? e.base : e.id;
      if (!groups.has(base)) groups.set(base, []);
      if (e.kind === 'authority_variant') groups.get(base).push(e);
    }
    const civicOf = e => e.script.find(([key]) => key === 'trigger')?.[2].find(([key]) => key === 'has_civic')?.[2];
    const noteOf = e => e.ascension ? `${e.ascension.path} ascension: ${e.ascension.choice}`
      : civicOf(e) ? `With ${entries[civicOf(e)]?.name || pretty(civicOf(e))}` : 'Other requirements';
    return [...groups].sort(([a], [b]) => entries[a].name.localeCompare(entries[b].name)).map(([base, variants]) => {
      variants.sort((a, b) => (a.ascension?.path || '~').localeCompare(b.ascension?.path || '~') || a.name.localeCompare(b.name));
      const open = q || openGroups.has(base) || variants.some(v => v.id === inspected);
      const fold = variants.length ? `<details class="drawer variant-group" data-base="${escape(base)}" ${open ? 'open' : ''}>
        <summary>${escape(entries[base].name)} variants (${variants.length})</summary>
        <div class="drawer-body">${variants.map(v => entryRow(v, noteOf(v))).join('')}</div></details>` : '';
      return entryRow(entries[base]) + fold;
    }).join('');
  }

  // A script's file as its mod name and a path relative to the mod root.
  function sourceText(source) {
    const at = source.indexOf(':');
    const mod = at < 0 ? 'Stellaris' : source.slice(0, at);
    let file = at < 0 ? source : source.slice(at + 1);
    if (/^(?:[A-Za-z]:)?[\\/]/.test(file)) {
      file = file.replaceAll('\\', '/');
      const start = file.search(/(?:^|\/)(?:common|events|gfx|interface|localisation|sound|music|portraits|flags)\//);
      if (start >= 0) file = file.slice(start === 0 ? 0 : start + 1);
    }
    return `${mod === 'vanilla' ? 'Stellaris' : mod} · ${file}`;
  }

  // data.js leaves out script keys only this drawer shows; scripts.js holds every full script.
  const advancedDrawer = (e, weight = '') => `<details class="drawer lazy-script" data-value="${escape(e.id)}"><summary>Advanced: game script</summary>
    <div class="drawer-body">
      ${weight ? `<h4>Selection weight</h4>${weight}` : ''}
      <h4>Game script</h4>
      <small>${escape(sourceText(e.source))}</small>
      <pre>Loading…</pre>
    </div></details>`;
  let fullScripts;
  const loadScripts = () => fullScripts ??= new Promise((resolve, reject) => {
    const tag = document.createElement('script');
    tag.src = 'scripts.js';
    tag.onload = () => resolve(globalThis.SCRIPTS);
    tag.onerror = () => { fullScripts = undefined; tag.remove(); reject(); };
    document.head.append(tag);
  });

  function scriptText(block, pad='') {
    return block.map(([k,op,v]) => `${pad}${k} ${op} ${Array.isArray(v) ? `{\n${scriptText(v, pad+'  ')}\n${pad}}` : v}`).join('\n');
  }

  function modifierHTML(stat, context) {
    const linked = DATA.names?.modifierLinks?.[stat];
    return linked ? tokenText(linked, context) : whole(modifierLabel(stat), context);
  }
  function modifierLabel(stat) {
    const [, job, perPop] = stat.match(/^job_(\w+?)_(?:add|(per_pop))$/) || [];
    if (entries[job]?.kind === 'job') return `${entries[job].name} jobs${perPop ? ' per pop' : ''}`;
    return modifierName(stat) || pretty(stat.replace(/_(add|mult)$/,'')
      .replace(/^planet_jobs_/, '').replace(/^add_attunement_/, 'attunement_to_')
      .replace(/^empire_size_/, 'empire_size_from_').replace(/_produces$/, '_output'));
  }

  // generate.py lists the stats the game shows as percentages.
  const percentStats = new Set(DATA.percentStats);
  const percentStat = stat => percentStats.has(stat) || stat.endsWith('_mult');

  function statAmount(stat, value, key, label='') {
    if (!Number.isFinite(+value)) return escape(value);
    const inverse = key === 'upkeep' || key === 'cost' ||
      (!/_(?:workforce|produces)_(?:add|mult)$/.test(stat) &&
        (lowerIsBetter.test(stat.replaceAll('_',' ')) || lowerIsBetter.test(visibleRow(label))));
    return percentStat(stat) ? percent(+value,inverse) : amount(+value,inverse);
  }

  // Modifier stat rows for an effect block from generate.py.
  function modifierRows(stats, e, b) {
    return (stats || []).flatMap(([stat, value]) => {
      if (Array.isArray(value) || !Number.isFinite(+value)) return [];
      const [, job, perPop] = stat.match(/^job_(\w+?)_(?:add|(per_pop))$/) || [];
      if (job && entries[job]?.kind === 'job') {
        const shown = e.kind === 'building' ? job : (Economy.activeVariant(entries[job], b) || job);
        return [`<div class="stat-row"><span>${ref(shown)} jobs${perPop ? ' per pop' : ''}</span>${amount(+value)}</div>`];
      }
      const label = modifierHTML(stat, e.id);
      return [`<div class="stat-row"><span>${label}</span>${statAmount(stat, +value, undefined, modifierLabel(stat))}</div>`];
    });
  }

  const twoDecimals = n => (Math.abs(+n) < 0.005 ? 0 : +n).toFixed(2);
  const jobNumber = new Intl.NumberFormat('en', {maximumFractionDigits:2, signDisplay:'exceptZero', useGrouping:false}).format;
  const jobDecimal = new Intl.NumberFormat('en', {minimumFractionDigits:2, maximumFractionDigits:2, signDisplay:'exceptZero', useGrouping:false}).format;
  const contentOnly = new Set(['has_force_of_will_dlc', 'ideologies_enabled']);
  function contentOnlyTrigger(trigger) {
    return Array.isArray(trigger) && trigger.length > 0 && trigger.every(([key,,value]) => {
      if (contentOnly.has(String(key || '').toLowerCase())) return value === 'yes';
      return Array.isArray(value) && contentOnlyTrigger(value);
    });
  }
  function modifierBlockActive(block, b) {
    const get = name => Array.isArray(block) ? block.find(([k]) => k === name)?.[2] : undefined;
    const trigger = get('potential') ?? get('trigger');
    if (!trigger) return true;
    const ok = Rules.test(trigger, b);
    return ok === true || (ok === null && contentOnlyTrigger(trigger));
  }
  function resourceBlocks(entry, side, b) {
    const blocks = [];
    for (const [key,,block] of entry.script || []) {
      if (key !== 'resources' || !Array.isArray(block)) continue;
      for (const [field,,amounts] of block) {
        if (field !== side || !Array.isArray(amounts)) continue;
        const trigger = resourceScope(amounts.find(([k]) => k === 'trigger')?.[2]);
        let ok = trigger ? Rules.test(trigger, b) : true;
        // Event flags are absent unless the build carries them.
        if (ok === null && trigger && /has_country_flag/.test(JSON.stringify(trigger))) ok = false;
        blocks.push({amounts, trigger, ok});
      }
    }
    return blocks;
  }
  function pickResourceBlock(entry, side, b) {
    const blocks = resourceBlocks(entry, side, b);
    const possible = blocks.filter(block => block.ok !== false);
    return possible.find(block => block.ok === true) || possible[0];
  }
  function resourceKeys(entry, side, b) {
    const blocks = resourceBlocks(entry, side, b);
    const sure = blocks.filter(block => block.ok === true);
    const possible = sure.length ? sure : blocks.filter(block => block.ok !== false);
    const keys = [];
    for (const {amounts} of possible) {
      for (const [key,,value] of amounts) {
        if (['trigger','potential','mult','multiplier'].includes(key) || Array.isArray(value) || !Number.isFinite(+value)) continue;
        if (!keys.includes(key)) keys.push(key);
      }
    }
    return keys;
  }
  function jobModifiers(entry, b) {
    const stats = new Map();
    const add = block => {
      if (!Array.isArray(block)) return;
      for (const [stat,,value] of block) {
        if (stat === 'modifier' && Array.isArray(value)) { add(value); continue; }
        if (['potential','trigger','custom_tooltip','show_only_custom_tooltip','mult','multiplier'].includes(stat)) continue;
        if (Array.isArray(value) || !Number.isFinite(+value)) continue;
        stats.set(stat, (stats.get(stat) || 0) + +value);
      }
    };
    for (const [key,,block] of entry.script || []) {
      if (!Array.isArray(block)) continue;
      if (['modifier','planet_modifier','country_modifier'].includes(key)) add(block);
      else if (/^triggered_(?:planet_|country_)?modifier$/.test(key) && modifierBlockActive(block, b)) {
        const mult = block.find(([k]) => k === 'mult' || k === 'multiplier')?.[2];
        // A scoped modifier scale such as colony.modifier:x reads zero unless the modifier exists.
        if (typeof mult === 'string' && /(?:^|\.)modifier:/.test(mult)) continue;
        add(block.find(([k]) => k === 'modifier')?.[2] || block);
      }
    }
    return [...stats];
  }
  function grantedJobs(entry, b) {
    const counts = new Map(), possible = new Map();
    const add = (target, block, max = false) => {
      if (!Array.isArray(block)) return;
      for (const [key,,value] of block) {
        if (key === 'modifier' && Array.isArray(value)) { add(target, value, max); continue; }
        const job = key.match(/^job_(\w+?)_add$/)?.[1];
        if (!job || entries[job]?.kind !== 'job' || Array.isArray(value) || !Number.isFinite(+value)) continue;
        const amount = +value;
        target.set(job, max ? Math.max(target.get(job) || 0, amount) : (target.get(job) || 0) + amount);
      }
    };
    for (const [key,,block] of entry.script || []) {
      if (!Array.isArray(block)) continue;
      if (['modifier','planet_modifier','country_modifier'].includes(key)) add(counts, block);
      else if (/^triggered_(?:planet_|country_)?modifier$/.test(key)) {
        const get = name => block.find(([k]) => k === name)?.[2];
        const trigger = get('potential') ?? get('trigger');
        const ok = trigger ? Rules.test(trigger, b) : true;
        if (ok === true) add(counts, get('modifier') || block);
        else if (ok === null) add(possible, get('modifier') || block, true);
      }
    }
    return counts.size ? counts : possible;
  }
  function jobConversionLine(job, plural, b) {
    const inputs = resourceKeys(job, 'upkeep', b).map(resource);
    const outputs = [], negative = [];
    const seen = new Set();
    const addOutput = (html, label, neg = false) => {
      const key = label.toLowerCase();
      if (seen.has(key)) return;
      seen.add(key);
      (neg ? negative : outputs).push({html, label});
    };
    for (const key of resourceKeys(job, 'produces', b))
      addOutput(resource(key), visibleRow(resource(key)));
    for (const [stat, value] of jobModifiers(job, b)) {
      const label = modifierLabel(stat);
      if (value < 0) addOutput(escape(label), label, true);
      else addOutput(escape(label), label);
    }
    if (!inputs.length && !outputs.length && !negative.length) return '';
    const positives = outputs.map(item => item.html);
    const negs = negative.map(item => item.html);
    let text = positives.join(', ');
    if (negs.length) {
      const reduced = negs.map(item => `reduce ${item}`).join(', ');
      text = text ? `${text} and ${reduced}` : reduced;
    }
    if (!text) return '';
    const head = escape(plural || job.plural || job.name);
    return inputs.length
      ? `<p class="job-conversion">${head} turn ${inputs.join(' or ')} into ${text}</p>`
      : `<p class="job-conversion">${head} produce ${text}</p>`;
  }
  function buildingJobEffects(e, b) {
    if (e.kind !== 'building') return '';
    const keepCivics = new Set(valid?.civics || []);
    const keepEthics = new Set(valid?.ethics || []);
    const structuralAuthorities = new Set(['auth_hive_mind', 'auth_machine_intelligence', 'auth_corporate']);
    const keepAuthority = valid?.authority || structuralAuthorities.has(b.authority);
    const droppedCivics = (b.civics || []).filter(id => !keepCivics.has(id));
    const machineSpecies = droppedCivics.some(id => {
      const potential = entries[id]?.script?.find(([key]) => key === 'potential')?.[2];
      return JSON.stringify(potential || '').includes('"species_archetype"') &&
        JSON.stringify(potential || '').includes('"MACHINE"');
    });
    const jobBuild = {
      ...b,
      species: machineSpecies ? 'MACHINE' : b.species,
      civics: (b.civics || []).filter(id => keepCivics.has(id)),
      ethics: (b.ethics || []).filter(id => keepEthics.has(id) || id === 'ethic_gestalt_consciousness'),
      authority: keepAuthority ? b.authority : '',
    };
    const labels = DATA.labels || {};
    const counts = grantedJobs(e, jobBuild);
    if (!counts.size) return '';
    const production = new Map(), upkeep = new Map(), modifiers = new Map();
    const conversion = [];
    const addResources = (map, block, divisor) => {
      if (!block) return;
      const scale = block.amounts.find(([key]) => key === 'mult' || key === 'multiplier')?.[2];
      const factor = Number.isFinite(+scale) ? +scale : 1;
      for (const [key,,value] of block.amounts) {
        if (['trigger','potential','mult','multiplier'].includes(key) || Array.isArray(value) || !Number.isFinite(+value)) continue;
        const amount = (+value) * factor * divisor;
        map.set(key, (map.get(key) || 0) + amount);
      }
    };
    for (const [jobId, count] of counts) {
      if (!count) continue;
      const base = entries[jobId];
      if (!base) continue;
      const activeId = Economy.activeVariant(base, jobBuild) || jobId;
      const variant = entries[activeId] || base;
      const line = jobConversionLine(base, variant.plural || variant.name || base.plural || base.name, jobBuild);
      if (line && !conversion.includes(line)) conversion.push(line);
      const produced = pickResourceBlock(base, 'produces', jobBuild);
      const kept = pickResourceBlock(base, 'upkeep', jobBuild);
      addResources(production, produced, count / 200);
      addResources(upkeep, kept, count / 100);
      for (const [stat, value] of jobModifiers(base, jobBuild))
        modifiers.set(stat, (modifiers.get(stat) || 0) + value * count / 100);
    }
    const parts = [];
    for (const [key, value] of production) parts.push(`<span>${resource(key)} ${twoDecimals(value)}</span>`);
    for (const [stat, value] of modifiers) {
      const label = modifierLabel(stat);
      let shown;
      if (percentStat(stat)) shown = statAmount(stat, value);
      else {
        const inverse = !/_(?:workforce|produces)_(?:add|mult)$/.test(stat) &&
          (lowerIsBetter.test(stat.replaceAll('_',' ')) || lowerIsBetter.test(visibleRow(label)));
        const text = Number.isInteger(value) ? jobNumber(value) : jobDecimal(value);
        shown = colored(text, inverse ? -value : value);
      }
      parts.push(`<span>${escape(label)} ${shown}</span>`);
    }
    const prodLine = parts.length
      ? `<p class="approx-jobs"><b>${escape(labels.approxJobsProduction || 'Approx. Jobs Production')}:</b> ${parts.join(', ')}</p>` : '';
    const upkeepParts = [...upkeep].map(([key, value]) => `<span>${resource(key)} ${twoDecimals(value)}</span>`);
    const upkeepLine = upkeepParts.length
      ? `<p class="approx-jobs"><b>${escape(labels.approxJobsUpkeep || 'Approx. Jobs Upkeep')}:</b> ${upkeepParts.join(', ')}</p>` : '';
    return conversion.join('') + prodLine + upkeepLine;
  }

  // Decision and edict effect blocks: the game's modifier, deposit and tooltip lines, with
  // conditional branches settled for the build.
  function effectBlock(e, b) {
    const ops = e.effectOps;
    if (!Array.isArray(ops) || !ops.length) return '';
    const statGrid = rows => rows.length ? `<div class="stat-grid">${rows.join('')}</div>` : '';
    const heading = text => text ? `<p class="effect-heading">${marked(text, e.id)}</p>` : '';
    const effectHTML = op => {
      if (op.kind === 'tooltip') return effectLines(op.text, e.id);
      if (op.kind === 'modifier') {
        const tooltip = op.tooltip ? effectLines(op.tooltip, e.id) : '';
        const rows = op.action === 'add' && !(op.showOnlyTooltip && op.tooltip) ? modifierRows(op.stats, e, b) : [];
        return heading(op.heading) + tooltip + statGrid(rows);
      }
      if (op.kind === 'deposit') {
        const rows = op.action === 'add' ? modifierRows(op.stats, e, b) : [];
        return heading(op.heading) + statGrid(rows);
      }
      if (op.kind === 'random') {
        const options = (op.options || []).map(option => {
          const inner = (option.ops || []).map(effectHTML).join('');
          return `<div class="conditional-effect">${heading(option.prefix)}${inner}</div>`;
        }).join('');
        return heading(op.heading) + options;
      }
      return '';
    };
    const direct = [], folds = [];
    for (const op of ops) {
      const html = effectHTML(op);
      if (!html) continue;
      if (!op.when?.length) { direct.push(html); continue; }
      const ok = Rules.test(op.when, b);
      if (ok === true) direct.push(html);
      else folds.push({trigger: op.when, ok, html});
    }
    return direct.join('') + conditionalDrawer(e, b, folds);
  }

  // A tradition's custom_tooltip replaces the text the game builds from its modifiers; its
  // custom_tooltip_with_modifiers adds to that text.
  function effects(e, b) {
    if (e.tooltipOnly) e = {...e, script: e.script.filter(([key]) => key !== 'modifier' && key !== 'triggered_modifier')};
    const attunement = [];
    const jobCard = e.kind === 'job' || e.kind === 'variant';
    const hidden = e.script.some(([key,,value]) => key === 'hide_modifiers' && value === 'yes');
    const rows = e.script.flatMap(([key,,block]) => {
      if (!['modifier','planet_modifier','country_modifier','produces','upkeep','cost'].includes(key) || !Array.isArray(block)) return [];
      if (jobCard && ['modifier','planet_modifier','country_modifier'].includes(key)) return [];
      if (block.some(([stat]) => stat === 'custom_tooltip') &&
          block.some(([stat,,v]) => stat === 'show_only_custom_tooltip' && v === 'yes')) return [];
      return block.flatMap(([stat,,v]) => {
        if (Array.isArray(v) || !Number.isFinite(+v)) return [];
        const entity = stat.match(/^add_attunement_(.+)$/)?.[1] ||
          (stat.startsWith('the_') && stat.endsWith('_attunement_mult') ? stat.slice(0, -'_attunement_mult'.length) : '');
        if (entity) {
          attunement.push(`<div class="stat-row"><span>${names(pretty(entity),e.id)}</span>${statAmount(stat,v)}</div>`);
          return [];
        }
        if (hidden && ['modifier','planet_modifier','country_modifier'].includes(key)) return [];
        // job_<id>_add and job_<id>_per_pop grant jobs; the row names the job the build would work.
        const [, job, perPop] = stat.match(/^job_(\w+?)_(?:add|(per_pop))$/) || [];
        if (job && entries[job]?.kind === 'job') {
          return [`<div class="stat-row"><span>${ref(Economy.activeVariant(entries[job], b) || job)} jobs${perPop ? ' per pop' : ''}</span>${amount(+v)}</div>`];
        }
        const label = key === 'produces' ? resource(stat) : key === 'upkeep' || key === 'cost'
          ? `${resource(stat)} ${key}` : modifierHTML(stat,e.id);
        return [`<div class="stat-row"><span>${label}</span>${statAmount(stat,v,key,label)}</div>`];
      });
    });
    const labels = DATA.labels || {};
    const {jobs, other, texts, replaces} = conditionalEffects(e, b);
    const allRows = uniqueRows([...rows, ...jobs]);
    const heading = e.kind === 'building' && labels.planetModifier
      ? `<p class="effect-heading">${escape(labels.planetModifier)}</p>` : '';
    const stats = allRows.length ? heading + `<div class="stat-grid">${allRows.join('')}</div>` : '';
    const jobEffects = buildingJobEffects(e, b);
    const edictHead = e.kind === 'edict' && labels.effects
      ? `<p class="effect-heading">${escape(labels.effects)}</p>` : '';
    const edictLasts = e.kind === 'edict' && e.lasts ? `<p class="edict-lasts">${escape(e.lasts)}</p>` : '';
    const edictHint = e.kind === 'edict' && labels.edictHint ? `<p class="edict-hint">${escape(labels.edictHint)}</p>` : '';
    return {stats: edictHead + edictLasts + effectBlock(e, b) + stats + jobEffects + texts + other + edictHint,
      attunement:drawer('Attunement',attunement.join('')), replaces};
  }

  // Triggered modifier blocks. A building's jobs often sit here, one block per kind of owner:
  // the blocks the build can meet sum to one "+X Job jobs" row, named as the build's variant.
  // The other stats, and jobs that scale with a councilor, fold into a drawer with their conditions.
  // Jobs and variants show these in their output breakdown instead.
  const TRIGGER_META = new Set(['potential', 'trigger', 'mult', 'fix_key', 'should_mult_desc', 'show_if_trigger_false',
    'show_trigger_if_false', 'trigger_false_key_override', 'trigger_true_key_override', 'custom_tooltip', 'description']);
  const effectLineKey = line => {
    let text = String(line).trim();
    while (effectBullet.test(text) || tightBullet.test(text)) text = text.replace(effectBullet, '').replace(tightBullet, '');
    return unmark(text).replace(/\s+/g, ' ').replace(/[:.\s]+$/, '').toLowerCase();
  };
  // One group per condition: met first, then unsettled, then unmet. The summary names the
  // conditions that are not met or not settled; the full list stays under Conditions.
  function conditionalDrawer(e, b, folds) {
    if (!folds.length) return '';
    // Each distinct line appears once, under the most certain condition that shows it.
    const certainty = ok => ok === true ? 2 : ok === null ? 1 : 0;
    const best = new Map();
    for (const item of folds) {
      const key = visibleRow(item.html), previous = best.get(key);
      if (!previous || certainty(item.ok) > certainty(previous.ok)) best.set(key, item);
    }
    const kept = folds.filter(item => best.get(visibleRow(item.html)) === item);
    const groups = new Map();
    for (const {trigger, ok, html} of kept) {
      const key = JSON.stringify(trigger ?? []);
      if (!groups.has(key)) groups.set(key, {trigger, ok, lines: []});
      groups.get(key).lines.push(html);
    }
    const render = list => {
      const merged = new Map();
      for (const {trigger, lines} of list) {
        const open = [...new Set(trigger ? openLeaves(Rules.conditions(trigger, b).items) : [])];
        const summary = open.length ? open.slice(0, 3).join(', ') + (open.length > 3 ? ` and ${open.length - 3} more` : '') : 'Met by this empire';
        const label = summary.charAt(0).toUpperCase() + summary.slice(1);
        if (!merged.has(label)) merged.set(label, {count: 0, blocks: ''});
        const group = merged.get(label);
        group.count += lines.length;
        group.blocks += `<div class="conditional-effect">${lines.join('')}${effectConditions(trigger, e.id, b)}</div>`;
      }
      return [...merged].map(([summary, {count, blocks}]) => `<details class="conditional-group"><summary>${names(summary, e.id)} <small>· ${count}</small></summary>${blocks}</details>`).join('');
    };
    const all = [...groups.values()];
    const unmet = all.filter(g => g.ok === false);
    const unmetCount = unmet.reduce((n, g) => n + g.lines.length, 0);
    // Effects this empire cannot get fold into their own section, so the effects it might get lead.
    const body = render(all.filter(g => g.ok === true)) + render(all.filter(g => g.ok === null))
      + (unmet.length ? `<details class="conditional-group"><summary>Not met by this empire <small>· ${unmetCount}</small></summary><div class="conditional-unmet">${render(unmet)}</div></details>` : '');
    return drawer(`Conditional effects (${kept.length})`, body);
  }

  function conditionalEffects(e, b) {
    if (e.kind === 'job' || e.kind === 'variant') {
      // Jobs show numeric triggered modifiers in their output breakdown; a custom tooltip on one
      // belongs in the dossier.
      const folds = [];
      for (const [key,,block] of e.script) {
        if (!/^triggered_(?:planet_|country_)?modifier$/.test(key) || !Array.isArray(block)) continue;
        const get = name => block.find(([k]) => k === name)?.[2];
        const tipKey = get('custom_tooltip') ?? block.find(([k]) => k === 'custom_tooltip')?.[2];
        const tip = e.modifierTips?.[tipKey];
        if (!tip) continue;
        const trigger = get('potential') ?? get('trigger');
        folds.push({trigger, ok: trigger ? Rules.test(trigger, b) : true, html: effectLines(tip, e.id)});
      }
      return {jobs: [], other: conditionalDrawer(e, b, folds), texts: '', replaces: false};
    }
    const hidden = e.script.some(([key,,value]) => key === 'hide_modifiers' && value === 'yes');
    const civic = e.kind === 'civic' || e.kind === 'origin' ? Economy.civicSwap(e, b) : { active: null, swaps: [] };
    const swapTriggers = civic.swaps.map(({ trigger }) => JSON.stringify(trigger ?? []));
    const activeSwap = civic.active ? civic.swaps.find(option => option.block === civic.active) : null;
    const activeTrigger = activeSwap ? JSON.stringify(activeSwap.trigger ?? []) : null;
    const jobs = new Map(), possible = new Map();
    const folds = [];
    const fold = (trigger, ok, html) => folds.push({trigger, ok, html});
    // Tooltip texts with a trigger. A swap description replaces the base description when its
    // trigger holds, and the game takes the first swap in script order. Identical texts across
    // alternatives appear once; an unsettled swap adds only its lines beyond the base text.
    const descriptions = new Map();
    for (const {text, trigger} of e.triggeredDescs || []) {
      const html = effectLines(text, e.id), key = visibleRow(html);
      if (!descriptions.has(key)) descriptions.set(key, {text, swap: false, options: []});
      const group = descriptions.get(key);
      group.swap ||= swapTriggers.includes(JSON.stringify(trigger ?? []));
      group.options.push({trigger, ok: Rules.test(trigger, b)});
    }
    const claimedLines = new Set(String(e.effects || '').split('\n').map(effectLineKey).filter(Boolean));
    const claim = text => { for (const line of text.split('\n')) { const key = effectLineKey(line); if (key) claimedLines.add(key); } };
    let texts = '', replaces = false, chosenSwap = false;
    const chosen = group => group.options.some(option => option.ok === true &&
      (!group.swap || JSON.stringify(option.trigger ?? []) === activeTrigger));
    for (const group of descriptions.values()) {
      if (group.swap && chosenSwap) continue;
      if (chosen(group)) {
        if (group.swap) { chosenSwap = true; replaces = true; }
        texts += effectLines(group.text, e.id);
        claim(group.text);
        continue;
      }
      const open = group.options.find(option => option.ok === null);
      const failed = open ? null : group.options.find(option => option.ok === false);
      if (!open && !failed) continue;
      let text = group.text;
      if (group.swap) {
        const kept = [];
        for (const line of text.split('\n')) {
          const key = effectLineKey(line);
          if (key && claimedLines.has(key)) continue;
          kept.push(line);
          if (key) claimedLines.add(key);
        }
        text = kept.join('\n');
        if (!text.trim()) continue;
      } else if (open) claim(text);
      fold(open ? open.trigger : failed.trigger, open ? null : false, effectLines(text, e.id));
    }
    // A civic or origin swap adds its modifier block to the base block. Economy.civicSwap picks
    // the swap that applies, so later swap blocks after the active one are skipped.
    const activeSwapAt = activeSwap ? civic.swaps.indexOf(activeSwap) : -1;
    let swapAt = 0;
    for (const [key,,block] of e.script) {
      if (!/^(?:triggered_(?:planet_|country_)?modifier|swap_type)$/.test(key) || !Array.isArray(block)) continue;
      const get = name => block.find(([k]) => k === name)?.[2];
      let trigger = get('potential') ?? get('trigger');
      let ok;
      if (key === 'swap_type') {
        const at = swapAt++;
        if (activeSwapAt >= 0 && at > activeSwapAt) continue;
        const option = civic.swaps[at];
        if (!option) continue;
        trigger = option.trigger;
        ok = option.ok;
        if (!get('modifier')) continue;
      } else ok = trigger ? Rules.test(trigger, b) : true;
      const mult = get('mult') ?? get('multiplier');
      // value:<name>|MULT|n| passes n into a script value; the game's per-level values multiply by it.
      const scaled = /^value:(\w+)\|MULT\|([\d.]+)\|/.exec(mult || '');
      // Population growth edicts scale a modifier through value:<name>|POP_GROWTH|n|.
      const popGrowth = /^value:(\w+)\|POP_GROWTH\|(-?[\d.]+)\|/.exec(mult || '');
      const factor = mult === undefined ? 1 : Number.isFinite(+mult) ? +mult : scaled ? +scaled[2] : popGrowth ? +popGrowth[2] : 1;
      // A scale such as owner.modifier:habitat_stability_add reads as the modifier's name.
      const valueScale = /^value:/.test(String(mult ?? ''));
      const scale = mult !== undefined && !Number.isFinite(+mult) && !valueScale
        ? String(mult).replace(/^(?:\w+\.)*/, '').replace(/\|+$/, '') : undefined;
      const per = scaled ? ` per ${pretty(scaled[1].replace(/_skill$/, ''))} level` : scale ? scaleSuffix(scale) : '';
      const unsettled = new Map();
      // The game shows a custom tooltip in place of the block's modifier rows.
      const body = get('modifier') || block;
      const tipKey = get('custom_tooltip') ?? body.find(([key]) => key === 'custom_tooltip')?.[2];
      const tip = e.modifierTips?.[tipKey];
      if (tip) fold(trigger, ok, effectLines(tip, e.id));
      const tipOnly = get('show_only_custom_tooltip') === 'yes' ||
        (Array.isArray(body) && body.some(([stat,,v]) => stat === 'show_only_custom_tooltip' && v === 'yes'));
      if (tipOnly && tip) continue;
      if (hidden || get('hide_modifiers') === 'yes') continue;
      for (const [stat,,v] of body) {
        if (TRIGGER_META.has(stat) || Array.isArray(v) || !Number.isFinite(+v)) continue;
        const job = stat.match(/^job_(\w+)_add$/)?.[1];
        if (job && entries[job]?.kind === 'job' && ok === false) continue;
        // Blocks Empire Architect cannot settle are often alternatives for one job, so only settled
        // blocks add up; the others stay separate lines with their conditions.
        if (job && entries[job]?.kind === 'job' && !per && ok === true) {
          jobs.set(job, (jobs.get(job) || 0) + +v * factor);
          continue;
        }
        if (job && entries[job]?.kind === 'job' && !per) unsettled.set(job, (unsettled.get(job) || 0) + +v * factor);
        if (tip) continue;
        const perPop = stat.match(/^job_(\w+)_per_pop$/)?.[1];
        const label = perPop && entries[perPop]?.kind === 'job'
          ? `${ref(Economy.activeVariant(entries[perPop], b) || perPop)} jobs per pop` : modifierHTML(stat,e.id);
        fold(trigger, ok, `<div class="stat-row"><span>${label}${escape(per)}</span>${perPop ? amount(+v * factor) : statAmount(stat, +v * factor, undefined, label)}</div>`);
      }
      for (const [job, count] of unsettled) possible.set(job, Math.max(possible.get(job) || 0, count));
    }
    // A job with only unsettled blocks shows its largest single block, so a new empire still
    // sees that the building adds jobs.
    const row = (job, label, value) => {
      const shown = e.kind === 'building' ? job : (Economy.activeVariant(entries[job], b) || job);
      return `<div class="stat-row"><span>${label}${ref(shown)} jobs</span>${value}</div>`;
    };
    const rows = [...jobs].filter(([, count]) => count).map(([job, count]) => row(job, '', amount(count)));
    for (const [job, most] of possible) if (!jobs.has(job) && most > 0 && eligible(job, b)) rows.push(row(job, 'Up to ', amount(most)));
    const jobRows = uniqueRows(rows);
    return {jobs: jobRows, texts, other: conditionalDrawer(e, b, folds), replaces};
  }

  // The texts of the conditions that do not hold yet, at any depth.
  function openLeaves(items) {
    return items.flatMap(item => item.ok === true ? []
      : item.type === 'leaf' ? [item.text]
      : openLeaves(item.items || item.branches?.flatMap(({when, then}) => [when, then].filter(Boolean)) || []));
  }

  function evidence(id, b) {
    const items = relations.filter(r => [r.civic, r.job, r.variant, r.via].includes(id));
    return items.map(r => {
      const script = r.triggers.length>1 ? [['OR','=',r.triggers.map(block=>['AND','=',block])]] : r.triggers[0];
      const conditions = script ? conditionRows(Rules.conditions(script,b).items,id) : names(r.condition,id);
      const refs = [r.civic, r.job, r.variant, r.via].filter(x=>x && x!==id && entries[x]).map(ref);
      return `<div class="interaction">${refs.join(', ')}<p>${effectText(r.detail || r.relation,id,names)}</p>${conditions}</div>`;
    }).join('');
  }

  function eligible(key, b) {
    const e = entries[key];
    if (e?.kind !== 'job') return true;
    const category = e.script.find(([k]) => k === 'category')?.[2];
    if (['simple_drone','complex_drone'].includes(category) && Rules.test([['is_gestalt','=','yes']], b) === false) return false;
    return e.script.every(([k,,rule]) => k !== 'possible' || Rules.test(rule, b) !== false);
  }

  // Technology and tradition gates stay visible: the Planet page lets the build pick them.
  function failingLeaves(node, out) {
    if (node.ok !== false) return out;
    if (node.type === 'leaf') out.push(node);
    else if (node.op === 'if') node.branches.forEach(({then}) => failingLeaves(then, out));
    else node.items.forEach(item => failingLeaves(item, out));
    return out;
  }
  const softKinds = new Set(['technology','tradition']);
  // 0 fails the build, 1 has unconfirmed conditions, 2 meets every known condition.
  function fit(e) {
    if (!usable.has(e.id)) {
      const sections = eligible(e.id, valid) ? Rules.requirements(e, valid) : null;
      let rank = sections ? 2 : 0;
      for (const {ok, tree} of sections || []) {
        if (ok === false) {
          const leaves = failingLeaves(tree, []);
          if (!leaves.length || leaves.some(n => !softKinds.has(entries[n.value]?.kind))) { rank = 0; break; }
          rank = Math.min(rank, 1);
        } else if (ok === null) rank = Math.min(rank, 1);
      }
      usable.set(e.id, rank);
    }
    return usable.get(e.id);
  }
  const fits = e => fit(e) > 0;

  const swapOf = e => view === 'planet' && e.variants?.length ? Economy.activeVariant(e,valid) : '';

  // Short player-facing context for entries that share a display name: species, source or pop category.
  const jobTagRules = [
    ['is_lithoid', 'yes', 'Lithoid'],
    ['is_infernal', 'yes', 'Infernal'],
    ['is_robotic_species', 'yes', 'Robot'],
    ['is_robotic', 'yes', 'Robot'],
    ['is_hive_empire', 'yes', 'Hive'],
    ['is_machine_empire', 'yes', 'Machine'],
    ['is_wilderness_empire', 'yes', 'Wilderness'],
    ['is_fallen_empire', 'yes', 'Fallen empire'],
    ['is_pirate_empire', 'yes', 'Pirate'],
    ['has_trait', 'trait_nascent_stage', 'Nascent'],
    ['has_pop_group_flag', 'event_purge', 'Event purge'],
    ['has_global_flag', 'galactic_crisis_happened', 'Crisis purge'],
    ['is_low_tech_start', 'yes', 'Low-tech start'],
    ['has_modifier', 'slave_colony', 'Slave colony'],
  ];
  function jobTags(e) {
    const tags = [];
    const add = tag => { if (!tags.includes(tag)) tags.push(tag); };
    if (/PrimPlayer_primitive_jobs|PrimPlay_buildings|primitive_buildings/.test(e.source)) add('Primitive');
    if (/overlord_jobs/.test(e.source)) add('Overlord');
    if (/overlord_holdings/.test(e.source)) add('Holding');
    if (/13_fallen_empire_buildings/.test(e.source)) add('Fallen empire');
    if (/21_wilderness_buildings/.test(e.source)) add('Wilderness');
    if (/24_nomads_buildings/.test(e.source)) add('Nomad');
    if (/branch_office_buildings/.test(e.source)) add('Branch office');
    if (e.kind === 'building' && /hive/.test(e.id)) add('Hive');
    if (e.kind === 'building' && /_pc_gaia/.test(e.id)) add('Gaia');
    const walk = (block, collect = true) => {
      for (const row of block || []) {
        if (!Array.isArray(row) || row.length !== 3) continue;
        const [key, , value] = row;
        if (Array.isArray(value)) {
          if (key === 'OR') walk(value, false);
          else if (!['NOT', 'NOR', 'NAND'].includes(key)) walk(value, collect);
          continue;
        }
        if (!collect) continue;
        if (key === 'is_primitive' && value === 'yes') add('Primitive');
        if (key === 'is_situation_type' && value === 'PrimPlayer_situation') add('Primitive');
        const rule = jobTagRules.find(([k]) => k === key);
        if (rule && rule[1] === value) add(rule[2]);
      }
    };
    for (const field of ['possible', 'possible_pre_triggers', 'potential']) {
      const block = e.script.find(([key]) => key === field)?.[2];
      if (Array.isArray(block)) walk(block);
    }
    return tags;
  }
  function jobCategory(e) {
    const category = e.script?.find(([key]) => key === 'category')?.[2];
    return entries[`concept:pop_cat_${category}`]?.name || '';
  }
  function jobLabels(list) {
    const info = list.map(e => ({tags: jobTags(e), category: jobCategory(e)}));
    const categories = new Set(info.map(x => x.category).filter(Boolean));
    const tidy = parts => parts.map((part, i) => i ? part[0].toLowerCase() + part.slice(1) : part).join(', ');
    let labels = info.map(x => x.tags.length ? tidy(x.tags) : categories.size > 1 && x.category ? x.category : 'Standard');
    if (new Set(labels).size === labels.length) return labels;
    labels = info.map(x => {
      const parts = [...x.tags];
      if (categories.size > 1 && x.category && !parts.includes(x.category)) parts.push(x.category);
      return parts.length ? tidy(parts) : 'Standard';
    });
    return labels;
  }

  // Variants that share a name are told apart by the job they replace, such as Primitive Soldier.
  function variantContexts(list) {
    const bases = list.map(e => entries[e.base]);
    return jobLabels(bases).map((label, i) => label === 'Standard' ? bases[i].name : `${label} ${bases[i].name}`);
  }

  // The requirement facts that say whom an entry is for.
  const audienceKey = /^(?:authority|species_archetype|species_class|is_nomadic)$/;
  const acronyms = {ai: 'AI', npc: 'NPC'};
  // Id words a player can read: a number is a tier, "non" negates the next word, other fragments such as "m" drop.
  const contextWords = (words, skip) => words.flatMap((w, i) => {
    if (skip(w)) return [];
    if (w === 'non') return words[i + 1] ? [`non-${words[i + 1]}`] : [];
    if (/^\d+$/.test(w)) return [`tier ${w}`];
    return acronyms[w] ? [acronyms[w]] : /^[a-z]{3,}$/.test(w) ? [w] : [];
  });
  const contextCache = new Map();

  // One short label for each of several entries that share a name and kind. The first of these that no other
  // entry has is the label: primitive nations, the authority, species type or empire type the requirements name,
  // the words the id adds to the others' ids, the DLC the requirements name. An entry that none of them sets
  // apart is Standard.
  function contextLabels(group) {
    const key = group.map(e => e.id).join();
    if (contextCache.has(key)) return contextCache.get(key);
    const wordsOf = e => e.id.replace(/^PrimPlayer_|^\w+:/, '').toLowerCase().split('_');
    const shared = wordsOf(group[0]).filter(w => group.every(e => wordsOf(e).includes(w)));
    const tidy = text => text.replace(/^(?:the|an?)\s+/i, '').replace(/^./, c => c.toUpperCase());
    const infos = group.map(e => {
      const leaves = Rules.requirements(e, valid).flatMap(s => s.granted ? [] : s.tree.items.filter(n => n.type === 'leaf' && !n.invert));
      const nameWords = e.name.toLowerCase().split(/[^a-z0-9]+/);
      return {
        primitive: e.id.startsWith('PrimPlayer_'),
        facts: [...new Set(leaves.filter(l => audienceKey.test(l.key)).map(l => tidy(l.text)))],
        added: tidy(contextWords(wordsOf(e), w => shared.includes(w) || nameWords.includes(w)).join(' ')),
        dlc: [...new Set(leaves.filter(l => l.key === 'host_has_dlc').map(l => tidy(l.text)))],
      };
    });
    const labels = infos.map((info, i) => {
      const others = infos.filter((_, j) => j !== i);
      return [
        ...(info.primitive && others.every(o => !o.primitive) ? ['Primitive'] : []),
        ...info.facts.filter(f => others.every(o => !o.facts.includes(f) && o.added !== f)),
        ...(others.every(o => o.added !== info.added) ? [info.added] : []),
        ...info.dlc.filter(d => others.every(o => !o.dlc.includes(d))),
      ].find(Boolean) || 'Standard';
    });
    // A label two entries share tells them apart from neither, so those entries get no note.
    const distinct = labels.map(label => labels.filter(other => other === label).length === 1 ? label : '');
    contextCache.set(key, distinct);
    return distinct;
  }

  // A note for each entry whose name and kind another entry in the list shares. The encyclopedia list of all
  // kinds names the kind too.
  function namesakes(list, withKind = false) {
    const groups = new Map(), notes = new Map();
    for (const e of list) {
      if (e.kind === 'authority_variant' || e.kind === 'tradition_variant') continue;
      const key = `${e.kind}|${e.name}`;
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(e);
    }
    for (const group of groups.values()) {
      if (group.length < 2) continue;
      const kind = group[0].kind;
      if (kind === 'variant') {
        // Variants of one base job that share a name have nothing to tell them apart.
        const texts = variantContexts(group);
        if (new Set(texts).size === group.length) group.forEach((e, i) => { if (texts[i] !== e.name) notes.set(e.id, texts[i]); });
        continue;
      }
      const texts = kind === 'job' || kind === 'building' ? jobLabels(group) : contextLabels(group);
      group.forEach((e, i) => { if (texts[i]) notes.set(e.id, withKind ? `${texts[i]} ${kind}` : texts[i]); });
    }
    return notes;
  }

  // Entries that resolve to one visible name collapse into the entry that fits the build.
  // Several fitting entries stay, each labelled with its species, source or pop category.
  function planetRows(rows, active) {
    const groups = new Map();
    for (const e of rows) {
      const key = entries[swapOf(e) || e.id].name;
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(e);
    }
    const keep = new Set(), notes = new Map();
    for (const group of groups.values()) {
      const rank = e => active.has(e.id) ? 3 : fit(e);
      const best = Math.max(...group.map(rank));
      const fitting = best ? group.filter(e => rank(e) === best) : [];
      if (fitting.length < 2) { keep.add((fitting[0] || group[0]).id); continue; }
      const labels = jobLabels(fitting);
      for (const [i,e] of fitting.entries()) {
        keep.add(e.id);
        const swapped = swapOf(e);
        notes.set(e.id, swapped && labels[i] !== 'Standard' ? `${labels[i]} ${e.name}` : labels[i]);
      }
    }
    return {rows: rows.filter(e => keep.has(e.id)), notes};
  }

  // Names the jobs first: a shared job is the strongest evidence of a synergy.
  function sharedNote(keys) {
    const sorted = [...keys].sort((a,b) => Number(entries[b]?.kind === 'job') - Number(entries[a]?.kind === 'job'));
    const names = [...new Set(sorted.map(k => entries[k]?.name || modifierName(k) || pretty(k.replace(/^resource:/, ''))))];
    return `Shares ${names.slice(0,3).join(', ')}${names.length > 3 ? ' and more' : ''}`;
  }

  function preview(id) {
    if (!shared.has(id)) return '';
    const keys = [...shared.get(id)];
    const jobs = keys.filter(k => entries[k]?.kind === 'job').sort((a,b) => (valid.jobs[b]||0) - (valid.jobs[a]||0));
    const other = keys.filter(k => entries[k]?.kind !== 'job');
    const sample = {...valid, jobs:Object.fromEntries(jobs.slice(0,5).map(k => [k, DATA.limits.popUnit]))};
    const rows = [];
    if (Object.keys(sample.jobs).length) {
      const before = Economy.calculate(sample);
      const after = Economy.calculate({...sample, civics:[...sample.civics, id]});
      for (const j of after.jobs) {
        const previous = Economy.rowFor(before,j.id);
        const diff = jobChanges(j, previous);
        const swap = previous.variant === j.variant ? '' : ` ${ref(previous.variant||j.id)} → ${ref(j.variant||j.id)}`;
        rows.push(`<p>${ref(j.id)}: ${diff || 'No net change.'}${swap}</p>`);
      }
    }
    return `<div class="overlap-card">
      <h3>Shared effects</h3>
      ${other.length ? `<p>${other.map(ref).join(', ')}</p>` : ''}
      ${rows.length ? `<small>Monthly change</small>${rows.join('')}` : ''}
      ${drawer('Other shared jobs', jobs.slice(5).map(ref).join(', '))}
    </div>`;
  }

  function impliedSpeciesClass(id) {
    for (const [key,,block] of entries[id]?.script || []) {
      if ((key !== 'potential' && key !== 'possible') || !Array.isArray(block)) continue;
      for (const [field,,rule] of block) {
        if ((field !== 'species_archetype' && field !== 'species_class') || !Array.isArray(rule)) continue;
        const required = rule.find(([k]) => k === 'value')?.[2];
        if (typeof required !== 'string') continue;
        const match = DATA.speciesClasses.find(c => c.id === required || (field === 'species_archetype' && c.archetype === required));
        if (match) return match.id;
      }
    }
    return '';
  }

  function civicJobPreview(id, ctx) {
    const kind = entries[id]?.kind;
    if (kind !== 'civic' && kind !== 'origin') return '';
    if (kind === 'origin' && !ctx.species) {
      const implied = impliedSpeciesClass(id);
      if (implied) ctx = {...ctx, species: implied};
    }
    const jobSet = new Set();
    for (const k of targets.get(id) || []) if (entries[k]?.kind === 'job' && eligible(k, ctx)) jobSet.add(k);
    for (const r of civicRelations.get(id) || []) if (r.job && entries[r.job]?.kind === 'job' && eligible(r.job, ctx)) jobSet.add(r.job);
    // An origin swaps jobs through variant triggers, often by way of scripted triggers, so the
    // active variant of every job is compared with and without the origin.
    if (kind === 'origin') {
      const plain = {...ctx, origin: ''}, chosen = {...ctx, origin: id};
      for (const e of Object.values(entries)) {
        if (e.kind !== 'job' || !e.variants?.length || !eligible(e.id, chosen)) continue;
        if (Economy.activeVariant(e, chosen) !== Economy.activeVariant(e, plain)) jobSet.add(e.id);
      }
    }
    const perPop = [];
    // Only the swap Economy.civicSwap picks contributes its per-pop modifiers.
    const swaps = Economy.civicSwap(entries[id], ctx);
    for (const [key,,block] of entries[id]?.script || []) {
      if (!Array.isArray(block)) continue;
      let modifiersBlock = block;
      if (key === 'swap_type') {
        if (block !== swaps.active) continue;
        modifiersBlock = block.find(([k]) => k === 'modifier')?.[2];
      } else if (!['modifier','country_modifier','planet_modifier'].includes(key)) {
        if (!['triggered_planet_modifier','triggered_country_modifier','triggered_modifier'].includes(key)) continue;
        const trigger = block.find(([k]) => k === 'trigger' || k === 'potential')?.[2];
        if (trigger && Rules.test(trigger, ctx) === false) continue;
        modifiersBlock = block.find(([k]) => k === 'modifier')?.[2];
      }
      if (!Array.isArray(modifiersBlock)) continue;
      for (const [stat,,v] of modifiersBlock) {
        const match = /^job_(\w+)_per_pop$/.exec(stat);
        if (!match || Array.isArray(v) || !Number.isFinite(+v)) continue;
        perPop.push({job: match[1], value: +v});
      }
    }
    if (!jobSet.size && !perPop.length) return '';

    const jobList = [...jobSet].sort((a, b) => (ctx.jobs[b]||0) - (ctx.jobs[a]||0) || (entries[a]?.name||a).localeCompare(entries[b]?.name||b));
    const sample = {...ctx, jobs: Object.fromEntries(jobList.slice(0, 6).map(k => [k, limits.popUnit]))};
    const isChosen = kind === 'origin' ? ctx.origin === id : ctx.civics.includes(id);
    const without = kind === 'origin' ? {...sample, origin: ''} : {...sample, civics: sample.civics.filter(c => c !== id)};
    const withIt = kind === 'origin' ? {...sample, origin: id} : {...sample, civics: [...sample.civics, id]};
    const before = Economy.calculate(isChosen ? without : sample);
    const after = Economy.calculate(isChosen ? sample : withIt);

    const items = after.jobs.map(j => {
      const prev = Economy.rowFor(before,j.id);
      const diff = jobChanges(j, prev);
      const swap = prev?.variant !== j.variant && j.variant ? `<span class="swap-badge">${ref(j.id)} → ${ref(j.variant)}</span>` : '';
      if (!diff && !swap) return '';
      return `<div class="source-row" style="--res-color:var(--gold)">
        <div class="source-row-head">${swap || ref(j.id)}</div>
        ${diff ? `<div style="font-size:.82rem">${diff}</div>` : '<small>Job swap, same output</small>'}
      </div>`;
    }).filter(Boolean);
    const perPopNames = new Map();
    for (const job of new Set(perPop.map(({job}) => job))) {
      const name = entries[job]?.name || pretty(job);
      perPopNames.set(name, (perPopNames.get(name) || 0) + 1);
    }
    const perPopItems = perPop.map(({job, value}) => {
      const name = entries[job]?.name || pretty(job);
      let label = ref(job);
      if (perPopNames.get(name) > 1) {
        const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '_');
        const prefix = job.endsWith(`_${slug}`) ? job.slice(0, -slug.length - 1).replace(/_+$/, '') : '';
        if (prefix) label = link(job, `${pretty(prefix)} ${name}`);
      }
      return `<div class="source-row" style="--res-color:var(--gold)">
        <div class="source-row-head">${label}</div>
        <div style="font-size:.82rem">${amount(value)}/pop</div>
      </div>`;
    });
    items.push(...perPopItems);

    if (!items.length) return '';
    // A description can credit a job with an effect the civic grants empire-wide, such as
    // Harmony Between Classes' Empire Size reduction "from Nobles".
    const wide = [...modifiers.get(id) || []]
      .filter(({stat}) => !/^job_\w+_per_pop$/.test(stat))
      .map(({stat, value}) => `${modifierHTML(stat)} ${statAmount(stat, value, undefined, modifierLabel(stat))}`);
    const actor = kind === 'origin' ? 'origin' : 'civic';
    return `<div class="overlap-card">
      ${wide.length ? `<p><small>The ${actor} also gives, empire-wide: ${wide.join(', ')}</small></p>` : ''}
      <h3>Monthly change</h3>
      <div class="source-breakdown">${items.join('')}</div>
      ${drawer('More affected jobs', jobList.slice(6).map(ref).join(', '))}
    </div>`;
  }

  // Job effects runs the economy for many jobs, so it waits until a player opens the drawer.
  document.addEventListener('toggle', event => {
    const drawer = event.target;
    if (!drawer.matches?.('.lazy-job-effects') || !drawer.open || drawer.dataset.filled) return;
    drawer.dataset.filled = 'yes';
    drawer.querySelector('.drawer-body').innerHTML = civicJobPreview(drawer.dataset.value, contextBuild(drawer.dataset.chain.split(' ')))
      || '<small>No job changes for this empire.</small>';
  }, true);

  document.addEventListener('toggle', event => {
    const drawer = event.target;
    if (!drawer.matches?.('.lazy-script') || !drawer.open || drawer.dataset.filled) return;
    drawer.dataset.filled = 'yes';
    const pre = drawer.querySelector('pre');
    loadScripts().then(
      scripts => { pre.textContent = scriptText(scripts[drawer.dataset.value] ?? entries[drawer.dataset.value].script); },
      () => { pre.textContent = 'The game script did not load. Close and reopen this drawer to try again.'; delete drawer.dataset.filled; });
  }, true);

  function sampleJob(id, b) {
    const job = baseJob(id);
    const jobs = {...b.jobs, [job]:limits.popUnit};
    return Economy.rowFor(Economy.calculate({...b,jobs}),job);
  }

  // Council positions a civic adds, shown as the game's civic tooltip does.
  function councilorPositions(e, b) {
    if (!e.councilors?.length) return '';
    const rows = e.councilors.map(c => {
      const {stats} = effects({id: e.id, kind: 'councilor', script: c.script || []}, b);
      const body = c.customTooltip ? effectLines(c.customTooltip, e.id) : stats;
      return `<div class="councilor">
        <p class="effect-heading">Council Position:</p>
        <p class="councilor-name"><b>${escape(c.name)}</b></p>
        ${c.classes?.length ? `<p>Available for: ${escape(c.classes.join(', '))}</p>` : ''}
        ${c.conditionalTooltip ? `<p class="effect-heading">Requirements:</p>${effectLines(c.conditionalTooltip, e.id)}` : ''}
        ${body ? `<p class="effect-heading">Empire Effects per Skill Level:</p>${body}` : ''}
      </div>`;
    }).join('');
    return `<div class="councilors">${rows}</div>`;
  }

  // Unlocks the game's technology tooltip lists, in its order and wording.
  function technologyUnlocks(e, b) {
    if (e.kind !== 'technology' || !e.unlocks?.length) return '';
    return e.unlocks.map(row => {
      const line = row.name !== undefined
        ? `${escape(row.heading)} ${row.id && entries[row.id] ? ref(row.id) : escape(row.name)}`
        : escape(row.heading);
      const desc = row.desc ? `<p class="unlock-desc">${escape(row.desc).replaceAll('\n', '<br>')}</p>` : '';
      return `<p class="unlock-line">${line}</p>${desc}`;
    }).join('');
  }

  // Flavor text and the given extra sections sit in one closed reveal under the effects.
  // A glossary term has no effect text, so its description is the main text.
  function description(e, b, extra = '') {
    const term = !!terms[e.id];
    const flavor = !term && e.desc && e.desc !== e.effects ? `<div class="flavor-quote">${paragraphs(e.desc,e.id,tokenText)}</div>` : '';
    const {stats, attunement, replaces} = effects(e, b);
    const more = flavor + extra;
    return entryResources(e, b) + stats + startBuildings(e, b)
      + (term ? paragraphs(e.desc,e.id) : replaces ? '' : effectLines(e.effects,e.id)) + technologyUnlocks(e, b) + attunement
      + councilorPositions(e, b)
      + (e.lock ? `<p class="bad">${escape(e.lock)}</p>` : '')
      + (more ? `<details class="more-details"><summary>More details</summary>${more}</details>` : '');
  }

  const unmodeledStart = /^has_\w+_job$|^has_zone$|^num_zones$/;
  // The synthetic build has no starting jobs or zones, so their predicates stay open.
  function startTrigger(block) {
    return block.map(([key, op, value]) => unmodeledStart.test(key)
      ? ['__unmodeled_start_setup__', '=', 'yes']
      : [key, op, Array.isArray(value) ? startTrigger(value) : value]);
  }

  const resourceScope = trigger => trigger?.map(([key, op, value]) => [
    key === 'from' ? 'owner' : key === 'from?' ? 'owner?' : key, op,
    Array.isArray(value) ? resourceScope(value) : value,
  ]);
  // Resource cost, upkeep and output from the script's resources block.
  function entryResources(e, b) {
    if (!['building','edict','decision'].includes(e.kind)) return '';
    const building = e.kind === 'building';
    const labels = DATA.labels || {};
    const rows = [];
    if (building && e.buildTime) {
      const time = Number.isFinite(+e.buildTime) ? plainNumber(+e.buildTime) : escape(e.buildTime);
      rows.push(`<div class="stat-row"><span>${escape(labels.baseTime || 'Base Time')}</span>${time}</div>`);
    }
    for (const side of ['cost', 'upkeep', 'produces']) {
      const blocks = [];
      for (const [key,,block] of e.script) {
        if (key !== 'resources' || !Array.isArray(block)) continue;
        for (const [field,,amounts] of block) {
          if (field === side && Array.isArray(amounts)) blocks.push(amounts);
        }
      }
      if (!blocks.length) continue;
      const tested = blocks.map(amounts => {
        const trigger = resourceScope(amounts.find(([key]) => key === 'trigger')?.[2]);
        return {amounts, trigger, ok: trigger ? Rules.test(trigger, b) : true};
      });
      const possible = tested.filter(block => block.ok !== false);
      for (const {amounts, trigger, ok} of possible.length ? possible : tested) {
        const scale = amounts.find(([key]) => key === 'mult' || key === 'multiplier')?.[2];
        const factor = Number.isFinite(+scale) ? +scale : 1;
        const per = scale !== undefined && !Number.isFinite(+scale) ? scaleSuffix(String(scale)) : '';
        const lines = amounts.flatMap(([key,,value]) => {
          if (['trigger','potential','mult','multiplier'].includes(key) || Array.isArray(value) || !Number.isFinite(+value)) return [];
          const sideLabel = side === 'produces' ? labels.produces || 'Produces'
            : side === 'upkeep' ? labels.upkeep || 'Upkeep' : labels.cost || 'Cost';
          const label = building ? `${escape(sideLabel)}: ${resource(key)}`
            : side === 'produces' ? resource(key) : `${resource(key)} ${side}`;
          // A cost or upkeep reads as an amount to pay; only a refund carries a sign.
          const total = +value * factor;
          const shown = building
            ? side === 'cost' ? colored(plainNumber(total), -total) : colored(twoDecimals(total), side === 'produces' ? total : -total)
            : side !== 'produces' && total > 0 ? colored(plainNumber(total), -total) : statAmount(key, total, side);
          return [`<div class="stat-row"><span>${label}${escape(per)}</span>${shown}</div>`];
        });
        if (!lines.length) continue;
        rows.push(trigger && ok !== true
          ? `<div class="conditional-effect">${lines.join('')}${effectConditions(trigger, e.id, b)}</div>`
          : lines.join(''));
      }
    }
    const unique = uniqueRows(rows);
    return unique.length ? `<div class="stat-grid">${unique.join('')}</div>` : '';
  }

  // Buildings the game places at the start because the build holds this choice.
  function startBuildings(e, b) {
    if (!empire.includes(e.kind) || !selected(b, e.kind).includes(e.id)) return '';
    const field = fields[e.kind];
    const without = {...b, [field]: Array.isArray(b[field]) ? b[field].filter(id => id !== e.id) : ''};
    const sure = new Set(), maybe = new Set();
    // Only events set synthetic_empire, and none has run at game start.
    const start = {synthetic_empire: false};
    for (const s of DATA.startBuildings) {
      const trigger = startTrigger(s.trigger);
      if (Rules.test(trigger, without, start) !== false) continue;
      const holds = Rules.test(trigger, b, start);
      if (holds) sure.add(s.building);
      else if (holds === null) maybe.add(s.building);
    }
    const listed = [...new Set([...sure, ...maybe])];
    if (!listed.length) return '';
    // The game's own effect text often names the same starting buildings.
    const effectText = unmark(e.effects || '').toLowerCase();
    if (/\bstarts? with\b/.test(effectText)) {
      const named = id => {
        const name = (entries[id]?.name || '').toLowerCase();
        return name && (effectText.includes(name) || (name.endsWith('s') && effectText.includes(name.slice(0, -1))));
      };
      if (listed.every(named)) return '';
    }
    const certain = [...sure], alternatives = [...maybe].filter(id => !sure.has(id));
    if (certain.length && alternatives.length) return `<p>Starts with ${certain.map(ref).join(', ')}, and ${alternatives.map(ref).join(' or ')}</p>`;
    if (certain.length) return `<p>Starts with ${certain.map(ref).join(', ')}</p>`;
    return `<p>Starts with ${alternatives.map(ref).join(' or ')}</p>`;
  }

  // The build an entry is read in. A player who looks at an entry the build cannot hold is
  // scouting it, so each entry along the way (the pages and tips that led here, then the entry
  // itself) joins the build when it can: a building opened from a Machine Intelligence civic
  // shows the jobs a Machine Intelligence gets from it.
  const contexts = new Map();
  function contextBuild(chain) {
    const key = chain.join(' ');
    if (!contexts.has(key)) {
      let b = valid;
      for (const id of chain) b = scoutWith(b, id);
      contexts.set(key, b);
    }
    return contexts.get(key);
  }
  // Searches on the empire choices alone: planned technologies, traditions and buildings make
  // every Rules.check slower and cannot make a choice possible.
  function adopt(b, id) {
    if (selected(b, entries[id].kind).includes(id)) return b;
    const choices = {...b, technologies:[], traditions:[], buildings:{}};
    // Problems the saved build already has are the player's to fix, not part of what the entry needs.
    const known = new Set(Rules.check(choices).errors);
    const cleared = {...choices, ethics:[], authority:'', origin:'', civics:[]};
    const found = Possible.complete(choices, id, known) || Possible.complete(cleared, id, known) || Possible.complete({...cleared, species:''}, id, known);
    return found && {...found, technologies:b.technologies, traditions:b.traditions, buildings:b.buildings};
  }
  function scoutWith(b, id) {
    const e = entries[id];
    if (empire.includes(e?.kind)) return adopt(b, id) || b;
    if (e?.kind !== 'building') return b;
    // Prefer a build that surely meets the building's requirements over one the rules cannot
    // settle, then the build that adds the fewest choices.
    const blocked = (x, strict) => Rules.requirements(e, x).some(s => !s.granted && (s.ok === false || strict && s.ok === null));
    if (!blocked(b, false)) return b;
    let best = b, rank = Infinity;
    for (const unlock of links.get(id) || []) {
      if (!empire.includes(entries[unlock]?.kind)) continue;
      const next = adopt(b, unlock);
      if (!next || blocked(next, false)) continue;
      // Choices the candidate adds or drops, counted against the build the trail has reached.
      const score = (blocked(next, true) ? 1000 : 0) + addedChoices(next, b).length + addedChoices(b, next).length;
      if (score < rank) { best = next; rank = score; }
    }
    return best;
  }
  const addedChoices = (b, from = valid) => empire.flatMap(kind => selected(b, kind).filter(id => !selected(from, kind).includes(id)));
  // Names the choices a context build adds to the saved build.
  function contextNote(b, self = '') {
    if (b === valid) return '';
    const added = addedChoices(b).filter(id => id !== self);
    return added.length ? `<small class="context-note">Shown for an empire with ${added.map(ref).join(', ')}</small>` : '';
  }
  const contextOf = anchor => anchor?.closest('[data-context]')?.dataset.context.split(' ').filter(id => entries[id]) || [];

  function tooltip(id, anchor) {
    // The inspector already shows the entry it is open on.
    const e = entries[jobAliases.get(id)?.variant || id];
    if (!e || e.id === inspected || id === inspected) return '';
    const chain = [...contextOf(anchor), e.id];
    const b = contextBuild(chain);
    let facts = '';
    if (e.kind==='job' || e.kind==='variant') {
      const row = sampleJob(id, b);
      // The job's own output and upkeep, before civics, technologies and other modifiers.
      const base = {};
      for (const {resource, lines} of row.breakdown)
        for (const line of lines) if (line.kind === 'base') base[resource] = (base[resource] || 0) + line.delta;
      const local = new Map();
      for (const {key, value} of row.local) local.set(key, (local.get(key) || 0) + value);
      const planet = [...local].map(([key, value]) => `<span>${statAmount(key, value, undefined, modifierLabel(key))} ${modifierHTML(key, e.id)}</span>`);
      const factList = net => [...Object.entries(net).map(([key,value])=>`<span>${amount(value)} ${resource(key)}</span>`), ...planet].join('');
      const changed = Object.keys({...base, ...row.net}).some(key => Math.abs((base[key] || 0) - (row.net[key] || 0)) > 1e-8);
      const toggle = changed ? `<button type="button" class="tip-toggle" data-action="base-output" aria-pressed="${baseOutput}">Base values</button>` : '';
      if (row.breakdown.length || planet.length) facts = `<div class="tip-stats${changed && baseOutput ? ' show-base' : ''}">
        <div class="tip-stats-head"><span class="tip-build">Monthly output</span><span class="tip-base">Base monthly output</span>${toggle}</div>
        <div class="tip-facts tip-build">${factList(row.net)}</div>
        ${changed ? `<div class="tip-facts tip-base">${factList(base)}</div>` : ''}</div>`;
      if (e.base) facts += `<p>Base job: ${ref(e.base)}</p>`;
      if (row.variant && row.variant!==e.id) facts += `<p>Works as ${ref(row.variant)}</p>`;
      if (e.base && !row.variant) facts += `<p>Current output: ${ref(e.base)}</p>`;
    } else if (empire.includes(e.kind)) {
      if (e.kind==='ethic') {
        const cost = e.script.find(([k])=>k==='cost')?.[2];
        facts = `<small>${escape(cost)} ethic point${+cost===1?'':'s'}</small>`;
      }
    }
    return `<div data-context="${escape(chain.join(' '))}"><div class="tip-title">${e.icon ? iconImg(e.id,true) : ''}<b>${displayName(e.id)}</b></div>${contextNote(b, e.id)}${facts}${requirements(e, b)}${description(e, b)}</div>`;
  }

  function dossier(id) {
    // A stub job opens as the variant it stands for; its own replacements still apply.
    const stub = jobAliases.has(id) ? id : [...jobAliases].find(([, alias]) => alias.variant === id)?.[0];
    id = jobAliases.get(id)?.variant || id;
    const e = entries[id];
    if (!e) return '';
    const replacements = e.variants?.length ? e.variants : entries[stub]?.variants || [];
    const b = contextBuild([...inspectTrail.filter(x => entries[x]), id]);
    if (e.kind === 'government') return governmentDossier(e, b);
    const picture = e.kind === 'origin' ? `<img class="origin-hero" src="${escape(e.picture)}" alt="" width="220" height="115">` : '';
    const title = `${picture}<div class="dossier-header">${e.icon ? socket(id,'is-hero',true) : ''}<h2>${displayName(id)}</h2></div>`;
    if (terms[id]) {
      const net = e.kind==='resource' ? (view==='planet' || view==='compare' ? economy : Economy.calculate(valid)).net[id.slice('resource:'.length)] : undefined;
      return title + description(e, b) + (net===undefined ? '' : `<div class="stat-row">Your planet per month ${amount(net)}</div>`);
    }
    const pick = e.kind === 'tradition_variant' ? e.base : baseJob(id);
    const chosen = selected(build,entries[pick].kind).includes(pick);
    const job = entries[pick].kind==='job' ? sampleJob(pick, b) : null;
    const related = [...(links.get(id)||[])].sort((a,b) => entries[a].kind.localeCompare(entries[b].kind));
    const common = e.kind === 'civic' ? [...matches([id])].sort((a,b) => b[1].size - a[1].size) : [];
    const kind = entries[pick].kind;
    const addLabel = chosen ? 'Remove' : kind === 'job' ? `Add ${plural(limits.popUnit, 'pop')}` : kind === 'building' ? 'Add building' : kind === 'technology' ? 'Add technology' : kind === 'tradition' ? 'Add tradition' : 'Add';
    return `
      ${title}
      ${contextNote(b, id)}
      ${e.kind === 'tradition' || e.kind === 'tradition_variant' ? traditionFacts(e) : ''}
      ${requirements(e, b)}

      <div class="row" style="gap:.5rem">
        ${fields[kind] ? button('toggle', addLabel, pick, `wide ${chosen ? 'btn-danger' : 'primary'}`) : ''}
        ${job && view !== 'planet' ? button('simulate', 'Add to Planet', pick, 'wide') : ''}
      </div>

      ${job ? `<section class="dossier-section"><h3>Monthly output</h3>
        ${e.base ? `<small>Base job: ${ref(e.base)}</small>` : ''}
        ${(job.variant || job.id) !== id ? `<small>Works as ${ref(job.variant || job.id)}</small>` : ''}
        ${renderSourceBreakdown(job, b)}</section>` : ''}
      ${e.kind === 'authority_variant' ? authorityVariantFacts(e) : ''}
      ${description(e, b, [
        replacements.length ? drawer(e.kind === 'authority' ? `Authority variants (${replacements.length})` : 'Job replacements',
          replacements.map(v=>`<div>${ref(v)}${e.kind === 'authority' ? '' : requirements(entries[v], b)}</div>`).join('')) : '',
        e.kind === 'civic' || e.kind === 'origin'
          ? `<details class="drawer lazy-job-effects" data-value="${escape(id)}" data-chain="${escape([...inspectTrail.filter(x => entries[x]), id].join(' '))}"><summary>Job effects</summary><div class="drawer-body"></div></details>` : '',
        traditionVariantsDrawer(e),
        drawer('Overlap with your civics',preview(id)),
        drawer('Shared targets', common.map(([other, set]) => `<p>${ref(other)}: ${[...set].slice(0,4).map(ref).join(', ')}${set.size > 4 ? ` and ${set.size - 4} more` : ''}</p>`).join('')),
        drawer('Job interactions', evidence(pick, b)),
        drawer('Related entries', related.map(x => `<div class="row" style="padding:.15rem 0">${ref(x)}<small>${labels[entries[x].kind]}</small></div>`).join('')),
        advancedDrawer(e),
      ].join(''))}`;
  }

  function authorityVariantFacts(e) {
    const how = e.ascension ? `<p>${ascensionHow(e)}</p>` : '';
    return `<p>Replaces ${ref(e.base)} when its requirements hold.</p>${how}`;
  }

  function balance(net, months = 1) {
    const rows = Object.entries(net).map(([key, v]) =>
      `<tr><td>${resource(key)}</td><td>${amount(v * months)}</td></tr>`
    ).join('');
    return rows
      ? `<table><thead><tr><th>Resource</th><th>${months === 1 ? 'Monthly' : `${months} mo`}</th></tr></thead><tbody>${rows}</tbody></table>`
      : '<p class="inspector-hint">Add jobs or buildings to see monthly output.</p>';
  }

  function changes(net, baseline) {
    return [...new Set([...Object.keys(net), ...Object.keys(baseline)])].flatMap(key => {
      const delta = (net[key]||0) - (baseline[key]||0);
      return Math.abs(delta) > 1e-8 ? [`${resource(key)} ${amount(delta)}`] : [];
    }).join(', ');
  }

  // Planet and empire effects of jobs, such as amenities and stability, between two sets of job rows.
  function planetChanges(rows, baseRows) {
    const sum = list => {
      const total = {};
      for (const row of list) for (const {key, value} of row.local) total[key] = (total[key] || 0) + value;
      return total;
    };
    const after = sum(rows), before = sum(baseRows);
    return [...new Set([...Object.keys(after), ...Object.keys(before)])].flatMap(key => {
      const delta = (after[key] || 0) - (before[key] || 0);
      return Math.abs(delta) > 1e-8 ? [`${modifierHTML(key)} ${statAmount(key, delta, undefined, modifierLabel(key))}`] : [];
    }).join(', ');
  }

  const jobChanges = (row, base) => [changes(row.net, base?.net || {}), planetChanges([row], base ? [base] : [])].filter(Boolean).join(', ');

  function contributions() {
    return valid.civics.map(id => {
      if (build.disabled.includes(id)) return `<p>${ref(id)}: Off on this planet.</p>`;
      const without = Economy.calculate({...valid, civics:valid.civics.filter(other => other !== id)});
      const diff = [changes(economy.net, without.net), planetChanges(economy.jobs, without.jobs)].filter(Boolean).join(', ');
      return `<p>${ref(id)}: ${diff || 'No modeled net change at this staffing level.'}</p>`;
    }).join('');
  }

  function projectionHTML() {
    const presets = [12, 60, 120];
    const expanded = $('inspector').querySelector('.projection')?.open;
    if (!Object.keys(build.jobs).length && !Object.keys(build.buildings).length) return `
      <h2>Colony balance</h2>
      <p class="inspector-hint">Pick a preset or add jobs or buildings to see what this planet makes each month.</p>
      ${drawer('Calculation notes', list(economy.notes,undefined,effectText), false)}`;
    return `
      <h2>Colony balance</h2>
      ${balance(economy.net)}
      <details class="drawer projection"${expanded ? ' open' : ''}>
        <summary>Projected totals</summary>
        <div class="horizon-bar">
          <div class="horizon-pills">
            ${presets.map(m => `<button data-action="months" data-value="${m}" class="${build.months === m ? 'active' : ''}">${m} mo</button>`).join('')}
          </div>
          <label class="horizon-input">Custom
            <input type="number" id="months" min="1" value="${build.months}"> mo
          </label>
        </div>
        ${balance(economy.net, build.months)}
      </details>
      ${drawer('Monthly change by civic', contributions())}
      ${economy.jobs.map(j => drawer(
        `<span>${name(j.id)}${j.variant ? ` → ${name(j.variant)}` : ''} (${plural(j.pops, 'pop')})</span>`,
        renderSourceBreakdown(j, valid)
      )).join('')}
      ${drawer('Calculation notes', list(economy.notes,undefined,effectText), false)}`;
  }

  function renderCompare() {
    const head = $('stage-head'), body = $('stage-body');
    const choices = Views.compareRows(build, saved);
    const chosen = choices.find(([, i]) => i === compareIndex) || choices[0];
    const other = chosen?.[0];
    if (chosen) compareIndex = chosen[1];
    head.innerHTML = stageTitle('Compare', '');
    if (!other) {
      body.innerHTML = `<div class="compare-empty">
        <h3>Nothing to compare yet</h3>
        <p>${saved.length ? 'Your saved empires match the open one. Change this empire or save another to compare them.'
          : 'Save this empire from the Empire menu, then change it or save another to see them side by side.'}</p>
        ${saved.length ? '' : button('save', 'Save empire', '', 'primary')}
      </div>`;
      return;
    }
    const missing = [...unavailable(other), ...unavailable(build)];
    if (missing.length) {
      body.innerHTML = `<div class="empty-state">
        <h3>Unavailable entries</h3>
        <p>Remove unavailable entries before comparing: ${missing.map(name).join(', ')}.</p>
        ${button('saved', 'Open saved empires', '', 'primary')}
      </div>`;
      return;
    }
    const otherEconomy = Economy.calculate(other);
    const net = otherEconomy.net;
    const resources = [...new Set([...Object.keys(net), ...Object.keys(economy.net)])];
    // A job shows the variant the build works, as the sidebar does.
    function picks(b, k, result) {
      const shown = id => { const row = Economy.rowFor(result, id); return row?.variant || row?.id || id; };
      return selected(b, k).map(id => `${['job','building'].includes(k) ? `${b[fields[k]][id]} × ` : ''}${ref(k === 'job' ? shown(id) : id)}${offTag(b, id, true)}`).join(', ') || '—';
    }
    const anyOff = [build, other].some(b => [b.origin, ...b.civics].some(id => b.disabled.includes(id)));
    const when = b => new Date(Saves.savedAt(b)).toLocaleString(undefined, {dateStyle:'medium', timeStyle:'medium'});
    const againstOptions = choices.map(([b, i]) => [String(i), saved.some(o => o !== b && o.name === b.name) ? `${b.name} · ${when(b)}` : b.name]);
    head.innerHTML = stageTitle('Compare', '') + `<div class="filter-row">${selectField('against', 'With', againstOptions, String(compareIndex))}</div>`;
    body.innerHTML = `
      <div class="compare-view">
      <div class="dossier-section">
        <h3>Empire and colony setup</h3>
        <table>
          <thead><tr><th>Category</th><th>${escape(build.name)} (Current)</th><th>${escape(other.name)} (Saved)</th></tr></thead>
          <tbody>
            <tr><td>Species type</td><td>${escape(speciesName(build))}</td><td>${escape(speciesName(other))}</td></tr>
            ${[...empire, ...planet].map(k => `<tr><td>${labels[k]}</td><td>${picks(build, k, economy)}</td><td>${picks(other, k, otherEconomy)}</td></tr>`).join('')}
            <tr><td>Validation</td><td>${verdict(Rules.check(build,true))}</td><td>${verdict(Rules.check(other,true))}</td></tr>
          </tbody>
        </table>
      </div>
      <div class="dossier-section">
        <h3>Monthly resource balance</h3>
        ${anyOff ? '<p class="inspector-hint">Totals leave out civics and origins that are off on this planet.</p>' : ''}
        ${resources.length ? `<table><thead><tr><th>Resource</th><th>Current</th><th>Saved</th><th>Difference</th></tr></thead><tbody>
          ${resources.map(k => `<tr><td>${resource(k)}</td><td>${amount(economy.net[k]||0)}</td><td>${amount(net[k]||0)}</td><td>${amount((economy.net[k]||0)-(net[k]||0))}</td></tr>`).join('')}
        </tbody></table>` : '<p>Add jobs or buildings on the Planet page to compare resource production.</p>'}
      </div>
      <div class="dossier-section">
        <h3>Civic modifiers</h3>
        <table><thead><tr><th>Modifier</th><th>Current</th><th>Saved</th></tr></thead><tbody>
          ${modifierTable(build, other) || '<tr><td colspan="3" style="text-align:center;color:var(--muted)">No civic modifiers to compare.</td></tr>'}
        </tbody></table>
      </div>
      </div>`;
  }

  function modifierTable(...builds) {
    const stats = builds.map(b => {
      const groups = new Map();
      for (const id of b.civics) {
        for (const {stat, value} of modifiers.get(id) || []) {
          if (!groups.has(stat)) groups.set(stat, []);
          groups.get(stat).push(`${ref(id)}: ${statAmount(stat,value,undefined,modifierLabel(stat))}`);
        }
      }
      return groups;
    });
    return [...new Set(stats.flatMap(m => [...m.keys()]))].map(k =>
      `<tr><td>${modifierHTML(k)}</td>${stats.map(m => `<td>${m.get(k)?.join('<br>') || '—'}</td>`).join('')}</tr>`
    ).join('');
  }

  const inspectorHint = {
    species: 'Select a species type to see what it allows.',
    origin: 'Select an origin to read what it does.',
    ethics: 'Select an ethic or authority to read what it does.',
    civics: 'Select a civic to read what it does and what it needs.',
    compare: 'Select an entry to read about it.',
    wiki: 'Select an entry to read about it. Search or pick a category to narrow the list.'
  };
  const hasDefault = () => view === 'planet' || view === 'review';

  function inspectLabel(id) {
    if (!id) return view === 'planet' ? 'Colony balance' : 'Unlocks';
    if (id.startsWith('species:')) return DATA.speciesClasses?.find(c => c.id === id.slice(8))?.name || 'Automatic';
    if (id.startsWith('#effects:')) return 'Civic effects on jobs';
    if (id === '#about') return 'About Empire Architect';
    return entries[id]?.name || pretty(id);
  }

  function inspectorBody() {
    if (!inspected) {
      if (view === 'planet') return projectionHTML();
      if (view === 'review') return unlocksHTML();
      const hint = view === 'wiki'
        ? wikiKind === 'tradition' && traditionTree ? 'Select a tradition to read what it does.'
          : wikiEmpty ? 'No entries match.' : inspectorHint.wiki
        : inspectorHint[view];
      return `<p class="inspector-hint">${hint}</p>`;
    }
    if (inspected.startsWith('species:')) return speciesDossier(inspected.slice(8));
    if (inspected.startsWith('#effects:')) {
      const row = jobEffectRows().find(r => r.j.id === inspected.slice(9));
      return row ? jobEffectsDossier(row.j) : '';
    }
    if (inspected === '#about') {
      const mods = DATA.playset.length;
      const warnings = DATA.warnings || [];
      return `<h2>About Empire Architect</h2>
      <p class="about-tagline">Build planner for Stellaris.</p>
      <p>Version 1.0.0. Free and open source under the MIT licence.</p>
      <p>Game data comes from Stellaris ${escape(DATA.version)}${mods ? ` and the ${plural(mods, 'mod')} in your active playset` : ''}.</p>
      ${mods ? `<details class="drawer"><summary>Playset mods (${mods})</summary><div class="drawer-body"><ol class="playset">${DATA.playset.map(mod => `<li>${escape(mod.name)}</li>`).join('')}</ol></div></details>` : ''}
      ${warnings.length ? `<details class="drawer"><summary>Data build details (${warnings.length})</summary><div class="drawer-body">${dataDetails(warnings)}</div></details>` : ''}
      <p class="about-note">Unofficial fan tool. Not affiliated with or endorsed by Paradox Interactive. Stellaris is a trademark of Paradox Interactive AB.</p>`;
    }
    return `<div data-context="${escape([...inspectTrail, inspected].filter(id => entries[id]).join(' '))}">${dossier(inspected)}</div>`;
  }

  // Counts of the data build notes, worded for a player; raw ids stay in the local build log.
  function dataDetails(warnings) {
    const count = text => text.split(',').map(x => x.trim()).filter(Boolean).length;
    let icons = 0, names = 0, origins = 0, scripts = 0, optional = 0, relations = 0, unread = 0, other = 0;
    for (const warning of warnings) {
      let match = warning.match(/^(Origins with no picture[^:]*):(.*)$/);
      if (warning.startsWith('Missing icons:')) icons += count(warning.slice('Missing icons:'.length));
      else if (warning.startsWith('Missing names:')) names += count(warning.slice('Missing names:'.length));
      else if (match) origins += count(match[2]);
      else if (warning.startsWith('Unknown relationship:')) relations++;
      else if ((match = warning.match(/^(\d+) optional compatibility scripts/))) optional += +match[1];
      else if (warning.includes('Missing inline script') || warning.includes('Cannot resolve')) scripts++;
      else if (warning.startsWith('Could not read')) unread++;
      else other++;
    }
    const lines = [];
    const add = (n, text) => { if (n) lines.push(`<li>${escape(text)}</li>`); };
    add(icons, `${icons} game ${icons === 1 ? 'entry has' : 'entries have'} no icon.`);
    add(names, `${names} game ${names === 1 ? 'entry has' : 'entries have'} no name.`);
    add(origins, `${plural(origins, 'origin')} ${origins === 1 ? 'has' : 'have'} no picture, so the fallback image is used.`);
    add(scripts, `${plural(scripts, 'game script value')} could not be resolved.`);
    add(optional, `${plural(optional, 'optional compatibility script')} ${optional === 1 ? 'is' : 'are'} not installed.`);
    add(relations, `${plural(relations, 'relationship')} between entries could not be matched.`);
    add(unread, `${unread} game ${unread === 1 ? 'entry' : 'entries'} could not be read.`);
    add(other, `${plural(other, 'other note')} came from the data build.`);
    return `<p>The last data build recorded ${plural(warnings.length, 'note')}. Affected entries use fallback names, icons or pictures.</p><ul>${lines.join('')}</ul>`;
  }

  function renderInspector() {
    const previous = inspectTrail.at(-1);
    const back = inspectTrail.length ? button('inspect-back', `← Back to ${escape(inspectLabel(previous))}`, '', 'link back-link') : '';
    $('inspector').innerHTML = `<button class="inspector-close" data-action="close-inspector" aria-label="Close details">×</button>${back}${inspectorBody()}`;
  }

  // Compare spans the centre and right columns until the player picks an item.
  function renderLayout() {
    document.body.dataset.view = view;
    const spans = view === 'compare' && !inspected;
    $('workspace').classList.toggle('spans', spans);
    $('inspector').hidden = spans;
    $('inspector').classList.toggle('closable', view === 'compare');
  }

  // A click inside the inspector keeps a way back.
  function select(id, within = false) {
    if (within) { if (id !== inspected) inspectTrail.push(inspected); }
    else inspectTrail = hasDefault() ? [''] : [];
    inspected = id;
    document.body.classList.add('show-inspector');
  }

  function markCurrent() {
    const id = inspected.replace(/^#effects:/, '');
    for (const el of document.querySelectorAll('#stage-body .current')) el.classList.remove('current');
    for (const el of document.querySelectorAll('#stage-body [data-value], #stage-body [data-job-focus]')) {
      if ((el.dataset.value || el.dataset.jobFocus) === id) (el.closest('.entry, .job-impact-card') || el).classList.add('current');
    }
  }

  function inspect(id, within = false) {
    if (dialog.open) dialog.close();
    select(id, within);
    renderLayout();
    renderInspector();
    $('inspector').scrollTop = 0;
    markCurrent();
  }

  function renderStage() {
    const body = $('stage-body');
    body.className = 'stage-body';
    $('stage-head').innerHTML = stageHead();
    $('stage-foot').innerHTML = stageFoot();
    $('stage-foot').hidden = !$('stage-foot').innerHTML;
    if (view === 'planet') {
      body.setAttribute('role', 'tabpanel');
      body.setAttribute('aria-labelledby', `tab-${tab}`);
    } else {
      body.removeAttribute('role');
      body.removeAttribute('aria-labelledby');
    }
    switch (view) {
      case 'species': body.innerHTML = speciesPicker(); break;
      case 'ethics': body.className = 'stage-body wheel-stage'; body.innerHTML = wheelHTML(); break;
      case 'review': body.innerHTML = summaryHTML(); break;
      case 'compare': renderCompare(); break;
      case 'planet':
        if (tab === 'effects') { body.innerHTML = jobEffectsHTML(); break; }
      default: body.classList.add('results-list'); results();
    }
  }

  function render() {
    checks.clear();
    usable.clear();
    contexts.clear();
    effectRows = undefined;
    const missing = unavailable(build);
    valid = missing.length ? structuredClone(build) : build;
    for (const id of missing) toggle(valid, id);
    creation = {...valid, technologies:[], buildings:{}, traditions:[]};
    possible.clear();
    if (!build.civics.length && shows.civics === 'shared') shows.civics = 'all';
    check = Views.deferEthics(Rules.check(creation, true), {seen: ethicsSeen, ethicsCount: build.ethics.length});
    const unavailableError = `Remove unavailable entries: ${missing.join(', ')}`;
    if (missing.length) check.errors.push(unavailableError);
    shared = matches(build.civics);
    for (const [id, keys] of shared) {
      const next = {...valid, civics:[...valid.civics, id]};
      for (const key of keys) if (!eligible(key, next)) keys.delete(key);
      if (!keys.size) shared.delete(id);
    }
    if (view === 'planet' || view === 'compare') {
      economy = Economy.calculate(valid);
      planetCheck = Views.deferEthics(Rules.check(valid, true), {seen: ethicsSeen, ethicsCount: build.ethics.length});
      if (missing.length) planetCheck.errors.push(unavailableError);
    }
    renderNav();
    renderSheet();
    renderLayout();
    renderStage();
    renderInspector();
  }

  let ethicsSeen = Views.ethicsSeen(false, view);

  function go(next, options = {}) {
    view = next;
    ethicsSeen = Views.ethicsSeen(ethicsSeen, next);
    if (options.tab) tab = options.tab;
    if (options.kind !== undefined) wikiKind = options.kind;
    traditionTree = options.tree || '';
    query = '';
    limit = 50;
    inspected = '';
    inspectTrail = [];
    document.body.classList.remove('show-inspector', 'show-build');
    saveUi();
    render();
    $('stage-body').scrollTop = 0;
    $('inspector').scrollTop = 0;
    $('stage-head').querySelector('h2')?.focus({preventScroll: true});
    if (matchMedia('(max-width: 960px)').matches) window.scrollTo(0, 0);
  }

  function pickBuildFile() {
    let input = $('build-file');
    if (!input) {
      input = document.createElement('input');
      input.type = 'file';
      input.id = 'build-file';
      input.accept = '.json,application/json';
      input.hidden = true;
      document.body.append(input);
    }
    input.value = '';
    input.click();
  }

  function stored() {
    sheet(`<h2>Saved empires</h2>
      <h3>Transfer</h3>
      <p class="inspector-hint">Import, export or move the open build as a file.</p>
      <div class="saved-actions transfer-actions">
        ${button('game-import', 'Import from game', '', '', 'Open a design from the game\'s empire designs')}
        ${button('game-export-form', 'Export to game', '', '', 'Add the open build to the game\'s empire designs')}
        ${button('download-build', 'Download build', '', '', 'Save the open build as a .json file')}
        ${button('load-build-file', 'Load build file', '', '', 'Open a build from a .json file')}
      </div>
      <h3>Saved in this browser</h3>` +
      (saved.length ? saved.map((b, i) => `<div class="saved-card">
        <div class="row"><h3>${escape(b.name)}</h3><small>${b.savedId === build.savedId ? 'Open now. ' : ''}${plural(b.ethics.length, 'ethic')}, ${plural(b.civics.length, 'civic')}</small></div>
        ${(parts => parts.length ? `<div class="saved-parts">${parts.map(part => `<span>${part}</span>`).join('')}</div>` : '<small>Blank draft</small>')(
          [b.species && escape(speciesName(b)), ...[b.origin, b.authority, ...b.civics].filter(Boolean).map(id => ref(id) + offTag(b, id, true))].filter(Boolean))}
        <div class="saved-actions">
          ${button('load', 'Open', i, 'primary')}
          ${button('against', 'Compare', i)}
          ${button('copy', 'Save as copy', i)}
          ${button('delete', 'Delete', i, 'btn-danger')}
        </div>
      </div>`).join('') : '<p>No saved empires in this browser.</p>'));
  }

  function closeMenu() {
    $('menu').hidden = true;
    $('menu-btn').setAttribute('aria-expanded', 'false');
  }

  // Opening the menu moves focus to its first item, or to its last.
  function openMenu(last = false) {
    $('menu').hidden = false;
    $('menu-btn').setAttribute('aria-expanded', 'true');
    const items = $('menu').querySelectorAll('[role="menuitem"]');
    items[last ? items.length - 1 : 0].focus();
  }

  // The index an arrow, Home or End key moves to in a list, wrapping at the ends; -1 for any other key.
  const stepKey = (key, at, count, [back, forward]) =>
    key === 'Home' ? 0 : key === 'End' ? count - 1 : key === forward ? (at + 1) % count : key === back ? (at - 1 + count) % count : -1;

  document.addEventListener('click', event => {
    if (event.target.closest('.skip-link')) {
      event.preventDefault();
      $('stage').focus();
      return;
    }
    if (!event.target.closest('.menu-wrap')) closeMenu();
    const jobCard = event.target.closest('[data-job-focus]');
    if (jobCard && !event.target.closest('button')) {
      inspect(`#effects:${jobCard.dataset.jobFocus}`);
      return;
    }
    const el = event.target.closest('button');
    if (!el) return;
    const {action, value:id, delta} = el.dataset;
    const within = !!el.closest('#inspector');
    // Focus goes back to the menu button first, so a dialog the item opens returns focus there when it closes.
    if (el.closest('#menu')) {
      closeMenu();
      $('menu-btn').focus();
    }
    // A link in a tooltip opens with the tooltip's trail, so the page keeps its context and a way back.
    const tipTrail = !within && el.closest('.game-tip [data-context]')?.dataset.context.split(' ');
    if (action === 'inspect' && tipTrail) {
      inspect(id);
      inspectTrail.push(...tipTrail.filter(x => x !== id));
      renderInspector();
      return;
    }

    switch (action) {
      case 'base-output':
        baseOutput = !baseOutput;
        for (const tip of document.querySelectorAll('.tip-stats')) tip.classList.toggle('show-base', baseOutput && !!tip.querySelector('.tip-toggle'));
        for (const toggle of document.querySelectorAll('.tip-toggle')) toggle.setAttribute('aria-pressed', baseOutput);
        return;
      case 'close-modal': dialog.close(); return;
      case 'back': return goBack();
      case 'confirm-no': return trail.length ? goBack() : dialog.close();
      case 'confirm-yes': {
        const run = confirmed;
        confirmed = null;
        return run?.();
      }
      case 'menu': return $('menu').hidden ? openMenu() : closeMenu();
      case 'about': return inspect('#about', within);
      case 'dismiss-hint':
        hintDismissed = true;
        saveUi();
        renderStage();
        return;
      case 'go': return go(id);
      case 'planet-tab':
        go('planet', {tab:id});
        $(`tab-${id}`).focus();
        return;
      case 'jump': {
        const {view:next, ...options} = homeOf(id);
        go(next, options);
        return inspect(id);
      }
      case 'toggle-sheet': {
        const open = document.body.classList.toggle('show-build');
        document.querySelector('[data-action="toggle-sheet"][aria-expanded]').setAttribute('aria-expanded', open);
        return;
      }
      case 'open-inspector': document.body.classList.add('show-inspector'); return;
      case 'close-inspector':
        inspected = '';
        inspectTrail = [];
        document.body.classList.remove('show-inspector');
        renderLayout();
        renderInspector();
        return;
      case 'inspect-back':
        inspected = inspectTrail.pop();
        renderLayout();
        renderInspector();
        $('inspector').scrollTop = 0;
        return;
      case 'inspect': return inspect(id, within);
      case 'focus': {
        // A tradition found by searching all entries opens in its tree.
        const tree = view === 'wiki' && wikiKind !== 'tradition' && /^tradition/.test(entries[id]?.kind) && Traditions.treeOf(id);
        if (!tree) return inspect(id);
        go('wiki', {kind: 'tradition', tree: tree.id});
        return inspect(id);
      }
      case 'tree-open': {
        const focus = el.dataset.focus || (within ? inspected : '');
        const here = (view === 'wiki' && wikiKind === 'tradition') || (view === 'planet' && tab === 'tradition');
        if (here) {
          traditionTree = id;
          query = '';
          renderStage();
          renderInspector();
          $('stage-body').scrollTop = 0;
        } else go('wiki', {kind: 'tradition', tree: id});
        return focus ? inspect(entries[focus]?.kind === 'tradition' ? shownTradition(focus) : focus) : undefined;
      }
      case 'tree-back':
        traditionTree = '';
        renderStage();
        $('stage-body').scrollTop = 0;
        return;
      case 'tree-variants':
        traditionVariants = id;
        renderStage();
        return;
      case 'pick-species':
        build.species = id;
        select(`species:${id}`);
        break;
      case 'clear-query':
        query = '';
        limit = 50;
        $('query').value = '';
        results();
        $('query').focus();
        return;
      case 'finder-add':
        finderKeys.push(id);
        query = '';
        limit = 50;
        renderStage();
        $('stage-body').scrollTop = 0;
        return;
      case 'finder-remove':
        finderKeys = finderKeys.filter(key => key !== id);
        limit = 50;
        renderStage();
        return;
      case 'finder-effect':
        if (finderEffects.has(id)) finderEffects.delete(id);
        else finderEffects.add(id);
        limit = 50;
        renderStage();
        document.querySelector(`[data-action="finder-effect"][data-value="${id}"]`)?.focus();
        return;
      case 'finder-toggle':
        finderEffectsOpen = !finderEffectsOpen;
        el.setAttribute('aria-expanded', finderEffectsOpen);
        $('finder-effects').hidden = !finderEffectsOpen;
        return;
      case 'show':
        shows[view] = id;
        limit = 50;
        renderStage();
        $('stage-body').scrollTop = 0;
        return;
      case 'wheel-ethic':
        pickWheelEthic(build, id);
        select(id);
        break;
      case 'clear-ethics':
        build.ethics = [];
        break;
      case 'wheel-authority':
        toggle(build, id);
        select(id);
        break;
      case 'step': {
        const k = entries[id]?.kind;
        if (!k || !fields[k]) return;
        const nextVal = Math.max(1, (build[fields[k]][id] || 0) + Number(delta));
        build[fields[k]][id] = nextVal;
        break;
      }
      case 'months':
        build.months = Math.max(1, Number(id) || 12);
        persist();
        renderInspector();
        return;
      case 'toggle': {
        const row = el.closest('#stage-body .entry');
        if (row) picked = {id, top: row.getBoundingClientRect().top};
        if (entries[id]?.kind==='ethic') pickWheelEthic(build,id);
        else toggle(build, id);
        break;
      }
      case 'power': {
        const off = build.disabled.includes(id);
        build.disabled = off ? build.disabled.filter(x => x !== id) : [...build.disabled, id];
        break;
      }
      case 'preset-apply':
        pendingPreset = '';
        if (!applyPreset(id)) break;
        notify(`Applied ${PRESETS.find(p => p.id === id).name}`);
        break;
      case 'preset-cancel':
        pendingPreset = '';
        renderStage();
        return;
      case 'partners':
        shows.civics = 'shared';
        return go('civics');
      case 'simulate':
        build.jobs[baseJob(id)] ||= limits.popUnit;
        dialog.close(); persist();
        go('planet', {tab:'job'});
        return inspect(id);
      case 'save': case 'save-copy': {
        const {outcome} = Saves.save(saved, build, action === 'save-copy');
        if (outcome !== 'updated') compareIndex = 0;
        notify({updated:`Saved "${build.name}"`, added:`Saved "${build.name}"`, copied:`Saved a copy "${build.name}"`}[outcome]);
        break;
      }
      case 'saved': return stored();
      case 'game-import': return gameDesigns();
      case 'game-open': return openDesign(id);
      case 'game-export-form': return exportForm();
      case 'game-export': return exportDesign();
      case 'download-build': return downloadBuild();
      case 'load-build-file': return pickBuildFile();
      case 'copy':
        Saves.duplicate(saved, +id);
        stored(); break;
      case 'delete': {
        const target = saved[+id];
        return confirmSheet('Delete this saved empire?', `"${escape(target.name)}" is removed from this browser.`, 'Delete', () => {
          saved.splice(saved.indexOf(target), 1);
          if (build.savedId === target.savedId) delete build.savedId;
          compareIndex = 0;
          persist();
          render();
          stored();
        });
      }
      case 'copy-build': {
        const lines = Saves.summary(build, id => entries[id]?.name || pretty(id)).split('\n');
        lines.splice(1, 0, `Species type: ${speciesName(build)}`);
        lines.push('Made with Empire Architect');
        return copyText(lines.join('\n'), 'Copied the build summary.');
      }
      case 'copy-link':
        return copyText(location.href.split('#')[0] + Saves.encode(build), 'Copied a link that opens this build.');
      case 'against':
        dialog.close(); compareIndex = +id; return go('compare');
      case 'load': case 'new': {
        const next = action === 'load' ? structuredClone(saved[id]) : blank();
        return discardable(() => {
          build = next;
          ethicsSeen = Views.ethicsSeen(ethicsSeen, '', true);
          dialog.close(); persist(); go(action === 'load' ? 'review' : 'species');
        });
      }
      default: return;
    }
    persist();
    render();
    if (picked) {
      holdRow(picked);
      picked = null;
    }
  });

  window.addEventListener('hashchange', () => {
    if (!openShared()) return;
    dialog.close();
    go('review');
  });

  dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });

  // A click on the summary records the player's choice; a group opened by a search or by the
  // inspected entry stays out of the set.
  document.addEventListener('click', ({target}) => {
    const group = target.closest('.variant-group > summary')?.parentElement;
    if (!group) return;
    if (group.open) openGroups.delete(group.dataset.base);
    else openGroups.add(group.dataset.base);
  }, true);

  document.addEventListener('keydown', event => {
    if (event.key === 'Enter' && event.target.id === 'design-name') {
      exportDesign();
      return;
    }
    if (event.key === 'Enter' && event.target.id === 'query') {
      const first = document.querySelector('#finder [data-action="finder-add"]');
      if (first && query) first.click();
      return;
    }
    const planetTab = event.target.closest('[role="tab"]');
    if (planetTab) {
      const tabs = [...planetTab.parentElement.children];
      const to = stepKey(event.key, tabs.indexOf(planetTab), tabs.length, ['ArrowLeft', 'ArrowRight']);
      if (to < 0) return;
      event.preventDefault();
      tabs[to].click();
      return;
    }
    if ($('menu').hidden) {
      if (event.target.id !== 'menu-btn' || (event.key !== 'ArrowDown' && event.key !== 'ArrowUp')) return;
      event.preventDefault();
      openMenu(event.key === 'ArrowUp');
      return;
    }
    if (event.key === 'Escape') {
      closeMenu();
      $('menu-btn').focus();
      return;
    }
    if (event.key === 'Tab') {
      closeMenu();
      return;
    }
    const items = [...$('menu').querySelectorAll('[role="menuitem"]')];
    const to = stepKey(event.key, items.indexOf(document.activeElement), items.length, ['ArrowUp', 'ArrowDown']);
    if (to < 0) return;
    event.preventDefault();
    items[to].focus();
  });

  document.addEventListener('input', ({target:t}) => {
    if (t.id === 'name') { build.name = t.value; persist(); }
    if (t.id === 'query') {
      query = t.value;
      limit = 50;
      $('stage-body').scrollTop = 0;
      if (view === 'wiki') inspected = '';
      results();
      if (view === 'wiki') { renderInspector(); renderLayout(); }
    }
  });

  document.addEventListener('change', ({target:t}) => {
    if (t.id === 'build-file') {
      if (t.files.length) openBuildFile(t.files[0]);
      return;
    }
    if (t.id==='climate' || t.id==='resort') {
      build[t.id] = t.id==='resort' ? t.checked : t.value;
      persist();
      render();
      return;
    }
    if (t.id === 'preset') {
      pendingPreset = '';
      if (t.value && Object.keys(build.jobs).length) {
        pendingPreset = t.value;
        renderStage();
      } else if (t.value && applyPreset(t.value)) {
        notify(`Applied ${PRESETS.find(p => p.id === t.value).name}`);
        persist();
        render();
      } else renderStage();
      return;
    }
    if (t.id === 'against') { compareIndex = +t.value; return renderStage(); }
    if (t.id === 'origin-sort') {
      originSort = t.value === 'name' ? 'name' : 'game';
      saveUi();
      renderStage();
      $('stage-body').scrollTop = 0;
      $('origin-sort').focus();
      return;
    }
    if (t.id === 'wiki-kind') {
      wikiKind = t.value;
      traditionTree = '';
      inspected = '';
      inspectTrail = [];
      limit = 50;
      saveUi();
      renderStage();
      $('stage-body').scrollTop = 0;
      renderInspector();
      $('wiki-kind').focus();
      return;
    }
    if (t.id === 'name') {
      build.name = t.value.trim() || 'New Empire';
      t.value = build.name;
      persist();
      if (view === 'compare') renderStage();
      return;
    }
    if (t.type !== 'number') return;
    const field = t.id === 'months' ? null : fields[entries[t.dataset.id].kind];
    if (!t.value || !t.validity.valid || !Number.isSafeInteger(t.valueAsNumber)) {
      t.value = field ? build[field][t.dataset.id] : build.months;
      return;
    }
    if (!field) build.months = t.valueAsNumber;
    else build[field][t.dataset.id] = t.valueAsNumber;
    persist();
    render();
  });

  // A refresh keeps the search, the open entry, the filters and the scroll positions. The record
  // lives in sessionStorage, so it belongs to this tab and a new tab starts fresh.
  const sessionKey = 'eac.planner.session';
  window.addEventListener('pagehide', () => {
    const record = {view, query, limit, inspected, inspectTrail, shows, finderKeys,
      stage: $('stage-body').scrollTop, inspector: $('inspector').scrollTop, page: window.scrollY};
    try { sessionStorage.setItem(sessionKey, JSON.stringify(record)); }
    catch { /* Without storage a refresh starts at the top of the view. */ }
  });
  let restored = null;
  try { restored = JSON.parse(sessionStorage.getItem(sessionKey)); }
  catch { /* An unreadable record restores nothing. */ }
  const known = id => id === '' || !!entries[id] || /^#/.test(id);

  KeywordGuide.install(tooltip);
  if (openShared()) view = 'review';
  else if (restored?.view === view) {
    query = typeof restored.query === 'string' ? restored.query : '';
    limit = Math.max(50, +restored.limit || 50);
    if (typeof restored.inspected === 'string' && known(restored.inspected)) {
      inspected = restored.inspected;
      inspectTrail = (restored.inspectTrail || []).filter(id => typeof id === 'string' && known(id));
      if (inspected) document.body.classList.add('show-inspector');
    }
    for (const key of Object.keys(shows)) if (typeof restored.shows?.[key] === 'string') shows[key] = restored.shows[key];
    if (Array.isArray(restored.finderKeys)) finderKeys = restored.finderKeys.filter(k => typeof k === 'string');
  }
  render();
  if (restored?.view === view) requestAnimationFrame(() => {
    $('stage-body').scrollTop = +restored.stage || 0;
    $('inspector').scrollTop = +restored.inspector || 0;
    window.scrollTo(0, +restored.page || 0);
  });
})();
