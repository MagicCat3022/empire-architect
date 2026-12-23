import { Traits } from './traits.js';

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
  // Counts the texts that stand in for a name the game's texts do not give, such as a title-cased
  // id. A caller that reads the count before and after knows whether a text holds one.
  let guesses = 0;
  const guess = text => { guesses++; return text; };
  const titleWords = text => guess(text.replaceAll('_', ' ').split(/\s+/).filter(Boolean)
    .map((word, i) => i && smallWords.has(word.toLowerCase()) ? word.toLowerCase() : word[0].toUpperCase() + word.slice(1).toLowerCase())
    .join(' '));
  const conceptName = id => typeof GLOSSARY === 'undefined' ? undefined : GLOSSARY.terms?.[`concept:${id}`]?.name;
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
    const direct = DATA.entries[id]?.name || DATA.names?.gameNames?.[id] || conceptName(id);
    if (direct) return direct;
    const mutations = conceptName(`trait_auto_${id}_preference`);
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
    return guess(stripped.replaceAll('_', ' ').replaceAll('.', ' '));
  };
  const mapName = (kind, id) => DATA.names?.[kind]?.[id];
  const named = id => DATA.names ? (
    DATA.names.traits?.[id] || DATA.names.staticModifiers?.[id] || DATA.names.citizenshipTypes?.[id] ||
    DATA.names.slaveryTypes?.[id] || DATA.names.holdings?.[id] || DATA.names.federationPerks?.[id] ||
    DATA.names.leaderClasses?.[id] || DATA.names.starbaseBuildings?.[id] ||
    DATA.names.graphicalCultures?.[id] || DATA.names.countryTypes?.[id] || DATA.names.gameNames?.[id]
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
    if (id.includes('.')) return guess(unscope(id).replaceAll('_', ' ').replaceAll('.', ' '));
    return guess(id.replaceAll('_', ' '));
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
  const resourceName = id => GLOSSARY.terms?.[`resource:${id}`]?.name || titleWords(String(id));
  const depositName = id => mapName('deposits', id) || DATA.entries[id]?.name || conceptName(id) || titleWords(String(id).replace(/^d_/, ''));
  const shipCategoryName = id => mapName('shipCategories', id) || titleWords(String(id));
  const comparisonNames = {
    num_owned_planets: 'owned planets', num_species: 'species', sapient_pop_amount: 'sapient pops',
    years_passed: 'years passed', planet_stability: 'planet stability', planet_crime: 'planet crime',
    free_amenities: 'free amenities', free_housing: 'free housing', free_jobs: 'free jobs',
    free_district_slots: 'free district slots', free_building_slots: 'free building slots',
    pop_amount: 'pop amount', planet_size: 'planet size',
    num_owned_systems: 'owned systems', num_uncleared_blockers: 'uncleared blockers', num_starbases: 'starbases', num_ships: 'ships', num_colonies: 'colonies', num_pops: 'pops',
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
  // Scripted triggers that expand to a long list of country types the game never shows.
  const countryTriggers = {
    is_regular_empire: { yes: 'a regular empire', no: 'not a regular empire' },
    is_fallen_empire: { yes: 'a Fallen Empire', no: 'not a Fallen Empire' },
  };
  // Capital requirements whose script lists a different building for every kind of colony.
  const lineTriggers = {
    has_upgraded_capital: { yes: 'a capital building of tier 2 or higher' },
    has_major_upgraded_capital: { yes: 'a capital building of tier 3 or higher' },
    has_fully_upgraded_capital: { yes: 'a fully upgraded capital building' },
    is_enslaved: { yes: 'enslaved', no: 'not enslaved' },
    has_any_dna: { yes: 'DNA collected from space fauna' },
    is_hospitality_servitor_empire: { no: 'not Rogue Servitor on the Forever Cruise' },
    is_hospitality_machine_cult_machine_empire: { no: 'not Machine Spirit on the Forever Cruise' },
    can_form_federation_with_empire: { yes: 'could form a Federation with you' },
  };
  const scriptedTriggerLabel = (key, value) => {
    if (typeof value !== 'string') return '';
    const labels = DATA.names?.scriptedTriggers?.[key] || countryTriggers[key];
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
  const literal = (issue, invert = Boolean(issue.invert)) =>
    JSON.stringify([issue.key, issue.value === 'yes' || issue.value === 'no' ? '' : issue.value, invert]);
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
    return mapName('districts', id) || DATA.entries[id]?.name || conceptName(id) || conceptName(`${base}_district`) || titleWords(base);
  };
  const zoneName = id => {
    const base = id.replace(/^zone_/, '');
    return mapName('zones', id) || conceptName(id) || DATA.entries[id]?.name || titleWords(base);
  };
  const archetypes = { ROBOT: 'Mechanical' };
  const archetypeName = id => archetypes[id] || id[0] + id.slice(1).toLowerCase();
  // A species_class operand that names another scope's species, not a class.
  const scoped = /^(?:FROM|ROOT|THIS|PREV)(?:\.|$)|[$.]/;

  const gates = entry => entry?.script.filter(([key, , block]) => (key === 'potential' || key === 'possible') && Array.isArray(block)) || [];
  // 'yes' for an entry that demands a nomadic empire, 'no' for one that demands a settled one.
  const nomadDemand = id => gates(DATA.entries[id]).flatMap(([, , block]) => block).find(([field]) => field === 'is_nomadic')?.[2];

  const listsSelf = (block, id) => block.some(([key, , value]) => !/^(?:not|nor)$/i.test(key) &&
    (Array.isArray(value) ? listsSelf(value, id) : value === id));
  // Whether the empire designer lets a player take an entry. Entries the game only hands out later
  // (events, fallen empires, an origin that requires itself, ethics that cost every point) are not.
  function offered(id) {
    const entry = DATA.entries[id];
    if (entry?.kind === 'ethic') return ethicCost(id) < DATA.limits.ethics;
    if (!['authority', 'origin', 'civic'].includes(entry?.kind)) return true;
    for (const [key, , block] of entry.script) {
      if (key === 'pickable_at_start' && block === 'no') return false;
      if ((key !== 'playable' && key !== 'potential') || !Array.isArray(block)) continue;
      for (const [gate, , value] of block) {
        if (gate === 'always' && value === 'no') return false;
        if ((gate === 'civics' || gate === 'origin') && Array.isArray(value) && listsSelf(value, id)) return false;
        if (gate === 'country_type' && Array.isArray(value) && value.length === 1 && value[0][0] === 'value' && value[0][2] !== 'default') return false;
      }
    }
    return true;
  }

  // Only unconditional requirements can establish a fact for other choices. A
  // species mentioned inside an alternative need not be the founder species.
  function profile(ctx) {
    if (ctx.profile) return ctx.profile;
    /** @type {{traits: Set<string>, flags: Set<string>, species: Map<string, any>, nomadic?: string, settled?: string, preference?: any}} */
    const p = ctx.profile = { traits: new Set(), flags: new Set(), species: new Map() };
    const b = ctx.build;
    // An origin asked about takes the place of the picked one, whose demands then end.
    const replaced = ctx.design !== b.origin && DATA.entries[ctx.design]?.kind === 'origin';
    for (const id of [replaced ? '' : b.origin, b.authority, ...b.civics]) {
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
      case 'traits': return profile(ctx).traits.has(id) || b.traits?.includes(id) || null;
      case 'species_archetype': case 'species_class': return species(ctx, field, id);
      case 'preferred_planet_class': {
        const preferred = profile(ctx).preference || ctx.build.planet;
        if (preferred) return preferred === id;
        // The chosen climate holds three of the planet classes; a class of another climate is out.
        const climate = ['wet', 'dry', 'cold'].find(c =>
          DATA.triggers[`ideal_planet_is_${c}`]?.[0][2].some(([, , planet]) => planet === id));
        return climate && ctx.build.climate && climate !== ctx.build.climate ? false : null;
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

  // Conditions the player's picks settle. The rest is state of a running game.
  const pickKeys = new Set(['always', 'ethics', 'authority', 'civics', 'origin', 'country_type', 'traits',
    'species_archetype', 'species_class', 'is_nomadic']);

  function atom(ctx, result, invert, key, value, cmp) {
    if (ctx.picksOnly && !pickKeys.has(key)) result = null;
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
            const items = nodes(enterScope(ctx, key), value, field);
            const text = describeNodes(items, ' and ', true);
            if (text) result.blockText = text;
            if (ctx.lines) result.items = items;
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
        if (ctx.lines) result.items = nodes(enterScope(ctx, key), value, field);
        return result;
      }
      if (key.startsWith('any_')) {
        const items = nodes(enterScope(ctx, key), value, field);
        const text = describeNodes(items, ' and ', true);
        if (text) result.blockText = text;
        if (ctx.lines) result.items = items;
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
      if (ctx.explain && !ctx.lines && !invert && result.ok === false && ['ethics', 'authority', 'civics', 'origin'].includes(list) && !offered(value)) result.never = true;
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
        // Taking an entry that demands one kind of empire makes the empire that kind.
        const own = ctx.design && !ctx.lines ? nomadDemand(ctx.design) : undefined;
        const nomadic = p.nomadic || own === 'yes', settled = p.settled || own === 'no';
        // Picks of both kinds clash: the entry asked about is the one whose need is not met.
        result = nomadic && settled ? (own ? own !== 'yes' : null) : Boolean(nomadic);
        break;
      }
      case 'has_climate': return atom(ctx, ctx.build.climate ? ctx.build.climate === value : null, invert, key, value);
      case 'has_modifier': return atom(ctx, value === 'resort_colony' ? Boolean(ctx.build.resort) : null, invert, key, value);
      // Undecided unless the build lists the edict or policy option as taken.
      case 'has_edict': return atom(ctx, ctx.build.edicts?.includes(value) || null, invert, key, value);
      case 'has_policy_flag': return atom(ctx, ctx.build.policyFlags?.includes(value) || null, invert, key, value);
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
    if (!issue.parts) return issue.key === 'always' || issue.key === 'country_type' || Boolean(issue.never);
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
        const literals = new Set(current.filter(entry => !entry.part.parts).map(entry => literal(entry.part)));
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
              if (!alt.part.parts && literals.has(literal(alt.part, !alt.part.invert))) {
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
      if (scope.toLowerCase().startsWith(`${prefix.toLowerCase()}: `)) return scope;
      return `${prefix}: ${scope}`;
    }
    const failText = issue.failText || ((key === 'custom_tooltip' || key === 'custom_tooltip_fail') && typeof value === 'string'
      ? failTextLabel(value) : '');
    if (failText) return `${not}${failText}`;
    if (issue.blockText) {
      const phrase = blockPhrase(key);
      const inner = issue.blockText;
      if (key === 'any_situation' && /^Situation: [^:]*$/.test(inner)) return `${invert ? 'no active situation' : 'active situation'}: ${inner.slice(11)}`;
      if (key === 'any_war') return `${invert ? 'no war' : 'a war'} in which ${inner}`;
      if (/^any\s+/i.test(phrase)) {
        const base = phrase.replace(/^any\s+/i, '');
        const link = inner.includes(': ') ? 'where' : 'that';
        return invert ? `no ${base} ${link} ${inner}` : `${phrase} ${link} ${inner}`;
      }
      return `${not}${phrase}: ${inner}`;
    }
    if (key === 'always' && issue.playable) return `${not}playable at empire creation`;
    if (key === 'always') return invert ? 'not available in the game' : 'always';
    if (Object.hasOwn(relations, key) && typeof value === 'string' && value !== 'yes' && value !== 'no') {
      return `${not}${relations[key]} ${arg(value)}`;
    }
    if (key === 'capital_tier') {
      const [op, tier] = String(value).split(' ');
      return `capital tier ${cmpSymbol(invert ? flipCmp[op] || op : op)} ${tier}`;
    }
    if (cmp) {
      const flipped = invert ? (flipCmp[cmp] || cmp) : cmp;
      return `${comparisonName(key)} ${cmpSymbol(flipped)} ${arg(value)}`;
    }
    const hasText = text => `${invert ? 'does not have' : 'has'} ${text}`;
    if (key === 'has_country_flag') {
      ascensionFlags ??= new Map(Object.values(DATA.entries).filter(e => e.ascension).map(e => [e.ascension.flag, e.ascension]));
      const choice = ascensionFlags.get(value);
      if (choice) return `${invert ? 'did not choose' : 'chose'} ${choice.choice} on the ${choice.path} path`;
      return hasText(guess('a special story event'));
    }
    if (Object.hasOwn(valueHeads, key)) {
      const shown = phraseValue(key, value, issue);
      return `${valueHeads[key][invert ? 1 : 0]}: ${shown}`;
    }
    if (Object.hasOwn(statements, key) && (value === 'yes' || value === 'no' || value === '' || key === 'is_ideal_planet_class')) {
      return statements[key][invert ? 1 : 0];
    }
    if (Object.hasOwn(comparisonNames, key) && typeof value === 'string' && Number.isFinite(+value)) {
      const counted = comparisonNames[key];
      if (+value === 0) return invert ? `at least 1 ${counted}` : `no ${counted}`;
      return `${counted} ${invert ? '≠' : '='} ${value}`;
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
      case 'species_archetype': return `${withArticle(`${invert ? 'non-' : ''}${archetypeName(value)}`)} species`;
      case 'species_class': return `${withArticle(`${invert ? 'non-' : ''}${classOf(value)?.name || value}`)} species`;
      case 'preferred_planet_class': return `${not}a ${name(value.replace(/^pc_/, ''))} homeworld`;
      case 'traits': {
        const trait = traitName(value);
        return `${not}${withThe(trait)}${/\btrait$/i.test(trait) ? '' : ' trait'}`;
      }
      case 'has_district': return `${not}${districtName(value)}`;
      case 'is_same_value': return `${invert ? 'is not' : 'is'} the same as ${arg(value)}`;
      case 'is_same_species': case 'is_exact_same_species': return `${invert ? 'is not' : 'is'} the same species as ${arg(value)}`;
      case 'is_nomadic': return invert ? 'a settled empire' : 'a nomadic empire';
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
        if (key === 'num_zones' && type) {
          const none = (op === '=' && +n === 0) || (op === '<' && +n === 1);
          if (none || (op === '>' && +n === 0)) return `${valueHeads.has_zone[none !== invert ? 1 : 0]}: ${zoneName(type)}`;
        }
        if (type === 'any') return `${not}${key.slice(4).replaceAll('_', ' ')} ${cmpSymbol(op)} ${n}`;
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
      case 'has_carrier_flag': case 'has_planet_flag': return hasText(guess('a special planet condition'));
      case 'has_star_flag': return hasText(guess('a special star system condition'));
      case 'has_global_flag': case 'is_variable_set': return hasText(guess('a special story event'));
      case 'has_pop_group_flag': return hasText(guess('a special pop condition'));
      case 'has_leader_flag': return hasText(guess('a special leader condition'));
      default: return fallback();
    }
  }

  // Conditions read as `head: name`, so alternatives under one head can share it.
  const valueHeads = {
    is_planet_class: ['Planet type', 'Planet type other than'],
    ideal_planet_class: ['Ideal planet type', 'Ideal planet type other than'],
    has_climate: ['Climate preference', 'Climate preference other than'],
    has_deposit: ['Planetary feature', 'No planetary feature'],
    has_modifier: ['Modifier', 'Without modifier'],
    has_ascension_perk: ['Ascension perk', 'Without ascension perk'],
    has_edict: ['Active edict', 'Without active edict'],
    has_policy_flag: ['Policy', 'Policy other than'],
    has_designation: ['Planet designation', 'Planet designation other than'],
    uses_district_set: ['District set', 'District set other than'],
    uses_ship_category: ['Ships', 'No ships of type'],
    graphical_culture: ['Ship set', 'Ship set other than'],
    has_relic: ['Relic', 'Without relic'],
    has_megastructure: ['Megastructure in the system', 'No megastructure in the system'],
    is_megastructure_type: ['Megastructure', 'Megastructure other than'],
    has_menace_perk: ['Menace perk', 'Without menace perk'],
    has_crisis_level: ['Crisis level', 'Crisis level other than'],
    has_covenant: ['Covenant', 'Without covenant'],
    has_deficit: ['Deficit', 'No deficit'],
    has_active_tenet: ['Active tenet', 'Without active tenet'],
    is_active_resolution: ['Galactic resolution in force', 'Galactic resolution not in force'],
    is_pop_category: ['Pop stratum', 'Pop stratum other than'],
    is_situation_type: ['Situation', 'Situation other than'],
    has_citizenship_type: ['Citizenship', 'Citizenship other than'],
    has_slavery_type: ['Slavery type', 'Slavery type other than'],
    has_purge_type: ['Purge type', 'Purge type other than'],
    has_military_service_type: ['Military service', 'Military service other than'],
    has_living_standard: ['Living standard', 'Living standard other than'],
    has_holding: ['Holding', 'Without holding'],
    has_federation_perk: ['Federation perk', 'Without federation perk'],
    agreement_preset: ['Agreement preset', 'Agreement preset other than'],
    has_zone: ['Zone', 'No zone'],
    has_forbidden_jobs: ['Forbidden job', 'Job not forbidden'],
    has_available_jobs: ['Open job', 'No open job'],
    has_communications: ['Contact with', 'No contact with'],
    is_at_war_with: ['At war with', 'Not at war with'],
    can_research_technology: ['Can research', 'Cannot research'],
    colony_type: ['Colony type', 'Colony type other than'],
    current_situation_approach: ['Situation approach', 'Situation approach other than'],
    has_building_construction: ['Under construction', 'Not under construction'],
    has_active_specialization: ['Specialization', 'Without specialization'],
    is_star_class: ['Star class', 'Star class other than'],
    has_starbase_module: ['Starbase module', 'No starbase module'],
    is_ship_size: ['Ship type', 'Ship type other than'],
  };
  const statements = {
    is_primitive: ['a primitive civilization', 'not a primitive civilization'],
    is_capital: ['the capital planet', 'not the capital planet'],
    is_ringworld: ['a Ring World', 'not a Ring World'],
    is_artificial: ['an artificial world', 'not an artificial world'],
    is_moon: ['a moon', 'not a moon'],
    has_moon: ['a planet with a moon', 'a planet without a moon'],
    is_ideal: ['an ideal planet', 'not an ideal planet'],
    is_ideal_planet_class: ['an ideal planet type', 'not an ideal planet type'],
    is_colonizable: ['a colonizable planet', 'not a colonizable planet'],
    is_colony: ['a colony', 'not a colony'],
    is_star: ['a star', 'not a star'],
    is_astral_scar: ['an astral scar', 'not an astral scar'],
    is_subject: ['a subject empire', 'not a subject empire'],
    is_occupied_flag: ['occupied', 'not occupied'],
    is_at_war: ['at war', 'at peace'],
    is_sector_capital: ['a sector capital', 'not a sector capital'],
    is_terraforming: ['being terraformed', 'not being terraformed'],
    is_scripted_terraforming: ['being terraformed by a decision', 'not being terraformed by a decision'],
    has_ground_combat: ['ground combat on the planet', 'no ground combat on the planet'],
    has_branch_office: ['a branch office on the planet', 'no branch office on the planet'],
    is_galactic_emperor: ['Galactic Emperor', 'not Galactic Emperor'],
    is_galactic_community_formed: ['the Galactic Community exists', 'the Galactic Community does not exist'],
    has_dna: ['a species with DNA', 'a species without DNA'],
    is_robotic: ['robotic', 'not robotic'],
    is_robot_pop: ['robot pops', 'not robot pops'],
    is_sapient: ['sapient', 'not sapient'],
    is_criminal_syndicate: ['a criminal syndicate', 'not a criminal syndicate'],
    is_unemployed: ['unemployed', 'not unemployed'],
    is_being_assimilated: ['being assimilated', 'not being assimilated'],
    has_observation_outpost: ['an observation post in orbit', 'no observation post in orbit'],
    is_under_colonization: ['being colonized', 'not being colonized'],
    is_upgrading: ['being upgraded', 'not being upgraded'],
    is_blocker: ['a blocker', 'not a blocker'],
    has_orbital_bombardment: ['under orbital bombardment', 'not under orbital bombardment'],
  };
  function phraseValue(key, value, issue) {
    const field = blockValue(value, 'type') || blockValue(value, 'value') || blockValue(value, 'zone') ||
      blockValue(value, 'holding') || blockValue(value, key.replace(/^has_|_type$/g, ''));
    const id = String(Array.isArray(value) ? field || '' : value);
    if (!id) return 'any';
    switch (key) {
      case 'has_modifier': return staticModifierName(id);
      case 'has_policy_flag': return mapName('policyFlags', id) || guess('a policy choice');
      case 'uses_district_set': return conceptName(id) || titleWords(name(id));
      case 'uses_ship_category': return shipCategoryName(id);
      case 'has_climate': return name(id.replace(/^pc_/, '')).replace(/^\((.*)\)$/, '$1').replace(/ Climate$/, '');
      case 'graphical_culture': return mapName('graphicalCultures', id) || scopeArgument(id, issue.scopeCtx) || titleWords(id);
      case 'is_situation_type': return mapName('situationTypes', id) || name(id);
      case 'has_citizenship_type': return citizenshipName(id);
      case 'has_slavery_type': return slaveryName(id);
      case 'has_purge_type': return purgeTypeName(id);
      case 'has_military_service_type': return militaryServiceName(id);
      case 'has_living_standard': return livingStandardName(id);
      case 'has_holding': return holdingName(id);
      case 'has_federation_perk': return federationPerkName(id);
      case 'agreement_preset': return mapName('agreementPresets', id) || titleWords(id.replace(/^preset_/, ''));
      case 'has_zone': return zoneName(id);
      case 'current_situation_approach': return mapName('situationApproaches', id) || titleWords(id);
      case 'has_deposit': return mapName('deposits', id) || name(id);
      case 'has_forbidden_jobs': case 'has_available_jobs': return name(id);
      default: {
        const shown = argName(id, issue.scopeCtx);
        return shown === id.replaceAll('_', ' ') ? titleWords(shown) : shown;
      }
    }
  }

  const relations = {
    has_overlord: 'a subject of', has_commercial_pact: 'in a commercial pact with', is_in_federation_with: 'in a federation with',
    is_hostile_to: 'hostile to', has_branch_office: 'a branch office of',
  };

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

  // Every check lists the ethics, and the entries number in the thousands.
  const ethicLists = new WeakMap();
  function ethicEntries() {
    if (!ethicLists.has(DATA.entries)) ethicLists.set(DATA.entries, Object.values(DATA.entries).filter(entry => entry.kind === 'ethic'));
    return ethicLists.get(DATA.entries);
  }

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
    for (const entry of ethicEntries()) {
      if (chosen.has(entry.id)) continue;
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
    // Traits are checked against the picks, so their conflicts do not rule a pick out.
    const blocking = [...errors];
    const slotsFull = civicPoints > civicLimit;
    if (slotsFull) errors.add(`Civics cost ${civicPoints} points. The limit is ${civicLimit}.`);
    const traitErrors = Traits.errors(build);
    for (const text of traitErrors) errors.add(text);
    return { errors: [...errors], blocking, traitErrors, slotsFull, unknown: [...unresolved], points, civicPoints, civicLimit, ethicsNeeded, ethicsText, issues };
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

  // The Encyclopedia's lines need the checks the Planner's tree leaves out.
  let keepHidden = false;

  const hiddenLeaf = (holds, kind = 'ai') => ({
    type: 'leaf', key: 'hidden', value: '', invert: false, holds, ok: holds, text: '',
    hidden: true, [kind]: true, permanent: false,
  });

  function seal(op, items, implicit, tip = '') {
    const wantFalse = op === 'nor' || op === 'nand';
    const andLike = op === 'and' || op === 'nand';
    const orLike = op === 'or' || op === 'nor';
    if ((andLike || orLike) && !keepHidden) {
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
      delete leaf.never;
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

  const versionsOf = new WeakMap();
  // The origins that share this one's name, by id, when there are several.
  function versions(id) {
    const entry = DATA.entries[id];
    if (entry?.kind !== 'origin') return null;
    let named = versionsOf.get(DATA.entries);
    if (!named) {
      versionsOf.set(DATA.entries, named = new Map());
      for (const other of Object.values(DATA.entries)) {
        if (other.kind !== 'origin' || !DATA.wiki?.entries?.[other.id]) continue;
        if (!named.has(other.name)) named.set(other.name, []);
        named.get(other.name).push(other.id);
      }
    }
    const ids = named.get(entry.name) || [];
    return ids.length > 1 && ids.includes(id) ? ids : null;
  }

  // "Under One Rule (Imperial)": what the id adds to the shortest of its namesakes.
  function versioned(id, text) {
    const ids = versions(id);
    if (!ids) return text;
    const base = ids.reduce((a, b) => b.length < a.length ? b : a);
    if (id === base) return text;
    const name = DATA.entries[id].name;
    const version = `${name} (${titleWords(id.slice(base.length + 1))})`;
    return text.includes(version) ? text : text.replace(name, version);
  }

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
    if (atom.never) node.never = true;
    if (atom.playable) node.playable = true;
    if (atom.failText) node.failText = atom.failText;
    if (atom.items) node.items = atom.items;
    // Ages are told apart before alike leaves merge.
    if (ctx.lines && node.key === 'has_country_flag' && Object.hasOwn(ages, node.value) && !node.invert) node.text = ages[node.value];
    if (ctx.lines) node.text = versioned(node.value, node.text);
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
            ...(ctx.lines ? { inner, negate } : {}),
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
    const localized = ctx.explain && !negate ? (ctx.lines && lineTriggers[id]?.[value]) || scriptedTriggerLabel(id, value) : '';
    if (localized) {
      const holds = result.holds;
      return {
        type: 'leaf', key: 'scripted_trigger', value: localized, invert: false,
        ...(ctx.lines ? { id } : {}),
        holds, ok: holds, text: localized, permanent: false,
        ...(ctx.lines ? { inner: result, negate: false, opposite: lineTriggers[id]?.[value === 'no' ? 'yes' : 'no'] || scriptedTriggerLabel(id, value === 'no' ? 'yes' : 'no') } : {}),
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
    return context.lines ? root : pruneRoot(root);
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
  function requirements(target, build, extra) {
    const entry = typeof target === 'string' ? DATA.entries[target] : target;
    if (!entry) return [];
    const design = entry.kind === 'ethic' || entry.kind === 'civic' || entry.kind === 'authority' || entry.kind === 'origin';
    const planetScope = entry.kind === 'building' || entry.kind === 'decision';
    const popScope = entry.kind === 'job' || entry.kind === 'variant';
    const baseScope = planetScope ? 'the planet' : popScope ? 'the pop' : 'the empire';
    const context = {
      design: design ? entry.id : '', placing: entry.kind === 'building' ? entry.id : '',
      scope: baseScope, rootScope: baseScope, fromScope: entry.kind === 'decision' ? 'the empire' : undefined,
      ...extra,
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
      if (!context.lines) tree = pruneRoot(tree);
      const granted = key === 'prerequisites' && entry.kind === 'technology' && startsWithTech({ build, explain: true, ...sectionContext }, entry.id) === true;
      result.push({ key, ok: granted ? true : tree.ok, granted, tree });
    }
    return result;
  }

  // ---------- Requirement lines for the Encyclopedia ----------
  // One line per top-level condition, worded as the Planner words it and judged against no build.
  // Conditions on game state a player cannot see are left out. A converted node is what the line can
  // truthfully claim is needed: `exact` marks that nothing was left out of it.
  const EMPTY_BUILD = { origin: '', authority: '', civics: [], ethics: [], buildings: {}, jobs: {}, policies: {},
    traits: [], disabled: [], technologies: [], traditions: [], resort: false };
  const NEEDED = { kind: 'true', exact: true }, HIDDEN = { kind: 'true', exact: false }, NEVER = { kind: 'false', exact: true };
  const shownKeys = new Set(['ethics', 'civics', 'authority', 'origin', 'technology', 'tradition', 'building',
    'country_type', 'species_archetype', 'species_class', 'traits', 'preferred_planet_class', 'num_assigned_jobs',
    'num_buildings', 'num_zones', 'num_districts', 'num_free_districts', 'resource_expenses_compare', 'has_resource',
    'has_monthly_income', 'resource_stockpile_compare', 'resource_stockpile_percent', 'count_deposits',
    'count_owned_pop_amount', 'count_owned_nonprimary_starbase', 'get_tenet_tier', 'scripted_trigger',
    'is_nomadic', 'is_galactic_community_member', 'has_district', 'has_starbase_building', 'is_same_species', 'is_exact_same_species', 'leader_class', 'habitability', 'relative_power',
    'is_background_planet', 'has_migration_access', 'self', 'num_uncleared_blockers', 'num_species',
    'num_starbases', 'num_owned_planets', 'capital_tier', 'num_communications', 'used_naval_capacity_percent']);
  // What a pop is going through at the moment.
  const passing = new Set(['is_being_assimilated', 'is_being_purged', 'is_unemployed']);
  const shown = node => !passing.has(node.key) && (node.key === 'country_type' ? Object.hasOwn(countryTypes, node.value) : shownKeys.has(node.key) || Object.hasOwn(comparisonNames, node.key) ||
    Object.hasOwn(valueHeads, node.key) || Object.hasOwn(relations, node.key) || Boolean(statements[node.key]?.includes(node.text)) ||
    (node.key === 'has_country_flag' && /^(?:chose|did not choose) /.test(node.text)) ||
    ((node.key === 'custom_tooltip' || node.key === 'custom_tooltip_fail') && Boolean(node.text) && !/^(?:not )?custom tooltip/.test(node.text)));
  const selfScopes = new Set(['owner', 'controller', 'space_owner', 'owner_or_space_owner', 'this', 'root', 'colony',
    'planet', 'carrier', 'planet_owner']);
  const scopeHeads = { 'owner.species': 'Species', from: '', 'owner.overlord.species': "Overlord's species",
    'fleet.starbase': 'Starbase', 'orbital_defence.starbase': 'Starbase', 'owner.capital_scope': 'Capital',
    capital_scope: 'Capital', solar_system: 'Star system', 'colony.leader': 'Governor', 'sector.sector_capital.leader': 'Sector governor' };
  const negativeHeads = new Set(['Not', ...Object.values(valueHeads).map(pair => pair[1])]);

  const flipped = node => {
    const invert = !node.invert;
    const text = label({
      key: node.key, value: node.value, invert, scopeCtx: node.scopeCtx, cmp: node.cmp,
      failText: node.failText, playable: node.playable, self: node.self,
    });
    return { ...node, invert, text };
  };

  function withoutContradicted(parts) {
    const stated = new Set(parts.filter(part => part.node).map(part => literal(part.node)));
    return parts.map(part => {
      if (part.kind !== 'or') return part;
      const items = part.items.filter(item => !item.node || !stated.has(literal(item.node, !item.node.invert)));
      if (items.length === part.items.length || !items.length) return part;
      return items.length === 1 && !part.special ? { ...items[0], exact: part.exact } : { ...part, items };
    });
  }

  // "Not A, or A and B" says "not A, or B".
  function absorbed(parts) {
    const stated = new Set(parts.filter(part => part.node).map(part => literal(part.node, !part.node.invert)));
    // "A, or A and B" says no more than "A".
    const alone = new Set(parts.filter(part => part.node).map(part => literal(part.node)));
    parts = parts.filter(part => part.kind !== 'and' || !part.items.some(item => item.node && alone.has(literal(item.node))));
    if (!stated.size) return parts;
    return parts.map(part => {
      if (part.kind !== 'and') return part;
      const items = part.items.filter(item => !item.node || !stated.has(literal(item.node)));
      if (items.length === part.items.length || !items.length) return part;
      return items.length === 1 ? { ...items[0], exact: part.exact } : { ...part, items };
    });
  }

  // A planet has one class, so asking for two at once is never met.
  const twoClasses = parts => new Set(parts.filter(part => part.node?.key === 'is_planet_class' && !part.node.invert)
    .map(part => part.node.value)).size > 1;

  const blocked = reason => ({ kind: 'leaf', head: '', name: reason, exact: false, ids: [] });

  // Whether each condition under a `fail_text` asks for something to be there (true) or absent.
  // NOT, NOR and an upper limit such as "fewer than 3" ask for absence.
  function polarities(node, neg = false, found = []) {
    if (!node) return found;
    if (node.op === 'if') {
      for (const { then } of node.branches) polarities(then, neg, found);
    } else if (node.type === 'group') {
      if (node.op === 'nor' || node.op === 'nand') found.push(neg);
      else for (const child of node.items) polarities(child, neg, found);
    } else if (node.scopeBlock && node.items) {
      for (const child of node.items) polarities(child, neg !== Boolean(node.invert), found);
    } else if (Array.isArray(node.value) && !node.key.startsWith('any_') &&
        node.value.some(row => row[0] === 'NOT' || row[0] === 'NOR')) {
      found.push(neg);
    } else if (!node.ai && !node.dlc && node.key !== 'exists') {
      const bound = node.cmp || (Array.isArray(node.value) ? node.value.find(row => row[0] === 'value')?.[1] : '') ||
        String(node.value).split(' ')[0];
      found.push((bound === '<' || bound === '<=') === (Boolean(node.invert) !== neg));
    }
    return found;
  }

  // A `fail_text` either states the rule, shown as it is, or describes the state that blocks. Its
  // first sentence tells which when it is worded as an obligation; otherwise the script does: a
  // sentence that is negative where the condition is positive, or the reverse, describes the block.
  const obligation = /\b(?:requires?|must|needs?|can|cannot|can't|cannon't|only|limit|at (?:most|least))\b/i;
  const negative = /\b(?:not?|never|without|none|fewer|insufficient)\b|n't\b/i;
  function refusal(sentence, inner) {
    const first = sentence.replace(/\([^)]*\)/g, '').split(/(?<=[.!?])\s/)[0];
    if (obligation.test(first)) return sentence;
    // Something "already" so is the state in the way.
    if (/\balready\b/i.test(first) && !negative.test(first)) return `Unavailable if: ${sentence}`;
    const asked = polarities(inner);
    const present = asked.every(Boolean) ? true : asked.some(Boolean) ? null : false;
    const states = present === null ? !negative.test(first) : present !== negative.test(first);
    return states ? sentence.replace(/\.\.$/, '.') : `Unavailable if: ${sentence}`;
  }

  // The conditions under a `fail_text` are listed, and its sentence stands for what they leave unsaid.
  function convertRefusal(node, neg, self) {
    const inside = node.inner ? convert(node.inner, neg !== node.negate, self) : HIDDEN;
    // "Unpause the game" is advice about the game, not about the empire.
    if (neg || /^(?:not )?Unpause /.test(node.text)) return inside;
    const reason = refusal(node.text.replace(/^not /, ''), node.inner);
    if (inside.exact) {
      const listed = inside.kind === 'true' || inside.kind === 'false' || plainLength(render(inside, self)) <= 300;
      return listed ? inside : { ...HIDDEN, reason };
    }
    // Half of the conditions would mislead, so the sentence stands alone.
    return { ...HIDDEN, reason };
  }

  function joined(op, parts) {
    if (op === 'and' && (parts.some(part => part.kind === 'false') || twoClasses(parts))) return NEVER;
    let exact = parts.every(part => part.exact), special = false;
    if (op === 'or') {
      parts = absorbed(parts.filter(part => part.kind !== 'false'));
      if (!parts.length) return NEVER;
      if (parts.some(part => part.kind === 'true' && part.exact)) return NEEDED;
      special = parts.some(part => part.kind === 'true' || part.special);
      // "Not this, or a special case" tells a player nothing.
      if (special && parts.every(part => part.kind === 'true' || (part.kind === 'leaf' && negativeHeads.has(part.head)))) return HIDDEN;
    }
    if (op === 'and') parts = withoutContradicted(parts);
    else if (parts.some(part => /^No /.test(part.head) && parts.some(other => other.name === part.name &&
      other.head && `No ${other.head.toLowerCase()}` === part.head))) return HIDDEN;
    const items = [];
    for (const part of parts) {
      if (part.kind === 'true') continue;
      if (part.kind === op) items.push(...part.items);
      else items.push(part);
    }
    // A block whose conditions are unseen still has the game's reason for refusing it. Among
    // alternatives the reason belongs to one of them only, so it is left out there.
    if (op === 'and') items.push(...parts.filter(part => part.reason).map(part => blocked(part.reason)));
    if (!items.length) return exact ? NEEDED : HIDDEN;
    if (items.length === 1 && !special) return { ...items[0], exact: exact && items[0].exact };
    return { kind: op, items, exact, special };
  }

  function convert(node, neg, self) {
    if (!node) return NEEDED;
    if (node.ai || node.dlc) return Boolean(node.holds) === neg ? NEVER : NEEDED;
    // What the game hides from its own tooltip is still needed.
    if (node.type === 'leaf') return convertLeaf(node, neg, self);
    if (node.op === 'if') return convertIf(node, neg, self);
    const flip = node.op === 'nor' || node.op === 'nand' ? !neg : neg;
    const both = node.op === 'and' || node.op === 'nand';
    const result = joined(both !== flip ? 'and' : 'or', node.items.map(child => convert(child, flip, self)));
    // The game's own sentence stands in where the conditions cannot be listed whole and briefly.
    if (!node.tip || neg || (result.exact && plainLength(render(result, self)) <= 150)) return result;
    const tip = node.tip.replace(/:\s*\n\s*-\s*/g, ': ').replace(/\s*\n\s*-\s*/g, ', ').replace(/\s*\n\s*/g, ' ');
    const tipValues = node.op === 'nor' && node.items.length && node.items.every(item => item.type === 'leaf' &&
      (item.key === 'civics' || item.key === 'origin' || item.key === 'ethics' || item.key === 'authority'))
      ? node.items.map(item => item.value) : null;
    return { kind: 'leaf', head: '', name: tip, exact: true, ids: [], ...(tipValues ? { tipValues } : {}) };
  }

  // "Rare Crystals > 0" reads "some Rare Crystals", and "pop amount ≥ 200" "pop amount: at least 200".
  // A limit that is a script value means nothing to a player.
  const ranks = /^(?:-?[\d.]+%?|equivalent|superior|overwhelming|inferior|pathetic)$/;
  const limits = { '≥': 'at least', '≤': 'at most', '>': 'more than', '<': 'fewer than', '=': 'exactly', '≠': 'other than' };
  function inWords(text) {
    const found = /^(.*?) (≥|≤|>|<|=|≠) (.+)$/.exec(text);
    if (!found) return text;
    const [, thing, sign, limit] = found;
    if (!ranks.test(limit)) return null;
    const count = Number(limit);
    if ((sign === '>' && count === 0) || (sign === '≥' && count === 1) || (sign === '≠' && count === 0)) return `some ${thing}`;
    if ((sign === '<' && count === 1) || ((sign === '=' || sign === '≤') && count === 0)) return `no ${thing}`;
    const word = sign === '<' && /%$|income|stockpile|habitability|size|power/.test(`${limit} ${thing}`) ? 'less than' : limits[sign];
    return `${thing}: ${word} ${limit}`;
  }

  // A primitive civilization's age is a country flag that carries the game's name for the age.
  const ages = { stone_age: 'Stone Age', bronze_age: 'Bronze Age', iron_age: 'Iron Age', late_medieval_age: 'Late Medieval Age',
    renaissance_age: 'Renaissance Age', steam_age: 'Steam Age', industrial_age: 'Industrial Age', machine_age: 'Machine Age',
    atomic_age: 'Atomic Age', early_space_age: 'Early Space Age' };

  function convertLeaf(node, neg, self) {
    if ((node.key === 'building' || node.key === 'has_building_construction') && node.value === self.id) {
      return Boolean(node.invert) !== neg ? NEEDED : NEVER;
    }
    const invert = Boolean(node.invert) !== neg;
    if (node.opposite && (Object.hasOwn(countryTriggers, node.id) || Object.hasOwn(lineTriggers, node.id))) {
      const name = neg ? node.opposite : node.text;
      const head = name.startsWith('not ') ? 'Not' : '';
      return { kind: 'leaf', head, name: head ? name.slice(4) : name, exact: true, ids: [] };
    }
    if (node.key === 'custom_tooltip' || node.key === 'custom_tooltip_fail') return convertRefusal(node, neg, self);
    // A single game sentence cannot be negated, and one of many cases is better listed by what it
    // needs, so the conditions behind it are converted instead.
    if (node.inner && (neg || self.structural)) return convert(node.inner, neg !== node.negate, self);
    if (node.items && node.scopeBlock) return convertScope(node, neg, self);
    if (node.items) return convertAny(node, invert, self);
    if (/^has_\w*flag$/.test(node.key) && DATA.names?.unsetFlags?.includes(node.value)) return invert ? NEEDED : NEVER;
    if (node.key === 'has_country_flag' && Object.hasOwn(ages, node.value) && !neg && !node.invert) {
      return { kind: 'leaf', head: '', name: ages[node.value], exact: true, ids: [] };
    }
    if (node.key === 'always') {
      if (node.playable) return invert ? { kind: 'leaf', head: '', name: 'not playable at empire creation', exact: true, ids: [] } : NEEDED;
      return invert ? NEVER : NEEDED;
    }
    if (!shown(node) || /\bvalue:/.test(node.text)) return HIDDEN;
    const leaf = neg ? flipped(node) : node;
    let head = '', name = versioned(leaf.value, leaf.text).replace(/^is not /, 'not ').replace(/^is /, '').replace(/^has (?=the .* starbase building$)/, '');
    const colon = name.indexOf(': ');
    if (colon > 0 && (Object.values(valueHeads).some(pair => pair.includes(name.slice(0, colon))))) {
      head = name.slice(0, colon); name = name.slice(colon + 2);
    } else if (name.startsWith('not ')) { head = 'Not'; name = name.slice(4); }
    name = inWords(name);
    if (name === null) return HIDDEN;
    return { kind: 'leaf', head, name, exact: true, ids: [leaf.value], node: leaf };
  }

  function convertScope(node, neg, self) {
    const key = node.key.toLowerCase().replace(/\?$/, '');
    const inner = joined('and', node.items.map(child => convert(child, neg !== Boolean(node.invert), self)));
    if (inner.kind === 'true' || inner.kind === 'false') return inner;
    if (selfScopes.has(key) || (key === 'from' && self.fromIsSelf)) return inner;
    let head = scopeHeads[key];
    if (head === undefined) head = node.scopePhrase ? node.scopePhrase.replace(/^the /, '') : unscope(key).replaceAll('_', ' ');
    if (!head) return inner;
    head = head[0].toUpperCase() + head.slice(1);
    const under = part => ({ kind: 'leaf', head: '', name: `${head}: ${lowerFirst(render(part, self))}`, exact: part.exact, ids: [] });
    const whole = under(inner);
    if (inner.kind === 'and') whole.split = inner.items.map(under);
    return whole;
  }

  function convertAny(node, invert, self) {
    const inner = joined('and', node.items.map(child => convert(child, false, self)));
    // "none that ..." is only true of the whole condition.
    if (inner.kind === 'false') return invert ? NEEDED : NEVER;
    if (invert && !inner.exact) return HIDDEN;
    let thing = blockPhrase(node.key).replace(/^any\s+/i, '').replace(/^Active Situation$/i, 'active situation');
    thing = thing.toLowerCase().replace(/galactic|system within borders/, word => word === 'galactic' ? 'Galactic' : word);
    if (!node.key.startsWith('any_') && node.key !== 'count_country') return HIDDEN;
    const where = inner.kind === 'true' ? '' : lowerFirst(render(inner, self));
    if (!where && !inner.exact) return HIDDEN;
    if (node.key === 'any_situation' && /^situation: [^:]*$/.test(where)) {
      return { kind: 'leaf', head: invert ? 'No active situation' : 'Active situation', name: where.slice(11), exact: inner.exact, ids: [] };
    }
    const lead = invert ? `no ${thing}` : withArticle(thing);
    const first = inner.kind === 'and' ? inner.items[0] : inner;
    const link = Object.hasOwn(statements, first.node?.key) ? 'that is' : /^could /.test(where) ? 'that' : 'with';
    const without = /^not the /.test(where);
    return { kind: 'leaf', head: '', name: !where ? lead : without ? `${lead} without ${where.slice(4)}` : `${lead} ${link} ${where}`, exact: inner.exact, ids: [] };
  }

  function convertIf(node, neg, self) {
    const branches = [];
    const chained = [...node.branches];
    for (let i = 0; i < chained.length; i++) {
      const { when, then } = chained[i];
      if (!when && then.op === 'if') {
        chained.splice(i--, 1, ...then.branches);
        continue;
      }
      const gate = when ? convert(when, false, self) : null;
      if (gate?.kind === 'false') continue;
      const open = !gate || (gate.kind === 'true' && gate.exact);
      branches.push({ when: open ? null : gate, then: convert(then, neg, self), source: then });
      if (open) break;
    }
    if (!branches.length) return NEEDED;
    if (branches.at(-1).when) branches.push({ when: null, then: NEEDED });
    const texts = branches.map(({ then }) => then.kind === 'false' ? 'never' : then.kind === 'true' ? '' : render(then, self));
    const exact = branches.every(({ then }) => then.exact);
    if (texts.every(text => text === texts[0])) return { ...branches[0].then, exact };
    if (neg) return HIDDEN;
    const stated = branches.every(({ when }) => !when || (when.exact && when.kind !== 'true'));
    if (stated) {
      for (let i = branches.length - 2; i >= 0; i--) {
        if (!branches[i].when || !branches[i + 1].when || texts[i] !== texts[i + 1]) continue;
        branches[i] = { ...branches[i], when: joined('or', [branches[i].when, branches[i + 1].when]) };
        branches.splice(i + 1, 1);
        texts.splice(i + 1, 1);
      }
      const parts = [];
      let unreadable = false;
      branches.forEach(({ when }, i) => {
        if (!texts[i]) return;
        // "Otherwise" needs a stated case before it.
        if (!when && !parts.length) return;
        const gate = when ? `If ${lowerFirst(render(when, self))}` : 'Otherwise';
        // A case nobody could read through is left to the summary below.
        unreadable ||= plainLength(gate) > 200;
        // A condition with its own commas needs its end marked.
        parts.push(`${gate}${/,| or /.test(gate) ? ', then' : ','} ${lowerFirst(texts[i])}`);
      });
      if (parts.length && !unreadable) return joined('and', parts.map(name => ({ kind: 'leaf', head: '', name, exact, ids: [] })));
    }
    // Cases with nothing to meet leave the others as something needed only at times.
    const always = texts.every(Boolean);
    // A chain too long to state case by case lists what the cases need.
    let cases = branches.filter((_branch, i) => texts[i])
      .map(({ source }) => source ? convert(source, neg, { ...self, structural: true }) : NEEDED)
      .map(then => then.kind === 'and' ? then.items : [then]);
    // What every case needs is needed outright.
    let common = [];
    if (always) {
      const worded = cases.map(items => items.map(item => render(item, self)));
      common = cases[0].filter((_item, i) => worded.every(list => list.includes(worded[0][i])));
      const stated = new Set(common.map(item => render(item, self)));
      cases = cases.map(items => items.filter(item => !stated.has(render(item, self))));
    }
    const either = joined('or', cases.map(items => joined('and', items)));
    if (either.kind === 'true' || either.kind === 'false') return joined('and', common);
    const lead = always ? 'Depending on the case' : 'In some cases also';
    return joined('and', [...common, { kind: 'leaf', head: '', name: `${lead}: ${render(either, self)}`, exact: false, ids: [] }]);
  }

  const lowerFirst = text => /^(?:Planet|Ideal|Modifier|Without|No|Not|Otherwise|If|A|An)[ ,]/.test(text) || /^(?:Planet|District|Ship|Zone|Policy|Citizenship|Situation|Slavery|Starbase|Holding|Megastructure|Relic)\b/.test(text)
    ? text[0].toLowerCase() + text.slice(1) : text;

  // The names a text mentions, as links to the entry or glossary term each value is.
  function linked(name, ids) {
    if (name.includes('⟦')) return name;
    let best;
    for (const id of ids) {
      if (typeof id !== 'string') continue;
      for (const target of [id, `concept:${id}`, `resource:${id}`]) {
        const entry = DATA.entries[target] || (typeof GLOSSARY === 'undefined' ? undefined : GLOSSARY.terms?.[target]);
        const at = entry?.name ? name.indexOf(entry.name) : -1;
        // The longest name wins, so "Fanatic Pacifist" does not link as "Pacifist".
        if (at >= 0 && !(best && best.entry.name.length >= entry.name.length)) best = { target, entry, at };
      }
    }
    if (!best) return name;
    const { target, entry, at } = best;
    return `${name.slice(0, at)}⟦${target}|${entry.name.replaceAll('|', '/')}⟧${name.slice(at + entry.name.length)}`;
  }

  const distinct = names => [...new Map(names.filter(name => !/^PLACEHOLDER\b/.test(name)).map(name => [name.replace(/⟦[^|⟦⟧]*\|([^⟦⟧]*)⟧/g, '$1').toLowerCase().replace(/[\u200b-\u200d\ufeff]/g, '').replace(/^(?:a|an|the) /, ''), name])).values()];
  const oneOf = names => names.length > 2 ? `${names.slice(0, -1).join(', ')} or ${names.at(-1)}` : names.join(' or ');
  const headed = (head, text) => !head ? text : head === 'Not' ? `not ${text}` : `${head}: ${text}`;

  // "Not in a pact or in a federation" would not say that neither is allowed.
  const listable = part => part.head !== 'Not' || !/^(?:in|a subject|hostile|being) /.test(part.name);

  // Alternatives under one head, and exclusions under one head, read as one list.
  function merged(node) {
    const groups = new Map(), out = [];
    for (const item of node.items) {
      const mergeable = item.kind === 'leaf' && item.head && (node.kind === 'or') !== negativeHeads.has(item.head) && listable(item);
      const prior = mergeable ? groups.get(item.head) : undefined;
      if (prior) {
        prior.names.push(item.name);
        prior.ids.push(...item.ids);
        continue;
      }
      const group = item.kind === 'leaf' ? { ...item, names: [item.name], ids: [...item.ids] } : item;
      if (mergeable) groups.set(item.head, group);
      out.push(group);
    }
    return out;
  }

  const plainLength = text => text.replace(/⟦\??([^|⟦⟧]*)(?:\|([^⟦⟧]*))?⟧/g, (_all, id, shown) => shown ?? id).length;

  function builtOrBuilding(kind, items) {
    const building = kind === 'or' && items.find(item => item.head === 'Under construction');
    if (!building) return items;
    const names = new Set(building.names);
    const built = items.filter(item => item.kind === 'leaf' && !item.head && names.has(item.name));
    if (built.length !== names.size) return items;
    const both = { ...building, head: '', names: [`${oneOf([...names].map(name => linked(name, building.ids)))}, built or under construction`] };
    return items.filter(item => !built.includes(item)).map(item => item === building ? both : item);
  }

  function render(node, self, alternative = false) {
    if (node.kind === 'leaf') {
      let names = distinct(node.names || [node.name]);
      // A list that holds every version of an origin needs only its name.
      for (const id of node.ids) {
        const ids = versions(id);
        if (!ids?.every(other => node.ids.includes(other))) continue;
        const { name } = DATA.entries[id];
        names = distinct(names.map(each => each.startsWith(`${name} (`) ? name : each));
      }
      if (!names.length) return '';
      // A list of most megastructures and their stages says no more than that one is needed.
      if (names.length > 20 && /^megastructure/i.test(node.head)) return 'a megastructure';
      return headed(node.head, oneOf(names.map(name => linked(name, node.ids))));
    }
    // "Not A or B" among alternatives could be read as either, so each exclusion stands alone there.
    const items = builtOrBuilding(node.kind, alternative && node.kind === 'and' ? node.items : merged(node));
    const texts = distinct(items.map(item => {
      const text = render(item, self, node.kind === 'or' && items.length > 1);
      return item.kind !== 'leaf' && item.kind !== node.kind && (items.length > 1 || !node.special) ? `(${text})` : text;
    })).filter(Boolean);
    if (node.kind !== 'or') return texts.join(' and ');
    const either = oneOf(texts);
    if (!node.special) return either;
    const excluding = items.every(item => (item.kind === 'leaf' ? [item] : item.items).every(part => negativeHeads.has(part.head)));
    return `${either}, ${excluding ? 'except' : 'or'} in special cases`;
  }

  const impliedBy = (node, types) => {
    if (node.kind !== 'leaf') return node.items.every(item => impliedBy(item, types));
    const leaf = node.node;
    if (!leaf) return false;
    const { key, value, invert } = leaf;
    if (key === 'species_archetype' && value === 'MACHINE') {
      return invert ? types.length === 1 && types[0] === 'hive' : types.length === 1 && types[0] === 'machine';
    }
    if (key === 'authority') {
      const type = { auth_corporate: 'corporate', auth_hive_mind: 'hive', auth_machine_intelligence: 'machine' }[value];
      if (type) return invert ? types.length > 0 && !types.includes(type) : types.length === 1 && types[0] === type;
      if (invert && typeof value === 'string' && value.startsWith('auth_')) {
        return types.length > 0 && !types.includes('standard');
      }
      return false;
    }
    if (key === 'ethics' && value === 'ethic_gestalt_consciousness') {
      return invert ? types.length > 0 && !types.includes('hive') && !types.includes('machine')
        : types.length > 0 && types.every(type => type === 'hive' || type === 'machine');
    }
    return false;
  };

  const sentence = text => text.replace(/^(\(*(?:⟦[^|⟦⟧]*\|)?)(\p{Ll})/u, (_all, open, first) => open + first.toUpperCase());

  const linesOf = new WeakMap();
  function lines(id) {
    const entry = DATA.entries[id];
    if (!entry?.script) return [];
    let found = linesOf.get(entry);
    if (found) return found;
    found = linesFor(id, entry);
    // A job the game blocks as it stands is reached by another job changing into it, on that swap's
    // condition.
    if (entry.kind === 'job' && found.some(line => line.text === NOT_AVAILABLE)) {
      const triggers = swapTriggers(id);
      const swapped = triggers.length
        ? linesFor(id, { ...entry, script: [['possible', '=', [['OR', '=', triggers.map(rows => ['AND', '=', rows])]]]] })
        : [];
      found = swapped.filter(line => line.text !== NOT_AVAILABLE);
    }
    linesOf.set(entry, found);
    return found;
  }

  const NOT_AVAILABLE = 'Not available in the game';

  function swapTriggers(id) {
    const triggers = new Map();
    for (const variant of Object.values(DATA.entries)) {
      if (variant.kind !== 'variant' || get(variant.script, 'name') !== id) continue;
      const rows = get(variant.script, 'trigger') || [['always', '=', 'yes']];
      triggers.set(JSON.stringify(rows), rows);
    }
    return [...triggers.values()];
  }

  // A list of what is allowed leaves out what another condition rules out, and a list holding what is
  // needed anyway asks for nothing. A planet has one class and a pop one citizenship, so there the list
  // of allowed ones says everything the exclusions do.
  const singleValued = new Set(['is_planet_class', 'has_citizenship_type']);
  function agreed(conjuncts) {
    const of = node => JSON.stringify([node.key, node.value]);
    const excluded = new Set(conjuncts.filter(part => part.node?.invert).map(part => of(part.node)));
    const needed = new Set(conjuncts.filter(part => part.node).map(part => literal(part.node)));
    const only = new Set(), allowed = [];
    for (const part of conjuncts) {
      if (part.kind !== 'or') {
        allowed.push(part);
        continue;
      }
      if (part.items.some(item => item.node && needed.has(literal(item.node)))) continue;
      const items = part.items.filter(item => !item.node || item.node.invert || !excluded.has(of(item.node)));
      const { key } = items[0]?.node || {};
      if (!part.special && singleValued.has(key) && items.every(item => item.node?.key === key && !item.node.invert)) only.add(key);
      if (items.length === part.items.length || !items.length) allowed.push(part);
      else allowed.push(items.length === 1 && !part.special ? items[0] : { ...part, items });
    }
    return allowed.filter(part => !(part.node?.invert && only.has(part.node.key)));
  }

  function linesFor(id, entry) {
    const wiki = DATA.wiki?.entries?.[id] || {};
    const excluded = new Set([...wiki.exclusive || [], ...wiki.excludes || []]);
    const types = wiki.types || [];
    const self = { id, fromIsSelf: entry.kind === 'decision' };
    keepHidden = true;
    let sections;
    try {
      sections = requirements(entry, EMPTY_BUILD, { lines: true });
    } finally {
      keepHidden = false;
    }
    const conjuncts = [];
    for (const { tree } of sections) {
      const root = convert(tree, false, self);
      // Nothing else matters for what can never be taken.
      if (root.kind === 'false') {
        conjuncts.splice(0, conjuncts.length, { kind: 'leaf', head: '', name: 'not available in the game', exact: true, ids: [] });
        break;
      }
      if (root.kind === 'and') conjuncts.push(...root.items);
      else if (root.kind !== 'true') conjuncts.push(root);
      else if (root.reason) conjuncts.push(blocked(root.reason));
    }
    // What the Can't be taken with list already says.
    const repeatedTip = part => part.tipValues?.every(value => excluded.has(value)) &&
      [...excluded].some(id => DATA.entries[id]?.name && part.name.includes(DATA.entries[id].name));
    const kept = agreed(conjuncts.filter(part => !repeatedTip(part) &&
      !(part.node?.invert && excluded.has(part.node.value) &&
        (part.node.key === 'civics' || part.node.key === 'origin' || part.node.key === 'ethics' || part.node.key === 'authority'))));
    const groups = [];
    // Conditions on one other party too long for a line get a line each.
    for (const part of kept.flatMap(part => part.split && plainLength(part.name) > 150 ? part.split : [part])) {
      const implied = impliedBy(part, types);
      const prior = part.kind === 'leaf' && negativeHeads.has(part.head) && listable(part) &&
        groups.find(group => group.implied === implied && group.part.head === part.head);
      if (prior) {
        prior.part.names.push(part.name);
        prior.part.ids.push(...part.ids);
        continue;
      }
      groups.push({ implied, part: part.kind === 'leaf' ? { ...part, names: [part.name], ids: [...part.ids] } : part });
    }
    // "Not X" and "not under construction: X" are one rule.
    const absent = groups.find(group => group.part.head === 'Not');
    const unbuilt = groups.find(group => group.part.head === valueHeads.has_building_construction[1]);
    if (absent && unbuilt?.part.names.every(name => absent.part.names.includes(name))) {
      absent.part.names = absent.part.names.map(name => unbuilt.part.names.includes(name) ? `${name}, built or under construction` : name);
      groups.splice(groups.indexOf(unbuilt), 1);
    }
    const found = [];
    const seen = new Set();
    for (const { part, implied } of groups) {
      const text = sentence(render(part, self));
      if (!text || seen.has(text)) continue;
      seen.add(text);
      found.push(implied ? { text, implied } : { text });
    }
    return found;
  }

  let typesOf, types = [];
  // The pick that makes the empire nomadic, or undefined.
  const nomadic = build => profile({build}).nomadic?.id;

  export const Rules = {nomadic, guesses: () => guesses,
    get speciesTypes() {
      if (typesOf !== DATA.speciesClasses) types = (DATA.speciesClasses || []).map(({ id, name }) => ({ id, name }));
      typesOf = DATA.speciesClasses;
      return types;
    },
    check, ethicChoices, conditions, requirements, lines, offered, nomadDemand,
    test: (script, build, flags) => group({ build, flags }, script).ok,
    // False only when the build's picks rule a condition out; state of a running game stays open.
    allows: (script, build) => group({ build, picksOnly: true }, script).ok !== false,
  };
