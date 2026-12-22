import { check, creation, entries, everyName, marked, ref } from './state.js';
import { plural } from './dom.js';
import { Possible } from '../possible.js';
import { Rules } from '../rules.js';
import { Views } from '../views.js';

export function mark(ok) {
  if (ok===null) return '<span class="condition-mark warn" title="Requirements not verified" aria-label="Unknown">?</span>';
  return `<img class="condition-mark" src="icons/text_icons/trigger_${ok?'yes':'no'}.png" alt="${ok?'Met':'Not met'}">`;
}
export const groupText = {and:'All must be true',or:'Any of:',nor:'None of:',nand:'Not all of:'};
export const everyOk = list => list.some(x => x.ok === false) ? false : list.some(x => x.ok === null) ? null : true;
export const someOk = list => list.some(x => x.ok === true) ? true : list.some(x => x.ok === null) ? null : false;
export function conditionRows(items,context,parentOp='and') {
  if (!items.length) return '';
  // Merge redundant headers: nested same-op groups flatten, a one-child group promotes its
  // child, and adjacent NOR groups under AND (or OR groups under OR) become one group.
  const flat = [];
  const add = (node, override) => {
    if (!node) return;
    if (node.type !== 'group' || node.op === 'if') { flat.push({node, ok: override ?? node.ok}); return; }
    if (!node.items.length) return;
    if (node.items.length === 1 && !node.tip) { add(node.items[0], override ?? node.ok); return; }
    if (node.op === parentOp && override === undefined && !node.tip) { node.items.forEach(child => { add(child); }); return; }
    flat.push({node, ok: override ?? node.ok});
  };
  items.forEach(node => { add(node); });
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
        ? everyName(label.slice(0,-entry.name.length),context) + ref(entry.id) : everyName(label,context);
      // The species that rules a condition out is named only where the condition does not hold.
      if (node.conflict && ok === false) body += ` (conflicts with ${everyName(node.conflict,context)})`;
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
export function requirements(e, b) {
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
export const gameCheckKey = /^species_(?:archetype|class)$/;
export function unknownLeaves(node) {
  if (node.type === 'leaf') return node.ok === null ? [node] : [];
  if (node.op === 'if') return node.branches.flatMap(({when,then}) => [...(when?.items || []), then].flatMap(unknownLeaves));
  return node.items.flatMap(unknownLeaves);
}
export function reportBody({errors, unknown, issues}) {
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
  const note = count ? `<div class="in-game-checks"><p>Empire Architect cannot tell which species type you have. Confirm it in the game.</p>${rows(gameChecks)}</div>` : '';
  return rows(groups) + note;
}
export function addToGroup(groups, text, issues, pending) {
  const issue = issues.get(text);
  const id = issue?.id || '';
  if (!groups.has(id)) groups.set(id,new Set());
  const group = groups.get(id);
  if (issue) {
    for (const item of issue.tree.items) if (!item.ok) group.add(item);
  } else group.add({type:'leaf',text,ok:pending ? null : false});
}
// What the picks still need: whether more picks can supply all of it, and each missing ethic or
// authority with the picks that ask for it.
let needs, needsFor;
export function openNeeds() {
  if (needsFor === check) return needs;
  const by = new Map();
  const collect = (node, pick) => {
    if (node.ok !== false) return;
    if (node.type === 'leaf') {
      if (!node.invert && ['ethics', 'authority'].includes(node.key)) by.set(node.value, [...new Set([...by.get(node.value) || [], pick])]);
    } else if (node.op === 'and' || node.op === 'or') for (const item of node.items) collect(item, pick);
  };
  const conflicts = Views.tally(check).conflicts;
  if (conflicts.length) {
    for (const id of [creation.origin, creation.authority, ...creation.civics].filter(Boolean)) {
      for (const section of Rules.requirements(id, creation)) if (section.ok === false) collect(section.tree, id);
    }
  }
  needsFor = check;
  needs = {by, fillable: conflicts.length > 0 && !check.traitErrors.length && Possible.fillable(creation, new Set())};
  return needs;
}
export function report(result) {
  const {conflicts, unknown} = Views.tally(result);
  if (!conflicts.length && !unknown.length) return '';
  const summary = conflicts.length && result === check && openNeeds().fillable ? 'Still needed' : conflicts.length ? `${conflicts.length} conflict${conflicts.length===1?'':'s'}` : `${plural(unknown.length, 'requirement')} the app cannot verify`;
  return `<details class="report-box ${conflicts.length?'is-bad':'is-warn'}" ${conflicts.length?'open':''}><summary>${summary}</summary>${reportBody({...result, errors: conflicts})}</details>`;
}
export function verdict(result) {
  const {conflicts, unknown, short} = Views.tally(result);
  if (!conflicts.length && !unknown.length && !short) return `<span class="verdict">${mark(true)} Valid</span>`;
  const badges = [];
  if (short) badges.push(`<span class="verdict is-bad">${mark(false)} ${plural(short, 'more ethic point')} needed</span>`);
  if (conflicts.length) badges.push(`<span class="verdict is-bad">${mark(false)} ${conflicts.length} conflict${conflicts.length===1?'':'s'}</span>`);
  if (unknown.length) badges.push(`<span class="verdict is-warn">${mark(null)} ${plural(unknown.length, 'requirement')} to verify</span>`);
  return `<div class="verdicts">${badges.join('')}</div><details class="report-box"><summary>Details</summary>${reportBody({...result, errors: conflicts})}</details>`;
}
