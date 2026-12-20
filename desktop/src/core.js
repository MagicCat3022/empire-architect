'use strict';
// Runs the planner core, the frozen Python part of the app: the generator, and the server that
// reads and writes the game's saved empire designs.

const { spawn } = require('node:child_process');
const fs = require('node:fs/promises');
const path = require('node:path');

const tail = (text, lines = 40) => text.trim().split(/\r?\n/).slice(-lines).join('\n');

class Core {
  /** command: the program and its leading arguments, such as [planner-core.exe] or [python, planner_core.py]. */
  constructor(command) {
    this.command = command;
    this.children = new Set();
    this.server = null;
  }

  start(args) {
    const [program, ...lead] = this.command;
    const child = spawn(program, [...lead, '--watch-stdin', ...args], { windowsHide: true });
    this.children.add(child);
    child.on('exit', () => this.children.delete(child));
    let stderr = '';
    child.stderr.setEncoding('utf8').on('data', chunk => { stderr += chunk; });
    child.stderrText = () => stderr;
    return child;
  }

  /**
   * Generates the planner data into `out` and writes the generator's messages to `logFile`.
   * Calls onProgress({phase, icons, seconds}) every 750 ms, with phase "read", "icons" or "write",
   * from the files the generator has written so far. Resolves to {seconds, icons}. Rejects with the
   * end of the generator's error output.
   */
  generate({ out, gameRoot, userDir, logFile, onProgress }) {
    const started = Date.now();
    const child = this.start(['generate', '--out', out, '--game-root', gameRoot, '--user-dir', userDir]);
    const count = async () => {
      const files = await fs.readdir(out).catch(() => []);
      const icons = (await fs.readdir(path.join(out, 'icons'), { recursive: true, withFileTypes: true }).catch(() => []))
        .filter(entry => entry.isFile()).length;
      // generate.py writes the .js files last, each through a .js.tmp file.
      const phase = files.some(name => name.endsWith('.js') || name.endsWith('.js.tmp')) ? 'write' : icons ? 'icons' : 'read';
      return { phase, icons, seconds: (Date.now() - started) / 1000 };
    };
    let running = true;
    const timer = setInterval(async () => {
      const progress = await count();
      if (running) onProgress(progress);
    }, 750);
    const stop = () => { running = false; clearInterval(timer); };
    return new Promise((resolve, reject) => {
      child.on('error', error => { stop(); reject(error); });
      child.on('exit', async code => {
        stop();
        await fs.writeFile(logFile, child.stderrText()).catch(() => {});
        if (code === 0) resolve(await count());
        else reject(new Error(tail(child.stderrText()) || `The generator stopped with exit code ${code}.`));
      });
    });
  }

  /** Starts the designs API server on first use and resolves to its localhost port. */
  apiPort({ gameRoot, userDir }) {
    if (this.server) return this.server.port;
    const child = this.start(['serve', '--game-root', gameRoot, '--user-dir', userDir]);
    const port = new Promise((resolve, reject) => {
      let stdout = '';
      child.stdout.setEncoding('utf8').on('data', chunk => {
        stdout += chunk;
        const line = stdout.match(/^\{.*\}$/m);
        if (line) resolve(JSON.parse(line[0]).port);
      });
      child.on('error', reject);
      child.on('exit', code => {
        if (this.server?.child === child) this.server = null;
        reject(new Error(tail(child.stderrText()) || `The designs server stopped with exit code ${code}.`));
      });
    });
    this.server = { child, port };
    return port;
  }

  /** Stops the designs API server, which caches the playset it read first. */
  stopServer() {
    this.server?.child.kill();
    this.server = null;
  }

  stopAll() {
    for (const child of this.children) child.kill();
  }
}

module.exports = { Core };
