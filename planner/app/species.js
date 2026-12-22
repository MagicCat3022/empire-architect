import { build, check, checks, creation, escape, hintDismissed, inspected, list, pretty, unavailable } from './state.js';
import { button, stageTitle } from './dom.js';
import { report } from './report.js';
import { Rules } from '../rules.js';
import { Views } from '../views.js';

export const archetypeName = a => pretty(String(a).toLowerCase());
export function speciesCandidate(id) {
  const key = `species:${id}`;
  if (!checks.has(key)) checks.set(key, Rules.check({...creation, species:id}));
  return checks.get(key);
}
export function speciesPicker() {
  const known = new Set([...check.errors, check.ethicsText]);
  // The reason a type conflicts is said once above the grid, not under every tile.
  const blocked = [];
  const option = (id, label) => {
    const chosen = build.species === id;
    const result = id && !chosen ? speciesCandidate(id) : null;
    const note = result?.blocking.find(text => !known.has(text)) || '';
    if (note) blocked.push(note);
    return `<button class="choice ${chosen ? 'is-chosen' : ''} ${note ? 'is-conflict' : ''} ${inspected === `species:${id}` ? 'current' : ''}"
      data-action="pick-species" data-value="${escape(id)}" aria-pressed="${chosen}"${note ? ` aria-label="${escape(`${label}. ${note}`)}" title="${escape(note)}"` : ''}>
      <b>${escape(label)}</b></button>`;
  };
  const groups = new Map();
  for (const c of DATA.speciesClasses || []) {
    if (!groups.has(c.archetype)) groups.set(c.archetype, []);
    groups.get(c.archetype).push(c);
  }
  // A group whose only type has the group's own name (Lithoid, Machine) needs no heading.
  const alone = [...groups].filter(([archetype, list]) => list.length === 1 && list[0].name.toLowerCase() === archetypeName(archetype).toLowerCase());
  const headed = [...groups].filter(([archetype]) => !alone.some(([other]) => other === archetype));
  const first = option('', 'Automatic') + alone.map(([, [c]]) => option(c.id, c.name)).join('');
  const grids = headed.map(([archetype, list]) => `<h3 class="choice-title">${archetypeName(archetype)}</h3>
      <div class="choice-grid">${list.map(c => option(c.id, c.name)).join('')}</div>`).join('');
  const {unavailable, causes} = Views.speciesConflicts(blocked);
  const summary = unavailable ? `<div class="choice-note" role="note"><b>${unavailable} species ${unavailable === 1 ? 'is' : 'are'} unavailable.</b>${
    causes.map(text => `<p>${escape(text)}</p>`).join('')}</div>` : '';
  return `${summary}<div class="choice-grid">${first}</div>${grids}`;
}
export const speciesGroup = {
  BIOLOGICAL: 'Pops need food and consumer goods.',
  LITHOID: 'Pops eat minerals instead of food.',
  MACHINE: 'Pops are machines and do not need food or consumer goods.',
};
export function speciesDossier(id) {
  const cls = DATA.speciesClasses?.find(c => c.id === id);
  if (id && !cls) return '';
  const chosen = build.species === id;
  const result = chosen ? check : id ? speciesCandidate(id) : null;
  return `<div class="dossier-header"><h2>${escape(cls?.name || 'Automatic')}</h2></div>
    <p>${cls ? `${escape(archetypeName(cls.archetype))} species. ${speciesGroup[cls.archetype] || ''}` : 'Empire Architect assumes no species type. Requirements that depend on it appear as checks to confirm in the game.'}</p>
    ${chosen ? '' : button('pick-species', 'Choose', id, 'wide primary')}
    ${result ? report(result) : ''}`;
}
export function firstRunHint() {
  if (hintDismissed) return '';
  return `<div class="off-notice first-run-hint" role="note">
    <p>Empire Architect builds a Stellaris empire from your species, origin, ethics, authority and civics.</p>
    <small>Start with a species type, or keep Automatic. <button class="link" data-action="dismiss-hint">Dismiss</button></small>
  </div>`;
}

export function head() {
  return stageTitle('Species type', 'Choose a species type, or keep Automatic to leave it open.') + firstRunHint();
}
export function body() { return speciesPicker(); }
