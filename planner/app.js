(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  if (!globalThis.DATA) {
    $('library').textContent = 'Run python planner/generate.py from the mod folder, then reload this page.';
    return;
  }
  const {entries, relations, limits} = DATA;
  const {links, targets, modifiers, matches} = Connections(DATA);
  const catalog = Object.values(entries).sort((a,b) => a.name.localeCompare(b.name));
  const labels = {civic:'Civics', ethic:'Ethics', authority:'Authorities', origin:'Origins', job:'Jobs', variant:'Job variants', building:'Buildings', tradition:'Traditions', technology:'Technologies', policy:'Policies', decision:'Decisions', edict:'Edicts'};
  const fields = {civic:'civics', ethic:'ethics', authority:'authority', origin:'origin', job:'jobs', building:'buildings', tradition:'traditions', technology:'technologies'};
  const empire = ['civic','ethic','authority','origin'], planet = ['job','building','technology','tradition'];
  const blank = () => ({name:'New empire', ethics:[], authority:'', origin:'', civics:[], jobs:{}, buildings:{}, technologies:[], traditions:[], months:12});
  const escape = str => String(str ?? '').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
  const pretty = key => key.replaceAll('_',' ').replace(/^./, c => c.toUpperCase());
  const name = id => escape(entries[id]?.name || pretty(id));
  const icon = id => entries[id]?.icon ? `<img loading="lazy" src="${escape(entries[id].icon)}" alt="">` : '<span class="symbol" aria-hidden="true">◇</span>';
  const number = n => n.toLocaleString('en', {maximumFractionDigits:4, signDisplay:'exceptZero'});
  const amount = n => `<strong class="${n < 0 ? 'bad' : 'good'}">${number(n)}</strong>`;
  const button = (action, text, value='', cls='', title='') => `<button class="${cls}" data-action="${action}" data-value="${escape(value)}" title="${escape(title)}">${text}</button>`;
  const ref = id => button('inspect', name(id), id, 'link', entries[id]?.desc || id);
  const list = items => items.length ? `<ul>${items.map(s => `<li>${escape(s)}</li>`).join('')}</ul>` : '';
  const fold = (title, body, open=false) => body ? `<details ${open?'open':''}><summary>${title}</summary>${body}</details>` : '';
  const dialog = document.querySelector('dialog');
  function sheet(html) {
    $('sheet').innerHTML = html;
    if (!dialog.open) dialog.showModal();
  }
  let timer;
  function notify(text) {
    clearTimeout(timer);
    $('notice').textContent = text;
    timer = setTimeout(() => $('notice').textContent = '', 4000);
  }
  const storageKey = 'eac.planner.1';
  let saved = [], build = blank();
  try {
    const data = JSON.parse(localStorage.getItem(storageKey));
    if (data) ({saved,build} = data);
  } catch { notify('Browser storage is unavailable. Changes stay in this tab.'); }
  function persist() {
    try { localStorage.setItem(storageKey, JSON.stringify({saved,build})); }
    catch { notify('Could not save. Check browser storage permissions.'); }
  }
  function unavailable(b) {
    return Object.keys(fields).flatMap(k => selected(b,k)).filter(id => !Object.hasOwn(entries,id));
  }
  function selected(b, kind) {
    const field = b[fields[kind]];
    if (typeof field === 'string') return field ? [field] : [];
    return Array.isArray(field) ? field : Object.keys(field || {});
  }
  function toggle(b, id) {
    if (!entries[id]) {
      for (const field of Object.values(fields)) {
        if (Array.isArray(b[field])) b[field] = b[field].filter(x => x!==id);
        else if (b[field]===id) b[field]='';
        else if (typeof b[field]==='object') delete b[field][id];
      }
      return;
    }
    const kind = entries[id].kind, field = fields[kind], current = b[field];
    if (typeof current === 'string') b[field] = current === id ? '' : id;
    else if (Array.isArray(current)) b[field] = current.includes(id) ? current.filter(x => x !== id) : [...current,id];
    else if (current[id]) delete current[id];
    else current[id] = kind === 'job' ? 100 : 1;
  }
  let page = 'Empire', kind = 'civic', focus = 'civic_agrarian_idyll', filter = '', limit = 50, compareIndex = 0;
  let check, shared, economy, valid;
  const checks = new Map(), search = new Map();
  function candidate(id) {
    if (!checks.has(id)) {
      const next = {...valid, technologies:[], buildings:{}, traditions:[]};
      toggle(next, id);
      checks.set(id, Rules.check(next));
    }
    return checks.get(id);
  }
  function status(result) {
    const {errors,unknown} = result;
    return errors.length ? `<span class="bad">${errors.length} conflict${errors.length===1?'':'s'}</span>` : unknown.length ? '<span class="warn">Check conditions</span>' : '<span class="good">No known conflicts</span>';
  }
  function report(result) {
    const pending = result.unknown.length ? `<span class="warn">Needs a game-state check</span>${list(result.unknown)}` : '';
    return fold(status(result), list(result.errors) + pending, !!result.errors.length) || status(result);
  }
  function selectedRow(id, b = build) {
    const kind = entries[id]?.kind;
    const quantity = ['job','building'].includes(kind) ? `<input type="number" min="1" step="1" data-id="${escape(id)}" value="${b[fields[kind]][id]}" aria-label="${name(id)} ${kind==='job'?'pops':'count'}">` : '';
    return `<div class="row chosen">${icon(id)}${kind?ref(id):`<span class="bad">${name(id)} (unavailable)</span>`}${quantity}${button('toggle','×',id,'remove',`Remove ${entries[id]?.name || id}`)}</div>`;
  }
  function section(k, title, count='') {
    const ids = selected(build,k);
    return `<div class="group"><div class="row"><h3>${title} <small>${count}</small></h3>${button('category',ids.length?'Edit':'+ Choose',k,'link')}</div>${ids.map(id => selectedRow(id)).join('')}</div>`;
  }
  function sidebar() {
    const isPlanet = page === 'Planet';
    $('build').innerHTML = `<div class="capital"><input id="name" maxlength="80" value="${escape(build.name)}" aria-label="Empire name" placeholder="Name your empire"></div>
      <div class="tools">${button('save','Save build','','primary')}${button('saved',`Builds (${saved.length})`)}${button('new','New')}</div>
      ${isPlanet ? `<h2>Planet setup</h2><p>Assign working pops directly. Buildings do not fill jobs.</p>
        ${section('job','Working pops',Object.values(build.jobs).reduce((a,b)=>a+b,0))}${section('building','Buildings')}${section('technology','Technologies')}${section('tradition','Traditions')}` :
      `${section('authority','Authority')}${section('origin','Origin')}${section('ethic','Ethics',`${check.points} / ${limits.ethics}`)}${section('civic','Civics',`${check.civicPoints} / ${check.civicLimit}`)}
       ${report(check)}${button('synergies','Explore shared effects','','wide')}`}`;
  }
  function searchable(e) {
    if (!search.has(e.id)) {
      const text = [e.id,e.name,e.desc,e.effects];
      function walk(script) {
        for (const [k,,v] of script) {
          text.push(k);
          if (Array.isArray(v)) walk(v); else text.push(v,entries[v]?.name);
        }
      }
      walk(e.script);
      for (const key of targets.get(e.id) || []) text.push(entries[key]?.name);
      search.set(e.id,text.join(' ').replaceAll('_',' ').toLowerCase());
    }
    return search.get(e.id);
  }
  function results() {
    const q = $('query').value.trim().toLowerCase().replaceAll('_',' ');
    const active = new Set(selected(build,kind));
    let rows = catalog.filter(e => (!kind || e.kind === kind) && (!q || searchable(e).includes(q)));
    if (filter === 'fit') rows = rows.filter(e => active.has(e.id) || !candidate(e.id).errors.length);
    if (filter === 'shared') {
      rows = rows.filter(e => shared.has(e.id));
      rows.sort((a,b) => Number(!!candidate(a.id).errors.length)-Number(!!candidate(b.id).errors.length) ||
        shared.get(b.id).size-shared.get(a.id).size);
    }
    if (q) {
      const rank = e => e.name.toLowerCase()===q ? 3 : e.name.toLowerCase().includes(q) ? 2 : e.id.toLowerCase().replaceAll('_',' ').includes(q) ? 1 : 0;
      rows.sort((a,b) => rank(b)-rank(a));
    }
    if (!rows.some(e => e.id === focus)) focus = rows[0]?.id;
    $('count').textContent = `${rows.length} results`;
    $('results').innerHTML = rows.slice(0,limit).map(e => {
      const chosen = active.has(e.id), result = empire.includes(kind) && !chosen ? candidate(e.id) : null;
      const target = shared.get(e.id)?.values().next().value;
      const reason = result?.errors[0]?.replace(`${e.name} `,'');
      const info = chosen ? 'Selected' : reason ? pretty(reason) : target ? `Shared: ${entries[target]?.name || pretty(target)}` : e.effects || e.desc || e.id;
      const hint = chosen ? 'good' : '';
      return `<div class="entry ${e.id===focus?'current':''}">${button('focus',`${icon(e.id)}<span><b>${name(e.id)}</b><small class="${hint}">${escape(info)}</small></span>`,e.id,'item',e.desc || e.id)}${fields[kind]?button('toggle',chosen?'−':'+',e.id,'pick',`${chosen?'Remove':'Add'} ${e.name}`):''}</div>`;
    }).join('') + (rows.length > limit ? button('more','Show more','','wide') : rows.length ? '' : '<p>No matches. Try another category or clear the filters.</p>');
    if (page !== 'Planet') $('detail').innerHTML = focus ? dossier(focus) : '';
  }
  function scriptText(block, pad='') {
    return block.map(([k,op,v]) => `${pad}${k} ${op} ${Array.isArray(v)?`{\n${scriptText(v,pad+'  ')}\n${pad}}`:v}`).join('\n');
  }
  function effects(e) {
    return e.script.flatMap(([key,,block]) => {
      if (!['modifier','planet_modifier','country_modifier','produces','upkeep'].includes(key) || !Array.isArray(block)) return [];
      return block.flatMap(([stat,,v]) => {
        if (Array.isArray(v) || !Number.isFinite(+v)) return [];
        const mult = stat.endsWith('_mult');
        return [`<div class="row stat"><span>${escape(pretty(stat.replace(/_(add|mult)$/,'')))}</span><b>${number(+v*(mult?100:1))}${mult?'%':''}</b></div>`];
      });
    }).join('');
  }
  function evidence(id) {
    const items = relations.filter(r => [r.civic,r.job,r.variant,r.via].includes(id));
    return items.map(r => `<p>${[r.civic,r.job,r.variant,r.via].filter(x => x && x!==id && entries[x]).map(ref).join(' · ')}<br>${escape(r.detail || r.relation)} <small>${escape(r.confidence)}</small>${r.condition?`<br>${escape(r.condition)}`:''}</p>`).join('');
  }
  function eligible(key, b) {
    const e = entries[key];
    if (e?.kind!=='job') return true;
    const category = e.script.find(([k])=>k==='category')?.[2];
    if (['simple_drone','complex_drone'].includes(category) && Rules.test([['is_gestalt','=','yes']],b)===false) return false;
    return e.script.every(([k,,rule])=>k!=='possible' || Rules.test(rule,b)!==false);
  }
  function preview(id) {
    if (!shared.has(id)) return '';
    const keys = [...shared.get(id)];
    const jobs = keys.filter(k=>entries[k]?.kind==='job').sort((a,b)=>(valid.jobs[b]||0)-(valid.jobs[a]||0));
    const other = keys.filter(k=>entries[k]?.kind!=='job');
    const sample = {...valid,jobs:Object.fromEntries(jobs.slice(0,5).map(k=>[k,DATA.limits.popUnit]))};
    const rows = [];
    if (Object.keys(sample.jobs).length) {
      const before = Economy.calculate(sample);
      const after = Economy.calculate({...sample,civics:[...sample.civics,id]});
      for (const j of after.jobs) {
        const previous = before.jobs.find(old=>old.id===j.id);
        const diff = changes(j.net,previous.net);
        const swap = previous.variant===j.variant ? '' : ` ${name(previous.variant||j.id)} → ${name(j.variant||j.id)}`;
        rows.push(`<p>${ref(j.id)}: ${diff || 'No net change.'}${swap}</p>`);
      }
    }
    return `<h3>Overlap with your build</h3>${other.length?`<p>${other.map(name).join(', ')}</p>`:''}
      ${rows.length?`<p>Monthly difference if you add this civic. Sample: ${DATA.limits.popUnit} pops per job on your planet.</p>${rows.join('')}`:''}
      ${fold('Other shared jobs',jobs.slice(5).map(ref).join(', '))}`;
  }
  function dossier(id) {
    const e = entries[id], chosen = selected(build,e.kind).includes(id);
    const fit = empire.includes(e.kind) ? report(chosen?check:candidate(id)) : '';
    const req = e.script.filter(([k]) => ['playable','potential','possible','allow','trigger','prerequisites'].includes(k));
    const related = [...(links.get(id)||[])].sort((a,b) => entries[a].kind.localeCompare(entries[b].kind));
    const common = e.kind==='civic' ? [...matches([id])].sort((a,b)=>b[1].size-a[1].size) : [];
    return `<div class="row title">${icon(id)}<div><small>${labels[e.kind]}</small><h2>${name(id)}</h2></div></div>
      <p>${escape(e.desc)}</p>${fit}
      ${fields[e.kind]?button('toggle',chosen?'Remove from build':`Add ${name(id)}`,id,'wide primary'):''}
      ${e.kind==='job'?button('simulate','Test on planet',id,'wide'):''}
      ${preview(id)}
      ${e.effects?`<h3>Effects</h3><p>${escape(e.effects)}</p>`:''}${effects(e)}
      ${fold('Requirements',req.length?`<pre>${escape(scriptText(req))}</pre>`:'')}
      ${fold('Shared targets',common.map(([other,set])=>`<p>${ref(other)}: ${[...set].slice(0,4).map(name).join(', ')}${set.size>4?` and ${set.size-4} more`:''}</p>`).join(''))}
      ${fold('Job interactions',evidence(id))}
      ${fold('Related entries',related.map(x=>`<div>${ref(x)} <small>${labels[entries[x].kind]}</small></div>`).join(''))}
      ${fold('Game script',`<p>${escape(e.source)}</p><pre>${escape(scriptText(e.script))}</pre>`)}`;
  }
  function balance(net, months) {
    const rows = Object.entries(net).map(([key,v]) => `<tr><td>${name(key)}</td><td>${amount(v)}</td><td>${amount(v*months)}</td></tr>`).join('');
    return rows ? `<table><thead><tr><th>Resource</th><th>Monthly</th><th>${months} mo.</th></tr></thead><tbody>${rows}</tbody></table>` : '<p>Add a job or building to see its resource balance.</p>';
  }
  function changes(net, baseline) {
    return [...new Set([...Object.keys(net),...Object.keys(baseline)])].flatMap(key => {
      const delta = (net[key]||0)-(baseline[key]||0);
      return Math.abs(delta)>1e-8 ? [`${name(key)} ${amount(delta)}`] : [];
    }).join(', ');
  }
  function contributions() {
    return valid.civics.map(id => {
      const without = Economy.calculate({...valid,civics:valid.civics.filter(other=>other!==id)});
      const diff = changes(economy.net,without.net);
      return `<p>${ref(id)}: ${diff || 'No modeled net change at this staffing level.'}</p>`;
    }).join('');
  }
  function projection() {
    $('detail').innerHTML = `<h2>Planet balance</h2>${report(check)}
      <label class="row">Projection in months <input type="number" id="months" min="1" value="${build.months}"></label>
      ${balance(economy.net,build.months)}
      ${fold('Monthly difference with each civic',contributions(),true)}
      <p>Net change at constant staffing and output. The projection excludes growth, construction costs and events.</p>
      ${economy.jobs.map(j => fold(`${name(j.variant||j.id)} · ${j.pops} pops`,balance(j.net,build.months)+list(j.notes),true)).join('')}
      ${fold('Calculation notes',list(economy.notes),true)}`;
  }
  function compare() {
    const other = saved[compareIndex];
    if (!other) {
      $('compare').innerHTML = '<h2>Compare builds</h2><p>Save a build, then change your empire or planet to see the difference.</p>';
      return;
    }
    const missing = [...unavailable(other), ...unavailable(build)];
    if (missing.length) {
      $('compare').innerHTML = `<p>Remove unavailable entries before comparing: ${missing.map(name).join(', ')}.</p>${button('saved','Open builds')}`;
      return;
    }
    const net = Economy.calculate(other).net;
    const resources = new Set([...Object.keys(net),...Object.keys(economy.net)]);
    function picks(b,k) {
      return selected(b,k).map(id => `${['job','building'].includes(k)?`${b[fields[k]][id]} × `:''}${ref(id)}`).join(', ') || '—';
    }
    $('compare').innerHTML = `<h1>Compare builds</h1><table><thead><tr><th>Setup</th><th>${escape(build.name)} (current)</th>
      <th><select id="against" aria-label="Compare with">${saved.map((b,i)=>`<option value="${i}" ${compareIndex===i?'selected':''}>${escape(b.name)}</option>`).join('')}</select></th></tr></thead><tbody>
      ${[...empire,...planet].map(k=>`<tr><td>${labels[k]}</td><td>${picks(build,k)}</td><td>${picks(other,k)}</td></tr>`).join('')}
      <tr><td>Requirements</td><td>${report(check)}</td><td>${report(Rules.check(other))}</td></tr>
      </tbody></table><h2>Monthly balance</h2><table><thead><tr><th>Resource</th><th>Current</th><th>Saved</th><th>Difference</th></tr></thead><tbody>
      ${[...resources].map(k=>`<tr><td>${name(k)}</td><td>${amount(economy.net[k]||0)}</td><td>${amount(net[k]||0)}</td><td>${amount((economy.net[k]||0)-(net[k]||0))}</td></tr>`).join('')}</tbody></table>
      <p>Open Planet for the calculation assumptions and effects that need a game state.</p>
      <h2>Civic modifiers</h2><table><thead><tr><th>Modifier</th><th>Current</th><th>Saved</th></tr></thead><tbody>
      ${modifierTable(build,other)}</tbody></table>`;
  }
  function modifierTable(...builds) {
    const stats = builds.map(b => {
      const groups = new Map();
      for (const id of b.civics) {
        for (const {stat,value} of modifiers.get(id)||[]) {
          if (!groups.has(stat)) groups.set(stat,[]);
          groups.get(stat).push(`${ref(id)}: ${escape(value)}`);
        }
      }
      return groups;
    });
    return [...new Set(stats.flatMap(m=>[...m.keys()]))].map(k =>
      `<tr><td>${name(k)}</td>${stats.map(m=>`<td>${m.get(k)?.join('<br>')||'—'}</td>`).join('')}</tr>`).join('');
  }
  function render() {
    checks.clear();
    const missing = unavailable(build);
    valid = missing.length ? structuredClone(build) : build;
    for (const id of missing) toggle(valid,id);
    check = Rules.check(page==='Empire'||page==='Wiki'?{...valid,technologies:[],buildings:{},traditions:[]}:valid);
    if (missing.length) check.errors.push(`Remove unavailable entries: ${missing.join(', ')}`);
    shared = matches(build.civics);
    for (const [id, keys] of shared) {
      const next = {...valid, civics:[...valid.civics,id]};
      for (const key of keys) if (!eligible(key,next)) keys.delete(key);
      if (!keys.size) shared.delete(id);
    }
    if (page==='Planet'||page==='Compare') economy = Economy.calculate(valid);
    document.querySelectorAll('nav button').forEach(b => b.setAttribute('aria-pressed', b.dataset.page===page));
    sidebar();
    const comparing = page === 'Compare';
    $('compare').hidden = !comparing;
    $('library').hidden = $('detail').hidden = comparing;
    if (comparing) return compare();
    const kinds = page==='Wiki'?['',...Object.keys(labels)]:page==='Planet'?planet:empire;
    $('category').innerHTML = kinds.map(k=>`<option value="${k}" ${kind===k?'selected':''}>${labels[k]||'All categories'}</option>`).join('');
    $('heading').textContent = page==='Wiki'?'Encyclopedia':labels[kind];
    $('filters').innerHTML = empire.includes(kind) ? [['','All'],['fit','No conflicts'],...(kind==='civic'?[['shared','Shared effects']]:[])].map(([id,text])=>button('filter',text,id,filter===id?'active':'')).join('') : '';
    results();
    if (page==='Planet') projection();
  }
  function browse(next,k,mode='') {
    page=next;
    kind=k;
    filter=mode;
    $('query').value='';
    $('results').scrollTop=0;
    limit=50;
    render();
    if (matchMedia('(max-width: 900px)').matches) window.scrollTo(0,0);
  }
  function stored() {
    sheet(`<h2>Saved builds</h2><p>Each save keeps a separate copy in this browser. Opening a copy replaces the current draft.</p>` +
      saved.map((b,i)=>`<div class="group"><h3>${escape(b.name)}</h3><p>${b.civics.map(name).join(', ')}</p><div class="row">${button('load','Open',i)}${button('copy','Duplicate',i)}${button('against','Compare',i)}${button('delete','Delete',i)}</div></div>`).join(''));
  }
  function explore() {
    if (!build.civics.length) return notify('Add a civic to find other civics that affect the same jobs or modifiers.');
    const overlaps = new Map();
    for (const id of build.civics) {
      for (const t of targets.get(id)||[]) {
        if (!overlaps.has(t)) overlaps.set(t,[]);
        overlaps.get(t).push(id);
      }
    }
    const pairs = [...overlaps].filter(([key,ids])=>ids.length>1 && eligible(key,valid));
    sheet(`<h2>Shared effects</h2><p>Two civics can affect the same job without stacking. Check the conditions and test the job on your planet.</p>` +
      (pairs.map(([key,ids])=>`<h3>${entries[key]?ref(key):name(key)}</h3><p>${ids.map(ref).join(', ')}</p>${entries[key]?.kind==='job'?button('simulate','Test on planet',key):''}`).join('') || '<p>The selected civics have no shared targets in the index.</p>') +
      button('partners',`Browse ${shared.size} other civics`,'','wide primary'));
  }
  document.addEventListener('click', event => {
    const el = event.target.closest('button');
    if (!el) return;
    const {action, value:id, page:next} = el.dataset;
    if (next) return browse(next, {Empire:'civic',Planet:'job',Wiki:'',Compare:''}[next]);
    switch (action) {
      case 'about': return sheet(`<h2>Stellaris ${escape(DATA.version)}</h2><p>The catalog combines the local game and mod scripts. The planner checks known requirements. Unresolved conditions need an in-game check. You can add conflicting picks to test hypothetical builds.</p>${fold('Generation warnings',list(DATA.warnings))}`);
      case 'category': return browse(planet.includes(id)?'Planet':'Empire',id);
      case 'filter':
        if (id==='shared' && !build.civics.length) return explore();
        filter=id; limit=50; $('results').scrollTop=0; break;
      case 'more': limit+=50; return results();
      case 'focus':
        focus=id;
        if (page==='Planet' || matchMedia('(max-width: 900px)').matches) return sheet(dossier(id));
        document.querySelector('.current')?.classList.remove('current');
        el.closest('.entry').classList.add('current');
        $('detail').innerHTML=dossier(id);
        $('detail').scrollTop=0;
        return;
      case 'inspect': return sheet(dossier(id));
      case 'toggle':
        toggle(build,id);
        dialog.close();
        break;
      case 'synergies': return explore();
      case 'partners': dialog.close(); return browse('Empire','civic','shared');
      case 'simulate':
        build.jobs[id] ||= 100;
        dialog.close(); persist(); focus=id;
        return browse('Planet','job');
      case 'save':
        saved.unshift(structuredClone(build));
        compareIndex=0;
        notify(`Saved ${build.name}`); break;
      case 'saved': return stored();
      case 'copy':
        saved.unshift({...structuredClone(saved[id]),name:`${saved[id].name} copy`});
        stored(); break;
      case 'delete':
        if (!confirm(`Delete ${saved[id].name}?`)) return;
        saved.splice(+id,1); compareIndex=0; stored(); break;
      case 'against':
        dialog.close(); compareIndex=+id; return browse('Compare','');
      case 'load': case 'new':
        if (JSON.stringify(build)!==JSON.stringify(blank()) && !saved.some(b=>JSON.stringify(b)===JSON.stringify(build)) && !confirm('Discard the unsaved draft?')) return;
        build=action==='load'?structuredClone(saved[id]):blank();
        dialog.close(); persist(); return browse('Empire','civic');
      default: return;
    }
    persist(); render();
  });
  $('query').addEventListener('input',()=>{
    limit=50;
    focus='';
    $('results').scrollTop=0;
    if (page!=='Planet') $('detail').scrollTop=0;
    results();
  });
  document.addEventListener('input',({target:t})=>{
    if (t.id==='name') {build.name=t.value; persist();}
  });
  document.addEventListener('change',({target:t})=>{
    if (t.id==='category') return browse(page,t.value);
    if (t.id==='against') {compareIndex=+t.value; return compare();}
    if (t.id==='name') {
      build.name=t.value.trim() || 'New empire';
      t.value=build.name;
      persist();
      if (page==='Compare') compare();
      return;
    }
    if (t.type!=='number') return;
    const field = t.id==='months' ? null : fields[entries[t.dataset.id].kind];
    if (!t.value || !t.validity.valid || !Number.isSafeInteger(t.valueAsNumber)) {
      t.value=field ? build[field][t.dataset.id] : build.months;
      return;
    }
    if (!field) build.months=t.valueAsNumber;
    else build[field][t.dataset.id]=t.valueAsNumber;
    persist();
    if (field==='jobs') $('build').querySelector('h3 small').textContent = Object.values(build.jobs).reduce((a,b)=>a+b,0);
    check=Rules.check(build);
    economy=Economy.calculate(build);
    projection();
  });
  $('version').textContent=`Stellaris ${DATA.version}`;
  render();
})();
