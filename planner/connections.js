// A shared target is evidence for investigation, not proof that both effects fire.
globalThis.Connections = function ({entries, relations, categories, modifierGroups}) {
  const links = new Map(), targets = new Map(), sources = new Map();
  const modifiers = new Map(), scopeJobs = new Map(), directJobs = new Map();
  const workforce = new Map();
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
  for (const {id, kind, script} of Object.values(entries)) {
    if (kind !== 'civic') continue;
    for (const [key, , block] of script) {
      if (key !== 'modifier' || !Array.isArray(block)) continue;
      for (const [stat, , value] of block) {
        if (Array.isArray(value) || stat.includes('attunement')) continue;
        target(id, stat);
        add(modifiers, id, {stat, value});
        for (const [key] of modifierGroups[stat] || [[stat]]) {
          for (const job of workforce.get(key) || []) {
            target(id,job);
            connect(id,job);
          }
        }
        if (!/_(produces|upkeep)_(mult|add)$/.test(stat)) continue;
        let scope = stat;
        while (scope.includes('_') && !scopeJobs.has(scope)) scope = scope.slice(0, scope.lastIndexOf('_'));
        const jobs = stat.endsWith('_add') ? directJobs : scopeJobs;
        for (const job of jobs.get(scope) || []) {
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
  return {links, targets, sources, modifiers, matches};
};
