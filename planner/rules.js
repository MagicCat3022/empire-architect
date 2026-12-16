(() => {
  'use strict';

  const yes = { ok: true }, no = { ok: false }, unknown = { ok: null };
  const lists = new Set(['ethics', 'civics', 'authority', 'origin', 'country_type', 'traits',
    'species_archetype', 'species_class', 'graphical_culture', 'preferred_planet_class', 'ship_categories']);
  const localScope = /^(?:(?:owner|controller|planet|colony|carrier|this|root)\.)*(?:owner|controller|planet|colony|carrier|this|root)$/;
  const metadata = new Set(['text', 'fail_text', 'show_if_met', 'show_at_empire_creation',
    'show_if_trigger_false', 'show_trigger_if_true', 'limit']);
  const get = (script, key) => script.find(row => row[0] === key)?.[2];
  const classOf = id => DATA.speciesClasses?.find(c => c.id === id);
  const scopes = new Set(['owner', 'prev', 'planet', 'colony', 'carrier', 'this', 'root', 'from',
    'controller', 'species', 'solar_system', 'ruler', 'leader', 'overlord', 'sector', 'capital_scope',
    'target', 'fleet', 'orbital_defence']);
  const scopeBlocks = new Set(['prev', 'from', 'solar_system', 'ruler', 'leader', 'overlord', 'sector',
    'capital_scope', 'target', 'fleet', 'orbital_defence']);
  const smallWords = new Set(['a', 'an', 'and', 'as', 'at', 'by', 'for', 'from', 'in', 'of', 'on', 'or', 'the', 'to', 'with']);
  const titleWords = text => text.replaceAll('_', ' ').split(/\s+/).filter(Boolean)
    .map((word, i) => i && smallWords.has(word.toLowerCase()) ? word.toLowerCase() : word[0].toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');
  const conceptName = id => typeof GLOSSARY === 'undefined' ? undefined : GLOSSARY.terms?.['concept:' + id]?.name;
  const unscope = id => {
    const parts = id.split('.');
    while (parts.length > 1 && scopes.has(parts[0].toLowerCase())) parts.shift();
    return parts.join('.');
  };
  const isScopeBlock = key => key.includes('.') ? scopes.has(key.split('.')[0].toLowerCase()) : scopeBlocks.has(key);
  const scopePhrase = key => {
    const words = unscope(key).replaceAll('_', ' ').replaceAll('.', ' ');
    if (words === 'solar system') return 'its star system';
    if (words === 'prev' || words === 'from') return 'the previous scope';
    if (words === 'capital scope') return 'the capital';
    return `the ${words}`;
  };
  const planetClass = id => {
    const direct = DATA.entries[id]?.name || conceptName(id);
    if (direct) return direct;
    const mutations = conceptName('trait_auto_' + id + '_preference');
    if (mutations) return mutations.replace(/ Mutations$/, '');
    if (id.endsWith('_habitable')) {
      const base = id.slice(0, -'_habitable'.length);
      const baseName = DATA.entries[base]?.name || conceptName(base);
      if (baseName) return baseName;
    }
    return titleWords(id.replace(/^pc_/, ''));
  };
  const modifierName = key => DATA.modifierNames?.[key] || titleWords(key.replace(/_(?:add|mult)$/, ''));
  const valueName = key => {
    const raw = key.split('|')[0];
    const base = raw.replace(/_(?:value|raw)$/, '');
    return DATA.entries[raw]?.name || DATA.entries[base]?.name || conceptName(raw) || conceptName(base) || titleWords(base);
  };
  const displayIdentifier = id => {
    const stripped = unscope(id);
    const colon = stripped.indexOf(':');
    if (colon !== -1) {
      const kind = stripped.slice(0, colon).split('.').pop().toLowerCase();
      const target = stripped.slice(colon + 1);
      if (kind === 'modifier') return modifierName(target);
      if (kind === 'value') return valueName(target);
      if (kind === 'event_target') return titleWords(target);
    }
    return stripped.replaceAll('_', ' ').replaceAll('.', ' ');
  };
  const name = id => {
    if (DATA.entries[id]?.name) return DATA.entries[id].name;
    if (classOf(id)?.name) return classOf(id).name;
    if (id.startsWith('pc_')) {
      if (id.endsWith('_preference')) return `${planetClass(id.slice(0, -'_preference'.length))} preference`;
      return planetClass(id);
    }
    if (id.startsWith('ap_')) return titleWords(id.slice(3));
    if (id.startsWith('resolution_')) return titleWords(id.slice('resolution_'.length));
    if (id.startsWith('d_')) return conceptName(id) || titleWords(id.slice(2)).replace(/ Blocker$/, ' (blocker)');
    if (id.startsWith('tr_')) return titleWords(id.slice(3));
    if (id.startsWith('civic_')) return titleWords(id.slice(6));
    if (id.startsWith('tenet_')) return titleWords(id.slice(6));
    if (id.startsWith('col_')) return titleWords(id.slice(4));
    if (id.startsWith('pm_')) return titleWords(id.slice(3));
    if (id.startsWith('menp_')) return titleWords(id.slice(5));
    if (id.startsWith('r_')) return titleWords(id.slice(2));
    if (id.includes(':')) return displayIdentifier(id);
    if (id.includes('.')) return unscope(id).replaceAll('_', ' ').replaceAll('.', ' ');
    return id.replaceAll('_', ' ');
  };
  const countryTypes = {
    default: 'a regular empire',
    fallen_empire: 'a Fallen Empire',
    awakened_fallen_empire: 'an Awakened Fallen Empire',
    awakened_marauders: 'the Awakened Marauders',
    exiled: 'an exiled empire',
  };
  const districtName = id => {
    const base = id.replace(/^district_/, '');
    return DATA.entries[id]?.name || conceptName(id) || conceptName(base + '_district') || titleWords(base);
  };
  const zoneName = id => {
    const base = id.replace(/^zone_/, '');
    return conceptName(id) || DATA.entries[id]?.name || titleWords(base);
  };
  const archetypes = { ROBOT: 'Mechanical' };
  const archetypeName = id => archetypes[id] || id[0] + id.slice(1).toLowerCase();
  // A species_class operand that names another scope's species, not a class.
  const scoped = /^(?:FROM|ROOT|THIS|PREV)(?:\.|$)|[$.]/;

  // Only unconditional requirements can establish a fact for other choices. A
  // species mentioned inside an alternative need not be the founder species.
  function profile(ctx) {
    if (ctx.profile) return ctx.profile;
    const p = ctx.profile = { traits: new Set(), flags: new Set(), species: new Map() };
    const b = ctx.build;
    for (const id of [b.origin, b.authority, ...b.civics]) {
      const entry = DATA.entries[id];
      if (!entry) continue;
      let preference;
      for (const [key, , value] of entry.script) {
        if (key === 'traits') for (const [k, , v] of value) if (k === 'trait') p.traits.add(v);
        if (key === 'flags') for (const [, , flag] of value) p.flags.add(flag);
        if (key === 'habitability_preference' || key === 'homeworld') preference = value;
        if (key !== 'potential' && key !== 'possible') continue;
        for (const [field, , rule] of value) {
          if (field === 'is_nomadic') {
            if (rule === 'yes') p.nomadic = entry;
            if (rule === 'no') p.settled = entry;
          }
          if (field !== 'species_archetype' && field !== 'species_class') continue;
          if (p.species.has(field)) continue;
          const required = get(rule, 'value');
          const choices = get(rule, 'OR');
          const banned = get(rule, 'NOT') ?? get(rule, 'NOR');
          const values = list => list.filter(([k]) => k === 'value').map(row => row[2]);
          if (required) p.species.set(field, { id, values: [required] });
          else if (choices?.every(([k]) => k === 'value' || k === 'text')) {
            p.species.set(field, { id, values: values(choices) });
          } else if (rule.length === 1 && Array.isArray(banned) && banned.every(([k]) => k === 'value' || k === 'text')) {
            p.species.set(field, { id, excluded: values(banned) });
          }
        }
      }
      p.preference ??= preference;
    }
    return p;
  }

  // The founder species class the empire creator was given, if any.
  const chosenClass = build => build.species ? classOf(build.species) : undefined;

  function species(ctx, field, value) {
    const chosen = chosenClass(ctx.build);
    if (chosen) {
      if (scoped.test(value)) return null;
      return (field === 'species_class' ? chosen.id : chosen.archetype) === value;
    }
    const rule = profile(ctx).species.get(field);
    if (!rule || ctx.design === rule.id) return null;
    if (rule.excluded) return rule.excluded.includes(value) ? false : null;
    if (!rule.values.includes(value)) return false;
    return rule.values.length === 1 ? true : null;
  }

  function startsWithTech(ctx, id) {
    const tech = DATA.entries[id];
    if (!tech || get(tech.script, 'start_tech') !== 'yes') return false;
    if (ctx.stack?.has(id)) return null;
    (ctx.stack ??= new Set()).add(id);
    let granted = true;
    for (const [key, , rule] of tech.script) {
      if (key !== 'potential' && key !== 'starting_potential') continue;
      const result = group(ctx, rule).ok;
      if (result !== true) granted = result;
      if (granted === false) break;
    }
    ctx.stack.delete(id);
    return granted;
  }

  function matches(ctx, field, id) {
    const b = ctx.build;
    switch (field) {
      case 'civics': return ctx.design !== id && b.civics.includes(id);
      case 'ethics': return b.ethics.includes(id);
      case 'origin': return ctx.design !== id && b.origin === id;
      case 'authority': return b.authority === id;
      case 'country_type': return id === 'default';
      case 'technology': return b.technologies.includes(id) || startsWithTech(ctx, id);
      case 'tradition': return b.traditions.includes(id);
      case 'building': return buildingCount(ctx, id) > 0;
      case 'traits': return profile(ctx).traits.has(id) || null;
      case 'species_archetype': case 'species_class': return species(ctx, field, id);
      case 'preferred_planet_class': {
        const preferred = profile(ctx).preference;
        return preferred ? preferred === id : null;
      }
      default: return null;
    }
  }

  function compare(count, op, value) {
    if (!Number.isFinite(+value)) return null;
    switch (op) {
      case '=': return count === +value;
      case '!=': return count !== +value;
      case '<': return count < +value;
      case '>': return count > +value;
      case '<=': return count <= +value;
      case '>=': return count >= +value;
      default: return null;
    }
  }

  // Construction conditions see the colony before the last copy goes up.
  function buildingCount(ctx, id) {
    return (ctx.build.buildings[id] || 0) - (ctx.placing === id ? 1 : 0);
  }

  function substitute(ctx, value) {
    if (typeof value !== 'string' || !value.includes('$')) return value;
    return value.replace(/\$([^$]+)\$/g, (token, arg) => ctx.args?.[arg] ?? token);
  }

  function countTest(ctx, key, rule) {
    const id = substitute(ctx, get(rule, key === 'num_assigned_jobs' ? 'job' : 'type'));
    const value = rule.find(([k]) => k === 'value');
    if (!id || id.includes('$') || !value) return null;
    let count = 0;
    if (key === 'num_assigned_jobs') count = ctx.build.jobs[id] || 0;
    if (key === 'num_buildings' && get(rule, 'disabled') !== 'yes') count = buildingCount(ctx, id);
    return compare(count, value[1], substitute(ctx, value[2]));
  }

  function atom(ctx, result, invert, key, value) {
    if (invert && result !== null) result = !result;
    if (!ctx.explain) return result ? yes : result === null ? unknown : no;
    return { ok: result, key, value, invert };
  }

  function scripted(ctx, key, rule, args, invert) {
    if (ctx.stack?.has(key)) return atom(ctx, null, invert, key, args);
    const outer = ctx.args;
    if (Array.isArray(args)) {
      const params = Object.create(null);
      for (const [k, , v] of args) params[k] = substitute(ctx, v);
      ctx.args = params;
    } else if (args === 'no') invert = !invert;
    else if (args !== 'yes') return atom(ctx, null, invert, key, args);
    (ctx.stack ??= new Set()).add(key);
    const result = group(ctx, rule, '', false, invert);
    ctx.stack.delete(key);
    ctx.args = outer;
    return result;
  }

  const membership = {
    has_ethic: 'ethics', has_authority: 'authority', has_origin: 'origin',
    has_civic: 'civics', has_valid_civic: 'civics', is_country_type: 'country_type',
    has_technology: 'technology', has_tradition: 'tradition', has_active_tradition: 'tradition',
    has_building: 'building', has_active_building: 'building', is_archetype: 'species_archetype',
  };

  function term(ctx, raw, op, val, field, invert) {
    const id = substitute(ctx, raw);
    const key = id.toLowerCase().replace(/\?$/, '');
    const value = substitute(ctx, val);
    const block = Array.isArray(value);
    if (op === '!=' && key !== 'capital_tier') invert = !invert;
    if (block) {
      switch (key) {
        case 'and': case 'hidden_trigger': case 'custom_tooltip':
          return group(ctx, value, field, false, invert);
        case 'or': return group(ctx, value, field, true, invert);
        case 'nor': case 'not': return group(ctx, value, field, true, !invert);
        case 'nand': return group(ctx, value, field, false, !invert);
        case 'country_trigger': return atom(ctx, false, invert, 'country_type', 'existing empire');
        case 'num_buildings': case 'num_assigned_jobs': case 'num_zones':
          return atom(ctx, countTest(ctx, key, value), invert, key, value.map(([k, o, v]) => [k, o, substitute(ctx, v)]));
      }
      if (lists.has(key)) return group(ctx, value, key, false, invert);
      if (localScope.test(key)) return group(ctx, value, '', false, invert);
      if (key === 'owner_species' || key === 'founder_species' || key === 'species') return group(ctx, value, 'founder', false, invert);
    }
    if (!block && value.includes('$')) return atom(ctx, null, invert, key, value);
    if (Object.hasOwn(DATA.triggers, id)) return scripted(ctx, id, DATA.triggers[id], value, invert);
    if (block) {
      const result = atom(ctx, null, invert, key, value);
      if (!ctx.explain || !isScopeBlock(key)) return result;
      const positive = label(group(ctx, value, field, false, false));
      const negative = label(group(ctx, value, field, false, true));
      result.scope = invert ? negative : positive;
      result.scopeTexts = [positive, negative];
      return result;
    }
    const list = key === 'value' || !key ? field : membership[key];
    if (list) {
      const result = atom(ctx, matches(ctx, list, value), invert, list, value);
      if (ctx.explain && result.ok === false && (list === 'species_archetype' || list === 'species_class')) {
        result.conflict = ctx.build.species && chosenClass(ctx.build) ? ctx.build.species : profile(ctx).species.get(list).id;
      }
      return result;
    }

    let result = null;
    switch (key) {
      case 'always': case 'has_owner': case 'is_scope_valid': result = true; break;
      case 'is_ai': case 'is_primitive': case 'has_branch_office': result = false; break;
      case 'is_nomadic': {
        const p = profile(ctx);
        result = p.nomadic && p.settled ? null : Boolean(p.nomadic);
        break;
      }
      case 'has_climate': return atom(ctx, ctx.build.climate ? ctx.build.climate === value : null, invert, key, value);
      case 'has_modifier': return atom(ctx, value === 'resort_colony' ? Boolean(ctx.build.resort) : null, invert, key, value);
      case 'has_carrier_flag': return atom(ctx, false, invert, key, value);
      case 'has_country_flag': {
        const known = ctx.flags && Object.hasOwn(ctx.flags, value);
        // The game sets fallen_empire_<n> only on Fallen Empires, which start with an Elder Race origin.
        const elder = /^fallen_empire_\d$/.test(value) && !ctx.build.origin?.startsWith('origin_fallen_empire') ? false : null;
        return atom(ctx, known ? ctx.flags[value] : profile(ctx).flags.has(value) || elder, invert, key, value);
      }
      case 'has_trait': return atom(ctx, field === 'founder' ? matches(ctx, 'traits', value) : null, invert, 'traits', value);
      case 'exists': {
        const target = value.toLowerCase();
        const exists = localScope.test(target) || target === 'founder_species' || target === 'owner_species';
        return atom(ctx, exists ? true : target === 'branch_office_owner' ? false : null, invert, key, value);
      }
      case 'capital_tier': {
        let tier = 0;
        for (const id in ctx.build.buildings) {
          if (buildingCount(ctx, id) > 0 && DATA.entries[id]) tier = Math.max(tier, +get(DATA.entries[id].script, 'capital_tier') || 0);
        }
        return atom(ctx, tier ? compare(tier, op, value) : null, invert, key, `${op} ${value}`);
      }
    }
    if (value === 'no') invert = !invert;
    return atom(ctx, result, invert, key, value);
  }

  // If a limit depends on live game state, only a result shared by both
  // branches is certain. A chain without a matching branch imposes no rule.
  function conditional(ctx, script, index, end, field, invert) {
    if (index === end) return atom(ctx, true, invert, 'always', 'yes');
    const body = script[index][2];
    const limit = get(body, 'limit');
    const gate = limit ? group(ctx, limit) : yes;
    const taken = gate.ok === false ? null : group(ctx, body, field, false, invert);
    if (gate.ok) return taken;
    const skipped = conditional(ctx, script, index + 1, end, field, invert);
    if (!taken) return skipped;
    if (taken.ok !== skipped.ok) return gate;
    if (!ctx.explain || taken.ok) return taken;
    return { ok: taken.ok, any: true, parts: [taken, skipped] };
  }

  function skipped(key, value, field) {
    return metadata.has(key) || (key === 'add' && field === 'limit_modifier') || (!key && value === 'optimize_memory') ||
      (key === 'is_scope_valid' && value === 'yes') ||
      (key === 'custom_tooltip' && !Array.isArray(value));
  }

  function group(ctx, script, field = '', any = false, invert = false) {
    // De Morgan's laws keep negation on the leaves, including the reason shown
    // for a forbidden choice inside a nested list.
    any = any !== invert;
    let result = any ? no : yes, parts;
    for (let i = 0; i < script.length; i++) {
      const [key, op, value] = script[i];
      if (skipped(key, value, field)) continue;
      let part;
      if (key === 'if') {
        const start = i;
        while (script[i + 1]?.[0] === 'else_if') i++;
        if (script[i + 1]?.[0] === 'else') i++;
        part = conditional(ctx, script, start, i + 1, field, invert);
      } else part = term(ctx, key, op, value, field, invert);
      if (part.ok === any && (any || !ctx.explain)) return part;
      if (part.ok === false && !any) result = no;
      else if (part.ok === null && (any || result !== no)) result = unknown;
      if (ctx.explain && !part.ok) (parts ??= []).push(part);
    }
    if (!parts) return result;
    return parts.length === 1 ? parts[0] : { ok: result.ok, any, parts };
  }

  function unavailable(issue) {
    if (!issue.parts) return issue.key === 'always' || issue.key === 'country_type';
    return issue.any ? issue.parts.every(unavailable) : issue.parts.some(unavailable);
  }

  function label(issue) {
    const { key, value, parts, invert, scope } = issue;
    if (parts) {
      const choices = issue.any ? parts.filter(part => !unavailable(part)) : parts;
      const alternatives = choices.map(part => {
        const text = label(part);
        return part.parts && part.any !== issue.any ? `(${text})` : text;
      });
      return [...new Set(alternatives)].join(issue.any ? ' or ' : ' and ');
    }
    if (scope) return `${scopePhrase(key)}: ${scope}`;
    const not = invert ? 'not ' : '';
    if (key === 'has_country_flag') {
      ascensionFlags ??= new Map(Object.values(DATA.entries).filter(e => e.ascension).map(e => [e.ascension.flag, e.ascension]));
      const choice = ascensionFlags.get(value);
      if (choice) return `${invert ? 'did not choose' : 'chose'} ${choice.choice} on the ${choice.path} path`;
      return `${not}a game event flag`;
    }
    switch (key) {
      case 'country_type': return `${not}${countryTypes[value] || `country type ${name(value)}`}`;
      case 'species_archetype': return `a ${invert ? 'non-' : ''}${archetypeName(value)} species`;
      case 'species_class': return `a ${invert ? 'non-' : ''}${classOf(value)?.name || value} species`;
      case 'preferred_planet_class': return `${not}a ${name(value.replace(/^pc_/, ''))} homeworld`;
      case 'traits': return `${not}the ${name(value.replace(/^trait_/, ''))} trait`;
      case 'uses_district_set': return `${invert ? 'does not use' : 'uses'} the ${conceptName(value) || titleWords(name(value))} district set`;
      case 'has_district': return `${not}${districtName(value)}`;
      case 'is_same_value': return `${invert ? 'is not' : 'is'} the same scope as ${name(value)}`;
      case 'graphical_culture': return `${not}ship set ${name(value)}`;
      case 'is_nomadic': return invert ? 'a settled empire' : 'a nomadic empire';
      case 'host_has_dlc': case 'has_dlc': return `${not}the ${value.replace(/^the /i, '')} DLC`;
      case 'has_climate': return `${not}a ${name(value.replace(/^pc_/, ''))} climate`;
      case 'has_modifier': return `${invert ? 'without' : 'with'} the ${name(value)} modifier`;
      case 'ethics': case 'civics': case 'authority': case 'origin':
      case 'building': case 'technology': case 'tradition': return not + name(value);
      case 'num_assigned_jobs': case 'num_buildings': case 'num_zones': {
        const [, op, n] = value.find(([k]) => k === 'value');
        const target = key === 'num_zones' ? zoneName(get(value, 'type') || '') : name(get(value, 'job') || get(value, 'type'));
        return `${not}${target} ${op} ${n}`;
      }
      default: {
        const detail = typeof value === 'string' && value !== 'yes' && value !== 'no' ? `: ${name(value)}` : '';
        const words = displayIdentifier(key || 'an unavailable condition');
        if (invert && words.startsWith('is ')) return `is not ${words.slice(3)}${detail}`;
        if (invert && words.startsWith('has ')) return `does not have ${words.slice(4)}${detail}`;
        return not + words + detail;
      }
    }
  }

  let ascensionFlags;

  // A species class `possible` block may hold AND blocks gated by a `limit`.
  // They are alternatives, so they become an if chain; two limits that are
  // `trigger = yes` and `trigger = no` leave the second as the plain else.
  const rulesOf = new WeakMap();
  function classRules(cls) {
    let rules = rulesOf.get(cls);
    if (rules) return rules;
    rules = [];
    const gated = row => row[0].toLowerCase() === 'and' && Array.isArray(row[2]) && get(row[2], 'limit');
    const script = cls.possible || [];
    for (let i = 0; i < script.length; i++) {
      if (!gated(script[i])) {
        rules.push(script[i]);
        continue;
      }
      let end = i;
      while (script[end + 1] && gated(script[end + 1])) end++;
      for (let j = i; j <= end; j++) {
        const body = script[j][2];
        const limit = get(body, 'limit');
        const previous = j > i && get(script[j - 1][2], 'limit');
        const opposite = previous?.length === 1 && limit.length === 1 && previous[0][0] === limit[0][0] &&
          previous[0][2] === 'yes' && limit[0][2] === 'no';
        const head = j === i ? 'if' : opposite && j === end ? 'else' : 'else_if';
        rules.push([head, '=', head === 'else' ? body.filter(([k]) => k !== 'limit') : body]);
      }
      i = end;
    }
    rulesOf.set(cls, rules);
    return rules;
  }

  function report(entry, issue, errors, unresolved) {
    if (issue.ok) return;
    if (issue.parts && !issue.any) {
      for (const part of issue.parts) report(entry, part, errors, unresolved);
      return;
    }
    const target = issue.ok === null ? unresolved : errors;
    if ((issue.key === 'civics' || issue.key === 'origin') && entry.id === issue.value) {
      target.add(`${entry.name} is unavailable at empire creation.`);
    } else if (unavailable(issue)) {
      target.add(`${entry.name} is unavailable to player empires.`);
    } else if (issue.conflict) {
      target.add(`${entry.name} requires ${label(issue)}, which conflicts with ${name(issue.conflict)}.`);
    } else if (issue.invert && issue.ok === false && (lists.has(issue.key) || issue.key === 'building' || issue.key === 'technology' || issue.key === 'tradition')) {
      const what = label({ ...issue, invert: false });
      target.add(`${entry.name} conflicts with ${what}.`);
    } else if (issue.ok === null && !lists.has(issue.key) && !issue.key?.endsWith('_dlc')) {
      target.add(`${entry.name}: check ${label(issue)}.`);
    } else target.add(`${entry.name} requires ${label(issue)}.`);
  }

  function checkLimit(ctx, entry, count, limit, errors, unresolved) {
    let min = +limit, max = min;
    if (Array.isArray(limit)) {
      min = max = Number(get(limit, 'base'));
      for (const [key, , rule] of limit) {
        if (key !== 'modifier') continue;
        const applies = group(ctx, rule, 'limit_modifier').ok;
        if (applies === false) continue;
        const add = Number(get(rule, 'add'));
        min += applies ? add : Math.min(0, add);
        max += applies ? add : Math.max(0, add);
      }
    }
    if (count > max) errors.add(`${entry.name} allows at most ${max} per colony.`);
    else if (!(count <= min)) unresolved.add(`${entry.name}: check the conditional building limit.`);
  }

  function check(build, detailed = false) {
    const issues = detailed ? new Map() : null;
    const errors = new Set(), unresolved = new Set(), axes = new Map(), seen = new Set();
    const ctx = { build, explain: true };
    let points = 0, civicPoints = 0, bonus = 0;
    const p = profile(ctx);
    const founder = chosenClass(build);
    if (build.species && !founder) errors.add(`Unknown species class: ${build.species}.`);
    else if (founder) {
      ctx.design = '';
      report({ id: founder.id, name: `${founder.name} species` }, group(ctx, classRules(founder)), errors, unresolved);
    }
    if (p.nomadic && p.settled) {
      errors.add(`${p.nomadic.name} requires a nomadic empire, but ${p.settled.name} requires a settled empire.`);
    }

    function validate(id, kind, count = 1) {
      const entry = DATA.entries[id];
      if (entry?.kind !== kind) {
        errors.add(`Unknown ${kind}: ${id}.`);
        return;
      }
      if (seen.has(id)) {
        errors.add(`Choose ${entry.name} only once.`);
        return;
      }
      seen.add(id);
      const design = kind === 'ethic' || kind === 'civic' || kind === 'authority' || kind === 'origin';
      ctx.design = design ? id : '';
      ctx.placing = kind === 'building' ? id : '';
      if (kind === 'ethic') {
        const axis = get(entry.script, 'category');
        const other = axes.get(axis);
        if (other) errors.add(`${entry.name} and ${other.name} share an ethic axis. Choose one.`);
        if (axis) axes.set(axis, entry);
        points += Number(get(entry.script, 'cost'));
      }
      if (kind === 'civic') civicPoints += Number(get(entry.script, 'cost') ?? 1);
      for (const [key, , value] of entry.script) {
        if (design && (key === 'modifier' || key === 'country_modifier')) {
          bonus += Number(get(value, 'country_government_civic_points_add') || 0);
        } else if (key === 'pickable_at_start' && value === 'no') {
          errors.add(`${entry.name} is unavailable at empire creation.`);
        } else if (key === 'potential' || key === 'possible' || key === 'playable' || key === 'allow') {
          const result = group(ctx, value);
          if (!issues || result.ok) {
            report(entry, result, errors, unresolved);
          } else {
            const failed = new Set(), pending = new Set();
            report(entry, result, failed, pending);
            for (const text of failed) errors.add(text);
            for (const text of pending) unresolved.add(text);
            const tree = conditions(value, build, '', {design:ctx.design, placing:ctx.placing});
            for (const text of [...failed,...pending]) issues.set(text, {id, tree});
          }
        } else if (key === 'prerequisites') {
          const granted = kind === 'technology' && startsWithTech(ctx, id);
          if (granted === true) continue;
          const needed = group(ctx, value, 'technology');
          if (granted === null && !needed.ok) unresolved.add(`${entry.name}: check whether the empire starts with this technology.`);
          else report(entry, needed, errors, unresolved);
        } else if (key === 'planet_limit') checkLimit(ctx, entry, count, value, errors, unresolved);
      }
    }

    for (const id of build.ethics) validate(id, 'ethic');
    if (build.authority) validate(build.authority, 'authority');
    if (build.origin) validate(build.origin, 'origin');
    for (const id of build.civics) validate(id, 'civic');
    for (const id of build.technologies) validate(id, 'technology');
    for (const id of build.traditions) validate(id, 'tradition');
    for (const id in build.buildings) if (build.buildings[id] > 0) validate(id, 'building', build.buildings[id]);
    const civicLimit = DATA.limits.civics + Math.max(0, Math.trunc(bonus));
    if (points > DATA.limits.ethics) errors.add(`Ethics cost ${points} points. The limit is ${DATA.limits.ethics}.`);
    const blocking = [...errors];
    const slotsFull = civicPoints > civicLimit;
    if (slotsFull) errors.add(`Civics cost ${civicPoints} points. The limit is ${civicLimit}.`);
    return { errors: [...errors], blocking, slotsFull, unknown: [...unresolved], points, civicPoints, civicLimit, issues };
  }

  // Requirement trees. Every node has `holds`, the truth of the expression
  // itself (true, false, null for unknown), and `ok`, whether the node is in
  // the state its parent needs: children of NOR and NAND must be false, all
  // others true. A leaf written as `= no` or `!=` carries its own negation in
  // `invert` and `text`, and `holds` already includes it. NOT and NOR with one
  // leaf collapse to that leaf negated. Unknown stays unknown through every
  // operator. `permanent` marks a node that can never be satisfied for a
  // player empire.
  const flip = v => v === null ? null : !v;

  function combine(op, items) {
    const some = value => items.some(item => item.holds === value);
    switch (op) {
      case 'and': return some(false) ? false : some(null) ? null : true;
      case 'or': return some(true) ? true : some(null) ? null : false;
      case 'nand': return flip(combine('and', items));
      default: return flip(combine('or', items));
    }
  }

  function seal(op, items, implicit) {
    const wantFalse = op === 'nor' || op === 'nand';
    if (items.length === 1 && implicit) return items[0];
    if (items.length === 1 && wantFalse && items[0].type === 'leaf') {
      const leaf = items[0];
      leaf.invert = !leaf.invert;
      leaf.holds = flip(leaf.holds);
      leaf.text = label({ key: leaf.key, value: leaf.value, invert: leaf.invert, scope: leaf.scopeTexts?.[leaf.invert ? 1 : 0] });
      leaf.permanent = false;
      return leaf;
    }
    if (op === 'nor' && items.length === 1 && items[0].type === 'group' && (items[0].op === 'or' || items[0].op === 'and')) {
      return seal(items[0].op === 'or' ? 'nor' : 'nand', items[0].items, false);
    }
    if (op === 'and') items = items.flatMap(item => item.implicit && item.op === 'and' ? item.items : [item]);
    for (const item of items) item.ok = wantFalse ? flip(item.holds) : item.holds;
    const permanent = items.filter(item => !wantFalse && item.permanent);
    return {
      type: 'group', op, implicit, items, holds: combine(op, items),
      permanent: op === 'and' ? permanent.length > 0 : op === 'or' ? items.length > 0 && permanent.length === items.length : false,
    };
  }

  const groupOps = { and: 'and', hidden_trigger: 'and', custom_tooltip: 'and', or: 'or', nor: 'nor', not: 'nor', nand: 'nand' };
  const negatedOp = { and: 'nand', or: 'nor', nor: 'or', nand: 'and' };

  function leaf(ctx, key, op, value, field) {
    const atom = term(ctx, key, op, value, field, false);
    const node = { type: 'leaf', key: atom.key, value: atom.value, invert: atom.invert, holds: atom.ok, text: label(atom),
      permanent: atom.ok === false && (atom.key === 'always' || atom.key === 'country_type') };
    if (atom.scopeTexts) node.scopeTexts = atom.scopeTexts;
    if (atom.conflict) node.conflict = name(atom.conflict);
    return node;
  }

  function nodes(ctx, script, field) {
    const items = [];
    for (let i = 0; i < script.length; i++) {
      const [key, op, value] = script[i];
      if (skipped(key, value, field)) continue;
      if (key !== 'if') {
        items.push(item(ctx, key, op, value, field));
        continue;
      }
      const start = i;
      while (script[i + 1]?.[0] === 'else_if') i++;
      if (script[i + 1]?.[0] === 'else') i++;
      const branches = [];
      for (let j = start; j <= i; j++) {
        const body = script[j][2];
        const limit = get(body, 'limit');
        const when = limit ? seal('and', nodes(ctx, limit, ''), false) : null;
        if (when) when.ok = when.holds;
        const then = seal('and', nodes(ctx, body, field), true);
        then.ok = then.holds;
        branches.push({ when, then });
      }
      items.push({ type: 'group', op: 'if', branches, items: [], holds: conditional(ctx, script, start, i + 1, field, false).ok, permanent: false });
    }
    return items;
  }

  function item(ctx, raw, op, val, field) {
    const id = substitute(ctx, raw);
    const key = id.toLowerCase().replace(/\?$/, '');
    const value = substitute(ctx, val);
    const block = Array.isArray(value);
    const negate = op === '!=' && key !== 'capital_tier';
    const wrap = (kind, inner, implicit = false) => seal(negate ? negatedOp[kind] : kind, inner, implicit && !negate);
    if (block) {
      if (Object.hasOwn(groupOps, key)) return wrap(groupOps[key], nodes(ctx, value, field));
      if (lists.has(key)) return wrap('and', nodes(ctx, value, key), true);
      if (localScope.test(key)) return wrap('and', nodes(ctx, value, ''), true);
      if (key === 'owner_species' || key === 'founder_species' || key === 'species') return wrap('and', nodes(ctx, value, 'founder'), true);
    } else if (value.includes('$')) return leaf(ctx, raw, op, val, field);
    if (!Object.hasOwn(DATA.triggers, id)) return leaf(ctx, raw, op, val, field);
    if (ctx.stack?.has(id) || (!block && value !== 'yes' && value !== 'no')) return leaf(ctx, raw, op, val, field);
    const outer = ctx.args;
    if (block) {
      const params = Object.create(null);
      for (const [k, , v] of value) params[k] = substitute(ctx, v);
      ctx.args = params;
    }
    (ctx.stack ??= new Set()).add(id);
    const inner = nodes(ctx, DATA.triggers[id], '');
    ctx.stack.delete(id);
    ctx.args = outer;
    const result = seal(negate !== (value === 'no') ? 'nand' : 'and', inner, !(negate !== (value === 'no')));
    if (result.type === 'group') result.scripted = id;
    return result;
  }

  // Tree for a condition block. Pass `field` to read bare `value` rows as
  // members of that list, e.g. 'technology' for prerequisites.
  function conditions(script, build, field = '', context = {}) {
    const ctx = { build, explain: true, ...context };
    const root = seal('and', nodes(ctx, script, field), false);
    root.ok = root.holds;
    return root;
  }

  const sections = ['potential', 'playable', 'possible', 'allow', 'trigger', 'prerequisites'];

  // One section per requirement block of an entry, in script order.
  function requirements(target, build) {
    const entry = typeof target === 'string' ? DATA.entries[target] : target;
    if (!entry) return [];
    const design = entry.kind === 'ethic' || entry.kind === 'civic' || entry.kind === 'authority' || entry.kind === 'origin';
    const context = { design: design ? entry.id : '', placing: entry.kind === 'building' ? entry.id : '' };
    const result = [];
    for (const [key, , value] of entry.script) {
      if (!sections.includes(key) || !Array.isArray(value)) continue;
      const tree = conditions(value, build, key === 'prerequisites' ? 'technology' : '', context);
      const granted = key === 'prerequisites' && entry.kind === 'technology' && startsWithTech({ build, explain: true, ...context }, entry.id) === true;
      result.push({ key, ok: granted ? true : tree.ok, granted, tree });
    }
    return result;
  }

  let typesOf, types = [];
  globalThis.Rules = {
    get speciesTypes() {
      if (typesOf !== DATA.speciesClasses) types = (DATA.speciesClasses || []).map(({ id, name }) => ({ id, name }));
      typesOf = DATA.speciesClasses;
      return types;
    },
    check, conditions, requirements, test: (script, build, flags) => group({ build, flags }, script).ok,
  };
})();
