import { Connections } from './connections.js';
import { Economy } from './economy.js';
import { RichText } from './richtext.js';
import { Rules } from './rules.js';
import { Traits } from './traits.js';

  // Unlock kinds in the order the Unlocks view lists them.
  const unlockKinds = ['variant','job','building','policy','edict','decision','tradition','technology'];
  // Conditions that say whether an empire can ever have an entry. Prerequisites and a tradition's
  // place in its tree are progress in play, not a consequence of the picks.
  const accessFields = kind => kind === 'technology' || kind === 'tradition' ? ['potential'] : ['potential', 'possible', 'allow'];

  let cache = null;
  function index() {
    if (cache) return cache;
    const entries = DATA.entries;
    const connections = Connections(DATA);
    const civicRelations = new Map();
    for (const r of DATA.relations || []) {
      if (!r.civic) continue;
      if (!civicRelations.has(r.civic)) civicRelations.set(r.civic, []);
      civicRelations.get(r.civic).push(r);
    }
    const jobAliases = Economy.aliases(entries);
    const baseJob = id => jobAliases.get(id)?.job || (entries[id]?.kind === 'variant' ? entries[id].base : id);
    const {modifiers, conditional, workforce, scopeJobs} = connections;
    cache = {entries, modifiers, conditional, workforce, scopeJobs, civicRelations, baseJob};
    return cache;
  }

  function eligible(key, build, entries) {
    const e = entries[key];
    if (e?.kind !== 'job') return true;
    const category = e.script.find(([k]) => k === 'category')?.[2];
    if (['simple_drone','complex_drone'].includes(category) && Rules.test([['is_gestalt','=','yes']], build) === false) return false;
    return e.script.every(([k,,rule]) => k !== 'possible' || Rules.test(rule, build) !== false);
  }


  const withoutPicks = (build, picks) => ({
    ...build,
    civics: (build.civics || []).filter(id => !picks.includes(id)),
    ethics: (build.ethics || []).filter(id => !picks.includes(id)),
    origin: picks.includes(build.origin) ? '' : build.origin,
    authority: picks.includes(build.authority) ? '' : build.authority,
  });

  function pickList(build, entries) {
    const picks = [build.origin, build.authority, ...(build.ethics || []), ...(build.civics || [])];
    return picks.filter(id => id && entries[id]);
  }

  // Every pick of the build, species traits included, in the order the game applies them.
  const allPicks = build => [...pickList(build, DATA.entries), ...Traits.active(build)];

  // The build without what the player picked. The gestalt ethic and authority stay: they say
  // which kind of empire this is, and every other comparison needs the same kind.
  const GESTALT = new Set(['ethic_gestalt_consciousness', 'auth_hive_mind', 'auth_machine_intelligence']);
  const baseline = build => ({
    ...build,
    ethics: (build.ethics || []).filter(id => GESTALT.has(id)),
    authority: GESTALT.has(build.authority) ? build.authority : '',
    origin: '', civics: [], traits: [],
  });
  const without = (build, pick) => ({
    ...withoutPicks(build, [pick]),
    traits: (build.traits || []).filter(id => id !== pick),
  });

  // The picks whose removal turns a condition that holds into one that fails.
  function neededFor(trigger, build, picks) {
    if (!trigger || Rules.test(trigger, build) !== true) return [];
    return picks.filter(pick => !GESTALT.has(pick) && Rules.test(trigger, without(build, pick)) === false);
  }

  // Unlocks contributed by the build's picks, grouped by kind in display order. An entry is
  // unlocked when every gate of it holds for the build and one fails without the picks.
  const gateKinds = new Set(['building', 'edict', 'decision', 'tradition', 'technology']);
  const holds = (entry, build) => (entry.script || []).every(([key,,rule]) =>
    !accessFields(entry.kind).includes(key) || !Array.isArray(rule) || Rules.test(rule, build) === true);
  const gated = entry => (entry.script || []).some(([key,,rule]) =>
    accessFields(entry.kind).includes(key) && Array.isArray(rule));
  // An entry no player can ever have: never built, or researched from a technology it cannot get.
  const hiddenEntry = entry => (entry.script || []).some(([key,,value]) => key === 'can_build' && value === 'no')
    || /^building_fe_|^fe_/.test(entry.id);

  function unlocks(build) {
    const {entries, civicRelations} = index();
    const picks = pickList(build, entries);
    const byKind = new Map(unlockKinds.map(k => [k, new Map()]));
    const base = baseline(build);
    for (const entry of Object.values(entries)) {
      if (!gateKinds.has(entry.kind) || picks.includes(entry.id) || !gated(entry) || hiddenEntry(entry)) continue;
      if (!holds(entry, build) || holds(entry, base)) continue;
      const needed = picks.filter(pick => !GESTALT.has(pick) && !holds(entry, without(build, pick)));
      const from = needed.length ? needed : picks.filter(pick => !GESTALT.has(pick));
      if (from.length) byKind.get(entry.kind).set(entry.id, from);
    }
    for (const pick of picks) {
      for (const r of civicRelations.get(pick) || []) {
        if (r.relation !== 'adds' || entries[r.job]?.kind !== 'job' || picks.includes(r.job)) continue;
        if (eligible(r.job, without(build, pick), entries) || !eligible(r.job, build, entries)) continue;
        const from = byKind.get('job').get(r.job) || [];
        if (!from.includes(pick)) byKind.get('job').set(r.job, [...from, pick]);
      }
    }
    // A swapped job the empire works only with its picks.
    for (const id of candidateJobs(build, picks)) {
      const entry = entries[id];
      if (!entry.variants?.length || !eligible(id, build, entries)) continue;
      const {active} = Economy.resolveVariant(entry, build);
      if (!active || Economy.resolveVariant(entry, base).active === active) continue;
      const from = picks.filter(pick => !GESTALT.has(pick)
        && Economy.resolveVariant(entry, without(build, pick)).active !== active);
      if (from.length) byKind.get('variant').set(active, from);
    }
    const groups = [];
    for (const kind of unlockKinds) {
      const group = byKind.get(kind);
      if (!group.size) continue;
      groups.push({
        kind,
        items: [...group].sort((a, b) => entries[a[0]].name.localeCompare(entries[b[0]].name))
          .map(([id, from]) => ({id, from: [...from]})),
      });
    }
    return {picks, groups};
  }

  // The starting buildings the build gets, each with the picks it needs.
  function startBuildings(build) {
    const picks = pickList(build, DATA.entries);
    const found = new Map();
    for (const {building, trigger, source} of DATA.startBuildings) {
      if (/fe_buildings/.test(source) || found.has(building) || !DATA.entries[building]) continue;
      if (Rules.test(trigger, build) !== true) continue;
      found.set(building, {id: building, from: neededFor(trigger, build, picks)});
    }
    return [...found.values()];
  }

  // The policy options the picks close, and those only the picks open. A policy the empire never
  // has, pick or no pick, is neither.
  function policies(build) {
    const {entries} = index();
    const picks = pickList(build, entries), base = baseline(build);
    const own = picks.filter(pick => !GESTALT.has(pick));
    const bare = {...base, ethics: [], authority: ''};
    const test = (rule, b) => rule === undefined ? true : Rules.test(rule, b);
    const field = (script, key) => script.find(([k]) => k === key)?.[2];
    // The build with one of the picks alone. A gestalt pick stands on no other, and a greyed
    // option is closed with any pick while the gestalt stays.
    const only = (pick, greyed) => {
      if (GESTALT.has(pick)) return {...bare, ...(pick === build.authority ? {authority: pick} : {ethics: [pick]})};
      const alone = own.filter(other => other !== pick).reduce(without, build);
      return greyed ? {...alone, ethics: alone.ethics.filter(id => !GESTALT.has(id)), authority: ''} : alone;
    };
    // The picks that each bring about the state, and those the state cannot do without. When
    // neither is one pick alone, a smallest set that keeps it.
    const causes = (candidates, state, value, greyed = false) => {
      const found = candidates.filter(pick => state(only(pick, greyed)) === value || state(without(build, pick)) !== value);
      if (found.length) return found;
      let kept = build;
      return candidates.filter(pick => {
        const fewer = without(kept, pick);
        if (state(fewer) !== value) return true;
        kept = fewer;
        return false;
      });
    };
    const closed = [], opened = [];
    for (const policy of Object.values(entries)) {
      if (policy.kind !== 'policy') continue;
      const potential = field(policy.script, 'potential');
      for (const [key,, block] of policy.script) {
        if (key !== 'option') continue;
        const gates = [potential, field(block, 'potential'), field(block, 'valid')];
        const state = b => {
          const values = gates.map(rule => test(rule, b));
          return values.includes(false) ? false : values.includes(null) ? null : true;
        };
        const now = state(build), before = state(base);
        const option = field(block, 'name');
        // An option the policy screen lists and greys out, which a gestalt empire closes and
        // another empire could pick.
        const greyed = now === false && before === false && test(potential, build) !== false
          && test(field(block, 'potential'), build) !== false && state(bare) !== false;
        if (now === false && (before !== false || greyed)) {
          closed.push({policy: policy.id, option, from: causes(greyed ? picks : own, state, false, greyed)});
        } else if (now === true && before === false) {
          opened.push({policy: policy.id, option, from: causes(own, state, true)});
        }
      }
    }
    return {closed, opened};
  }

  // Technologies the picks make more or less likely to be offered. The factor is the product of
  // the weight multipliers that pass with the picks over the product without them.
  function researchOdds(build, scripts) {
    const {entries} = index();
    const picks = allPicks(build), base = baseline(build);
    const field = (script, key) => script.find(([k]) => k === key)?.[2];
    const reachable = new Map();
    function reach(id) {
      if (reachable.has(id)) return reachable.get(id);
      reachable.set(id, true);
      const script = scripts[id];
      if (!script || field(script, 'start_tech') === 'yes') return true;
      const potential = field(script, 'potential');
      const met = ([key,, value]) => key === 'OR' ? value.some(met) : reach(value);
      const ok = (!potential || Rules.test(potential, build) !== false)
        && (field(script, 'prerequisites') || []).every(met);
      reachable.set(id, ok);
      return ok;
    }
    // The product of every factor whose conditions hold in each build. A condition the app cannot
    // decide in either counts in neither.
    function factors(script, builds) {
      const products = builds.map(() => 1);
      for (const [key,, block] of script) {
        if (key !== 'weight_modifier') continue;
        for (const [name,, value] of block) {
          if (name === 'factor' && Number.isFinite(+value)) products.forEach((_, i) => { products[i] *= +value; });
          if (name !== 'modifier') continue;
          const factor = Number(field(value, 'factor'));
          if (!Number.isFinite(factor)) continue;
          const rules = value.filter(([k]) => k !== 'factor' && k !== 'add');
          const passes = builds.map(b => Rules.test(rules, b));
          if (passes.includes(null)) continue;
          passes.forEach((ok, i) => { if (ok) products[i] *= factor; });
        }
      }
      return products;
    }
    const rows = [];
    for (const entry of Object.values(entries)) {
      const script = entry.kind === 'technology' && scripts[entry.id];
      if (!script || field(script, 'start_tech') === 'yes' || Number(field(script, 'weight')) === 0 || !reach(entry.id)) continue;
      const [withPicks, withoutPicksProduct] = factors(script, [build, base]);
      if (!withPicks || !withoutPicksProduct) continue;
      const factor = Number((withPicks / withoutPicksProduct).toFixed(4));
      if (factor === 1) continue;
      const from = picks.filter(pick => !GESTALT.has(pick)
        && factors(script, [build, without(build, pick)]).reduce((a, b) => a !== b));
      rows.push({id: entry.id, factor, from});
    }
    const strength = row => Math.max(row.factor, 1 / row.factor);
    return rows.sort((a, b) => strength(b) - strength(a) || entries[a.id].name.localeCompare(entries[b.id].name));
  }

  // Whether a change helps the player: 1, −1, or 0 when that depends on the player. Political
  // power only shifts weight between strata, and ethics shift speed cuts both ways.
  const NEUTRAL = /political_power|ethics_shift|_attunement/;
  function goodness(stat, change) {
    if (!change || NEUTRAL.test(stat)) return 0;
    const words = `${stat.replaceAll('_', ' ')} ${DATA.modifierNames?.[stat] || ''}`;
    const inverse = !/_(?:workforce|produces)_(?:add|mult)$/.test(stat)
      && (RichText.lowerIsBetter.test(words) || /demotion time|resettlement cost/i.test(words));
    return Math.sign(change) * (inverse ? -1 : 1);
  }

  // Jobs most colonies have. Jobs the picks add or change join them.
  const COMMON_JOBS = ['politician', 'enforcer', 'entertainer', 'soldier', 'bureaucrat', 'physicist',
    'biologist', 'engineer', 'trader', 'artisan', 'foundry', 'chemist', 'translucer', 'gas_refiner', 'miner',
    'technician', 'farmer', 'clerk', 'manager'];
  const round = value => Number(value.toFixed(6)) || 0;

  function candidateJobs(build, picks) {
    const {entries, modifiers, civicRelations, baseJob} = index();
    const ids = new Set(COMMON_JOBS);
    const add = id => { const job = baseJob(id); if (entries[job]?.kind === 'job') ids.add(job); };
    for (const pick of picks) {
      for (const r of civicRelations.get(pick) || []) {
        if (r.relation === 'adds') add(r.job);
      }
      for (const {stat} of modifiers.get(pick) || []) add(/^job_(\w+?)_(?:add|per_pop)$/.exec(stat)?.[1] || '');
    }
    for (const {id} of startBuildings(build)) {
      for (const [key,, block] of entries[id].script) {
        if (!/planet_modifier$/.test(key)) continue;
        const potential = block.find(([name]) => name === 'potential')?.[2];
        if (potential && Rules.test(potential, build) !== true) continue;
        for (const [stat] of block.find(([name]) => name === 'modifier')?.[2] || block) add(/^job_(\w+)_add$/.exec(stat)?.[1] || '');
      }
    }
    return [...ids];
  }

  // What the picks do to one job's output per 100 workforce: one row for each resource it makes
  // or uses and each other thing it gives, when a pick changes it other than through a percentage
  // that reaches every job.
  function jobRows(build, picks) {
    const {entries, baseJob} = index();
    const empty = {...build, buildings: {}, technologies: [], traditions: [], disabled: []};
    // One job to a colony, so that no other job's bonus to its neighbours counts in it.
    const calculated = new Map();
    const calculate = (b, id) => Economy.calculate({...b, jobs: {[id]: DATA.limits.popUnit}}).jobs[0];
    for (const id of candidateJobs(build, picks)) {
      const job = calculate(empty, id);
      if (job) calculated.set(job.id, job);
    }
    const bare = {...baseline(build), buildings: {}, technologies: [], traditions: [], disabled: []};
    // Every resource and local effect of one job, each as the lines that add up to it.
    const outputs = (job, credit) => {
      const results = job.breakdown.map(({resource, side, lines}) => {
        const sign = side === 'upkeep' ? -1 : 1;
        return {stat: resource, side, lines: lines.map(line => ({
          kind: line.kind, pick: line.kind === 'limit' ? '' : credit(line.id, line.trigger),
          name: line.name, value: line.kind === 'mult' || line.kind === 'bonus' || line.kind === 'workforce' ? line.rate : line.delta * sign,
          change: line.delta * sign,
        }))};
      });
      const local = new Map();
      for (const {key, value, id, trigger} of job.local) {
        if (!local.has(key)) local.set(key, []);
        const lines = local.get(key);
        // The amount holds the job's efficiency, whose sources get their own lines.
        let running = value / (job.workforce?.scale || 1);
        lines.push({kind: 'flat', pick: credit(id, trigger), value: running, change: running});
        for (const kind of ['regular', 'bonus']) {
          const before = running;
          for (const term of job.workforce?.[kind] || []) {
            const change = before * term.value;
            running += change;
            const found = lines.find(line => line.kind === 'bonus' && line.source === term.id);
            if (found) found.change += change;
            else lines.push({kind: 'bonus', source: term.id, pick: credit(term.id, term.trigger), name: term.name, value: term.value, change});
          }
        }
      }
      for (const [stat, lines] of local) results.push({stat, side: 'local', lines});
      return results;
    };
    const total = lines => lines.reduce((sum, line) => sum + line.change, 0);
    // What the job gives by itself: its own amounts and its own percentages.
    const ownOutput = lines => {
      const own = lines.filter(line => !line.pick);
      const rate = kinds => 1 + own.filter(line => kinds.includes(line.kind)).reduce((sum, line) => sum + line.value, 0);
      return total(own.filter(line => line.kind === 'base' || line.kind === 'flat')) * rate(['mult']) * rate(['workforce']) * rate(['bonus']);
    };
    const chosen = new Set(picks), rows = [];
    // What every hive or machine empire's jobs do is the job itself, not a change a pick makes.
    const credit = (id, trigger) => GESTALT.has(id) ? '' : chosen.has(id) ? id : neededFor(trigger, build, picks)[0] || '';
    for (const job of calculated.values()) {
      if (!eligible(job.id, build, entries)) continue;
      const shown = job.variant || job.id;
      let results = outputs(job, credit);
      // A pick that turns the job into another one is compared with the job it replaces, so what
      // the old job gave and the new one lacks is a loss.
      const old = job.variant && calculate(bare, job.id);
      const swapped = old && (old.variant || '') !== job.variant;
      const swapper = swapped ? picks.find(pick => !GESTALT.has(pick)
        && (calculate(without(empty, pick), job.id)?.variant || '') !== job.variant) || '' : '';
      if (swapper) {
        const key = output => `${output.side}:${output.stat}`;
        const now = new Map(results.map(output => [key(output), output]));
        const then = new Map(outputs(old, () => '').map(output => [key(output), output]));
        results = [...new Set([...then.keys(), ...now.keys()])].map(id => {
          const {stat, side} = now.get(id) || then.get(id);
          const replaced = then.get(id)?.lines || [];
          const own = now.get(id)?.lines || [];
          const others = own.filter(line => line.pick);
          const rest = total(own) - total(others) - total(replaced);
          return {stat, side, replaced: total(replaced), lines: [...replaced, ...others,
            ...(round(rest) ? [{kind: 'flat', pick: swapper, name: '', value: rest, change: rest}] : [])]};
        });
      }
      for (const {stat, side, lines, replaced} of results) {
        if (replaced === undefined && !lines.some(line => line.pick && line.kind !== 'mult')) continue;
        const before = round(replaced ?? ownOutput(lines));
        const value = round(total(lines));
        if (replaced !== undefined && value === before) continue;
        rows.push({
          key: `job:${job.id}:${side}:${stat}`, type: 'job', job: shown, base: baseJob(job.id), stat, side,
          without: before, value, lines, replaces: swapper ? old.variant || job.id : '',
          benefit: side === 'upkeep' ? -Math.sign(value - before) : side === 'produces' ? Math.sign(value - before) : goodness(stat, value - before),
        });
      }
    }
    return rows;
  }

  const SLOTS = /^job_(\w+?)_(?:add|per_pop)$/;
  // The changed jobs, the ones most picks change first. Each holds its changed numbers, the extra
  // jobs the picks give, and the picks behind both.
  function jobGroups(build, rows) {
    const {entries, baseJob} = index();
    const groups = new Map();
    const group = (base, job) => {
      if (!groups.has(base)) groups.set(base, {base, job, replaces: '', rows: [], slots: []});
      return groups.get(base);
    };
    for (const row of rows) {
      if (row.type === 'job') {
        const found = group(row.base, row.job);
        found.rows.push(row);
        found.replaces ||= row.replaces;
      } else {
        const base = baseJob(SLOTS.exec(row.stat)?.[1] || '');
        if (entries[base]?.kind === 'job') group(base, Economy.activeVariant(entries[base], build) || base).slots.push(row);
      }
    }
    return [...groups.values()]
      .map(item => ({...item, picks: [...new Set([...item.rows, ...item.slots].flatMap(row => row.picks))]}))
      .sort((a, b) => b.picks.length - a.picks.length || b.rows.length - a.rows.length);
  }

  // Whether a modifier changes what a job makes or uses, how well it works, or how many there are.
  function touchesJob(stat, job) {
    const {workforce, scopeJobs, baseJob} = index();
    if (/^pop_(?:bonus_)?workforce_mult$/.test(stat) || workforce.get(stat)?.has(job)) return true;
    if (SLOTS.test(stat)) return baseJob(SLOTS.exec(stat)[1]) === job;
    if (!/_(?:produces|upkeep)_(?:add|mult)$/.test(stat)) return false;
    return [...scopeJobs].some(([scope, jobs]) => jobs.has(job) && stat.startsWith(`${scope}_`));
  }

  // The groups of the Effects view, in its order. A stat takes the first that matches it.
  /** @type {[string, string, RegExp][]} */
  const GROUPS = [
    ['jobs', 'Job output, per 100 workforce, each month', /(?!)/],
    ['extra', 'Extra jobs as your pops grow', /^job_.+_(?:add|per_pop)$/],
    ['research', 'Research, unity and trade', /research|unity|tradition|edict|trade|tech|science/],
    ['leaders', 'Government and leaders', /leader|councilor|political_power|official|scientist|envoy|civic_points|ruler|influence(?!.*defensive)|_exp_|negative_traits|agenda/],
    ['military', 'Military and exploration', /ship|sensor|border|war|army|armies|naval|starbase|defensive|evasion|fire_rate|accuracy|intel|encryption|claim|bombardment/],
    ['pops', 'Pops and stability', /pop|empire_size|stability|amenities|happiness|crime|habitability|housing|growth|assembly|attraction|migration|resettlement|demotion/],
    ['other', 'Economy and construction', /(?:)/],
  ];
  const ORDER = ['jobs', 'research', 'pops', 'leaders', 'military', 'extra', 'other'];
  const groupOf = row => row.type === 'job' ? 'jobs' : GROUPS.find(([,, match]) => match.test(row.stat))[0];
  const relative = row => row.without ? Math.abs((row.value - row.without) / row.without) : Math.abs(row.value - row.without);

  // The rows two or more picks touch, then every other row by group.
  function effectGroups(rows) {
    const shared = rows.filter(row => row.picks.length > 1);
    const rank = row => ORDER.indexOf(groupOf(row));
    shared.sort((a, b) => rank(a) - rank(b) || relative(b) - relative(a));
    const groups = GROUPS.map(([id, title]) => ({id, title, rows: rows.filter(row => row.picks.length < 2 && groupOf(row) === id)}))
      .filter(group => group.rows.length);
    return {shared, groups};
  }

  // The areas of Good at and Held back, by the stat or resource a number is about.
  /** @type {[string, RegExp][]} */
  const AREAS = [
    ['Edicts and traditions', /edict|tradition/], ['Unity', /unity/], ['Research', /research|tech|science/],
    ['Trade', /trade/], ['Stability', /stability/], ['Amenities', /amenities(?!_usage)/], ['Crime', /crime/],
    ['Empire size', /empire_size/], ['Exploration', /ship_speed|sensor|hyperlane|jump|survey|anomaly/],
    ['War and defense', /ship|army|armies|naval|war|defensive|evasion|fire_rate|accuracy|claim|starbase/],
    ['Diplomacy', /border|trust|envoy|diplo|attractiveness|opinion|encryption|intel/], ['Influence', /influence/],
    ['Upkeep', /upkeep|consumer_goods|usage|cost/], ['Leaders', /leader|councilor|official|scientist|ruler|_exp_|negative_traits/],
    ['Pops', /pop|habitability|growth|assembly|happiness|housing/], ['Jobs', /^job_/],
    ['Resources', /energy|minerals|food|alloys|goods|resource|produces/], ['Other', /(?:)/],
  ];
  const areaOf = row => AREAS.find(([, match]) => match.test(row.stat))[0];

  // Good at holds the numbers the picks move the player's way, by area; Held back those they move
  // against the player, a bonus that only repays a penalty, and the policy options they close.
  // Words by which the game states a loss in a list of effects, apart from a drawback block.
  const LOSS = /\b(?:cannot|can not|unable|disables?|loses?|forbids?|prohibited|is not available|is unavailable|do(?:es)? not (?:appear|spawn)|not generated|\d+%? (?:less|fewer)|less (?:effective|housing))\b/i;

  // What a pick takes, in the game's words: every line of its drawback texts, and the lines of its
  // other texts that state a loss. A line that names a colony modifier or feature carries what
  // that modifier's description lists. `describe` gives the description of a concept.
  function drawbackLines(texts, drawbacks, describe = _concept => '') {
    const found = new Map();
    const bare = line => line.replace(/⟦\??(?:[^|⟧]*\|)?([^⟧]*)⟧/g, '$1').trim();
    const detail = line => [...line.matchAll(/⟦(concept:(?!trait_|pc_)\w+)\|/g)].flatMap(([, concept]) => {
      const listed = String(describe(concept) || '').split(/\n\s*\n/).filter(part => /^\s*- /m.test(part)).join('\n');
      return /EXPLODE|-\d/.test(listed) ? listed.split('\n').filter(part => part.trim()) : [];
    });
    // The game's note that it skips its tutorial tells a player planning an empire nothing.
    const add = line => {
      if (bare(line) && !/tutorial/i.test(line) && !found.has(bare(line))) found.set(bare(line), {text: line, detail: detail(line)});
    };
    for (const text of drawbacks) String(text || '').split('\n').forEach(add);
    for (const text of texts) {
      // The bullet or plain line that heads a list of losses; the list ends at a blank line, and
      // at the next bullet when a bullet heads it.
      let heading = '';
      for (const line of String(text || '').split('\n')) {
        if (!line.trim() || (heading.startsWith('-') && bare(line).startsWith('-'))) heading = '';
        if (heading || LOSS.test(bare(line))) {
          add(line);
          if (bare(line).endsWith(':')) heading ||= bare(line);
        }
      }
    }
    return [...found.values()];
  }

  function summary(rows, closed = []) {
    const good = new Map(), held = new Map();
    for (const row of rows) {
      const into = row.benefit > 0 ? good : row.benefit < 0 || row.cancelled ? held : null;
      if (!into) continue;
      // Output of jobs stands apart from the empire-wide number of the same area.
      const key = `${row.type === 'job' && row.side === 'produces' ? 'jobs:' : ''}${areaOf(row)}`;
      if (!into.has(key)) into.set(key, {area: areaOf(row), jobs: key.startsWith('jobs:'), rows: []});
      into.get(key).rows.push(row);
    }
    const order = items => [...items.values()].map(item => ({
      ...item, picks: [...new Set(item.rows.flatMap(row => row.picks))],
    })).sort((a, b) => AREAS.findIndex(([name]) => name === a.area) - AREAS.findIndex(([name]) => name === b.area));
    const back = order(held);
    if (closed.length) back.unshift({area: 'Policies', closed, rows: [], picks: [...new Set(closed.flatMap(option => option.from))]});
    return {good: order(good), held: back};
  }

  // Every number the picks change: modifiers summed over the empire, and job output. A stat
  // row's picks add up; a job row's lines apply in turn.
  function effects(build) {
    const {modifiers, conditional} = index();
    const picks = allPicks(build);
    const summed = Economy.summarize(pickList(build, DATA.entries), {modifiers, conditional}, build);
    const stats = summed.rows.map(({stat, total: value, sources}) => {
      const lines = sources.map(source => ({kind: 'flat', pick: source.id, value: source.value, change: source.value}));
      const signs = new Set(lines.map(line => goodness(stat, line.value)));
      return {
        key: `stat:${stat}`, type: 'stat', stat, without: 0, value, lines, benefit: goodness(stat, value),
        cancelled: goodness(stat, value) <= 0 && signs.has(1) && signs.has(-1),
      };
    });
    const rows = [...jobRows(build, picks), ...stats];
    for (const row of rows) row.picks = [...new Set(row.lines.map(line => line.pick).filter(Boolean))]
      .sort((a, b) => picks.indexOf(a) - picks.indexOf(b));
    return {picks, rows, apart: summed.conditional.filter(item => item.applies !== false)};
  }

  // The conflict count every view uses. Unspent ethic points have their own note, so they are not
  // conflicts; requirements the app cannot verify count separately.
  function tally(result) {
    return {
      conflicts: result.errors.filter(text => text !== result.ethicsText),
      unknown: result.unknown,
      short: Math.max(0, (DATA.limits.minEthics ?? 0) - result.points),
    };
  }

  // Whether unspent ethic points read as red errors. Opening the Ethics step turns them red;
  // replacing the draft starts them over as a neutral to-do.
  function ethicsSeen(seen, view, replaced = false) {
    return !replaced && (seen || view === 'ethics');
  }

  // Species choices blocked by one requirement share a cause, so the picker states the
  // requirement once and counts the species it rules out.
  // A pick that requires a species says why every other class is ruled out, so the lines that only
  // say which class conflicts with it are left out.
  function speciesConflicts(notes) {
    const causes = [...new Set(notes.map(note => note.replace(/, which conflicts with .*\.$/, '.')))];
    const requiring = causes.filter(cause => cause.includes(' requires ')).map(cause => cause.split(' requires ')[0]);
    return causes.filter(cause => !requiring.some(pick => cause.endsWith(` species conflicts with ${pick}.`)));
  }

  // Unspent ethic points are a neutral to-do until the player opens the Ethics step or picks an ethic.
  function deferEthics(result, {seen = false, ethicsCount = 0} = {}) {
    if (!result.ethicsNeeded || seen || ethicsCount) return result;
    return {
      ...result,
      errors: result.errors.filter(text => text !== result.ethicsText),
      ethicsTodo: result.ethicsNeeded,
    };
  }

  // Tones for the unspent ethic points and the missing authority: note is neutral, bad is red.
  function ethicsTone(check, {seen = false} = {}) {
    return {
      points: check.ethicsTodo ? 'note' : check.ethicsNeeded ? 'bad' : '',
      authority: seen ? 'bad' : 'note',
    };
  }

  // Saved copies Compare can show, with their indexes in the saved list. The entry the draft is
  // saved to and has not changed is the draft itself.
  function compareRows(current, saved) {
    return saved.map((build, index) => [build, index])
      .filter(([build]) => !(build.savedId === current.savedId && JSON.stringify(build) === JSON.stringify(current)));
  }

  export const Views = {unlocks, effects, jobGroups, touchesJob, effectGroups, summary, LOSS, drawbackLines, policies, startBuildings, researchOdds, goodness, tally, ethicsSeen, speciesConflicts, deferEthics, ethicsTone, compareRows};
