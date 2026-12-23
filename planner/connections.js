// A shared target is evidence for investigation, not proof that both effects fire.
import { Economy } from './economy.js';

export const Connections = ({entries, relations, categories, modifierGroups}) => {
  const links = new Map(), targets = new Map(), sources = new Map();
  const modifiers = new Map(), conditional = new Map(), scopeJobs = new Map(), directJobs = new Map();
  const workforce = new Map(), resourceKeys = new Set();
  function add(map, key, value) {
    if (!map.has(key)) map.set(key, new Set());
    map.get(key).add(value);
  }
  function connect(a, b) {
    if (a === b || !Object.hasOwn(entries, b) || !Object.hasOwn(entries, a)) return;
    add(links, a, b);
    add(links, b, a);
  }
  function target(civic, key) {
    add(targets, civic, key);
    add(sources, key, civic);
  }
  function references(id, script) {
    for (const [, , value] of script) {
      if (Array.isArray(value)) references(id, value);
      else connect(id, value);
    }
  }
  for (const {id, kind, script, base} of Object.values(entries)) {
    references(id, script);
    if (base) connect(id, base);
    if (kind !== 'job') continue;
    const stratum = script.find(([key])=>key==='category')?.[2];
    for (const prefix of [`pop_${id}`, `pop_cat_${stratum}`]) {
      add(workforce,`${prefix}_bonus_workforce_mult`,id);
      add(workforce,`${prefix}_workforce_mult`,id);
    }
    for (const [key, , block] of script) {
      if (key !== 'resources' || !Array.isArray(block)) continue;
      for (const [side, , amounts] of block) {
        if ((side !== 'produces' && side !== 'upkeep') || !Array.isArray(amounts)) continue;
        for (const [resource, , amount] of amounts) if (!Array.isArray(amount) && resource !== 'multiplier') resourceKeys.add(resource);
      }
      let scope = block.find(([k]) => k === 'category')?.[2];
      if (scope) add(directJobs, scope, id);
      const seen = new Set();
      while (scope && !seen.has(scope)) {
        seen.add(scope);
        add(scopeJobs, scope, id);
        for (const [field,,block] of categories[scope] || []) {
          if (!/^triggered_(produces|upkeep)_modifier$/.test(field)) continue;
          const alias = block.find(([k])=>k==='key')?.[2];
          if (alias) add(scopeJobs,alias,id);
        }
        scope = categories[scope]?.find(([k]) => k === 'parent')?.[2];
      }
    }
  }
  for (const r of relations) {
    connect(r.civic, r.job);
    connect(r.civic, r.variant);
    connect(r.civic, r.via);
    if (r.confidence !== 'textual' && entries[r.job]) target(r.civic, r.job);
    if (entries[r.via]) target(r.civic, r.via);
  }
  // Empire modifiers of every pick kind. A triggered block carries its own condition and
  // sometimes a scale ("mult") that only the game can evaluate.
  const modifierBlocks = new Set(['modifier', 'country_modifier', 'planet_modifier']);
  const triggeredBlocks = new Set(['triggered_country_modifier', 'triggered_planet_modifier']);
  const triggerMeta = new Set(['potential', 'trigger', 'mult', 'fix_key', 'should_mult_desc', 'show_if_trigger_false',
    'show_trigger_if_false', 'trigger_false_key_override', 'trigger_true_key_override', 'custom_tooltip', 'description']);
  const stats = (block, skip = new Set()) => block.filter(([stat, , value]) =>
    !Array.isArray(value) && !stat.includes('attunement') && !skip.has(stat));
  for (const {id, kind, script} of Object.values(entries)) {
    if (!['civic', 'origin', 'authority', 'ethic'].includes(kind)) continue;
    for (const [key, , block] of script) {
      if (!Array.isArray(block)) continue;
      if (modifierBlocks.has(key)) {
        for (const [stat, , value] of stats(block)) add(modifiers, id, {stat, value});
      } else if (triggeredBlocks.has(key)) {
        const get = name => block.find(([k]) => k === name)?.[2];
        const trigger = get('potential') ?? get('trigger'), scale = get('mult');
        for (const [stat, , value] of stats(block, triggerMeta)) add(conditional, id, {stat, value, trigger, scale});
      }
    }
  }
  // A synergy needs a shared job or a shared resource. A stat that reaches a whole stratum
  // or every job (65+ jobs; the widest job-category stat reaches 35) stacks with everything,
  // and a flat empire stat such as a capacity reaches no job, so neither is evidence. An
  // empire-wide resource stat targets the resource, not every job.
  const GENERIC_REACH = 50;
  const empireResource = /^(?:country|planet_jobs)_(\w+)_produces_mult$/;
  const jobResource = stat => [...resourceKeys].find(r => new RegExp(`_${r}_produces_(?:mult|add)$`).test(stat));
  // The jobs a modifier stat changes: workforce stats name a job or a stratum, and output
  // stats name an economic category and every category below it.
  const reaches = new Map();
  function reach(stat) {
    if (reaches.has(stat)) return reaches.get(stat);
    const reached = new Set();
    for (const [key] of modifierGroups[stat] || [[stat]]) {
      for (const job of workforce.get(key) || []) reached.add(job);
    }
    if (/_(produces|upkeep)_(mult|add)$/.test(stat)) {
      let scope = stat;
      while (scope.includes('_') && !scopeJobs.has(scope)) scope = scope.slice(0, scope.lastIndexOf('_'));
      const jobs = stat.endsWith('_add') ? directJobs : scopeJobs;
      for (const job of jobs.get(scope) || []) reached.add(job);
    }
    reaches.set(stat, reached);
    return reached;
  }
  for (const {id, kind, script} of Object.values(entries)) {
    if (kind !== 'civic') continue;
    for (const [key, , block] of script) {
      if (key !== 'modifier' || !Array.isArray(block)) continue;
      for (const [stat] of stats(block)) {
        const resource = stat.match(empireResource)?.[1];
        if (resourceKeys.has(resource)) {
          target(id, `resource:${resource}`);
          continue;
        }
        const reached = reach(stat);
        if (!reached.size || reached.size >= GENERIC_REACH) continue;
        target(id, stat);
        const produced = jobResource(stat);
        if (produced) target(id, `resource:${produced}`);
        for (const job of reached) {
          target(id, job);
          connect(id, job);
        }
      }
    }
  }
  // A stub job such as Angler is its base job under a swap: whatever targets Farmer targets it.
  for (const [stub, {job}] of Economy.aliases(entries)) {
    connect(stub, job);
    if (sources.has(job)) sources.set(stub, sources.get(job));
  }
  function matches(ids) {
    const found = new Map();
    for (const id of ids) {
      for (const key of targets.get(id) || []) {
        for (const other of sources.get(key)) {
          if (!ids.includes(other) && entries[other]) add(found, other, key);
        }
      }
    }
    return found;
  }
  return {links, targets, sources, modifiers, conditional, workforce, scopeJobs, matches, reach, resourceKeys, GENERIC_REACH};
};
