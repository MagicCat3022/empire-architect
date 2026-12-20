'use strict';

const { app, BrowserWindow, Menu, dialog, ipcMain, net, protocol, shell } = require('electron');
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { Core } = require('./core');
const { fingerprint } = require('./fingerprint');
const locate = require('./locate');

const TITLE = 'Stellaris Empire Planner';
const PLANNER_URL = 'app://planner/index.html';
const PLANNER = app.isPackaged ? path.join(process.resourcesPath, 'planner') : path.join(__dirname, '..', '..', 'planner');
const core = new Core(app.isPackaged
  ? [path.join(process.resourcesPath, 'core', process.platform === 'win32' ? 'planner-core.exe' : 'planner-core')]
  : [process.env.PYTHON || 'python', path.join(__dirname, '..', 'core', 'planner_core.py')]);
// The planner data is a cache, so on Windows it stays out of the roaming profile.
const DATA = process.platform === 'win32' ? path.join(process.env.LOCALAPPDATA, TITLE) : path.join(app.getPath('userData'), 'data');
const BUILDS = path.join(DATA, 'builds');
const CURRENT = path.join(DATA, 'current.json');
const SETTINGS = path.join(DATA, 'settings.json');
const GENERATED = new Set(['/data.js', '/glossary.js', '/scripts.js']);
// The first build has no earlier run to estimate from. These come from an 8-mod playset.
const FIRST_ESTIMATE = { seconds: 35, icons: 2800 };

const readJson = file => {
  try { return JSON.parse(fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, '')); } catch { return null; }
};
const writeJson = (file, value) => {
  fs.writeFileSync(`${file}.tmp`, JSON.stringify(value, null, 2));
  fs.renameSync(`${file}.tmp`, file);
};
const log = message => fs.appendFileSync(path.join(DATA, 'app.log'), `${new Date().toISOString()} ${message}\n`);

let win = null;
let locations = {};
let current = readJson(CURRENT);
// The build folder the open page reads. It follows `current` when the page loads again.
let served = current?.build ?? null;
let rebuilding = null;
let status = {};

protocol.registerSchemesAsPrivileged([{ scheme: 'app', privileges: { standard: true, secure: true, supportFetchAPI: true } }]);

/** Identifies the generator, so a new app build or core build makes the old data out of date. */
function generatorVersion() {
  if (!app.isPackaged) return `${app.getVersion()} dev`;
  // The PyInstaller executable holds the compiled generator modules.
  return `${app.getVersion()} ${crypto.createHash('sha256').update(fs.readFileSync(core.command[0])).digest('hex')}`;
}

async function findLocations() {
  const settings = readJson(SETTINGS) ?? {};
  const game = locate.isGameRoot(settings.gameRoot) ? { path: settings.gameRoot, source: 'chosen' } : await locate.findGame();
  const expectedUserDir = locate.defaultUserDir({ documents: app.getPath('documents') });
  const userDir = locate.isUserDir(settings.userDir) ? settings.userDir : expectedUserDir;
  return {
    gameRoot: game?.path ?? null,
    gameSource: game?.source ?? null,
    userDir: locate.isUserDir(userDir) ? userDir : null,
    expectedUserDir,
  };
}

async function serve(request) {
  const url = new URL(request.url);
  if (url.host !== 'planner') return new Response('Not found', { status: 404 });
  if (url.pathname.startsWith('/api/')) return forwardApi(request, url);
  const name = url.pathname === '/' ? '/index.html' : url.pathname;
  if (name === '/index.html') served = current?.build ?? null;
  const generated = GENERATED.has(name) || name.startsWith('/icons/');
  const root = generated ? path.join(BUILDS, served ?? '') : PLANNER;
  try {
    const file = path.join(root, decodeURIComponent(name));
    if (!file.startsWith(root + path.sep)) throw new Error('outside the root');
    return await net.fetch(pathToFileURL(file).toString());
  } catch {
    return new Response('Not found', { status: 404 });
  }
}

// The designs server accepts requests without an Origin header, which Node's fetch never sends.
async function forwardApi(request, url) {
  if (!locations.gameRoot || !locations.userDir) {
    return Response.json({ error: 'The app cannot find Stellaris or its user folder. Choose the folder in the Planner menu.' }, { status: 503 });
  }
  try {
    const port = await core.apiPort(locations);
    const type = request.headers.get('content-type');
    const response = await fetch(`http://127.0.0.1:${port}${url.pathname}${url.search}`, {
      method: request.method,
      headers: type ? { 'content-type': type } : {},
      body: request.method === 'POST' ? await request.arrayBuffer() : undefined,
    });
    return new Response(await response.arrayBuffer(), {
      status: response.status,
      headers: { 'content-type': response.headers.get('content-type') ?? 'application/json' },
    });
  } catch (error) {
    log(`Designs server failed: ${error.message}`);
    return Response.json({ error: `The planner core does not answer: ${error.message}` }, { status: 502 });
  }
}

function setStatus(update) {
  status = { ...status, ...update, gameRoot: locations.gameRoot, userDir: locations.userDir, expectedUserDir: locations.expectedUserDir };
  win?.webContents.send('status', status);
}

const loadFailed = error => log(`Page load failed: ${error.message}`);
const showProgress = () => win.loadFile(path.join(__dirname, 'progress.html')).catch(loadFailed);
const showPlanner = () => win.loadURL(PLANNER_URL).catch(loadFailed);

function removeOldBuilds() {
  const keep = new Set([current?.build, served]);
  for (const name of fs.readdirSync(BUILDS)) {
    if (!keep.has(name)) fs.rm(path.join(BUILDS, name), { recursive: true, force: true }, () => {});
  }
}

/**
 * Runs the generator into a new build folder. With planner data already on screen, the build runs
 * in the background with taskbar progress and offers a reload at the end.
 */
function rebuild() {
  if (rebuilding) return rebuilding;
  const background = Boolean(current);
  if (!locations.gameRoot || !locations.userDir) {
    setStatus({ state: 'missing' });
    if (!background) return showProgress();
    return dialog.showMessageBox(win, {
      type: 'warning', title: TITLE,
      message: locations.gameRoot ? 'The app cannot find the Stellaris user folder.' : 'The app cannot find Stellaris.',
      detail: 'Choose the folder in the Planner menu.',
    });
  }
  const estimate = current ?? FIRST_ESTIMATE;
  setStatus({ state: 'building', estimate, phase: 'read', icons: 0, seconds: 0, fraction: 0, mods: null, error: null });
  if (!background) showProgress();
  rebuilding = (async () => {
    const build = new Date().toISOString().replace(/[:.]/g, '-');
    const out = path.join(BUILDS, build);
    try {
      const print = await fingerprint({ version: generatorVersion(), ...locations });
      log(`Building ${build}: ${print.mods.length} mods, ${print.files} mod files, game ${locations.gameRoot}, user ${locations.userDir}`);
      setStatus({ mods: print.mods });
      const result = await core.generate({
        out, ...locations, logFile: path.join(DATA, 'generator.log'),
        onProgress: ({ phase, icons, seconds }) => {
          const fraction = phase === 'write' ? 0.97 : Math.min(0.95, Math.max(seconds / estimate.seconds, icons / estimate.icons));
          win.setProgressBar(fraction);
          if (background) win.setTitle(`${TITLE}: rebuilding the data, ${Math.round(fraction * 100)}%`);
          setStatus({ phase, icons, seconds, fraction });
        },
      });
      current = {
        build, hash: print.hash, seconds: result.seconds, icons: result.icons, mods: print.mods,
        gameVersion: readJson(path.join(locations.gameRoot, 'launcher-settings.json'))?.rawVersion ?? 'unknown',
        gameRoot: locations.gameRoot, userDir: locations.userDir, builtAt: new Date().toISOString(),
      };
      writeJson(CURRENT, current);
      core.stopServer();
      log(`Built ${build} in ${result.seconds.toFixed(1)} s with ${result.icons} icons`);
      removeOldBuilds();
      if (!background) return showPlanner();
      win.setTitle(win.webContents.getTitle());
      const { response } = await dialog.showMessageBox(win, {
        type: 'info', title: TITLE, buttons: ['Reload', 'Later'], defaultId: 0, cancelId: 1,
        message: 'The planner data matches your game and playset again.',
        detail: 'Reload the planner to use it. Your draft and saved empires stay.',
      });
      if (response === 0) showPlanner();
    } catch (error) {
      fs.rmSync(out, { recursive: true, force: true });
      log(`Build failed: ${error.message}`);
      if (!background) return setStatus({ state: 'failed', error: error.message });
      win.setTitle(win.webContents.getTitle());
      await dialog.showMessageBox(win, {
        type: 'error', title: TITLE, message: 'The planner data could not be rebuilt.',
        detail: `The planner keeps the data from the last build.\n\n${error.message}`,
      });
    } finally {
      win.setProgressBar(-1);
      rebuilding = null;
    }
  })();
  return rebuilding;
}

async function choose(kind) {
  const game = kind === 'game';
  const { canceled, filePaths } = await dialog.showOpenDialog(win, {
    title: game ? 'Choose the Stellaris installation folder' : 'Choose the Stellaris user folder',
    defaultPath: (game ? locations.gameRoot : locations.userDir ?? locations.expectedUserDir) ?? undefined,
    properties: ['openDirectory'],
  });
  if (canceled) return;
  const folder = filePaths[0];
  if (!(game ? locate.isGameRoot(folder) : locate.isUserDir(folder))) {
    await dialog.showMessageBox(win, {
      type: 'warning', title: TITLE,
      message: game ? 'This folder has no Stellaris game files.' : 'This folder has no dlc_load.json.',
      detail: game
        ? 'Choose the folder that holds stellaris.exe and the common folder.'
        : 'Choose the folder that holds dlc_load.json and the mod folder. The Stellaris launcher writes dlc_load.json when it starts the game.',
    });
    return;
  }
  writeJson(SETTINGS, { ...readJson(SETTINGS), [game ? 'gameRoot' : 'userDir']: folder });
  locations = await findLocations();
  setStatus({});
  rebuild();
}

function about() {
  const lines = [
    `Stellaris folder: ${locations.gameRoot ?? 'not found'}${locations.gameSource ? ` (found by ${locations.gameSource})` : ''}`,
    `User folder: ${locations.userDir ?? `not found, expected ${locations.expectedUserDir}`}`,
    current
      ? `Data: Stellaris ${current.gameVersion} with ${current.mods.length} mods, built ${new Date(current.builtAt).toLocaleString()} in ${Math.round(current.seconds)} s`
      : 'Data: not built yet',
    `Data folder: ${DATA}`,
  ];
  dialog.showMessageBox(win, { type: 'info', title: 'About', message: `${TITLE} ${app.getVersion()}`, detail: lines.join('\n') });
}

function menu() {
  return Menu.buildFromTemplate([
    {
      label: 'Planner',
      submenu: [
        { label: 'Rebuild the data from the playset', click: () => rebuild() },
        { label: 'Choose the Stellaris folder…', click: () => choose('game') },
        { label: 'Choose the Stellaris user folder…', click: () => choose('user') },
        { label: 'Open the data folder', click: () => shell.openPath(DATA) },
        { type: 'separator' },
        { label: 'About', click: about },
        { role: 'quit' },
      ],
    },
    { role: 'editMenu' },
    { role: 'viewMenu' },
  ]);
}

function createWindow() {
  win = new BrowserWindow({
    width: 1440, height: 900, minWidth: 800, minHeight: 600, title: TITLE, backgroundColor: '#0e1116', show: false,
    webPreferences: { preload: path.join(__dirname, 'preload.js') },
  });
  win.once('ready-to-show', () => win.show());
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:/.test(url)) shell.openExternal(url);
    return { action: 'deny' };
  });
  win.webContents.on('will-navigate', (event, url) => {
    if (url.startsWith('app://planner/')) return;
    event.preventDefault();
    if (/^https?:/.test(url)) shell.openExternal(url);
  });
  win.webContents.on('did-finish-load', () => {
    if (win.webContents.getURL().startsWith('app://')) log(`Planner loaded ${Math.round(performance.now())} ms after start`);
  });
}

ipcMain.handle('status', () => status);
ipcMain.handle('retry', () => { rebuild(); });
ipcMain.handle('choose', (_event, kind) => { choose(kind); });

app.on('window-all-closed', () => app.quit());
app.on('will-quit', () => core.stopAll());

async function start() {
  fs.mkdirSync(BUILDS, { recursive: true });
  protocol.handle('app', serve);
  Menu.setApplicationMenu(menu());
  createWindow();
  if (current && !fs.existsSync(path.join(BUILDS, current.build, 'data.js'))) current = served = null;
  removeOldBuilds();
  locations = await findLocations();
  log(`Started ${app.getVersion()}: game ${locations.gameRoot} (${locations.gameSource}), user ${locations.userDir}`);
  if (!current) return rebuild();
  showPlanner();
  if (!locations.gameRoot || !locations.userDir) return;
  const print = await fingerprint({ version: generatorVersion(), ...locations });
  if (print.hash !== current.hash) {
    log('The game, the playset or a mod changed since the last build');
    rebuild();
  }
}

if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (win.isMinimized()) win.restore();
    win.focus();
  });
  app.whenReady().then(start);
}
