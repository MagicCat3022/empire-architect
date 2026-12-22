import { Rules } from './rules.js';

  const PATH_ORDER = ['Cybernetic', 'Synthetic', 'Genetic', 'Psionic'];

  function list() {
    return Object.values(DATA.entries).filter(entry => entry.kind === 'government');
  }

  function ascensionFlags() {
    const flags = [];
    for (const entry of list()) {
      if (entry.ascension && !flags.includes(entry.ascension.flag)) flags.push(entry.ascension.flag);
    }
    return flags;
  }

  // Every ascension flag is known: the active one is set, the rest are absent.
  function flagContext(active) {
    const flags = {};
    for (const flag of ascensionFlags()) flags[flag] = flag === active;
    return flags;
  }

  function number(value) {
    if (typeof value === 'number') return Number.isFinite(value) ? value : null;
    if (typeof value !== 'string' || !/^[+-]?(?:\d+\.?\d*|\.\d+)$/.test(value.trim())) return null;
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : null;
  }

  function weightOf(rows, build, flags) {
    let weight = 0;
    for (const [key, , value] of rows || []) {
      if (key === 'base' || key === 'add') {
        const amount = number(value);
        if (amount === null) return null;
        if (key === 'base') weight = amount;
        else weight += amount;
      } else if (key === 'modifier' && Array.isArray(value)) {
        const trigger = [];
        let factor = null, add = null;
        for (const row of value) {
          if (row[0] === 'factor') factor = number(row[2]);
          else if (row[0] === 'add') add = number(row[2]);
          else trigger.push(row);
        }
        if (factor === null && add === null) continue;
        if (factor === null && value.some(row => row[0] === 'factor')) return null;
        if (add === null && value.some(row => row[0] === 'add')) return null;
        const applies = trigger.length ? Rules.test(trigger, build, flags) : true;
        if (applies === null) return null;
        if (!applies) continue;
        if (add !== null) weight += add;
        if (factor !== null) weight *= factor;
      }
    }
    return weight;
  }

  function evaluate(build, flags) {
    const candidates = [];
    const unknown = [];
    for (const entry of list()) {
      const possible = Rules.test(entry.possible || [], build, flags);
      if (possible !== true) {
        if (possible === null) unknown.push(entry.id);
        continue;
      }
      const weight = weightOf(entry.weight, build, flags);
      if (weight === null) {
        unknown.push(entry.id);
        continue;
      }
      candidates.push({ id: entry.id, weight });
    }
    if (!candidates.length) {
      return { id: null, name: null, weight: null, ties: [], unknown };
    }
    candidates.sort((a, b) => b.weight - a.weight);
    const top = candidates[0].weight;
    const ties = candidates.filter(candidate => candidate.weight === top).map(candidate => candidate.id);
    const id = ties.length === 1 ? ties[0] : null;
    return {
      id, name: id ? DATA.entries[id].name : null, weight: top, ties, unknown,
    };
  }

  function current(build) {
    return evaluate(build, flagContext(null));
  }

  function ascensions() {
    const groups = new Map();
    for (const entry of list()) {
      const ascension = entry.ascension;
      if (!ascension || groups.has(ascension.flag)) continue;
      groups.set(ascension.flag, {
        path: ascension.path, choice: ascension.choice, flag: ascension.flag, source: ascension.source,
      });
    }
    const pathRank = path => {
      const index = PATH_ORDER.indexOf(path);
      return index === -1 ? PATH_ORDER.length : index;
    };
    return [...groups.values()]
      .map((group, index) => ({ group, index }))
      .sort((a, b) => pathRank(a.group.path) - pathRank(b.group.path) || a.index - b.index)
      .map(({ group }) => group);
  }

  // A path opens through a perk whose potential the build meets, or through an origin or civic that grants it.
  function ascensionAvailable(build, flag) {
    const gate = DATA.ascensionGates?.[flag];
    if (!gate) return true;
    const origins = gate.origins || [];
    const civics = gate.civics || [];
    if (origins.includes(build.origin) || civics.some(id => build.civics.includes(id))) return true;
    const potentials = (gate.perks || []).map(perk => perk.potential).filter(Array.isArray);
    if (!potentials.length) return !origins.length && !civics.length;
    return potentials.some(potential => Rules.test(potential, build, flagContext(null)) !== false);
  }

  function governmentRulerTitle(id) {
    const entry = DATA.entries[id];
    if (!entry) return '';
    const t = entry.titles || {};
    const pair = (male, female) => {
      if (!male && !female) return '';
      return female && female !== male ? `${male} / ${female}` : (male || female);
    };
    return pair(t.ruler, t.rulerFemale);
  }

  // The authority variant an ascension flag swaps in for the build's authority.
  function ascensionAuthority(build, flag) {
    const variants = Object.values(DATA.entries).filter(e =>
      e.kind === 'authority_variant' && e.base === build.authority && e.ascension?.flag === flag);
    const flags = flagContext(flag);
    return variants.find(variant => {
      const trigger = variant.script.find(([key]) => key === 'trigger')?.[2];
      return !trigger || Rules.test(trigger, build, flags) !== false;
    }) || variants[0] || null;
  }

  // The modifier chips an authority variant shows, as the variant's modifier block lists them.
  function variantModifiers(variant) {
    const rows = [];
    if (variant.script.some(([key, , value]) => key === 'hide_modifiers' && value === 'yes')) return rows;
    for (const [key, , block] of variant.script) {
      if (!['modifier', 'planet_modifier', 'country_modifier', 'produces', 'upkeep', 'cost'].includes(key) || !Array.isArray(block)) continue;
      if (block.some(([stat]) => stat === 'custom_tooltip') &&
          block.some(([stat, , value]) => stat === 'show_only_custom_tooltip' && value === 'yes')) continue;
      for (const [stat, , value] of block) {
        if (Array.isArray(value) || !Number.isFinite(+value)) continue;
        const entity = stat.match(/^add_attunement_(.+)$/)?.[1] ||
          (stat.startsWith('the_') && stat.endsWith('_attunement_mult') ? stat.slice(0, -'_attunement_mult'.length) : '');
        if (entity) continue;
        rows.push({ stat, value: +value });
      }
    }
    return rows;
  }

  function sameGovernment(a, b) {
    if (a.id) return a.id === b.id;
    return !b.id && a.ties.length === b.ties.length && a.ties.every(id => b.ties.includes(id));
  }

  // After-ascension cards: each available path that changes the government, with its resulting
  // governments, ruler title change and authority-variant modifier chips.
  function ascensionCards(build) {
    const result = current(build);
    const cards = [];
    for (const r of availableAscensions(build)) {
      if (sameGovernment(r, result)) continue;
      const governments = r.id ? [r.id] : r.ties;
      if (!governments.length) continue;
      const currentIds = new Set(result.id ? [result.id] : result.ties);
      const changed = r.id ? [r.id] : r.ties.filter(id => !currentIds.has(id));
      const changedGovernments = changed.length ? changed : governments;
      const variant = ascensionAuthority(build, r.flag);
      const titles = [...new Set(changedGovernments.map(governmentRulerTitle).filter(Boolean))];
      const oldTitle = result.id ? governmentRulerTitle(result.id) : '';
      cards.push({
        flag: r.flag,
        path: r.path,
        choice: r.choice,
        governments: governments.map(id => ({ id, name: DATA.entries[id]?.name || '' })),
        rulerTitle: titles.length ? {
          from: titles.length === 1 && oldTitle && titles[0] !== oldTitle ? oldTitle : '',
          to: titles.join(' or '),
        } : null,
        variantId: variant?.id || null,
        modifiers: variant ? variantModifiers(variant) : [],
      });
    }
    return cards;
  }

  function evaluateAscensions(build, groups) {
    return groups.map(group => ({
      ...group,
      ...evaluate(build, flagContext(group.flag)),
    }));
  }

  function forAscension(build) {
    return evaluateAscensions(build, ascensions());
  }

  function availableAscensions(build) {
    return evaluateAscensions(build, ascensions().filter(group => ascensionAvailable(build, group.flag)));
  }

  export const Governments = { list, current, forAscension, availableAscensions, ascensionCards };
