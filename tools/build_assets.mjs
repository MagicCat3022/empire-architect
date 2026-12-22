// Bundles the planner's scripts and styles into planner/dist with content hashes, source maps and
// an index.html that points at the built files. Game data (data.js, glossary.js, scripts.js) stays
// outside the bundle because the generator writes and replaces it separately.
import { build } from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';

const REPO = path.resolve(import.meta.dirname, '..');
const PLANNER = path.join(REPO, 'planner');
const DIST = path.join(PLANNER, 'dist');

const JS_ENTRIES = ['app.js', 'desktop.js'];
const CSS_ENTRIES = [
  'planner.css',
  'keywords.css',
  'wiki.css',
  'wiki-search.css',
  'wiki-entry.css',
  'wiki-kinds.css',
];

fs.rmSync(DIST, { recursive: true, force: true });
fs.mkdirSync(DIST, { recursive: true });

const result = await build({
  absWorkingDir: REPO,
  entryPoints: [...JS_ENTRIES, ...CSS_ENTRIES].map(name => path.join('planner', name)),
  outdir: path.join('planner', 'dist'),
  bundle: true,
  format: 'iife',
  minify: true,
  sourcemap: true,
  entryNames: '[name].[hash]',
  assetNames: '[name].[hash]',
  metafile: true,
  loader: { '.ttf': 'file', '.webp': 'file' },
  logLevel: 'warning',
});

const assets = {};
for (const [output, info] of Object.entries(result.metafile.outputs)) {
  const entry = info.entryPoint && path.basename(info.entryPoint);
  if (entry) assets[entry] = path.relative(PLANNER, path.resolve(REPO, output)).split(path.sep).join('/');
}

const missing = [...JS_ENTRIES, ...CSS_ENTRIES].filter(name => !(name in assets));
if (missing.length) throw new Error(`asset build did not produce: ${missing.join(', ')}`);

const manifest = { assets };
fs.writeFileSync(path.join(DIST, 'manifest.json'), `${JSON.stringify(manifest, null, 2)}\n`);

let html = fs.readFileSync(path.join(PLANNER, 'index.html'), 'utf8');
html = html.replace(/\{\{asset:([^}]+)\}\}/g, (_, name) => {
  if (!assets[name]) throw new Error(`index.html refers to unknown asset "${name}"`);
  return assets[name];
});
if (/\{\{asset:/.test(html)) throw new Error('index.html has an unresolved asset placeholder');
fs.writeFileSync(path.join(DIST, 'index.html'), html);

console.log(`Built ${Object.keys(assets).length} assets into planner/dist`);
