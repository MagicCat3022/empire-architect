// What the panel says about a tradition: its tree, its slot and its variants.
import { button, drawer } from './dom.js';
import { entries, escape, ref, valid } from './state.js';
import { Rules } from '../rules.js';
import { Traditions } from '../traditions.js';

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
export function traditionFacts(e) {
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
export function traditionVariantsDrawer(e) {
  if (e.kind !== 'tradition' || !e.swaps?.length) return '';
  const found = Traditions.variants(e.id, valid);
  return drawer(`Variants (${e.swaps.length})`, e.swaps.map(v => {
    const note = variantCondition(v);
    return `<div class="tree-variant-row">${ref(v)}${v === found.active ? ' <small class="tree-applies">Applies to your empire</small>' : ''}${note ? `<small>${escape(note)}</small>` : ''}</div>`;
  }).join(''));
}
export const shownTradition = id => Traditions.variants(id, valid).active || id;
