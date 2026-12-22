'use strict';
import { test } from 'node:test';
import assert from 'node:assert/strict';
const { KeywordGuide } = await import('./keywords.js');
globalThis.KeywordGuide = KeywordGuide;

const names = KeywordGuide.index({
  building_food_processing_facility: {id:'building_food_processing_facility', name:'Food Processing Facilities', kind:'building'},
  low_tech_researcher: {id:'low_tech_researcher', name:'Scientist', kind:'job'},
  'concept:scientist': {id:'concept:scientist', name:'Scientist', kind:'concept'},
  district_mining: {id:'district_mining', name:'Mining', kind:'district'},
  'concept:mining': {id:'concept:mining', name:'Mining', kind:'concept'},
  'concept:building': {id:'concept:building', name:'Buildings', kind:'concept'},
  labour_hero: {id:'labour_hero', name:'Labor Hero', kind:'job'},
  building_offspring_nest: {id:'building_offspring_nest', name:'Offspring Nest', kind:'building'},
  holding_offspring_nest: {id:'holding_offspring_nest', name:'Offspring Nest', kind:'building'},
  civic_capitalism: {id:'civic_capitalism', name:'Capitalism', kind:'civic'},
  PrimPlayer_civic_capitalism: {id:'PrimPlayer_civic_capitalism', name:'Capitalism', kind:'civic'},
  origin_toxic_knights: {id:'origin_toxic_knights', name:'Knights of the Toxic God', kind:'origin'},
  knight: {id:'knight', name:'Knight', kind:'job'},
  origin_cybernetic_creed: {id:'origin_cybernetic_creed', name:'Cybernetic Creed', kind:'origin'},
  'concept:cybernetic_ascension': {id:'concept:cybernetic_ascension', name:'Cybernetic Ascension', kind:'concept'},
  'concept:genetic_ascension': {id:'concept:genetic_ascension', name:'Genetic Ascension', kind:'concept'},
  'concept:purity_ascension': {id:'concept:purity_ascension', name:'Purity Ascension', kind:'concept'},
  'concept:cybernetic_traits': {id:'concept:cybernetic_traits', name:'Cybernetic', kind:'concept'},
  'concept:tradition_purity': {id:'concept:tradition_purity', name:'Purity', kind:'concept'},
}, {}, new Map([['civic_mining_guilds', new Set(['district_mining'])]]), s=>s);

test('a primitive-player civic never takes a name from a regular entry',()=>{
  assert.equal(names.exact('Capitalism'), 'civic_capitalism');
});

test('a shared name resolves to the entry the context script references',()=>{
  assert.equal(names.exact('Mining', 'civic_mining_guilds'), 'district_mining');
});

test('a singular building name resolves to its plural catalog entry',()=>{
  assert.equal(names.exact('Food Processing Facility'), 'building_food_processing_facility');
});

test('a name does not resolve to the entry that shows it',()=>{
  assert.equal(names.exact('Labor Hero', 'labour_hero'), undefined);
});

test('a name the open entry shares with another entry stays plain on that page',()=>{
  assert.equal(names.exact('Offspring Nest', 'building_offspring_nest'), undefined);
});

test('a whole highlighted name resolves to its one entry, a plural included',()=>{
  assert.equal(names.exact('Labor Hero'), 'labour_hero');
  assert.equal(names.exact('Scientists'), 'concept:scientist');
});

test('a job variant name links to the variant the context references, not a same-named job',()=>{
  const variantNames = KeywordGuide.index({
    civic_superstitious_beliefs: {id:'civic_superstitious_beliefs', name:'Superstitious Beliefs', kind:'civic'},
    bureaucrat: {id:'bureaucrat', name:'Bureaucrat', kind:'job'},
    'bureaucrat--priest': {id:'bureaucrat--priest', name:'Priest', kind:'variant', base:'bureaucrat'},
    priest: {id:'priest', name:'Priest', kind:'job'},
    'bureaucrat--superstitious_beliefs_priest': {id:'bureaucrat--superstitious_beliefs_priest', name:'Spirit Medium', kind:'variant', base:'bureaucrat'},
    preacher: {id:'preacher', name:'Prosperity Preacher', kind:'job'},
  }, {}, new Map([
    ['civic_superstitious_beliefs', new Set(['bureaucrat', 'priest', 'bureaucrat--superstitious_beliefs_priest'])],
    ['preacher', new Set(['bureaucrat'])],
  ]), s=>s);
  assert.equal(variantNames.exact('Priests', 'civic_superstitious_beliefs'), 'bureaucrat--priest');
  assert.equal(variantNames.exact('Spirit Mediums', 'civic_superstitious_beliefs'), 'bureaucrat--superstitious_beliefs_priest');
  assert.equal(variantNames.exact('Spirit Mediums', 'preacher'), undefined);
  const linked = [...variantNames.names('Replaces Priests with Spirit Mediums.', 'civic_superstitious_beliefs')
    .matchAll(/data-value="([^"]+)"/g)].map(m=>m[1]);
  assert.deepEqual(linked, ['bureaucrat--priest', 'bureaucrat--superstitious_beliefs_priest']);
});

test('a glossary-only popup term stays out of the keyword index',()=>{
  const guide = KeywordGuide.index({
    'concept:cryo_pods': {id:'concept:cryo_pods', name:'Cryo-Pods', kind:'concept', glossaryOnly:true},
    civic_holder: {id:'civic_holder', name:'Holder', kind:'civic'},
  }, {}, new Map(), s=>s);
  assert.equal(guide.exact('Cryo-Pods'), undefined);
});

test('a name shared by two usable entries resolves to none',()=>{
  assert.equal(names.exact('Mining'), undefined);
});

test('a phrase that only ends in a known name resolves to none',()=>{
  assert.equal(names.exact('Capital Buildings'), undefined);
});

const linked = (text) => [...names.names(text).matchAll(/data-value="([^"]+)">([^<]+)</g)].map(m=>`${m[2]}→${m[1]}`);

test('a capitalised run in effect text links when the whole run is one name',()=>{
  assert.deepEqual(linked('Adds +200 Labor Hero jobs.'), ['Labor Hero→labour_hero']);
});

test('a capitalised run that only contains a name stays plain',()=>{
  assert.deepEqual(linked('The Embassy Buildings employ Corporate Labor Heroes.'), []);
});

test('the first word of a sentence may stand outside the name',()=>{
  assert.deepEqual(linked('Replaces Labor Heroes. Adds Capital Buildings'), ['Labor Heroes→labour_hero']);
});

test('British and American spellings name the same entry',()=>{
  assert.equal(names.exact('Labour Hero'), 'labour_hero');
});

test('a capitalised run that starts a longer proper name links the whole name',()=>{
  assert.deepEqual(linked('Requires Knights of the Toxic God.'), ['Knights of the Toxic God→origin_toxic_knights']);
});

test('a path word links to its ascension concept instead of a trait concept',()=>{
  assert.deepEqual(linked('Chose Cybernetic Creed on the Cybernetic path'), ['Cybernetic→concept:cybernetic_ascension']);
});

test('a path choice links to its ascension concept instead of a tradition concept',()=>{
  assert.deepEqual(linked('Chose Purity on the Genetic path'), [
    'Purity→concept:purity_ascension',
    'Genetic→concept:genetic_ascension',
  ]);
});

test('a choice after choose links to its ascension concept',()=>{
  assert.deepEqual(linked('Finish Purity Traditions, then choose Purity in the event that follows.'), ['Purity→concept:purity_ascension']);
});

test('an -ies plural resolves to its singular entry',()=>{
  const guide = KeywordGuide.index({
    'concept:hegemony_federation': {id:'concept:hegemony_federation', name:'Hegemony', kind:'concept'},
  }, {}, new Map(), s=>s);
  assert.equal(guide.exact('Hegemonies'), 'concept:hegemony_federation');
});

test('a plural word inside a multiword name resolves to its singular entry',()=>{
  const guide = KeywordGuide.index({
    building_galactic_memorial_1: {id:'building_galactic_memorial_1', name:'Sanctuary of Repose', kind:'building'},
  }, {}, new Map(), s=>s);
  assert.equal(guide.exact('Sanctuaries of Repose'), 'building_galactic_memorial_1');
});

test('a name shared by concepts resolves to the canonical concept',()=>{
  const guide = KeywordGuide.index({
    civic_peacekeepers: {id:'civic_peacekeepers', name:'Universalism', kind:'civic'},
    'concept:fed': {id:'concept:fed', name:'Federation', kind:'concept'},
    'concept:federation': {id:'concept:federation', name:'Federation', kind:'concept'},
  }, {}, new Map(), s=>s);
  assert.equal(guide.exact('Federations', 'civic_peacekeepers'), 'concept:federation');
});

test('a name shared by qualified concepts resolves to the unqualified concept',()=>{
  const guide = KeywordGuide.index({
    civic_distributism: {id:'civic_distributism', name:'Distributism', kind:'civic'},
    'concept:pop_cat_dystopian_specialist': {id:'concept:pop_cat_dystopian_specialist', name:'Specialist', kind:'concept'},
    'concept:pop_cat_specialist': {id:'concept:pop_cat_specialist', name:'Specialist', kind:'concept'},
  }, {}, new Map(), s=>s);
  assert.equal(guide.exact('Specialists', 'civic_distributism'), 'concept:pop_cat_specialist');
});

test('a highlighted compound links its trailing known name and label to that entry',()=>{
  const guide = KeywordGuide.index({
    'concept:defense_army': {id:'concept:defense_army', name:'Defense Army', kind:'concept'},
    'concept:resettlement': {id:'concept:resettlement', name:'Resettlement', kind:'concept'},
    policy_resettlement: {id:'policy_resettlement', name:'Resettlement', kind:'policy'},
    civic_corvee_system: {id:'civic_corvee_system', name:'Corvée System', kind:'civic'},
    necromancer: {id:'necromancer', name:'Necromancer', kind:'job'},
  }, {'concept:defense_army': ['Defense Armies']}, new Map(), s=>s);
  assert.match(guide.highlight('Undead Defense Armies', 'necromancer', '', ''),
    /data-value="concept:defense_army">Undead Defense Armies<\/button>/);
  assert.match(guide.highlight('Pop Resettlement', 'civic_corvee_system', '', ''),
    /data-value="concept:resettlement">Pop Resettlement<\/button>/);
});

test('a heading or lowercase prose emphasis inside a highlighted span stays plain',()=>{
  const guide = KeywordGuide.index({
    'concept:planet': {id:'concept:planet', name:'Planet', kind:'concept'},
    'concept:policies': {id:'concept:policies', name:'Policies', kind:'concept'},
  }, {}, new Map(), s=>s);
  assert.equal(guide.highlight('this planet', 'x', '', ''), 'this planet');
  assert.equal(guide.highlight('Unlocks Policies', 'x', '', ''), 'Unlocks Policies');
});

test('a highlighted name with no target keeps the game highlight style',()=>{
  const guide = KeywordGuide.index({}, {}, new Map(), s=>s);
  assert.equal(guide.highlight('Branch Office Value', 'civic_test', '', ''),
    '<span class="term-highlight">Branch Office Value</span>');
});

test('a highlighted name under another wording links to its entry',()=>{
  const cases = [
    ['Alloy', 'resource:alloys'],
    ['Hive-Mind', 'auth_hive_mind'],
    ['Innovation and Progress', 'concept:trade_innovation'],
    ['Innovation & Progress', 'concept:trade_innovation'],
    ["'Assimilation'", 'concept:pop_cat_assimilation'],
    ["'Consume World'", 'decision_lithoid_swarm_consume_world'],
    ['Orbital Ring', 'tech_orbital_ring_tier_1'],
    ['Passenger', 'concept:pop_cat_cruise_passenger_display'],
    ['Terraform', 'concept:terraforming'],
    ['Gestalts', 'ethic_gestalt_consciousness'],
    ['Pop Growth', 'concept:founder_species_growth_mult'],
    ['Pop Growth Penalty', 'concept:founder_species_growth_mult'],
    ['Pop Assembly Penalty', 'concept:pop_assembly'],
    ['Pop Housing Usage', 'concept:housing'],
    ['Naval Cap', 'concept:naval_capacity'],
    ['Strategic Resource', 'concept:strategic_resources'],
    ['Progressives', 'concept:faction_progressive'],
    ['Progressive', 'concept:faction_progressive'],
    ['Labourites', 'concept:faction_socialists'],
    ['Divine Crusade', 'div_crusade'],
    ['Scientific Revolution', 'scientific_revolution'],
    ['Ocean Paradises', 'concept:ocean_paradise'],
    ['Commercial Megaplexes', 'building_commercial_megaplex'],
    ['Commercial Megaplex', 'building_commercial_megaplex'],
    ['Ascension Tier', 'concept:planetary_ascension'],
    ['Planetary Ascension', 'concept:planetary_ascension'],
    ['Market Nomination', 'decision_market_nomination'],
    ['Starbase Cap', 'concept:starbase_capacity'],
    ['Starbase Capacity', 'concept:starbase_capacity'],
    ['Rivalries', 'concept:rival'],
    ['Diplomatic Weight from Economy', 'concept:diplomatic_weight'],
    ['Cyborg', 'concept:cybernetic_traits'],
    ['Military Transportation', 'policy_transportation_logistics'],
    ['Council Position', 'concept:council'],
    ['Councilors', 'concept:council'],
  ];
  const entries = Object.fromEntries([...new Set(cases.map(([,id])=>id))].map(id=>[id,{id, name:id, kind:'concept'}]));
  const guide = KeywordGuide.index(entries, {}, new Map(), s=>s);
  for (const [label,id] of cases) {
    assert.match(guide.highlight(label, 'civic_test', '', ''),
      new RegExp(`data-value="${id}"`), label);
  }
});

test('a highlighted list whose last name carries the shared noun links earlier items',()=>{
  const guide = KeywordGuide.index({
    decision_arcology_project: {id:'decision_arcology_project', name:'Arcology Project', kind:'decision'},
    'concept:generator_district': {id:'concept:generator_district', name:'Generator District', kind:'concept'},
    'concept:mining_district': {id:'concept:mining_district', name:'Mining District', kind:'concept'},
    'concept:farming_district': {id:'concept:farming_district', name:'Agriculture District', kind:'concept'},
  }, {}, new Map(), s=>s);
  assert.match(guide.highlight('Mining', 'decision_arcology_project', '- ⟦?Generator⟧, ',
    ' and ⟦?Agriculture Districts⟧ become inaccessible.'),
    /data-value="concept:mining_district">Mining<\/button>/);
  assert.match(guide.highlight('Generator', 'decision_arcology_project', '- ',
    ', ⟦?Mining⟧ and ⟦?Agriculture Districts⟧ become inaccessible.'),
    /data-value="concept:generator_district">Generator<\/button>/);
});

test('the word before a name links to its own entry',()=>{
  const guide = KeywordGuide.index({
    pre_sapient: {id:'pre_sapient', name:'Pre-Sapient', kind:'job', icon:'icons/jobs/job_pre_sapient.webp'},
    'concept:pop': {id:'concept:pop', name:'Pops', kind:'concept'},
  }, {}, new Map(), s=>s);
  const html = guide.names('- Pre-Sapient Pops: +300', 'civic_test');
  assert.match(html, /data-value="pre_sapient"><img[^>]*>Pre-Sapient<\/button>/);
});

test('a concept that stands for a civic shows the civic art',()=>{
  const guide = KeywordGuide.index({
    civic_chosen: {id:'civic_chosen', name:'Chosen', kind:'civic', icon:'icons/chosen.webp'},
    'concept:chosen_civics': {id:'concept:chosen_civics', name:'Chosen', kind:'concept'},
  }, {}, new Map(), s=>s);
  assert.match(guide.link('concept:chosen_civics', 'Chosen'), /<img[^>]*src="icons\/chosen\.webp"/);
});
