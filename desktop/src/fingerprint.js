'use strict';
// Hashes the game version, the playset and every file of its mods, so the app can tell when the
// planner data no longer matches what the generator would read.

const crypto = require('node:crypto');
const fs = require('node:fs/promises');
const path = require('node:path');

const readText = file => fs.readFile(file, 'utf8').catch(() => '');

async function hashFolder(hash, folder) {
  let names;
  try {
    names = (await fs.readdir(folder, { recursive: true, withFileTypes: true }))
      .filter(entry => entry.isFile())
      .map(entry => path.relative(folder, path.join(entry.parentPath, entry.name)))
      .sort();
  } catch {
    hash.update('missing folder\n');
    return 0;
  }
  // Steam can remove a file between the listing and the stat while it updates a mod.
  const stats = await Promise.all(names.map(name => fs.stat(path.join(folder, name)).catch(() => null)));
  names.forEach((name, i) => hash.update(`${name}\t${stats[i]?.size}\t${stats[i]?.mtimeMs}\n`));
  return names.length;
}

/**
 * Returns {hash, mods, files}: the fingerprint, the playset mod names in load order, and the number
 * of mod files read. `version` names the app build, so a new generator also changes the hash.
 */
async function fingerprint({ version, gameRoot, userDir }) {
  const hash = crypto.createHash('sha256');
  hash.update(`${version}\n${gameRoot}\n${await readText(path.join(gameRoot, 'launcher-settings.json'))}\n`);
  const playset = await readText(path.join(userDir, 'dlc_load.json'));
  hash.update(`${userDir}\n${playset}\n`);
  let enabled = [];
  try { enabled = JSON.parse(playset.replace(/^\uFEFF/, '')).enabled_mods ?? []; } catch { /* The generator reports the broken file. */ }
  const mods = [];
  let files = 0;
  for (const entry of enabled) {
    const descriptor = await readText(path.join(userDir, entry));
    hash.update(`${entry}\n${descriptor}\n`);
    mods.push(descriptor.match(/^\s*name\s*=\s*"([^"]*)"/m)?.[1] ?? entry);
    const folder = descriptor.match(/^\s*path\s*=\s*"([^"]*)"/m)?.[1];
    if (folder) files += await hashFolder(hash, path.resolve(userDir, folder));
  }
  return { hash: hash.digest('hex'), mods, files };
}

module.exports = { fingerprint };
