import { test } from 'node:test';
import assert from 'node:assert/strict';
import { differences, run } from './empire.js';

const RESEARCH = ['--species', 'Humanoid', '--authority', 'Oligarchic', '--ethics', 'Fanatic Materialist,Xenophile', '--civics', 'Technocracy'];
const linkOf = output => output.match(/link: (\S+)/)[1];

test('a build opened from its link keeps its picks and takes more', () => {
  const output = run(['check', '--build', linkOf(run(['check', ...RESEARCH])), '--civics', 'Ascended Meritocracy', '--drop', 'Xenophile']);
  assert.match(output, /species: Humanoid /);
  assert.match(output, /ethics: Fanatic Materialist \[ethic_fanatic_materialist\]\n/);
  assert.match(output, /civics: Technocracy .*, Ascended Meritocracy /);
});

test('a name that several civics share means the one the authority can take', () => {
  const civicsOf = authority => run(['check', '--authority', authority, '--civics', 'Patrimonial Aristocracy']).match(/civics: (.*)/)[1];
  assert.equal(civicsOf('Oligarchic'), 'Patrimonial Aristocracy [civic_aristocratic_elite]');
  assert.equal(civicsOf('Corporate'), 'Patrimonial Aristocracy [civic_aristocratic_elite_corporate]');
});

test('synergies pair a bonus to all specialists with a civic that changes a specialist job', () => {
  const output = run(['synergies', ...RESEARCH, '--civics', 'Technocracy,Ascended Meritocracy']);
  assert.match(output, /Biologist, Engineer, Physicist:\n {2}- Technocracy: Produces \+1 Unity\n {2}- Ascended Meritocracy: .*\+10%/);
});

test('options lists a pick that settles a conflict of the build first', () => {
  const output = run(['options', '--authority', 'Oligarchic', '--civics', 'Technocracy', '--kind', 'ethic']);
  assert.match(output, /ethic picks that fit:\n {2}- (?:Fanatic )?Materialist /);
});

test('the data is out of date after a mod edit, a swapped local mod, a new load order or a game update', () => {
  const data = { version: 'v4.6.2', playset: [{ name: 'Ethics and Civics Classic', id: '' }, { name: 'Gigastructures', id: '1121692237' }] };
  const [local, workshop] = data.playset.map(mod => ({ ...mod, changed: 1000 }));
  const found = (mods, version = 'v4.6.2') => differences({ version, mods }, data, 2000);
  assert.deepEqual(found([local, workshop]), []);
  assert.match(found([{ ...local, changed: 3000 }, workshop]).join(), /Ethics and Civics Classic has files that changed/);
  assert.match(found([{ ...local, name: 'My other mod' }, workshop]).join(), /My other mod is active and not in the data/);
  assert.match(found([workshop, local]).join(), /load order/);
  assert.match(found([local, workshop], 'v4.7.0').join(), /The game is v4\.7\.0/);
});
