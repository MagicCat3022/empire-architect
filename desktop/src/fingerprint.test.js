'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { fingerprint } = require('./fingerprint');

/** A game folder and a user folder whose playset holds two mods, one with a file in a subfolder. */
function playset() {
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'planner-fingerprint-'));
  const gameRoot = path.join(temp, 'Stellaris');
  const userDir = path.join(temp, 'user');
  const mods = path.join(temp, 'workshop');
  fs.mkdirSync(gameRoot);
  fs.writeFileSync(path.join(gameRoot, 'launcher-settings.json'), '{"rawVersion": "v4.6.2"}');
  for (const [id, file] of [['100', 'common/civics/civics.txt'], ['200', 'descriptor.mod']]) {
    fs.mkdirSync(path.join(mods, id, path.dirname(file)), { recursive: true });
    fs.writeFileSync(path.join(mods, id, file), 'civic_a = { }\n');
    fs.mkdirSync(path.join(userDir, 'mod'), { recursive: true });
    fs.writeFileSync(path.join(userDir, 'mod', `ugc_${id}.mod`), `name="Mod ${id}"\npath="${path.join(mods, id).replaceAll('\\', '/')}"\n`);
  }
  const dlcLoad = path.join(userDir, 'dlc_load.json');
  fs.writeFileSync(dlcLoad, JSON.stringify({ enabled_mods: ['mod/ugc_100.mod', 'mod/ugc_200.mod'], disabled_dlcs: [] }));
  return { args: { version: '1', gameRoot, userDir }, civics: path.join(mods, '100', 'common/civics/civics.txt'), dlcLoad };
}

test('the fingerprint stays the same while the game and the playset stay the same', async () => {
  const { args } = playset();
  assert.equal((await fingerprint(args)).hash, (await fingerprint(args)).hash);
});

test('the fingerprint changes when a playset mod changes a file', async () => {
  const { args, civics } = playset();
  const before = await fingerprint(args);
  fs.writeFileSync(civics, 'civic_a = { potential = { always = no } }\n');
  assert.notEqual((await fingerprint(args)).hash, before.hash);
});

test('the fingerprint changes when the playset drops a mod', async () => {
  const { args, dlcLoad } = playset();
  const before = await fingerprint(args);
  fs.writeFileSync(dlcLoad, JSON.stringify({ enabled_mods: ['mod/ugc_100.mod'], disabled_dlcs: [] }));
  assert.notEqual((await fingerprint(args)).hash, before.hash);
});
