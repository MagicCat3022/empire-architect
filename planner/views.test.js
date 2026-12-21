'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');

require('./data.js');
require('./glossary.js');
require('./rules.js');
require('./economy.js');
require('./connections.js');
require('./views.js');

const machine = {
  name: 'Syn',
  species: 'MACHINE',
  ethics: ['ethic_fanatic_spiritualist', 'ethic_authoritarian', 'ethic_socialism'],
  authority: 'auth_oligarchic',
  origin: 'origin_great_mosaic',
  civics: ['civic_superstitious_beliefs', 'civic_divine_council', 'civic_harmonious_hierarchy', 'civic_machine_cult_machine'],
  jobs: {}, buildings: {}, technologies: [], traditions: [], months: 12, climate: 'wet', resort: false, disabled: [],
};

const organic = {
  name: 'Automatic',
  species: '',
  ethics: ['ethic_materialist', 'ethic_egalitarian'],
  authority: 'auth_democratic',
  origin: 'origin_default',
  civics: ['civic_technocracy', 'civic_agrarian_idyll', 'civic_civil_education'],
  jobs: {}, buildings: {}, technologies: [], traditions: [], months: 12, climate: 'wet', resort: false, disabled: [],
};

const groupOf = (result, kind) => result.groups.find(group => group.kind === kind);
const baseOf = (result, base) => groupOf(result, 'variant')?.bases.find(entry => entry.base === base);

// pop_jobs: bureaucrat swaps superstitious_beliefs_priest at weight 400; politician swaps
// sacred_noble (weight 20, earlier in script) and superstitious_beliefs_high_priest (weight 20,
// later in script), so the higher weight wins and a tie keeps script order.
test('user machine build works Spirit Medium for Bureaucrat and Sacred Noble for Politician', () => {
  const result = Views.unlocks(machine);
  const bases = groupOf(result, 'variant').bases;
  assert.deepEqual(bases.map(entry => entry.base), ['bureaucrat', 'politician']);
  const bureaucrat = baseOf(result, 'bureaucrat');
  assert.equal(bureaucrat.active, 'bureaucrat--superstitious_beliefs_priest');
  assert.deepEqual(bureaucrat.activeFrom, ['civic_superstitious_beliefs']);
  const politician = baseOf(result, 'politician');
  assert.equal(politician.active, 'politician--sacred_noble');
  assert.deepEqual(politician.activeFrom, ['civic_divine_council', 'civic_harmonious_hierarchy']);
  const superseded = politician.items.filter(item => item.id !== politician.active);
  assert.deepEqual(superseded.map(item => item.id), [
    'politician--superstitious_beliefs_high_priest',
    'politician--high_priest',
    'politician--high_techno_priest',
    'politician--noble',
  ]);
  assert.deepEqual(superseded.map(item => item.status), ['eligible', 'eligible', 'eligible', 'eligible']);
  assert.deepEqual(superseded.map(item => item.from), [
    ['civic_superstitious_beliefs'],
    ['civic_divine_council'],
    ['civic_divine_council', 'civic_machine_cult_machine'],
    ['civic_harmonious_hierarchy'],
  ]);
});

// common/governments/civics/EaC_civics.txt: Machine Spirit adds machine_spirit_techno_priest jobs,
// and the job is gated on has_valid_civic = civic_machine_cult_machine.
test('user machine build adds Techno Priest from Machine Spirit', () => {
  const result = Views.unlocks(machine);
  assert.deepEqual(groupOf(result, 'job').items, [
    { id: 'machine_spirit_techno_priest', from: ['civic_machine_cult_machine'] },
  ]);
});

// common/pop_jobs/ethic_rebuild_jobs.txt: techno_priest produces 0.5 unity and 0.5 engineering
// research under theocracy; EaC_civics.txt: Machine Spirit gives 0.03 jobs per pop.
test('user machine build shares Divine Council output on Techno Priest', () => {
  const { pairs } = Views.sharedEffects(machine);
  const pair = pairs.find(entry => entry.key === 'machine_spirit_techno_priest');
  assert.ok(pair);
  assert.deepEqual(pair.civics, ['civic_divine_council', 'civic_machine_cult_machine']);
  assert.deepEqual(pair.effects, [
    {
      civic: 'civic_divine_council',
      parts: [
        { kind: 'produces', key: 'unity', value: 0.5 },
        { kind: 'produces', key: 'engineering_research', value: 0.5 },
      ],
    },
    { civic: 'civic_machine_cult_machine', parts: [{ kind: 'per_pop', value: 0.03 }] },
  ]);
});

// Bureaucrat works Spirit Medium, so Superstitious Beliefs keeps its +0.2 stability and Divine
// Council keeps only the +1 unity theocracy bonus; Techno Priest-only and false relations stay out.
test('shared effects keep only relations whose trigger holds', () => {
  const { pairs } = Views.sharedEffects(machine);
  const pair = pairs.find(entry => entry.key === 'bureaucrat');
  assert.ok(pair);
  assert.deepEqual(pair.effects, [
    {
      civic: 'civic_superstitious_beliefs',
      parts: [{ kind: 'stat', scope: 'planet', key: 'planet_stability_add', value: 0.2 }],
    },
    { civic: 'civic_divine_council', parts: [{ kind: 'produces', key: 'unity', value: 1 }] },
  ]);
});

// Technocracy makes Politician the Science Director and Civil Education swaps the Enforcer and
// Telepath variants; the machine build's Spirit Medium and Sacred Noble swaps are absent.
test('organic default build works a different variant set', () => {
  const result = Views.unlocks(organic);
  const bases = groupOf(result, 'variant').bases;
  assert.deepEqual(bases.map(entry => entry.base), [
    'dystopian_enforcer', 'enforcer', 'politician', 'dystopian_telepath', 'telepath',
  ]);
  const politician = baseOf(result, 'politician');
  assert.equal(politician.active, 'politician--head_researcher');
  assert.deepEqual(politician.activeFrom, ['civic_technocracy']);
  assert.equal(bases.some(entry => entry.base === 'bureaucrat'), false);
});

const fresh = {
  name: 'New Empire',
  species: '',
  ethics: [],
  authority: '',
  origin: '',
  civics: [],
  jobs: {},
  buildings: {},
  technologies: [],
  traditions: [],
  months: 12,
  climate: 'wet',
  resort: false,
  disabled: [],
};

// Unspent ethic points stay a neutral to-do, and a missing authority a neutral note, until the
// Ethics step has been opened.
test('a new empire shows unspent ethic points and a missing authority as neutral notes', () => {
  const raw = Rules.check(fresh, true);
  const check = Views.deferEthics(raw, {seen: false, ethicsCount: 0});
  assert.equal(check.ethicsTodo, 3);
  assert.deepEqual(check.errors, []);
  assert.equal(raw.ethicsTodo, undefined);
  assert.deepEqual(raw.errors, [raw.ethicsText]);
  assert.deepEqual(Views.ethicsTone(check, {seen: false}), {points: 'note', authority: 'note'});
});

test('opening the Ethics step turns unspent ethic points and a missing authority red', () => {
  const raw = Rules.check(fresh, true);
  const check = Views.deferEthics(raw, {seen: true, ethicsCount: 0});
  assert.equal(check.ethicsTodo, undefined);
  assert.deepEqual(check.errors, [raw.ethicsText]);
  assert.deepEqual(Views.ethicsTone(check, {seen: true}), {points: 'bad', authority: 'bad'});
});

test('a picked ethic keeps unspent ethic points red before the Ethics step is opened', () => {
  const raw = Rules.check({...fresh, ethics: ['ethic_authoritarian']}, true);
  const check = Views.deferEthics(raw, {seen: false, ethicsCount: 1});
  assert.equal(check.ethicsTodo, undefined);
  assert.deepEqual(check.errors, [raw.ethicsText]);
  assert.deepEqual(Views.ethicsTone(check, {seen: false}), {points: 'bad', authority: 'note'});
});

// Compare hides the saved entry the draft is saved to when it still matches the draft. Copies
// with another id or changed content stay in the list.
test('Compare hides a saved copy that matches the current empire', () => {
  const current = {...fresh, name: 'Syn', savedId: 'id-current'};
  const saved = [
    {...current},
    {...current, name: 'Syn changed'},
    {...current, savedId: 'id-copy'},
    {...fresh, name: 'Other', savedId: 'id-other'},
  ];
  const rows = Views.compareRows(current, saved);
  assert.deepEqual(rows.map(([build]) => build.name), ['Syn changed', 'Syn', 'Other']);
  assert.deepEqual(rows.map(([, index]) => index), [1, 2, 3]);
  assert.equal(saved.length, 4);
});
