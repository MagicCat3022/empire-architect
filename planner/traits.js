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
// The planet class a climate shows before the player picks one.
const CLIMATE_DEFAULT = {wet: 'pc_continental', dry: 'pc_desert', cold: 'pc_arctic'};
const climateOf = planet => Object.keys(CLIMATE_PLANETS).find(climate => CLIMATE_PLANETS[climate].includes(planet));
const planetName = planet => DATA.names?.planetClasses?.[planet] || DATA.homeworlds?.[planet] || planet;
const CATEGORY_KEY = /^pop_cat_(\w+?)_bonus_workforce_mult$/;
const JOB_KEY = /^pop_(\w+?)_bonus_workforce_mult$/;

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
  const unwanted = trait.forbiddenCivics?.find(civic => build.civics.includes(civic));
  if (unwanted) return `${trait.name} conflicts with ${names([unwanted])[0]}.`;
  if (trait.ethics && !trait.ethics.some(ethic => build.ethics.includes(ethic))) return `${trait.name} requires ${either(names(trait.ethics))}.`;
  const banned = trait.forbiddenEthics?.find(ethic => build.ethics.includes(ethic));
  if (banned) return `${trait.name} conflicts with ${names([banned])[0]}.`;
  const need = planetNeed(build, trait);
  return need ? `${trait.name} requires ${need}.` : '';
}

// The planet classes the species can prefer: the regular ones, changed by its class and picks.
function planets(build) {
  const cls = classOf(build);
  const removed = new Set(cls?.removedPlanets), added = [...(cls?.addedPlanets || [])];
  for (const id of [build.origin, ...build.civics])
    for (const [key, , value] of DATA.entries[id]?.script || []) {
      if (key === 'removed_planet_types') for (const row of value) removed.add(row[2]);
      if (key === 'added_planet_types') added.push(...value.map(row => row[2]));
    }
  return [...new Set([...Object.values(CLIMATE_PLANETS).flat(), ...added])].filter(planet => !removed.has(planet) || added.includes(planet));
}

// The planet class the game design of an imported build states.
const designPlanet = build => build.design?.match(/(?:^|\n)\s*planet_class="([^"]*)"/)?.[1];

// The homeworld of the species: `planet` is the planet class it is at home on, and `colony` the one
// it starts on. A nomadic empire, or an origin or civic with a preference, fixes it (`by`).
function homeworld(build) {
  const nomad = Rules.nomadic(build);
  if (nomad) return {planet: 'pc_ark', colony: 'pc_ark', by: nomad, fixed: true};
  let preference, by, colony, settler;
  for (const id of [build.origin, ...build.civics])
    for (const [key, , value] of DATA.entries[id]?.script || []) {
      if (!preference && (key === 'habitability_preference' || key === 'homeworld')) [preference, by] = [value, id];
      if (!colony && (key === 'starting_colony' || key === 'homeworld')) [colony, settler] = [value, id];
    }
  let planet = preference;
  if (!planet) {
    const options = planets(build);
    const usable = id => options.includes(id) && (!climateOf(id) || climateOf(id) === build.climate);
    planet = [build.planet, designPlanet(build), CLIMATE_DEFAULT[build.climate]].find(usable)
      || options.find(usable) || options[0];
  }
  return {planet, colony: colony || planet, by: by || (colony && settler), fixed: !!preference};
}

// Why the homeworld rules a trait out: the planet classes it asks for, in the game's words.
function planetNeed(build, trait) {
  if (!trait.planets || trait.planets.includes(homeworld(build).planet)) return '';
  return `one of the following Planet Classes: ${trait.planets.map(planetName).join(', ')}`;
}

// Whether the empire designer lists the trait for the species.
function offered(build, id) {
  const trait = traitOf(id), cls = classOf(build);
  if (!trait?.pick || !cls || !fits(build, trait, cls)) return false;
  // Habitability preferences come with the homeworld, not from the list.
  if (HABITABILITY.test(id) || Object.values(DATA.classTraits || {}).some(ids => ids.includes(id))) return false;
  // The designer leaves out a trait that asks for another origin, civic or ethic.
  return [[trait.origins, value => build.origin === value], [trait.civics, value => build.civics.includes(value)],
    [trait.ethics, value => build.ethics.includes(value)]].every(([ids, has]) => !ids || ids.some(has));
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
  const barred = [...new Set([...held(trait.forbiddenOrigins), ...held(trait.forbiddenCivics), ...held(trait.forbiddenEthics), ...against])];
  if (barred.length) return `Remove ${barred.map(token).join(' and ')}`;
  for (const [ids, has] of [[trait.origins, value => build.origin === value],
    [trait.civics, value => build.civics.includes(value)], [trait.ethics, value => build.ethics.includes(value)]])
    if (ids && !ids.some(has)) return `Needs ${either(ids.map(token))}`;
  const need = planetNeed(build, trait);
  if (need) return `Requires ${need}`;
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
// drawback included. The tooltip adds the conditional ones whose stat the sentence leaves out: a
// stat is left out when the sentence holds none of the amounts its conditions give it.
function shown(id, tooltip = false) {
  const sentence = traitOf(id)?.tooltip?.join('\n');
  const rows = modifiers(id);
  if (!sentence) return rows;
  const states = value => [Math.abs(value), `${+(Math.abs(value) * 100).toFixed(2)}%`]
    .some(amount => new RegExp(`(?<![\\d.])${String(amount).replace('.', '\\.')}(?!\\d)`).test(sentence));
  const told = new Set(rows.filter(mod => mod.conditional && states(mod.value)).map(mod => mod.key));
  return rows.filter(mod => !mod.scaled && (!mod.conditional || (tooltip && !told.has(mod.key))));
}

const jobCategory = job => DATA.entries[job]?.script.find(([key]) => key === 'category')?.[2];
const applies = (target, job) => target.all || target.jobs.includes(job) || target.categories.includes(jobCategory(job));

// A trait's unconditional change to the efficiency of one job.
const jobBonus = (id, job) => modifiers(id).reduce((sum, {key, value, conditional}) => {
  const target = !conditional && targets(key);
  return target && applies(target, job) ? sum + value : sum;
}, 0);

export const Traits = {homeworld, planets, climateOf, climatePlanets: CLIMATE_PLANETS, forced, active, budget, opposites, refused, blocked, offered, errors, targets, modifiers, shown, jobBonus};
