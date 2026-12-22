import test from 'node:test';
import assert from 'node:assert/strict';
const { KeywordGuide } = await import('./keywords.js');
globalThis.KeywordGuide = KeywordGuide;
const { RichText } = await import('./richtext.js');
globalThis.RichText = RichText;

const {inline} = RichText.init({entries: {
  'resource:unity': {id: 'resource:unity', name: 'Unity', kind: 'resource', icon: 'icons/resources/unity.webp'},
}});

test('a linked resource token shows its game icon', () => {
  assert.match(inline('Researchers produce ⟦resource:unity|Unity⟧'),
    /data-value="resource:unity"><img class="resource-icon" alt="" src="icons\/resources\/unity\.webp">Unity<\/button>/);
});

test('a signed number is green for a gain and red for a cost', () => {
  assert.match(inline('+2 Research Alternatives'), /<b class="good">\+2<\/b>/);
  assert.match(inline('-1 Research Alternatives'), /<b class="bad">-1<\/b>/);
});

test('a rise in an upkeep reads as a cost', () => {
  assert.match(inline('+0.1 Pop upkeep'), /<b class="bad">\+0\.1<\/b>/);
});

test('less crime or a weaker negative cycle reads as a gain', () => {
  assert.match(inline('⟦?Crime⟧ per 100 Enforcers -5.'), /<b class="good">-5<\/b>/);
  assert.match(inline('Negative ⟦?Cycle⟧ Effects: -13%'), /<b class="good">-13%<\/b>/);
});

test('a younger leader recruitment age reads as a gain', () => {
  assert.match(inline('-15 Leader Recruitment Age'), /<b class="good">-15<\/b>/);
});

test('plain text keeps a token\'s label and drops its markup', () => {
  assert.equal(RichText.plain('Produces ⟦resource:unity|Unity⟧ near ⟦?Capital Buildings⟧'), 'Produces Unity near Capital Buildings');
});

test('a linked upkeep or usage reads by the words the link shows', () => {
  assert.match(inline('⟦MOD_POP_AMENITIES_USAGE_MULT|Pop Amenities Usage⟧: +15%'), /<b class="bad">\+15%<\/b>/);
});

test('both ends of a range read by the value they range over', () => {
  const html = inline('Robot Upkeep: Min: -15%, Max: +5%');
  assert.match(html, /<b class="good">-15%<\/b>/);
  assert.match(html, /<b class="bad">\+5%<\/b>/);
});
