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
