import { defineConfig } from '@playwright/test';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const dataFile = path.join(import.meta.dirname, 'planner', 'data.js');
if (!fs.existsSync(dataFile)) {
  throw new Error(
    'Missing planner/data.js. Generate it first:\n' +
    '  python -X utf8 planner/generate.py --game-root "C:\\Program Files (x86)\\Steam\\steamapps\\common\\Stellaris"'
  );
}

function freePort() {
  const envPort = Number(process.env.EAC_E2E_PORT);
  if (Number.isInteger(envPort) && envPort > 0 && envPort !== 8765) return envPort;
  const probe = `
    const net = require('node:net');
    const server = net.createServer();
    server.listen(0, '127.0.0.1', () => {
      process.stdout.write(String(server.address().port));
      server.close();
    });
  `;
  let port;
  do {
    port = Number(execFileSync(process.execPath, ['-e', probe], { encoding: 'utf8' }).trim());
  } while (port === 8765);
  process.env.EAC_E2E_PORT = String(port);
  return port;
}

const port = freePort();
const baseURL = `http://localhost:${port}`;

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: 0,
  workers: 4,
  reporter: 'list',
  timeout: 30_000,
  expect: { timeout: 5_000 },
  use: {
    baseURL,
    channel: 'msedge',
    headless: true,
    viewport: { width: 1920, height: 1080 },
    trace: 'retain-on-failure',
  },
  webServer: {
    command: `node tools/build_assets.mjs && python -X utf8 planner/serve.py --port ${port}`,
    url: baseURL,
    reuseExistingServer: false,
    stderr: 'ignore',
    timeout: 30_000,
  },
});
