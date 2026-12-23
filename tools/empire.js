#!/usr/bin/env node
// Answers questions about the game and about empire builds from the command line, with the
// planner's own rules, search and data.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import '../planner/data.js';
import '../planner/glossary.js';
import '../planner/scripts.js';
import { Connections } from '../planner/connections.js';
import { Economy } from '../planner/economy.js';
import { Filters, positiveEthics } from '../planner/filters.js';
import { Finder } from '../planner/finder.js';
import { Governments } from '../planner/governments.js';
import { Possible } from '../planner/possible.js';
import { RichText } from '../planner/richtext.js';
import { Rules } from '../planner/rules.js';
import { Saves } from '../planner/saves.js';
import { Traits } from '../planner/traits.js';
import { Views } from '../planner/views.js';
import { WikiSearch } from '../planner/wiki-search.js';

const USAGE = `Usage: node tools/empire.js <command> [args] [options]

Game
  status                      Game version, mods in the data, and whether the data is up to date
  search <text>               Encyclopedia search over every kind of entry
  view <name or id>...        Full effects, modifiers, requirements and changed jobs
  filters [text]              Names that find accepts
  find <filter>...            Civics and origins by effect: "raises unity" "adds researchers" "affects stability"

Builds (each takes the build options, and prints a link that opens the build)
  check                       Conflicts, missing picks, points left, total effects and unlocks
  options                     What can still be added: --kind civic|origin|authority|ethic|trait
  synergies                   Jobs and resources that two or more picks change
  compare <build> <build>     Picks and effects that differ
  save                        Adds the build to the game's saved empires, after a backup
  saves                       The game's saved empires
  builds                      The builds in the planner: the open one and the saved ones

Build options
  --build <build>             Start from a link, a file.json, or one of:
                                current        the build open in the planner, from the last changed page
                                app            the build open in the desktop app
                                planner:NAME   a build of the planner
                                saved:NAME     a saved empire of the game
  --species, --origin, --authority      Set one pick, by name or id
  --ethics, --civics, --traits          Add picks, separated by commas
  --drop <names>                        Remove picks, separated by commas
  --jobs <name=pops,...>                Planet jobs for check, 100 pops fill one job
  --name <text>                         Name of the build
  --out <file.json>                     Also write a build file the desktop app opens

Other options
  --kind <kind>   --find <filter> (repeatable, for options)   --any   --blocked   --limit <n>`;

const TOOLS = path.dirname(fileURLToPath(import.meta.url));
const { DATA, GLOSSARY } = globalThis;
// The browser keeps the player's builds under this address. Under localhost it has a separate set.
const PLANNER = 'http://127.0.0.1:8765/';
const FIELDS = { civic: 'civics', ethic: 'ethics', trait: 'traits', origin: 'origin', authority: 'authority', species: 'species' };
const GESTALT = { auth_hive_mind: true, auth_machine_intelligence: true, auth_ancient_machine_intelligence: true };

const entries = { ...DATA.entries };
for (const [id, term] of Object.entries(GLOSSARY.terms)) entries[id] = { ...term, id, script: [] };
const species = Object.fromEntries(DATA.speciesClasses.map(each => [each.id, each]));
const connections = Connections(DATA);
const finder = Finder(DATA, connections);
const jobAliases = Economy.aliases();
const baseJob = id => jobAliases.get(id)?.job || (entries[id]?.kind === 'variant' ? entries[id].base : id);

class UsageError extends Error {}

const plain = text => RichText.plain(text).replace(/§./g, '').replace(/£(\w+)£?/g, '$1').trim();
const thing = id => entries[id] || DATA.traits[id] || species[id];
const nameOf = id => plain(thing(id)?.name || id);
const tagged = id => `${nameOf(id)} [${id}]`;
const pretty = text => text.replace(/_/g, ' ');
const label = stat => {
  const job = stat.match(/^job_(\w+?)_(?:add|per_pop)$/)?.[1];
  if (entries[job]) return `${nameOf(job)} jobs`;
  return plain(DATA.modifierNames[stat] || pretty(stat.replace(/_(add|mult)$/, '')));
};
const percentStats = new Set(DATA.percentStats);
const round = value => Number(Number(value).toFixed(3));
const signed = value => `${value > 0 ? '+' : ''}${round(value)}`;
function amount(stat, value) {
  if (!Number.isFinite(Number(value))) return String(value);
  return stat.endsWith('_mult') || percentStats.has(stat) ? `${signed(value * 100)}%` : signed(value);
}
const modifierText = ({ stat, value }) => `${label(stat)} ${amount(stat, value)}`;
const list = (title, lines) => lines.length ? [`${title}:`, ...lines.map(line => `  - ${line}`)] : [];
const clip = (text, length) => text.length > length ? `${text.slice(0, length - 1)}…` : text;
const inline = lines => lines.join('; ').replaceAll(':; ', ': ');
const effectLines = id => plain(entries[id]?.effects || DATA.traits[id]?.tooltip?.join('\n') || '').split('\n')
  .map(line => line.replace(/^[-•\s]+/, '').trim()).filter(Boolean);

function python(args, input) {
  const run = spawnSync('python', ['-X', 'utf8', path.join(TOOLS, 'empire_game.py'), ...args], { input, encoding: 'utf8', maxBuffer: 1 << 26 });
  if (run.status !== 0) throw new UsageError(run.stderr?.trim() || String(run.error));
  return JSON.parse(run.stdout);
}

// Picks of a kind, by id.
function pool(kind) {
  if (kind === 'species') return species;
  if (kind === 'trait') return DATA.traits;
  return entries;
}

// The id a name or an id stands for. Several civics share a name, one for each type of empire: the
// authority decides between them.
function resolve(text, kind, authority = '') {
  const all = pool(kind);
  const wanted = text.trim().toLowerCase();
  if (Object.hasOwn(all, text.trim())) return text.trim();
  const ofKind = Object.entries(all).filter(([, each]) => !FIELDS[kind] || kind === 'species' || (kind === 'trait' ? each.pick : each.kind === kind));
  let found = ofKind.filter(([, each]) => plain(each.name || '').toLowerCase() === wanted).map(([id]) => id);
  if (found.length > 1 && kind === 'job') found = found.filter(id => !/primitive|^fe_/.test(id));
  if (found.length > 1 && (kind === 'civic' || kind === 'origin')) {
    const offered = found.filter(Rules.offered);
    if (offered.length) found = offered;
    const fitting = found.filter(id => Possible.fits(id, Possible.typeOf(authority)));
    if (fitting.length && (authority || fitting.length === 1)) found = fitting;
  }
  if (found.length === 1) return found[0];
  if (found.length) throw new UsageError(`"${text}" names ${found.length} entries. Use an id:\n${found.map(id => `  ${tagged(id)} ${thing(id).kind || kind}`).join('\n')}`);
  // Mods rename entries, and the id often keeps the name the player knows.
  const idPart = wanted.replace(/ /g, '_');
  const near = ofKind.filter(([id, each]) => plain(each.name || '').toLowerCase().includes(wanted) || id.toLowerCase().includes(idPart)).map(([id]) => id);
  const similar = (WikiSearch.matches(text, kind || undefined) || []).filter(id => Object.hasOwn(all, id));
  const lines = [...new Set([...near, ...similar])].slice(0, 8).map(id => `  ${tagged(id)}`);
  throw new UsageError(`No ${kind || 'entry'} is named "${text}".${lines.length ? ` Did you mean:\n${lines.join('\n')}` : ''}`);
}

const NO_BUILDS = 'The planner has not shared a build yet. Open it once, in a version that shares its builds, or use a link.';

function openBuild(from) {
  const at = from.indexOf('#build=');
  if (at >= 0) {
    const build = Saves.decode(from.slice(at), Saves.blank());
    if (!build) throw new UsageError('The link does not hold a build.');
    return build;
  }
  if (from === 'current' || from === 'app' || from.startsWith('planner:')) {
    const pages = python(['builds']);
    if (!pages.length) throw new UsageError(NO_BUILDS);
    if (from === 'current') return { ...Saves.blank(), ...pages[0].build };
    if (from === 'app') {
      const app = pages.find(page => page.source === 'app');
      if (!app) throw new UsageError('The desktop app has not shared a build yet. Run builds to list the others.');
      return { ...Saves.blank(), ...app.build };
    }
    const wanted = from.slice(8).toLowerCase();
    const found = [...pages.flatMap(page => page.saved), ...pages.map(page => page.build)].find(build => build.name.toLowerCase() === wanted);
    if (!found) throw new UsageError(`The planner has no build named "${from.slice(8)}". Run builds to list them.`);
    return { ...Saves.blank(), ...found };
  }
  if (from.startsWith('saved:')) return { ...Saves.blank(), ...python(['read', from.slice(6)]) };
  if (!fs.existsSync(from)) throw new UsageError(`No build file at ${from}. Use a link, a file, current, app, planner:NAME or saved:NAME.`);
  const build = Saves.fromFile(fs.readFileSync(from, 'utf8'), Saves.blank());
  if (!build) throw new UsageError(`${from} does not hold a build.`);
  return build;
}

const commas = text => (text || '').split(',').map(part => part.trim()).filter(Boolean);
const picksOf = build => [build.species, build.origin, build.authority, ...build.ethics, ...build.civics, ...build.traits].filter(Boolean);

function readBuild(flags) {
  let build = flags.build ? openBuild(flags.build) : Saves.blank();
  for (const text of commas(flags.drop)) {
    const id = picksOf(build).find(pick => pick === text || nameOf(pick).toLowerCase() === text.toLowerCase());
    if (!id) throw new UsageError(`The build does not have "${text}".`);
    build = Object.fromEntries(Object.entries(build).map(([key, value]) =>
      [key, value === id ? '' : Array.isArray(value) ? value.filter(each => each !== id) : value]));
  }
  for (const kind of ['species', 'authority', 'origin']) if (flags[kind]) build[kind] = resolve(flags[kind], kind, build.authority);
  if (GESTALT[build.authority] && !build.ethics.length) build.ethics = ['ethic_gestalt_consciousness'];
  for (const kind of ['ethic', 'civic', 'trait']) {
    const field = FIELDS[kind];
    build[field] = [...new Set([...build[field], ...commas(flags[field]).map(text => resolve(text, kind, build.authority))])];
  }
  for (const text of commas(flags.jobs)) {
    const [job, pops] = text.split('=');
    if (!(Number.isSafeInteger(Number(pops)) && Number(pops) > 0)) throw new UsageError(`"${text}" needs a number of pops, such as Researcher=300.`);
    build.jobs[resolve(job, 'job')] = Number(pops);
  }
  if (flags.name) build.name = flags.name;
  const unknown = picksOf(build).filter(id => !thing(id));
  if (unknown.length) throw new UsageError(`The data does not have: ${unknown.join(', ')}. Run status, and see whether the playset changed.`);
  if (flags.out) fs.writeFileSync(flags.out, Saves.toFile(build));
  return build;
}

function buildLines(build) {
  return [build.name, ...['species', 'origin', 'authority'].map(kind => `  ${kind}: ${build[kind] ? tagged(build[kind]) : 'not picked'}`),
    ...['ethics', 'civics', 'traits'].map(field => `  ${field}: ${build[field].map(tagged).join(', ') || 'none'}`),
    `  link: ${PLANNER}${Saves.encode(build)}`];
}

// What a pick does to a job. The relation names its own pick as a condition, which always holds.
function relationText({ civic, detail, condition }) {
  const text = plain(condition);
  const own = [nameOf(civic), `${nameOf(civic)} condition`];
  return plain(detail) + (text && !own.includes(text) ? ` (${text.replace(/^\((.*)\)$/, '$1')})` : '');
}

const STRATA = new Set(['ruler', 'specialist', 'worker', 'civilian', 'slave', 'complex_drone', 'simple_drone', 'maintenance_drone']);
const isWork = job => STRATA.has(entries[job].script.find(([key]) => key === 'category')?.[2]);

// What a pick changes, by job or resource: `direct` for the jobs it names, `wide` for a bonus to a
// whole stratum or to all jobs. Two wide bonuses stack with everything, so they are no synergy. A
// wide bonus with a direct change is one.
const changes = new Map();
function changesOf(pick) {
  if (changes.has(pick)) return changes.get(pick);
  const found = { direct: new Map(), wide: new Map() };
  const add = (subject, text, reach = 'direct') => {
    if (!found[reach].has(subject)) found[reach].set(subject, new Set());
    found[reach].get(subject).add(text);
  };
  for (const relation of DATA.relations) {
    if (relation.civic !== pick || relation.confidence === 'textual' || !entries[relation.job] || !isWork(relation.job)) continue;
    add(relation.job, relationText(relation));
    for (const [side, resource, value] of relation.effects) {
      if (side === 'produces' && connections.resourceKeys.has(resource)) add(`resource:${resource}`, `${nameOf(relation.job)} output ${signed(value)}`);
    }
  }
  const rows = DATA.traits[pick]
    ? Traits.modifiers(pick).map(({ key, value, conditional }) => ({ stat: key, value, conditional }))
    : [...connections.modifiers.get(pick) || [], ...[...connections.conditional.get(pick) || []].map(row => ({ ...row, conditional: true }))];
  for (const { stat, value, conditional } of rows) {
    const text = modifierText({ stat, value }) + (conditional ? ' (conditional)' : '');
    const resource = stat.match(/^(?:country|planet_jobs)_(\w+)_produces_mult$/)?.[1];
    if (connections.resourceKeys.has(resource)) { add(`resource:${resource}`, text); continue; }
    const reached = connections.reach(stat);
    for (const job of reached) if (isWork(job)) add(job, text, reached.size < connections.GENERIC_REACH ? 'direct' : 'wide');
  }
  changes.set(pick, found);
  return found;
}

const textsOf = (pick, subject) => [...changesOf(pick).direct.get(subject) || [], ...changesOf(pick).wide.get(subject) || []];

// Jobs an empire with these picks can have.
const playable = (subject, build) => entries[subject]?.kind !== 'job' || finder.applies({ job: subject }, build);

// Subjects that share the same evidence form one row, such as three researcher jobs.
function shared(picks, build) {
  const rows = new Map();
  for (const subject of new Set(picks.flatMap(pick => [...changesOf(pick).direct.keys()]))) {
    const from = picks.filter(pick => textsOf(pick, subject).length);
    if (from.length < 2 || !playable(subject, build)) continue;
    const parts = from.map(pick => `${nameOf(pick)}: ${textsOf(pick, subject).join('; ')}`);
    const key = parts.join('\n');
    if (!rows.has(key)) rows.set(key, { subjects: [], from, parts });
    rows.get(key).subjects.push(nameOf(subject));
  }
  return [...rows.values()].sort((a, b) => b.from.length - a.from.length);
}

const popularity = new Map();
for (const { civic, job, confidence } of DATA.relations) if (confidence !== 'textual') popularity.set(job, (popularity.get(job) || new Set()).add(civic));
// How much a candidate shares with the build. A job that few entries change counts for more.
function sharedWith(id, build) {
  const picks = picksOf(build), mine = changesOf(id);
  const direct = new Set(picks.flatMap(pick => [...changesOf(pick).direct.keys()]));
  const wide = new Set(picks.flatMap(pick => [...changesOf(pick).wide.keys()]));
  const subjects = new Set([...[...mine.direct.keys()].filter(subject => direct.has(subject) || wide.has(subject)),
    ...[...mine.wide.keys()].filter(subject => direct.has(subject))].filter(subject => playable(subject, build)));
  const both = subject => mine.direct.has(subject) && direct.has(subject);
  const score = [...subjects].reduce((sum, subject) => sum + (both(subject) ? 1 : 0.25) / Math.log2(2 + (popularity.get(subject)?.size || 0)), 0);
  return { score, names: [...new Set([...subjects].sort((a, b) => both(b) - both(a)).map(nameOf))] };
}

const filterSets = new Map();
function filtersOf(kind) {
  if (!filterSets.has(kind)) {
    filterSets.set(kind, Filters({
      kind, entries, finder, modifierGroups: DATA.modifierGroups, modifierNames: DATA.modifierNames, topicIcons: DATA.topicIcons, canonical: baseJob,
      options: Object.values(entries).filter(each => each.kind === kind && Rules.offered(each.id)),
      excluded: () => false,
      needs: id => positiveEthics(Rules.requirements(id, Saves.blank())),
    }));
  }
  return filterSets.get(kind);
}

// The filters that texts such as "raises unity" name, for one kind of pick. A name alone means "affects".
function chipsOf(texts, kind) {
  const filters = filtersOf(kind);
  return texts.map(text => {
    const asked = filters.asked(text)[0];
    const value = asked?.value || filters.named(text.replace(/^affects?\s+/i, ''))[0];
    return value && { key: value.key, name: value.name, verb: asked?.verb || 'affects' };
  });
}

function factText(fact) {
  if (fact.effect === 'via') return 'gives jobs that change it';
  if (fact.effect === 'jobs') return 'gives jobs';
  if (fact.removes) return 'removes jobs';
  if (fact.resource) return `${fact.side === 'upkeep' ? 'upkeep' : 'output'} ${signed(fact.value)} ${nameOf(`resource:${fact.resource}`)}`;
  if (fact.stat) return modifierText(fact) + (fact.when ? ' (conditional)' : '');
  return fact.variant ? `becomes ${nameOf(fact.variant)}` : 'changed';
}

// The facts in words. Jobs with the same change share one text.
function reasons(facts) {
  const jobs = new Map();
  for (const fact of facts) {
    const text = factText(fact);
    if (!jobs.has(text)) jobs.set(text, new Set());
    if (fact.job) jobs.get(text).add(nameOf(fact.job));
  }
  return [...jobs].map(([text, names]) => names.size ? `${text}: ${[...names].join(', ')}` : text);
}

function meeting(texts, kind, any, build) {
  const chips = chipsOf(texts, kind);
  const missing = texts.filter((_text, at) => !chips[at]);
  if (missing.length) return { missing };
  const applies = build && ((_id, fact) => finder.applies(fact, build));
  return { missing, chips, found: filtersOf(kind).meeting(chips, any, applies) || new Map() };
}

// Why the generated data no longer describes the game: one line per difference. Load order counts,
// because a later mod overrides an earlier one.
export function differences(active, data, builtAt) {
  const key = mod => `${mod.name} ${mod.id}`;
  const before = new Set(data.playset.map(key)), after = new Set(active.mods.map(key));
  const found = [
    ...(active.version === data.version ? [] : [`The game is ${active.version}, and the data is from ${data.version}.`]),
    ...active.mods.filter(mod => !before.has(key(mod))).map(mod => `${mod.name} is active and not in the data.`),
    ...data.playset.filter(mod => !after.has(key(mod))).map(mod => `${mod.name} is in the data and not active.`),
    ...active.mods.filter(mod => before.has(key(mod)) && mod.changed > builtAt).map(mod => `${mod.name} has files that changed after the data was generated.`),
  ];
  if (!found.length && active.mods.some((mod, at) => key(mod) !== key(data.playset[at]))) found.push('The load order of the mods changed.');
  return found;
}

function commandStatus() {
  const built = fs.statSync(path.join(TOOLS, '../planner/data.js')).mtime;
  const found = differences(python(['playset']), DATA, built.getTime());
  return [`Stellaris ${DATA.version}`, `data generated: ${built.toLocaleString()}`, ...list('mods in the data', DATA.playset.map(mod => mod.name)),
    ...(found.length ? list('The data is out of date. Generate it again', found) : ['The data matches the game version, the active mods and their files.'])];
}

function commandSearch(args, flags) {
  if (!args.length) throw new UsageError('search needs text.');
  const query = args.join(' ');
  const kinds = new Set(['trait', ...Object.values(entries).map(each => each.kind).filter(Boolean)]);
  if (flags.kind && !kinds.has(flags.kind)) throw new UsageError(`No kind is named "${flags.kind}". The kinds are ${[...kinds].join(', ')}.`);
  const ids = WikiSearch.matches(query, flags.kind) || [];
  const lower = query.toLowerCase();
  const traits = !flags.kind || flags.kind === 'trait'
    ? Object.keys(DATA.traits).filter(id => DATA.traits[id].pick && `${nameOf(id)} ${effectLines(id).join(' ')}`.toLowerCase().includes(lower)) : [];
  const found = [...new Set([...ids, ...traits])];
  if (!found.length) return [`Nothing matches "${query}".`];
  const limit = Number(flags.limit || 15);
  const rows = found.slice(0, limit).map(id => `${tagged(id)} ${thing(id).kind || (DATA.traits[id] ? 'trait' : 'concept')}: ${clip((inline(effectLines(id)) || plain(thing(id).desc)).replace(/\s+/g, ' '), 180)}`);
  return [...rows, ...(found.length > limit ? [`${found.length - limit} more. Use --limit or --kind.`] : [])];
}

function viewLines(id) {
  const entry = thing(id), trait = DATA.traits[id];
  const lines = [`${tagged(id)} ${entry.kind || (trait ? 'trait' : 'species')}`];
  if (entry.source) lines.push(`source: ${entry.source}`);
  if (entry.desc) lines.push(plain(entry.desc));
  if (trait) {
    lines.push(`cost: ${trait.cost || 0}`, ...list('effects', effectLines(id)),
      ...list('modifiers', Traits.modifiers(id).map(row => modifierText({ stat: row.key, value: row.value }) + (row.conditional ? ' (conditional)' : ''))),
      ...list('conflicts with', (trait.opposites || []).map(nameOf)));
    return lines;
  }
  if (species[id]) return lines;
  lines.push(...list('requires', Rules.lines(id, Saves.blank()).map(line => plain(line.text))),
    ...list('effects', effectLines(id)),
    ...list('modifiers', [...connections.modifiers.get(id) || []].map(modifierText)),
    ...list('conditional modifiers (view --script shows the condition)', [...connections.conditional.get(id) || []].map(modifierText)));
  const jobs = new Map();
  for (const relation of DATA.relations) {
    if (relation.civic !== id || relation.confidence === 'textual') continue;
    const text = relationText(relation);
    jobs.set(text, [...jobs.get(text) || [], nameOf(relation.job)]);
  }
  lines.push(...list('jobs', [...jobs].map(([text, names]) => `${[...new Set(names)].join(', ')}: ${text}`)));
  if (entry.kind === 'job') {
    const givers = new Map();
    for (const relation of DATA.relations) if (relation.job === id && relation.civic && relation.confidence !== 'textual') givers.set(relation.civic, plain(relation.detail));
    lines.push(...list('changed by', [...givers].map(([civic, text]) => `${tagged(civic)}: ${text}`)));
  }
  return lines;
}

function commandView(args, flags) {
  if (!args.length) throw new UsageError('view needs a name or an id.');
  return args.flatMap((text, at) => {
    const id = thing(text) ? text : resolveAny(text, flags.kind);
    const script = flags.script ? ['script:', JSON.stringify(thing(id).script)] : [];
    return [...(at ? [''] : []), ...viewLines(id), ...script];
  });
}

// A name of any kind. Picks come first: a government and a civic can share a name.
function resolveAny(text, kind) {
  if (kind) return resolve(text, kind);
  let first;
  for (const each of ['civic', 'origin', 'ethic', 'authority', 'trait', '']) {
    try { return resolve(text, each); }
    catch (error) {
      if (!(error instanceof UsageError)) throw error;
      if (/ names \d+ entries/.test(error.message)) throw error;
      first = error;
    }
  }
  throw first;
}

function commandFilters(args) {
  const query = args.join(' ');
  const values = new Map(['civic', 'origin'].flatMap(kind => filtersOf(kind).named(query).map(value => [value.key, value])));
  const groups = Map.groupBy(values.values(), value => value.category);
  return [...groups].map(([category, rows]) => `${category}: ${rows.map(value => value.name).join(', ')}`);
}

function commandFind(args, flags) {
  if (!args.length) throw new UsageError('find needs a filter, such as "raises unity".');
  const limit = Number(flags.limit || 20);
  const kinds = flags.kind ? [flags.kind] : ['civic', 'origin'];
  if (kinds.some(kind => kind !== 'civic' && kind !== 'origin')) throw new UsageError('find covers civics and origins. For traits use options --kind trait, for the rest use search.');
  const results = kinds.map(kind => ({ kind, ...meeting(args, kind, flags.any) }));
  const unknown = args.filter(text => results.every(({ missing }) => missing.includes(text)));
  if (unknown.length) throw new UsageError(`No filter is named ${unknown.map(text => `"${text}"`).join(', ')}. The filters command lists them; search looks through the text.`);
  return results.flatMap(({ kind, missing, chips, found }) => {
    if (missing.length) return [`No ${kind} matches ${missing.map(text => `"${text}"`).join(', ')}.`];
    const rows = [...found].sort((a, b) => b[1].score - a[1].score);
    const heading = `each ${kind} that ${chips.map(chip => `${chip.verb} ${chip.name}`).join(flags.any ? ' or ' : ' and ')}`;
    return [...list(heading, rows.slice(0, limit).map(([id, { why }]) =>
      `${tagged(id)}: ${clip(reasons(why.flatMap(({ facts }) => facts)).join('; '), 220)}`)),
    ...(rows.length > limit ? [`  ${rows.length - limit} more. Use --limit.`] : rows.length ? [] : [`No ${kind} meets every filter. Try --any.`])];
  });
}

function rowText(row) {
  const from = row.picks?.length ? ` from ${row.picks.map(nameOf).join(', ')}` : '';
  if (row.type === 'job') return `${nameOf(row.job)} ${row.side === 'upkeep' ? 'upkeep' : 'output'}, ${nameOf(`resource:${row.stat}`)}: ${round(row.without)} → ${round(row.value)}${from}`;
  return `${label(row.stat || row.key.replace(/^\w+:/, ''))} ${amount(row.stat || '', row.value)}${from}`;
}

const areas = (title, groups) => groups?.length
  ? [`${title}:`, ...groups.flatMap(({ area, rows }) => rows.map(row => `  - ${area}: ${rowText(row)}`))] : [];

function troubles(build) {
  const check = Rules.check(build);
  const { conflicts, unknown } = Views.tally(check);
  const budget = Traits.budget(build);
  const missing = [
    ...(check.ethicsNeeded ? [`ethics: ${check.ethicsNeeded} more points required`]
      : check.points < DATA.limits.ethics ? [`ethics: ${DATA.limits.ethics - check.points} points, optional`] : []),
    ...['species', 'origin', 'authority'].filter(field => !build[field]).map(field => `${field} (not picked)`),
    ...(check.civicPoints < check.civicLimit ? [`civic slots: ${check.civicLimit - check.civicPoints}`] : []),
    ...(budget && budget.spent < budget.points && budget.used < budget.picks ? [`trait points: ${budget.points - budget.spent}, trait picks: ${budget.picks - budget.used}`] : []),
  ];
  return [
    `ethics ${check.points}/${DATA.limits.ethics} points, civics ${check.civicPoints}/${check.civicLimit}${budget ? `, traits ${budget.spent}/${budget.points} points and ${budget.used}/${budget.picks} picks` : ''}`,
    ...list('conflicts', conflicts.map(plain)), ...list('left to fill', missing), ...list('the planner cannot decide', unknown.map(plain)),
    ...(conflicts.length ? [] : ['No conflicts.']),
  ];
}

function commandCheck(_args, flags) {
  const build = readBuild(flags);
  const effects = Views.effects(build), sums = Views.summary(effects.rows, Views.policies(build).closed);
  const government = Governments.current(build);
  const lines = [...buildLines(build), ...(government?.name ? [`  government: ${plain(government.name)}`] : []), ...troubles(build),
    ...areas('gains', sums.good), ...areas('drawbacks', sums.held)];
  lines.push(...list('stated effects', [build.origin, build.authority, ...build.civics, ...build.traits].filter(Boolean)
    .flatMap(id => effectLines(id).map(line => `${nameOf(id)}: ${line}`))));
  lines.push(...list('unlocks', Views.unlocks(build).groups.map(({ kind, items }) => `${pretty(kind)}: ${items.map(({ id }) => nameOf(id)).join(', ')}`)));
  if (Object.keys(build.jobs).length) {
    const { net, jobs, notes } = Economy.calculate(build);
    lines.push(...list('net output of the planet jobs', Object.entries(net).map(([resource, value]) => `${nameOf(`resource:${resource}`)} ${signed(value)}`)),
      ...list('job notes', jobs.flatMap(job => job.notes.map(note => `${nameOf(job.id)}: ${plain(note)}`))), ...list('assumptions', notes.map(plain)));
  }
  return lines;
}

function added(from, to) {
  const before = new Set(picksOf(from));
  return picksOf(to).filter(id => !before.has(id));
}

// Whether the build can take a pick: the picks it needs besides, and how many conflicts of the
// build they settle, or what stops it.
function fit(build, id, kind) {
  if (kind === 'trait') return Traits.blocked(build, id) ? { reason: plain(Traits.blocked(build, id)) } : { extra: [] };
  const field = FIELDS[kind], single = typeof build[field] === 'string';
  const base = single ? { ...build, [field]: '' } : build;
  const known = new Set(Rules.check(base).errors);
  const done = Possible.complete(base, id, known);
  if (done) {
    const check = Rules.check(base), left = new Set(Rules.check(done).errors);
    return { extra: added(base, done).filter(pick => pick !== id), settles: check.errors.filter(text => text !== check.ethicsText && !left.has(text)).length };
  }
  const tried = Rules.check({ ...base, [field]: single ? id : [...base[field], id] });
  const reason = tried.blocking.find(text => !known.has(text) && text !== tried.ethicsText)
    || tried.errors.find(text => !known.has(text) && text !== tried.ethicsText) || 'No legal set of picks holds it';
  return { reason: plain(reason) };
}

function commandOptions(_args, flags) {
  const build = readBuild(flags), kind = flags.kind || 'civic', limit = Number(flags.limit || 25);
  if (!['civic', 'origin', 'authority', 'ethic', 'trait'].includes(kind)) throw new UsageError('options takes --kind civic, origin, authority, ethic or trait.');
  if (kind === 'trait' && !build.species) throw new UsageError('Traits need a species. Add --species.');
  const held = new Set(picksOf(build));
  let candidates = kind === 'trait' ? Object.keys(DATA.traits).filter(id => Traits.offered(build, id))
    : Object.values(entries).filter(each => each.kind === kind && (kind === 'ethic' || Rules.offered(each.id))).map(each => each.id);
  candidates = candidates.filter(id => !held.has(id));
  let met;
  if (flags.find) {
    if (kind !== 'civic' && kind !== 'origin') throw new UsageError('--find works with civics and origins.');
    met = meeting(flags.find, kind, flags.any, build);
    if (met.missing.length) throw new UsageError(`No filter is named ${met.missing.join(', ')}. The filters command lists them.`);
    candidates = candidates.filter(id => met.found.has(id));
  }
  const rows = candidates.map(id => ({ id, ...fit(build, id, kind), common: sharedWith(id, build), rank: met?.found.get(id).score || 0 }))
    .sort((a, b) => (b.settles || 0) - (a.settles || 0) || b.rank - a.rank || b.common.score - a.common.score || nameOf(a.id).localeCompare(nameOf(b.id)));
  const describe = row => {
    const cost = kind === 'trait' ? ` (${DATA.traits[row.id].cost || 0} points)` : '';
    const needs = row.extra?.length ? ` | fits with ${row.extra.map(nameOf).join(', ')}` : '';
    const common = row.common.names.length ? ` | shares ${clip(row.common.names.join(', '), 90)}` : '';
    const why = met ? met.found.get(row.id).why.flatMap(({ facts }) => reasons(facts)) : effectLines(row.id);
    const does = why.length ? why : DATA.traits[row.id] ? Traits.modifiers(row.id).map(each => modifierText({ stat: each.key, value: each.value }))
      : [...connections.modifiers.get(row.id) || []].map(modifierText);
    return `${tagged(row.id)}${cost}${row.settles ? ' | settles a conflict' : ''}${needs}${common} | ${clip(inline([...new Set(does)]), 200)}`;
  };
  const open = rows.filter(row => !row.reason), stopped = rows.filter(row => row.reason);
  const direct = open.filter(row => !row.extra.length), more = open.filter(row => row.extra.length);
  const part = (title, group) => [...list(title, group.slice(0, limit).map(describe)), ...(group.length > limit ? [`  ${group.length - limit} more. Use --limit or --find.`] : [])];
  return [...buildLines(build), ...troubles(build), ...part(`${kind} picks that fit`, direct), ...part(`${kind} picks that need more picks (one working set is shown, view lists the alternatives)`, more),
    ...(open.length ? [] : [`No ${kind} fits. ${stopped.length ? 'See --blocked for the reasons, or make room with --drop.' : ''}`]),
    ...(flags.blocked ? list('blocked', stopped.slice(0, limit).map(row => `${tagged(row.id)}: ${row.reason}`)) : [])];
}

function commandSynergies(_args, flags) {
  const build = readBuild(flags);
  const rows = shared(picksOf(build), build);
  const combined = Views.effects(build).rows.filter(row => row.picks?.length > 1);
  return [...buildLines(build), ...list('totals that two or more picks change', combined.map(rowText)), 'what each pick adds:', ...rows.flatMap(({ subjects, parts }) => [`${[...new Set(subjects)].join(', ')}:`, ...parts.map(text => `  - ${text}`)]),
    ...(rows.length ? [] : ['No two picks change the same job or resource.']),
    'A shared job or resource is evidence, not proof: read each condition, and check that both effects push the same way.'];
}

function commandCompare(args) {
  if (args.length !== 2) throw new UsageError('compare needs two builds: links, files or saved:NAME.');
  const builds = args.map(from => readBuild({ build: from }));
  const texts = builds.map(build => new Map(Views.effects(build).rows.map(row => [row.key, rowText(row)])));
  return builds.flatMap((build, at) => {
    const other = builds[1 - at], own = texts[at], theirs = texts[1 - at];
    return [...(at ? [''] : []), ...buildLines(build), ...troubles(build),
      ...list('picks only here', added(other, build).map(tagged)),
      ...list('effects that differ', [...own].filter(([key, text]) => theirs.get(key) !== text).map(([, text]) => text))];
  });
}

const pickNames = build => picksOf(build).map(nameOf).join(', ') || 'no picks';

function commandBuilds() {
  const pages = python(['builds']);
  if (!pages.length) return [NO_BUILDS];
  return pages.flatMap(({ source, changed, build, saved }, at) => [
    `${source === 'app' ? 'Desktop app' : `Browser, ${source}`}, changed ${new Date(changed).toLocaleString()}`,
    `  ${at ? 'open' : 'open (current)'}: ${build.name}: ${pickNames(build)}`,
    ...saved.map(each => `  saved: ${each.name}: ${pickNames(each)}`)]);
}

function commandSaves() {
  return python(['list']).map(({ name, origin, authority, ethics, civics }) =>
    `${name}: ${[origin, authority, ...ethics, ...civics].filter(Boolean).map(nameOf).join(', ')}`);
}

function commandSave(_args, flags) {
  if (!flags.name) throw new UsageError('save needs --name.');
  const build = readBuild(flags);
  const { conflicts, short } = Views.tally(Rules.check(build));
  const missing = ['species', 'origin', 'authority'].filter(field => !build[field]);
  if (conflicts.length || short || missing.length) {
    throw new UsageError(['The game cannot start with this build, so it was not saved.', ...troubles(build)].join('\n'));
  }
  const saved = python(['append'], JSON.stringify({ build, name: build.name, government: Governments.current(build).id || '' }));
  return [`Saved "${saved.name}" to ${saved.file}.`, `backup: ${saved.backup || 'none, the file is new'}`, ...list('notes', saved.notes.map(note => typeof note === 'string' ? note : JSON.stringify(note)))];
}

const COMMANDS = { status: commandStatus, search: commandSearch, view: commandView, filters: commandFilters, find: commandFind, check: commandCheck,
  options: commandOptions, synergies: commandSynergies, compare: commandCompare, saves: commandSaves, builds: commandBuilds, save: commandSave };

export function run(argv) {
  const text = { type: 'string' }, flag = { type: 'boolean' };
  const { values, positionals: [command, ...args] } = parseArgs({ args: argv, allowPositionals: true, options: {
    build: text, species: text, origin: text, authority: text, ethics: text, civics: text, traits: text, drop: text, jobs: text, name: text, out: text,
    kind: text, limit: text, find: { type: 'string', multiple: true }, any: flag, blocked: flag, script: flag, help: flag,
  } });
  if (values.help || !command) return USAGE;
  if (!Object.hasOwn(COMMANDS, command)) throw new UsageError(`Unknown command: ${command}.\n\n${USAGE}`);
  return COMMANDS[command](args, values).join('\n');
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  try { console.log(run(process.argv.slice(2))); }
  catch (error) {
    if (!(error instanceof UsageError) && !String(error.code).startsWith('ERR_PARSE_ARGS')) throw error;
    console.error(error.message);
    process.exitCode = 2;
  }
}
