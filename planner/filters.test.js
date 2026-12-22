import { test } from 'node:test';
import assert from 'node:assert/strict';

await import('./data.js');
await import('./glossary.js');
const { Connections } = await import('./connections.js');
const { Finder } = await import('./finder.js');
const { Rules } = await import('./rules.js');
const { Economy } = await import('./economy.js');
const { Filters, positiveEthics } = await import('./filters.js');

// The app's entries: the generated ones and the glossary's, which name the resources.
const entries = {...DATA.entries};
for (const [id, term] of Object.entries(GLOSSARY.terms)) entries[id] = {...term, id, script:[]};
const blank = {name:'', species:'', ethics:[], authority:'', origin:'', civics:[], jobs:{}, buildings:{}, technologies:[], traditions:[], climate:'wet', resort:false, disabled:[]};
const aliases = Economy.aliases();
const options = Object.values(entries).filter(e => e.kind === 'civic');
const finder = Finder(DATA, Connections(DATA));
const filters = Filters({
  kind: 'civic', options, entries, finder,
  modifierGroups: DATA.modifierGroups, modifierNames: DATA.modifierNames, topicIcons: DATA.topicIcons,
  canonical: id => aliases.get(id)?.job || id, excluded: () => false,
  needs: id => positiveEthics(Rules.requirements(id, blank)),
});
const chip = (key, verb = 'affects') => ({key, verb});
const meeting = (key, verb) => filters.meeting([chip(key, verb)]);

test('raises a resource leaves out a civic that only costs it or needs what the empire lacks', () => {
  const empire = {...blank, species:'MAM', ethics:['ethic_fanatic_militarist','ethic_authoritarian'], authority:'auth_oligarchic', origin:'origin_default'};
  const raises = resource => filters.meeting([chip(`resource:${resource}`, 'raises')], false, (id, fact) => finder.applies(fact, {...empire, civics:[id]}));
  // Catalytic Processing pays food; Memorialists raise energy only for an Industrialist.
  assert.ok(!raises('food').has('civic_catalytic_processing'));
  assert.ok(raises('food').has('civic_anglers'));
  assert.ok(!raises('energy').has('civic_memorialist'));
});

test('cheaper upkeep of a resource is not more of it', () => {
  // Anglers cuts the Mineral upkeep of Artisans and gives no Minerals.
  assert.ok(!meeting('resource:minerals', 'raises').has('civic_anglers'));
  assert.ok(meeting('resource:food', 'raises').has('civic_anglers'));
});

test('a typo still finds its civic', () => {
  assert.ok(filters.text('technocrasy').ids.includes('civic_technocracy'));
});

test('a misspelt ethic finds the civics that need it', () => {
  // Death Cult needs Spiritualist and its own text never says so.
  assert.ok(filters.text('sprit').ids.includes('civic_death_cult'));
});

test('a misspelt job name still finds its filter', () => {
  assert.equal(filters.named('politican', 'jobs')[0].key, 'job:Politician');
});

test('a verb typed before a name asks for that verb', () => {
  const asked = query => filters.asked(query).slice(0, 1).map(({value, verb}) => `${value.name} ${verb}`);
  assert.deepEqual(asked('add bureaucrat'), ['Bureaucrat adds']);
  assert.deepEqual(asked('Lowers unity'), ['Unity lowers']);
  // A resource has no "boosts": the word stands for "raises".
  assert.deepEqual(asked('boost unity'), ['Unity raises']);
});

test('a job typed by its name comes before the longer names that hold it', () => {
  assert.equal(filters.named('gladiator', 'jobs')[0].key, 'job:Gladiator');
});

test('adds lists the civics that give a job, not those that only raise what it makes', () => {
  // Evangelism: Galactic Temple gives Politicians. Enlightened Bureaucracy only improves them.
  assert.ok(meeting('job:Politician', 'adds').has('civic_evangelism'));
  assert.ok(!meeting('job:Politician', 'adds').has('civic_bureaucracy'));
  assert.ok(meeting('job:Politician', 'boosts').has('civic_bureaucracy'));
});

test('the Researchers filter covers Physicists, Biologists and Engineers', () => {
  const researchers = meeting('jobs:Researcher', 'affects');
  for (const job of ['Physicist', 'Biologist', 'Engineer']) {
    for (const id of meeting(`job:${job}`, 'affects').keys()) assert.ok(researchers.has(id), `${job} ${id}`);
  }
});

test('All lists civics that meet every filter, Any those that meet one', () => {
  const chips = [chip('job:Politician', 'adds'), chip('resource:food', 'raises')];
  // Evangelism adds Politicians and no Food; Anglers raises Food and adds no Politicians.
  const any = filters.meeting(chips, true), all = filters.meeting(chips, false);
  assert.ok(any.has('civic_evangelism') && any.has('civic_anglers'));
  assert.ok(!all.has('civic_evangelism') && !all.has('civic_anglers'));
});
