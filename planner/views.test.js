'use strict';

import { test } from 'node:test';
import assert from 'node:assert/strict';

await import('./data.js');
await import('./glossary.js');
await import('./scripts.js');
const { Rules } = await import('./rules.js');
globalThis.Rules = Rules;
const { Economy } = await import('./economy.js');
globalThis.Economy = Economy;
const { Connections } = await import('./connections.js');
globalThis.Connections = Connections;
const { Views } = await import('./views.js');
globalThis.Views = Views;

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

const unlocked = (build, kind) => new Map(Views.unlocks(build).groups.find(group => group.kind === kind)?.items
  .map(item => [item.id, item.from]));

// common/pop_jobs: Superstitious Beliefs swaps the Bureaucrat; Divine Council and Harmonious Hierarchy
// each make the Politician a Sacred Noble.
test('a swapped job the empire works is listed with the picks that swap it', () => {
  assert.deepEqual([...unlocked(machine, 'variant')], [
    ['politician--sacred_noble', ['civic_divine_council', 'civic_harmonious_hierarchy']],
    ['bureaucrat--superstitious_beliefs_priest', ['civic_superstitious_beliefs']],
  ]);
});

// common/governments/civics/EaC_civics.txt: Machine Spirit adds machine_spirit_techno_priest jobs,
// and the job is gated on has_valid_civic = civic_machine_cult_machine.
test('a job a civic adds is listed with that civic', () => {
  assert.deepEqual([...unlocked(machine, 'job')], [['machine_spirit_techno_priest', ['civic_machine_cult_machine']]]);
});

test('a pick unlocks only what the build could not have without it', () => {
  assert.equal(unlocked(organic, 'technology').size, 0);
  assert.deepEqual(unlocked(machine, 'edict').get('veneration_of_saints'), ['ethic_fanatic_spiritualist']);
  // The capital is open to this empire whatever it picks.
  assert.equal(unlocked(machine, 'building').has('building_imperial_capital'), false);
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

// One tally counts conflicts, unverifiable requirements and the ethic shortfall that the
// nav, sidebar, Review and Compare share. The ethic shortfall is not a conflict.
test('a tally keeps the ethic shortfall out of the conflict count', () => {
  // A dry climate leaves the homeworld's class open.
  const raw = Rules.check({...organic, climate: 'dry'}, true);
  const {conflicts, unknown, short} = Views.tally(raw);
  assert.deepEqual(conflicts, ['Agrarian Idyll requires Pacifist or Fanatic Pacifist.']);
  assert.deepEqual(unknown, ['Agrarian Idyll requires not a volcanic homeworld.']);
  assert.equal(short, 1);
});

test('a wet climate rules out a volcanic homeworld', () => {
  assert.deepEqual(Views.tally(Rules.check(organic, true)).unknown, []);
});

test('a settled pick leaves a nomadic need unmet, unless the asked origin replaces it', () => {
  const nomadic = (id, picks) => Rules.requirements(id, {...fresh, ...picks})
    .flatMap(s => s.tree.items ?? [s.tree]).find(t => t.key === 'is_nomadic').holds;
  assert.equal(nomadic('civic_caravan_masters', {origin: 'origin_lithoid'}), false);
  assert.equal(nomadic('origin_sacred_path', {origin: 'origin_lithoid'}), true);
});

test('an origin only an event hands out is not offered', () => {
  // Under One Rule is picked as one origin; the game swaps in the others after its events.
  assert.equal(Rules.offered('origin_legendary_leader'), true);
  assert.equal(Rules.offered('origin_legendary_leader_death'), false);
  assert.equal(Rules.offered('origin_legendary_leader_imperial'), false);
  // Corporate only forbids primitive countries.
  assert.equal(Rules.offered('auth_corporate'), true);
});

// Replacing the draft clears the Ethics red state so a blank New or Load draft starts neutral.
test('a new draft clears the Ethics red state of the earlier draft', () => {
  assert.equal(Views.ethicsSeen(false, 'review'), false);
  const seen = Views.ethicsSeen(false, 'ethics');
  assert.equal(seen, true);
  const replaced = Views.ethicsSeen(seen, '', true);
  assert.equal(replaced, false);
  const check = Views.deferEthics(Rules.check(fresh, true), {seen: replaced, ethicsCount: 0});
  assert.equal(check.ethicsTodo, 3);
  assert.deepEqual(check.errors, []);
  assert.deepEqual(Views.ethicsTone(check, {seen: replaced}), {points: 'note', authority: 'note'});
});

// Blockers that name the same requirement differ only by the species they rule out.
test('a pick that requires a species is said once, however many classes it rules out', () => {
  const result = Views.speciesConflicts([
    'Machine Spirit requires a Machine species, which conflicts with Lithoid.',
    'Machine Spirit requires a Machine species, which conflicts with Humanoid.',
    'Corporate Thinktank requires a Necroid species, which conflicts with Humanoid.',
    'Mammalian species conflicts with Machine Spirit.',
  ]);
  assert.deepEqual(result, [
    'Machine Spirit requires a Machine species.',
    'Corporate Thinktank requires a Necroid species.',
  ]);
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

// docs/design/planner-screens/results.md: the mock empire.
const vaskari = {
  ...organic,
  species: 'AVI',
  ethics: ['ethic_fanatic_spiritualist', 'ethic_pacifist'],
  authority: 'auth_oligarchic',
  origin: 'origin_default',
  civics: ['civic_divine_council', 'civic_hyperspace_specialty', 'civic_byzantine_bureaucracy'],
  traits: [],
};
const rowOf = (result, find) => result.rows.find(find);
const priestUnity = row => row.job === 'bureaucrat--priest' && row.stat === 'unity';

test('a job effect runs from the value without the picks to the value with them', () => {
  const row = rowOf(Views.effects(vaskari), priestUnity);
  assert.deepEqual([row.without, row.value], [3, 5.4]);
  assert.deepEqual(row.lines.filter(line => line.pick).map(line => line.pick),
    ['civic_byzantine_bureaucracy', 'civic_divine_council', 'ethic_fanatic_spiritualist']);
});

// common/traits: Very Strong gives +15% Soldier efficiency and +5% to Clerks. A Soldier holds 4 naval
// capacity and a Clerk makes 3.0315 trade.
test('the efficiency a trait gives a job scales every amount of that job', () => {
  const {rows} = Views.effects({...organic, species: 'HUM', civics: [], traits: ['trait_very_strong']});
  const amounts = (job, stat) => { const row = rows.find(item => item.base === job && item.stat === stat); return [row.without, row.value]; };
  assert.deepEqual(amounts('soldier', 'country_naval_cap_add'), [4, 4.6]);
  assert.deepEqual(amounts('clerk', 'trade').map(value => Number(value.toFixed(2))), [3.03, 3.18]);
});

test('jobs a pick adds per pop belong to the job they add', () => {
  const build = {...organic, ethics: ['ethic_materialist', 'ethic_egalitarian'], civics: ['civic_research_cooperatives']};
  const engineer = Views.jobGroups(build, Views.effects(build).rows).find(group => group.base === 'engineer');
  assert.deepEqual(engineer.slots.map(row => [row.stat, row.value]), [['job_engineer_per_pop', 0.05]]);
  assert.deepEqual(engineer.picks, ['civic_research_cooperatives']);
});

// common/traits: Psychological Infertility lowers growth by 30% while the empire is at war.
test('a growth penalty that only war brings is conditional', () => {
  const trait = 'trait_humanoid_psychological_infertility';
  const {rows, apart} = Views.effects({...organic, species: 'HUM', traits: [trait]});
  assert.equal(rows.some(row => row.picks.includes(trait)), false);
  assert.deepEqual(apart.filter(item => item.id === trait).map(item => [item.stat, item.value]), [['logistic_growth_mult', -0.3]]);
});

test('percentages that add up to nothing keep the number, marked as cancelled', () => {
  const row = rowOf(Views.effects(vaskari), item => item.stat === 'all_technology_research_speed'
    || item.stat === 'physics_technology_research_speed' || /physics.*speed|speed.*physics/.test(item.stat));
  assert.deepEqual([Math.abs(row.value), row.cancelled], [0, true]);
});

test('a species trait is a source of its own', () => {
  const result = Views.effects({...vaskari, traits: ['trait_intelligent']});
  assert.ok(result.picks.includes('trait_intelligent'));
  assert.ok(result.rows.some(row => row.picks.includes('trait_intelligent')));
});

test('results that several picks share come before the groups', () => {
  const {shared, groups} = Views.effectGroups([...Views.effects(vaskari).rows]);
  assert.ok(shared.some(priestUnity));
  assert.equal(groups.some(group => group.rows.some(priestUnity)), false);
});

test('a number a pick moves against the player is held back, and a lower upkeep is good', () => {
  const effects = Views.effects(vaskari);
  const {good, held} = Views.summary(effects.rows);
  const stats = items => items.flatMap(item => item.rows.map(row => `${row.job || ''}:${row.side || ''}:${row.stat}`));
  // Fanatic Spiritualist makes Priests use more Consumer Goods and pops eat less Food.
  assert.ok(stats(held).includes('bureaucrat--priest:upkeep:consumer_goods'));
  assert.equal(stats(good).includes('bureaucrat--priest:upkeep:consumer_goods'), false);
  assert.ok(good.some(item => item.rows.some(row => /food.*upkeep|upkeep.*food/.test(row.stat) && row.value < 0)));
  // Political power moves weight between strata, so it is neither.
  assert.equal([...stats(good), ...stats(held)].some(stat => stat.includes('political_power')), false);
});

test('a policy option the picks close is listed with the pick that closes it', () => {
  const {closed} = Views.policies(vaskari);
  const war = closed.find(option => option.option === 'unrestricted_wars');
  assert.deepEqual(war.from, ['ethic_pacifist']);
  assert.equal(closed.length, 5);
});

test('a starting building names the pick that brings it', () => {
  const temple = Views.startBuildings(vaskari).find(item => item.id === 'building_temple');
  assert.deepEqual(temple.from, ['ethic_fanatic_spiritualist']);
});

test('research odds give the factor the picks put on a technology and the pick behind it', () => {
  const psionic = Views.researchOdds(vaskari, SCRIPTS).find(row => row.id === 'tech_psionic_theory');
  assert.deepEqual([psionic.factor, psionic.from], [4, ['ethic_fanatic_spiritualist']]);
});

test('research odds leave out a technology whose prerequisites the empire cannot have', () => {
  const ids = Views.researchOdds(machine, SCRIPTS).map(row => row.id);
  assert.equal(ids.includes('tech_synthetic_workers'), false);
});

const build = picks => ({...fresh, origin: 'origin_default', authority: 'auth_democratic', ...picks});

// common/inline_scripts/jobs/job_enforcer.txt: an Enforcer takes 25 Crime, raises 1 Defense Army
// and, with EaC's additional modifiers, gives 1.2 Stability. An Educator takes 20 and raises 0.5.
test('a job a pick turns into another is compared with the job it replaces', () => {
  const {rows} = Views.effects(build({ethics: ['ethic_egalitarian'], civics: ['civic_civil_education']}));
  const changed = Object.fromEntries(rows.filter(row => row.job === 'enforcer--educator' && row.side === 'local')
    .map(row => [row.stat, [row.without, row.value, row.benefit]]));
  assert.deepEqual(changed.planet_crime_add, [-25, -20, -1]);
  assert.deepEqual(changed.planet_defense_armies_add, [1, 0.5, -1]);
  assert.deepEqual(changed.planet_stability_add, [1.2, 0, -1]);
});

const closedBy = (picks, policy, option) => Views.policies(build(picks)).closed
  .find(entry => entry.policy === policy && entry.option === option)?.from;

// common/policies: Covert Only asks for neither Fanatic Xenophobe nor Fanatic Purifiers.
test('an option two picks each close names those two alone', () => {
  const from = closedBy({ethics: ['ethic_fanatic_xenophobe', 'ethic_militarist'], authority: 'auth_dictatorial',
    civics: ['civic_fanatic_purifiers']}, 'policy_enlightenment', 'enlightenment_covert_only');
  assert.deepEqual(from, ['ethic_fanatic_xenophobe', 'civic_fanatic_purifiers']);
});

// common/policies: purge_not_allowed is listed for a hive and asks for NOT gestalt.
test('an option a gestalt empire finds greyed out is closed by the gestalt', () => {
  const from = closedBy({ethics: ['ethic_gestalt_consciousness'], authority: 'auth_hive_mind'}, 'policy_purge', 'purge_not_allowed');
  assert.deepEqual(from, ['ethic_gestalt_consciousness']);
});

// common/technology: these ask for is_spiritualist, or else an ascension perk taken in play.
test('a technology only the picks open for certain is unlocked by them', () => {
  const found = unlocked(build({ethics: ['ethic_fanatic_spiritualist']}), 'technology');
  assert.deepEqual(found.get('tech_holographic_rituals'), ['ethic_fanatic_spiritualist']);
});

test('what a pick takes is its drawback text, its stated losses, and what a named modifier lists', () => {
  const lines = Views.drawbackLines(
    ['Gains Unity\nCannot access the ⟦?Galactic Market⟧\nSubjects cannot have these terms:\nDo not join wars\n\nStarts with a ship'],
    ['- Homeworld: ⟦concept:doom|Doom⟧ Planetary Modifier'],
    () => '- This planet will EXPLODE\n\nA tale of the planet.');
  assert.deepEqual(lines, [
    {text: '- Homeworld: ⟦concept:doom|Doom⟧ Planetary Modifier', detail: ['- This planet will EXPLODE']},
    {text: 'Cannot access the ⟦?Galactic Market⟧', detail: []},
    {text: 'Subjects cannot have these terms:', detail: []},
    {text: 'Do not join wars', detail: []},
  ]);
});

// common/governments/civics: Franchising heads its forbidden terms with a bullet, and a next
// bullet lists what it gives. Gestalt Consciousness notes that it skips the tutorial.
test('a list of losses ends at the next bullet, and a note about the tutorial is left out', () => {
  const lines = Views.drawbackLines(
    ['Disables Tutorial\n- Subjects cannot have these terms:\nLimited Diplomacy\n- Available Holdings:\nHeadquarters'], []);
  assert.deepEqual(lines.map(line => line.text), ['- Subjects cannot have these terms:', 'Limited Diplomacy']);
});

// EaC_civics, 00_origins and 03_corporate_civics give these four; the game's names say which way
// each cuts. A specimen's "selling cost" is what the empire is paid for it.
test('disapproval, conversion time, rift failure and a selling price are read the right way round', () => {
  assert.deepEqual(['faction_demands_unmet_mult', 'specialist_subject_conversion_time_mult',
    'country_astral_rift_fail_mult', 'country_specimen_selling_cost_mult'].map(stat => Views.goodness(stat, 1)),
  [-1, -1, -1, 1]);
});

// Orbital Habitat is the game's name for pc_habitat. No game text names a country flag.
test('a condition the game has no name for is told apart from a named one', () => {
  const guessed = trigger => { const before = Rules.guesses(); Economy.describe(trigger, organic); return Rules.guesses() > before; };
  assert.equal(guessed([['is_planet_class', '=', 'pc_habitat']]), false);
  assert.equal(guessed([['has_country_flag', '=', 'mutation_evo_pred']]), true);
});
