import test from 'node:test';
import assert from 'node:assert/strict';
await import('./data.js');
await import('./glossary.js');
const { KeywordGuide } = await import('./keywords.js');
globalThis.KeywordGuide = KeywordGuide;
const { RichText } = await import('./richtext.js');
globalThis.RichText = RichText;
const { Rules } = await import('./rules.js');
globalThis.Rules = Rules;
const { WikiEntry } = await import('./wiki-entry.js');
globalThis.WikiEntry = WikiEntry;

const entries = {...DATA.entries};
for (const [id, term] of Object.entries(GLOSSARY.terms)) entries[id] = {...term, id, script: []};
RichText.init({entries, aliases: GLOSSARY.aliases});

// The words a player reads, one space between pieces.
const words = html => html.replace(/<[^>]*>/g, ' ').replaceAll('&#39;', "'").replace(/\s+/g, ' ').trim();

test('a civic lists what it changes on each job, with the unit of the output', () => {
  const page = words(WikiEntry.page('civic_technocracy'));
  assert.match(page, /Physicist \+1 Unity per 100 Pops/);
  assert.match(page, /Politician Becomes Science Director -1 Unity , \+1 Physics Research , \+1 Society Research , \+1 Engineering Research per 100 Pops/);
});

test('a flat planet effect on a job carries no per-Pops unit', () => {
  const page = words(WikiEntry.page('civic_agrarian_idyll'));
  assert.match(page, /Farmer \+1 Unity per 100 Pops \+200 Amenities (?!per 100 Pops)/);
});

test('conflicting entries are listed by name, and an entry without any has no section', () => {
  const page = words(WikiEntry.page('civic_technocracy'));
  assert.match(page, /Can't be taken with .*Cyber Democracy .*War Lord/);
  assert.doesNotMatch(words(WikiEntry.page('civic_distinguished_admiralty')), /Can't be taken with/);
});

test('a council position shows the council icon, the position and its class badges', () => {
  const html = WikiEntry.page('civic_corvee_system');
  assert.match(html, /class="councilor-head"><img src="icons\/icon_council\.webp" alt=""><div><p class="effect-heading">Council Position:<\/p>\s*<p class="councilor-name"><b>Employment Commissioner<\/b><\/p>/);
  assert.match(html, /class="councilor-classes">Available for: <span><img src="icons\/leaders\/commander\.webp" alt="">Commander<\/span><\/p>/);
});

test('the line under the title names the type, the kind and the source', () => {
  assert.match(words(WikiEntry.page('civic_technocracy')), /^Technocracy Standard and corporate civic from Ethics and Civics Classic /);
  assert.match(words(WikiEntry.page('tr_adaptability_adopt')), /Tradition from the base game /);
});

test('an entry all four kinds can take says Any-type and an ethic names its types', () => {
  assert.match(words(WikiEntry.page('origin_default')), /^Prosperous Unification Any-type origin from the base game /);
  assert.match(words(WikiEntry.page('ethic_materialist')), /^Materialist Any-type ethic from Ethics and Civics Classic /);
  assert.match(words(WikiEntry.page('ethic_fanatic_materialist')), /^Fanatic Materialist Standard and corporate ethic from Ethics and Civics Classic /);
});

test('a job tip shows its base output, not the amounts some empires add', () => {
  const tip = words(WikiEntry.tip('politician'));
  assert.match(tip, /Produces, per 100 Pops Unity : \+5 Upkeep/);
  assert.doesNotMatch(tip, /Trade/);
});

test('the installed data words each requirement of an entry once, with type-implied lines marked', () => {
  const lines = id => Rules.lines(id).map(line => [RichText.plain(line.text), Boolean(line.implied)]);
  assert.deepEqual(lines('civic_technocracy'), [
    ['Not Gestalt Consciousness', true],
    ['Materialist or Fanatic Materialist', false],
    ['Does NOT already have an Advanced Government', false],
  ]);
});
