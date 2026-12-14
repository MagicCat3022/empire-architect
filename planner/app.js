(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  if (!globalThis.DATA) {
    $('library').innerHTML = '<div class="empty-state"><h2>Catalog Not Generated</h2><p>Run <code>python planner/generate.py</code> from the mod folder, then reload this page.</p></div>';
    return;
  }

  const {relations, limits} = DATA;
  const entries = {...DATA.entries};
  const {terms, aliases} = globalThis.GLOSSARY || {terms:{},aliases:{}};
  for (const [id, term] of Object.entries(terms)) entries[id] = {...term,id,script:[]};
  const {links, targets, sources: connSources, modifiers, matches} = Connections(DATA);
  const sources = connSources || (() => {
    const m = new Map();
    for (const [cid, set] of targets) for (const k of set) {
      if (!m.has(k)) m.set(k, new Set());
      m.get(k).add(cid);
    }
    return m;
  })();
  const catalog = Object.values(entries).sort((a,b) => a.name.localeCompare(b.name));
  // Pre-index civic relations & jobs targeted by civics for fast job-synergy search/filtering
  const civicRelations = new Map();
  for (const r of relations) {
    if (!r.civic) continue;
    if (!civicRelations.has(r.civic)) civicRelations.set(r.civic, []);
    civicRelations.get(r.civic).push(r);
  }
  const jobsWithCivics = [...sources.entries()]
    .filter(([id, set]) => entries[id]?.kind === 'job' && set.size > 0)
    .map(([id, set]) => ({ id, name: entries[id].name, count: set.size }))
    .sort((a, b) => a.name.localeCompare(b.name));
  const labels = {
    civic:'Civics', ethic:'Ethics', authority:'Authorities', origin:'Origins',
    job:'Jobs', variant:'Job variants', building:'Buildings', tradition:'Traditions',
    technology:'Technologies', policy:'Policies', decision:'Decisions', edict:'Edicts',
    resource:'Resources', concept:'Concepts'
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

  // Stellaris resource accent colors
  const RESOURCE_COLORS = {
    energy: '#f0c954',
    minerals: '#e0635a',
    food: '#5cd17a',
    alloys: '#9d8df1',
    consumer_goods: '#e89c54',
    physics_research: '#4fc3f7',
    society_research: '#4dd091',
    engineering_research: '#f4a261',
    unity: '#4ce6be',
    trade: '#f2d06b',
    influence: '#b388ff',
    exotic_gases: '#6ee7b7',
    rare_crystals: '#f472b6',
    volatile_motes: '#fb923c',
    sr_zro: '#67e8f9',
    sr_dark_matter: '#a78bfa',
    sr_living_metal: '#cbd5e1',
    nanites: '#94a3b8',
    minor_artifacts: '#f59e0b',
    astral_threads: '#818cf8'
  };
  const resColor = key => RESOURCE_COLORS[key] || '#3cd8b2';

  const blank = () => ({name:'New Empire', ethics:[], authority:'', origin:'', civics:[], jobs:{}, buildings:{}, technologies:[], traditions:[], months:12});
  const escape = str => String(str ?? '').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
  const pretty = key => key.replaceAll('_',' ').replace(/^./, c => c.toUpperCase());
  const name = id => escape(entries[id]?.name || pretty(id));
  const iconImg = (id, eager=false) => entries[id]?.icon ? `<img ${eager?'':'loading="lazy" '}src="${escape(entries[id].icon)}" alt="">` : '<span class="symbol" aria-hidden="true">◇</span>';
  const socket = (id, cls='', eager=false) => `<span class="icon-socket ${cls}">${iconImg(id, eager)}</span>`;
  const number = n => n.toLocaleString('en', {maximumFractionDigits:4, signDisplay:'exceptZero'});
  const amount = n => `<strong class="${n < 0 ? 'bad' : 'good'}">${number(n)}</strong>`;
  const button = (action, text, value='', cls='', title='') => `<button class="${cls}" data-action="${action}" data-value="${escape(value)}" title="${escape(title)}">${text}</button>`;
  const {rich,link} = KeywordGuide.index(entries, aliases, links, escape);
  const ref = id => entries[id] ? link(id) : rich(pretty(id));
  const list = items => items.length ? `<ul>${items.map(s => `<li>${rich(s)}</li>`).join('')}</ul>` : '';
  function resource(key) {
    const id = `resource:${key}`;
    const term = entries[id];
    if (!term) return rich(pretty(key));
    const icon = term.icon ? `<img class="resource-icon" alt="" src="${escape(term.icon)}">` : '';
    return icon + link(id);
  }
  function paragraphs(text,context) {
    return text.split(/\n\s*\n/).map(block => {
      const lines = block.split('\n');
      if (lines.every(line=>line.startsWith('- '))) {
        return `<ul class="effect-list">${lines.map(line=>`<li>${rich(line.slice(2),context)}</li>`).join('')}</ul>`;
      }
      return `<p>${rich(block,context)}</p>`;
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
  dialog.addEventListener('close',()=>{ trail.length=0; });

  let timer;
  function notify(text) {
    clearTimeout(timer);
    $('notice').textContent = text;
    timer = setTimeout(() => $('notice').textContent = '', 3500);
  }

  const storageKey = 'eac.planner.1';
  let saved = [], build = blank();
  try {
    const data = JSON.parse(localStorage.getItem(storageKey));
    if (data) ({saved, build} = data);
  } catch { notify('Browser storage is unavailable. Changes stay in this tab.'); }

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

  // Smart Stellaris-style Ethics Wheel selection: upgrades tier, swaps opposing axis, handles Gestalt
  function pickWheelEthic(b, id) {
    if (b.ethics.includes(id)) {
      b.ethics = b.ethics.filter(x => x !== id);
      return;
    }
    if (id === GESTALT_ID) {
      b.ethics = [GESTALT_ID];
      return;
    }
    const axis = ETHIC_AXIS.get(id);
    b.ethics = b.ethics.filter(x => x !== GESTALT_ID && (!axis || ETHIC_AXIS.get(x) !== axis));
    b.ethics.push(id);
  }

  // Workspace state: in Empire mode, kind can be 'gov' (Ethics Wheel + Authorities), 'civic', 'origin', or 'effects' (Live Job Effects)
  let page = 'Empire', kind = 'gov', focus = 'ethic_egalitarian', filter = '', jobFilter = '', limit = 50, compareIndex = 0;
  let check, shared, economy, valid;
  const checks = new Map(), search = new Map();

  function candidate(id) {
    if (!checks.has(id)) {
      const next = {...valid, technologies:[], buildings:{}, traditions:[]};
      if (kind==='gov' && entries[id].kind==='ethic') pickWheelEthic(next,id);
      else toggle(next, id);
      checks.set(id, Rules.check(next));
    }
    return checks.get(id);
  }

  function statusMeta(result) {
    const {errors, unknown} = result;
    if (errors.length) return { cls:'is-bad', text:`${errors.length} conflict${errors.length===1?'':'s'}`, span:`<span class="bad">${errors.length} conflict${errors.length===1?'':'s'}</span>` };
    if (unknown.length) return { cls:'is-warn', text:'Check conditions', span:'<span class="warn">Check conditions</span>' };
    return { cls:'is-good', text:'Valid Empire', span:'<span class="good">No known conflicts</span>' };
  }

  function report(result) {
    const meta = statusMeta(result);
    const pending = result.unknown.length ? `<div class="warn" style="margin-top:.35rem;font-weight:600">Needs in-game check</div>${list(result.unknown)}` : '';
    const body = list(result.errors) + pending;
    if (!body) return `<div class="report-box ${meta.cls}">${meta.span}</div>`;
    return `<details class="report-box ${meta.cls}" ${result.errors.length?'open':''}><summary>${meta.span}</summary>${body}</details>`;
  }

  function ethicPips(used, total) {
    const count = Math.max(total, used);
    return `<span class="pips" title="${used} of ${total} ethic points used">${Array.from({length:count}, (_,i) => `<span class="pip ${i < used ? (i >= total ? 'over' : 'filled') : ''}"></span>`).join('')}</span>`;
  }

  function selectedCard(id, b = build) {
    const k = entries[id]?.kind;
    const isRound = k === 'ethic' || k === 'civic';
    let qty = '';
    if (k === 'job' || k === 'building') {
      const step = k === 'job' ? 100 : 1;
      qty = `<span class="qty-stepper">
        <button data-action="step" data-value="${escape(id)}" data-delta="${-step}" aria-label="Decrease ${name(id)}">−</button>
        <input type="number" min="1" step="1" data-id="${escape(id)}" value="${b[fields[k]][id]}" aria-label="${name(id)} ${k==='job'?'pops':'count'}">
        <button data-action="step" data-value="${escape(id)}" data-delta="${step}" aria-label="Increase ${name(id)}">+</button>
      </span>`;
    }
    return `<div class="slot-card">
      ${socket(id, isRound ? 'is-round' : '', true)}
      ${k ? button('inspect', name(id), id, 'slot-name') : `<span class="slot-name bad">${name(id)} (unavailable)</span>`}
      ${qty}
      ${button('toggle', '×', id, 'slot-remove', `Remove ${entries[id]?.name || id}`)}
    </div>`;
  }

  function sidebar() {
    const isPlanet = page === 'Planet';
    const meta = statusMeta(check);
    $('header-status').className = `status-pill ${meta.cls}`;
    const incomplete = !build.authority || !build.origin || check.points < limits.ethics || check.civicPoints < check.civicLimit;
    $('header-status').textContent = meta.cls==='is-good' && incomplete ? 'Draft empire' : meta.text;

    if (isPlanet) {
      const totalPops = Object.values(build.jobs).reduce((a,b) => a+b, 0);
      const planetSec = (k, title, badge='') => {
        const ids = selected(build, k);
        return `<div class="build-section">
          <div class="build-section-head">
            <h3>${title}${badge !== '' ? ` <span class="slot-counter">${badge}</span>` : ''}</h3>
            ${button('category', '+ Add', k, 'link')}
          </div>
          ${ids.length ? ids.map(id => selectedCard(id)).join('') : `<button class="slot-card empty-slot" data-action="category" data-value="${k}">+ Add ${title.toLowerCase()}</button>`}
        </div>`;
      };
      $('build').innerHTML = `
        <div class="capital-hero">
          <input id="name" maxlength="80" value="${escape(build.name)}" aria-label="Empire name" placeholder="Name your empire">
        </div>
        <div class="sidebar-body">
          <div class="tools-bar">
            ${button('save', 'Save Build', '', 'primary')}
            ${button('saved', `Builds (${saved.length})`)}
            ${button('new', 'New')}
          </div>
          ${planetSec('job', 'Working Pops', totalPops)}
          ${planetSec('building', 'Buildings', Object.values(build.buildings).reduce((a,b)=>a+b,0))}
          ${planetSec('technology', 'Technologies', build.technologies.length)}
          ${planetSec('tradition', 'Traditions', build.traditions.length)}
        </div>`;
      return;
    }

    const civicSlotsEmpty = Math.max(0, check.civicLimit - check.civicPoints);
    const overEthics = check.points > limits.ethics;
    const overCivics = check.civicPoints > check.civicLimit;

    $('build').innerHTML = `
      <div class="capital-hero">
        <input id="name" maxlength="80" value="${escape(build.name)}" aria-label="Empire name" placeholder="Name your empire">
      </div>
      <div class="sidebar-body">
        <div class="tools-bar">
          ${button('save', 'Save Build', '', 'primary')}
          ${button('saved', `Builds (${saved.length})`)}
          ${button('new', 'New')}
        </div>

        <div class="build-section">
          <div class="build-section-head">
            <h3>Origin</h3>
            ${build.origin ? button('category', 'Change', 'origin', 'link') : ''}
          </div>
          ${build.origin ? selectedCard(build.origin) : `<button class="slot-card empty-slot" data-action="category" data-value="origin">+ Choose origin</button>`}
        </div>

        <div class="build-section">
          <div class="build-section-head">
            <h3>Authority</h3>
            ${build.authority ? button('category', 'Change', 'gov', 'link') : ''}
          </div>
          ${build.authority ? selectedCard(build.authority) : `<button class="slot-card empty-slot" data-action="category" data-value="gov">+ Choose authority</button>`}
        </div>

        <div class="build-section">
          <div class="build-section-head">
            <h3>Ethics <span class="slot-counter ${overEthics?'is-over':''}">${check.points} / ${limits.ethics}</span></h3>
            ${ethicPips(check.points, limits.ethics)}
          </div>
          ${build.ethics.length ? build.ethics.map(id => selectedCard(id)).join('') : `<button class="slot-card empty-slot" data-action="category" data-value="gov">+ Choose ethics</button>`}
        </div>

        <div class="build-section">
          <div class="build-section-head">
            <h3>Civics <span class="slot-counter ${overCivics?'is-over':''}">${check.civicPoints} / ${check.civicLimit}</span></h3>
            ${button('category', 'Browse', 'civic', 'link')}
          </div>
          ${build.civics.map(id => selectedCard(id)).join('')}
          ${civicSlotsEmpty ? `<button class="slot-card empty-slot" data-action="category" data-value="civic">+ Choose civic</button>` : ''}
        </div>

        ${report(check)}

        <button class="synergy-cta" data-action="synergies">
          <span>Explore shared effects</span>
          <span class="tab-badge">${shared.size}</span>
        </button>
      </div>`;
  }

  function renderStageTabs() {
    let tabs = [];
    if (page === 'Empire') {
      const affectedCount = getAffectedJobs(valid).length;
      tabs = [
        { id:'gov', label:'Government' },
        { id:'civic', label:'Civics', badge:`${check.civicPoints}/${check.civicLimit}` },
        { id:'origin', label:'Origin' },
        { id:'effects', label:'Job effects', badge: affectedCount || '' }
      ];
    } else if (page === 'Planet') {
      tabs = [
        { id:'job', label:'Jobs', badge:Object.keys(build.jobs).length || '' },
        { id:'building', label:'Buildings', badge:Object.keys(build.buildings).length || '' },
        { id:'technology', label:'Technologies', badge:build.technologies.length || '' },
        { id:'tradition', label:'Traditions', badge:build.traditions.length || '' }
      ];
    } else if (page === 'Wiki') {
      tabs = [{ id:'', label:'All' }, ...Object.keys(labels).map(k => ({ id:k, label:labels[k] }))];
    }
    $('stage-tabs').innerHTML = tabs.map(t =>
      `<button class="stage-tab" role="tab" aria-selected="${kind === t.id}" data-action="tab" data-value="${escape(t.id)}">${t.label}${t.badge !== undefined && t.badge !== '' ? ` <span class="tab-badge">${t.badge}</span>` : ''}</button>`
    ).join('');
  }

  function renderWheelStage() {
    const selectedSet = new Set(build.ethics);
    const remaining = limits.ethics - check.points;
    const isGestalt = selectedSet.has(GESTALT_ID);

    // Build SVG orbit rings, spokes, and golden active rays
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
    for (const s of WHEEL_SPOKES) {
      for (const [tier, id, radius] of [['normal', s.normal, rInner], ['fanatic', s.fanatic, rOuter]]) {
        if (!entries[id]) continue;
        const [x, y] = polar(s.angle, radius);
        const sel = selectedSet.has(id);
        const foc = focus === id;
        const cost = tier === 'fanatic' ? 2 : 1;
        const dimmed = !sel && (isGestalt || (remaining < cost && !build.ethics.some(e => ETHIC_AXIS.get(e) === s.axis)));
        if (sel) {
          activeRays.push(`<line x1="${cx}" y1="${cy}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="rgba(232,198,120,0.55)" stroke-width="2" stroke-linecap="round"/>`);
        }
        nodes.push(`<button class="ethic-node ${tier==='fanatic'?'is-fanatic':''} ${sel?'is-selected':''} ${foc?'is-focused':''} ${dimmed?'is-dimmed':''}"
          style="left:${(x/348*100).toFixed(2)}%;top:${(y/348*100).toFixed(2)}%"
          data-action="wheel-ethic" data-value="${id}" data-label="${name(id)} (${cost} pt${cost>1?'s':''})"
          aria-label="${name(id)} — ${cost} ethic point${cost>1?'s':''}" aria-pressed="${sel}">
          ${iconImg(id, true)}
        </button>`);
      }
    }

    // Center Gestalt Consciousness node
    if (entries[GESTALT_ID]) {
      const sel = isGestalt;
      const foc = focus === GESTALT_ID;
      const dimmed = !sel && build.ethics.length > 0 && !isGestalt;
      nodes.push(`<button class="ethic-node is-gestalt ${sel?'is-selected':''} ${foc?'is-focused':''} ${dimmed?'is-dimmed':''}"
        style="left:50%;top:50%"
        data-action="wheel-ethic" data-value="${GESTALT_ID}" data-label="${name(GESTALT_ID)} (4 pts)"
        aria-label="${name(GESTALT_ID)} — 4 ethic points" aria-pressed="${sel}">
        ${iconImg(GESTALT_ID, true)}
      </button>`);
    }

    // Playable Authorities (exclude unplayable fallen empire authority from visual grid)
    const authorities = catalog.filter(e => e.kind === 'authority' && e.id !== 'auth_ancient_machine_intelligence');
    const authTiles = authorities.map(a => {
      const sel = build.authority === a.id;
      const res = sel ? check : candidate(a.id);
      const conflict = !sel && res.errors.length > 0;
      return `<button class="authority-tile ${sel?'is-selected':''} ${conflict?'is-conflict':''}"
        data-action="wheel-authority" data-value="${a.id}"
        aria-label="${name(a.id)}${conflict ? ' — ' + escape(res.errors[0]) : ''}" aria-pressed="${sel}">
        ${conflict ? '<span class="authority-conflict-dot" aria-hidden="true"></span>' : ''}
        ${iconImg(a.id, true)}
        <span>${name(a.id)}</span>
      </button>`;
    }).join('');

    const focusedLabel = entries[focus] && (entries[focus].kind === 'ethic' || entries[focus].kind === 'authority')
      ? `${entries[focus].name}` : 'Click an ethic on the wheel to select';

    $('wheel-stage').innerHTML = `
      <div class="wheel-card">
        <div class="wheel-header">
          <h3>Empire ethics</h3>
          <div class="wheel-points">
            ${ethicPips(check.points, limits.ethics)}
            <span>${remaining >= 0 ? `${remaining} left` : `${Math.abs(remaining)} over`}</span>
            ${build.ethics.length ? button('clear-ethics', 'Reset', '', 'link') : ''}
          </div>
        </div>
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
        <div id="wheel-caption" class="wheel-caption">${escape(focusedLabel)}</div>
      </div>

      <div class="authority-section">
        <div class="row">
          <h3>Authority</h3>
          <small>${build.authority ? name(build.authority) : 'None selected'}</small>
        </div>
        <div class="authority-grid">${authTiles}</div>
      </div>`;
  }

  function searchable(e) {
    if (!search.has(e.id)) {
      const text = [e.id, e.name, e.desc, e.effects, ...(aliases[e.id] || [])];
      function walk(script) {
        for (const [k,,v] of script) {
          text.push(k);
          if (Array.isArray(v)) walk(v); else text.push(v, entries[v]?.name);
        }
      }
      walk(e.script);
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

  function civicJobMatchReason(civicId, jobId) {
    const rels = (civicRelations.get(civicId) || []).filter(r => r.job === jobId);
    const swap = rels.find(r => r.variant && entries[r.variant]);
    if (swap) return `Swaps ${entries[jobId]?.name || pretty(jobId)} → ${entries[swap.variant].name}`;
    if (rels.length && rels[0].detail) return rels[0].detail;
    return `Affects ${entries[jobId]?.name || pretty(jobId)}`;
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

  function renderSourceBreakdown(jobRow, months = build.months) {
    const parts = [];
    if (jobRow.variant && entries[jobRow.variant]) {
      parts.push(`<div class="row" style="justify-content:flex-start;flex-wrap:wrap;gap:.45rem">
        <span class="swap-badge">${ref(jobRow.id)} → ${ref(jobRow.variant)}</span>
        ${jobRow.variantReason ? `<small>via ${rich(jobRow.variantReason)}</small>` : ''}
      </div>`);
    }
    if (jobRow.workforce && (jobRow.workforce.regular.length || jobRow.workforce.bonus.length)) {
      const wfChips = [
        ...jobRow.workforce.regular.map(t => `<span class="source-chip ${t.value < 0 ? 'is-neg' : 'is-mult'}">${number(t.value*100)}% ${rich(t.name)}</span>`),
        ...jobRow.workforce.bonus.map(t => `<span class="source-chip ${t.value < 0 ? 'is-neg' : 'is-civic'}">${number(t.value*100)}% bonus · ${rich(t.name)}</span>`)
      ].join('');
      parts.push(`<div class="source-row" style="--res-color:var(--gold)">
        <div class="source-row-head"><strong>Workforce Scaling</strong><strong class="warn">${number(jobRow.workforce.count)} workforce (${Number(jobRow.workforce.scale.toFixed(2))}×)</strong></div>
        <div class="source-chips">${wfChips}</div>
      </div>`);
    }
    if (jobRow.breakdown && jobRow.breakdown.length) {
      parts.push(`<div class="source-breakdown">${jobRow.breakdown.map(row => {
        const isUpkeep = row.side === 'upkeep';
        const signVal = isUpkeep ? -row.value : row.value;
        const flatChips = row.amounts.map(a => {
          const isBase = a.name === 'base';
          return `<span class="source-chip ${isBase ? '' : 'is-civic'}">${number(isUpkeep ? -a.value : a.value)} ${rich(a.name)}</span>`;
        });
        const multChips = row.bonuses.map(b => `<span class="source-chip ${b.value < 0 ? 'is-neg' : 'is-mult'}">${number(b.value * 100)}% ${rich(b.name)}</span>`);
        const capNote = row.totalMult < row.cappedMult ? `<span class="source-chip is-neg">capped at ${number(row.cappedMult * 100)}%</span>` : '';
        return `<div class="source-row" style="--res-color:${resColor(row.resource)}">
          <div class="source-row-head">
            <span><strong>${resource(row.resource)}</strong> <small>${isUpkeep ? 'upkeep' : 'output'}</small></span>
            <span>${amount(signVal)}/mo <small>(${number(signVal * months)} in ${months} mo)</small></span>
          </div>
          <div class="source-chips">${flatChips.join('')}${multChips.join('')}${capNote}</div>
        </div>`;
      }).join('')}</div>`);
    }
    if (jobRow.local && jobRow.local.length) {
      parts.push(`<div class="source-row" style="--res-color:var(--teal)">
        <div class="source-row-head"><strong>Planetary &amp; Empire Effects</strong></div>
        <div class="source-chips">${jobRow.local.map(l => `<span class="source-chip ${l.value < 0 ? 'is-neg' : 'is-civic'}">${number(l.value)} ${rich(l.effect)} · ${rich(l.cause,jobRow.id)}</span>`).join('')}</div>
      </div>`);
    }
    return parts.join('');
  }

  function renderJobEffectsStage() {
    const jobIds = getAffectedJobs(valid);
    if (!jobIds.length) {
      $('wheel-stage').innerHTML = `<div class="empty-state">
        <h2>No Civic Job Effects Yet</h2>
        <p>Select one or more Civics (or add jobs on the Planet tab) to see live job swaps, updated outputs, and exact civic-by-civic source breakdowns.</p>
        ${button('category', 'Browse Civics', 'civic', 'primary')}
      </div>`;
      $('detail').innerHTML = '';
      return;
    }

    const sampleJobs = Object.fromEntries(jobIds.map(id => [id, valid.jobs[id] || limits.popUnit]));
    const withBuild = Economy.calculate({...valid, jobs: sampleJobs});
    const withoutCivics = Economy.calculate({...valid, civics: [], jobs: sampleJobs});
    const baseById = new Map(withoutCivics.jobs.map(j => [j.id, j]));

    // Sort: swapped jobs first, then jobs with resource deltas, then alphabetical
    const rows = withBuild.jobs.map(j => {
      const base = baseById.get(j.id);
      const swapped = j.variant && j.variant !== base?.variant;
      const deltaKeys = [...new Set([...Object.keys(j.net), ...Object.keys(base?.net || {})])];
      const deltas = deltaKeys.map(k => ({ key: k, delta: (j.net[k] || 0) - (base?.net?.[k] || 0) })).filter(d => Math.abs(d.delta) > 1e-8);
      return { j, base, swapped, deltas };
    }).sort((a, b) => Number(!!b.swapped) - Number(!!a.swapped) || b.deltas.length - a.deltas.length || (entries[a.j.id]?.name || a.j.id).localeCompare(entries[b.j.id]?.name || b.j.id));

    if (!rows.some(r => r.j.id === focus)) focus = rows[0]?.j.id;

    $('wheel-stage').innerHTML = `
      <div class="row">
        <div>
          <h3>Active Civic → Job Effects</h3>
          <small>Comparing your build against baseline (no civics) at ${limits.popUnit} pops per job.</small>
        </div>
        <span class="count-badge">${rows.length} job${rows.length===1?'':'s'}</span>
      </div>
      ${rows.map(({j, swapped, deltas}) => `
        <div class="job-impact-card ${j.id===focus?'current':''}" data-job-focus="${escape(j.id)}">
          <div class="row">
            <div class="row" style="justify-content:flex-start;gap:.65rem;min-width:0">
              ${socket(j.variant || j.id, 'is-lg', true)}
              <div style="min-width:0">
                <div class="row" style="justify-content:flex-start;flex-wrap:wrap;gap:.4rem">
                  <strong>${ref(j.id)}</strong>
                  ${j.variant ? `<span class="swap-badge">→ ${ref(j.variant)}</span>` : ''}
                </div>
                ${j.variantReason ? `<small style="color:var(--gold)">Swapped via ${rich(j.variantReason)}</small>` : `<small>${j.pops} pops modeled</small>`}
              </div>
            </div>
            ${button('simulate', 'Test on Planet', j.id, 'link')}
          </div>
          ${deltas.length ? `<div class="delta-strip">${deltas.map(d => `<span class="delta-pill"><span class="res-dot" style="--res-color:${resColor(d.key)};margin-right:0"></span>${resource(d.key)} ${amount(d.delta)}/mo</span>`).join('')}</div>`
            : `<small>${swapped ? 'Job title/variant swapped; base output unchanged at this staffing.' : 'Affected by civic conditions or non-resource effects — click to inspect.'}</small>`}
        </div>`).join('')}`;

    const activeRow = rows.find(r => r.j.id === focus)?.j;
    $('detail').innerHTML = activeRow ? jobEffectsDossier(activeRow) : '';
  }

  function jobEffectsDossier(jobRow) {
    const e = entries[jobRow.id];
    const affectingCivics = valid.civics.filter(cid =>
      (targets.get(cid)?.has(jobRow.id)) || (civicRelations.get(cid) || []).some(r => r.job === jobRow.id)
    );
    return `
      <div class="dossier-header">
        ${socket(jobRow.variant || jobRow.id, 'is-hero', true)}
        <div>
          <div class="dossier-eyebrow">Live Job Output &amp; Sources</div>
          <h2>${name(jobRow.variant || jobRow.id)}</h2>
          ${jobRow.variant ? `<small>Base job: ${ref(jobRow.id)}</small>` : ''}
        </div>
      </div>
      ${e?.desc ? `<div class="flavor-quote">${rich(e.desc,e.id)}</div>` : ''}
      ${affectingCivics.length ? `<div class="dossier-section">
        <h3>Your Civics Affecting This Job</h3>
        <div class="source-chips">${affectingCivics.map(cid => `<span class="source-chip is-civic">${ref(cid)}</span>`).join('')}</div>
      </div>` : ''}
      <div class="dossier-section">
        <h3>Output &amp; Upkeep Attribution (${jobRow.pops} pops)</h3>
        ${renderSourceBreakdown(jobRow, build.months) || '<p>No modeled resource output for this job.</p>'}
      </div>
      ${button('simulate', 'Open in Planet Simulator', jobRow.id, 'wide primary')}
      ${drawer('All Civic Interactions for This Job', evidence(jobRow.id))}
      ${drawer('Calculation Notes', list(jobRow.notes))}`;
  }

  function results() {
    const rawQ = $('query').value;
    $('clear-query').hidden = !rawQ;
    const q = rawQ.trim().toLowerCase().replaceAll('_',' ');
    const active = new Set(kind && fields[kind] ? selected(build, kind) : []);
    let rows = catalog.filter(e => (!kind || e.kind === kind) && (!q || searchable(e).includes(q)));
    if (kind === 'civic' && jobFilter) {
      const matchingCivics = sources.get(jobFilter) || new Set();
      rows = rows.filter(e => matchingCivics.has(e.id) || (civicRelations.get(e.id) || []).some(r => r.job === jobFilter));
    }
    if (filter === 'fit') rows = rows.filter(e => active.has(e.id) || !candidate(e.id).errors.length);
    if (filter === 'shared') {
      rows = rows.filter(e => shared.has(e.id));
      rows.sort((a,b) => Number(!!candidate(a.id).errors.length) - Number(!!candidate(b.id).errors.length) ||
        shared.get(b.id).size - shared.get(a.id).size);
    }
    if (q) {
      const rank = e => e.name.toLowerCase() === q ? 3 : e.name.toLowerCase().includes(q) ? 2 : e.id.toLowerCase().replaceAll('_',' ').includes(q) ? 1 : 0;
      rows.sort((a,b) => rank(b) - rank(a));
    }
    if (!rows.some(e => e.id === focus)) focus = rows[0]?.id;
    $('count').textContent = `${rows.length} ${rows.length === 1 ? 'entry' : 'entries'}`;
    $('results').innerHTML = rows.slice(0, limit).map(e => {
      const chosen = active.has(e.id);
      const result = empire.includes(e.kind) && !chosen ? candidate(e.id) : null;
      const target = shared.get(e.id)?.values().next().value;
      const reason = result?.errors[0]?.replace(`${e.name} `, '');
      const isConflict = !!reason && !chosen;
      const jobNote = (kind === 'civic' && jobFilter) ? civicJobMatchReason(e.id, jobFilter) : '';
      const info = jobNote || (chosen ? 'Selected in build' : reason ? pretty(reason) : target ? `Shared: ${entries[target]?.name || pretty(target)}` : e.effects || e.desc || e.id);
      const hint = jobNote ? 'warn' : chosen ? 'good' : isConflict ? 'bad' : target ? 'warn' : '';
      const isRound = e.kind === 'ethic' || e.kind === 'civic';
      return `<div class="entry ${e.id===focus?'current':''} ${chosen?'is-chosen':''} ${isConflict?'is-conflict':''}">
        ${button('focus', `${socket(e.id, `is-lg ${isRound?'is-round':''}`)}<span class="item-meta"><b>${name(e.id)}</b><small class="${hint}">${escape(info)}</small></span>`, e.id, 'item')}
        ${fields[e.kind] ? button('toggle', chosen ? '−' : '+', e.id, `pick ${chosen?'is-remove':''}`, `${chosen?'Remove':'Add'} ${e.name}`) : ''}
      </div>`;
    }).join('') + (rows.length > limit ? button('more', `Show more (${rows.length - limit} remaining)`, '', 'wide') : rows.length ? '' : '<div class="empty-state"><h3>No Matches</h3><p>Try another category or clear your search filters.</p></div>');

    if (page !== 'Planet') $('detail').innerHTML = focus ? dossier(focus) : '';
  }

  function scriptText(block, pad='') {
    return block.map(([k,op,v]) => `${pad}${k} ${op} ${Array.isArray(v) ? `{\n${scriptText(v, pad+'  ')}\n${pad}}` : v}`).join('\n');
  }

  function effects(e, interactive=true) {
    const rows = e.script.flatMap(([key,,block]) => {
      if (!['modifier','planet_modifier','country_modifier','produces','upkeep'].includes(key) || !Array.isArray(block)) return [];
      return block.flatMap(([stat,,v]) => {
        if (Array.isArray(v) || !Number.isFinite(+v)) return [];
        const mult = stat.endsWith('_mult');
        const val = +v * (mult ? 100 : 1);
        const cls = val < 0 ? 'bad' : 'good';
        const text = pretty(stat.replace(/_(add|mult)$/,'')
          .replace(/^planet_jobs_/, '').replace(/^add_attunement_/, 'attunement_to_')
          .replace(/^empire_size_/, 'empire_size_from_').replace(/_produces$/, '_output'));
        return [`<div class="stat-row"><span>${interactive ? rich(text,e.id) : escape(text)}</span><b class="${cls}">${number(val)}${mult?'%':''}</b></div>`];
      });
    });
    return rows.length ? `<div class="stat-grid">${rows.join('')}</div>` : '';
  }

  function evidence(id) {
    const items = relations.filter(r => [r.civic, r.job, r.variant, r.via].includes(id));
    return items.map(r => `<p>${[r.civic, r.job, r.variant, r.via].filter(x => x && x !== id && entries[x]).map(ref).join(' · ')}<br>${rich(r.detail || r.relation,id)} <small>${escape(r.confidence)}</small>${r.condition ? `<br>${rich(r.condition,id)}` : ''}</p>`).join('');
  }

  function eligible(key, b) {
    const e = entries[key];
    if (e?.kind !== 'job') return true;
    const category = e.script.find(([k]) => k === 'category')?.[2];
    if (['simple_drone','complex_drone'].includes(category) && Rules.test([['is_gestalt','=','yes']], b) === false) return false;
    return e.script.every(([k,,rule]) => k !== 'possible' || Rules.test(rule, b) !== false);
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
        const previous = before.jobs.find(old => old.id === j.id);
        const diff = changes(j.net, previous.net);
        const swap = previous.variant === j.variant ? '' : ` ${ref(previous.variant||j.id)} → ${ref(j.variant||j.id)}`;
        rows.push(`<p>${ref(j.id)}: ${diff || 'No net change.'}${swap}</p>`);
      }
    }
    return `<div class="overlap-card">
      <h3>Overlap With Your Build</h3>
      ${other.length ? `<p>${other.map(name).join(', ')}</p>` : ''}
      ${rows.length ? `<small>Monthly delta if added (${DATA.limits.popUnit} pops/job sample):</small>${rows.join('')}` : ''}
      ${drawer('Other shared jobs', jobs.slice(5).map(ref).join(', '))}
    </div>`;
  }

  function civicJobPreview(id) {
    if (entries[id]?.kind !== 'civic') return '';
    const jobSet = new Set();
    for (const k of targets.get(id) || []) if (entries[k]?.kind === 'job' && eligible(k, valid)) jobSet.add(k);
    for (const r of civicRelations.get(id) || []) if (r.job && entries[r.job]?.kind === 'job' && eligible(r.job, valid)) jobSet.add(r.job);
    if (!jobSet.size) return '';

    const jobList = [...jobSet].sort((a, b) => (valid.jobs[b]||0) - (valid.jobs[a]||0) || (entries[a]?.name||a).localeCompare(entries[b]?.name||b));
    const sample = {...valid, jobs: Object.fromEntries(jobList.slice(0, 6).map(k => [k, limits.popUnit]))};
    const isChosen = valid.civics.includes(id);
    const before = isChosen ? Economy.calculate({...sample, civics: sample.civics.filter(c => c !== id)}) : Economy.calculate(sample);
    const after = isChosen ? Economy.calculate(sample) : Economy.calculate({...sample, civics: [...sample.civics, id]});

    const items = after.jobs.map(j => {
      const prev = before.jobs.find(old => old.id === j.id);
      const diff = changes(j.net, prev?.net || {});
      const swap = prev?.variant !== j.variant && j.variant ? `<span class="swap-badge">${ref(j.id)} → ${ref(j.variant)}</span>` : '';
      if (!diff && !swap) return '';
      return `<div class="source-row" style="--res-color:var(--gold)">
        <div class="source-row-head">${ref(j.id)} ${swap}</div>
        ${diff ? `<div style="font-size:.82rem">${diff}</div>` : '<small>Job swap (base output unchanged at 100 pops)</small>'}
      </div>`;
    }).filter(Boolean);

    if (!items.length) return '';
    return `<div class="overlap-card">
      <h3>Job &amp; Worker Effects (${isChosen ? 'Active in Build' : 'If Added'})</h3>
      <small>Per ${limits.popUnit} pops modeled on your colony:</small>
      <div class="source-breakdown">${items.join('')}</div>
      ${drawer('More affected jobs', jobList.slice(6).map(ref).join(', '))}
    </div>`;
  }

  function sampleJob(id) {
    const jobs = {...valid.jobs, [id]:limits.popUnit};
    return Economy.calculate({...valid,jobs}).jobs.find(row=>row.id===id);
  }

  function tooltip(id, anchor) {
    const e = entries[id];
    if (!e) return '';
    const title = `<div class="tip-title">${e.icon ? iconImg(id,true) : ''}
      <div><small>${escape(pretty(e.kind))}</small><b>${name(id)}</b></div></div>`;
    let facts = '';
    if (e.kind==='job') {
      const row = sampleJob(id);
      const amounts = Object.entries(row.net).map(([key,value])=>`<span>${amount(value)} ${name(key)}</span>`);
      facts = `<div class="tip-stats">Monthly net per ${limits.popUnit} pops
        <div class="tip-facts">${amounts.join('') || 'No modeled resources'}</div></div>`;
      if (!eligible(id,valid)) facts += '<small class="bad">This job does not match your empire.</small>';
    } else if (e.kind==='variant') {
      facts = `<p>Base job: ${name(e.base)}</p>`;
    } else if (empire.includes(e.kind)) {
      const chosen = selected(valid,e.kind).includes(id);
      const result = chosen ? check : candidate(id);
      const cost = e.script.find(([k])=>k==='cost')?.[2];
      if (e.kind==='ethic') facts = `<p>${escape(cost)} ethic point${+cost===1?'':'s'}</p>`;
      if (result.errors.length) facts += `<p class="bad">${escape(result.errors[0])}</p>`;
    }
    const text = e.effects || e.desc;
    const summary = text ? `<p>${escape(text.length>310 ? text.slice(0,307)+'…' : text)}</p>` : '';
    const stats = e.kind!=='job' && !e.effects ? effects(e,false) : '';
    const hint = anchor.dataset.action==='inspect' ? '<small class="tip-hint">Click to open entry</small>' : '';
    return title + summary + stats + facts + hint;
  }

  function glossaryPage(e) {
    const key = e.id.slice(e.id.indexOf(':')+1);
    const net = e.kind==='resource' ? Economy.calculate(valid).net[key] : undefined;
    return `<div class="dossier-header">
      ${e.icon ? socket(e.id,'is-hero',true) : ''}
      <div><div class="dossier-eyebrow">${escape(pretty(e.kind))}</div><h2>${name(e.id)}</h2></div>
      </div>
      ${paragraphs(e.desc,e.id)}
      ${net===undefined ? '' : `<div class="stat-row">Your planet per month ${amount(net)}</div>`}`;
  }
  function dossier(id) {
    const e = entries[id];
    if (!e) return '';
    if (terms[id]) return glossaryPage(e);
    const chosen = fields[e.kind] ? selected(build, e.kind).includes(id) : false;
    const fit = empire.includes(e.kind) ? report(chosen ? check : candidate(id)) : '';
    const req = e.script.filter(([k]) => ['playable','potential','possible','allow','trigger','prerequisites'].includes(k));
    const related = [...(links.get(id)||[])].sort((a,b) => entries[a].kind.localeCompare(entries[b].kind));
    const common = e.kind === 'civic' ? [...matches([id])].sort((a,b) => b[1].size - a[1].size) : [];
    const statBlock = effects(e);
    const isRound = e.kind === 'ethic' || e.kind === 'civic';

    return `
      <div class="dossier-header">
        ${socket(id, `is-hero ${isRound ? 'is-round' : ''}`, true)}
        <div>
          <div class="dossier-eyebrow">${labels[e.kind] || e.kind}</div>
          <h2>${name(id)}</h2>
        </div>
      </div>

      ${e.desc ? `<div class="flavor-quote">${rich(e.desc,e.id)}</div>` : ''}
      ${fit}

      <div class="row" style="gap:.5rem">
        ${fields[e.kind] ? button('toggle', chosen ? 'Remove from build' : `Add ${name(id)}`, id, `wide ${chosen ? 'btn-danger' : 'primary'}`) : ''}
        ${e.kind === 'job' ? button('simulate', 'Test on Planet', id, 'wide') : ''}
      </div>

      ${e.kind==='job' ? `<section class="dossier-section"><h3>Monthly output for ${limits.popUnit} pops</h3>
        ${!eligible(id,valid)?'<p class="warn">This job does not match your empire.</p>':''}
        ${renderSourceBreakdown(sampleJob(id)) || '<p>No modeled resource output.</p>'}</section>` : ''}
      ${e.kind==='variant' ? `<p>Base job: ${ref(e.base)}</p>` : ''}
      ${civicJobPreview(id)}
      ${preview(id)}

      ${(e.effects || statBlock) ? `<div class="dossier-section">
        <h3>Effects &amp; Modifiers</h3>
        ${e.effects ? paragraphs(e.effects,id) : ''}
        ${statBlock}
      </div>` : ''}

      ${drawer('Requirements', req.length ? `<pre>${escape(scriptText(req))}</pre>` : '')}
      ${drawer('Shared Targets', common.map(([other, set]) => `<p>${ref(other)}: ${[...set].slice(0,4).map(ref).join(', ')}${set.size > 4 ? ` and ${set.size - 4} more` : ''}</p>`).join(''))}
      ${drawer('Job Interactions', evidence(id))}
      ${drawer('Related Entries', related.map(x => `<div class="row" style="padding:.15rem 0">${ref(x)}<small>${labels[entries[x].kind]}</small></div>`).join(''))}
      ${drawer('Game Script', `<small>${escape(e.source)}</small><pre>${escape(scriptText(e.script))}</pre>`)}`;
  }

  function balance(net, months) {
    const rows = Object.entries(net).map(([key, v]) =>
      `<tr><td>${resource(key)}</td><td>${amount(v)}</td><td>${amount(v * months)}</td></tr>`
    ).join('');
    return rows
      ? `<table><thead><tr><th>Resource</th><th>Monthly</th><th>${months} mo.</th></tr></thead><tbody>${rows}</tbody></table>`
      : '<div class="empty-state"><h3>No Active Production</h3><p>Add working pops or buildings from the colony catalog to model monthly resource output.</p></div>';
  }

  function kpiCards(net, months) {
    const listEntries = Object.entries(net);
    if (!listEntries.length) return '';
    return `<div class="kpi-grid">${listEntries.map(([key, v]) => `
      <div class="kpi-card" style="--res-color:${resColor(key)}">
        <span class="kpi-label">${resource(key)}</span>
        <span class="kpi-value ${v < 0 ? 'bad' : 'good'}">${number(v)}<small>/mo</small></span>
        <span class="kpi-sub">${number(v * months)} in ${months} mo</span>
      </div>`).join('')}</div>`;
  }

  function changes(net, baseline) {
    return [...new Set([...Object.keys(net), ...Object.keys(baseline)])].flatMap(key => {
      const delta = (net[key]||0) - (baseline[key]||0);
      return Math.abs(delta) > 1e-8 ? [`${resource(key)} ${amount(delta)}`] : [];
    }).join(', ');
  }

  function contributions() {
    return valid.civics.map(id => {
      const without = Economy.calculate({...valid, civics:valid.civics.filter(other => other !== id)});
      const diff = changes(economy.net, without.net);
      return `<p>${ref(id)}: ${diff || 'No modeled net change at this staffing level.'}</p>`;
    }).join('');
  }

  function projection() {
    const presets = [1, 12, 60, 120];
    $('detail').innerHTML = `
      <div class="row">
        <div>
          <div class="dossier-eyebrow">Planetary Economy</div>
          <h2>Colony Balance</h2>
        </div>
      </div>
      ${report(check)}
      <div class="horizon-bar">
        <div class="horizon-pills">
          ${presets.map(m => `<button data-action="months" data-value="${m}" class="${build.months === m ? 'active' : ''}">${m} mo</button>`).join('')}
        </div>
        <label class="horizon-input">Custom
          <input type="number" id="months" min="1" value="${build.months}"> mo
        </label>
      </div>
      ${kpiCards(economy.net, build.months)}
      ${balance(economy.net, build.months)}
      ${drawer('Monthly Difference by Civic', contributions(), true)}
      <small>Net change at constant staffing and output. Excludes pop growth, construction costs, and events.</small>
      ${economy.jobs.map(j => drawer(
        `${ref(j.id)}${j.variant ? ` → ${ref(j.variant)}` : ''} · ${j.pops} pops`,
        renderSourceBreakdown(j, build.months) + drawer('Raw Calculation Notes', list(j.notes), false),
        true
      )).join('')}
      ${drawer('Calculation Notes', list(economy.notes), false)}`;
  }

  function compare() {
    const other = saved[compareIndex];
    if (!other) {
      $('compare').innerHTML = `<div class="empty-state">
        <h2>Compare Empire Builds</h2>
        <p>Save your current empire build first, then modify your ethics, civics, or planet setup to compare them side-by-side.</p>
        ${button('save', 'Save Current Build', '', 'primary')}
      </div>`;
      return;
    }
    const missing = [...unavailable(other), ...unavailable(build)];
    if (missing.length) {
      $('compare').innerHTML = `<div class="empty-state">
        <h3>Unavailable Entries</h3>
        <p>Remove unavailable entries before comparing: ${missing.map(name).join(', ')}.</p>
        ${button('saved', 'Open Saved Builds', '', 'primary')}
      </div>`;
      return;
    }
    const net = Economy.calculate(other).net;
    const resources = [...new Set([...Object.keys(net), ...Object.keys(economy.net)])];
    const diffs = Object.fromEntries(resources.map(k => [k, (economy.net[k]||0) - (net[k]||0)]).filter(([,d]) => Math.abs(d) > 1e-8));
    function picks(b, k) {
      return selected(b, k).map(id => `${['job','building'].includes(k) ? `${b[fields[k]][id]} × ` : ''}${ref(id)}`).join(', ') || '—';
    }
    $('compare').innerHTML = `
      <div class="compare-head">
        <div>
          <div class="dossier-eyebrow">Side-by-Side Analysis</div>
          <h1>Compare Builds</h1>
        </div>
        <div class="row">
          <small>Comparing against:</small>
          <select id="against" aria-label="Compare with">${saved.map((b, i) => `<option value="${i}" ${compareIndex===i?'selected':''}>${escape(b.name)}</option>`).join('')}</select>
        </div>
      </div>
      ${Object.keys(diffs).length ? `<div class="dossier-section"><h3>Monthly Resource Deltas (Current vs. Saved)</h3>${kpiCards(diffs, build.months)}</div>` : ''}
      <div class="dossier-section">
        <h3>Empire &amp; Colony Setup</h3>
        <table>
          <thead><tr><th>Category</th><th>${escape(build.name)} (Current)</th><th>${escape(other.name)} (Saved)</th></tr></thead>
          <tbody>
            ${[...empire, ...planet].map(k => `<tr><td>${labels[k]}</td><td>${picks(build, k)}</td><td>${picks(other, k)}</td></tr>`).join('')}
            <tr><td>Validation</td><td>${report(check)}</td><td>${report(Rules.check(other))}</td></tr>
          </tbody>
        </table>
      </div>
      <div class="dossier-section">
        <h3>Monthly Resource Balance</h3>
        ${resources.length ? `<table><thead><tr><th>Resource</th><th>Current</th><th>Saved</th><th>Difference</th></tr></thead><tbody>
          ${resources.map(k => `<tr><td>${resource(k)}</td><td>${amount(economy.net[k]||0)}</td><td>${amount(net[k]||0)}</td><td>${amount((economy.net[k]||0)-(net[k]||0))}</td></tr>`).join('')}
        </tbody></table>` : '<p>Add jobs or buildings on the Planet tab to compare resource production.</p>'}
      </div>
      <div class="dossier-section">
        <h3>Civic Modifiers</h3>
        <table><thead><tr><th>Modifier</th><th>Current</th><th>Saved</th></tr></thead><tbody>
          ${modifierTable(build, other) || '<tr><td colspan="3" style="text-align:center;color:var(--muted)">No civic modifiers to compare.</td></tr>'}
        </tbody></table>
      </div>`;
  }

  function modifierTable(...builds) {
    const stats = builds.map(b => {
      const groups = new Map();
      for (const id of b.civics) {
        for (const {stat, value} of modifiers.get(id) || []) {
          if (!groups.has(stat)) groups.set(stat, []);
          groups.get(stat).push(`${ref(id)}: ${escape(value)}`);
        }
      }
      return groups;
    });
    return [...new Set(stats.flatMap(m => [...m.keys()]))].map(k =>
      `<tr><td>${name(k)}</td>${stats.map(m => `<td>${m.get(k)?.join('<br>') || '—'}</td>`).join('')}</tr>`
    ).join('');
  }

  function render() {
    checks.clear();
    const missing = unavailable(build);
    valid = missing.length ? structuredClone(build) : build;
    for (const id of missing) toggle(valid, id);
    check = Rules.check(page === 'Empire' || page === 'Wiki' ? {...valid, technologies:[], buildings:{}, traditions:[]} : valid);
    if (missing.length) check.errors.push(`Remove unavailable entries: ${missing.join(', ')}`);
    shared = matches(build.civics);
    for (const [id, keys] of shared) {
      const next = {...valid, civics:[...valid.civics, id]};
      for (const key of keys) if (!eligible(key, next)) keys.delete(key);
      if (!keys.size) shared.delete(id);
    }
    if (page === 'Planet' || page === 'Compare') economy = Economy.calculate(valid);

    document.querySelectorAll('.workspace-nav button').forEach(b => b.setAttribute('aria-pressed', b.dataset.page === page));
    sidebar();

    const comparing = page === 'Compare';
    $('compare').hidden = !comparing;
    $('library').hidden = $('detail').hidden = comparing;
    if (comparing) return compare();

    renderStageTabs();

    const showWheel = page === 'Empire' && (kind === 'gov' || kind === 'effects');
    $('wheel-stage').hidden = !showWheel;
    $('catalog-stage').hidden = showWheel;

    if (page === 'Empire' && kind === 'effects') {
      renderJobEffectsStage();
      return;
    }

    if (showWheel) {
      if (!entries[focus] || !['ethic','authority'].includes(entries[focus].kind)) {
        focus = build.ethics[0] || build.authority || 'ethic_egalitarian';
      }
      renderWheelStage();
      $('detail').innerHTML = focus ? dossier(focus) : '';
      return;
    }

    $('heading').textContent = page === 'Wiki' ? (labels[kind] || 'Galactic Encyclopedia') : labels[kind];
    const jobSelect = kind === 'civic'
      ? `<select id="job-filter" class="job-filter-select" aria-label="Filter civics by affected job"><option value="">Filter by Job…</option>${jobsWithCivics.map(j => `<option value="${escape(j.id)}" ${jobFilter===j.id?'selected':''}>${escape(j.name)} (${j.count})</option>`).join('')}</select>`
      : '';
    $('filters').innerHTML = empire.includes(kind)
      ? [['','All'], ['fit','No Conflicts'], ...(kind === 'civic' ? [['shared', `Shared Effects (${shared.size})`]] : [])]
          .map(([id, text]) => button('filter', text, id, filter === id ? 'active' : '')).join('') + jobSelect
      : '';
    results();
    if (page === 'Planet') projection();
  }

  function browse(next, k, mode='') {
    page = next;
    kind = k;
    filter = mode;
    if (k !== 'civic') jobFilter = '';
    $('query').value = '';
    $('results').scrollTop = 0;
    limit = 50;
    render();
    if (matchMedia('(max-width: 960px)').matches) window.scrollTo(0, 0);
  }

  function stored() {
    sheet(`<h2>Saved Builds</h2><p>Each save keeps a separate snapshot in this browser. Opening a build replaces your current draft.</p>` +
      (saved.length ? saved.map((b, i) => `<div class="saved-card">
        <div class="row"><h3>${escape(b.name)}</h3><small>${b.ethics.length} ethics · ${b.civics.length} civics</small></div>
        <small>${[b.origin, b.authority, ...b.civics].filter(Boolean).map(name).join(' · ') || 'Blank draft'}</small>
        <div class="saved-actions">
          ${button('load', 'Open', i, 'primary')}
          ${button('against', 'Compare', i)}
          ${button('copy', 'Duplicate', i)}
          ${button('delete', 'Delete', i, 'btn-danger')}
        </div>
      </div>`).join('') : '<p>No saved builds yet. Click <strong>Save Build</strong> in the sidebar to snapshot your empire.</p>'));
  }

  function explore() {
    if (!build.civics.length) return notify('Add at least one civic to find shared effects and synergies.');
    const overlaps = new Map();
    for (const id of build.civics) {
      for (const t of targets.get(id) || []) {
        if (!overlaps.has(t)) overlaps.set(t, []);
        overlaps.get(t).push(id);
      }
    }
    const pairs = [...overlaps].filter(([key, ids]) => ids.length > 1 && eligible(key, valid));
    sheet(`<h2>Shared Effects &amp; Synergies</h2><p>These civics affect the same jobs or modifiers. Test a job on your planet to see the combined output.</p>` +
      (pairs.map(([key, ids]) => `<div class="saved-card">
        <h3>${entries[key] ? ref(key) : name(key)}</h3>
        <p>${ids.map(ref).join(' · ')}</p>
        ${entries[key]?.kind === 'job' ? button('simulate', 'Test on Planet', key) : ''}
      </div>`).join('') || '<p>Your currently selected civics have no shared targets in the index.</p>') +
      button('partners', `Browse ${shared.size} civics with shared effects`, '', 'wide primary'));
  }

  // Hover preview caption on Ethics Wheel
  document.addEventListener('mouseover', event => {
    const node = event.target.closest('.ethic-node');
    if (node && $('wheel-caption')) {
      $('wheel-caption').textContent = node.dataset.label || '';
    }
  });

  document.addEventListener('click', event => {
    const jobCard = event.target.closest('[data-job-focus]');
    if (jobCard && !event.target.closest('button')) {
      focus = jobCard.dataset.jobFocus;
      renderJobEffectsStage();
      return;
    }
    const el = event.target.closest('button');
    if (!el) return;
    const {action, value:id, page:next, delta} = el.dataset;
    if (next) return browse(next, {Empire:'gov', Planet:'job', Wiki:'', Compare:''}[next]);

    switch (action) {
      case 'close-modal': dialog.close(); return;
      case 'back': {
        const previous = trail.pop();
        $('sheet').replaceChildren(previous.nodes);
        $('sheet').scrollTop = previous.top;
        $('back').hidden = !trail.length;
        previous.focus.focus({preventScroll:true});
        return;
      }
      case 'about':
        return sheet(`<h2>Stellaris ${escape(DATA.version)}</h2>
          <p>The catalog combines your local Stellaris base game and Ethics &amp; Civics Classic mod scripts. Known requirements are validated live; unresolved in-game conditions are flagged for manual verification.</p>
          ${drawer('Generation Warnings', list(DATA.warnings))}`);
      case 'tab': return browse(page, id);
      case 'category': return browse(planet.includes(id) ? 'Planet' : 'Empire', id === 'ethic' || id === 'authority' ? 'gov' : id);
      case 'clear-query':
        $('query').value = '';
        limit = 50;
        results();
        $('query').focus();
        return;
      case 'wheel-ethic':
        pickWheelEthic(build, id);
        focus = id;
        break;
      case 'clear-ethics':
        build.ethics = [];
        break;
      case 'wheel-authority':
        toggle(build, id);
        focus = id;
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
        projection();
        return;
      case 'filter':
        if (id === 'shared' && !build.civics.length) return explore();
        filter = id; limit = 50; $('results').scrollTop = 0; break;
      case 'more': limit += 50; return results();
      case 'focus':
        focus = id;
        if (page === 'Planet' || matchMedia('(max-width: 960px)').matches) return sheet(dossier(id));
        document.querySelector('.current')?.classList.remove('current');
        el.closest('.entry')?.classList.add('current');
        $('detail').innerHTML = dossier(id);
        $('detail').scrollTop = 0;
        return;
      case 'inspect': return sheet(dossier(id),true);
      case 'toggle':
        if (kind==='gov' && entries[id]?.kind==='ethic') pickWheelEthic(build,id);
        else toggle(build, id);
        if (dialog.open) dialog.close();
        break;
      case 'synergies': return explore();
      case 'partners': dialog.close(); return browse('Empire', 'civic', 'shared');
      case 'simulate':
        build.jobs[id] ||= 100;
        dialog.close(); persist(); focus = id;
        return browse('Planet', 'job');
      case 'save':
        saved.unshift(structuredClone(build));
        compareIndex = 0;
        notify(`Saved "${build.name}"`); break;
      case 'saved': return stored();
      case 'copy':
        saved.unshift({...structuredClone(saved[id]), name:`${saved[id].name} copy`});
        stored(); break;
      case 'delete':
        if (!confirm(`Delete "${saved[id].name}"?`)) return;
        saved.splice(+id, 1); compareIndex = 0; stored(); break;
      case 'against':
        dialog.close(); compareIndex = +id; return browse('Compare', '');
      case 'load': case 'new':
        if (JSON.stringify(build) !== JSON.stringify(blank()) && !saved.some(b => JSON.stringify(b) === JSON.stringify(build)) && !confirm('Discard the unsaved draft?')) return;
        build = action === 'load' ? structuredClone(saved[id]) : blank();
        dialog.close(); persist(); return browse('Empire', 'gov');
      default: return;
    }
    persist();
    render();
  });

  // Close modal when clicking backdrop
  dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });

  $('query').addEventListener('input', () => {
    limit = 50;
    focus = '';
    $('results').scrollTop = 0;
    if (page !== 'Planet') $('detail').scrollTop = 0;
    results();
  });

  document.addEventListener('input', ({target:t}) => {
    if (t.id === 'name') { build.name = t.value; persist(); }
  });

  document.addEventListener('change', ({target:t}) => {
    if (t.id === 'job-filter') { jobFilter = t.value; limit = 50; $('results').scrollTop = 0; results(); return; }
    if (t.id === 'against') { compareIndex = +t.value; return compare(); }
    if (t.id === 'name') {
      build.name = t.value.trim() || 'New Empire';
      t.value = build.name;
      persist();
      if (page === 'Compare') compare();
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
    check = Rules.check(build);
    economy = Economy.calculate(build);
    sidebar();
    projection();
  });

  KeywordGuide.install(tooltip);
  $('version').textContent = `Stellaris ${DATA.version}`;
  render();
})();
