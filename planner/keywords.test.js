'use strict';
const {test} = require('node:test');
const assert = require('node:assert/strict');
require('./keywords.js');

const entries = {
  food: {id:'food', name:'Food', kind:'resource'},
  building_food_processing_facility: {id:'building_food_processing_facility', name:'Food Processing Facilities', kind:'building'},
  primitive_researcher_2: {id:'primitive_researcher_2', name:'Researcher', kind:'job'},
  researcher: {id:'researcher', name:'Researcher', kind:'job'},
  farmer: {id:'farmer', name:'Farmer', kind:'job'},
  worker: {id:'worker', name:'Farmer', kind:'variant'},
};
const {rich} = KeywordGuide.index(entries, {farmer:['Farmers']},
  new Map([['colony',new Set(['worker'])]]), s=>s.replaceAll('<','&lt;'));
const targets = (text, scope) => [...rich(text,scope).matchAll(/data-value="([^"]+)"/g)].map(m=>m[1]);

test('a building name takes precedence over the resource at its start',()=>{
  assert.deepEqual(targets('Food Processing Facilities increase Food.'),['building_food_processing_facility','food']);
});

test('a singular building reference links to its plural catalog entry',()=>{
  assert.deepEqual(targets('Food Processing Facility'),['building_food_processing_facility']);
});

test('the standard job wins over a primitive job with the same name',()=>{
  assert.deepEqual(targets('Researcher'),['researcher']);
});

test('plural job names match whole words, including beside punctuation',()=>{
  assert.deepEqual(targets('Farmers, farmhands and farmersmarkets'),['farmer']);
});

test('a direct relationship disambiguates entries with the same display name',()=>{
  assert.deepEqual(targets('Farmer','colony'),['worker']);
});

test('a job description does not link back to itself',()=>{
  assert.deepEqual(targets('Farmers produce Food','farmer'),['food']);
});

const names = KeywordGuide.index({
  low_tech_researcher: {id:'low_tech_researcher', name:'Scientist', kind:'job'},
  'concept:scientist': {id:'concept:scientist', name:'Scientist', kind:'concept'},
  district_mining: {id:'district_mining', name:'Mining', kind:'district'},
  'concept:mining': {id:'concept:mining', name:'Mining', kind:'concept'},
  'concept:building': {id:'concept:building', name:'Buildings', kind:'concept'},
  labour_hero: {id:'labour_hero', name:'Labor Hero', kind:'job'},
}, {}, new Map(), s=>s);

test('a whole highlighted name resolves to its one entry, a plural included',()=>{
  assert.equal(names.exact('Labor Hero'), 'labour_hero');
  assert.equal(names.exact('Scientists'), 'concept:scientist');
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
