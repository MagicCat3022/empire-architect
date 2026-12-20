// Extracts the planner's civic and ethic surfaces (tooltip and dossier) into app.json.
// Run from an omp eval cell (see README.md):
//   const { run } = await import('./tools/stellaris_lab/ui_audit/extract_app.js');
//   const stats = await run(browser, { out: 'C:/.../ui-audit/app.json' });

import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const REPO = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..', '..');

export function collectIds(repo) {
  const text = readFileSync(join(repo, 'planner', 'data.js'), 'utf8');
  const data = JSON.parse(text.replace(/^globalThis\.DATA=/, '').replace(/;\s*$/, ''));
  return Object.values(data.entries)
    .filter(entry => entry.kind === 'civic' || entry.kind === 'ethic')
    .map(entry => entry.id)
    .sort();
}

function extractInPage(ids) {
  async function extract(ids) {
    const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
    const norm = text => String(text || '').replace(/\s+/g, ' ').trim();
    const out = {};
    const BASE = 'position:fixed;left:-9999px;top:0;';
    const closeAll = () => document.documentElement.dispatchEvent(new PointerEvent('pointerleave', { pointerType: 'mouse' }));
    const openAllDetails = root => {
      let opened = 0;
      for (const details of root.querySelectorAll('details')) {
        if (!details.open) { details.open = true; opened++; }
      }
      return opened;
    };
    const waitLazy = async root => {
      const deadline = Date.now() + 8000;
      while (Date.now() < deadline) {
        const scripts = [...root.querySelectorAll('details.lazy-script')];
        const jobs = [...root.querySelectorAll('details.lazy-job-effects')];
        const lazy = scripts.some(d => !d.dataset.filled || (d.querySelector('pre')?.textContent || '').includes('Loading'))
          || jobs.some(d => !d.dataset.filled);
        if (!lazy && !root.querySelector('details:not([open])')) return;
        openAllDetails(root);
        await sleep(25);
      }
    };
    const surfaceFrom = (root, popups) => {
      const seen = new Set();
      const terms = [];
      for (const el of root.querySelectorAll('button.term')) {
        const text = norm(el.innerText);
        if (!text) continue;
        const target = el.dataset.value || el.getAttribute('data-value') || '';
        const key = target + '\u0000' + text;
        if (seen.has(key)) continue;
        seen.add(key);
        terms.push({ el, text, target });
      }
      const underlines = terms.map(({ el, text, target }) => ({
        text,
        target,
        popupText: popups(el),
      }));
      const highlights = [];
      const seenHighlights = new Set();
      for (const el of root.querySelectorAll('.term-highlight')) {
        const text = norm(el.textContent);
        if (text && !seenHighlights.has(text)) { seenHighlights.add(text); highlights.push(text); }
      }
      return { text: root.innerText.trim(), underlines, highlights };
    };

    for (const id of ids) {
      const errors = [];
      let surfaces = {};
      try {
        // Dossier: open the entry in the inspector.
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.dataset.action = 'inspect';
        btn.dataset.value = id;
        btn.style.cssText = BASE;
        document.body.append(btn);
        btn.click();
        btn.remove();
        const root = document.querySelector('#inspector > div[data-context]');
        if (!root) {
          errors.push('no inspector dossier');
        } else {
          openAllDetails(root);
          await waitLazy(root);
          openAllDetails(root);
          const dossier = surfaceFrom(root, el => {
            closeAll();
            el.dispatchEvent(new PointerEvent('pointerover', { bubbles: true, pointerType: 'mouse', shiftKey: true }));
            const tip = document.getElementById('game-tip');
            if (!tip) return '';
            openAllDetails(tip);
            const text = tip.innerText.trim();
            closeAll();
            return text;
          });
          surfaces.dossier = dossier;
        }
        closeAll();

        // Hover tooltip: the preview a list row shows for the same entry.
        const anchor = document.createElement('button');
        anchor.type = 'button';
        anchor.className = 'item';
        anchor.dataset.action = 'focus';
        anchor.dataset.value = id;
        anchor.textContent = 'x';
        anchor.style.cssText = BASE;
        document.body.append(anchor);
        closeAll();
        anchor.dispatchEvent(new PointerEvent('pointerover', { bubbles: true, pointerType: 'mouse', shiftKey: true }));
        const tip = document.getElementById('game-tip');
        if (!tip) {
          errors.push('no hover tooltip');
        } else {
          openAllDetails(tip);
          surfaces.tooltip = surfaceFrom(tip, el => {
            el.dispatchEvent(new PointerEvent('pointerover', { bubbles: true, pointerType: 'mouse', shiftKey: true }));
            const nested = document.getElementById('game-tip-1');
            if (!nested) return '';
            openAllDetails(nested);
            const text = nested.innerText.trim();
            // Escape closes just the top keyword layer, keeping the parent tooltip open.
            document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
            return text;
          });
          closeAll();
        }
        anchor.remove();
      } catch (error) {
        errors.push(String(error && error.stack || error));
        closeAll();
      }
      out[id] = errors.length ? { surfaces, errors } : { surfaces };
    }
    return out;
  }
  return extract(ids);
}

export async function run(browser, options = {}) {
  const repo = options.repo || REPO;
  const url = options.url || 'http://localhost:8765/';
  const out = options.out || 'C:/Users/Magic/AppData/Local/eac-stellaris-lab/ui-audit/app.json';
  const tabCount = options.tabs || 6;
  const chunkSize = options.chunkSize || 5;
  const ids = options.ids || collectIds(repo);
  const chunks = [];
  for (let i = 0; i < ids.length; i += chunkSize) chunks.push(ids.slice(i, i + chunkSize));

  const tabs = [];
  try {
    for (let i = 0; i < Math.min(tabCount, chunks.length); i++) {
      const tab = await browser.open({ name: `AuditChecklistApp-${i + 1}`, url, app: 'auto', timeout: 30 });
      await tab.run(async ({ page }) => {
        await page.waitForFunction(() => globalThis.DATA && document.querySelector('#stage-body')?.children.length > 0, { timeout: 20000 });
      }, { timeout: 40 });
      tabs.push({ tab, next: i });
    }
    const results = {};
    let done = 0;
    const source = extractInPage.toString();
    const worker = async slot => {
      const { tab } = tabs[slot];
      while (true) {
        const index = tabs[slot].next;
        if (index >= chunks.length) break;
        tabs[slot].next += tabs.length;
        const batch = chunks[index];
        const part = await tab.run(async ({ page }, batchIds, fnSource) => {
          const fn = (0, eval)('(' + fnSource + ')');
          return await page.evaluate(fn, batchIds);
        }, { args: [batch, source], timeout: 180 });
        Object.assign(results, part);
        done += batch.length;
        if (options.progress !== false) console.log(`extracted ${done}/${ids.length}`);
      }
    };
    await Promise.all(tabs.map((_, slot) => worker(slot)));
    mkdirSync(dirname(out), { recursive: true });
    writeFileSync(out, JSON.stringify(results, null, 1) + '\n', 'utf8');
    const extracted = Object.keys(results);
    const missingTooltip = extracted.filter(id => !results[id].surfaces?.tooltip);
    const missingDossier = extracted.filter(id => !results[id].surfaces?.dossier);
    const errored = extracted.filter(id => results[id].errors?.length);
    const links = extracted.reduce((sum, id) => sum + Object.values(results[id].surfaces || {}).reduce((n, s) => n + s.underlines.length, 0), 0);
    const missingPopups = extracted.reduce((sum, id) => sum + Object.values(results[id].surfaces || {}).reduce((n, s) => n + s.underlines.filter(u => !u.popupText).length, 0), 0);
    return { out, entries: extracted.length, links, missingPopups, missingTooltip, missingDossier, errored };
  } finally {
    for (const { tab } of tabs) await tab.close().catch(() => {});
  }
}
