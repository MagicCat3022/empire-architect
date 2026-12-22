// Species traits of a build: what the founder species can take, what it costs and what it changes.
// DATA.traits holds the trait scripts (planner/traits.py). rules.js imports this module for the
// trait conflicts, and this module asks Rules whether a script holds.
import { Rules } from './rules.js';

const HABITABILITY = /_preference$/;
const CLIMATE_PLANETS = {
  wet: ['pc_continental', 'pc_ocean', 'pc_tropical'],
  dry: ['pc_arid', 'pc_desert', 'pc_savannah'],
  cold: ['pc_alpine', 'pc_arctic', 'pc_tundra'],
};
const ORDINARY_PLANETS = new Set(Object.values(CLIMATE_PLANETS).flat());
const CATEGORY_KEY = /^pop_cat_(\w+?)_bonus_workforce_mult$/;
const JOB_KEY = /^pop_(\w+?)_bonus_workforce_mult$/;
const RESEARCHED = new Set(['has_tradition', 'has_active_tradition', 'has_technology', 'has_policy_flag', 'has_ascension_perk', 'has_active_ascension_perk']);

const traitOf = id => DATA.traits?.[id];
const nameOf = id => traitOf(id)?.name || DATA.entries?.[id]?.name || id;
const classOf = build => DATA.speciesClasses?.find(cls => cls.id === build.species);
const picksOf = build => [build.origin, build.authority, ...build.civics].filter(Boolean);
const either = names => names.length > 1 ? `${names.slice(0, -1).join(', ')} or ${names.at(-1)}` : names[0];
// A name tied to its entry or trait, as the requirement reasons of civics write it.
const token = id => `⟦${id}|${nameOf(id)}⟧`;

// The traits the species class, origin, civics and authority give, each with the id that gives it.
function forced(build) {
  const given = new Map();
  for (const id of DATA.classTraits?.[build.species] || []) given.set(id, build.species);
  for (const source of picksOf(build))
    for (const id of DATA.traitPicks?.[source]?.traits || []) if (!given.has(id)) given.set(id, source);
  return given;
}

const active = build => [...new Set([...(build.traits || []), ...forced(build).keys()])];

// The trait points and picks of the species, or null for a build without a species class.
function budget(build) {
  const rules = DATA.traitBudgets?.[classOf(build)?.archetype];
  if (!rules) return null;
  let {points, picks} = rules;
  const source = rules.source.toLowerCase();
  for (const id of picksOf(build)) {
    const extra = DATA.traitPicks?.[id];
    if (!extra) continue;
    const swap = extra.swaps?.find(option => !option.trigger.length || Rules.test(option.trigger, build) === true);
    for (const added of [extra, swap]) {
      for (const [archetype, amount] of added?.points || []) if (archetype === source) points += amount;
      for (const [archetype, amount] of added?.picks || []) if (archetype === source) picks += amount;
    }
  }
  const costs = active(build).map(id => traitOf(id)?.cost || 0);
  return {points, picks, spent: costs.reduce((sum, cost) => sum + cost, 0), used: costs.filter(Boolean).length};
}

const opposed = (a, b) => !!(traitOf(a)?.opposites?.includes(b) || traitOf(b)?.opposites?.includes(a));

// The chosen traits an id is the opposite of.
const opposites = (build, id) => active(build).filter(other => other !== id && opposed(id, other));

// The founder portrait of a build that came from a game design, which opens some traits to it.
const portraitOf = build => build.design?.match(/(?:^|\n)\s*species\s*=\s*\{\s*class="[^"]*"\s*portrait="([^"]+)"/)?.[1];
const fits = (build, trait, cls) => trait.portraits?.includes(portraitOf(build))
  || (trait.archetypes?.includes(cls.archetype) && (!trait.classes || trait.classes.includes(cls.id)));

// Why the empire's picks rule a trait out, or "" when they allow it.
function refused(build, id) {
  const trait = traitOf(id), cls = classOf(build);
  if (!trait || !cls) return '';
  const names = ids => ids.map(value => DATA.entries[value]?.name || value);
  if (!fits(build, trait, cls))
    return `${trait.name} is not a trait for ${cls.name} species.`;
  if (trait.origins && !trait.origins.includes(build.origin)) return `${trait.name} requires the ${either(names(trait.origins))} origin.`;
  if (trait.forbiddenOrigins?.includes(build.origin)) return `${trait.name} conflicts with ${names([build.origin])[0]}.`;
  if (trait.civics && !trait.civics.some(civic => build.civics.includes(civic))) return `${trait.name} requires ${either(names(trait.civics))}.`;
  if (trait.ethics && !trait.ethics.some(ethic => build.ethics.includes(ethic))) return `${trait.name} requires ${either(names(trait.ethics))}.`;
  const banned = trait.forbiddenEthics?.find(ethic => build.ethics.includes(ethic));
  if (banned) return `${trait.name} conflicts with ${names([banned])[0]}.`;
  const climates = planetClimates(build, trait);
  return climates ? `${trait.name} requires a ${either(climates)} homeworld.` : '';
}

// The climates a trait asks the homeworld to have, when the build's has none of them. Only the
// climate of the homeworld is known; a planet class outside the climates comes from an origin.
function planetClimates(build, trait) {
  if (!trait.planets?.every(planet => ORDINARY_PLANETS.has(planet))) return null;
  if (trait.planets.some(planet => CLIMATE_PLANETS[build.climate]?.includes(planet))) return null;
  return [...new Set(trait.planets.map(planet => Object.keys(CLIMATE_PLANETS).find(climate => CLIMATE_PLANETS[climate].includes(planet))))]
    .map(climate => climate.replace(/^./, c => c.toUpperCase()));
}

// species_potential_add asks about the species with the empire as `from`. It also serves gene
// modding, and the designer offers traits that only a tradition or technology opens there, such as
// Solitary. So those stay undecided, and only what the empire's picks decide can hide a trait.
function potential(rows, build) {
  return rows.flatMap(([key, operator, value]) => {
    if (key === 'exists' && value === 'from') return [];
    if (RESEARCHED.has(key)) return [['undecided', '=', 'yes']];
    if (key === 'from' && Array.isArray(value)) return [['AND', operator, potential(value, build)]];
    if (key === 'has_trait') return [['always', '=', active(build).includes(value) ? 'yes' : 'no']];
    if (Object.hasOwn(DATA.triggers, key) && (value === 'yes' || value === 'no')) {
      const body = [['AND', '=', potential(DATA.triggers[key], build)]];
      return value === 'yes' ? body : [['NOR', '=', body]];
    }
    return [[key, operator, Array.isArray(value) ? potential(value, build) : value]];
  });
}

// Whether the empire designer lists the trait for the species.
function offered(build, id) {
  const trait = traitOf(id), cls = classOf(build);
  if (!trait?.pick || !cls || !fits(build, trait, cls)) return false;
  // Habitability preferences come with the homeworld, not from the list.
  if (HABITABILITY.test(id)) return false;
  return !trait.potential || Rules.test(potential(trait.potential, build), build) !== false;
}

// The conflicts of the build's traits, as Review shows them. A build without a species class has none.
function errors(build) {
  const found = [], totals = budget(build);
  if (!totals) return found;
  const given = forced(build), ids = active(build);
  for (const [at, id] of ids.entries()) {
    const trait = traitOf(id);
    if (!trait) continue;
    if (!given.has(id)) {
      const reason = HABITABILITY.test(id) ? '' : !trait.pick
        ? `${trait.name} comes from an origin or civic the empire does not have.` : refused(build, id);
      if (reason) found.push(reason);
    }
    for (const other of ids.slice(at + 1)) if (opposed(id, other)) found.push(`${trait.name} conflicts with ${nameOf(other)}.`);
  }
  if (totals.spent > totals.points) found.push(`The species traits cost ${totals.spent} trait points, and the species has ${totals.points}.`);
  if (totals.used > totals.picks) found.push(`The species traits take ${totals.used} trait picks, and the species has ${totals.picks}.`);
  return found;
}

// Why the species cannot take a trait it does not have, or "" when it can. The reason names what
// to change, in the wording of the civics: "Remove X", "Needs X". A trait with a negative cost
// gives points back, so no shortage of points stops it.
function blocked(build, id) {
  const trait = traitOf(id);
  if (!trait) return '';
  const held = ids => ids?.filter(value => build.origin === value || build.civics.includes(value) || build.ethics.includes(value)) || [];
  // A trait the empire is given goes only with the pick that gives it.
  const given = forced(build), against = opposites(build, id).map(other => given.get(other) || other);
  const native = against.find(source => source === build.species);
  if (native) return `Conflicts with ${classOf(build).name} species`;
  const barred = [...new Set([...held(trait.forbiddenOrigins), ...held(trait.forbiddenEthics), ...against])];
  if (barred.length) return `Remove ${barred.map(token).join(' and ')}`;
  for (const [ids, has] of [[trait.origins, value => build.origin === value],
    [trait.civics, value => build.civics.includes(value)], [trait.ethics, value => build.ethics.includes(value)]])
    if (ids && !ids.some(has)) return `Needs ${either(ids.map(token))}`;
  const climates = planetClimates(build, trait);
  if (climates) return `Needs a ${either(climates)} homeworld`;
  const totals = budget(build), cost = trait.cost || 0;
  if (!totals || !cost) return '';
  if (totals.used >= totals.picks) return 'No picks left';
  const short = cost - (totals.points - totals.spent);
  return cost > 0 && short > 0 ? `Needs ${short} more ${short === 1 ? 'point' : 'points'}` : '';
}

// The jobs a modifier key changes the efficiency of: all jobs, pop categories or single jobs.
function targets(key) {
  if (key === 'pop_bonus_workforce_mult') return {all: true, jobs: [], categories: []};
  const keys = DATA.modifierGroups[key]?.filter(([name]) => name !== 'custom_tooltip').map(([name]) => name) || [key];
  const jobs = [], categories = [];
  for (const name of keys) {
    const category = name.match(CATEGORY_KEY)?.[1];
    if (category) { categories.push(category); continue; }
    const job = name.match(JOB_KEY)?.[1];
    if (job && DATA.entries[job]?.kind === 'job') jobs.push(job);
  }
  return jobs.length || categories.length ? {all: false, jobs, categories} : null;
}

// The modifiers of a trait: the ones it always has, and the ones a condition or a count governs.
// A scaled modifier's value is only the base of a count or script value, so it has none here.
function modifiers(id) {
  const rows = [];
  for (const [block, , script] of traitOf(id)?.script || []) {
    const scaled = script.some(([key]) => key === 'mult' || key === 'multiplier');
    const trigger = script.find(([key]) => key === 'potential')?.[2];
    const conditional = scaled || block.startsWith('triggered_') || !!trigger;
    for (const [key, , value] of script) {
      if (Array.isArray(value) || key === 'mult' || key === 'multiplier' || !Number.isFinite(Number(value))) continue;
      rows.push({key, value: Number(value), conditional, scaled, trigger});
    }
  }
  return rows;
}

// The modifiers a trait's row or its tooltip lists. A scaled or conditional modifier of a trait
// with its own sentence is told by that sentence, so the row holds what the trait always does, a
// drawback included, and the tooltip adds the conditional ones.
function shown(id, tooltip = false) {
  const told = traitOf(id)?.tooltip?.length;
  return modifiers(id).filter(mod => !told || (!mod.scaled && (tooltip || !mod.conditional)));
}

const jobCategory = job => DATA.entries[job]?.script.find(([key]) => key === 'category')?.[2];
const applies = (target, job) => target.all || target.jobs.includes(job) || target.categories.includes(jobCategory(job));

// A trait's unconditional change to the efficiency of one job.
const jobBonus = (id, job) => modifiers(id).reduce((sum, {key, value, conditional}) => {
  const target = !conditional && targets(key);
  return target && applies(target, job) ? sum + value : sum;
}, 0);

export const Traits = {forced, active, budget, opposites, refused, blocked, offered, errors, targets, modifiers, shown, jobBonus};
