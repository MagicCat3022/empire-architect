import { build, check, conditional, entries, escape, ethicsSeen, labels, modifierLabel, modifiers, pretty, ref, socket, valid } from './state.js';
import { button, drawer, plural, stageTitle } from './dom.js';
import { effectConditions, governmentTitles, modifierHTML, scaleLabel, sharedEffects, statAmount, uniqueRows } from './effects.js';
import { mark, report } from './report.js';
import { namesakes } from './list.js';
import { Economy } from '../economy.js';
import { Views } from '../views.js';
import { Governments } from '../governments.js';

export const pickList = () => [valid.origin, valid.authority, ...valid.ethics, ...valid.civics].filter(id => entries[id]);
export function ascensionCard(card) {
  const names = card.governments.map(gov =>
    button('focus', escape(gov.name || pretty(gov.id)), gov.id, 'link'))
    .join('<span class="ascension-or"> or </span>');
  const ruler = card.rulerTitle
    ? `Ruler title: ${card.rulerTitle.from ? `${escape(card.rulerTitle.from)} → ` : ''}${escape(card.rulerTitle.to)}`
    : '';
  const rows = card.modifiers.map(({stat, value}) => {
    const label = modifierHTML(stat, card.variantId);
    return `<div class="stat-row"><span>${label}</span>${statAmount(stat, value, undefined, label)}</div>`;
  });
  const chips = rows.length ? `<div class="stat-grid">${uniqueRows(rows).join('')}</div>` : '';
  return `<li class="ascension-card">
    ${socket(card.variantId || valid.authority, 'is-lg', true)}
    <div class="ascension-meta">
      <span class="ascension-path">${escape(card.path)} · ${escape(card.choice)}</span>
      <div class="ascension-gov">${names}</div>
      ${ruler ? `<small>${ruler}</small>` : ''}
      ${chips}
    </div>
  </li>`;
}
export function ascensionSummaryHTML() {
  const rows = Governments.ascensionCards(valid).map(ascensionCard);
  return drawer(`After ascension${rows.length ? ` (${rows.length})` : ''}`,
    rows.length ? `<p class="inspector-hint">Governments your build can reach after an ascension path.</p><ul class="ascension-list">${rows.join('')}</ul>` : '<p>No ascension choice changes this government.</p>');
}
export function governmentSummaryHTML() {
  const result = Governments.current(valid);
  const label = id => entries[id] ? ref(id) : escape(pretty(id));
  let current;
  if (result.id) {
    const titles = entries[result.id] ? governmentTitles(entries[result.id]) : { ruler: '' };
    current = `<div class="gov-current">
      <p>${ref(result.id)}</p>
      ${titles.ruler ? `<small>Ruler title: ${escape(titles.ruler)}</small>` : ''}
      ${result.unknown.length ? `<p>May also depend on ${result.unknown.map(label).join(', ')}.</p>` : ''}
    </div>`;
  } else if (result.ties.length) {
    const parts = [`<p>Depends on ${result.ties.map(label).join(', ')}${result.unknown.length ? ` or on ${result.unknown.map(label).join(', ')}` : ''}.</p>`];
    current = parts.join('');
  } else {
    current = `<p>Depends on ${result.unknown.length ? result.unknown.map(label).join(', ') : 'unknown conditions'}.</p>`;
  }
  return `<section class="gov-summary">
    <h3>Government</h3>
    ${current}
  </section>`;
}
export function offNotice() {
  const off = [build.origin, ...build.civics].filter(id => build.disabled.includes(id));
  if (!off.length) return '';
  const turnOn = id => button('power', 'turn on', id, 'link', `Turn ${entries[id]?.name || pretty(id)} on for this planet`);
  return `<div class="off-notice"><p>Off on this planet: ${off.map(id => `${ref(id)} (${turnOn(id)})`).join(', ')}.</p>
    <small>This page counts them. The Planet page and Compare leave them out.</small></div>`;
}
export function reviewStatus() {
  const {conflicts, short} = Views.tally(check);
  const tone = Views.ethicsTone(check, {seen: ethicsSeen});
  const lines = [];
  if (short && tone.points === 'note') lines.push(`<p class="review-line is-note"><span class="review-dot" aria-hidden="true"></span> <span>To do: spend ${plural(short, 'ethic point')}.</span> ${button('go', 'Choose ethics', 'ethics', 'link')}</p>`);
  else if (short) lines.push(`<p class="review-line">${mark(false)} <span>${plural(short, 'more ethic point')} needed.</span> ${button('go', 'Choose ethics', 'ethics', 'link')}</p>`);
  if (!build.authority) lines.push(`<p class="review-line${tone.authority === 'bad' ? '' : ' is-note'}">${tone.authority === 'bad' ? mark(false) : '<span class="review-dot" aria-hidden="true"></span>'} <span>No authority picked.</span> ${button('go', 'Choose an authority', 'ethics', 'link')}</p>`);
  const detail = report(check);
  if (!conflicts.length && !lines.length && !detail) lines.push(`<p class="review-line">${mark(true)} <span>No conflicts. Every requirement checks out.</span></p>`);
  else if (!conflicts.length && !short && build.authority) lines.unshift(`<p class="review-line">${mark(true)} <span>No conflicts.</span></p>`);
  return `<section class="review-status" aria-label="Checks">${lines.join('')}${detail}</section>`;
}
// What a conditional modifier waits on: its conditions, or the count the game scales it with.
export function conditionNote({id, trigger, scale, applies}, b) {
  if (scale !== undefined) {
    const label = scaleLabel(scale);
    return `<small>${label ? `Scaled by ${escape(label)} in game.` : 'Scaled in game.'} Not included above.</small>`;
  }
  return `${effectConditions(trigger, id, b)}${applies === false ? '<small>Condition not met.</small>' : ''}`;
}
export function summaryHTML() {
  const picks = pickList();
  if (!picks.length && !valid.traits.length) return `<div class="summary-view">${governmentSummaryHTML()}${ascensionSummaryHTML()}<div class="empty-state">
    <p>Pick an origin, ethics and civics to see what they add up to.</p>
    ${button('go', 'Choose an origin', 'origin', 'primary')}
  </div></div>`;
  const {rows, conditional:apart} = Economy.summarize(picks, {modifiers, conditional}, valid);
  rows.sort((a, b) => modifierLabel(a.stat).localeCompare(modifierLabel(b.stat)));
  const modifierRows = rows.map(({stat, total, sources}) => `<details class="summary-row">
    <summary><span>${modifierHTML(stat)}</span>${statAmount(stat, total, undefined, modifierLabel(stat))}</summary>
    <div class="summary-sources">${sources.map(s => `<div class="stat-row"><span>${ref(s.id)}</span>${statAmount(stat, s.value, undefined, modifierLabel(stat))}</div>`).join('')}</div>
  </details>`).join('');
  const conditionalRows = apart.map(row => `<div class="summary-conditional">
    <div class="stat-row"><span>${ref(row.id)}: ${modifierHTML(row.stat, row.id)}</span>${statAmount(row.stat, row.value, undefined, modifierLabel(row.stat))}</div>
    ${conditionNote(row, valid)}
  </div>`).join('');
  return `<div class="summary-view">
    ${reviewStatus()}
    ${offNotice()}
    ${governmentSummaryHTML()}
    <h3>Empire modifiers</h3>
    ${modifierRows ? `<div class="summary-rows">${modifierRows}</div>` : '<p>These picks add no flat modifiers.</p>'}
    ${ascensionSummaryHTML()}
    ${drawer(`Conditional effects (${apart.length})`, conditionalRows)}
    ${sharedEffects()}
  </div>`;
}
export function variantUnlocks(bases) {
  const contexts = namesakes(bases.flatMap(base => base.items).map(item => entries[item.id]));
  const note = id => contexts.has(id) ? `<small>${escape(contexts.get(id))}</small>` : '';
  const credit = from => from.map(ref).join(', ');
  const statusText = {eligible: 'Eligible, not active', uncertain: 'Condition unconfirmed', inactive: 'Not active'};
  return bases.map(({base, active, activeFrom, items}) => {
    if (!active) {
      const list = items.map(({id, from}) =>
        `<li><span class="unlock-name">${ref(id)}${note(id)}</span><small>${credit(from)}</small></li>`).join('');
      return `<ul class="unlock-list">${list}</ul>`;
    }
    const activeItem = `<li data-base="${escape(base)}">
      <span class="unlock-name">${ref(base)} <span class="swap-badge">→ ${ref(active)}</span>${note(active)}</span>
      <small>${activeFrom ? credit(activeFrom) : 'Active for this empire'}</small>
    </li>`;
    const others = items.filter(item => item.id !== active);
    if (!others.length) return `<div class="unlock-variants" data-base="${escape(base)}"><ul class="unlock-list">${activeItem}</ul></div>`;
    const otherItems = others.map(({id, from, status}) =>
      `<li><span class="unlock-name">${ref(id)}${note(id)}</span><small>${statusText[status]} · ${credit(from)}</small></li>`).join('');
    return `<div class="unlock-variants" data-base="${escape(base)}">
      <ul class="unlock-list">${activeItem}</ul>
      <details class="more-details"><summary>Other variants unlocked (${others.length})</summary><ul class="unlock-list">${otherItems}</ul></details>
    </div>`;
  }).join('');
}
export function unlocksHTML() {
  const {picks, groups} = Views.unlocks(valid);
  if (!picks.length) return '<p class="inspector-hint">Pick an origin, ethics or civics to see what they unlock.</p>';
  const unlocks = groups.map(group => {
    if (group.kind === 'variant') return drawer(`Job variants (${group.bases.length})`, variantUnlocks(group.bases));
    const contexts = namesakes(group.items.map(item => entries[item.id]));
    const items = group.items.map(({id, from}) =>
      `<li><span class="unlock-name">${ref(id)}${contexts.has(id) ? `<small>${escape(contexts.get(id))}</small>` : ''}</span><small>${from.map(ref).join(', ')}</small></li>`).join('');
    return drawer(`${labels[group.kind]} (${group.items.length})`, `<ul class="unlock-list">${items}</ul>`);
  });
  return `<div class="dossier-section"><h2>Unlocks</h2>
    ${unlocks.join('') || '<p>Your picks open nothing that other empires cannot have.</p>'}
  </div>`;
}

export function head() { return stageTitle('Review', 'What your picks add up to.'); }
export function body() { return summaryHTML(); }
