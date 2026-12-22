const exports = {"rules": "Rules", "economy": "Economy", "connections": "Connections", "finder": "Finder", "possible": "Possible", "saves": "Saves", "governments": "Governments", "views": "Views", "traditions": "Traditions", "keywords": "KeywordGuide", "richtext": "RichText", "wiki": "Wiki", "wiki-catalog": "WikiCatalog", "wiki-traditions": "WikiTraditions", "wiki-kinds": "WikiKinds", "wiki-search": "WikiSearch", "wiki-entry": "WikiEntry"};
'use strict';

import { test } from 'node:test';
import assert from 'node:assert/strict';

for (const file of ['data', 'glossary', 'keywords', 'rules', 'traditions', 'richtext', 'wiki-catalog', 'wiki-traditions', 'wiki-kinds']) {
  if (exports[file]) { const m = await import(`./${file}.js`); globalThis[exports[file]] = m[exports[file]]; }
  else await import(`./${file}.js`);
}

test('a resource column counts the unconditional blocks, not the ones only some empires get', () => {
  const script = [['resources', '=', [
    ['produces', '=', [['unity', '=', '3']]],
    ['produces', '=', [['trigger', '=', [['is_megacorp', '=', 'yes']]], ['trade', '=', '2']]],
    ['upkeep', '=', [['trigger', '=', []], ['energy', '=', '1'], ['multiplier', '=', 'value:size']]],
  ]]];
  assert.deepEqual(WikiKinds.amounts(script, 'produces'), [['unity', 3]]);
  // With no unconditional block, the first conditional one stands for the side.
  assert.deepEqual(WikiKinds.amounts(script, 'upkeep'), [['energy', 1]]);
});

test('a policy lists the ethics its options require and rule out, not those its AI weighs', () => {
  const script = [['option', '=', [
    ['valid', '=', [['NOR', '=', [['has_ethic', '=', 'ethic_pacifist']]]]],
    ['potential', '=', [['is_xenophile', '=', 'yes'], ['is_gestalt', '=', 'no']]],
    ['ai_weight', '=', [['modifier', '=', [['has_ethic', '=', 'ethic_militarist']]]]],
  ]]];
  assert.deepEqual(WikiKinds.ethics(script), [
    ['ethic_pacifist', false], ['ethic_xenophile', true], ['ethic_gestalt_consciousness', false],
  ]);
});

test('a tradition tree shows the swap of the chosen type and offers only the types that differ', () => {
  const tree = Traditions.tree('tradition_aptitude');
  const id = 'tr_aptitude_the_empire_needs_you';
  assert.equal(DATA.entries[WikiTraditions.shown(id, 'standard')].name, 'The Empire Needs You!');
  assert.equal(DATA.entries[WikiTraditions.shown(id, 'hive')].name, 'Rise from the Crowd');
  assert.deepEqual(WikiTraditions.types(tree).map(([type]) => type), ['standard', 'hive', 'machine']);
  assert.deepEqual(WikiTraditions.types(Traditions.tree('tradition_adaptability')), []);
});
