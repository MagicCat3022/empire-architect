import { Rules } from './rules.js';

  const SECTIONS = new Set(['potential', 'possible', 'playable', 'allow']);
  const get = (script, key) => script.find(row => row[0] === key)?.[2];
  const baseOf = id => id.replace(/^ethic_(?:fanatic_)?/, '');
  const costOf = id => Number(get(DATA.entries[id].script, 'cost') ?? 1);

  // Build after adding one choice, or null when the choice cannot be added
  // without dropping or downgrading something already selected.
  function add(build, key, id) {
    const entry = DATA.entries[id];
    const kind = { ethics: 'ethic', civics: 'civic', authority: 'authority', origin: 'origin' }[key];
    if (entry?.kind !== kind) return null;
    if (get(entry.script, 'pickable_at_start') === 'no') return null;
    if (key === 'authority' || key === 'origin') return build[key] ? null : { ...build, [key]: id };
    if (key === 'civics') return build.civics.includes(id) ? null : { ...build, civics: [...build.civics, id] };

    if (id.startsWith('ethic_absolute_')) return null;
    const ethics = build.ethics;
    const axis = get(entry.script, 'category');
    const same = ethics.find(e => get(DATA.entries[e]?.script || [], 'category') === axis);
    let next;
    if (!same) next = [...ethics, id];
    else if (same === id || id !== `ethic_fanatic_${baseOf(same)}` || same !== `ethic_${baseOf(same)}`) return null;
    else next = ethics.map(e => e === same ? id : e);
    let points = 0;
    for (const e of next) points += costOf(e);
    return points > DATA.limits.ethics ? null : { ...build, ethics: next };
  }

  // Atoms that could make `node` hold the value `want`. An empty list means
  // it cannot be done by adding choices; undefined means it already holds or
  // is unknown, and unknown never blocks.
  function fix(node, want) {
    if (node.holds === null || node.holds === want) return undefined;
    if (node.type === 'leaf') {
      const present = node.invert ? !want : want;
      return present && ['ethics', 'civics', 'authority', 'origin'].includes(node.key) ? [{ key: node.key, id: node.value }] : [];
    }
    if (node.op === 'if') {
      const found = [];
      const walk = n => {
        if (n.type === 'leaf') {
          if (!n.invert && ['ethics', 'civics', 'authority', 'origin'].includes(n.key)) found.push({ key: n.key, id: n.value });
        } else for (const child of n.branches ? n.branches.flatMap(b => [b.when, b.then].filter(Boolean)) : n.items) walk(child);
      };
      walk(node);
      return found;
    }
    // Every child must take `childWant` (all), or one of them must (any).
    const [all, childWant] = {
      and: want ? [true, true] : [false, false],
      or: want ? [false, true] : [true, false],
      nor: want ? [true, false] : [false, true],
      nand: want ? [false, false] : [true, true],
    }[node.op];
    if (all) {
      for (const child of node.items) {
        const options = fix(child, childWant);
        if (options) return options;
      }
      return undefined;
    }
    const options = [];
    for (const child of node.items) options.push(...fix(child, childWant) || []);
    return options;
  }

  const stateKey = b => [[...b.ethics].sort(), b.authority, b.origin, [...b.civics].sort()].join('|');

  // Choices to try next from `build`, or null when the build is a dead end.
  function moves(build) {
    const ids = [build.origin, build.authority, ...build.civics, ...build.ethics];
    for (const id of ids) {
      if (!id) continue;
      for (const section of Rules.requirements(id, build)) {
        if (!SECTIONS.has(section.key) || section.ok !== false) continue;
        const options = fix(section.tree, true) || [];
        return options.map(({ key, id }) => add(build, key, id)).filter(Boolean);
      }
    }
    // Founder classes only forbid authorities. Filling another slot cannot remove that conflict.
    return null;
  }

  const FIELDS = { ethic: 'ethics', civic: 'civics', authority: 'authority', origin: 'origin' };

  // First build that holds `id` and passes Rules.check, reached by only adding
  // choices, or null. Selected ethics stay, except a normal ethic may be raised
  // to fanatic for the point difference. Free ethic points, civic slots,
  // authority and origin are the only room. Rules.check is the final judge;
  // errors listed in `known` and unspent ethic points do not count.
  function complete(build, id, known = new Set()) {
    const legal = result => result.errors.every(error => known.has(error) || error === result.ethicsText);
    const passes = b => legal(Rules.check(b));
    const field = FIELDS[DATA.entries[id]?.kind];
    if (!field) return null;
    const held = field === 'authority' || field === 'origin' ? build[field] === id : build[field].includes(id);
    const start = held ? build : add(build, field, id);
    if (!start) return null;
    // Breadth first: each move adds one choice, so the first passing build adds the fewest.
    const seen = new Set();
    const queue = [start];
    for (let i = 0; i < queue.length; i++) {
      const state = queue[i];
      const key = stateKey(state);
      if (seen.has(key)) continue;
      seen.add(key);
      const result = Rules.check(state);
      if (legal(result)) return trim(build, state, id, passes);
      if (result.civicPoints > result.civicLimit) continue;
      const next = moves(state);
      if (next) queue.push(...next);
    }
    return null;
  }

  // Drops each choice the search added beyond `id`, and lowers each fanatic ethic it raised,
  // while the build still passes Rules.check.
  function trim(build, state, id, valid) {
    for (const field of ['civics', 'ethics']) {
      for (const pick of state[field]) {
        if (pick === id || build[field].includes(pick)) continue;
        const lower = field === 'ethics' && pick.startsWith('ethic_fanatic_') ? `ethic_${baseOf(pick)}` : null;
        const lowered = lower && DATA.entries[lower] ? [state[field].map(x => x === pick ? lower : x)] : [];
        const options = build[field].includes(lower) ? lowered : [state[field].filter(x => x !== pick), ...lowered];
        for (const option of options) {
          const next = { ...state, [field]: option };
          if (valid(next)) { state = next; break; }
        }
      }
    }
    for (const field of ['origin', 'authority']) {
      if (state[field] && state[field] !== id && state[field] !== build[field] && valid({ ...state, [field]: '' })) state = { ...state, [field]: '' };
    }
    return state;
  }


  // Whether more choices alone can give the build's picks everything they require. Errors listed
  // in `known` do not count.
  function fillable(build, known) {
    const held = [build.origin, build.authority, ...build.civics, ...build.ethics].find(Boolean);
    return !held || complete(build, held, known) !== null;
  }

  const TYPES = { auth_corporate: 'corporate', auth_hive_mind: 'hive', auth_machine_intelligence: 'machine', auth_ancient_machine_intelligence: 'machine' };
  const typeOf = authority => TYPES[authority] || 'regular';
  const fitting = new WeakMap();
  // Whether an empire of a type (regular, corporate, hive or machine) can start with an entry.
  function fits(id, type) {
    if (!fitting.has(DATA.entries)) fitting.set(DATA.entries, new Map());
    const cache = fitting.get(DATA.entries), key = `${type} ${id}`;
    if (!cache.has(key)) {
      cache.set(key, Object.values(DATA.entries).some(entry => {
        if (entry.kind !== 'authority' || typeOf(entry.id) !== type) return false;
        const build = { species: '', origin: '', authority: entry.id, civics: [], traits: [], buildings: {}, jobs: {}, policies: {},
          technologies: [], traditions: [], ethics: type === 'hive' || type === 'machine' ? ['ethic_gestalt_consciousness'] : [] };
        return complete(build, id, new Set(Rules.check(build).errors)) !== null;
      }));
    }
    return cache.get(key);
  }

  export const Possible = { complete, fillable, fits, typeOf };
