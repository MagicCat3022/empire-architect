import { Rules } from './rules.js';
import { Traits } from './traits.js';

  const field = (script, key) => script.find(([k]) => k === key)?.[2];
  const listHas = (list, value) => list.some(([, , item]) => item === value);
  const label = key => key.replaceAll('_', ' ');
  const resourceName = key => globalThis.GLOSSARY?.terms?.[`resource:${key}`]?.name || label(key);
  const foldedNames = new WeakMap();
  function effectName(key) {
    const names = DATA.modifierNames || {};
    if (Object.hasOwn(names, key)) return names[key];
    let folded = foldedNames.get(names);
    if (!folded) foldedNames.set(names, folded = new Map(Object.entries(names).map(([k, v]) => [k.toLowerCase(), v])));
    return folded.get(key.toLowerCase()) ?? label(key);
  }
  const number = raw => Array.isArray(raw) ? NaN : Number(raw);
  const fmt = value => String(Number(value.toFixed(6)));
  const pct = value => `${fmt(value * 100)}%`;
  const sum = terms => terms.reduce((total, term) => total + term.value, 0);
  const contentOnly = new Set(['ideologies_enabled']);
  function contentOnlyTrigger(trigger) {
    return Array.isArray(trigger) && trigger.length > 0 && trigger.every(([key, , value]) => {
      if (contentOnly.has(String(key || '').toLowerCase())) return value === 'yes';
      return Array.isArray(value) && contentOnlyTrigger(value);
    });
  }
  // A condition tree with the answers `fact` gives for the leaves Rules cannot decide: `fact`
  // returns whether the leaf's statement holds, or null. `override` answers a leaf Rules decides.
  function judge(node, fact, override) {
    if (node.type === 'leaf') {
      if (node.holds !== null && !override?.(node)) return node.holds;
      const answer = fact(node);
      return answer === null ? null : node.invert ? !answer : answer;
    }
    const all = values => values.includes(false) ? false : values.includes(null) ? null : true;
    const any = values => values.includes(true) ? true : values.includes(null) ? null : false;
    const not = value => value === null ? null : !value;
    if (node.op === 'if') {
      for (const { when, then } of node.branches) {
        const gate = when ? judge(when, fact, override) : true;
        if (gate === false) continue;
        const body = judge(then, fact, override);
        return gate === true || body === true ? body : null;
      }
      return true;
    }
    const values = node.items.map(item => judge(item, fact, override));
    if (node.op === 'or') return any(values);
    if (node.op === 'nor') return not(any(values));
    if (node.op === 'nand') return not(all(values));
    return all(values);
  }

  // An ordinary colony has no planet feature, no planet modifier and no special planet class.
  const ORDINARY_CLASSES = new Set(['pc_desert', 'pc_arid', 'pc_savannah', 'pc_arctic', 'pc_alpine', 'pc_tundra', 'pc_continental', 'pc_ocean', 'pc_tropical']);
  function ordinaryColony({ key, value }) {
    if (key === 'has_deposit' || key === 'has_modifier') return false;
    return key === 'is_planet_class' && !ORDINARY_CLASSES.has(value) ? false : null;
  }

  const matches = (condition, build) => {
    if (!condition) return true;
    const result = Rules.test(condition, build);
    if (result !== null) return result;
    // What holds on an ordinary colony counts. What only another planet gets stays undecided, so it is listed.
    return contentOnlyTrigger(condition) || judge(Rules.conditions(condition, build, '', { lines: true }), ordinaryColony) || null;
  };

  function append(map, key, value) {
    if (!map.has(key)) map.set(key, []);
    map.get(key).push(value);
  }

  function describe(script, build) {
    const render = (node, parentOp) => {
      if (node.type === 'leaf') return (node.text || '').replace(/\.+$/, '');
      if (node.branches) {
        return node.branches.map(({ when, then }) => {
          const gate = when ? render(when) : '';
          const body = render(then);
          return gate && body ? `${gate}: ${body}` : gate || body;
        }).filter(Boolean).join('; ');
      }
      const parts = (node.items || []).map(item => render(item, node.op)).filter(Boolean);
      const text = parts.join(node.op === 'or' || node.op === 'nor' ? ' or ' : ' and ');
      if (!text) return '';
      if (node.op === 'nor' || node.op === 'nand') return parts.length > 1 ? `not (${text})` : `not ${text}`;
      return parts.length > 1 && parentOp && parentOp !== node.op ? `(${text})` : text;
    };
    const text = render(Rules.conditions(script, build));
    return text === 'always' ? '' : text || 'colony';
  }

  // Wrap a condition in one pair of parentheses unless it is already one group.
  function inParens(text) {
    if (!text.startsWith('(') || !text.endsWith(')')) return `(${text})`;
    let depth = 0;
    for (let i = 0; i < text.length; i++) {
      if (text[i] === '(') depth++;
      else if (text[i] === ')' && --depth === 0 && i < text.length - 1) return `(${text})`;
    }
    return text;
  }

  // A swap_type can name a job that exists only as a stub (Angler, Pearl Diver). The stub has
  // no resources; the game runs the swapped base job, so the stub resolves to base job + variant.
  const aliasCache = new WeakMap();
  function aliases(entries = DATA.entries) {
    let found = aliasCache.get(entries);
    if (found) return found;
    found = new Map();
    for (const entry of Object.values(entries)) {
      if (entry.kind !== 'variant' || !entry.base) continue;
      const stub = entries[field(entry.script, 'name')];
      if (stub?.kind !== 'job' || stub.id === entry.base || found.has(stub.id) ||
          stub.script.some(([key]) => key === 'resources' || key === 'overlord_resources')) continue;
      found.set(stub.id, { job: entry.base, variant: entry.id });
    }
    aliasCache.set(entries, found);
    return found;
  }

  function rowFor(result, id) {
    return result.jobs.find(row => row.id === id || row.aliases[id] !== undefined || row.resolvedFrom?.includes(id));
  }

  function skip(source, what, why) {
    if (!source.skips.has(why)) source.skips.set(why, new Set());
    source.skips.get(why).add(what);
  }

  // A job swap picks the matching swap with the highest weight; equal weights keep script order.
  function resolveVariant(base, build) {
    const matching = [], uncertain = [];
    let best;
    for (const id of base.variants || []) {
      const entry = DATA.entries[id];
      if (!entry) continue;
      const trigger = field(entry.script, 'trigger');
      const applies = matches(trigger, build);
      if (applies === false) continue;
      const weight = number(field(entry.script, 'weight') ?? 0);
      const option = { id, name: entry.name, trigger, weight };
      if (applies === null || !Number.isFinite(weight)) {
        uncertain.push(option);
        continue;
      }
      matching.push(option);
      if (!best || weight > best.weight) best = option;
    }
    return { active: best?.id || '', winner: best || null, matching, uncertain };
  }

  // A job swap only changes the display. Resource blocks have independent triggers.
  function activeVariant(base, build, job) {
    const { active, winner, matching, uncertain } = resolveVariant(base, build);
    if (!job) return winner?.id || '';
    if (uncertain.length) job.skips.set('unconfirmed variant conditions', new Set(uncertain.map(option => option.name)));
    if (!winner) return '';
    if (matching.length > 1) {
      const options = matching.map(option => `${option.name} (${option.weight})`).join(', ');
      job.notes.push(`Matching variants: ${options}. ${winner.name} wins by weight, then script order. All matching resource effects still apply.`);
      const reason = describe(winner.trigger, build);
      job.variantReason = `${reason ? `${reason} ` : ''}(wins by weight over ${matching.length - 1} other${matching.length > 2 ? 's' : ''})`;
    } else if (winner.trigger) {
      const reason = describe(winner.trigger, build);
      if (reason) {
        job.notes.push(`${winner.name}: ${reason}.`);
        job.variantReason = reason;
      }
    }
    return active;
  }

  // Vanilla common/governments/civics/00_README.txt, "Swap types": a swap applies while its
  // trigger is true. The first true swap in file order applies and every other true swap logs
  // an overlapping type_swaps error. With no true swap the base entry applies.
  function civicSwap(entry, build) {
    const swaps = [];
    let active = null;
    for (const [key, , block] of entry.script) {
      if (key !== 'swap_type' || !Array.isArray(block)) continue;
      const trigger = field(block, 'trigger');
      const ok = matches(trigger, build);
      swaps.push({ block, trigger, ok });
      if (!active && ok === true) active = block;
    }
    return { active, swaps };
  }

  const swapFields = {
    civic: 'swap_type', origin: 'swap_type', authority: 'advanced_authority_swap',
    technology: 'technology_swap', tradition: 'tradition_swap',
  };
  const modifierFields = new Set([
    'modifier', 'country_modifier', 'planet_modifier', 'triggered_modifier',
    'triggered_country_modifier', 'triggered_planet_modifier',
  ]);
  // Read by the economy itself, through a modifier:<key> multiplier.
  const referenced = new Set(['pop_job_amenities_mult', 'job_soldier_stability_add', 'job_researcher_naval_cap_add']);
  const economyKey = /^(.*)_(produces|upkeep)_(add|mult)$/;
  const workforceKey = /^pop_(?:\w+_)?workforce_mult$/;
  const scaleKey = /^value:scripted_modifier_(?:job_weight_)?mult\|MODIFIER\|(\w+)\|{1,2}$/;
  const directKey = /^(?:colony\.|planet\.|owner\.)?modifier:(\w+)$/;
  // The Zookeepers' script value with no zoo animals on the colony: 4 hundredths, raised by the
  // empire's Amenities from jobs.
  const ZOOKEEPERS = 'value:zoo_keeper_amenity_output';
  const roboticPop = /^robotic_pop_cat_\w+_bonus_workforce_mult$/;
  // Jobs a source gives: job_<job>_add counts workforce, job_<job>_per_pop counts per pop.
  const slotKey = /^job_(\w+?)_(add|per_pop)$/;
  function roboticSpecies(build) {
    return DATA.speciesClasses?.find(cls => cls.id === build.species)?.archetype === 'MACHINE';
  }

  // The playset's common/inline_scripts/jobs/*_add.txt give hive and machine empires
  // drone jobs in place of regular economy jobs. generate.py exports that map as DATA.jobSwaps.
  function gestaltJob(id, type) {
    const target = DATA.jobSwaps?.[type]?.[id];
    return target && DATA.entries[target]?.kind === 'job' ? target : id;
  }

  function empireType(build) {
    if (matches([['is_hive_empire', '=', 'yes']], build) === true) return 'hive';
    if (matches([['is_machine_empire', '=', 'yes']], build) === true) return 'machine';
    return 'regular';
  }

  function selectEffects(source, ctx) {
    const { kind, script } = source.entry;
    const swapKey = swapFields[kind];
    let selected, uncertain = false;
    if (kind === 'civic' || kind === 'origin') {
      const { active, swaps } = civicSwap(source.entry, ctx.build);
      selected = active;
      // An unresolved swap before the first true swap could still be the one that applies.
      const pending = active ? swaps.slice(0, swaps.findIndex(option => option.block === active)) : swaps;
      uncertain = pending.some(({ block }) => block.some(([key, , inner]) => modifierFields.has(key) &&
        Array.isArray(inner) && inner.some(([id]) => economyKey.test(id) || workforceKey.test(id))));
    } else if (swapKey) {
      let highest = -Infinity;
      for (const [key, , swap] of script) {
        if (key !== swapKey) continue;
        const applies = matches(field(swap, 'trigger'), ctx.build);
        if (applies === false) continue;
        if (applies === null) {
          uncertain ||= swap.some(([key, , block]) => modifierFields.has(key) &&
            block.some(([id]) => economyKey.test(id) || workforceKey.test(id)));
          continue;
        }
        const weight = field(swap, 'weight');
        const rank = number((Array.isArray(weight) ? field(weight, 'factor') : weight) ?? 1);
        if (rank > highest) {
          selected = swap;
          highest = rank;
        }
        if (kind !== 'tradition') break;
      }
    }
    if (uncertain) skip(source, 'alternate modifiers', 'unconfirmed swap conditions');
    if (!selected || field(selected, 'inherit_effects') === 'yes') {
      readModifiers(source, script, ctx);
    } else {
      if (swapKey === 'swap_type') readModifiers(source, script, ctx);
      readModifiers(source, selected, ctx);
    }
  }

  function readModifiers(source, script, ctx) {
    for (const [fieldName, , block] of script) {
      if (!modifierFields.has(fieldName)) continue;
      const trigger = field(block, 'potential') ?? field(block, 'trigger');
      const applies = matches(trigger, ctx.build);
      if (applies === false) continue;
      const mult = field(block, 'mult') ?? field(block, 'multiplier') ?? '1';
      const effects = field(block, 'modifier') ?? block;
      let cause;
      for (const [key, , raw] of effects) {
        const group = DATA.modifierGroups[key];
        if (!group && /^(?:organic|robotic|cyborg|psionic)_.*workforce_mult$/.test(key) &&
            !(roboticPop.test(key) && roboticSpecies(ctx.build))) {
          if (applies) skip(source, label(key), 'requires a species profile');
          continue;
        }
        // A job's own modifiers outside the economy are its planet and empire effects.
        const local = !group && !economyMatch(key) && !workforceKey.test(key) && !referenced.has(key);
        if (local && ((!source.row && !slotKey.test(key)) || !Number.isFinite(number(raw)))) continue;
        if (applies === null) {
          skip(source, effectName(key), describe(trigger, ctx.build));
          continue;
        }
        if (!Number.isFinite(number(raw)) || !(Number.isFinite(number(mult)) || scaleKey.test(mult) || directKey.test(mult) || mult === ZOOKEEPERS)) {
          skip(source, effectName(key), 'unresolved X');
          continue;
        }
        const condition = trigger ? describe(trigger, ctx.build) : '';
        cause ??= condition ? `${source.name} ${inParens(condition)}` : source.name;
        const add = (id, rate) => append(ctx.modifiers, id, { source, cause, rate, mult, trigger });
        if (group) {
          for (const [id, , factor] of group) {
            if (Number.isFinite(number(factor))) add(id, number(raw) * number(factor));
          }
        } else add(key, number(raw));
      }
    }
  }

  function modifierTerms(keys, ctx) {
    const terms = [];
    for (const key of keys) {
      for (const effect of ctx.modifiers.get(key) ?? []) {
        const value = amount(effect, ctx);
        if (value) terms.push({ name: effect.cause, value, id: effect.source.entry.id, trigger: effect.trigger });
      }
    }
    return terms;
  }

  function amount(effect, ctx) {
    if (effect.value !== undefined) return effect.value;
    const { source, rate, mult } = effect;
    if (effect.evaluating) {
      skip(source, 'recursive bonus', 'workforce feedback');
      return 0;
    }
    effect.evaluating = true;
    let factor = number(mult);
    if (mult === ZOOKEEPERS) {
      factor = 0.04 * Math.max(0, 1 + sum(modifierTerms(['pop_job_amenities_mult'], ctx)));
    } else if (!Number.isFinite(factor)) {
      const relative = scaleKey.exec(mult);
      const key = (relative || directKey.exec(mult))[1];
      factor = sum(modifierTerms([key], ctx));
      if (relative) factor = Math.max(0, 1 + factor);
    }
    effect.value = rate * factor * (source.scale ?? workforce(source, ctx));
    return effect.value;
  }

  function details(terms, format = fmt) {
    return terms.map(({ name, value }, i) => `${value < 0 ? '−' : i ? '+ ' : ''}${format(Math.abs(value))} ${name}`).join(' ');
  }

  // Bonus workforce multiplies the workforce supplied by the assigned pops.
  function workforce(job, ctx) {
    if (job.scale !== undefined) return job.scale;
    const { id, script } = job.entry;
    const category = field(script, 'category');
    const regular = modifierTerms(['pop_workforce_mult', `pop_${id}_workforce_mult`], ctx);
    const bonusKeys = ['pop_bonus_workforce_mult', `pop_${id}_bonus_workforce_mult`, `pop_cat_${category}_bonus_workforce_mult`];
    if (roboticSpecies(ctx.build)) bonusKeys.push(`robotic_pop_cat_${category}_bonus_workforce_mult`);
    const bonus = modifierTerms(bonusKeys, ctx);
    const count = Math.max(0, job.row.pops * (1 + sum(regular)) * (1 + sum(bonus)));
    if (regular.length) job.notes.push(`Workforce: ${details(regular, pct)}.`);
    if (bonus.length) job.notes.push(`Bonus workforce: ${details(bonus, pct)}.`);
    job.scale = count / DATA.limits.popUnit;
    if (job.row) job.row.workforce = { count, scale: job.scale, regular, bonus };
    job.notes.push(`${fmt(count)} workforce ÷ ${DATA.limits.popUnit} = ${fmt(job.scale)}× output and upkeep.`);
    return job.scale;
  }

  // Category and resource keys both contain underscores. Match the longest category,
  // including keys that only exist as a triggered modifier on another category.
  const known = new Set();
  function categoryOf(stem) {
    if (!known.size) {
      for (const [id, script] of Object.entries(DATA.categories)) {
        known.add(id);
        for (const [key, , block] of script) {
          if (key === 'triggered_produces_modifier' || key === 'triggered_upkeep_modifier') known.add(field(block, 'key'));
        }
      }
    }
    let id = stem;
    while (id && !known.has(id)) id = id.slice(0, Math.max(0, id.lastIndexOf('_')));
    return id;
  }

  function economyMatch(key) {
    const match = economyKey.exec(key);
    if (!match) return null;
    const category = categoryOf(match[1]);
    return category ? { category, side: match[2], type: match[3], resource: match[1].slice(category.length + 1) } : null;
  }

  function indexModifiers(ctx) {
    for (const [key, effects] of ctx.modifiers) {
      const match = economyMatch(key);
      if (match) {
        for (const effect of effects) {
          const value = amount(effect, ctx);
          if (!value) continue;
          append(ctx.accounts, match.category, { side: match.side, type: match.type, resource: match.resource, value, name: effect.cause, id: effect.source.entry.id, trigger: effect.trigger, effect });
          if (effect.source.row) (ctx.pendingLocal ??= []).push({ key, effect });
        }
      } else if (!workforceKey.test(key) && !referenced.has(key)) {
        for (const effect of effects) addLocal(key, effect, ctx);
      }
    }
    // A job's workforce bonuses change other jobs; reading them last keeps the workforce
    // calculation in its usual order.
    for (const [key, effects] of ctx.modifiers) {
      if (workforceKey.test(key)) for (const effect of effects) addLocal(key, effect, ctx);
    }
  }

  function addLocal(key, effect, ctx) {
    if (!effect.source.row) return;
    const value = amount(effect, ctx);
    if (!value) return;
    // A job's own condition can name the pick that gives this; otherwise the writer of it gives it.
    const id = effect.trigger && selectedIn(effect.trigger, ctx)?.id || effect.source.entry.id;
    effect.source.row.local.push({ key, trigger: effect.trigger, value, id });
    const shown = key.endsWith('_mult') || DATA.percentStats?.includes(key) ? pct(value) : fmt(value);
    effect.source.notes.push(`${effect.cause}: ${value > 0 ? '+' : ''}${shown} ${effectName(key)}.`);
  }

  function applicable(category, side, source, ctx) {
    const terms = new Set();
    function include(key, types, trigger) {
      for (const term of ctx.accounts.get(key) ?? []) {
        if (term.side !== side || !types.includes(term.type)) continue;
        const applies = matches(trigger, ctx.build);
        if (applies === null) skip(source, `${term.name} ${label(key)} bonus`, describe(trigger, ctx.build));
        if (applies) terms.add(term);
      }
    }
    // Only multipliers pass to children. A triggered alias can explicitly pass a flat bonus.
    for (let id = category; id; ) {
      const script = DATA.categories[id];
      if (!script) break;
      for (const [key, , block] of script) {
        if (key === 'generate_mult_modifiers' && listHas(block, side)) include(id, ['mult']);
        if (id === category && key === 'generate_add_modifiers' && listHas(block, side) &&
            (id !== 'planet_jobs' || source.flat)) include(id, ['add']);
        if (key === `triggered_${side}_modifier`) {
          const types = field(block, 'modifier_types').map(([, , type]) => type);
          include(field(block, 'key'), id === category ? types : types.filter(type => type === 'mult'), field(block, 'trigger'));
        }
      }
      id = field(script, 'parent');
    }
    return terms;
  }

  // A direct requirement identifies the source before a scripted job swap does.
  function selectedIn(trigger, ctx) {
    const { build } = ctx;
    const chosen = ctx.chosen ??= new Set([build.authority, build.origin, ...build.ethics, ...build.civics,
      ...build.traditions, ...build.technologies, ...Object.keys(build.buildings).filter(id => build.buildings[id] > 0)]);
    const direct = new Set(), indirect = new Set();
    function visit(node, scripted) {
      if (!node.holds || node.invert || node.op === 'nor' || node.op === 'nand') return;
      if (node.type === 'leaf') {
        if (chosen.has(node.value) && DATA.entries[node.value]) (scripted ? indirect : direct).add(node.value);
      } else if (node.items) {
        for (const child of node.items) visit(child, scripted || node.scripted);
      }
    }
    visit(Rules.conditions(trigger,build), false);
    const picked = direct.size ? direct : indirect;
    if (picked.size !== 1) return undefined;
    const [id] = picked;
    const count = build.buildings[id];
    return { id, name: count > 1 ? `${DATA.entries[id].name} × ${count}` : DATA.entries[id].name };
  }

  function resourceTerms(script, side, source, ctx) {
    const base = new Map();
    for (const [key, , block] of script) {
      if (key !== side) continue;
      const trigger = field(block, 'trigger');
      const applies = matches(trigger, ctx.build);
      if (applies === false) continue;
      const rawMult = field(block, 'mult') ?? field(block, 'multiplier') ?? '1';
      const mult = number(rawMult);
      const condition = trigger ? describe(trigger, ctx.build) : '';
      const name = condition || 'base';
      const credit = trigger && source.row && applies ? selectedIn(trigger, ctx) : undefined;
      for (const [resource, , raw] of block) {
        if (resource === 'trigger' || resource === 'mult' || resource === 'multiplier') continue;
        const value = number(raw) * mult;
        if (applies === null) {
          if (source.row && Number.isFinite(value) && value)
            source.row.conditional.push({ resource, side, value: value * source.scale, trigger, condition: name });
          skip(source, `${raw} ${resourceName(resource)} ${side === 'produces' ? 'output' : 'upkeep'}`, name);
        } else if (!Number.isFinite(value)) {
          skip(source, `${raw} ${resourceName(resource)} ${side === 'produces' ? 'output' : 'upkeep'}`, 'unresolved X');
        } else if (value) append(base, resource, { name, value, trigger, id: source.entry.id, credit });
      }
    }
    return base;
  }

  // Monthly contribution of every source to one job resource. Each stage applies to the running
  // value of the stage before it, so the deltas add up to the row's net without double counting:
  // base and flat sources at one pop unit's scale, each multiplier on that flat subtotal, the
  // economic limit, then the regular and bonus workforce sources up to the actual scale.
  function resourceLines(source, side, amounts, bonuses, total, capped, net) {
    const sign = side === 'produces' ? 1 : -1;
    const unit = source.row.pops / DATA.limits.popUnit;
    const subtotal = sum(amounts) * unit * sign;
    const lines = amounts.map(({ type, name, id, trigger, value, credit }) =>
      ({ kind: type ? 'flat' : 'base', name: credit?.name ?? name, id: credit?.id ?? id, trigger, delta: value * unit * sign }));
    for (const { name, id, trigger, value } of bonuses) {
      lines.push({ kind: 'mult', name, id, trigger, rate: value, delta: subtotal * value });
    }
    if (total < capped) lines.push({ kind: 'limit', name: 'Economic limit', rate: capped, delta: subtotal * (capped - total) });
    let running = subtotal * (1 + capped);
    const { regular, bonus, count } = source.row.workforce;
    for (const [kind, terms] of [['workforce', regular], ['bonus', bonus]]) {
      const before = running;
      for (const { name, id, trigger, value } of terms) lines.push({ kind, name, id, trigger, rate: value, delta: before * value });
      running = before * (1 + sum(terms));
    }
    if (count === 0 && running !== net) lines.push({ kind: 'limit', name: 'Workforce limit', rate: 0, delta: net - running });
    return lines;
  }

  // Stats the game lists with a job's production instead of as planet-wide modifiers.
  const JOB_OUTPUT_STATS = new Set([
    'planet_amenities_add', 'planet_amenities_no_happiness_add',
    'planet_stability_add', 'planet_crime_add', 'planet_crime_no_happiness_add',
    'planet_defense_armies_add', 'planet_housing_add', 'planet_pop_assembly_add',
    'fake_pop_growth_mod',
  ]);

  function localLedgerStripParens(text) {
    let out = String(text).trim();
    while (out.startsWith('(') && out.endsWith(')')) {
      let depth = 0, wraps = true;
      for (let i = 0; i < out.length; i++) {
        if (out[i] === '(') depth++;
        else if (out[i] === ')') {
          depth--;
          if (depth === 0 && i < out.length - 1) { wraps = false; break; }
        }
      }
      if (!wraps) break;
      out = out.slice(1, -1).trim();
    }
    return out;
  }

  function localLedgerConjuncts(text) {
    const source = localLedgerStripParens(text);
    const parts = [];
    let depth = 0, start = 0;
    for (let i = 0; i < source.length; i++) {
      if (source[i] === '(') depth++;
      else if (source[i] === ')') depth = Math.max(0, depth - 1);
      else if (depth === 0 && source.startsWith(' and ', i)) {
        parts.push(source.slice(start, i).trim());
        i += 4;
        start = i + 1;
      }
    }
    parts.push(source.slice(start).trim());
    return parts.filter(Boolean);
  }

  function localLedgerAbsorb(parts) {
    const sets = parts.map(part => new Set(localLedgerConjuncts(part.text)));
    return parts.filter((_part, i) => {
      const mine = sets[i];
      if (mine.size < 2) return true;
      return !parts.some((_otherPart, j) => {
        if (i === j) return false;
        const other = sets[j];
        if (other.size >= mine.size) return false;
        for (const conjunct of other) if (!mine.has(conjunct)) return false;
        return true;
      });
    });
  }

  function localLedgerSimplify(node) {
    if (!node) return {text: '', op: null};
    if (node.type === 'leaf') {
      const text = String(node.text || '').replace(/\.+$/, '');
      return {text: text.toLowerCase() === 'always' ? '' : text, op: null};
    }
    if (node.branches) {
      const parts = node.branches.map(({when, then}) => {
        const gate = when ? localLedgerSimplify(when).text : '';
        const body = localLedgerSimplify(then).text;
        return gate && body ? `${gate}: ${body}` : gate || body;
      }).filter(Boolean);
      return {text: parts.join('; '), op: null};
    }
    const op = node.op || 'and';
    const joinOp = op === 'nor' ? 'or' : op === 'nand' ? 'and' : op;
    const seen = new Set();
    let parts = (node.items || []).map(localLedgerSimplify).filter(part => {
      if (!part.text || seen.has(part.text)) return false;
      seen.add(part.text);
      return true;
    });
    if ((op === 'or' || op === 'nor') && parts.length > 1) parts = localLedgerAbsorb(parts);
    if (!parts.length) return {text: '', op: null};
    if (op !== 'nor' && op !== 'nand' && parts.length === 1) return parts[0];
    const wrapped = parts.map(part => part.op && part.op !== joinOp ? `(${part.text})` : part.text).join(` ${joinOp} `);
    if (op === 'nor' || op === 'nand') {
      const inner = parts.length > 1 || parts[0].op ? `(${wrapped})` : wrapped;
      return {text: `not ${inner}`, op: null};
    }
    return {text: wrapped, op};
  }

  function localLedgerSource(tree, chosen) {
    const direct = new Set(), indirect = new Set();
    function visit(node, scripted) {
      if (!node?.holds || node.invert || node.op === 'nor' || node.op === 'nand') return;
      if (node.type === 'leaf') {
        if (typeof node.value === 'string' && chosen.has(node.value) && DATA.entries[node.value]) {
          (scripted ? indirect : direct).add(node.value);
        }
      } else if (node.items) {
        for (const child of node.items) visit(child, scripted || node.scripted);
      }
    }
    visit(tree, false);
    const picked = direct.size ? direct : indirect;
    return picked.size === 1 ? [...picked][0] : undefined;
  }

  function baseJob(id) {
    const entry = DATA.entries[id];
    return aliases().get(id)?.job || (entry?.kind === 'variant' ? entry.base : id);
  }

  // Every job-local effect for the stats that apply, including the sources whose conditions
  // do not hold or cannot be decided for this build.
  function localLedgerRecords(job, b) {
    const keys = new Set(job.local.map(({key}) => key));
    if (!keys.size) return [];
    const off = new Set(b?.disabled || []);
    const judged = off.size ? {
      ...b,
      civics: (b.civics || []).filter(id => !off.has(id)),
      origin: off.has(b.origin) ? '' : b.origin,
    } : b;
    const chosen = new Set([
      judged.authority, judged.origin,
      ...(judged.ethics || []), ...(judged.civics || []),
      ...(judged.traditions || []), ...(judged.technologies || []),
      ...Object.keys(judged.buildings || {}).filter(id => judged.buildings[id] > 0),
    ]);
    const conditionCache = new Map();
    const conditionOf = trigger => {
      if (!trigger) return {text: '', source: undefined};
      const cacheKey = JSON.stringify(trigger);
      if (conditionCache.has(cacheKey)) return conditionCache.get(cacheKey);
      const tree = Rules.conditions(trigger, judged);
      const info = {
        text: localLedgerSimplify(tree).text,
        source: tree.holds ? localLedgerSource(tree, chosen) : undefined,
      };
      conditionCache.set(cacheKey, info);
      return info;
    };
    const pending = job.local.map(local => ({...local, used: false}));
    const records = [];
    const scale = job.workforce?.scale ?? (job.pops / DATA.limits.popUnit);
    const entry = DATA.entries[job.id] || DATA.entries[baseJob(job.id)];
    const numeric = value => Array.isArray(value) ? NaN : Number(value);
    if (entry) {
      for (const [fieldName,,block] of entry.script) {
        if (!modifierFields.has(fieldName) || !Array.isArray(block)) continue;
        const fieldOf = name => block.find(row => Array.isArray(row) && row[0] === name)?.[2];
        const effects = fieldOf('modifier') ?? block;
        if (!Array.isArray(effects)) continue;
        if (!effects.some(row => Array.isArray(row) && keys.has(row[0]) && Number.isFinite(numeric(row[2])))) continue;
        const trigger = fieldOf('potential') ?? fieldOf('trigger');
        const applied = matches(trigger, judged);
        const status = applied === true ? true : applied === false ? false : null;
        const condition = conditionOf(trigger);
        const mult = fieldOf('mult') ?? fieldOf('multiplier') ?? '1';
        for (const row of effects) {
          if (!Array.isArray(row)) continue;
          const [key,,raw] = row;
          if (!keys.has(key) || !Number.isFinite(numeric(raw))) continue;
          const rec = {
            key, trigger, status, raw: numeric(raw), mult,
            condition: condition.text,
            source: status === true && condition.text ? condition.source : undefined,
          };
          if (status === true) {
            const match = pending.findIndex(local => !local.used && local.key === key &&
              JSON.stringify(local.trigger) === JSON.stringify(trigger));
            if (match < 0) continue;
            pending[match].used = true;
            rec.value = pending[match].value;
          }
          records.push(rec);
        }
      }
    }
    for (const local of pending) if (!local.used) {
      const condition = conditionOf(local.trigger);
      records.push({
        key: local.key, trigger: local.trigger, status: true, raw: NaN, mult: '1', value: local.value,
        condition: condition.text,
        source: local.trigger && condition.text ? condition.source : undefined,
      });
    }
    const factorFor = new Map();
    for (const rec of records) {
      if (rec.status !== true || !Number.isFinite(rec.raw)) continue;
      if (Number.isFinite(Number(rec.mult))) continue;
      const scaled = rec.raw * scale;
      if (Math.abs(scaled) < 1e-12) continue;
      const factorKey = `${rec.key}|${rec.mult}`;
      if (!factorFor.has(factorKey)) factorFor.set(factorKey, rec.value / scaled);
    }
    const seen = new Set();
    for (const rec of records) {
      if (rec.status !== true) {
        const rate = Number.isFinite(Number(rec.mult)) ? Number(rec.mult) : (factorFor.get(`${rec.key}|${rec.mult}`) ?? 1);
        rec.value = rec.raw * rate * scale;
        if (Math.abs(rec.value) < 1e-12) rec.skip = true;
        const signature = `${rec.key}|${rec.status}|${rec.raw}|${rec.mult}|${JSON.stringify(rec.trigger)}`;
        if (seen.has(signature)) rec.skip = true;
        seen.add(signature);
      }
      if (rec.status === true && rec.value === undefined) rec.skip = true;
    }
    return [...keys].map(key => {
      const list = records.filter(rec => rec.key === key && !rec.skip && rec.value !== undefined);
      list.sort((a, b2) => {
        const rank = rec => rec.status === true ? (rec.condition ? 1 : 0) : 2;
        return rank(a) - rank(b2);
      });
      const combined = new Map();
      for (const rec of list) {
        const identity = rec.status === true
          ? `applied|${rec.source ?? ''}|${rec.condition}`
          : `${rec.status}|${rec.condition}|${rec.raw}|${rec.mult}`;
        if (combined.has(identity)) combined.get(identity).value += rec.value;
        else combined.set(identity, {...rec});
      }
      return {key, records: [...combined.values()]};
    }).filter(group => group.records.some(rec => rec.status === true));
  }

  // The Monthly output ledger for one job row: resource breakdown grouped by side and resource,
  // job output stats under Produces, other job-local stats under Planet and empire. Each stat row
  // totals its met sources and keeps every source's condition, status and monthly amount.
  function ledger(job, build) {
    const groups = { produces: new Map(), upkeep: new Map() };
    for (const row of job.breakdown) {
      const side = groups[row.side];
      if (!side) continue;
      if (!side.has(row.resource)) side.set(row.resource, []);
      side.get(row.resource).push(row);
    }
    const resources = side => [...groups[side]].map(([resource, rows]) => ({
      resource, total: rows.reduce((total, row) => total + row.net, 0), rows,
    }));
    const produces = { resources: resources('produces'), stats: [] };
    const upkeep = { resources: resources('upkeep'), stats: [] };
    const planet = [];
    for (const { key, records } of localLedgerRecords(job, build)) {
      const lines = records.map(rec => ({
        status: rec.status,
        condition: rec.condition,
        sourceId: rec.status === true ? rec.source : undefined,
        value: rec.value,
      }));
      const stat = { key, total: sum(records.filter(rec => rec.status === true)), lines };
      (JOB_OUTPUT_STATS.has(key) ? produces.stats : planet).push(stat);
    }
    const conditional = { produces: new Map(), upkeep: new Map() };
    for (const item of job.conditional || []) {
      const side = conditional[item.side];
      if (!side) continue;
      if (!side.has(item.resource)) side.set(item.resource, []);
      const lines = side.get(item.resource);
      const value = item.side === 'produces' ? item.value : -item.value;
      if (!lines.some(line => line.condition === item.condition && line.value === value))
        lines.push({ status: null, condition: item.condition, value });
    }
    for (const side of ['produces', 'upkeep']) {
      const target = side === 'produces' ? produces : upkeep;
      for (const [key, lines] of conditional[side]) target.stats.push({ key, total: 0, lines });
    }
    return {
      produces, upkeep, planet,
      hasOutput: Boolean(job.breakdown.length || produces.stats.length || upkeep.stats.length || planet.length),
    };
  }

  function account(category, script, source, ctx) {
    for (const side of ['produces', 'upkeep']) {
      const base = resourceTerms(script, side, source, ctx);
      const multipliers = [];
      for (const term of applicable(category, side, source, ctx)) {
        if (term.type === 'add') append(base, term.resource, term);
        else multipliers.push(term);
      }
      for (const [resource, amounts] of base) {
        const bonuses = multipliers.filter(term => !term.resource || term.resource === resource);
        if (source.row) {
          for (const term of [...amounts, ...bonuses])
            if (term.effect?.source.row === source.row) term.effect.ownBreakdown = true;
        }
        const total = sum(bonuses);
        const capped = Math.max(DATA.limits.minEconomicMult, total);
        const value = sum(amounts) * (1 + capped) * source.scale;
        const net = side === 'produces' ? value : -value;
        ctx.net[resource] = (ctx.net[resource] ?? 0) + net;
        if (source.row) {
          source.row.net[resource] = (source.row.net[resource] ?? 0) + net;
          source.row.breakdown.push({ resource, side, net, lines: resourceLines(source, side, amounts, bonuses, total, capped, net) });
        }
        const percent = bonuses.length ? `; ${details(bonuses, pct)}${total < capped ? ` (limit ${pct(capped)})` : ''}` : '';
        const title = `${resourceName(resource)} ${side === 'produces' ? 'output' : 'upkeep'}`;
        source.notes.push(`${source.prefix}${title}: ${details(amounts)}${percent}. ${fmt(sum(amounts))} × ${fmt(1 + capped)} × ${fmt(source.scale)} = ${fmt(value)}/month.`);
      }
    }
  }

  // A trait's triggered blocks act on a pop group, a species or a planet's pop groups. Each counts
  // as a triggered modifier, so it applies only while its condition holds. Growth and habitability
  // have no calculation.
  const TRAIT_TRIGGERED = new Set([
    'triggered_pop_group_modifier', 'triggered_species_modifier', 'triggered_planet_pop_group_modifier_for_species',
  ]);
  function traitEntry(id) {
    const trait = DATA.traits?.[id];
    if (!trait?.script) return null;
    const script = trait.script.map(([name, operator, block]) =>
      [TRAIT_TRIGGERED.has(name) ? 'triggered_modifier' : name, operator, block]);
    return { id, kind: 'trait', name: trait.name, script };
  }

  // The job row a chosen job belongs to: a stub or variant id names its base job, and a hive or
  // machine empire works the drone job in place of the regular one.
  function resolveJob(id, build) {
    const alias = aliases().get(id);
    const entry = DATA.entries[id];
    return gestaltJob(alias?.job ?? (entry?.kind === 'variant' ? entry.base : id), empireType(build));
  }

  // The jobs each selected source gives the colony. A job's own entry gives none here.
  function jobSlots(build, ctx) {
    const slots = [];
    for (const [key, effects] of ctx.modifiers) {
      const match = slotKey.exec(key);
      if (!match || DATA.entries[match[1]]?.kind !== 'job') continue;
      for (const effect of effects) {
        if (effect.source.row) continue;
        const value = amount(effect, ctx);
        if (value) slots.push({ job: resolveJob(match[1], build), source: effect.source.entry.id, value, perPop: match[2] === 'per_pop' });
      }
    }
    return slots;
  }

  // Civics and the origin named in build.disabled stay in the build but count as absent.
  function calculate(selected) {
    const off = new Set(selected.disabled);
    const build = !off.size ? selected : {
      ...selected,
      civics: selected.civics.filter(id => !off.has(id)),
      origin: off.has(selected.origin) ? '' : selected.origin,
    };
    const notes = [
      `One job runs at full output and upkeep with ${DATA.limits.popUnit} workforce. The plan assumes enough slots and treats selected civics, traditions and buildings as active.`,
      'One colony, settled unless a choice requires a nomadic start. It has no zones, carrier flags or branch office. Trigger checks include starting technologies. Only selected technologies grant modifiers.',
      'Totals exclude empire base income, pop living costs, automation, stability feedback, trade conversion and one-time costs. Unknown conditions and script values do not count. Leaders, events and policies can change the result.',
      'Species traits change job workforce and output. Their habitability, pop growth, happiness, leader and pop upkeep effects are not counted.',
    ];
    const ctx = { build, net: {}, modifiers: new Map(), accounts: new Map() };
    const jobs = [], sources = [];
    function addSource(id, count, aliased = {}, resolvedFrom = []) {
      if (!id || !count) return;
      const entry = DATA.entries[id];
      if (!entry) {
        notes.push(`Skipped missing entry: ${id}.`);
        return;
      }
      const source = { entry, name: entry.name, scale: count, notes, prefix: `${entry.name}: `, skips: new Map() };
      if (entry.kind === 'job') {
        source.scale = undefined;
        source.prefix = '';
        source.notes = [];
        const variant = activeVariant(entry, build, source);
        source.row = { id, variant, variantReason: source.variantReason || '', pops: count, aliases: aliased, resolvedFrom, net: {}, notes: source.notes, breakdown: [], local: [], conditional: [], workforce: null };
        jobs.push(source.row);
        for (const [stubId, stubCount] of Object.entries(aliased)) {
          const { variant: wanted } = aliases().get(stubId);
          const stub = DATA.entries[stubId].name;
          if (variant === wanted) continue;
          const wantedEntry = DATA.entries[wanted];
          const trigger = field(wantedEntry.script, 'trigger');
          const applies = matches(trigger, build);
          source.notes.push(`${stubCount} ${stub} pops work as ${entry.name} (${wantedEntry.name} is a swap of ${entry.name}) ${applies === null ? 'but its conditions are unconfirmed' : 'but its conditions are not met'}: ${describe(trigger, build)}. They produce the ${variant ? DATA.entries[variant].name : entry.name} output.`);
        }
        if (matches(field(entry.script, 'possible'), build) === false) {
          source.notes.push('This job fails its assignment conditions. Totals still use the entered pop count.');
        }
      } else if (entry.kind === 'building') {
        const limit = number(field(entry.script, 'planet_limit'));
        if (count > limit) notes.push(`${entry.name}: ${count} exceeds the colony limit of ${limit}. Totals include all ${count}.`);
        if (count > 1) source.name += ` × ${count}`;
      }
      sources.push(source);
      selectEffects(source, ctx);
    }
    for (const id of [...build.ethics, build.authority, build.origin, ...build.civics, ...build.traditions, ...build.technologies]) addSource(id, 1);
    for (const [id, count] of Object.entries(build.buildings)) addSource(id, count);
    for (const id of Traits.active(build)) {
      const entry = traitEntry(id);
      if (!entry) continue;
      const source = { entry, name: entry.name, scale: 1, notes, prefix: `${entry.name}: `, skips: new Map() };
      if (DATA.traits[id].produces) notes.push(`${entry.name}: the resources its pops make outside their jobs are not counted.`);
      sources.push(source);
      selectEffects(source, ctx);
    }
    const grouped = new Map();
    const type = empireType(build);
    for (const [id, count] of Object.entries(build.jobs)) {
      const alias = aliases().get(id);
      const base = alias?.job ?? id;
      const job = gestaltJob(base, type);
      if (!grouped.has(job)) grouped.set(job, { count: 0, aliased: {}, resolvedFrom: [] });
      const group = grouped.get(job);
      group.count += count;
      if (alias && count) group.aliased[id] = count;
      if (job !== base && count) group.resolvedFrom.push(id);
    }
    for (const [id, { count, aliased, resolvedFrom }] of grouped) addSource(id, count, aliased, resolvedFrom);
    for (const source of sources) if (source.row) workforce(source, ctx);
    indexModifiers(ctx);
    for (const source of sources) {
      for (const [key, , block] of source.entry.script) {
        if (key === 'resources' || key === 'overlord_resources') account(field(block, 'category'), block, source, ctx);
      }
      for (const [why, what] of source.skips) source.notes.push(`${source.prefix}Skipped ${[...what].join(', ')}: ${why}.`);
    }
    for (const { key, effect } of ctx.pendingLocal ?? []) if (!effect.ownBreakdown) addLocal(key, effect, ctx);
    // What the empire gets with or without this colony, such as Influence from its ethics.
    const empire = {};
    for (const [id, terms] of ctx.accounts) {
      if (!terms.some(term => term.type === 'add')) continue;
      const colony = id === 'planet_jobs';
      if (!colony && id !== 'country_base' && field(DATA.categories[id] ?? [], 'parent') !== 'country_container') continue;
      const prefix = colony ? 'Colony adjustment (once, not per job): ' : 'Empire adjustment: ';
      const before = { ...ctx.net };
      account(id, [], { scale: 1, flat: true, prefix, notes }, ctx);
      if (colony) continue;
      for (const [resource, value] of Object.entries(ctx.net)) {
        const change = value - (before[resource] ?? 0);
        if (change) empire[resource] = (empire[resource] ?? 0) + change;
      }
    }
    return { net: ctx.net, empire, jobs, notes, slots: jobSlots(build, ctx) };
  }

  // Sums the empire modifiers of the picked entries. `modifiers` and `conditional` map a pick id
  // to its flat and triggered stats (see Connections). A triggered stat counts once its trigger
  // holds and it has no scale; otherwise it is listed apart with the reason it is not summed.
  // Trait blocks of numbers. The game evaluates the growth block for the planet.
  const TRAIT_NUMBERS = new Set(['modifier', 'triggered_modifier', 'triggered_planet_growth_habitability_modifier']);
  function summarize(picks, { modifiers, conditional }, build) {
    const rows = new Map(), apart = [];
    const add = (id, stat, value) => append(rows, stat, { id, value });
    for (const id of picks) {
      // A civic or origin swap that applies adds its modifiers to the base ones, as calculate reads them.
      const entry = DATA.entries[id];
      const swap = (entry?.kind === 'civic' || entry?.kind === 'origin') && civicSwap(entry, build).active;
      const swapped = swap && field(swap, 'inherit_effects') !== 'yes' ? field(swap, 'modifier') ?? [] : [];
      for (const [stat, , value] of swapped) {
        if (!Array.isArray(value) && Number.isFinite(number(value))) add(id, stat, number(value));
      }
      for (const { stat, value } of modifiers.get(id) ?? []) {
        if (Number.isFinite(number(value))) add(id, stat, number(value));
      }
      for (const { stat, value, trigger, scale } of conditional.get(id) ?? []) {
        if (!Number.isFinite(number(value))) continue;
        const applies = scale === undefined ? matches(trigger, build) : null;
        if (applies === true) add(id, stat, number(value));
        else apart.push({ id, stat, value: number(value), trigger, scale, applies });
      }
    }
    // Every pop is of the founder species, so its traits are empire modifiers too.
    for (const id of Traits.active(build)) {
      for (const [name, , block] of traitEntry(id)?.script || []) {
        if (!TRAIT_NUMBERS.has(name)) continue;
        const trigger = field(block, 'potential'), scale = field(block, 'mult');
        for (const [stat, , raw] of block) {
          if (stat === 'mult' || Array.isArray(raw) || !Number.isFinite(number(raw))) continue;
          const applies = scale !== undefined ? null : trigger === undefined ? true : matches(trigger, build);
          if (applies === true) add(id, stat, number(raw));
          else apart.push({ id, stat, value: number(raw), trigger, scale, applies });
        }
      }
    }
    return {
      rows: [...rows].map(([stat, sources]) => ({ stat, total: Number(sum(sources).toFixed(6)), sources })),
      conditional: apart,
    };
  }

  export const Economy = { describe, calculate, aliases, rowFor, activeVariant, resolveVariant, resolveJob, civicSwap, summarize, ledger, judge };
