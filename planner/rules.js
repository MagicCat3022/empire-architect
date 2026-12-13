(() => {
  'use strict';

  const yes = { ok: true }, no = { ok: false }, unknown = { ok: null };
  const lists = new Set(['ethics', 'civics', 'authority', 'origin', 'country_type', 'traits',
    'species_archetype', 'species_class', 'graphical_culture', 'preferred_planet_class', 'ship_categories']);
  const localScope = /^(?:(?:owner|controller|planet|colony|carrier|this|root)\.)*(?:owner|controller|planet|colony|carrier|this|root)$/;
  const metadata = new Set(['text', 'fail_text', 'show_if_met', 'show_at_empire_creation',
    'show_if_trigger_false', 'show_trigger_if_true', 'limit']);
  const get = (script, key) => script.find(row => row[0] === key)?.[2];
  const name = id => DATA.entries[id]?.name || id.replaceAll('_', ' ');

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
          if (required) p.species.set(field, { id, values: [required] });
          else if (choices?.every(([k]) => k === 'value' || k === 'text')) {
            p.species.set(field, { id, values: choices.filter(([k]) => k === 'value').map(row => row[2]) });
          }
        }
      }
      p.preference ??= preference;
    }
    return p;
  }

  function species(ctx, field, value) {
    const rule = profile(ctx).species.get(field);
    if (!rule || ctx.design === rule.id) return null;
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
    if (result) return yes;
    if (!ctx.explain) return result === null ? unknown : no;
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
          return atom(ctx, countTest(ctx, key, value), invert, key, value);
      }
      if (lists.has(key)) return group(ctx, value, key, false, invert);
      if (localScope.test(key)) return group(ctx, value, '', false, invert);
      if (key === 'owner_species' || key === 'founder_species') return group(ctx, value, 'founder', false, invert);
    }
    if (!block && value.includes('$')) return atom(ctx, null, invert, key, value);
    if (Object.hasOwn(DATA.triggers, id)) return scripted(ctx, id, DATA.triggers[id], value, invert);
    if (block) return atom(ctx, null, invert, key, value);
    const list = key === 'value' || !key ? field : membership[key];
    if (list) {
      const result = atom(ctx, matches(ctx, list, value), invert, list, value);
      if (ctx.explain && result.ok === false && (list === 'species_archetype' || list === 'species_class')) {
        result.conflict = profile(ctx).species.get(list).id;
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
      case 'has_carrier_flag': return atom(ctx, false, invert, key, value);
      case 'has_country_flag': return atom(ctx, profile(ctx).flags.has(value) || null, invert, key, value);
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

  function group(ctx, script, field = '', any = false, invert = false) {
    // De Morgan's laws keep negation on the leaves, including the reason shown
    // for a forbidden choice inside a nested list.
    any = any !== invert;
    let result = any ? no : yes, parts;
    for (let i = 0; i < script.length; i++) {
      const [key, op, value] = script[i];
      if (metadata.has(key) || (key === 'add' && field === 'limit_modifier') || (!key && value === 'optimize_memory') ||
          (key === 'custom_tooltip' && !Array.isArray(value))) continue;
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
    const { key, value, parts, invert } = issue;
    if (parts) {
      const choices = issue.any ? parts.filter(part => !unavailable(part)) : parts;
      const alternatives = choices.map(part => {
        const text = label(part);
        return part.parts && part.any !== issue.any ? `(${text})` : text;
      });
      return [...new Set(alternatives)].join(issue.any ? ' or ' : ' and ');
    }
    const not = invert ? 'not ' : '';
    switch (key) {
      case 'country_type': return `${not}country type ${name(value)}`;
      case 'species_archetype': return `a ${invert ? 'non-' : ''}${value[0] + value.slice(1).toLowerCase()} species`;
      case 'species_class': return `${not}species class ${value}`;
      case 'preferred_planet_class': return `${not}a ${name(value.replace(/^pc_/, ''))} homeworld`;
      case 'traits': return `${not}the ${name(value.replace(/^trait_/, ''))} trait`;
      case 'graphical_culture': return `${not}ship set ${name(value)}`;
      case 'is_nomadic': return invert ? 'a settled empire' : 'a nomadic empire';
      case 'host_has_dlc': case 'has_dlc': return `${not}the ${value} DLC`;
      case 'ethics': case 'civics': case 'authority': case 'origin':
      case 'building': case 'technology': case 'tradition': return not + name(value);
      case 'num_assigned_jobs': case 'num_buildings': case 'num_zones': {
        const [, op, n] = value.find(([k]) => k === 'value');
        return `${not}${name(get(value, 'job') || get(value, 'type'))} ${op} ${n}`;
      }
      default: {
        const detail = typeof value === 'string' && value !== 'yes' && value !== 'no' ? `: ${name(value)}` : '';
        return not + (key || 'an unavailable condition').replaceAll('_', ' ') + detail;
      }
    }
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

  function check(build) {
    const errors = new Set(), unresolved = new Set(), axes = new Map(), seen = new Set();
    const ctx = { build, explain: true };
    let points = 0, civicPoints = 0, bonus = 0;
    const p = profile(ctx);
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
          report(entry, group(ctx, value), errors, unresolved);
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
    if (civicPoints > civicLimit) errors.add(`Civics cost ${civicPoints} points. The limit is ${civicLimit}.`);
    return { errors: [...errors], unknown: [...unresolved], points, civicPoints, civicLimit };
  }

  globalThis.Rules = { check, test: (script, build) => group({ build }, script).ok };
})();
