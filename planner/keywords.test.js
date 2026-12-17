'use strict';
const {test} = require('node:test');
const assert = require('node:assert/strict');
require('./keywords.js');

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
