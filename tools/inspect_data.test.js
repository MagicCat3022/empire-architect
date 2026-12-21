'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const { parseArgs, run } = require('./inspect_data.js');

test('parseArgs takes flags before or after the command and its arguments', () => {
  const before = parseArgs(['find', '--kind', 'civic', 'technocracy', '--json']);
  assert.equal(before.command, 'find');
  assert.deepEqual(before.args, ['technocracy']);
  assert.deepEqual(before.flags, { kind: 'civic', json: true });
  const equals = parseArgs(['job', 'politician', '--build=machine']);
  assert.equal(equals.command, 'job');
  assert.deepEqual(equals.args, ['politician']);
  assert.deepEqual(equals.flags, { build: 'machine' });
});

test('entry reports a real civic with its source, requirements and links', () => {
  const result = run(['entry', 'civic_technocracy', '--json']);
  assert.equal(result.code, 0, result.stderr);
  const entry = JSON.parse(result.stdout);
  assert.equal(entry.kind, 'civic');
  assert.equal(entry.name, 'Technocracy');
  assert.equal(entry.source.mod, 'Ethics and Civics Classic');
  assert.equal(entry.source.file, 'common/governments/civics/EaC_civics.txt');
  assert.equal(entry.source.line, 3555);
  assert.ok(entry.requirements.some(section => /Materialist/.test(section.text)));
  assert.ok(entry.relations.some(relation => relation.peers.includes('politician')));
  assert.ok(entry.links.some(link => link.id === 'ethic_materialist'));
});

test('find puts the matching civic first with a kind filter', () => {
  const result = run(['find', 'technocracy', '--kind', 'civic', '--json']);
  assert.equal(result.code, 0, result.stderr);
  const matches = JSON.parse(result.stdout);
  assert.equal(matches[0].id, 'civic_technocracy');
  assert.equal(matches[0].kind, 'civic');
  assert.ok(matches.every(match => match.kind === 'civic'));
});
