import { $, button } from './dom.js';
import { amount, build, compareIndex, economy, empire, escape, fields, labels, modifierLabel, modifiers, name, offTag, planet, ref, resource, saved, selected, setCompareIndex, speciesName, unavailable } from './state.js';
import { modifierHTML, statAmount } from './effects.js';
import { selectField } from './list.js';
import { stageTitle } from './dom.js';
import { verdict } from './report.js';
import { Rules } from '../rules.js';
import { Economy } from '../economy.js';
import { Views } from '../views.js';
import { Saves } from '../saves.js';

export function renderCompare() {
  const head = $('stage-head'), body = $('stage-body');
  const choices = Views.compareRows(build, saved);
  const chosen = choices.find(([, i]) => i === compareIndex) || choices[0];
  const other = chosen?.[0];
  if (chosen) setCompareIndex(chosen[1]);
  head.innerHTML = stageTitle('Compare', '');
  if (!other) {
    body.innerHTML = `<div class="compare-empty">
      <h3>Nothing to compare yet</h3>
      <p>${saved.length ? 'Your saved empires match the open one. Change this empire or save another to compare them.'
        : 'Save this empire from the Empire menu, then change it or save another to see them side by side.'}</p>
      ${saved.length ? '' : button('save', 'Save empire', '', 'primary')}
    </div>`;
    return;
  }
  const missing = [...unavailable(other), ...unavailable(build)];
  if (missing.length) {
    body.innerHTML = `<div class="empty-state">
      <h3>Unavailable entries</h3>
      <p>Remove unavailable entries before comparing: ${missing.map(name).join(', ')}.</p>
      ${button('saved', 'Open saved empires', '', 'primary')}
    </div>`;
    return;
  }
  const otherEconomy = Economy.calculate(other);
  const net = otherEconomy.net;
  const resources = [...new Set([...Object.keys(net), ...Object.keys(economy.net)])];
  // A job shows the variant the build works, as the sidebar does.
  function picks(b, k, result) {
    const shown = id => { const row = Economy.rowFor(result, id); return row?.variant || row?.id || id; };
    return selected(b, k).map(id => `${['job','building'].includes(k) ? `${b[fields[k]][id]} × ` : ''}${ref(k === 'job' ? shown(id) : id)}${offTag(b, id, true)}`).join(', ') || '—';
  }
  const anyOff = [build, other].some(b => [b.origin, ...b.civics].some(id => b.disabled.includes(id)));
  const when = b => new Date(Saves.savedAt(b)).toLocaleString(undefined, {dateStyle:'medium', timeStyle:'medium'});
  const againstOptions = choices.map(([b, i]) => [String(i), saved.some(o => o !== b && o.name === b.name) ? `${b.name} · ${when(b)}` : b.name]);
  head.innerHTML = `${stageTitle('Compare', '')}<div class="filter-row">${selectField('against', 'With', againstOptions, String(compareIndex))}</div>`;
  body.innerHTML = `
    <div class="compare-view">
    <div class="dossier-section">
      <h3>Empire and colony setup</h3>
      <table>
        <thead><tr><th>Category</th><th>${escape(build.name)} (Current)</th><th>${escape(other.name)} (Saved)</th></tr></thead>
        <tbody>
          <tr><td>Species type</td><td>${escape(speciesName(build))}</td><td>${escape(speciesName(other))}</td></tr>
          ${[...empire, ...planet].map(k => `<tr><td>${labels[k]}</td><td>${picks(build, k, economy)}</td><td>${picks(other, k, otherEconomy)}</td></tr>`).join('')}
          <tr><td>Validation</td><td>${verdict(Rules.check(build,true))}</td><td>${verdict(Rules.check(other,true))}</td></tr>
        </tbody>
      </table>
    </div>
    <div class="dossier-section">
      <h3>Monthly resource balance</h3>
      ${anyOff ? '<p class="inspector-hint">Totals leave out civics and origins that are off on this planet.</p>' : ''}
      ${resources.length ? `<table><thead><tr><th>Resource</th><th>Current</th><th>Saved</th><th>Difference</th></tr></thead><tbody>
        ${resources.map(k => `<tr><td>${resource(k)}</td><td>${amount(economy.net[k]||0)}</td><td>${amount(net[k]||0)}</td><td>${amount((economy.net[k]||0)-(net[k]||0))}</td></tr>`).join('')}
      </tbody></table>` : '<p>Add jobs or buildings on the Planet page to compare resource production.</p>'}
    </div>
    <div class="dossier-section">
      <h3>Civic modifiers</h3>
      <table><thead><tr><th>Modifier</th><th>Current</th><th>Saved</th></tr></thead><tbody>
        ${modifierTable(build, other) || '<tr><td colspan="3" style="text-align:center;color:var(--text-3)">No civic modifiers to compare.</td></tr>'}
      </tbody></table>
    </div>
    </div>`;
}
export function modifierTable(...builds) {
  const stats = builds.map(b => {
    const groups = new Map();
    for (const id of b.civics) {
      for (const {stat, value} of modifiers.get(id) || []) {
        if (!groups.has(stat)) groups.set(stat, []);
        groups.get(stat).push(`${ref(id)}: ${statAmount(stat,value,undefined,modifierLabel(stat))}`);
      }
    }
    return groups;
  });
  return [...new Set(stats.flatMap(m => [...m.keys()]))].map(k =>
    `<tr><td>${modifierHTML(k)}</td>${stats.map(m => `<td>${m.get(k)?.join('<br>') || '—'}</td>`).join('')}</tr>`
  ).join('');
}

export function head() { return stageTitle('Compare', ''); }

export const render = renderCompare;
