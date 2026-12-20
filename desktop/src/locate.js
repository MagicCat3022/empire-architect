'use strict';
// Finds the Stellaris installation and the Stellaris user folder that holds the playset.

const { execFile } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const STELLARIS_APP_ID = '281990';

/** Parses Valve KeyValues text, such as libraryfolders.vdf, into nested objects with lowercase keys. */
function parseVdf(text) {
  const root = {};
  const stack = [root];
  let key = null;
  for (const [, quoted, brace, bare] of text.matchAll(/"((?:[^"\\]|\\.)*)"|([{}])|\/\/[^\n]*|([^\s"{}]+)/g)) {
    if (brace === '{') {
      const block = {};
      stack.at(-1)[key] = block;
      stack.push(block);
      key = null;
    } else if (brace === '}') {
      stack.pop();
    } else if (quoted !== undefined || bare !== undefined) {
      const value = quoted === undefined ? bare : quoted.replace(/\\(.)/g, (_, c) => ({ n: '\n', t: '\t' })[c] ?? c);
      if (key === null) key = value.toLowerCase();
      else { stack.at(-1)[key] = value; key = null; }
    }
  }
  return root;
}

const readVdf = file => {
  try { return parseVdf(fs.readFileSync(file, 'utf8')); } catch { return {}; }
};

/** True for a folder the generator can read: it checks for common/pop_jobs too. */
const isGameRoot = dir => Boolean(dir) && fs.existsSync(path.join(dir, 'common', 'pop_jobs'));

/** True for a Stellaris user folder with a playset file. */
const isUserDir = dir => Boolean(dir) && fs.existsSync(path.join(dir, 'dlc_load.json'));

/** Returns the Stellaris folder in any library of the Steam installation at steamRoot, or null. */
function steamGame(steamRoot) {
  const libraries = Object.values(readVdf(path.join(steamRoot, 'steamapps', 'libraryfolders.vdf')).libraryfolders ?? {})
    .map(entry => entry.path).filter(Boolean);
  for (const library of [steamRoot, ...libraries]) {
    const manifest = readVdf(path.join(library, 'steamapps', `appmanifest_${STELLARIS_APP_ID}.acf`));
    const game = path.join(library, 'steamapps', 'common', manifest.appstate?.installdir || 'Stellaris');
    if (isGameRoot(game)) return game;
  }
  return null;
}

function registry(args) {
  const reg = path.join(process.env.SystemRoot ?? 'C:\\Windows', 'System32', 'reg.exe');
  return new Promise(resolve => {
    execFile(reg, ['query', ...args], { windowsHide: true }, (error, stdout) => resolve(error ? '' : stdout));
  });
}

/** Returns the REG_SZ values in `reg query` output as [key, name, value] rows. */
const registryRows = output => {
  const rows = [];
  let key = '';
  for (const line of output.split(/\r?\n/)) {
    if (line.startsWith('HKEY_')) key = line.trim();
    const value = line.match(/^\s+(\S+)\s+REG_(?:EXPAND_)?SZ\s+(.*)$/);
    if (value) rows.push([key, value[1], value[2].trim()]);
  }
  return rows;
};

async function windowsCandidates(env) {
  const steamRoots = [];
  for (const [key, name] of [['HKCU\\Software\\Valve\\Steam', 'SteamPath'], ['HKLM\\SOFTWARE\\WOW6432Node\\Valve\\Steam', 'InstallPath']]) {
    for (const row of registryRows(await registry([key, '/v', name]))) steamRoots.push(row[2]);
  }
  steamRoots.push(path.join(env['ProgramFiles(x86)'] ?? 'C:\\Program Files (x86)', 'Steam'), path.join(env.ProgramFiles ?? 'C:\\Program Files', 'Steam'));
  const candidates = steamRoots.map(root => ({ source: 'Steam', find: () => steamGame(path.normalize(root)) }));
  // GOG Galaxy writes one key per game, with gameName and path values.
  const gog = registryRows(await registry(['HKLM\\SOFTWARE\\WOW6432Node\\GOG.com\\Games', '/s']));
  for (const [key, name, value] of gog) {
    if (name === 'gameName' && value === 'Stellaris') {
      const folder = gog.find(row => row[0] === key && row[1] === 'path')?.[2];
      candidates.push({ source: 'GOG', find: () => folder });
    }
  }
  return candidates;
}

function unixSteamRoots(platform, home) {
  if (platform === 'darwin') return [path.join(home, 'Library', 'Application Support', 'Steam')];
  return [
    path.join(home, '.steam', 'steam'),
    path.join(home, '.local', 'share', 'Steam'),
    path.join(home, '.var', 'app', 'com.valvesoftware.Steam', '.local', 'share', 'Steam'),
  ];
}

/** Finds the Stellaris installation. Returns {path, source} or null. */
async function findGame({ platform = process.platform, env = process.env, home = os.homedir() } = {}) {
  const candidates = [{ source: 'STELLARIS_GAME_ROOT', find: () => env.STELLARIS_GAME_ROOT }];
  if (platform === 'win32') candidates.push(...await windowsCandidates(env));
  else candidates.push(...unixSteamRoots(platform, home).map(root => ({ source: 'Steam', find: () => steamGame(root) })));
  for (const { source, find } of candidates) {
    const found = find();
    // realpath gives one spelling per folder, so the data fingerprint does not depend on the source.
    if (isGameRoot(found)) return { path: fs.realpathSync.native(found), source };
  }
  return null;
}

/** The folder where the game keeps dlc_load.json, mods and saved empire designs. */
function defaultUserDir({ platform = process.platform, documents, home = os.homedir() }) {
  if (platform === 'linux') return path.join(home, '.local', 'share', 'Paradox Interactive', 'Stellaris');
  return path.join(documents, 'Paradox Interactive', 'Stellaris');
}

module.exports = { defaultUserDir, findGame, isGameRoot, isUserDir, steamGame };
