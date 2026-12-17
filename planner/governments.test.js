'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
require('./data.js');
require('./rules.js');
require('./governments.js');

const empty = {
  ethics: [], authority: '', origin: 'origin_default', civics: [],
  technologies: [], traditions: [], buildings: {}, jobs: {},
};
const build = patch => ({ ...empty, ...patch });
const democraticAscension = [
  ['Cybernetic', 'Individualist', 'gov_cyber_democracy_individualist'],
  ['Cybernetic', 'Collectivist', 'gov_cyber_democracy_collectivist'],
  ['Synthetic', 'Physical', 'gov_synth_democracy_physical'],
  ['Synthetic', 'Virtual', 'gov_synth_democracy_virtual'],
  ['Genetic', 'Purity', 'gov_bio_democratic_phenotypical_autonomy'],
  ['Genetic', 'Cloning', 'gov_bio_democratic_cordant_multiplicity'],
  ['Genetic', 'Mutation', 'gov_bio_democratic_biodiverse_liberty'],
  ['Psionic', 'Transcendent', 'gov_shroud_transcendent_democracy'],
  ['Psionic', 'Corporeal', 'gov_shroud_corporeal_democracy'],
];
const corporateAscension = [
  ['Cybernetic', 'Individualist', 'gov_cyber_corporate_individualist'],
  ['Cybernetic', 'Collectivist', 'gov_cyber_corporate_collectivist'],
  ['Synthetic', 'Physical', 'gov_synth_corporate_physical'],
  ['Synthetic', 'Virtual', 'gov_synth_corporate_virtual'],
  ['Genetic', 'Purity', 'gov_bio_corporate_organic_syndicate'],
  ['Genetic', 'Cloning', 'gov_bio_corporate_replicatory_association'],
  ['Genetic', 'Mutation', 'gov_bio_corporate_organ_usury'],
  ['Psionic', 'Transcendent', 'gov_shroud_transcendent_corporate'],
  ['Psionic', 'Corporeal', 'gov_shroud_corporeal_corporate'],
];

function expectedAscension(results, path, choice) {
  const result = results.find(item => item.path === path && item.choice === choice);
  assert.ok(result, `no ascension entry for ${path} / ${choice}`);
  return result;
}

test('current picks the highest-weight democratic government', () => {
  const result = Governments.current(build({
    authority: 'auth_democratic',
    ethics: ['ethic_egalitarian', 'ethic_spiritualist'],
  }));
  assert.equal(result.id, 'gov_theocratic_republic');
  assert.equal(result.weight, 5);
  assert.deepEqual(result.ties, ['gov_theocratic_republic']);
});

test('current reports a tie at the top weight', () => {
  const result = Governments.current(build({ authority: 'auth_oligarchic' }));
  assert.equal(result.id, null);
  assert.equal(result.weight, 1);
  assert.deepEqual([...result.ties].sort(), ['gov_fallback', 'gov_plutocratic_oligarchy'].sort());
});

test('current reports a government gated by an unknown flag as unknown', () => {
  const result = Governments.current(build({
    authority: 'auth_machine_intelligence',
    ethics: ['ethic_gestalt_consciousness'],
    civics: ['civic_machine_assimilator'],
  }));
  assert.equal(result.id, 'gov_machine_empire');
  assert.ok(result.unknown.includes('gov_machine_assimilator'));
});

test('forAscension gives a democracy the democratic government for each ascension path', () => {
  const results = Governments.forAscension(build({
    authority: 'auth_democratic',
    ethics: ['ethic_egalitarian', 'ethic_spiritualist'],
  }));
  for (const [path, choice, id] of democraticAscension) {
    assert.equal(expectedAscension(results, path, choice).id, id, `${path} / ${choice}`);
  }
});

test('forAscension gives a megacorp the corporate government for each ascension path', () => {
  const results = Governments.forAscension(build({
    authority: 'auth_corporate',
    ethics: ['ethic_egalitarian', 'ethic_materialist'],
  }));
  for (const [path, choice, id] of corporateAscension) {
    assert.equal(expectedAscension(results, path, choice).id, id, `${path} / ${choice}`);
  }
});

test('forAscension gives a Direct Democracy the democratic ascension governments', () => {
  const results = Governments.forAscension(build({
    authority: 'auth_direct_democratic',
    ethics: ['ethic_egalitarian'],
  }));
  for (const [path, choice, id] of democraticAscension) {
    assert.equal(expectedAscension(results, path, choice).id, id, `${path} / ${choice}`);
  }
});

test('availableAscensions leaves an individual machine its Synthetic and Psionic paths', () => {
  const results = Governments.availableAscensions(build({
    species: 'MACHINE',
    authority: 'auth_oligarchic',
    ethics: ['ethic_fanatic_spiritualist', 'ethic_authoritarian'],
  }));
  assert.deepEqual(results.map(r => r.flag), [
    'synth_physical', 'synth_virtual', 'transcendent_government', 'corporeal_government',
  ]);
});

test('availableAscensions keeps every path for a regular empire', () => {
  const results = Governments.availableAscensions(build({
    species: 'MAM',
    authority: 'auth_oligarchic',
    ethics: ['ethic_fanatic_spiritualist', 'ethic_authoritarian'],
  }));
  assert.deepEqual(results.map(r => r.flag), [
    'cyber_individualist', 'cyber_collectivist',
    'synth_physical', 'synth_virtual',
    'bio_purity', 'bio_cloning', 'bio_mutation',
    'transcendent_government', 'corporeal_government',
  ]);
});

test('availableAscensions keeps a path the build origin grants', () => {
  const results = Governments.availableAscensions(build({
    species: 'MAM',
    authority: 'auth_democratic',
    ethics: ['ethic_materialist'],
    origin: 'origin_synthetic_fertility',
  }));
  assert.deepEqual(results.map(r => r.flag), ['synth_physical', 'synth_virtual']);
});
