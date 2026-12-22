import { $, button, confirmSheet, copyText, dialog, goBack, notify, takeConfirmed, trail } from './dom.js';
import { build, blank, entries, fields, filters, inspected, limit, openShared, persist, prepare, query, saved, setBaseOutput, setCompareIndex, setInspected, setInspectTrail, setLimit, setOriginSort, setPendingPreset, setQuery, setView, shows, speciesName, toggle, pickWheelEthic, escape, limits, pretty, view, wikiRoute, iconImg, loadBuild, STEPS, setPlannerView, setWikiRoute, tab, pushInspectTrail, saveUi, baseJob, discardable, baseOutput, plannerView, inspectTrail } from './state.js';
import { contexts } from './effects.js';
import { closeMenu, openMenu, stepKey, tooltip, inspect, select, renderInspector, renderLayout, renderNav, renderSheet, closeInspector, inspectBack, openScript } from './ui.js';
import { holdRow, picked, setPicked } from './list.js';
import { go, homeOf, setRenderer } from './routing.js';
import { PRESETS, applyPreset, setTraditionTree, setTraditionVariants, shownTradition } from './planet.js';
import { openImport, drawImport, pickDesign, filterDesigns, importEnter, artMissing, openDesign, exportForm, exportDesign, downloadBuild, pickBuildFile, openBuildFile, stored } from './import.js';
import * as species from './species.js';
import * as origin from './origin.js';
import * as ethics from './ethics.js';
import * as civics from './civics.js';
import * as review from './review.js';
import * as planetScreen from './planet.js';
import * as compare from './compare.js';
import { isPicker, pickerKeys } from './picker.js';
import { Wiki } from '../wiki.js';
import '../wiki-catalog.js';
import '../wiki-traditions.js';
import '../wiki-kinds.js';
import '../wiki-search.js';
import '../wiki-entry.js';
import { KeywordGuide } from '../keywords.js';
import { Saves } from '../saves.js';

function stageHead() {
  switch (view) {
    case 'species': return species.head();
    case 'origin': return origin.head();
    case 'ethics': return ethics.head();
    case 'civics': return civics.head();
    case 'review': return review.head();
    case 'planet': return planetScreen.head();
    case 'compare': return compare.head();
  }
}

function stageFoot() {
  const i = STEPS.findIndex(s => s.id === view);
  if (i < 0) return '';
  const back = STEPS[i - 1], next = STEPS[i + 1] || {id:'planet', label:'Planet'};
  return `${back ? button('go', 'Back', back.id, '', `Back to ${back.label}`) : '<span></span>'}${button('go', `Next: ${next.label}`, next.id, 'primary')}`;
}

function renderResults() {
  if (view === 'origin') return origin.render();
  if (view === 'civics') return civics.render();
  if (view === 'planet') return planetScreen.render();
}

// Redraws the screen after a filter changed and puts the focus back on its control.
function renderResultsFrom(selector) {
  setInspected('');
  renderStage();
  renderInspector();
  $('stage-body').scrollTop = 0;
  /** @type {HTMLElement} */ (document.querySelector(selector))?.focus({preventScroll: true});
}

function renderStage() {
  const body = $('stage-body');
  body.className = 'stage-body';
  $('stage-head').innerHTML = stageHead();
  $('stage-foot').innerHTML = stageFoot();
  $('stage-foot').hidden = !$('stage-foot').innerHTML;
  if (view === 'planet') {
    body.setAttribute('role', 'tabpanel');
    body.setAttribute('aria-labelledby', `tab-${tab}`);
  } else {
    body.removeAttribute('role');
    body.removeAttribute('aria-labelledby');
  }
  switch (view) {
    case 'species': species.render(body); break;
    case 'ethics': body.className = 'stage-body wheel-stage'; body.innerHTML = ethics.body(); break;
    case 'review': body.innerHTML = review.body(); break;
    case 'compare': compare.render(); break;
    case 'planet':
      if (tab === 'effects') { body.innerHTML = planetScreen.effectsBody(); break; }
      body.classList.add('results-list');
      planetScreen.render();
      break;
    default: body.classList.add('results-list'); renderResults();
  }
}

function render() {
  prepare();
  contexts.clear();
  renderNav();
  $('import').hidden = view !== 'import';
  if (view !== 'import') document.querySelector('.nav-import').removeAttribute('aria-current');
  else {
    renderLayout();
    Wiki.hide();
    drawImport();
    return;
  }
  if (view === 'wiki') {
    renderLayout();
    Wiki.show(wikiRoute);
    setWikiRoute(undefined);
    return;
  }
  setPlannerView(view);
  Wiki.hide();
  renderSheet();
  renderLayout();
  renderStage();
  renderInspector();
}

  document.addEventListener('click', event => {
    const target = /** @type {HTMLElement} */ (event.target);
    if (target.closest('.skip-link')) {
      event.preventDefault();
      $(view === 'wiki' ? 'wiki-view' : 'stage').focus({preventScroll: true});
      return;
    }
    if (!target.closest('.menu-wrap')) closeMenu();
    const jobCard = /** @type {HTMLElement} */ (target.closest('[data-job-focus]'));
    if (jobCard && !target.closest('button')) {
      inspect(`#effects:${jobCard.dataset.jobFocus}`);
      return;
    }
    // A click anywhere on a trait row takes or removes the trait; its links keep their own action.
    const traitRow = /** @type {HTMLElement} */ (target.closest('[data-trait-row]'));
    const el = target.closest('button') || traitRow?.querySelector('button.trait-name:enabled');
    if (!el) return;
    const {action, value:id, delta} = el.dataset;
    const within = !!el.closest('#inspector');
    // Focus goes back to the menu button first, so a dialog the item opens returns focus there when it closes.
    if (el.closest('#menu')) {
      closeMenu();
      $('menu-btn').focus({preventScroll: true});
    }
    if (action === 'inspect' && view === 'wiki') return Wiki.open(id);
    // The import screen has no inspector: its rows show their game text on hover.
    if (action === 'inspect' && view === 'import') return;
    // A link in a tooltip opens with the tooltip's trail, so the page keeps its context and a way back.
    const tipTrail = !within && /** @type {HTMLElement} */ (el.closest('.game-tip [data-context]'))?.dataset.context.split(' ');
    if (action === 'inspect' && tipTrail) {
      inspect(id);
      for (const x of tipTrail.filter(x => x !== id)) pushInspectTrail(x);
      renderInspector();
      return;
    }

    switch (action) {
      case 'base-output':
        setBaseOutput(!baseOutput);
        for (const tip of document.querySelectorAll('.tip-stats')) tip.classList.toggle('show-base', baseOutput && !!tip.querySelector('.tip-toggle'));
        for (const toggle of document.querySelectorAll('.tip-toggle')) toggle.setAttribute('aria-pressed', String(baseOutput));
        return;
      case 'close-modal': dialog.close(); return;
      case 'back': return goBack();
      case 'confirm-no': return trail.length ? goBack() : dialog.close();
      case 'confirm-yes': return takeConfirmed()?.();
      case 'menu': return $('menu').hidden ? openMenu() : closeMenu();
      case 'about': return inspect('#about', within);
      case 'set-climate':
        build.climate = id;
        break;
      case 'go': return go(id);
      case 'planet-tab':
        go('planet', {tab:id});
        $(`tab-${id}`).focus({preventScroll: true});
        return;
      case 'jump': {
        const {view:next, ...options} = homeOf(id);
        go(next, options);
        return next === 'wiki' ? undefined : inspect(id);
      }
      case 'toggle-sheet': {
        const open = document.body.classList.toggle('show-build');
        document.querySelector('[data-action="toggle-sheet"][aria-expanded]').setAttribute('aria-expanded', String(open));
        return;
      }
      case 'open-inspector': document.body.classList.add('show-inspector'); return;
      case 'close-inspector':
        closeInspector();
        return;
      case 'inspect-back':
        inspectBack();
        return;
      case 'inspect': return inspect(id, within);
      case 'focus': return inspect(id);
      case 'tree-open': {
        const focus = el.dataset.focus || (within ? inspected : '');
        const here = view === 'planet' && tab === 'tradition';
        if (here) {
          setTraditionTree(id);
          setQuery('');
          renderStage();
          renderInspector();
          $('stage-body').scrollTop = 0;
        } else go('wiki', {kind: 'tradition', tree: id});
        return focus ? inspect(entries[focus]?.kind === 'tradition' ? shownTradition(focus) : focus) : undefined;
      }
      case 'tree-back':
        setTraditionTree('');
        renderStage();
        $('stage-body').scrollTop = 0;
        return;
      case 'tree-variants':
        setTraditionVariants(id);
        renderStage();
        return;
      case 'pick-species': {
        // The traits the old class gave go with it.
        const given = DATA.classTraits?.[build.species] || [];
        build.traits = build.traits.filter(trait => !given.includes(trait));
        build.species = id;
        break;
      }
      case 'pick-trait':
        build.traits = build.traits.includes(id) ? build.traits.filter(trait => trait !== id) : [...build.traits, id];
        break;
      case 'trait-filter':
        species.setJobFilter(id);
        renderStage();
        return;
      case 'rebuild-data':
        /** @type {any} */ (window).__TAURI__.core.invoke('rebuild_data');
        return;
      case 'clear-query':
        setQuery('');
        setLimit(50);
        $('query').value = '';
        renderResults();
        if (isPicker(view)) renderInspector();
        $('query').focus({preventScroll: true});
        return;
      case 'filter': case 'filter-add': case 'filter-remove': {
        const picked = filters[view];
        filters[view] = picked.includes(id) ? picked.filter(key => key !== id) : [...picked, id];
        // A suggestion replaces the text that found it.
        if (action === 'filter-add') setQuery('');
        renderResultsFrom(action === 'filter' ? `[data-action="filter"][data-value="${CSS.escape(id)}"]` : '#query');
        return;
      }
      case 'show-more':
        shows[view] = 'all';
        renderResultsFrom('#can-take');
        return;
      case 'show':
        shows[view] = id;
        setLimit(50);
        renderStage();
        $('stage-body').scrollTop = 0;
        return;
      case 'wheel-ethic':
        pickWheelEthic(build, id);
        select(id);
        break;
      case 'clear-ethics':
        build.ethics = [];
        break;
      case 'wheel-authority':
        toggle(build, id);
        select(id);
        break;
      case 'step': {
        const k = entries[id]?.kind;
        if (!k || !fields[k]) return;
        const nextVal = Math.max(1, (build[fields[k]][id] || 0) + Number(delta));
        build[fields[k]][id] = nextVal;
        break;
      }
      case 'months':
        build.months = Math.max(1, Number(id) || 12);
        persist();
        renderInspector();
        return;
      case 'toggle': {
        const row = el.closest('#stage-body .entry');
        if (row && !isPicker(view)) setPicked({id, top: row.getBoundingClientRect().top});
        if (entries[id]?.kind==='ethic') pickWheelEthic(build,id);
        else toggle(build, id);
        if (!isPicker(view)) break;
        // The pick moves to another group; the list keeps its scroll and the keyboard its button.
        persist();
        render();
        /** @type {HTMLElement} */ (document.querySelector(`${within ? '#inspector' : '#stage-body'} [data-action="toggle"][data-value="${CSS.escape(id)}"]`))?.focus({preventScroll: true});
        return;
      }
      case 'power': {
        const off = build.disabled.includes(id);
        build.disabled = off ? build.disabled.filter(x => x !== id) : [...build.disabled, id];
        break;
      }
      case 'preset-apply':
        setPendingPreset('');
        if (!applyPreset(id)) break;
        notify(`Applied ${PRESETS.find(p => p.id === id).name}`);
        break;
      case 'preset-cancel':
        setPendingPreset('');
        renderStage();
        return;
      case 'simulate':
        build.jobs[baseJob(id)] ||= limits.popUnit;
        dialog.close(); persist();
        go('planet', {tab:'job'});
        return inspect(id);
      case 'save': case 'save-copy': {
        const {outcome} = Saves.save(saved, build, action === 'save-copy');
        if (outcome !== 'updated') setCompareIndex(0);
        notify({updated:`Saved "${build.name}"`, added:`Saved "${build.name}"`, copied:`Saved a copy "${build.name}"`}[outcome]);
        break;
      }
      case 'saved': return stored();
      case 'game-import': return openImport();
      case 'design-pick': return pickDesign(id);
      case 'game-open': return openDesign(id);
      case 'game-export-form': return exportForm();
      case 'game-export': return exportDesign();
      case 'download-build': return downloadBuild();
      case 'load-build-file': return pickBuildFile();
      case 'copy':
        Saves.duplicate(saved, +id);
        stored(); break;
      case 'delete': {
        const target = saved[+id];
        return confirmSheet('Delete this saved empire?', `"${escape(target.name)}" is removed from this browser.`, 'Delete', () => {
          saved.splice(saved.indexOf(target), 1);
          if (build.savedId === target.savedId) delete build.savedId;
          setCompareIndex(0);
          persist();
          render();
          stored();
        });
      }
      case 'copy-build': {
        const lines = Saves.summary(build, id => entries[id]?.name || DATA.traits?.[id]?.name || pretty(id)).split('\n');
        lines.splice(1, 0, `Species type: ${speciesName(build)}`);
        lines.push('Made with Empire Architect');
        return copyText(lines.join('\n'), 'Copied the build summary.');
      }
      case 'copy-link':
        return copyText(location.href.split('#')[0] + Saves.encode(build), 'Copied a link that opens this build.');
      case 'against':
        dialog.close(); setCompareIndex(+id); return go('compare');
      case 'load': case 'new': {
        const next = action === 'load' ? structuredClone(saved[id]) : blank();
        return discardable(() => {
          loadBuild(next);
          dialog.close(); persist(); go(action === 'load' ? 'review' : 'species');
        });
      }
      default: return;
    }
    persist();
    render();
    if (picked) {
      holdRow(picked);
      setPicked(null);
    }
  });

  window.addEventListener('resize', () => { if (isPicker(view)) renderResults(); });

  window.addEventListener('hashchange', () => {
    if (!openShared()) return;
    dialog.close();
    go('review');
  });

  // Steps into and out of the Encyclopedia through browser history; wiki.js handles steps within it.
  window.addEventListener('popstate', () => {
    if (view !== 'wiki' && Wiki.parse(location.hash)) go('wiki');
    else if (view === 'wiki' && !location.hash) go(plannerView);
  });

  dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });

  document.addEventListener('pointerover', event => {
    const row = /** @type {HTMLElement} */ (/** @type {HTMLElement} */ (event.target).closest('[data-trait-row]'));
    if (row) species.focusTrait(row.dataset.traitRow);
  });

  document.addEventListener('keydown', event => {
    const target = /** @type {HTMLElement} */ (event.target);
    if (event.key === 'Enter' && target.id === 'design-name') {
      exportDesign();
      return;
    }
    if (event.key === 'Enter' && view === 'import' && !dialog.open && $('menu').hidden && importEnter(target)) {
      event.preventDefault();
      return;
    }
    if (pickerKeys(event)) return;
    const planetTab = /** @type {HTMLElement} */ (target.closest('[role="tab"]'));
    if (planetTab) {
      const tabs = /** @type {HTMLElement[]} */ ([...planetTab.parentElement.children]);
      const to = stepKey(event.key, tabs.indexOf(planetTab), tabs.length, ['ArrowLeft', 'ArrowRight']);
      if (to < 0) return;
      event.preventDefault();
      tabs[to].click();
      return;
    }
    if ($('menu').hidden) {
      if (target.id !== 'menu-btn' || (event.key !== 'ArrowDown' && event.key !== 'ArrowUp')) return;
      event.preventDefault();
      openMenu(event.key === 'ArrowUp');
      return;
    }
    if (event.key === 'Escape') {
      closeMenu();
      $('menu-btn').focus({preventScroll: true});
      return;
    }
    if (event.key === 'Tab') {
      closeMenu();
      return;
    }
    const items = [...$('menu').querySelectorAll('[role="menuitem"]')];
    const to = stepKey(event.key, items.indexOf(document.activeElement), items.length, ['ArrowUp', 'ArrowDown']);
    if (to < 0) return;
    event.preventDefault();
    items[to].focus({preventScroll: true});
  });

  // Image errors do not bubble, so the capture phase catches them.
  document.addEventListener('error', event => {
    const image = /** @type {HTMLElement} */ (event.target);
    if (image.matches?.('#import img[data-art]')) artMissing(/** @type {HTMLImageElement} */ (image));
  }, true);

  document.addEventListener('input', event => {
    const field = /** @type {HTMLInputElement} */ (event.target);
    if (field.id === 'design-filter') return filterDesigns(field.value);
    const t = /** @type {HTMLInputElement} */ (event.target);
    if (t.id === 'name') { build.name = t.value; persist(); }
    if (t.id === 'trait-query') { species.setTraitQuery(t.value); species.renderTraitList(); }
    if (t.id === 'query') {
      setQuery(t.value);
      setLimit(50);
      $('stage-body').scrollTop = 0;
      // Typing moves the panel to the first match.
      if (isPicker(view)) setInspected('');
      renderResults();
      if (isPicker(view)) renderInspector();
    }
  });

  document.addEventListener('change', event => {
    const t = /** @type {HTMLInputElement} */ (event.target);
    if (t.id === 'can-take') {
      shows[view] = t.checked ? 'fit' : 'all';
      renderResultsFrom('#can-take');
      return;
    }
    if (t.id === 'build-file') {
      if (t.files.length) openBuildFile(t.files[0]);
      return;
    }
    if (t.id==='climate' || t.id==='resort') {
      if (t.id === 'resort') build.resort = t.checked;
      else build.climate = t.value;
      persist();
      render();
      return;
    }
    if (t.id === 'preset') {
      setPendingPreset('');
      if (t.value && Object.keys(build.jobs).length) {
        setPendingPreset(t.value);
        renderStage();
      } else if (t.value && applyPreset(t.value)) {
        notify(`Applied ${PRESETS.find(p => p.id === t.value).name}`);
        persist();
        render();
      } else renderStage();
      return;
    }
    if (t.id === 'against') { setCompareIndex(+t.value); return renderStage(); }
    if (t.id === 'origin-sort') {
      setOriginSort(t.value === 'name' ? 'name' : 'game');
      saveUi();
      renderStage();
      $('stage-body').scrollTop = 0;
      $('origin-sort').focus({preventScroll: true});
      return;
    }
    if (t.id === 'name') {
      build.name = t.value.trim() || 'New Empire';
      t.value = build.name;
      persist();
      if (view === 'compare') renderStage();
      return;
    }
    if (t.type !== 'number') return;
    const field = t.id === 'months' ? null : fields[entries[t.dataset.id].kind];
    if (!t.value || !t.validity.valid || !Number.isSafeInteger(t.valueAsNumber)) {
      t.value = field ? build[field][t.dataset.id] : build.months;
      return;
    }
    if (!field) build.months = t.valueAsNumber;
    else build[field][t.dataset.id] = t.valueAsNumber;
    persist();
    render();
  });

  // A refresh keeps the search, the open entry, the filters and the scroll positions. The record
  // lives in sessionStorage, so it belongs to this tab and a new tab starts fresh.
  const sessionKey = 'eac.planner.session';
  window.addEventListener('pagehide', () => {
    const record = {view, query, limit, inspected, inspectTrail, shows, filters,
      stage: $('stage-body').scrollTop, inspector: $('inspector').scrollTop, page: window.scrollY};
    try { sessionStorage.setItem(sessionKey, JSON.stringify(record)); }
    catch { /* Without storage a refresh starts at the top of the view. */ }
  });
  let restored = null;
  try { restored = JSON.parse(sessionStorage.getItem(sessionKey)); }
  catch { /* An unreadable record restores nothing. */ }
  const known = id => id === '' || !!entries[id] || /^#/.test(id);

  setRenderer(render);
  KeywordGuide.install(tooltip);
  Wiki.mount($('wiki-view'), {go, entryIcon: iconImg, openScript});
  if (Wiki.parse(location.hash)) setView('wiki');
  if (openShared()) setView('review');
  else if (restored?.view === view) {
    setQuery(typeof restored.query === 'string' ? restored.query : '');
    setLimit(Math.max(50, +restored.limit || 50));
    if (typeof restored.inspected === 'string' && known(restored.inspected)) {
      setInspected(restored.inspected);
      setInspectTrail((restored.inspectTrail || []).filter(id => typeof id === 'string' && known(id)));
      if (inspected) document.body.classList.add('show-inspector');
    }
    for (const key of Object.keys(shows)) if (typeof restored.shows?.[key] === 'string') shows[key] = restored.shows[key];
    for (const key of Object.keys(filters)) {
      if (Array.isArray(restored.filters?.[key])) filters[key] = restored.filters[key].filter(k => typeof k === 'string');
    }
  }
  render();
  if (restored?.view === view) requestAnimationFrame(() => {
    $('stage-body').scrollTop = +restored.stage || 0;
    $('inspector').scrollTop = +restored.inspector || 0;
    window.scrollTo(0, +restored.page || 0);
  });
