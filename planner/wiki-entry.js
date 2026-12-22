// Entry pages: what an entry does, needs and conflicts with, and what it touches.
// Nothing here reads the open build. Conditions are worded against an empty one.
import { RichText } from './richtext.js';
import { Rules } from './rules.js';
import { Wiki } from './wiki.js';
import { WikiTraditions } from './wiki-traditions.js';

  const escape = str => RichText.escape(str);
  const EMPTY_BUILD = {civics: [], ethics: [], traits: [], technologies: [], traditions: [], perks: [], edicts: [], decisions: [], buildings: {}, jobs: {}, policies: {}};
  // Job output and upkeep are amounts per DATA.limits.popUnit Pops working the job. Planet and
  // empire effects are flat modifiers and carry no such unit.
  const perPops = () => `per ${DATA.limits.popUnit} Pops`;
  const KIND_NAMES = {trait: 'species trait', variant: 'job', tradition_variant: 'tradition', authority_variant: 'authority variant'};
  // Types appear on picks and authorities.
  const TYPED = new Set(['civic', 'origin', 'ethic', 'authority', 'government']);
  const TYPE_NAMES = {standard: 'Standard', corporate: 'Corporate', hive: 'Hive Mind', machine: 'Machine Intelligence'};
  const ALL_TYPES = ['standard', 'corporate', 'hive', 'machine'];
  const typeNames = types => {
    if (ALL_TYPES.every(type => types.includes(type))) return 'Any-type';
    const names = types.map(type => TYPE_NAMES[type] || type);
    if (!names.length) return '';
    const sentence = [names[0], ...names.slice(1).map(name => name[0].toLowerCase() + name.slice(1))];
    return sentence.length === 1 ? sentence[0]
      : sentence.length === 2 ? `${sentence[0]} and ${sentence[1]}`
      : `${sentence.slice(0, -1).join(', ')} and ${sentence[sentence.length - 1]}`;
  };
  const MODIFIERS = ['modifier', 'country_modifier', 'planet_modifier'];
  const TRIGGERED = ['triggered_modifier', 'triggered_country_modifier', 'triggered_planet_modifier'];
  // Keys of a modifier block that are not stats.
  const NOT_STATS = new Set(['potential', 'trigger', 'mult', 'multiplier', 'custom_tooltip', 'show_only_custom_tooltip', 'description', 'key']);

  const term = id => GLOSSARY.terms[id];
  const entryOf = id => DATA.entries[id] || term(id);
  const meta = id => DATA.wiki.entries[id] || {};
  const pretty = key => String(key).replaceAll('_', ' ').replace(/^./, c => c.toUpperCase());
  const nameOf = id => entryOf(id)?.name || pretty(String(id).replace(/^\w+:/, ''));
  // An entry without a game icon keeps an empty slot, so the names in a list still line up.
  const icon = id => entryOf(id)?.icon ? `<img src="${escape(entryOf(id).icon)}" alt="">` : '<span class="no-icon"></span>';
  const route = id => ({kind: Wiki.categoryOf(id) || meta(id).kind || entryOf(id)?.kind || '', id});
  const href = id => Wiki.href(route(id)) || `#/wiki/${route(id).kind}/${id}`;
  const ref = (id, label = nameOf(id)) => entryOf(id)
    ? `<a class="wiki-ref" href="${escape(href(id))}">${icon(id)}${escape(label)}</a>` : escape(label);
  const block = (script, key) => (script || []).filter(([k, , v]) => k === key && Array.isArray(v)).map(([, , v]) => v);
  const scalar = (script, key) => (script || []).find(([k, , v]) => k === key && !Array.isArray(v))?.[2];

  // ---------- Numbers and conditions ----------

  let foldedNames;
  function modifierName(stat) {
    const names = DATA.modifierNames || {};
    foldedNames ||= new Map(Object.entries(names).map(([k, v]) => [k.toLowerCase(), v]));
    return names[stat] || foldedNames.get(String(stat).toLowerCase())
      || pretty(stat.replace(/_(add|mult)$/, '').replace(/^planet_jobs_/, '').replace(/_produces$/, '_output'));
  }
  let percentStats;
  function signed(stat, value, upkeep = false) {
    percentStats ||= new Set(DATA.percentStats);
    const inverse = upkeep || !/_(?:workforce|produces)_(?:add|mult)$/.test(stat)
      && (RichText.lowerIsBetter.test(stat.replaceAll('_', ' ')) || RichText.lowerIsBetter.test(modifierName(stat)));
    return percentStats.has(stat) || stat.endsWith('_mult') ? RichText.percent(+value, inverse) : RichText.amount(+value, inverse);
  }
  const resourceRef = key => entryOf(`resource:${key}`) ? ref(`resource:${key}`) : escape(pretty(key));

  // One stat line in the game's tooltip format. Job slot stats name the job and its icon.
  function statLine(stat, value) {
    const [, job, perPop] = stat.match(/^job_(\w+?)_(?:add|(per_pop))$/) || [];
    const label = DATA.entries[job]?.kind === 'job'
      ? `${ref(job)} jobs${perPop ? ' per Pop' : ''}` : RichText.names(modifierName(stat));
    return `<li>${label}: ${signed(stat, value)}</li>`;
  }
  const statList = pairs => {
    const lines = pairs.filter(([stat, , v]) => !NOT_STATS.has(stat) && !Array.isArray(v) && Number.isFinite(+v))
      .map(([stat, , v]) => statLine(stat, v));
    return lines.length ? `<ul class="mods">${[...new Set(lines)].join('')}</ul>` : '';
  };

  // The words of a trigger block, without judging it.
  function conditionText(trigger) {
    if (!trigger?.length) return '';
    const describe = (nodes, joiner) => {
      const parts = [];
      for (const node of nodes) {
        let text = '';
        if (node.type === 'leaf') text = node.text;
        else if (node.branches) text = node.branches.map(({when, then}) => [
          when ? `if ${describe([when], ' and ')}` : 'otherwise', then ? describe([then], ' and ') : ''].filter(Boolean).join(' ')).join(', ');
        else {
          const inner = describe(node.items || [], node.op === 'or' || node.op === 'nor' ? ' or ' : ' and ');
          text = inner && node.items.length > 1 ? `(${inner})` : inner;
        }
        if (text && !parts.includes(text)) parts.push(text);
      }
      return parts.join(joiner);
    };
    return describe(Rules.conditions(trigger, EMPTY_BUILD).items, ' and ').replace(/\bthe (?:empire|planet): /g, '').replace(/^\((.*)\)$/, '$1');
  }
  const conditionHead = trigger => {
    const text = conditionText(trigger);
    return text ? `<p class="effect-heading">If ${RichText.names(text)}:</p>` : '';
  };

  // ---------- Relations between civics, origins and jobs ----------

  const jobNames = () => new Map(Object.values(DATA.entries).filter(e => e.kind === 'job').map(e => [e.name, e.id]));
  // The job entry a swap turns into, or the variant itself when no job carries its name.
  const swapTarget = (variant, names) => names.get(DATA.entries[variant]?.name) || variant;
  const leaves = (triggers, out = new Set()) => {
    for (const node of triggers || []) {
      if (!Array.isArray(node)) continue;
      if (typeof node[0] === 'string' && !Array.isArray(node[2])) { if (node[2] === 'yes') out.add(node[0]); }
      else if (typeof node[0] === 'string') leaves(node[2], out);
      else leaves(node, out);
    }
    return out;
  };
  const sameSet = (a, b) => a.size === b.size && [...a].every(x => b.has(x));

  // What the relation rows say, grouped by `key` (the job on a civic page, the civic on a job page).
  // A group is {key, job, civic, swaps, outputs, adds, notes, gates, mention}.
  function relationGroups(rows, key) {
    const names = jobNames();
    const groups = new Map();
    for (const row of rows) {
      if (row.relation === 'changes-weight') continue;
      const id = row[key];
      let group = groups.get(id);
      if (!group) groups.set(id, group = {key: id, job: row.job, civic: row.civic, swaps: [], outputs: [], adds: [], notes: [], gates: false, rows: []});
      group.rows.push(row);
    }
    for (const group of groups.values()) {
      const converts = group.rows.filter(r => r.relation === 'converts' && r.variant);
      const used = new Set();
      for (const row of group.rows) {
        if (row.relation === 'gates') group.gates = true;
        else if (row.relation === 'provides-via') {
          const count = +/:\s*(\d+)\s*$/.exec(row.detail)?.[1];
          if (!group.adds.some(a => a.via === row.via)) group.adds.push({via: row.via, count: count || 0});
        } else if (row.effects?.length) {
          const wanted = leaves(row.triggers);
          const swap = wanted.size ? converts.find(c => sameSet(leaves(c.triggers), wanted)) : undefined;
          if (swap) {
            used.add(swap.variant);
            const to = swapTarget(swap.variant, names);
            if (!group.swaps.some(s => s.to === to)) group.swaps.push({to, variant: swap.variant});
          }
          for (const [type, stat, value] of row.effects) {
            if (type === 'job_modifier') {
              if (row.detail && !group.notes.includes(row.detail)) group.notes.push(row.detail);
              continue;
            }
            if (type === 'priority' || !Number.isFinite(+value)) continue;
            if (!group.outputs.some(o => o.type === type && o.stat === stat && o.value === +value))
              group.outputs.push({type, stat, value: +value});
          }
        }
      }
      for (const row of converts) {
        if (used.has(row.variant)) continue;
        const to = swapTarget(row.variant, names);
        if (!group.swaps.some(s => s.to === to || DATA.entries[s.variant]?.name === DATA.entries[row.variant]?.name))
          group.swaps.push({to, variant: row.variant, renames: true});
      }
      group.mention = !group.swaps.length && !group.outputs.length && !group.adds.length && !group.notes.length && !group.gates;
      delete group.rows;
    }
    // A job named only by the text is noise when a swap already shows it.
    const targets = new Set([...groups.values()].flatMap(g => g.swaps.map(s => s.to)));
    return [...groups.values()].filter(g => !(g.mention && targets.has(g.key)))
      .sort((a, b) => a.mention - b.mention || nameOf(a.key).localeCompare(nameOf(b.key)));
  }
  const civicJobs = id => relationGroups(DATA.relations.filter(r => r.civic === id), 'job');
  const jobCivics = id => relationGroups(DATA.relations.filter(r => r.job === id || r.variant === id), 'civic')
    .filter(g => !g.mention && entryOf(g.key));

  function outputText(o) {
    if (o.type === 'produces') return `${RichText.amount(o.value)} ${resourceRef(o.stat)}`;
    if (o.type === 'upkeep') return `${RichText.amount(o.value, true)} ${resourceRef(o.stat)} upkeep`;
    return `${signed(o.stat, o.value)} ${RichText.names(modifierName(o.stat))}`;
  }
  // The readable line for one group, under the icon and name of its subject.
  function groupLines(group) {
    const lines = [];
    const [first, ...others] = group.swaps.filter(s => !s.renames);
    if (first) lines.push(`Becomes ${ref(first.to, nameOf(first.variant))}${others.map(s => ` or ${ref(s.to, nameOf(s.variant))}`).join('')}`);
    const perJob = o => o.type === 'produces' || o.type === 'upkeep';
    const paid = group.outputs.filter(perJob), flat = group.outputs.filter(o => !perJob(o));
    if (paid.length) lines.push(`${paid.map(outputText).join(', ')} ${perPops()}`);
    if (flat.length) lines.push(flat.map(outputText).join(', '));
    for (const note of group.notes) lines.push(RichText.inline(note));
    const adds = group.adds.filter(a => a.count);
    if (adds.length) lines.push(`Added by ${adds.map(a => `${ref(a.via)} (${RichText.amount(a.count)} jobs)`).join(', ')}`);
    const renames = group.swaps.filter(s => s.renames);
    if (renames.length) lines.push(`Can become ${renames.map(s => ref(s.to, nameOf(s.variant))).join(', ')}`);
    if (group.gates && !lines.length) lines.push('Changes who can work it');
    return lines;
  }
  // Rows with something to say, then the subjects the text only names, side by side.
  function relationList(groups, extra = []) {
    const rows = [], named = [];
    for (const group of groups) {
      const lines = groupLines(group);
      if (lines.length) rows.push(`<li>${ref(group.key)}<div>${lines.map(line => `<span class="what">${line}</span>`).join('')}</div></li>`);
      else named.push(group.key);
    }
    const inline = [...named, ...extra].map(id => `<li>${ref(id)}</li>`).join('');
    return (rows.length ? `<ul class="rel rows">${rows.join('')}</ul>` : '') + (inline ? `<ul class="rel inline">${inline}</ul>` : '');
  }

  // ---------- Effects ----------

  const hidesModifiers = e => scalar(e.script, 'hide_modifiers') === 'yes';
  function modifierBlocks(e) {
    if (e.tooltipOnly || hidesModifiers(e) || e.kind === 'job' || e.kind === 'variant') return '';
    const onlyText = pairs => scalar(pairs, 'custom_tooltip') && scalar(pairs, 'show_only_custom_tooltip') === 'yes';
    return MODIFIERS.flatMap(key => block(e.script, key)).filter(pairs => !onlyText(pairs)).map(statList).join('');
  }
  // Conditional blocks, one heading per distinct condition. A block scaled by a value has no
  // flat number to show.
  function triggeredBlocks(e, keys = TRIGGERED) {
    if (e.tooltipOnly || hidesModifiers(e)) return '';
    const groups = new Map();
    for (const pairs of keys.flatMap(key => block(e.script, key))) {
      if (pairs.some(([k]) => k === 'mult' || k === 'multiplier')) continue;
      const condition = ['potential', 'trigger'].flatMap(k => block(pairs, k))[0];
      const head = conditionHead(condition);
      if (!head) continue;
      groups.set(head, [...groups.get(head) || [], ...pairs]);
    }
    return [...groups].map(([head, pairs]) => {
      const list = statList(pairs);
      return list ? head + list : '';
    }).join('');
  }

  // Resource amounts of a `resources` block: {cost|upkeep|produces}, split by their condition.
  function resourceGroups(e, side, baseOnly = false) {
    const groups = new Map();
    for (const pairs of block(e.script, 'resources').flatMap(r => block(r, side))) {
      if (pairs.some(([k]) => k === 'mult' || k === 'multiplier')) continue;
      const head = conditionHead(block(pairs, 'trigger')[0]);
      for (const [stat, , value] of pairs) {
        if (stat === 'trigger' || Array.isArray(value) || !Number.isFinite(+value)) continue;
        const list = groups.get(head) || [];
        list.push(`<li>${resourceRef(stat)}: ${side === 'produces' ? RichText.amount(+value) : side === 'upkeep' ? RichText.amount(+value, true) : escape(value)}</li>`);
        groups.set(head, list);
      }
    }
    return [...groups].filter(([head]) => !baseOnly || !head).sort(([a], [b]) => (a ? 1 : 0) - (b ? 1 : 0))
      .map(([head, lines]) => `${head}<ul class="mods">${[...new Set(lines)].join('')}</ul>`).join('');
  }
  function resourceSections(e, sides, unit = '', baseOnly = false) {
    return sides.map(([side, label]) => {
      const body = resourceGroups(e, side, baseOnly);
      return body ? `<h3>${label}${unit ? `, ${unit}` : ''}</h3>${body}` : '';
    }).join('');
  }

  const fact = (label, value) => value === undefined || value === '' || value === null ? '' : `<li>${label}: ${value}</li>`;
  const number = value => typeof value === 'number' ? new Intl.NumberFormat('en').format(value) : undefined;
  const days = value => typeof value === 'number' ? `${number(value)} days` : undefined;
  const refs = ids => ids?.length ? ids.filter(entryOf).map(id => ref(id)).join(', ') : '';

  // A category that only repeats the kind says nothing.
  const facet = (value, kind) => value && value.toLowerCase() !== kind && value.toLowerCase() !== `${kind}s` ? escape(value) : '';
  const treeName = tree => DATA.traditionCategories.find(c => c.id === tree)?.name;

  function kindFacts(_id, e, w, kind) {
    const rows = [];
    if (kind === 'technology') {
      rows.push(fact('Area', w.area && pretty(w.area)), fact('Tier', w.tier), fact('Research cost', number(w.cost)),
        fact('Weight', number(w.weight)), fact('Prerequisites', refs(w.prerequisites)),
        ...(e.unlocks || []).map(u => `<li>${escape(u.heading)}${u.name ? ` ${RichText.names(u.name)}` : ''}</li>`));
    } else if (kind === 'trait') {
      rows.push(fact('Category', facet(w.category, kind)), fact('Points', w.points === undefined ? '' : RichText.signed(w.points)));
    } else if (kind === 'job' || kind === 'variant') {
      rows.push(fact('Stratum', escape(pretty(w.stratum || scalar(e.script, 'category') || ''))));
    } else if (kind === 'building') {
      rows.push(fact('Category', facet(w.category, kind)), fact('Build time', days(w.time ?? (e.buildTime ? +e.buildTime : undefined))),
        fact('Prerequisites', refs(w.prerequisites)));
    } else if (kind === 'decision' || kind === 'edict') {
      rows.push(fact(kind === 'edict' ? 'Group' : 'Category', facet(w.group || w.category, kind)),
        fact('Duration', e.lasts ? escape(e.lasts) : kind === 'edict' ? days(w.time) : ''),
        fact('Enactment time', kind === 'decision' ? days(w.time) : ''), fact('Prerequisites', refs(w.prerequisites)));
    } else if (kind === 'ethic') {
      rows.push(fact('Axis', w.axis && escape(w.axis.replace('<->', '↔'))),
        fact('Cost', w.cost === undefined ? '' : `${w.cost} ethic point${w.cost === 1 ? '' : 's'}`),
        fact('Opposite', w.opposite && ref(w.opposite)));
    } else if (kind === 'government') {
      rows.push(fact('Authority', w.authority && refs([w.authority].flat())));
    } else if (kind === 'policy') {
      rows.push(fact('Group', escape(w.group || '')));
    } else if (kind === 'tradition' || kind === 'tradition_variant') {
      rows.push(fact('Tree', escape(treeName(w.tree) || '')), fact('Tier', escape(w.tierLabel || '')));
    } else if (kind === 'resource' || kind === 'concept') {
      rows.push(fact('Group', escape(w.group || w.category || '')));
    }
    const body = rows.join('');
    return body ? `<ul class="mods facts">${body}</ul>` : '';
  }

  // Lines and costs of a decision or edict effect block, as generate.py lays them out.
  function effectOps(e, ops) {
    return (ops || []).map(op => {
      const head = op.heading || op.prefix ? `<p class="effect-heading">${RichText.inline(op.heading || op.prefix, e.id)}</p>` : '';
      const condition = op.when?.length ? conditionHead(op.when) : '';
      let body = '';
      if (op.kind === 'tooltip') body = RichText.lines(op.text, e.id);
      else if (op.kind === 'random') body = (op.options || []).map(o => `<p class="effect-heading">${RichText.inline(o.prefix || '', e.id)}</p>${effectOps(e, o.ops)}`).join('');
      else body = statList((op.stats || []).map(([stat, value]) => [stat, '=', value]));
      return body ? condition + head + body : '';
    }).join('');
  }

  function modifierTips(e) {
    return Object.values(e.modifierTips || {}).map(text => {
      const [head, ...rest] = text.split('\n');
      return `<details class="tip-lines"><summary>${RichText.inline(head.replace(/^-\s*/, ''), e.id)}</summary>${RichText.lines(rest.join('\n'), e.id)}</details>`;
    }).join('');
  }

  function effectsHTML(id, e, w, kind) {
    const jobKind = kind === 'job' || kind === 'variant';
    let html = kindFacts(id, e, w, kind);
    if (kind === 'resource' || kind === 'concept' || kind === 'trait') {
      return html + RichText.paragraphs(term(id)?.desc || e.effects || e.desc || '', id);
    }
    if (jobKind) {
      html += RichText.lines(e.effects, id)
        + resourceSections(e, [['produces', 'Produces'], ['upkeep', 'Upkeep']], perPops());
      const planet = block(e.script, 'planet_modifier').map(statList).join('') + triggeredBlocks(e);
      if (planet) html += `<h3>Planet effects</h3>${planet}`;
      return html;
    }
    if (kind === 'building' || kind === 'decision' || kind === 'edict') {
      html += resourceSections(e, [['cost', 'Cost'], ['upkeep', 'Upkeep'], ['produces', 'Produces']]);
    }
    html += modifierBlocks(e) + RichText.lines(e.effects, id) + effectOps(e, e.effectOps) + triggeredBlocks(e);
    for (const {text, trigger} of e.triggeredDescs || []) html += conditionHead(trigger) + RichText.lines(text, id);
    return html + modifierTips(e);
  }

  // ---------- Sections ----------

  const section = (id, title, body) => body ? `<section class="section" id="wiki-${id}"><h2>${title}</h2>${body}</section>` : '';

  function requirements(id) {
    const lines = Rules.lines(id).map(r => `<li>${RichText.marked(r.text, id)}</li>`).join('');
    return section('requirements', 'Requirements', lines && `<ul class="req">${lines}</ul>`);
  }

  function council(id, e) {
    if (!e.councilors?.length) return '';
    const {icon: art, classes} = DATA.councilArt || {};
    const image = src => src ? `<img src="${escape(src)}" alt="">` : '';
    const cards = e.councilors.map(c => {
      const mods = block(c.script, 'modifier').map(statList).join('');
      const body = c.customTooltip ? RichText.lines(c.customTooltip, id) : mods;
      const badges = (c.classes || []).map(name => `<span>${image(classes?.[name])}${escape(name)}</span>`).join(' ');
      return `<div class="councilor">
        <div class="councilor-head">${image(art)}<div><p class="effect-heading">Council Position:</p>
        <p class="councilor-name"><b>${escape(c.name)}</b></p></div></div>
        ${badges ? `<p class="councilor-classes">Available for: ${badges}</p>` : ''}
        ${body ? `<p class="effect-heading">Empire Effects per Skill Level:</p>${body}` : ''}
      </div>`;
    }).join('');
    return section('council', 'Council position', `<div class="councilors">${cards}</div>`);
  }

  // One row per name: the game has separate organic and machine entries that read the same.
  const exclusiveIds = (id, w) => [...new Map([...w.exclusive || [], ...w.excludes || []]
    .filter(other => other !== id && entryOf(other)).map(other => [nameOf(other), other])).entries()]
    .sort(([a], [b]) => a.localeCompare(b)).map(([, other]) => other);

  function exclusive(id, w) {
    const rows = exclusiveIds(id, w).map(other => ref(other)).join('');
    return section('exclusive', "Can't be taken with", rows && `<div class="names">${rows}</div>`);
  }

  // Each variant with what differs: its condition, and the modifiers it adds or replaces.
  function variants(w) {
    const rows = (w.variants || []).filter(entryOf).map(id => {
      const e = DATA.entries[id];
      const condition = conditionText(block(e?.script, 'trigger')[0]);
      const changes = e ? modifierBlocks(e) || (e.effects ? RichText.lines(e.effects, id) : '') : '';
      return `<li>${ref(id)}${condition ? `<span class="what">If ${RichText.names(condition)}</span>` : ''}${changes}</li>`;
    }).join('');
    return section('variants', 'Variants', rows && `<ul class="rel">${rows}</ul>`);
  }

  // Ids the effect text names, by token or by a highlighted name the keyword index knows.
  function namedIds(id, e) {
    const out = [];
    for (const [, guess, a] of String(e.effects || '').matchAll(/⟦(\?)?([^|⟦⟧]*?)(?:\|([^⟦⟧]*))?⟧/g)) {
      const found = guess ? RichText.exact(a, id) : a;
      if (found && found !== id && entryOf(found)) out.push(found);
    }
    return out;
  }

  /** @type {[string, string, string[]][]} */
  const RELATED = [['buildings', 'Buildings', ['building']], ['technologies', 'Technologies', ['technology']],
    ['policies', 'Policies', ['policy']], ['edicts', 'Edicts', ['edict']], ['traditions', 'Traditions', ['tradition']],
    ['resources', 'Resources', ['resource']], ['concepts', 'Concepts', ['concept']]];

  const requiredBy = new Map();
  function dependents(id) {
    if (!requiredBy.size) {
      for (const [other, w] of Object.entries(DATA.wiki.entries)) {
        for (const need of w.prerequisites || []) requiredBy.set(need, [...requiredBy.get(need) || [], other]);
      }
    }
    return requiredBy.get(id) || [];
  }

  function related(id, e, w, kind) {
    const jobKind = kind === 'job' || kind === 'variant';
    const groups = jobKind ? [] : civicJobs(id);
    const named = namedIds(id, e);
    const shownJobs = new Set(groups.flatMap(g => [g.key, ...g.swaps.map(s => s.to)]));
    const unlisted = [...new Set([...w.unlocks?.jobs || [], ...named.filter(x => DATA.entries[x]?.kind === 'job')])]
      .filter(job => !shownJobs.has(job) && job !== id && entryOf(job));
    const labelled = (title, body) => body ? `<div class="group-row"><h3>${title}</h3><div>${body}</div></div>` : '';
    const bare = ids => ids && `<ul class="rel inline">${ids}</ul>`;
    let html = jobKind ? labelled('Changed by', relationList(jobCivics(id))) : labelled('Jobs', relationList(groups, unlisted));
    const via = groups.flatMap(g => g.adds.map(a => a.via));
    for (const [key, title, kinds] of RELATED) {
      const ids = new Set([...w.unlocks?.[key] || [], ...named.filter(x => kinds.includes(entryOf(x).kind)),
        ...key === 'buildings' ? via : []]);
      ids.delete(id);
      const rows = [...ids].filter(entryOf).sort((a, b) => nameOf(a).localeCompare(nameOf(b))).map(x => `<li>${ref(x)}</li>`).join('');
      html += labelled(title, bare(rows));
    }
    const needed = dependents(id).filter(entryOf).map(x => `<li>${ref(x)}</li>`).join('');
    html += labelled('Required by', bare(needed));
    return section('related', 'Related', html);
  }

  function footer(id, e) {
    const script = e.script?.length ? ` &nbsp; <button type="button" class="wiki-script" data-script="${escape(id)}">View script</button>` : '';
    return `<p class="src-line">${escape(id)}${e.source ? `<br><span>${escape(e.source)}</span>` : ''}${script}</p>`;
  }

  // The kind and source line under the title, such as "Standard civic from Ethics and Civics Classic".
  function kindLine(e, w, kind) {
    const noun = KIND_NAMES[kind] || kind;
    const types = TYPED.has(kind) && w.types ? typeNames(w.types) : '';
    const lead = TYPED.has(kind) && w.types && !w.types.length ? `${pretty(noun)} not for players,`
      : types ? `${types} ${noun}` : pretty(noun);
    const mod = w.source?.mod || (String(e.source || '').startsWith('vanilla:') ? 'Base game' : String(e.source || '').split(':')[0]);
    return `${lead}${mod ? ` from ${mod === 'Base game' ? 'the base game' : mod}` : ''}`;
  }

  function page(id) {
    const e = entryOf(id);
    if (!e) return '<p class="wiki-empty">There is no entry with this name.</p>';
    const w = meta(id);
    const kind = DATA.entries[id]?.kind || w.kind || e.kind;
    const flavor = kind === 'resource' || kind === 'concept' || kind === 'trait' ? '' : e.desc;
    const tree = kind === 'tradition' || kind === 'tradition_variant' ? WikiTraditions.mini(id) || '' : '';
    const effects = effectsHTML(id, e, w, kind);
    return `<article class="wiki-entry">
      <div class="entry-main">
        <header class="entry-title">${e.icon ? `<img src="${escape(e.icon)}" alt="">` : ''}<div><h1>${escape(e.name)}</h1><p class="kind">${escape(kindLine(e, w, kind))}</p></div></header>
        ${flavor ? `<p class="lore">${RichText.flavor(flavor, id)}</p>` : ''}
        ${section('effects', kind === 'resource' || kind === 'concept' ? 'Summary' : 'Effects', effects)}
        ${requirements(id)}
        ${council(id, DATA.entries[id] || {})}
        ${tree && section('tree', 'Tree', tree)}
      </div>
      <div class="entry-side">
        ${exclusive(id, w)}
        ${variants(w)}
        ${related(id, e, w, kind)}
        ${footer(id, DATA.entries[id] || e)}
      </div>
    </article>`;
  }

  // The hover tip for a term inside the Encyclopedia: the entry's own lines, never the build's.
  function tip(id) {
    const e = entryOf(id);
    if (!e) return '';
    const w = meta(id);
    const kind = DATA.entries[id]?.kind || w.kind || e.kind;
    const jobKind = kind === 'job' || kind === 'variant';
    // A job's tip shows its base output; the conditional amounts are on its page.
    const lines = jobKind ? resourceSections(e, [['produces', 'Produces'], ['upkeep', 'Upkeep']], perPops(), true)
      : (w.summary || []).map(s => `<p>${RichText.inline(s.text, id)}</p>`).join('');
    const body = lines || RichText.paragraphs((term(id)?.desc || e.desc || '').split('\n\n')[0], id);
    const needs = (jobKind ? [] : Rules.lines(id)).slice(0, 4).map(r => `<li>${RichText.marked(r.text, id)}</li>`).join('');
    return `<div class="wiki-tip"><div class="tip-title">${e.icon ? `<img src="${escape(e.icon)}" alt="">` : ''}<b>${escape(e.name)}</b></div>${body}${needs ? `<ul class="req">${needs}</ul>` : ''}</div>`;
  }

  function render(element, {route: at, api}) {
    element.innerHTML = page(at.id);
    element.querySelector('.wiki-script')?.addEventListener('click', event => api.openScript(event.currentTarget.dataset.script));
    if (at.section) requestAnimationFrame(() => element.querySelector(`#wiki-${CSS.escape(at.section)}`)?.scrollIntoView());
  }

  Wiki?.register('entry', render);
  export const WikiEntry = {page, tip, civicJobs, jobCivics, conditionText, kindLine, exclusiveIds, statLine};
