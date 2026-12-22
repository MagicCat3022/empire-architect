import { $, button, drawer, plural } from './dom.js';
import { amount, iconImg, baseJob, build, check, civicRelations, colored, economy, effectLines, effectText, eligible, empire, entries, escape, everyName, fields, link, links, list, lowerIsBetter, marked, modifierLabel, modifiers, name, names, number, paragraphs, percent, plainNumber, pretty, ref, resource, selected, shared, socket, stripBullet, targets, terms, tokenText, unmark, valid, view, relations, limits } from './state.js';
import { conditionRows, requirements } from './report.js';
import { Traits } from '../traits.js';
import { Rules } from '../rules.js';
import { Economy } from '../economy.js';
import { Views } from '../views.js';
import { Possible } from '../possible.js';
import { Governments } from '../governments.js';

export const visibleRow = html => String(html).replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
export function uniqueRows(rows) {
  const seen = new Set();
  return rows.filter(row => {
    const key = visibleRow(row);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}
export function getAffectedJobs(b) {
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
export function effectConditions(trigger, jobId, b) {
  if (!trigger) return '';
  const conditions = Rules.conditions(trigger, b).items;
  return `<details class="ledger-condition"><summary>Conditions</summary>${conditionRows(conditions,jobId)}</details>`;
}
export function resourceLedger(group, job, b) {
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
      else if (id && (entries[id] || DATA.traits?.[id])) {
        source = ref(id);
        if (entries[id]?.kind === 'building' && b.buildings[id] > 1) source += ` × ${b.buildings[id]}`;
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
export function localLedgerRow(stat) {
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
    <summary><span class="resource-name">${everyName(label)}</span><strong>${statAmount(key, total, undefined, label)}</strong></summary>
    <div class="output-ledger"><div class="ledger-line ledger-head"><div>Source</div><span></span><strong>Monthly</strong></div>${lines.join('')}</div>
  </details>`;
}
export function sourceSideHTML(title, side, job, b, stats) {
  const content = side.resources.length || (stats && side.stats.length)
    ? `${side.resources.map(group => resourceLedger(group, job, b)).join('')}${stats ? side.stats.map(localLedgerRow).join('') : ''}`
    : '<small>None</small>';
  return `<section class="output-side"><h4>${title}</h4>${content}</section>`;
}
export function renderSourceBreakdown(job, b) {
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
export const scaleKey = scale => String(scale).replace(/^(?:\w+\.)*/, '').replace(/\|+$/, '');
export const scaleBase = key => key.split('|')[0];
export function scaleInfo(scale) {
  const key = scaleKey(scale), labels = DATA.scaleLabels || {};
  const info = Object.hasOwn(labels, key) ? labels[key] : labels[scaleBase(key)];
  return info && (info.name || info.phrase) ? info : null;
}
export function scaleSuffix(scale) {
  const info = scaleInfo(scale);
  if (!info) return ' (scaled in game)';
  const {name, phrase, suffix} = info;
  return phrase ? ` ${phrase}${suffix ? ` ${suffix}` : ''}` : ` × ${name}${suffix ? ` ${suffix}` : ''}`;
}
export function scaleLabel(scale) {
  const info = scaleInfo(scale);
  if (!info) return '';
  const {name, phrase, suffix} = info;
  return [phrase ? phrase.replace(/^per\s+/i, '') : name, suffix].filter(Boolean).join(' ');
}
export function effectPartText(part) {
  if (part.kind === 'produces') return `Produces ${amount(part.value)} ${resource(part.key)}`;
  if (part.kind === 'upkeep') return `Upkeep ${resource(part.key)} ${plainNumber(part.value)}`;
  if (part.kind === 'stat') {
    const label = modifierLabel(part.key);
    return `${everyName(label)} ${statAmount(part.key, part.value, undefined, label)}`;
  }
  if (part.kind === 'per_pop') return `Jobs per pop ${amount(part.value)}`;
  return names(part.detail, part.civic);
}
export function sharedEffects() {
  const {pairs} = Views.sharedEffects(valid);
  const jobEffects = effects => effects.map(({civic, parts}) => `<div class="source-row">
        <div class="source-row-head">${ref(civic)}</div>
        <div style="font-size:.82rem">${parts.map(effectPartText).join(', ')}</div>
      </div>`).join('');
  return pairs.length ? drawer(`Shared effects between your civics (${pairs.length})`, `<p class="inspector-hint">Jobs and modifiers that two or more of your civics change.</p>${pairs.map(pair => `<div class="shared-item">
      <div class="source-row-head"><b>${ref(pair.key)}</b>${entries[pair.key]?.kind === 'job' ? button('simulate', 'Test on Planet', pair.key, 'link') : ''}</div>
      <span>${pair.civics.map(ref).join(', ')}</span>
      ${jobEffects(pair.effects)}
    </div>`).join('')}`) : '';
}
export function jobEffectsDossier(jobRow) {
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
// A requirement's name, tied to its entry or species trait so it shows that one's icon.
const subject = id => entries[id] || DATA.traits?.[id];
const token = id => `⟦${id}|${subject(id).name}⟧`;
const named = node => typeof node.value === 'string' && subject(node.value) ? token(node.value) : node.text;
const capital = text => text.replace(/^./, c => c.toUpperCase());
// The pick in the build that a leaf's entry stands for. The requirement tree merges entries that
// share a name, so the pick can be the namesake.
function heldPick(id) {
  const picks = [...valid.civics, valid.origin, valid.authority, ...valid.ethics, ...valid.traits];
  return picks.includes(id) ? id : picks.find(pick => subject(pick)?.name === subject(id).name);
}
// What a failed condition asks of the build: `need` is false where it forbids what the leaf names.
// A leaf's `invert` negates its own statement, and NOR and NAND negate what they hold.
function asks(node, want) {
  if (node.type === 'leaf') {
    if (node.conflict) return {need: false, text: node.conflict, conflict: true};
    const need = want !== node.invert;
    if (typeof node.value === 'string' && subject(node.value)) {
      const held = !need && heldPick(node.value);
      return {need, text: held ? token(held) : named(node), held: !!held};
    }
    // The leaf's own text already states it the way round its parent wants, when that is true.
    if (want) return {need: true, text: node.text, phrase: true};
    return node.text.startsWith('not ') ? {need: true, text: node.text.slice(4)} : {need: false, text: node.text};
  }
  return null;
}
const childWant = (op, want) => op === 'and' || op === 'or' ? want : !want;
// Whether every child has to reach its state, or one is enough.
const needsAll = (op, want) => op === 'and' || op === 'nand' ? op === 'and' === want : op === 'or' !== want;
const either = list => list.length > 3 ? `${list.slice(0, 3).join(', ')} or another` : [list.slice(0, -1).join(', '), list.at(-1)].filter(Boolean).join(' or ');
// One reason from single conditions of which any one would do.
function anyOf(atoms) {
  const unique = [...new Map(atoms.map(x => [`${x.need} ${x.text}`, x])).values()];
  const of = test => unique.filter(test).map(x => x.text);
  const needed = unique.filter(x => x.need);
  const removed = of(x => !x.need && !x.conflict && x.held), barred = of(x => !x.need && !x.conflict && !x.held);
  const conflicts = of(x => x.conflict);
  const parts = [];
  if (needed.length === 1 && needed[0].phrase && unique.length === 1) return capital(needed[0].text);
  if (needed.length) parts.push(`needs ${either(needed.map(x => x.text))}`);
  if (removed.length) parts.push(`remove ${either(removed)}`);
  if (barred.length) parts.push(`not with ${either(barred)}`);
  if (conflicts.length) parts.push(`conflicts with ${either(conflicts)}`);
  return capital(parts.join(', or '));
}
// The reason from a list of options. An option is a list of slots that all have to be met, and a
// slot a list of conditions of which one would do.
function sentence(options) {
  // An option the build rules out is no way forward when another one is open.
  const open = options.filter(option => !option.some(slot => slot.every(x => x.conflict)));
  const list = open.length ? open : options;
  if (list.every(option => option.length === 1)) return anyOf(list.flatMap(option => option[0]));
  const lower = text => text.replace(/^./, c => c.toLowerCase());
  if (list.every(option => option.every(slot => slot.every(x => x.need && !x.phrase)))) {
    return `Needs ${either([...new Set(list.map(option => option.map(slot => either([...new Set(slot.map(x => x.text))])).join(' with ')))])}`;
  }
  const texts = [...new Set(list.map(option => [...new Set(option.map(anyOf))].map((text, i) => i ? lower(text) : text).join(' and ')))];
  return texts.slice(0, 3).map((text, i) => i ? lower(text) : text).join(', or ');
}
// The options that would bring a failed node to the state `want`; empty when nothing can be said.
// At the top the first condition that does not hold is the reason; inside an alternative every one
// that does not hold belongs to it.
function options(node, want, nested) {
  if (node.type === 'leaf') return [[[asks(node, want)]]];
  if (node.op === 'if') return [];
  const state = childWant(node.op, want);
  const failed = node.items.filter(child => child.holds !== null && child.holds !== state);
  if (!needsAll(node.op, want)) return failed.flatMap(child => options(child, state, true));
  if (!nested) return failed.length ? options(failed[0], state, false) : [];
  const together = failed.flatMap(child => {
    const choices = options(child, state, true);
    return choices.length > 1 && choices.every(option => option.length === 1) ? [choices.flatMap(option => option[0])] : choices[0] || [];
  });
  return together.length ? [together] : [];
}
export function blockReason(e, result) {
  for (const section of Rules.requirements(e, valid)) {
    if (section.granted) continue;
    if (section.tree.holds !== false) continue;
    const found = options(section.tree, true, false);
    if (found.length) return sentence(found);
  }
  const known = new Set([...check.errors, check.ethicsText]);
  const text = result.blocking.find(line => !known.has(line)) || result.blocking[0] || '';
  // A pick of the build that rules this entry out is the one to remove.
  const against = [...valid.civics, valid.origin, valid.authority, ...valid.ethics]
    .find(pick => entries[pick] && text === `${entries[pick].name} conflicts with ${e.name}.`);
  return against ? `Remove ${token(against)}` : text;
}
export function governmentFlags(active = null) {
  const flags = {};
  for (const e of Governments.list()) if (e.ascension) flags[e.ascension.flag] = e.ascension.flag === active;
  return flags;
}
export function governmentTitles(e) {
  const t = e.titles || {};
  const pair = (male, female) => {
    if (!male && !female) return '';
    return female && female !== male ? `${male} / ${female}` : (male || female);
  };
  return { ruler: pair(t.ruler, t.rulerFemale), heir: pair(t.heir, t.heirFemale) };
}
export function ascensionHow(e) {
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
export function governmentWeight(e, b) {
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
export function governmentDossier(e, b) {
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
export function sourceText(source) {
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
export const advancedDrawer = (e, weight = '') => `<details class="drawer lazy-script" data-value="${escape(e.id)}"><summary>Advanced: game script</summary>
  <div class="drawer-body">
    ${weight ? `<h4>Selection weight</h4>${weight}` : ''}
    <h4>Game script</h4>
    <small>${escape(sourceText(e.source))}</small>
    <pre>Loading…</pre>
  </div></details>`;
export let fullScripts;
export const loadScripts = () => fullScripts ??= new Promise((resolve, reject) => {
  const tag = document.createElement('script');
  tag.src = 'scripts.js';
  tag.onload = () => resolve(globalThis.SCRIPTS);
  tag.onerror = () => { fullScripts = undefined; tag.remove(); reject(); };
  document.head.append(tag);
});
export function scriptText(block, pad='') {
  return block.map(([k,op,v]) => `${pad}${k} ${op} ${Array.isArray(v) ? `{\n${scriptText(v, `${pad}  `)}\n${pad}}` : v}`).join('\n');
}
export function modifierHTML(stat, context) {
  // A modifier for a group of jobs shows the group's icon before its name.
  const [, jobs] = modifierLabel(stat).match(/^Job Efficiency for (.+ [Jj]obs)$/) || [];
  const targets = jobs && Traits.targets(stat)?.jobs;
  const job = targets?.find(id => entries[id]?.icon) || targets?.[0];
  if (job) return `${everyName('Job Efficiency for', context)} <span class="jobfx">${iconImg(job)} ${escape(jobs)}</span>`;
  const linked = DATA.names?.modifierLinks?.[stat];
  if (!linked) return everyName(modifierLabel(stat), context);
  // The game links some names of a label; the words between its links get theirs too.
  return linked.split(/(⟦[^⟦⟧]*⟧)/).map(part => part.startsWith('⟦')
    ? part.startsWith('⟦?') ? everyName(part.slice(2, -1), context) : tokenText(part, context)
    : everyName(part, context)).join('');
}
export const percentStats = new Set(DATA.percentStats);
export const percentStat = stat => percentStats.has(stat) || stat.endsWith('_mult');
export function statAmount(stat, value, key, label='') {
  if (!Number.isFinite(+value)) return escape(value);
  const inverse = key === 'upkeep' || key === 'cost' ||
    (!/_(?:workforce|produces)_(?:add|mult)$/.test(stat) &&
      (lowerIsBetter.test(stat.replaceAll('_',' ')) || lowerIsBetter.test(visibleRow(label))));
  return percentStat(stat) ? percent(+value,inverse) : amount(+value,inverse);
}
export function modifierRows(stats, e, b) {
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
export const twoDecimals = n => (Math.abs(+n) < 0.005 ? 0 : +n).toFixed(2);
export const jobNumber = new Intl.NumberFormat('en', {maximumFractionDigits:2, signDisplay:'exceptZero', useGrouping:false}).format;
export const jobDecimal = new Intl.NumberFormat('en', {minimumFractionDigits:2, maximumFractionDigits:2, signDisplay:'exceptZero', useGrouping:false}).format;
export const contentOnly = new Set(['ideologies_enabled']);
export function contentOnlyTrigger(trigger) {
  return Array.isArray(trigger) && trigger.length > 0 && trigger.every(([key,,value]) => {
    if (contentOnly.has(String(key || '').toLowerCase())) return value === 'yes';
    return Array.isArray(value) && contentOnlyTrigger(value);
  });
}
export function modifierBlockActive(block, b) {
  const get = name => Array.isArray(block) ? block.find(([k]) => k === name)?.[2] : undefined;
  const trigger = get('potential') ?? get('trigger');
  if (!trigger) return true;
  const ok = Rules.test(trigger, b);
  return ok === true || (ok === null && contentOnlyTrigger(trigger));
}
export function resourceBlocks(entry, side, b) {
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
export function pickResourceBlock(entry, side, b) {
  const blocks = resourceBlocks(entry, side, b);
  const possible = blocks.filter(block => block.ok !== false);
  return possible.find(block => block.ok === true) || possible[0];
}
export function resourceKeys(entry, side, b) {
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
export function jobModifiers(entry, b) {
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
export function grantedJobs(entry, b) {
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
export function jobConversionLine(job, plural, b) {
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
export function buildingJobEffects(e, b) {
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
export function effectBlock(e, b) {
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
export function effects(e, b) {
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
  const stats = allRows.length ? `${heading}<div class="stat-grid">${allRows.join('')}</div>` : '';
  const jobEffects = buildingJobEffects(e, b);
  const edictHead = e.kind === 'edict' && labels.effects
    ? `<p class="effect-heading">${escape(labels.effects)}</p>` : '';
  const edictLasts = e.kind === 'edict' && e.lasts ? `<p class="edict-lasts">${escape(e.lasts)}</p>` : '';
  const edictHint = e.kind === 'edict' && labels.edictHint ? `<p class="edict-hint">${escape(labels.edictHint)}</p>` : '';
  return {stats: edictHead + edictLasts + effectBlock(e, b) + stats + jobEffects + texts + other + edictHint,
    attunement:drawer('Attunement',attunement.join('')), replaces};
}
export const TRIGGER_META = new Set(['potential', 'trigger', 'mult', 'fix_key', 'should_mult_desc', 'show_if_trigger_false',
  'show_trigger_if_false', 'trigger_false_key_override', 'trigger_true_key_override', 'custom_tooltip', 'description']);
export const effectLineKey = line => {
  const text = stripBullet(String(line).trim());
  return unmark(text).replace(/\s+/g, ' ').replace(/[:.\s]+$/, '').toLowerCase();
};
export function conditionalDrawer(e, b, folds) {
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
    return [...merged].map(([summary, {count, blocks}]) => `<details class="conditional-group"><summary>${everyName(summary, e.id)} <small>· ${count}</small></summary>${blocks}</details>`).join('');
  };
  const all = [...groups.values()];
  const unmet = all.filter(g => g.ok === false);
  const unmetCount = unmet.reduce((n, g) => n + g.lines.length, 0);
  // Effects this empire cannot get fold into their own section, so the effects it might get lead.
  const body = render(all.filter(g => g.ok === true)) + render(all.filter(g => g.ok === null))
    + (unmet.length ? `<details class="conditional-group"><summary>Not met by this empire <small>· ${unmetCount}</small></summary><div class="conditional-unmet">${render(unmet)}</div></details>` : '');
  return drawer(`Conditional effects (${kept.length})`, body);
}
export function conditionalEffects(e, b) {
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
export function openLeaves(items) {
  return items.flatMap(item => item.ok === true ? []
    : item.type === 'leaf' ? [item.text]
    : openLeaves(item.items || item.branches?.flatMap(({when, then}) => [when, then].filter(Boolean)) || []));
}
export function evidence(id, b) {
  const items = relations.filter(r => [r.civic, r.job, r.variant, r.via].includes(id));
  return items.map(r => {
    const script = r.triggers.length>1 ? [['OR','=',r.triggers.map(block=>['AND','=',block])]] : r.triggers[0];
    const conditions = script ? conditionRows(Rules.conditions(script,b).items,id) : names(r.condition,id);
    const refs = [r.civic, r.job, r.variant, r.via].filter(x=>x && x!==id && entries[x]).map(ref);
    return `<div class="interaction">${refs.join(', ')}<p>${effectText(r.detail || r.relation,id,names)}</p>${conditions}</div>`;
  }).join('');
}
export function failingLeaves(node, out) {
  if (node.ok !== false) return out;
  if (node.type === 'leaf') out.push(node);
  else if (node.op === 'if') node.branches.forEach(({then}) => { failingLeaves(then, out); });
  else node.items.forEach(item => { failingLeaves(item, out); });
  return out;
}
export function preview(id) {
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
export function impliedSpeciesClass(id) {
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
// What a civic or origin does to jobs for this build: each affected job's monthly output for one
// sample of pops with and without it, and the per-pop jobs its modifiers add. Null for other kinds.
export function jobImpact(id, ctx) {
  const kind = entries[id]?.kind;
  if (kind !== 'civic' && kind !== 'origin') return null;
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
  const jobList = [...jobSet].sort((a, b) => (ctx.jobs[b]||0) - (ctx.jobs[a]||0) || (entries[a]?.name||a).localeCompare(entries[b]?.name||b));
  const sample = {...ctx, jobs: Object.fromEntries(jobList.slice(0, 6).map(k => [k, limits.popUnit]))};
  const isChosen = kind === 'origin' ? ctx.origin === id : ctx.civics.includes(id);
  const without = kind === 'origin' ? {...sample, origin: ''} : {...sample, civics: sample.civics.filter(c => c !== id)};
  const withIt = kind === 'origin' ? {...sample, origin: id} : {...sample, civics: [...sample.civics, id]};
  const before = Economy.calculate(isChosen ? without : sample);
  const after = Economy.calculate(isChosen ? sample : withIt);

  return {kind, ctx, jobList, before, after, perPop};
}
export function civicJobPreview(id, context) {
  const impact = jobImpact(id, context);
  if (!impact || (!impact.jobList.length && !impact.perPop.length)) return '';
  const {kind, jobList, before, after, perPop} = impact;
  const items = after.jobs.map(j => {
    const prev = Economy.rowFor(before,j.id);
    const diff = jobChanges(j, prev);
    const swap = prev?.variant !== j.variant && j.variant ? `<span class="swap-badge">${ref(j.id)} → ${ref(j.variant)}</span>` : '';
    if (!diff && !swap) return '';
    return `<div class="source-row">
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
    return `<div class="source-row">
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
document.addEventListener('toggle', event => {
  const drawer = /** @type {HTMLDetailsElement} */ (event.target);
  if (!drawer.matches?.('.lazy-job-effects') || !drawer.open || drawer.dataset.filled) return;
  drawer.dataset.filled = 'yes';
  drawer.querySelector('.drawer-body').innerHTML = civicJobPreview(drawer.dataset.value, contextBuild(drawer.dataset.chain.split(' ')))
    || '<small>No job changes for this empire.</small>';
}, true);
document.addEventListener('toggle', event => {
  const drawer = /** @type {HTMLDetailsElement} */ (event.target);
  if (!drawer.matches?.('.lazy-script') || !drawer.open || drawer.dataset.filled) return;
  drawer.dataset.filled = 'yes';
  const pre = drawer.querySelector('pre');
  loadScripts().then(
    scripts => { pre.textContent = scriptText(scripts[drawer.dataset.value] ?? entries[drawer.dataset.value].script); },
    () => { pre.textContent = 'The game script did not load. Close and reopen this drawer to try again.'; delete drawer.dataset.filled; });
}, true);
export function sampleJob(id, b) {
  const job = baseJob(id);
  const jobs = {...b.jobs, [job]:limits.popUnit};
  return Economy.rowFor(Economy.calculate({...b,jobs}),job);
}
export function councilorPositions(e, b) {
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
export function technologyUnlocks(e) {
  if (e.kind !== 'technology' || !e.unlocks?.length) return '';
  return e.unlocks.map(row => {
    const line = row.name !== undefined
      ? `${escape(row.heading)} ${row.id && entries[row.id] ? ref(row.id) : escape(row.name)}`
      : escape(row.heading);
    const desc = row.desc ? `<p class="unlock-desc">${escape(row.desc).replaceAll('\n', '<br>')}</p>` : '';
    return `<p class="unlock-line">${line}</p>${desc}`;
  }).join('');
}
export function description(e, b, extra = '') {
  const term = !!terms[e.id];
  const flavor = !term && e.desc && e.desc !== e.effects ? `<div class="flavor-quote">${paragraphs(e.desc,e.id,tokenText)}</div>` : '';
  const {stats, attunement, replaces} = effects(e, b);
  const more = flavor + extra;
  return entryResources(e, b) + stats + startBuildings(e, b)
    + (term ? paragraphs(e.desc,e.id) : replaces ? '' : effectLines(e.effects,e.id)) + technologyUnlocks(e) + attunement
    + councilorPositions(e, b)
    + (e.lock ? `<p class="bad">${escape(e.lock)}</p>` : '')
    + (more ? `<details class="more-details"><summary>More details</summary>${more}</details>` : '');
}
export const unmodeledStart = /^has_\w+_job$|^has_zone$|^num_zones$/;
export function startTrigger(block) {
  return block.map(([key, op, value]) => unmodeledStart.test(key)
    ? ['__unmodeled_start_setup__', '=', 'yes']
    : [key, op, Array.isArray(value) ? startTrigger(value) : value]);
}
export const resourceScope = trigger => trigger?.map(([key, op, value]) => [
  key === 'from' ? 'owner' : key === 'from?' ? 'owner?' : key, op,
  Array.isArray(value) ? resourceScope(value) : value,
]);
export function entryResources(e, b) {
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
export function startBuildings(e, b) {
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
export const contexts = new Map();
export function contextBuild(chain) {
  const key = chain.join(' ');
  if (!contexts.has(key)) {
    let b = valid;
    for (const id of chain) b = scoutWith(b, id);
    contexts.set(key, b);
  }
  return contexts.get(key);
}
export function adopt(b, id) {
  if (selected(b, entries[id].kind).includes(id)) return b;
  const choices = {...b, technologies:[], traditions:[], buildings:{}};
  // Problems the saved build already has are the player's to fix, not part of what the entry needs.
  const known = new Set(Rules.check(choices).errors);
  const cleared = {...choices, ethics:[], authority:'', origin:'', civics:[]};
  const found = Possible.complete(choices, id, known) || Possible.complete(cleared, id, known) || Possible.complete({...cleared, species:''}, id, known);
  return found && {...found, technologies:b.technologies, traditions:b.traditions, buildings:b.buildings};
}
export function scoutWith(b, id) {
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
export const addedChoices = (b, from = valid) => empire.flatMap(kind => selected(b, kind).filter(id => !selected(from, kind).includes(id)));
export function contextNote(b, self = '') {
  if (b === valid) return '';
  const added = addedChoices(b).filter(id => id !== self);
  return added.length ? `<small class="context-note">Shown for an empire with ${added.map(ref).join(', ')}</small>` : '';
}
export const contextOf = anchor => anchor?.closest('[data-context]')?.dataset.context.split(' ').filter(id => entries[id]) || [];
export function authorityVariantFacts(e) {
  const how = e.ascension ? `<p>${ascensionHow(e)}</p>` : '';
  return `<p>Replaces ${ref(e.base)} when its requirements hold.</p>${how}`;
}
export function balance(net, months = 1) {
  const rows = Object.entries(net).map(([key, v]) =>
    `<tr><td>${resource(key)}</td><td>${amount(v * months)}</td></tr>`
  ).join('');
  return rows
    ? `<table><thead><tr><th>Resource</th><th>${months === 1 ? 'Monthly' : `${months} mo`}</th></tr></thead><tbody>${rows}</tbody></table>`
    : '<p class="inspector-hint">Add jobs or buildings to see monthly output.</p>';
}
export function changes(net, baseline) {
  return [...new Set([...Object.keys(net), ...Object.keys(baseline)])].flatMap(key => {
    const delta = (net[key]||0) - (baseline[key]||0);
    return Math.abs(delta) > 1e-8 ? [`${resource(key)} ${amount(delta)}`] : [];
  }).join(', ');
}
export function planetChanges(rows, baseRows) {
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
export const jobChanges = (row, base) => [changes(row.net, base?.net || {}), planetChanges([row], base ? [base] : [])].filter(Boolean).join(', ');
export function contributions() {
  return valid.civics.map(id => {
    if (build.disabled.includes(id)) return `<p>${ref(id)}: Off on this planet.</p>`;
    const without = Economy.calculate({...valid, civics:valid.civics.filter(other => other !== id)});
    const diff = [changes(economy.net, without.net), planetChanges(economy.jobs, without.jobs)].filter(Boolean).join(', ');
    return `<p>${ref(id)}: ${diff || 'No modeled net change at this staffing level.'}</p>`;
  }).join('');
}
export function projectionHTML() {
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
