'use strict';

import { test } from 'node:test';
import assert from 'node:assert/strict';

// Relevant excerpts from common/pop_jobs, inline_scripts/output/foundry_output,
// economic_categories and static_modifiers/24_static_modifiers_jobs.txt.
const eq = (key, value) => [key, '=', value];
const block = (key, ...entries) => eq(key, entries);
const list = (...values) => values.map(value => ['', '', value]);
const owner = (...terms) => block('owner', ...terms);
const civic = id => owner(eq('has_valid_civic', id));
const adds = eq('generate_add_modifiers', list('produces', 'upkeep'));
const mults = eq('generate_mult_modifiers', list('produces', 'upkeep'));
const parent = id => eq('parent', id);
const soldiers = [eq('key', 'planet_soldiers'), eq('modifier_types', list('add', 'mult')), block('trigger', eq('always', 'yes'))];
const entries = {};
function entry(kind, id, name, ...script) {
  return entries[id] = { kind, id, name, script, variants: [] };
}

globalThis.DATA = {
  entries,
  limits: { popUnit: 100, minEconomicMult: -0.9 },
  speciesClasses: [
    { id: 'MACHINE', name: 'Machine', archetype: 'MACHINE' },
    { id: 'HUM', name: 'Human', archetype: 'BIOLOGICAL' },
  ],
  categories: {
    country_base: [adds],
    planet_jobs: [mults, eq('generate_add_modifiers', list('produces'))],
    planet_jobs_productive: [parent('planet_jobs'), mults],
    planet_jobs_worker: [parent('planet_jobs_productive'), eq('generate_mult_modifiers', list('produces'))],
    planet_miners: [parent('planet_jobs_worker'), adds, eq('generate_mult_modifiers', list('produces'))],
    planet_gladiators: [parent('planet_jobs_worker'), adds, eq('triggered_produces_modifier', soldiers), eq('triggered_upkeep_modifier', soldiers)],
    planet_soldiers: [parent('planet_jobs_specialist'), adds, mults],
    planet_jobs_specialist: [parent('planet_jobs_productive'), eq('generate_mult_modifiers', list('produces'))],
    planet_metallurgists: [parent('planet_jobs_specialist'), adds, mults],
    planet_buildings: [parent('planet_structures'), mults],
    planet_structures: [eq('generate_mult_modifiers', list('cost', 'upkeep'))],
  },
  modifierGroups: {
    worker_and_simple_drone_cat_bonus_workforce_mult: [eq('pop_cat_worker_bonus_workforce_mult', '1'), eq('pop_cat_simple_drone_bonus_workforce_mult', '1')],
  },
  triggers: {
    industrial_jobs_are_catalytic_trigger: [eq('exists', 'owner'), owner(eq('is_catalytic_empire', 'yes'))],
    is_catalytic_empire: [block('OR', eq('has_valid_civic', 'civic_catalytic_processing'), eq('has_valid_civic', 'civic_hive_catalytic_processing'))],
    miner_is_thermoforger_trigger: [eq('is_planet_class', 'pc_volcanic')],
    soldier_is_mercenary: [civic('civic_private_militaries')],
    soldier_is_templar: [civic('civic_defenders_faith')],
    sentence_trigger: [eq('always', 'yes')],
  },
  names: {
    scriptedTriggers: {
      sentence_trigger: { yes: 'Traders are converted into Subterranean Liaisons.' },
    },
  },
  modifierNames: { planet_amenities_add: 'Amenities' },
};
const { Rules } = await import('./rules.js');
globalThis.Rules = Rules;
const { Economy } = await import('./economy.js');
globalThis.Economy = Economy;

entry('job', 'miner', 'Miner', eq('category', 'worker'),
  block('resources', eq('category', 'planet_miners'),
    block('produces', eq('minerals', '4')),
    block('produces', block('trigger', block('colony?', eq('miner_is_thermoforger_trigger', 'yes'))), eq('minerals', '1'), eq('alloys', '0.5'))));
entry('civic', 'civic_mining_guilds', 'Mining Guilds', block('modifier', eq('planet_miners_minerals_produces_add', '1')));
entry('ethic', 'ethic_industrial', 'Industrialist', block('country_modifier', eq('planet_jobs_minerals_produces_mult', '0.07')));
entry('technology', 'tech_powered_exoskeletons', 'Powered Exoskeletons', block('modifier', eq('worker_and_simple_drone_cat_bonus_workforce_mult', '0.05')));
entry('tradition', 'tr_domination_adopt', 'Domination', block('modifier', eq('planet_jobs_worker_produces_mult', '0.05')));
entry('building', 'building_mineral_purification_plant', 'Mineral Purification Plant',
  block('triggered_planet_modifier', block('potential', owner(eq('is_nomadic', 'no'))), eq('planet_miners_minerals_produces_add', '0.5')),
  block('resources', eq('category', 'planet_buildings'), block('upkeep', eq('energy', '2'))));

entry('civic', 'civic_state_monopoly', 'State Monopoly');
entry('job', 'politician', 'Politician', eq('category', 'ruler'),
  block('triggered_planet_modifier', block('potential', civic('civic_state_monopoly')), block('modifier', eq('planet_jobs_minerals_produces_mult', '0.035'))));

entry('civic', 'civic_catalytic_processing', 'Catalytic Processing');
entry('civic', 'civic_eco_warfare', 'Eco Warfare');
const catalytic = eq('industrial_jobs_are_catalytic_trigger', 'yes');
const regular = eq('industrial_jobs_are_catalytic_trigger', 'no');
entry('job', 'foundry', 'Metallurgist', eq('category', 'specialist'),
  block('resources', eq('category', 'planet_metallurgists'),
    block('produces', eq('alloys', '3')),
    block('produces', block('trigger', catalytic), eq('alloys', '0.75')),
    block('upkeep', block('trigger', regular), eq('minerals', '6')),
    block('upkeep', block('trigger', catalytic), eq('food', '9')),
    block('upkeep', block('trigger', civic('civic_eco_warfare'), regular), eq('minerals', '-1'), eq('food', '1')),
    block('upkeep', block('trigger', civic('civic_eco_warfare'), catalytic), eq('food', '1')),
    block('produces', block('trigger', civic('civic_eco_warfare'), catalytic), eq('minerals', '0.6'))));

entry('civic', 'civic_private_militaries', 'Private Militaries');
entry('civic', 'civic_defenders_faith', 'Defenders of the Faith');
const mercenary = eq('soldier_is_mercenary', 'yes');
const templar = eq('soldier_is_templar', 'yes');
const gladiator = entry('job', 'gladiator', 'Gladiator', eq('category', 'worker'),
  block('resources', eq('category', 'planet_gladiators'),
    block('produces', eq('trade', '0.25')),
    block('produces', block('trigger', mercenary), eq('trade', '0.25')),
    block('produces', block('trigger', templar), eq('unity', '0.25')),
    block('upkeep', eq('alloys', '0.25'))));
gladiator.variants.push(
  entry('variant', 'gladiator--gladiator_mercenary', 'Mercenary', block('trigger', mercenary), eq('weight', '25')).id,
  entry('variant', 'gladiator--holy_gladiator', 'Holy Gladiator', block('trigger', templar), eq('weight', '25')).id,
  entry('variant', 'gladiator--independent_paladin', 'Independent Paladin', block('trigger', mercenary, templar), eq('weight', '50')).id,
);
entry('building', 'building_dread_encampment', 'Dread Encampment',
  block('planet_modifier', eq('planet_soldiers_society_research_produces_add', '0.5'), eq('planet_soldiers_engineering_research_produces_add', '0.5'), eq('planet_soldiers_consumer_goods_upkeep_add', '0.5')),
  block('resources', eq('category', 'planet_buildings'), block('cost', eq('minerals', '600')), block('upkeep', eq('energy', '2'))));
entry('building', 'building_great_pyramid', 'Great Pyramid',
  block('resources', eq('category', 'planet_buildings'), block('produces', eq('food', '2'), eq('society_research', '2'))));
entry('ethic', 'ethic_green', 'Ecocentrist', block('country_modifier', eq('planet_structures_upkeep_mult', '-0.1')));
entry('origin', 'origin_nomadic_purger', 'Nomadic Purger', block('modifier', eq('planet_jobs_upkeep_mult', '-0.9')));
entry('tradition', 'tr_prosperity_interstellar_franchising', 'Interstellar Franchising', block('modifier', eq('planet_jobs_upkeep_mult', '-0.05')));

const buildOptions = options => ({ ethics: [], authority: '', origin: '', civics: [], technologies: [], traditions: [], buildings: {}, jobs: {}, months: 12, ...options });
function calculate(options) {
  return Economy.calculate(buildOptions(options));
}

test('flat mining bonuses precede additive output percentages and bonus workforce scales the result', () => {
  const { jobs } = calculate({ jobs: { miner: 150 }, ethics: ['ethic_industrial'], civics: ['civic_mining_guilds'],
    buildings: { building_mineral_purification_plant: 1 }, technologies: ['tech_powered_exoskeletons'], traditions: ['tr_domination_adopt'] });
  assert.ok(Math.abs(jobs[0].net.minerals - 9.702) < 1e-9);
  assert.match(jobs[0].notes.join(' '), /Mining Guilds/);
});

test('a disabled civic or origin is excluded from the calculation and the build keeps it', () => {
  const build = { jobs: { miner: 100 }, civics: ['civic_mining_guilds'], origin: 'origin_nomadic_purger', ethics: [], authority: '', buildings: {}, technologies: [], traditions: [] };
  const on = calculate(build), off = calculate({ ...build, disabled: ['civic_mining_guilds'] });
  assert.ok(Math.abs(on.net.minerals - 5) < 1e-9);
  assert.deepEqual(off.net, calculate({ ...build, civics: [] }).net);
  assert.deepEqual(off.net, { minerals: 4 });
  assert.deepEqual(build.civics, ['civic_mining_guilds']);
  assert.deepEqual(calculate({ ...build, disabled: ['origin_nomadic_purger'] }).net, calculate({ ...build, origin: '' }).net);
});

test('an unknown planet class skips volcanic mining output and explains the omission', () => {
  const { jobs } = calculate({ jobs: { miner: 100 } });
  assert.deepEqual(jobs[0].net, { minerals: 4 });
  assert.match(jobs[0].notes.join(' '), /Skipped .*alloys output: Planet type: Volcanic/i);
});

test('politicians boost other jobs in proportion to their workforce even when added last', () => {
  const { net } = calculate({ jobs: { miner: 100, politician: 200 }, civics: ['civic_state_monopoly'] });
  assert.equal(net.minerals, 4.28);
});

// A swap_type name that is also a resource-less job (vanilla Angler, Pearl Diver).
entry('variant', 'gladiator--arena_star', 'Arena Star', block('trigger', mercenary), eq('name', 'arena_star')).base = 'gladiator';
entry('job', 'arena_star', 'Arena Star', eq('category', 'worker'), block('possible', eq('always', 'no')));

test('catalytic processing replaces mineral upkeep and reverses the Eco Warfare mineral effect', () => {
  const regular = calculate({ jobs: { foundry: 100 }, civics: ['civic_eco_warfare'] });
  const catalytic = calculate({ jobs: { foundry: 100 }, civics: ['civic_eco_warfare', 'civic_catalytic_processing'] });
  assert.deepEqual(regular.net, { alloys: 3, food: -1, minerals: -5 });
  assert.deepEqual(catalytic.net, { alloys: 3.75, food: -10, minerals: 0.6 });
});

test('the highest-weight gladiator name keeps both qualifying civic outputs', () => {
  const { jobs } = calculate({ jobs: { gladiator: 100 }, civics: ['civic_private_militaries', 'civic_defenders_faith'] });
  assert.equal(jobs[0].variant, 'gladiator--independent_paladin');
  assert.deepEqual(jobs[0].net, { trade: 0.5, unity: 0.25, alloys: -0.25 });
});

test('the gladiator’s soldier alias grants research and charges its consumer goods upkeep', () => {
  const { jobs } = calculate({ jobs: { gladiator: 50 }, buildings: { building_dread_encampment: 1 } });
  assert.equal(jobs[0].net.society_research, 0.25);
  assert.equal(jobs[0].net.consumer_goods, -0.25);
});

test('monthly building balance includes every copy and excludes construction costs', () => {
  const { net } = calculate({ buildings: { building_great_pyramid: 2, building_dread_encampment: 1 }, ethics: ['ethic_green'] });
  assert.deepEqual(net, { food: 4, society_research: 4, energy: -1.8 });
});

test('a second upkeep discount cannot exceed the 90% economic limit', () => {
  const { net } = calculate({ jobs: { foundry: 100 }, origin: 'origin_nomadic_purger', traditions: ['tr_prosperity_interstellar_franchising'] });
  assert.ok(Math.abs(net.minerals + 0.6) < 1e-9);
});

test('a stub job named by a swap shares its base job row and is not counted twice', () => {
  const result = calculate({ jobs: { gladiator: 100, arena_star: 100 }, civics: ['civic_private_militaries'] });
  assert.equal(result.jobs.length, 1);
  assert.equal(result.jobs[0].id, 'gladiator');
  assert.equal(result.jobs[0].pops, 200);
  assert.equal(Economy.rowFor(result, 'arena_star'), result.jobs[0]);
  assert.deepEqual(result.net, { trade: 1, alloys: -0.5 });
});

entry('civic', 'civic_taskmasters', 'Taskmasters', block('modifier', eq('pop_workforce_mult', '0.2')));

const close = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-9, `${actual} !== ${expected}`);
const ledger = (row, resource, side) => row.breakdown.find(item => item.resource === resource && item.side === side);
const delta = (item, kind, id) => item.lines.find(line => line.kind === kind && line.id === id).delta;

test('ledger lines of an uncapped output carry each source monthly amount and add up to the net', () => {
  const { jobs } = calculate({ jobs: { miner: 150 }, ethics: ['ethic_industrial'], civics: ['civic_mining_guilds'],
    buildings: { building_mineral_purification_plant: 1 }, technologies: ['tech_powered_exoskeletons'], traditions: ['tr_domination_adopt'] });
  const item = ledger(jobs[0], 'minerals', 'produces');
  close(delta(item, 'base', 'miner'), 6);
  close(delta(item, 'flat', 'civic_mining_guilds'), 1.5);
  close(delta(item, 'flat', 'building_mineral_purification_plant'), 0.75);
  close(delta(item, 'mult', 'ethic_industrial'), 0.5775);
  close(delta(item, 'mult', 'tr_domination_adopt'), 0.4125);
  close(delta(item, 'bonus', 'tech_powered_exoskeletons'), 0.462);
  assert.equal(item.lines.length, 6);
  close(item.lines.reduce((total, line) => total + line.delta, 0), item.net);
  close(item.net, 9.702);
});

test('ledger lines of a capped upkeep are negative, show the limit and apply workforce to the capped value', () => {
  const { jobs } = calculate({ jobs: { foundry: 200 }, origin: 'origin_nomadic_purger',
    traditions: ['tr_prosperity_interstellar_franchising'], civics: ['civic_taskmasters'] });
  const item = ledger(jobs[0], 'minerals', 'upkeep');
  const limit = item.lines.find(line => line.kind === 'limit');
  close(delta(item, 'base', 'foundry'), -12);
  close(delta(item, 'mult', 'origin_nomadic_purger'), 10.8);
  close(delta(item, 'mult', 'tr_prosperity_interstellar_franchising'), 0.6);
  assert.equal(limit.rate, -0.9);
  close(limit.delta, -0.6);
  close(delta(item, 'workforce', 'civic_taskmasters'), -0.24);
  close(item.lines.reduce((total, line) => total + line.delta, 0), item.net);
  close(item.net, -1.44);
});

test('a triggered output is credited to the one selected entry its trigger names', () => {
  const { jobs } = calculate({ jobs: { foundry: 100 }, civics: ['civic_eco_warfare', 'civic_catalytic_processing'] });
  const line = ledger(jobs[0], 'minerals', 'produces').lines[0];
  assert.deepEqual([line.kind, line.id, line.name], ['base', 'civic_eco_warfare', 'Eco Warfare']);
  close(line.delta, 0.6);
});

test('summarize adds identical keys from different picks and keeps unresolved triggers apart', () => {
  const stat = (stat, value) => ({ stat, value });
  const maps = {
    modifiers: new Map([
      ['ethic_spiritualist', [stat('country_unity_produces_mult', '0.10'), stat('planet_stability_add', '2')]],
      ['civic_a', [stat('country_unity_produces_mult', '0.05')]],
    ]),
    conditional: new Map([
      ['civic_a', [
        { stat: 'planet_stability_add', value: '10', trigger: [civic('civic_a')] },
        { stat: 'planet_stability_add', value: '-3', trigger: [civic('civic_missing')] },
        { stat: 'country_unity_produces_mult', value: '0.01', scale: 'value:species_in_empire' },
      ]],
    ]),
  };
  const result = Economy.summarize(['ethic_spiritualist', 'civic_a'], maps, { civics: ['civic_a'], ethics: [], jobs: {}, buildings: {} });
  const unity = result.rows.find(row => row.stat === 'country_unity_produces_mult');
  assert.equal(unity.total, 0.15);
  assert.deepEqual(unity.sources.map(source => source.id), ['ethic_spiritualist', 'civic_a']);
  assert.equal(result.rows.find(row => row.stat === 'planet_stability_add').total, 12);
  assert.deepEqual(result.conditional.map(item => [item.value, item.applies]), [[-3, false], [0.01, null]]);
});

entry('job', 'ark_harvester', 'Astro-Harvester', eq('category', 'specialist'),
  block('resources', eq('category', 'planet_miners'), block('produces', eq('minerals', '1.5'))),
  block('planet_modifier', eq('arkship_harvest_resources_produces_mult', '0.025')));
entry('job', 'underground_railroad_conductor', 'Underground Railroad Conductor', eq('category', 'criminal'),
  block('resources', eq('category', 'planet_jobs'), block('produces', eq('trade', '-5')), block('upkeep', eq('consumer_goods', '1'))),
  block('planet_modifier', eq('pop_category_slave_upkeep_mult', '0.1')));

test('harvest and pop-category modifiers outside economic categories stay job-local stats', () => {
  const { jobs, net } = calculate({ jobs: { ark_harvester: 100, underground_railroad_conductor: 100 } });
  const harvester = jobs.find(job => job.id === 'ark_harvester');
  const conductor = jobs.find(job => job.id === 'underground_railroad_conductor');
  assert.deepEqual(harvester.local.map(({ key, value }) => [key, value]), [['arkship_harvest_resources_produces_mult', 0.025]]);
  assert.deepEqual(conductor.local.map(({ key, value }) => [key, value]), [['pop_category_slave_upkeep_mult', 0.1]]);
  assert.doesNotMatch(harvester.notes.join(' '), /unknown economic category/);
  assert.doesNotMatch(conductor.notes.join(' '), /unknown economic category/);
  assert.deepEqual(net, { minerals: 1.5, trade: -5, consumer_goods: -1 });
});

entry('job', 'fe_sky_cardinal', 'Sky Cardinal', eq('category', 'precursor'),
  block('triggered_planet_modifier', block('potential', eq('always', 'yes')),
    eq('planet_amenities_add', '1000'),
    eq('mult', 'value:scripted_modifier_job_weight_mult|MODIFIER|pop_job_amenities_mult|')));
entry('job', 'stratovent_researcher', 'Vent Researcher', eq('category', 'specialist'),
  block('triggered_planet_modifier', eq('planet_amenities_add', '300'),
    eq('mult', 'value:scripted_modifier_mult|MODIFIER|pop_job_amenities_mult||')));

test('amenity scripted modifier multipliers resolve to their job-local values', () => {
  const { jobs } = calculate({ jobs: { fe_sky_cardinal: 100, stratovent_researcher: 100 } });
  const cardinal = jobs.find(job => job.id === 'fe_sky_cardinal');
  const researcher = jobs.find(job => job.id === 'stratovent_researcher');
  assert.deepEqual(cardinal.local.map(({ key, value }) => [key, value]), [['planet_amenities_add', 1000]]);
  assert.deepEqual(researcher.local.map(({ key, value }) => [key, value]), [['planet_amenities_add', 300]]);
});

entry('job', 'drone_nurse', 'Drone Nurse', eq('category', 'specialist'),
  block('resources', eq('category', 'planet_buildings'), block('produces', eq('unity', '1.5'))),
  block('triggered_planet_modifier', block('potential', eq('always', 'yes')),
    block('modifier', eq('planet_jobs_worker_produces_mult', '0.05'))));
entry('job', 'worker_with_buff', 'Worker With Buff', eq('category', 'worker'),
  block('resources', eq('category', 'planet_miners'), block('produces', eq('minerals', '4'))),
  block('planet_modifier', eq('planet_jobs_worker_produces_mult', '0.1')));

test('a triggered economic job modifier outside its own output stays a local effect', () => {
  const { jobs } = calculate({ jobs: { drone_nurse: 100 } });
  const nurse = jobs.find(job => job.id === 'drone_nurse');
  assert.deepEqual(nurse.local.map(({ key, value }) => [key, value]), [['planet_jobs_worker_produces_mult', 0.05]]);
});

test('a job economic modifier already in its own breakdown stays out of local effects', () => {
  const { jobs } = calculate({ jobs: { worker_with_buff: 100 } });
  const worker = jobs.find(job => job.id === 'worker_with_buff');
  assert.deepEqual(worker.local, []);
  assert.ok(worker.breakdown.find(row => row.resource === 'minerals')
    .lines.some(line => line.kind === 'mult' && line.name === 'Worker With Buff'));
});

entry('job', 'unresolved_job', 'Unresolved Job', eq('category', 'specialist'),
  block('resources', eq('category', 'planet_soldiers'),
    block('produces', eq('unity', '1'), eq('mult', 'value:mentor_scale_value|TAG|minerals|'))));

test('an unresolved resource multiplier is reported with the X placeholder', () => {
  const { jobs } = calculate({ jobs: { unresolved_job: 100 } });
  const notes = jobs.find(job => job.id === 'unresolved_job').notes.join(' ');
  assert.match(notes, /Skipped 1 unity output: unresolved X\./);
  assert.doesNotMatch(notes, /mentor_scale_value/);
});

entry('job', 'unresolved_modifier', 'Unresolved Modifier', eq('category', 'specialist'),
  block('resources', eq('category', 'planet_soldiers'), block('produces', eq('unity', '1'))),
  block('triggered_planet_modifier', block('potential', eq('always', 'yes')),
    eq('branch_office_value_mult', '1'), eq('mult', 'value:roboticist_branch_office_value_mult')));

test('an unresolved modifier script value is reported with the X placeholder', () => {
  const { jobs } = calculate({ jobs: { unresolved_modifier: 100 } });
  const notes = jobs.find(job => job.id === 'unresolved_modifier').notes.join(' ');
  assert.match(notes, /Skipped branch office value mult: unresolved X\./);
  assert.doesNotMatch(notes, /roboticist_branch_office_value_mult/);
});
entry('job', 'conditional_label', 'Conditional Label', eq('category', 'specialist'),
  block('resources', eq('category', 'planet_soldiers'), block('produces', eq('unity', '1'))),
  block('triggered_planet_modifier',
    block('potential', block('owner?', block('any_country',
      eq('has_country_flag', 'ethic_fanatic_authoritarian_nation@PREV'),
      eq('has_migration_access', 'PREV')))),
    eq('planet_amenities_add', '0.1')));

test('condition notes use readable Rules labels', () => {
  const { jobs } = calculate({ jobs: { conditional_label: 100 } });
  const notes = jobs.find(job => job.id === 'conditional_label').notes.join(' ');
  assert.match(notes, /any country that has a special story event and has migration access with the owner/);
  assert.doesNotMatch(notes, /has migration access = PREV|ethic_fanatic_authoritarian_nation@PREV|has country flag =/);
});

entry('job', 'pledged_research', 'Pledged Research', eq('category', 'worker'),
  block('overlord_resources', eq('category', 'planet_mind_thralls'),
    block('produces', eq('physics_research', '0.75'), eq('society_research', '0.75'))));

test('overlord resources count as the job output', () => {
  const options = buildOptions({ jobs: { pledged_research: 100 } });
  const result = Economy.calculate(options);
  const job = result.jobs.find(row => row.id === 'pledged_research');
  const ledger = Economy.ledger(job, options);
  assert.deepEqual(result.net, { physics_research: 0.75, society_research: 0.75 });
  assert.equal(ledger.hasOutput, true);
  assert.deepEqual(ledger.produces.resources.map(group => [group.resource, group.total]), [
    ['physics_research', 0.75],
    ['society_research', 0.75],
  ]);
});

entry('job', 'conditional_resources', 'Conditional Resources', eq('category', 'worker'),
  block('resources', eq('category', 'planet_miners'),
    block('produces', block('trigger', eq('is_planet_class', 'pc_volcanic')), eq('minerals', '4'))));
entry('job', 'conditional_upkeep', 'Conditional Upkeep', eq('category', 'worker'),
  block('resources', eq('category', 'planet_miners'),
    block('upkeep', block('trigger', eq('is_planet_class', 'pc_volcanic')), eq('energy', '1'))));

test('conditional resource blocks with an unknown trigger stay in the ledger without counting', () => {
  const options = buildOptions({ jobs: { conditional_resources: 100, conditional_upkeep: 100 } });
  const { jobs, net } = Economy.calculate(options);
  assert.deepEqual(net, {});
  const produces = Economy.ledger(jobs.find(row => row.id === 'conditional_resources'), options);
  assert.equal(produces.hasOutput, true);
  const minerals = produces.produces.stats.find(stat => stat.key === 'minerals');
  assert.deepEqual([minerals.total, minerals.lines], [
    0,
    [{ status: null, condition: 'Planet type: Volcanic', value: 4 }],
  ]);
  const upkeep = Economy.ledger(jobs.find(row => row.id === 'conditional_upkeep'), options);
  assert.equal(upkeep.hasOutput, true);
  const energy = upkeep.upkeep.stats.find(stat => stat.key === 'energy');
  assert.deepEqual([energy.total, energy.lines], [
    0,
    [{ status: null, condition: 'Planet type: Volcanic', value: -1 }],
  ]);
});

entry('job', 'content_only_job', 'Content Only Job', eq('category', 'specialist'),
  block('triggered_planet_modifier',
    block('potential', eq('ideologies_enabled', 'yes')),
    eq('colony_materialist_ideological_reach_add', '20')));

test('content-only triggers count as active in the ledger', () => {
  const options = buildOptions({ jobs: { content_only_job: 100 } });
  const { jobs, net } = Economy.calculate(options);
  const ledger = Economy.ledger(jobs[0], options);
  assert.equal(ledger.hasOutput, true);
  assert.deepEqual(net, {});
  const reach = ledger.planet.find(stat => stat.key === 'colony_materialist_ideological_reach_add');
  assert.deepEqual([reach.total, reach.lines.map(line => [line.status, line.value])], [20, [[true, 20]]]);
});

entry('job', 'display_resource', 'Display Resource', eq('category', 'planet_soldiers'),
  block('resources', eq('category', 'planet_soldiers'),
    block('produces', eq('energy', '8'), eq('sr_dark_matter', '1'), eq('sr_living_metal', '1')),
    block('produces', eq('sr_zro', '2'), eq('mult', 'value:missing_scale')),
    block('upkeep', eq('primitive_uranium', '1'))));

test('calculation notes use resource display names', () => {
  const previous = globalThis.GLOSSARY;
  globalThis.GLOSSARY = { terms: {
    'resource:energy': { name: 'Energy Credits' },
    'resource:sr_zro': { name: 'Zro' },
    'resource:sr_dark_matter': { name: 'Dark Matter' },
    'resource:sr_living_metal': { name: 'Living Metal' },
    'resource:primitive_uranium': { name: 'Uranium' },
  } };
  try {
    const { jobs } = calculate({ jobs: { display_resource: 100 } });
    const notes = jobs.find(job => job.id === 'display_resource').notes.join(' ');
    assert.match(notes, /Energy Credits output: 8 base\./);
    assert.match(notes, /Dark Matter output: 1 base\./);
    assert.match(notes, /Living Metal output: 1 base\./);
    assert.match(notes, /Uranium upkeep: 1 base\./);
    assert.match(notes, /Skipped 2 Zro output: unresolved X\./);
    assert.doesNotMatch(notes, /sr zro|sr dark matter|sr living metal|primitive uranium|energy output/i);
  } finally {
    if (previous === undefined) delete globalThis.GLOSSARY;
    else globalThis.GLOSSARY = previous;
  }
});

entry('job', 'punctuated', 'Punctuated', eq('category', 'planet_soldiers'),
  block('resources', eq('category', 'planet_soldiers'),
    block('produces', eq('unity', '1')),
    block('produces', block('trigger', eq('sentence_trigger', 'yes')), eq('energy', '1'))),
  block('triggered_planet_modifier',
    block('potential', eq('sentence_trigger', 'yes'), civic('civic_state_monopoly')),
    eq('planet_amenities_add', '1')));

test('condition labels ending in a period join without doubling punctuation', () => {
  const { jobs } = calculate({ jobs: { punctuated: 100 }, civics: ['civic_state_monopoly'] });
  const notes = jobs.find(job => job.id === 'punctuated').notes.join(' ');
  assert.match(notes, /1 Traders are converted into Subterranean Liaisons\. 1 × 1 × 1 = 1\/month\./);
  assert.match(notes, /Subterranean Liaisons and /);
  assert.doesNotMatch(notes, /Liaisons\.\.|Liaisons\. and/);
});

entry('job', 'always_and_or', 'Always And Or', eq('category', 'planet_soldiers'),
  block('resources', eq('category', 'planet_soldiers'), block('produces', eq('unity', '1'))),
  block('triggered_planet_modifier', block('potential', eq('always', 'yes')), eq('planet_amenities_add', '300')),
  block('triggered_planet_modifier',
    block('potential', owner(block('OR', eq('has_valid_civic', 'civic_state_monopoly'), eq('has_valid_civic', 'civic_mining_guilds')))),
    eq('planet_amenities_add', '2')));

test('always potentials drop the condition and an or group gets one pair of parentheses', () => {
  const { jobs } = calculate({ jobs: { always_and_or: 100 }, civics: ['civic_mining_guilds'] });
  const notes = jobs.find(job => job.id === 'always_and_or').notes.join(' ');
  assert.match(notes, /Always And Or: \+300 Amenities\./);
  assert.doesNotMatch(notes, /\(always\)/);
  assert.doesNotMatch(notes, /\(\(/);
  assert.match(notes, /Always And Or \(State Monopoly or Mining Guilds\): \+2 Amenities\./);
});

entry('civic', 'civic_machine_cult_machine', 'Machine Spirit');
entry('job', 'machine_priest', 'Machine Priest', eq('category', 'ruler'),
  block('triggered_planet_modifier', block('potential', civic('civic_machine_cult_machine')),
    block('modifier',
      eq('planet_jobs_engineering_research_produces_mult', '0.03'),
      eq('robotic_pop_cat_specialist_bonus_workforce_mult', '0.02'),
      eq('robotic_pop_cat_worker_bonus_workforce_mult', '0.02'))));

test('a machine species gets robotic category bonus workforce from a job modifier', () => {
  const build = { civics: ['civic_machine_cult_machine'], jobs: { miner: 100, foundry: 100, machine_priest: 100 } };
  const machine = calculate({ ...build, species: 'MACHINE' });
  assert.deepEqual(machine.net, { minerals: -2.04, alloys: 3.06 });
  const human = calculate({ ...build, species: 'HUM' });
  assert.deepEqual(human.net, { minerals: -2, alloys: 3 });
});

const tieGladiator = entry('job', 'tie_gladiator', 'Tied Gladiator', eq('category', 'worker'));
tieGladiator.variants.push(
  entry('variant', 'tie_gladiator--first', 'First Choice', block('trigger', mercenary), eq('weight', '25')).id,
  entry('variant', 'tie_gladiator--second', 'Second Choice', block('trigger', mercenary), eq('weight', '25')).id,
  entry('variant', 'tie_gladiator--later', 'Lower Weight', block('trigger', mercenary), eq('weight', '10')).id,
);

test('equal-weight job swaps keep script order and the resolver lists every match', () => {
  const resolved = Economy.resolveVariant(entries.tie_gladiator, {
    species: 'HUM', ethics: ['ethic_militarist'], authority: '', origin: '', civics: ['civic_private_militaries'],
    technologies: [], traditions: [], buildings: {}, jobs: {},
  });
  assert.equal(resolved.active, 'tie_gladiator--first');
  assert.deepEqual(resolved.matching.map(option => option.id), ['tie_gladiator--first', 'tie_gladiator--second', 'tie_gladiator--later']);
});

const firstCivicSwap = [
  block('trigger', eq('has_ethic', 'ethic_militarist')),
  block('modifier', eq('planet_miners_minerals_produces_add', '2')),
];
const laterCivicSwap = [
  block('trigger', eq('has_ethic', 'ethic_pacifist')),
  block('modifier', eq('planet_miners_minerals_produces_add', '4')),
];
entry('civic', 'civic_two_true_swaps', 'Two True Swaps',
  block('modifier', eq('planet_miners_minerals_produces_add', '1')),
  block('swap_type', ...firstCivicSwap), block('swap_type', ...laterCivicSwap));
const civicSwapBuild = ethics => ({
  species: 'HUM', ethics, authority: '', origin: '', civics: ['civic_two_true_swaps'],
  technologies: [], traditions: [], buildings: {}, jobs: {}, disabled: [],
});

test('the first true civic swap applies over a later true swap', () => {
  const bothTrue = civicSwapBuild(['ethic_militarist', 'ethic_pacifist']);
  assert.deepEqual(Economy.civicSwap(entries.civic_two_true_swaps, bothTrue).active, firstCivicSwap);
  assert.deepEqual(calculate({ jobs: { miner: 100 }, civics: ['civic_two_true_swaps'],
    ethics: ['ethic_militarist', 'ethic_pacifist'] }).net, { minerals: 7 });
});

test('no true civic swap keeps the base civic output', () => {
  const noneTrue = civicSwapBuild([]);
  assert.equal(Economy.civicSwap(entries.civic_two_true_swaps, noneTrue).active, null);
  assert.deepEqual(calculate({ jobs: { miner: 100 }, civics: ['civic_two_true_swaps'] }).net, { minerals: 5 });
});

entry('job', 'drone_miner', 'Drone Miner', eq('category', 'worker'),
  block('resources', eq('category', 'planet_miners'),
    block('produces', block('trigger', block('NOR', eq('has_deposit', 'd_space_ship_graveyard'))), eq('minerals', '4')),
    block('produces', block('trigger', eq('has_deposit', 'd_space_ship_graveyard')), eq('alloys', '1'))));

test('output an ordinary colony gives counts, and output of a planet feature does not', () => {
  assert.deepEqual(calculate({ jobs: { drone_miner: 100 } }).net, { minerals: 4 });
});

test('summarize adds the modifiers of the civic swap that applies to the base ones', () => {
  const maps = { modifiers: new Map([['civic_two_true_swaps', [{ stat: 'planet_miners_minerals_produces_add', value: '1' }]]]), conditional: new Map() };
  const result = Economy.summarize(['civic_two_true_swaps'], maps, civicSwapBuild(['ethic_pacifist']));
  assert.equal(result.rows[0].total, 5);
});

test('the Influence an ethic gives belongs to the empire, not to the colony\'s balance', async () => {
  const { Colony } = await import('./colony.js');
  entry('ethic', 'ethic_gestalt', 'Gestalt', block('country_modifier', eq('country_base_influence_produces_add', '1')));
  const build = { species: 'HUM', ethics: ['ethic_gestalt'], authority: '', origin: '', civics: [], traits: [],
    jobs: {}, buildings: {}, technologies: [], traditions: [], climate: '', resort: false, disabled: [] };
  assert.equal(Economy.calculate(build).net.influence, 1);
  assert.equal(Colony.calculate(build).net.influence, 0);
});
