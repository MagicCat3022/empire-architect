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
  const scopeBlocks = new Set(['prev', 'from', 'solar_system', 'ruler', 'leader', 'overlord', 'sector',
    'capital_scope', 'target', 'fleet', 'orbital_defence', 'federation', 'space_owner', 'branch_office_owner',
    'observation_outpost', 'observation_outpost_owner', 'growing_species', 'ideology', 'owner_or_space_owner',
    'archaeological_site', 'astral_rift', 'starbase', 'mining_station', 'research_station', 'ship']);
  const scopes = new Set(['owner', 'prev', 'prevprev', 'planet', 'colony', 'carrier', 'this', 'root', 'from',
    'fromfrom', 'controller', 'species', 'solar_system', 'ruler', 'leader', 'overlord', 'sector', 'capital_scope',
    'target', 'fleet', 'orbital_defence', 'federation', 'space_owner', 'branch_office_owner',
    'observation_outpost', 'observation_outpost_owner', 'growing_species', 'ideology', 'owner_or_space_owner',
    'archaeological_site', 'astral_rift', 'starbase', 'mining_station', 'research_station', 'ship',
    'founder_species', 'owner_species']);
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
  const scopePhrase = (key, ctx) => {
    const lower = key.toLowerCase().replace(/\?$/, '');
    if (lower === 'prev' || lower === 'prevprev' || lower === 'from' || lower === 'fromfrom' ||
        lower === 'root' || lower === 'this') return relativeScopePhrase(lower, ctx);
    if (lower.startsWith('ship.')) return `the ship's ${unscope(key).replaceAll('_', ' ').replaceAll('.', ' ')}`;
    const words = unscope(key).replaceAll('_', ' ').replaceAll('.', ' ');
    if (words === 'solar system') return 'its star system';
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
  const mapName = (kind, id) => DATA.names?.[kind]?.[id];
  const named = id => DATA.names ? (
    DATA.names.traits?.[id] || DATA.names.staticModifiers?.[id] || DATA.names.citizenshipTypes?.[id] ||
    DATA.names.slaveryTypes?.[id] || DATA.names.holdings?.[id] || DATA.names.federationPerks?.[id] ||
    DATA.names.leaderClasses?.[id] || DATA.names.starbaseBuildings?.[id] ||
    DATA.names.graphicalCultures?.[id] || DATA.names.countryTypes?.[id]
  ) : '';
  const name = id => {
    if (/^[+-]?\d+(?:\.\d+)?$/.test(id)) return id;
    if (DATA.entries[id]?.name) return DATA.entries[id].name;
    if (classOf(id)?.name) return classOf(id).name;
    const mapped = named(id);
    if (mapped) return mapped;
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
    if (id.startsWith('leader_trait_')) return titleWords(id.slice('leader_trait_'.length));
    if (id.startsWith('trait_')) return titleWords(id.slice(6));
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
    ...(typeof DATA === 'undefined' ? {} : DATA.names?.countryTypes || {}),
    vol: 'a Vol empire',
  };
  const traitName = id => mapName('traits', id) || name(id.replace(/^trait_/, '').replace(/^leader_trait_/, ''));
  const staticModifierName = id => mapName('staticModifiers', id) || name(id);
  const citizenshipName = id => mapName('citizenshipTypes', id) || titleWords(id.replace(/^citizenship_/, ''));
  const slaveryName = id => mapName('slaveryTypes', id) || titleWords(id.replace(/^slavery_/, ''));
  const holdingName = id => mapName('holdings', id) || DATA.entries[id]?.name || titleWords(id.replace(/^building_/, ''));
  const federationPerkName = id => mapName('federationPerks', id) || titleWords(id);
  const leaderClassName = id => mapName('leaderClasses', id) || titleWords(id);
  const starbaseBuildingName = id => mapName('starbaseBuildings', id) || titleWords(String(id).replace(/^sm_/, ''));
  const purgeTypeName = id => mapName('purgeTypes', id) || titleWords(String(id).replace(/^purge_/, ''));
  const militaryServiceName = id => mapName('militaryServiceTypes', id) || titleWords(String(id).replace(/^military_service_/, ''));
  const livingStandardName = id => mapName('livingStandards', id) || titleWords(String(id).replace(/^living_standard_/, ''));
  const blockValue = (value, field) => Array.isArray(value) ? value.find(row => Array.isArray(row) && row[0] === field)?.[2] : undefined;
  const blockRow = (value, field) => Array.isArray(value) ? value.find(row => Array.isArray(row) && row[0] === field) : undefined;
  const cmpSymbol = op => ({ '<=': '≤', '>=': '≥', '!=': '≠' }[op] || op);
  const flipCmp = { '=': '≠', '!=': '=', '>': '≤', '>=': '<', '<': '≥', '<=': '>' };
  const failTextLabel = key => (mapName('failTexts', key) || '').replace(/\bthe\s+(the|a|an)\b/gi, '$1');
  const requirementTextLabel = key => mapName('requirementTexts', key) || '';
  const blockTip = block => {
    const key = blockValue(block, 'text');
    return typeof key === 'string' ? requirementTextLabel(key) : '';
  };
  const withThe = text => /^the\b/i.test(text) ? text : `the ${text}`;
  const resourceName = id => GLOSSARY.terms?.['resource:' + id]?.name || titleWords(String(id));
  const depositName = id => mapName('deposits', id) || DATA.entries[id]?.name || conceptName(id) || titleWords(String(id).replace(/^d_/, ''));
  const shipCategoryName = id => mapName('shipCategories', id) || titleWords(String(id));
  const comparisonNames = {
    num_owned_planets: 'owned planets', num_species: 'species', sapient_pop_amount: 'sapient pops',
    years_passed: 'years passed', planet_stability: 'planet stability', planet_crime: 'planet crime',
    free_amenities: 'free amenities', free_housing: 'free housing', free_jobs: 'free jobs',
    free_district_slots: 'free district slots', free_building_slots: 'free building slots',
    pop_amount: 'pop amount', planet_size: 'planet size', num_starbases: 'starbases',
    num_owned_systems: 'owned systems', num_colonies: 'colonies', num_pops: 'pops',
  };
  const comparisonName = key => {
    if (comparisonNames[key]) return comparisonNames[key];
    let words = displayIdentifier(key);
    if (words.startsWith('num ')) words = words.slice(4);
    else if (words.endsWith(' amount')) words = words.slice(0, -7);
    return words;
  };
  const compareSuffix = (row, invert, percent = false) => {
    if (!row) return '';
    const [, op, raw] = row;
    const flipped = invert ? (flipCmp[op] || op) : op;
    let rhs = raw;
    if (percent && Number.isFinite(+raw)) rhs = `${Math.round(+raw * 100)}%`;
    return `${cmpSymbol(flipped)} ${rhs}`;
  };
  const variableLabel = id => titleWords(String(id).replace(/^.*:/, '').replace(/_(?:var|value)$/, ''));
  const scriptedTriggerLabel = (key, value) => {
    if (typeof value !== 'string') return '';
    const labels = DATA.names?.scriptedTriggers?.[key];
    if (!labels) return '';
    return typeof labels === 'string' ? (value === 'yes' ? labels : '') : labels[value] || '';
  };
  const withArticle = text => /^[aeiou]/i.test(text) ? `an ${text}` : `a ${text}`;
  const scopeArgNames = {
    owner: 'the owner', this: 'this country', root: 'the first country', prev: 'the previous country',
    from: 'the previous country', prevprev: 'the country before that', fromfrom: 'the country before that',
    owner_species: 'the owner species', founder_species: 'the founder species', planet: 'the planet',
    colony: 'the colony', ruler: 'the ruler', leader: 'the leader', overlord: 'the overlord',
    controller: 'the controller', species: 'the species', solar_system: 'the star system',
    capital_scope: 'the capital', federation: 'the federation', space_owner: 'the space owner',
    owner_or_space_owner: 'the owner or space owner', branch_office_owner: 'the branch office owner',
    observation_outpost: 'the observation outpost', growing_species: 'the growing species',
    ideology: 'the ideology', orbital_defence: 'the orbital defence', sector: 'the sector',
    carrier: 'the carrier', target: 'the target', fleet: 'the fleet', starbase: 'the starbase',
    mining_station: 'the mining station', research_station: 'the research station',
    archaeological_site: 'the archaeological site', astral_rift: 'the astral rift', ship: 'the ship',
  };
  const isRelativeScope = word => word === 'root' || word === 'this' || word === 'prev' ||
    word === 'prevprev' || word === 'from' || word === 'fromfrom';
  function relativeScopePhrase(word, ctx) {
    switch (word) {
      case 'root': return ctx?.rootScope || scopeArgNames.root;
      case 'this': return ctx?.scope || scopeArgNames.this;
      case 'prev': return ctx?.prevScope || ctx?.rootScope || 'the previous country';
      case 'prevprev': return ctx?.prevPrevScope || ctx?.prevScope || 'the earlier country';
      case 'from': return ctx?.fromScope || 'the empire';
      default: return ctx?.fromFromScope || ctx?.prevPrevScope || 'the earlier country';
    }
  }
  function scopeArgument(value, ctx) {
    if (typeof value !== 'string') return '';
    const lower = value.toLowerCase();
    const parts = lower.split('.');
    if (parts.length === 1) {
      if (parts[0].endsWith('?')) parts[0] = parts[0].slice(0, -1);
      if (isRelativeScope(parts[0])) return relativeScopePhrase(parts[0], ctx);
      return scopeArgNames[parts[0]] || '';
    }
    let phrase;
    if (isRelativeScope(parts[0])) {
      phrase = relativeScopePhrase(parts[0], ctx);
      parts.shift();
    } else {
      const first = parts.shift();
      phrase = scopeArgNames[first] || (scopes.has(first) ? `the ${first.replaceAll('_', ' ')}` : '');
      if (!phrase) return '';
    }
    for (const part of parts) {
      if (!part) continue;
      phrase = `${phrase}'s ${part.replaceAll('_', ' ')}`;
    }
    return phrase;
  }
  const argName = (value, ctx) => {
    if (typeof value !== 'string') return name(String(value));
    if (value.includes('@')) {
      const [base, scope] = value.split('@');
      return `${name(base)} (${argName(scope, ctx)})`;
    }
    return scopeArgument(value, ctx) || name(value);
  };
  const enterScope = (ctx, key) => {
    const lower = String(key).toLowerCase().replace(/\?$/, '');
    let target;
    if (lower.startsWith('any_')) target = `the ${lower.slice(4).replaceAll('_', ' ')}`;
    else target = scopePhrase(key, ctx);
    return {
      ...ctx,
      rootScope: ctx.rootScope || ctx.scope || 'the planet',
      scope: target,
      prevScope: ctx.scope,
      prevPrevScope: ctx.prevScope,
    };
  };
  const hiddenOnly = node => Boolean(node) && (node.hidden === true ||
    (node.type === 'group' && node.op !== 'if' && node.items.length > 0 && node.items.every(hiddenOnly)));
  const negatedText = text => {
    if (text.startsWith('is not ')) return 'is ' + text.slice(7);
    if (text.startsWith('is ')) return 'is not ' + text.slice(3);
    if (text.startsWith('does not have ')) return 'has ' + text.slice(14);
    if (text.startsWith('has ')) return 'does not have ' + text.slice(4);
    if (text.startsWith('without ')) return 'with ' + text.slice(8);
    if (text.startsWith('with ')) return 'without ' + text.slice(5);
    if (text.startsWith('cannot ')) return 'can ' + text.slice(7);
    if (text.startsWith('can ')) return 'cannot ' + text.slice(4);
    return '';
  };
  const predicateText = node => {
    const text = node.text || '';
    if (node.scopeBlock) return text;
    if (node.key === 'traits') {
      if (node.invert || text.startsWith('not ')) return `does not have ${text.replace(/^not /, '')}`;
      return `has ${text}`;
    }
    if (node.key === 'building') {
      const name = text.replace(/^not /, '').replace(/^the\s+/i, '');
      return `${node.invert || text.startsWith('not ') ? 'does not have' : 'has'} the ${name}${/\bbuilding$/i.test(name) ? '' : ' building'}`;
    }
    if (text.startsWith('not ')) {
      const rest = text.slice(4);
      if (/^(the|a|an)\s/i.test(rest)) return `is not ${rest}`;
      return text;
    }
    if (text.startsWith('the ')) return `has ${text}`;
    if (/^(a|an)\s/i.test(text) && node.key !== 'species_archetype' && node.key !== 'species_class') return `is ${text}`;
    if (node.key === 'species_archetype' || node.key === 'species_class') return `is ${text}`;
    return text;
  };
  const isScopeTarget = value => {
    if (typeof value !== 'string') return false;
    const lower = value.toLowerCase().replace(/\?$/, '');
    if (lower.includes(':')) return false;
    if (localScope.test(lower) || scopes.has(lower) || scopeBlocks.has(lower)) return true;
    return lower.split('.').every(part => localScope.test(part) || scopes.has(part) || scopeBlocks.has(part));
  };
  const describeNodes = (items, joiner = ' and ', predicate = false) => {
    const parts = [];
    for (const node of items) {
      if (!node) continue;
      let text = '';
      if (node.type === 'leaf') {
        text = predicate ? predicateText(node) : node.text;
      } else if (node.branches) {
        for (const branch of node.branches) {
          const when = branch.when ? describeNodes([branch.when], ' and ', predicate) : '';
          const then = branch.then ? describeNodes([branch.then], ' and ', predicate) : '';
          const branchText = [when ? `if ${when}` : 'otherwise', then].filter(Boolean).join(' ');
          if (branchText && !parts.includes(branchText)) parts.push(branchText);
        }
        continue;
      } else {
        const inner = describeNodes(node.items || [], node.op === 'or' || node.op === 'nor' ? ' or ' : ' and ', predicate);
        text = inner ? `(${inner})` : '';
      }
      if (text && !parts.includes(text)) parts.push(text);
    }
    return parts.join(joiner);
  };
  const blockPhrase = key => {
    const tip = DATA.names?.triggerTooltips?.[key];
    const phrase = tip || displayIdentifier(key);
    return phrase ? phrase[0].toLowerCase() + phrase.slice(1) : key;
  };
  const districtName = id => {
    const base = id.replace(/^district_/, '');
    return mapName('districts', id) || DATA.entries[id]?.name || conceptName(id) || conceptName(base + '_district') || titleWords(base);
  };
  const zoneName = id => {
    const base = id.replace(/^zone_/, '');
    return mapName('zones', id) || conceptName(id) || DATA.entries[id]?.name || titleWords(base);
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

  function atom(ctx, result, invert, key, value, cmp) {
    if (invert && result !== null) result = !result;
    if (!ctx.explain) return result ? yes : result === null ? unknown : no;
    return { ok: result, key, value, invert, ...(cmp ? { cmp } : {}), ...(ctx.scope ? { scopeCtx: ctx } : {}) };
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

  function scopeText(ctx, key, value, field, invert) {
    const inner = enterScope(ctx, key);
    const result = group(inner, value, field, false, invert);
    if (result && result.key === undefined && !result.parts) {
      const text = describeNodes(nodes(inner, value, field));
      if (text) return text;
    }
    return label(result);
  }

  function customTooltip(ctx, value, field, invert, textField = 'fail_text') {
    const result = group(ctx, value, field, false, invert);
    if (!ctx.explain) return result;
    const fail = blockValue(value, textField);
    const text = typeof fail === 'string' ? failTextLabel(fail) : '';
    if (text && result && result.key !== undefined && !result.parts) result.failText = text;
    return result;
  }

  const lowTechOrigins = new Set(['origin_broken_shackles', 'origin_payback', 'origin_lost_colony', 'origin_lost_colony_ai_only']);
  const lowTechCivics = new Set(['civic_eager_explorers', 'civic_privatized_exploration', 'civic_hive_stargazers',
    'civic_machine_exploration_protocol', 'civic_lost_colony', 'PrimPlayer_civic_lost_colony']);
  const canStartPrimitive = build => /^origin_primitive_player_/.test(build?.origin || '') ||
    lowTechOrigins.has(build?.origin) || (build?.civics || []).some(id => lowTechCivics.has(id));
  function anySituation(ctx, value) {
    const types = [];
    const walk = rows => {
      if (!Array.isArray(rows)) return;
      for (const row of rows) {
        if (!Array.isArray(row) || row.length < 3) continue;
        if (row[0] === 'is_situation_type' && typeof row[2] === 'string') types.push(row[2]);
        if (Array.isArray(row[2])) walk(row[2]);
      }
    };
    walk(value);
    if (!types.length) return null;
    if (types.every(type => type.startsWith('PrimPlayer_'))) {
      if (types.some(type => type.includes('$'))) return null;
      return canStartPrimitive(ctx.build) ? null : false;
    }
    return null;
  }

  function term(ctx, raw, op, val, field, invert) {
    const id = substitute(ctx, raw);
    const key = id.toLowerCase().replace(/\?$/, '');
    const value = substitute(ctx, val);
    const block = Array.isArray(value);
    const cmp = op === '<' || op === '<=' || op === '>' || op === '>=' ? op : '';
    if (op === '!=' && key !== 'capital_tier') invert = !invert;
    if (block) {
      switch (key) {
        case 'and': case 'hidden_trigger':
          return group(ctx, value, field, false, invert);
        case 'custom_tooltip':
          return customTooltip(ctx, value, field, invert);
        case 'custom_tooltip_fail':
          return customTooltip(ctx, value, field, invert, 'text');
        case 'or': return group(ctx, value, field, true, invert);
        case 'nor': case 'not': return group(ctx, value, field, true, !invert);
        case 'nand': return group(ctx, value, field, false, !invert);
        case 'country_trigger': return atom(ctx, false, invert, 'country_type', 'existing empire');
        case 'num_buildings': case 'num_assigned_jobs': case 'num_zones':
          return atom(ctx, countTest(ctx, key, value), invert, key, value.map(([k, o, v]) => [k, o, substitute(ctx, v)]));
        case 'resource_expenses_compare': case 'has_resource': case 'has_monthly_income':
        case 'resource_stockpile_compare': case 'resource_stockpile_percent': case 'count_deposits':
        case 'count_owned_pop_amount': case 'count_owned_nonprimary_starbase': case 'get_tenet_tier':
        case 'num_free_districts':
          return atom(ctx, null, invert, key, value);
        case 'any_situation': {
          const result = atom(ctx, anySituation(ctx, value), invert, key, value);
          if (ctx.explain) {
            const text = describeNodes(nodes(enterScope(ctx, key), value, field), ' and ', true);
            if (text) result.blockText = text;
          }
          return result;
        }
      }
      if (lists.has(key)) return group(ctx, value, key, false, invert);
      if (localScope.test(key)) return group(enterScope(ctx, key), value, '', false, invert);
      if (key === 'owner_species' || key === 'founder_species' || key === 'species') return group(ctx, value, 'founder', false, invert);
    }
    // The planner assumes every DLC is owned, as the game's own tooltips for a full install do.
    if (key === 'has_dlc' || key === 'host_has_dlc') return atom(ctx, true, invert, key, value);
    if (!block && value.includes('$')) return atom(ctx, null, invert, key, value, cmp);
    if (Object.hasOwn(DATA.triggers, id)) {
      if (!block && value !== 'yes' && value !== 'no') return atom(ctx, null, invert, key, value, cmp);
      const localized = ctx.explain && !invert && !ctx.stack?.has(id) ? scriptedTriggerLabel(id, value) : '';
      if (localized) {
        const result = scripted(ctx, id, DATA.triggers[id], value, invert);
        return atom(ctx, result.ok, false, 'scripted_trigger', localized);
      }
      return scripted(ctx, id, DATA.triggers[id], value, invert);
    }
    if (block) {
      const result = atom(ctx, null, invert, key, value);
      if (!ctx.explain) return result;
      if (isScopeBlock(key)) {
        const positive = scopeText(ctx, key, value, field, false);
        const negative = scopeText(ctx, key, value, field, true);
        result.scope = invert ? negative : positive;
        result.scopeTexts = [positive, negative];
        result.scopePhrase = scopePhrase(key, ctx);
        return result;
      }
      if (key.startsWith('any_')) {
        const text = describeNodes(nodes(enterScope(ctx, key), value, field), ' and ', true);
        if (text) result.blockText = text;
      }
      return result;
    }
    const inferred = field || (typeof value === 'string' ? (
      value.startsWith('ethic_') ? 'ethics' : value.startsWith('auth_') ? 'authority' :
      value.startsWith('civic_') ? 'civics' : value.startsWith('origin_') ? 'origin' : ''
    ) : '');
    const list = key === 'value' || !key ? inferred : membership[key];
    if (list) {
      const result = atom(ctx, matches(ctx, list, value), invert, list, value);
      if (ctx.explain && !invert && (list === 'civics' || list === 'origin') && ctx.design === value) result.self = true;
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
    const issue = atom(ctx, result, invert, key, value, cmp);
    if (key === 'always' && ctx.section === 'playable') issue.playable = true;
    return issue;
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
      (key === 'custom_tooltip' && !Array.isArray(value)) ||
      (key === 'exists' && isScopeTarget(value)) ||
      (key === 'has_carrier_flag' && typeof value === 'string' && /^ignore_ai_/.test(value));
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
    const { key, value, parts, invert, scope, cmp } = issue;
    const not = invert ? 'not ' : '';
    const arg = text => argName(text, issue.scopeCtx);
    if (parts) {
      const choices = issue.any ? parts.filter(part => !unavailable(part)) : parts;
      const collect = (list, any) => {
        const out = [];
        for (const part of list) {
          if (part.parts && part.any === any) {
            for (const entry of collect(part.parts, any)) {
              if (!out.some(item => item.text === entry.text)) out.push(entry);
            }
            continue;
          }
          const text = label(part);
          const wrapped = part.parts && part.any !== any ? `(${text})` : text;
          if (!out.some(entry => entry.text === wrapped)) out.push({ part, text: wrapped });
        }
        return out;
      };
      let current = collect(choices, issue.any);
      for (let pass = 0; pass < 8; pass++) {
        const literals = new Set(current.filter(entry => !entry.part.parts).map(entry => entry.text));
        const next = [];
        const push = entry => { if (!next.some(item => item.text === entry.text)) next.push(entry); };
        const addPart = part => {
          if (part.parts && part.any === issue.any) {
            for (const entry of collect(part.parts, issue.any)) push(entry);
          } else {
            const text = label(part);
            const wrapped = part.parts && part.any !== issue.any ? `(${text})` : text;
            push({ part, text: wrapped });
          }
        };
        let simplified = false;
        for (const entry of current) {
          const part = entry.part;
          if (part.parts && part.any !== issue.any) {
            const alts = collect(part.parts.filter(alt => !unavailable(alt)), part.any);
            const kept = [];
            let changed = false;
            for (const alt of alts) {
              if (!alt.part.parts && literals.has(negatedText(alt.text))) {
                changed = true;
                continue;
              }
              kept.push(alt);
            }
            if (changed) {
              simplified = true;
              if (!kept.length) continue;
              if (kept.length === 1) {
                addPart(kept[0].part);
                continue;
              }
              const rebuilt = { parts: kept.map(item => item.part), any: part.any };
              push({ part: rebuilt, text: `(${kept.map(item => item.text).join(issue.any ? ' or ' : ' and ')})` });
              continue;
            }
          }
          push(entry);
        }
        current = next;
        if (!simplified) break;
      }
      return current.map(entry => entry.text).join(issue.any ? ' or ' : ' and ');
    }
    if (scope) {
      if (unscope(key) === 'ruler' && /^is (?:not )?/.test(scope)) return `Ruler ${scope}`;
      const prefix = issue.scopePhrase || scopePhrase(key, issue.scopeCtx);
      if (scope.toLowerCase().startsWith(prefix.toLowerCase() + ': ')) return scope;
      return `${prefix}: ${scope}`;
    }
    const failText = issue.failText || ((key === 'custom_tooltip' || key === 'custom_tooltip_fail') && typeof value === 'string'
      ? failTextLabel(value) : '');
    if (failText) return `${not}${failText}`;
    if (issue.blockText) {
      const phrase = blockPhrase(key);
      const inner = issue.blockText;
      if (key === 'any_war') return `${invert ? 'no war' : 'a war'} in which ${inner}`;
      if (/^any\s+/i.test(phrase)) {
        const base = phrase.replace(/^any\s+/i, '');
        return invert ? `no ${base} that ${inner}` : `${phrase} that ${inner}`;
      }
      return `${not}${phrase}: ${inner}`;
    }
    if (key === 'always' && issue.playable) return `${not}playable at empire creation`;
    if (key === 'always') return invert ? 'not available in the game' : 'always';
    if (cmp) {
      const flipped = invert ? (flipCmp[cmp] || cmp) : cmp;
      return `${comparisonName(key)} ${cmpSymbol(flipped)} ${arg(value)}`;
    }
    const hasText = text => `${invert ? 'does not have' : 'has'} ${text}`;
    if (key === 'has_country_flag') {
      ascensionFlags ??= new Map(Object.values(DATA.entries).filter(e => e.ascension).map(e => [e.ascension.flag, e.ascension]));
      const choice = ascensionFlags.get(value);
      if (choice) return `${invert ? 'did not choose' : 'chose'} ${choice.choice} on the ${choice.path} path`;
      return hasText('a game event flag');
    }
    const fallback = () => {
      const detail = typeof value === 'string' && value !== 'yes' && value !== 'no' ? `: ${arg(value)}` : '';
      const words = displayIdentifier(key || 'an unavailable condition');
      if (invert && words.startsWith('is ')) return `is not ${words.slice(3)}${detail}`;
      if (invert && words.startsWith('has ')) return `does not have ${words.slice(4)}${detail}`;
      return not + words + detail;
    };
    switch (key) {
      case 'scripted_trigger': return `${not}${value}`;
      case 'country_type': {
        if (countryTypes[value]) return `${not}${countryTypes[value]}`;
        return `${not}${typeof value === 'string' && value.includes('$') ? 'a country type' : titleWords(String(value || ''))}`;
      }
      case 'species_archetype': return `a ${invert ? 'non-' : ''}${archetypeName(value)} species`;
      case 'species_class': return `a ${invert ? 'non-' : ''}${classOf(value)?.name || value} species`;
      case 'preferred_planet_class': return `${not}a ${name(value.replace(/^pc_/, ''))} homeworld`;
      case 'traits': {
        const trait = traitName(value);
        return `${not}${withThe(trait)}${/\btrait$/i.test(trait) ? '' : ' trait'}`;
      }
      case 'uses_district_set': return `${invert ? 'does not use' : 'uses'} the ${conceptName(value) || titleWords(name(value))} district set`;
      case 'has_district': return `${not}${districtName(value)}`;
      case 'is_same_value': return `${invert ? 'is not' : 'is'} the same as ${arg(value)}`;
      case 'is_same_species': case 'is_exact_same_species': return `${invert ? 'is not' : 'is'} the same species as ${arg(value)}`;
      case 'graphical_culture': {
        const culture = mapName('graphicalCultures', value) || scopeArgument(value, issue.scopeCtx) || titleWords(String(value));
        return `${not}ship set: ${culture}`;
      }
      case 'is_nomadic': return invert ? 'a settled empire' : 'a nomadic empire';
      case 'has_climate': return `${not}a ${name(value.replace(/^pc_/, ''))} climate`;
      case 'has_modifier': {
        const modifier = staticModifierName(value);
        return `${invert ? 'without' : 'with'} ${withThe(modifier)}${/\bmodifier$/i.test(modifier) ? '' : ' modifier'}`;
      }
      case 'has_policy_flag': return hasText(`policy: ${mapName('policyFlags', value) || 'a policy choice'}`);
      case 'has_carrier_flag': case 'has_planet_flag': return hasText('a planet flag');
      case 'has_star_flag': return hasText('a star system flag');
      case 'has_global_flag': return hasText('a game event flag');
      case 'has_citizenship_type': {
        const type = blockValue(value, 'type') || blockValue(value, 'value') || blockValue(value, 'citizenship');
        if (!type) return hasText('a citizenship type');
        return hasText(`citizenship type: ${citizenshipName(String(type))}`);
      }
      case 'has_slavery_type': {
        const type = blockValue(value, 'type') || blockValue(value, 'value') || blockValue(value, 'slavery');
        if (!type) return hasText('a slavery type');
        return hasText(`slavery type: ${slaveryName(String(type))}`);
      }
      case 'has_holding': {
        const holding = blockValue(value, 'holding');
        return hasText(holding ? `holding: ${holdingName(String(holding))}` : 'a holding');
      }
      case 'has_purge_type': {
        const type = blockValue(value, 'type');
        return hasText(type ? `purge type: ${purgeTypeName(String(type))}` : 'a purge type');
      }
      case 'has_military_service_type': {
        const type = blockValue(value, 'type');
        return hasText(type ? `military service type: ${militaryServiceName(String(type))}` : 'a military service type');
      }
      case 'has_living_standard': {
        const type = blockValue(value, 'type');
        return hasText(type ? `living standard: ${livingStandardName(String(type))}` : 'a living standard');
      }
      case 'has_federation_perk': return hasText(`federation perk: ${federationPerkName(String(value))}`);
      case 'leader_class': {
        const klass = leaderClassName(String(value));
        return `${invert ? 'is not' : 'is'} ${withArticle(klass)}`;
      }
      case 'habitability': {
        const cmp = Array.isArray(value) ? value.find(row => Array.isArray(row) && row[0] === 'value') : null;
        if (!cmp) return `${not}habitability`;
        const rhs = cmp[2];
        let shown = String(rhs);
        if (typeof rhs === 'string' && rhs.includes('$')) shown = 'X%';
        else if (typeof rhs === 'string' && Number.isFinite(+rhs)) {
          const n = +rhs;
          shown = n <= 1 ? `${Math.round(n * 100)}%` : String(n);
        }
        return `${not}habitability ${cmpSymbol(cmp[1])} ${shown}`;
      }
      case 'has_starbase_building': return hasText(`${withThe(starbaseBuildingName(String(value)))} starbase building`);
      case 'is_starbase_building_building': return `${invert ? 'is not' : 'is'} ${withThe(starbaseBuildingName(String(value)))} starbase building`;
      case 'check_variable': case 'check_variable_arithmetic': {
        const which = blockValue(value, 'which') || blockValue(value, 'variable');
        if (!which) return fallback();
        const cmp = Array.isArray(value) ? value.find(row => Array.isArray(row) && row[0] === 'value') : null;
        const variable = variableLabel(which);
        if (!cmp) return `${not}${variable}`;
        const rhs = Number.isFinite(+cmp[2]) ? cmp[2] : variableLabel(cmp[2]);
        return `${not}${variable} ${cmpSymbol(cmp[1])} ${rhs}`;
      }
      case 'check_modifier_value': {
        const modifier = blockValue(value, 'modifier');
        if (!modifier) return fallback();
        const cmp = Array.isArray(value) ? value.find(row => Array.isArray(row) && row[0] === 'value') : null;
        const labelText = mapName('modifiers', modifier) || modifierName(String(modifier));
        if (!cmp) return `${not}${labelText}`;
        return `${not}${labelText} ${cmpSymbol(cmp[1])} ${cmp[2]}`;
      }
      case 'relative_power': {
        const row = blockRow(value, 'value');
        if (row) return `${not}relative power ${cmpSymbol(row[1])} ${arg(String(row[2]))}`;
        return fallback();
      }
      case 'is_situation_type': return `${invert ? 'is not' : 'is'} situation type: ${mapName('situationTypes', value) || name(value)}`;
      case 'is_background_planet': return `${invert ? 'does not come from' : 'comes from'} ${arg(value)}`;
      case 'species_has_happiness_with_owner': return `${invert ? 'species does not have happiness with' : 'species has happiness with'} ${arg(value)}`;
      case 'has_migration_access': return `${invert ? 'does not have migration access with' : 'has migration access with'} ${arg(value)}`;
      case 'is_ai': return `${invert ? 'is not' : 'is'} an AI empire`;
      case 'exists': return invert ? `${arg(value)} does not exist` : `${arg(value)} exists`;
      case 'is_ruler': return `${invert ? 'is not' : 'is'} the ruler`;
      case 'is_galactic_community_member': return `${invert ? 'is not' : 'is'} a Galactic Community member`;
      case 'ethics': case 'civics': case 'authority': case 'origin':
      case 'building': case 'technology': case 'tradition':
        if (issue.self && (key === 'civics' || key === 'origin')) return `${not}only granted by the game (event or origin)`;
        return not + name(value);
      case 'num_assigned_jobs': case 'num_buildings': case 'num_zones': case 'num_districts': {
        const row = blockRow(value, 'value');
        if (!row) return fallback();
        const [, op, n] = row;
        const type = get(value, 'type');
        const target = key === 'num_zones' ? zoneName(type || '')
          : key === 'num_districts' ? (type ? districtName(type) : 'districts')
          : name(get(value, 'job') || type);
        return `${not}${target} ${cmpSymbol(op)} ${n}`;
      }
      case 'num_free_districts': {
        const row = blockRow(value, 'value');
        if (!row) return fallback();
        const type = blockValue(value, 'type');
        const base = type && type !== 'any' ? `free ${districtName(String(type))} slots` : 'free district slots';
        return `${base} ${compareSuffix(row, invert)}`;
      }
      case 'resource_expenses_compare': {
        const resource = blockValue(value, 'resource');
        const row = blockRow(value, 'value');
        if (!resource || !row) return fallback();
        return `${resourceName(String(resource))} expenses ${compareSuffix(row, invert)}`;
      }
      case 'has_resource': {
        const type = blockValue(value, 'type');
        if (!type) return hasText(resourceName(String(value)));
        const row = blockRow(value, 'amount');
        if (!row) return hasText(resourceName(String(type)));
        return `${resourceName(String(type))} ${compareSuffix(row, invert)}`;
      }
      case 'has_monthly_income': {
        const resource = blockValue(value, 'resource');
        const row = blockRow(value, 'value');
        if (!resource || !row) return fallback();
        return `monthly ${resourceName(String(resource))} income ${compareSuffix(row, invert)}`;
      }
      case 'resource_stockpile_compare': {
        const resource = blockValue(value, 'resource');
        const row = blockRow(value, 'value');
        if (!resource || !row) return fallback();
        return `${resourceName(String(resource))} stockpile ${compareSuffix(row, invert)}`;
      }
      case 'resource_stockpile_percent': {
        const resource = blockValue(value, 'resource');
        const row = blockRow(value, 'value');
        if (!resource || !row) return fallback();
        return `${resourceName(String(resource))} stockpile ${compareSuffix(row, invert, true)}`;
      }
      case 'count_deposits': {
        const type = blockValue(value, 'type');
        const row = blockRow(value, 'count');
        if (!row) return fallback();
        return `${type ? `${depositName(String(type))} deposits` : 'deposits'} ${compareSuffix(row, invert)}`;
      }
      case 'count_owned_pop_amount': {
        const row = blockRow(value, 'count');
        return row ? `owned pops ${compareSuffix(row, invert)}` : fallback();
      }
      case 'count_owned_nonprimary_starbase': {
        const row = blockRow(value, 'count');
        return row ? `non-primary starbases ${compareSuffix(row, invert)}` : fallback();
      }
      case 'get_tenet_tier': {
        const tenet = blockValue(value, 'tenet');
        const row = blockRow(value, 'value');
        if (!tenet || !row) return fallback();
        const tenetName = name(String(tenet));
        if (!invert && row[1] === '=') return `${tenetName} tier ${row[2]}`;
        return `${tenetName} tier ${compareSuffix(row, invert)}`;
      }
      case 'has_zone': {
        const zone = blockValue(value, 'zone');
        if (!zone) return fallback();
        return `${invert ? 'does not have' : 'has'} the ${zoneName(String(zone))} zone`;
      }
      case 'agreement_preset': {
        const preset = mapName('agreementPresets', value) || titleWords(String(value).replace(/^preset_/, ''));
        return hasText(`agreement preset: ${preset}`);
      }
      case 'uses_ship_category': return `${invert ? 'does not use' : 'uses'} ship category: ${shipCategoryName(String(value))}`;
      case 'current_situation_approach': {
        const approach = mapName('situationApproaches', value) || titleWords(String(value));
        return hasText(`current situation approach: ${approach}`);
      }
      case 'is_variable_set': return `${variableLabel(value)} is ${invert ? 'not ' : ''}set`;
      default: return fallback();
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
    } else if (issue.ok === null && !lists.has(issue.key)) {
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

  const ethicCost = (id, entry = DATA.entries[id]) => Number(get(entry?.script || [], 'cost')) || 0;
  const ethicAxis = entry => get(entry?.script || [], 'category');

  // Ethics that can be picked next without going over the limit. A pick replaces any ethic on its axis.
  function ethicOptions(ethics = []) {
    const max = DATA.limits.ethics;
    const current = ethics.reduce((sum, id) => sum + ethicCost(id), 0);
    const chosen = new Set(ethics);
    const axes = new Map();
    for (const id of ethics) {
      const axis = ethicAxis(DATA.entries[id]);
      if (axis) axes.set(axis, id);
    }
    const options = [];
    for (const entry of Object.values(DATA.entries)) {
      if (entry.kind !== 'ethic' || chosen.has(entry.id)) continue;
      const cost = ethicCost(entry.id, entry);
      // Absolute ethics cost the whole budget and have no wheel node.
      if (cost <= 0 || cost >= max) continue;
      const axis = ethicAxis(entry);
      const held = axis ? axes.get(axis) : null;
      const gain = cost - (held ? ethicCost(held) : 0);
      if (gain > 0 && current + gain <= max) options.push({ id: entry.id, gain });
    }
    return options;
  }

  function ethicChoices(ethics = []) {
    return ethicOptions(ethics).map(option => option.id);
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
    const ethicsLimit = DATA.limits.ethics;
    if (points > ethicsLimit) errors.add(`Ethics cost ${points} points. The limit is ${ethicsLimit}.`);
    let ethicsNeeded = 0, ethicsText = '';
    const minEthics = DATA.limits.minEthics ?? 0;
    if (points < minEthics) {
      ethicsNeeded = minEthics - points;
      const names = ethicOptions(build.ethics).filter(option => option.gain === ethicsNeeded)
        .map(option => DATA.entries[option.id]?.name || option.id);
      const shown = names.slice(0, 6);
      const more = names.length - shown.length;
      const where = shown.length ? `${shown.join(', ')}${more ? ` and ${more} more` : ''}` : 'the ethics wheel';
      ethicsText = `Spend ${ethicsNeeded} more ethic point${ethicsNeeded === 1 ? '' : 's'} on ${where}.`;
      errors.add(ethicsText);
    }
    const blocking = [...errors];
    const slotsFull = civicPoints > civicLimit;
    if (slotsFull) errors.add(`Civics cost ${civicPoints} points. The limit is ${civicLimit}.`);
    return { errors: [...errors], blocking, slotsFull, unknown: [...unresolved], points, civicPoints, civicLimit, ethicsNeeded, ethicsText, issues };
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

  const hiddenLeaf = (holds, kind = 'ai') => ({
    type: 'leaf', key: 'hidden', value: '', invert: false, holds, ok: holds, text: '',
    hidden: true, [kind]: true, permanent: false,
  });

  function seal(op, items, implicit, tip = '') {
    const wantFalse = op === 'nor' || op === 'nand';
    const andLike = op === 'and' || op === 'nand';
    const orLike = op === 'or' || op === 'nor';
    if (andLike || orLike) {
      // A DLC check is never shown. One that settles the group hides the whole group.
      const dlcItems = items.filter(item => item.dlc);
      if (dlcItems.length) {
        items = items.filter(item => !item.dlc);
        if (!items.length || dlcItems.some(item => item.holds === orLike)) return hiddenLeaf(combine(op, dlcItems), 'dlc');
      }
      const aiItems = items.filter(item => item.ai);
      if (aiItems.length) {
        items = items.filter(item => !item.ai);
        if (!items.length) return hiddenLeaf(combine(op, aiItems));
      }
    }
    const seenLeaves = new Map();
    const unique = [];
    for (const item of items) {
      if (item.type !== 'leaf' || !item.text) {
        unique.push(item);
        continue;
      }
      const prior = seenLeaves.get(item.text);
      if (!prior) {
        seenLeaves.set(item.text, item);
        unique.push(item);
        continue;
      }
      if (andLike && item.holds === false) prior.holds = false;
      if (orLike && item.holds === true) prior.holds = true;
    }
    items = unique;
    if (items.length === 1 && implicit && !tip) return items[0];
    if (items.length === 1 && wantFalse && items[0].type === 'leaf' && !tip) {
      const leaf = items[0];
      leaf.invert = !leaf.invert;
      leaf.holds = flip(leaf.holds);
      leaf.text = label({
        key: leaf.key, value: leaf.value, invert: leaf.invert, scope: leaf.scopeTexts?.[leaf.invert ? 1 : 0],
        scopePhrase: leaf.scopePhrase, scopeCtx: leaf.scopeCtx, cmp: leaf.cmp,
        blockText: leaf.blockText, failText: leaf.failText, playable: leaf.playable, self: leaf.self,
      });
      if (leaf.invert) leaf.self = false;
      leaf.permanent = false;
      return leaf;
    }
    if (wantFalse && items.length === 1 && items[0].type === 'group' && negatedOp[items[0].op] && !tip) {
      return seal(negatedOp[items[0].op], items[0].items, false);
    }
    if (op === 'and') items = items.flatMap(item => item.implicit && item.op === 'and' && !item.tip ? item.items : [item]);
    const merged = new Map();
    items = items.filter(item => {
      if (item.type !== 'leaf' || !item.text) return true;
      const prior = merged.get(item.text);
      if (!prior) {
        merged.set(item.text, item);
        return true;
      }
      if (andLike && item.holds === false) prior.holds = false;
      if (orLike && item.holds === true) prior.holds = true;
      return false;
    });
    for (const item of items) item.ok = wantFalse ? flip(item.holds) : item.holds;
    const permanent = items.filter(item => !wantFalse && item.permanent);
    return {
      type: 'group', op, implicit, items, holds: combine(op, items),
      permanent: op === 'and' ? permanent.length > 0 : op === 'or' ? items.length > 0 && permanent.length === items.length : false,
      ...(tip ? { tip } : {}),
    };
  }

  const groupOps = { and: 'and', hidden_trigger: 'and', custom_tooltip: 'and', or: 'or', nor: 'nor', not: 'nor', nand: 'nand' };
  const negatedOp = { and: 'nand', or: 'nor', nor: 'or', nand: 'and' };

  function leaf(ctx, key, op, value, field) {
    const atom = term(ctx, key, op, value, field, false);
    const node = { type: 'leaf', key: atom.key, value: atom.value, invert: atom.invert, holds: atom.ok, text: label(atom),
      permanent: atom.ok === false && (atom.key === 'always' || atom.key === 'country_type') };
    if (atom.scopeTexts) { node.scopeTexts = atom.scopeTexts; node.scopeBlock = true; }
    if (atom.scopePhrase) node.scopePhrase = atom.scopePhrase;
    if (atom.scopeCtx) node.scopeCtx = atom.scopeCtx;
    if (atom.cmp) node.cmp = atom.cmp;
    if (atom.blockText) node.blockText = atom.blockText;
    if (atom.conflict) node.conflict = name(atom.conflict);
    if (atom.self) node.self = true;
    if (atom.playable) node.playable = true;
    if (atom.failText) node.failText = atom.failText;
    if (atom.key === 'is_ai') { node.hidden = true; node.ai = true; }
    if (atom.key === 'has_dlc' || atom.key === 'host_has_dlc') { node.hidden = true; node.dlc = true; }
    return node;
  }

  function nodes(ctx, script, field) {
    const items = [];
    for (let i = 0; i < script.length; i++) {
      const [key, op, value] = script[i];
      if (skipped(key, value, field)) continue;
      if (key !== 'if') {
        const node = item(ctx, key, op, value, field);
        if (node) items.push(node);
        continue;
      }
      const start = i;
      while (script[i + 1]?.[0] === 'else_if') i++;
      if (script[i + 1]?.[0] === 'else') i++;
      const branches = [];
      let inlined = false;
      let skippedHidden = false;
      for (let j = start; j <= i; j++) {
        const body = script[j][2];
        const limit = get(body, 'limit');
        const whenNodes = limit ? nodes(ctx, limit, '') : [];
        const when = whenNodes.length ? seal('and', whenNodes, false) : null;
        if (when) when.ok = when.holds;
        const then = seal('and', nodes(ctx, body, field), true);
        then.ok = then.holds;
        if (when && hiddenOnly(when)) {
          if (when.holds === true) {
            if (branches.length === 0) {
              if (then.type === 'group') items.push(...then.items);
              else if (!then.hidden) items.push(then);
              inlined = true;
              break;
            }
            branches.push({ when: null, then });
            break;
          }
          skippedHidden = true;
          continue;
        }
        if (!when && skippedHidden && branches.length === 0) {
          if (then.type === 'group') items.push(...then.items);
          else if (!then.hidden) items.push(then);
          inlined = true;
          break;
        }
        branches.push({ when, then });
      }
      if (!inlined && branches.length) {
        items.push({ type: 'group', op: 'if', branches, items: [], holds: conditional(ctx, script, start, i + 1, field, false).ok, permanent: false });
      }
    }
    return items;
  }

  function item(ctx, raw, op, val, field) {
    const id = substitute(ctx, raw);
    const key = id.toLowerCase().replace(/\?$/, '');
    const value = substitute(ctx, val);
    const block = Array.isArray(value);
    const negate = op === '!=' && key !== 'capital_tier';
    const tip = block && key !== 'custom_tooltip' && key !== 'custom_tooltip_fail' ? blockTip(value) : '';
    const wrap = (kind, inner, implicit = false) => inner.length
      ? seal(negate ? negatedOp[kind] : kind, inner, implicit && !negate, tip) : null;
    if (block) {
      if (key === 'custom_tooltip' || key === 'custom_tooltip_fail') {
        const fieldName = key === 'custom_tooltip_fail' ? 'text' : 'fail_text';
        const failKey = value.find(row => Array.isArray(row) && row[0] === fieldName)?.[2];
        const failText = typeof failKey === 'string' ? failTextLabel(failKey) : '';
        if (failText) {
          const inner = seal('and', nodes(ctx, value, field), false);
          const holds = negate ? flip(inner.holds) : inner.holds;
          return {
            type: 'leaf', key, value: failKey, invert: negate,
            holds, ok: holds, text: `${negate ? 'not ' : ''}${failText}`, permanent: false,
          };
        }
      }
      if (key === 'hidden_trigger') {
        const result = wrap('and', nodes(ctx, value, field));
        if (result) {
          result.hidden = true;
          delete result.ai;
        }
        return result;
      }
      if (Object.hasOwn(groupOps, key)) return wrap(groupOps[key], nodes(ctx, value, field));
      if (lists.has(key)) return wrap('and', nodes(ctx, value, key), true);
      if (localScope.test(key)) return wrap('and', nodes(enterScope(ctx, key), value, ''), true);
      if (key === 'owner_species' || key === 'founder_species' || key === 'species') {
        return wrap('and', nodes(enterScope(ctx, key), value, 'founder'), true);
      }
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
    const localized = ctx.explain && !negate ? scriptedTriggerLabel(id, value) : '';
    if (localized) {
      const holds = result.holds;
      return {
        type: 'leaf', key: 'scripted_trigger', value: localized, invert: false,
        holds, ok: holds, text: localized, permanent: false,
      };
    }
    if (result.type === 'group') result.scripted = id;
    return result;
  }

  // Tree for a condition block. Pass `field` to read bare `value` rows as
  // members of that list, e.g. 'technology' for prerequisites.
  function pruneHidden(node) {
    if (!node) return null;
    if (node.type === 'leaf') return node.hidden ? null : node;
    if (node.op === 'if') {
      for (const branch of node.branches) {
        if (branch.when) {
          branch.when = pruneHidden(branch.when) || {
            type: 'group', op: 'and', implicit: true, items: [], holds: branch.when.holds, ok: branch.when.ok, permanent: false,
          };
        }
        if (branch.then) {
          branch.then = pruneHidden(branch.then) || {
            type: 'group', op: 'and', implicit: true, items: [], holds: branch.then.holds, ok: branch.then.ok, permanent: false,
          };
        }
      }
      return node.hidden ? null : node;
    }
    node.items = (node.items || []).map(pruneHidden).filter(Boolean);
    return node.hidden ? null : node;
  }

  function pruneRoot(root) {
    if (!root) return root;
    if (root.type === 'leaf') return pruneHidden(root) || {
      type: 'group', op: 'and', implicit: false, items: [], holds: root.holds, ok: root.ok, permanent: false,
    };
    if (root.op === 'if') {
      for (const branch of root.branches) {
        if (branch.when) {
          branch.when = pruneHidden(branch.when) || {
            type: 'group', op: 'and', implicit: true, items: [], holds: branch.when.holds, ok: branch.when.ok, permanent: false,
          };
        }
        if (branch.then) {
          branch.then = pruneHidden(branch.then) || {
            type: 'group', op: 'and', implicit: true, items: [], holds: branch.then.holds, ok: branch.then.ok, permanent: false,
          };
        }
      }
      return root;
    }
    root.items = (root.items || []).map(pruneHidden).filter(Boolean);
    return root;
  }

  function conditions(script, build, field = '', context = {}) {
    const ctx = { build, explain: true, scope: 'the planet', rootScope: 'the planet', fromScope: 'the empire', ...context };
    const root = seal('and', nodes(ctx, script, field), false);
    root.ok = root.holds;
    return pruneRoot(root);
  }

  const sections = ['potential', 'playable', 'possible', 'allow', 'trigger', 'prerequisites'];

  function hasPositiveSelf(node, positive = true) {
    if (!node) return false;
    if (node.type === 'leaf') return positive && Boolean(node.self) && !node.invert;
    if (node.branches) return node.branches.some(branch => hasPositiveSelf(branch.when, true) || hasPositiveSelf(branch.then, true));
    const childPositive = node.op === 'nor' || node.op === 'nand' ? !positive : positive;
    return (node.items || []).some(child => hasPositiveSelf(child, childPositive));
  }

  // One section per requirement block of an entry, in script order.
  function requirements(target, build) {
    const entry = typeof target === 'string' ? DATA.entries[target] : target;
    if (!entry) return [];
    const design = entry.kind === 'ethic' || entry.kind === 'civic' || entry.kind === 'authority' || entry.kind === 'origin';
    const planetScope = entry.kind === 'building' || entry.kind === 'decision';
    const popScope = entry.kind === 'job' || entry.kind === 'variant';
    const baseScope = planetScope ? 'the planet' : popScope ? 'the pop' : 'the empire';
    const context = {
      design: design ? entry.id : '', placing: entry.kind === 'building' ? entry.id : '',
      scope: baseScope, rootScope: baseScope, fromScope: entry.kind === 'decision' ? 'the empire' : undefined,
    };
    const result = [];
    for (const [key, , value] of entry.script) {
      if (!sections.includes(key) || !Array.isArray(value)) continue;
      const sectionContext = { ...context, section: key };
      let tree = conditions(value, build, key === 'prerequisites' ? 'technology' : '', sectionContext);
      if ((entry.kind === 'civic' || entry.kind === 'origin') && hasPositiveSelf(tree)) {
        const holds = tree.holds;
        tree = {
          type: 'group', op: 'and', implicit: false,
          items: [{
            type: 'leaf', key: 'self', value: '', invert: false, holds, ok: holds,
            text: 'only granted by the game (event or origin)', permanent: false,
          }],
          holds, ok: tree.ok, permanent: false,
        };
      }
      tree = pruneRoot(tree);
      const granted = key === 'prerequisites' && entry.kind === 'technology' && startsWithTech({ build, explain: true, ...sectionContext }, entry.id) === true;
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
    check, ethicChoices, conditions, requirements, test: (script, build, flags) => group({ build, flags }, script).ok,
  };
})();
