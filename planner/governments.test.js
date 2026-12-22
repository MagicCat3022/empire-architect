'use strict';

import { test } from 'node:test';
import assert from 'node:assert/strict';
await import('./data.js');
const { Rules } = await import('./rules.js');
globalThis.Rules = Rules;
const { Governments } = await import('./governments.js');
globalThis.Governments = Governments;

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

const machineBuild = build({
  species: 'MACHINE',
  ethics: ['ethic_fanatic_spiritualist', 'ethic_authoritarian', 'ethic_socialism'],
  authority: 'auth_oligarchic',
  origin: 'origin_great_mosaic',
  civics: ['civic_superstitious_beliefs', 'civic_divine_council', 'civic_harmonious_hierarchy', 'civic_machine_cult_machine'],
});

test('ascensionCards gives the machine build only its machine-valid paths with their governments', () => {
  const cards = Governments.ascensionCards(machineBuild);
  assert.deepEqual(cards.map(card => [card.path, card.choice, card.flag]), [
    ['Synthetic', 'Physical', 'synth_physical'],
    ['Synthetic', 'Virtual', 'synth_virtual'],
    ['Psionic', 'Transcendent', 'transcendent_government'],
    ['Psionic', 'Corporeal', 'corporeal_government'],
  ]);
  assert.deepEqual(cards.map(card => card.governments.map(gov => gov.id)), [
    ['gov_synth_oligarchy_physical', 'gov_great_houses'],
    ['gov_synth_oligarchy_virtual', 'gov_great_houses'],
    ['gov_shroud_transcendent_oligarchy', 'gov_great_houses'],
    ['gov_shroud_corporeal_oligarchy', 'gov_great_houses'],
  ]);
});

test('ascensionCards gives an organic democracy all nine ascension paths and their governments', () => {
  const cards = Governments.ascensionCards(build({
    species: 'MAM',
    ethics: ['ethic_materialist', 'ethic_libertarian'],
    authority: 'auth_democratic',
    origin: 'origin_prosperous_unification',
    civics: ['civic_technocracy', 'civic_agrarian_idyll', 'civic_civil_education'],
  }));
  assert.deepEqual(cards.map(card => [card.flag, card.governments.map(gov => gov.id)]), [
    ['cyber_individualist', ['gov_cyber_democracy_individualist']],
    ['cyber_collectivist', ['gov_cyber_democracy_collectivist']],
    ['synth_physical', ['gov_synth_democracy_physical']],
    ['synth_virtual', ['gov_synth_democracy_virtual']],
    ['bio_purity', ['gov_bio_democratic_phenotypical_autonomy']],
    ['bio_cloning', ['gov_bio_democratic_cordant_multiplicity']],
    ['bio_mutation', ['gov_bio_democratic_biodiverse_liberty']],
    ['transcendent_government', ['gov_shroud_transcendent_democracy']],
    ['corporeal_government', ['gov_shroud_corporeal_democracy']],
  ]);
});

test('ascensionCards reports the ruler title change', () => {
  const card = Governments.ascensionCards(machineBuild).find(item => item.flag === 'synth_physical');
  assert.deepEqual(card.rulerTitle, { from: 'Warden', to: 'Chief Precentor' });
});

test('ascensionCards carries the authority variant modifier chips', () => {
  const card = Governments.ascensionCards(machineBuild).find(item => item.flag === 'synth_physical');
  assert.equal(card.variantId, 'auth_oligarchic--auth_synth_oligarchic_physical');
  assert.deepEqual(card.modifiers, [
    { stat: 'pop_category_rulers_upkeep_mult', value: 0.15 },
    { stat: 'planet_bureaucrats_unity_produces_mult', value: 0.25 },
    { stat: 'planet_bureaucrats_upkeep_mult', value: -0.1 },
  ]);
});
