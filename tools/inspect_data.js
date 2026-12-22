#!/usr/bin/env node
'use strict';

import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PLANNER_DIR = path.join(ROOT, 'planner');
const DATA_FILE = path.join(PLANNER_DIR, 'data.js');
const GLOSSARY_FILE = path.join(PLANNER_DIR, 'glossary.js');
const SCRIPTS_FILE = path.join(PLANNER_DIR, 'scripts.js');
const GENERATE_COMMAND = 'flock C:/Users/Magic/AppData/Local/Temp/eac-planner-generate.lock python -X utf8 planner/generate.py --game-root "C:/Program Files (x86)/Steam/steamapps/common/Stellaris"';

const USAGE = `Usage: node tools/inspect_data.js <command> [args] [--json]

Commands:
  entry <id>                             Entry details, requirements, variants and links
  find <text> [--kind <kind>]            Fuzzy name or id search, top 20
  kinds                                  Entry counts by kind
  job <id> --build <preset|file.json>    Economy.calculate and Economy.ledger for one job
  check --build <preset|file.json>       Rules.check conflicts, shortfalls and unknowns
  script <id>                            The entry's raw game script from SCRIPTS
  game <glob> <regex>                    Grep game and playset mod folders in load order

Build presets: machine, organic, hive, megacorp. --json prints stable JSON.`;

const DEFAULT_BUILD = {
  name: '',
  species: '',
  ethics: [],
  authority: '',
  origin: '',
  civics: [],
  jobs: {},
  buildings: {},
  technologies: [],
  traditions: [],
  months: 12,
  climate: 'wet',
  resort: false,
  disabled: [],
};

const PRESETS = {
  machine: {
    name: 'User machine',
    species: 'MACHINE',
    ethics: ['ethic_fanatic_spiritualist', 'ethic_authoritarian', 'ethic_socialism'],
    authority: 'auth_oligarchic',
    origin: 'origin_great_mosaic',
    civics: ['civic_superstitious_beliefs', 'civic_divine_council', 'civic_harmonious_hierarchy', 'civic_machine_cult_machine'],
    technologies: [],
    traditions: [],
    buildings: {},
    jobs: { politician: 100 },
    months: 12,
    climate: 'wet',
    resort: false,
    disabled: [],
  },
  organic: {
    name: 'Automatic',
    species: '',
    ethics: ['ethic_materialist', 'ethic_egalitarian'],
    authority: 'auth_democratic',
    origin: 'origin_default',
    civics: ['civic_technocracy', 'civic_agrarian_idyll', 'civic_civil_education'],
    technologies: [],
    traditions: [],
    buildings: {},
    jobs: {},
    months: 12,
    climate: 'wet',
    resort: false,
    disabled: [],
  },
  hive: {
    name: 'Hive',
    species: 'ART',
    ethics: ['ethic_gestalt_consciousness'],
    authority: 'auth_hive_mind',
    origin: 'origin_progenitor_hive',
    civics: ['civic_hive_ascetic', 'civic_hive_one_mind'],
    technologies: [],
    traditions: [],
    buildings: {},
    jobs: { physicist: 100, biologist: 100, engineer: 100, clerk: 100, entertainer: 100 },
    months: 12,
    climate: 'wet',
    resort: false,
    disabled: [],
  },
  megacorp: {
    name: 'Megacorp',
    species: '',
    ethics: ['ethic_materialist', 'ethic_fanatic_capitalism'],
    authority: 'auth_corporate',
    origin: 'origin_default',
    civics: ['civic_corporate_catalytic_processing', 'civic_corporate_hedonism'],
    technologies: [],
    traditions: [],
    buildings: {},
    jobs: {},
    months: 12,
    climate: 'wet',
    resort: false,
    disabled: [],
  },
};

const COMMANDS = new Set(['entry', 'find', 'kinds', 'job', 'check', 'script', 'game']);
const REQUIRED_VALUES = new Set(['--kind', '--build']);

class CliError extends Error {
  constructor(message, code = 1) {
    super(message);
    this.code = code;
  }
}

function parseArgs(argv) {
  const flags = {};
  const args = [];
  let endOptions = false;
  for (let index = 0; index < argv.length; index++) {
    const token = argv[index];
    if (!endOptions && token === '--') {
      endOptions = true;
      continue;
    }
    if (!endOptions && token === '--json') {
      flags.json = true;
      continue;
    }
    if (!endOptions && (token === '--help' || token === '-h')) {
      flags.help = true;
      continue;
    }
    if (!endOptions && REQUIRED_VALUES.has(token)) {
      const value = argv[++index];
      if (value === undefined) throw new CliError(`${token} needs a value.`, 2);
      flags[token.slice(2)] = value;
      continue;
    }
    if (!endOptions && (token.startsWith('--kind=') || token.startsWith('--build='))) {
      const name = token.slice(2, token.indexOf('='));
      const value = token.slice(token.indexOf('=') + 1);
      if (!value) throw new CliError(`--${name} needs a value.`, 2);
      flags[name] = value;
      continue;
    }
    if (!endOptions && token.startsWith('-') && token !== '-') {
      throw new CliError(`Unknown option: ${token}.`, 2);
    }
    args.push(token);
  }
  return { command: args[0] || '', args: args.slice(1), flags };
}

let loadedData = false;
let loadedGlossary = false;
let loadedRules = null;
let loadedEconomy = null;
let loadedConnections = null;
let connectionsCache = null;

function missingFile(relative, hint) {
  return new CliError(`${relative} is missing.${hint ? `\n${hint}` : ''} Generate the planner data with:\n${GENERATE_COMMAND}`);
}

function loadData() {
  if (!fs.existsSync(DATA_FILE)) throw missingFile('planner/data.js');
  if (!loadedData) {
    require(DATA_FILE);
    loadedData = true;
  }
  if (!loadedGlossary && fs.existsSync(GLOSSARY_FILE)) {
    require(GLOSSARY_FILE);
    loadedGlossary = true;
  }
  return globalThis.DATA;
}

function loadRules() {
  const data = loadData();
  if (!loadedRules) {
    loadedRules = require(path.join(PLANNER_DIR, 'rules.js')).Rules;
  }
  return loadedRules;
}

function loadEconomy() {
  const data = loadData();
  loadRules();
  if (!loadedEconomy) {
    loadedEconomy = require(path.join(PLANNER_DIR, 'economy.js')).Economy;
  }
  return loadedEconomy;
}

function loadConnections(data) {
  loadEconomy();
  if (!loadedConnections) {
    loadedConnections = require(path.join(PLANNER_DIR, 'connections.js')).Connections;
  }
  if (!connectionsCache) {
    connectionsCache = loadedConnections({
      entries: data.entries,
      relations: data.relations,
      categories: data.categories,
      modifierGroups: data.modifierGroups,
    });
  }
  return connectionsCache;
}

function loadScripts() {
  loadData();
  if (!fs.existsSync(SCRIPTS_FILE)) throw missingFile('planner/scripts.js');
  if (!globalThis.SCRIPTS) require(SCRIPTS_FILE);
  return globalThis.SCRIPTS;
}

function numberText(value) {
  if (typeof value !== 'number' || !Number.isFinite(value)) return String(value);
  const rounded = Math.round(value * 1e6) / 1e6;
  return String(Object.is(rounded, -0) ? 0 : rounded);
}

function jsonLine(value) {
  return `${JSON.stringify(value, null, 2)}\n`;
}

function isWrapped(text) {
  if (!text.startsWith('(') || !text.endsWith(')')) return false;
  let depth = 0;
  for (let index = 0; index < text.length; index++) {
    if (text[index] === '(') depth++;
    else if (text[index] === ')' && --depth === 0 && index < text.length - 1) return false;
  }
  return depth === 0;
}

function conditionText(node) {
  if (!node) return '';
  if (node.type === 'leaf') return node.text || '';
  if (node.op === 'if') {
    return (node.branches || []).map((branch, index) => {
      const lead = branch.when ? (index === 0 ? 'if ' : 'else if ') : 'else ';
      const when = branch.when ? `${conditionText(branch.when)} then ` : '';
      return `${lead}${when}${conditionText(branch.then)}`;
    }).filter(Boolean).join('; ');
  }
  const parts = (node.items || []).map(conditionText).filter(Boolean);
  if (!parts.length) return '';
  const join = list => {
    const wrap = text => list.length > 1 && /\b(?:and|or|nor)\b|; /.test(text) && !isWrapped(text) ? `(${text})` : text;
    return list.map(wrap);
  };
  if (node.op === 'and') return join(parts).join(' and ');
  if (node.op === 'or') return join(parts).join(' or ');
  if (node.op === 'nor') return `not (${parts.join(' or ')})`;
  if (node.op === 'not') return `not (${parts.join(' and ')})`;
  return join(parts).join(` ${node.op || 'and'} `);
}

function parseSource(raw) {
  const value = String(raw || '');
  const colon = value.indexOf(':');
  if (colon < 0) return { raw: value, mod: value, file: value, line: null };
  const mod = value.slice(0, colon);
  const rest = value.slice(colon + 1);
  const match = rest.match(/^(.*):(\d+)$/);
  if (match) return { raw: value, mod, file: match[1], line: Number(match[2]) };
  return { raw: value, mod, file: rest, line: null };
}

function requirementSections(entry, build) {
  const rules = loadRules();
  return rules.requirements(entry, build).map(section => ({
    key: section.key,
    text: conditionText(section.tree).trim() || 'always',
  }));
}

function entryVariants(entry, data) {
  const ids = new Set(Array.isArray(entry.variants) ? entry.variants : []);
  for (const other of Object.values(data.entries)) {
    if (other.base === entry.id) ids.add(other.id);
  }
  return [...ids];
}

function entryRelations(id, data) {
  return data.relations
    .filter(relation => [relation.civic, relation.job, relation.variant, relation.via].includes(id))
    .map(relation => ({
      peers: [...new Set([relation.civic, relation.job, relation.variant, relation.via].filter(value => value && value !== id))],
      relation: relation.relation || '',
      detail: relation.detail || '',
      condition: relation.condition || '',
      confidence: relation.confidence || '',
      civic: relation.civic || '',
      job: relation.job || '',
      variant: relation.variant || '',
      via: relation.via || '',
    }))
    .sort((a, b) => {
      const keyA = [a.relation, a.peers.join(','), a.condition, a.detail].join('\0');
      const keyB = [b.relation, b.peers.join(','), b.condition, b.detail].join('\0');
      return keyA < keyB ? -1 : keyA > keyB ? 1 : 0;
    });
}

function entryLinks(id, data) {
  const connections = loadConnections(data);
  const ids = [...(connections.links.get(id) || [])].filter(other => data.entries[other]);
  return ids
    .map(other => ({ id: other, kind: data.entries[other].kind, name: data.entries[other].name }))
    .sort((a, b) => (a.kind < b.kind ? -1 : a.kind > b.kind ? 1 : a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
}

function commandEntry(args, flags) {
  if (args.length !== 1) throw new CliError('Usage: node tools/inspect_data.js entry <id> [--json]', 2);
  const data = loadData();
  const id = args[0];
  const entry = data.entries[id];
  if (!entry) throw new CliError(`Unknown entry: ${id}.\nTry: node tools/inspect_data.js find ${id}`);
  const build = { ...structuredClone(DEFAULT_BUILD) };
  const source = parseSource(entry.source);
  const requirements = requirementSections(entry, build);
  const variants = entryVariants(entry, data);
  const relations = entryRelations(id, data);
  const links = entryLinks(id, data);
  const result = {
    id: entry.id,
    kind: entry.kind,
    name: entry.name,
    icon: entry.icon || '',
    base: entry.base || null,
    source,
    requirements,
    effects: entry.effects || '',
    variants,
    relations,
    links,
  };
  if (flags.json) return { stdout: jsonLine(result) };
  const lines = [
    `id: ${entry.id}`,
    `kind: ${entry.kind}`,
    `name: ${entry.name}`,
  ];
  if (entry.base) lines.push(`base: ${entry.base}${data.entries[entry.base] ? ` (${data.entries[entry.base].name})` : ''}`);
  lines.push(`icon: ${entry.icon || '(none)'}`);
  lines.push(`source mod: ${source.mod || '(unknown)'}`);
  lines.push(`source file: ${source.file}${source.line === null ? '' : `:${source.line}`}`);
  lines.push('requirements:');
  if (requirements.length) {
    for (const requirement of requirements) lines.push(`  ${requirement.key}: ${requirement.text}`);
  } else {
    lines.push('  (none)');
  }
  lines.push('effects:');
  const effectLines = String(entry.effects || '').split(/\r?\n/).map(line => line.trimEnd()).filter(line => line.trim());
  if (effectLines.length) {
    for (const line of effectLines) lines.push(`  ${line}`);
  } else {
    lines.push('  (none)');
  }
  lines.push(`variants${variants.length ? ` (${variants.length})` : ''}:`);
  if (variants.length) {
    for (const variantId of variants) {
      const variant = data.entries[variantId];
      lines.push(`  ${variantId}${variant ? ` (${variant.name})` : ''}`);
    }
  } else {
    lines.push('  (none)');
  }
  lines.push(`relations${relations.length ? ` (${relations.length})` : ''}:`);
  if (relations.length) {
    for (const relation of relations) {
      const target = relation.job || relation.via || relation.variant || '?';
      const extras = [];
      if (relation.job && relation.variant) extras.push(relation.variant);
      if (relation.via && relation.via !== relation.job) extras.push(`via ${relation.via}`);
      const arrow = `${relation.civic || '?'} -> ${target}${extras.length ? ` (${extras.join(', ')})` : ''}`;
      const detail = relation.detail ? ` ${relation.detail}` : '';
      const condition = relation.condition
        ? ` ${isWrapped(relation.condition) ? relation.condition : `(${relation.condition})`}`
        : '';
      lines.push(`  ${arrow} [${relation.relation}]${detail}${condition}`);
    }
  } else {
    lines.push('  (none)');
  }
  lines.push(`linked${links.length ? ` (${links.length})` : ''}:`);
  if (links.length) {
    const groups = new Map();
    for (const link of links) {
      if (!groups.has(link.kind)) groups.set(link.kind, []);
      groups.get(link.kind).push(link.id);
    }
    for (const kind of [...groups.keys()].sort()) {
      lines.push(`  ${kind}: ${groups.get(kind).join(', ')}`);
    }
  } else {
    lines.push('  (none)');
  }
  return { stdout: `${lines.join('\n')}\n` };
}

function normalizeText(value) {
  return String(value || '').toLowerCase().replace(/\s+/g, ' ').trim();
}

function subsequenceScore(text, query) {
  if (query.length < 2 || query.length > text.length) return 0;
  if (text.length > query.length * 3 + 8) return 0;
  let position = 0;
  let gaps = 0;
  for (const char of query) {
    const next = text.indexOf(char, position);
    if (next < 0) return 0;
    gaps += next - position;
    position = next + 1;
  }
  return Math.max(0, 200 - Math.min(150, gaps * 2) - Math.min(40, text.length - query.length));
}

function directScore(text, query, idWeight) {
  if (!text || !query) return 0;
  if (text === query) return idWeight ? 2000 : 1800;
  if (text.startsWith(query)) return (idWeight ? 900 : 800) - Math.min(100, text.length - query.length);
  const at = text.indexOf(query);
  if (at >= 0) return (idWeight ? 600 : 520) - Math.min(100, at) - Math.min(100, text.length - query.length);
  const words = text.split(/[^a-z0-9]+/).filter(Boolean);
  if (words.some(word => word.startsWith(query))) return 450 - Math.min(100, text.length - query.length);
  return subsequenceScore(text, query);
}

function entryScore(entry, rawQuery) {
  const query = normalizeText(rawQuery);
  if (!query) return 0;
  const id = normalizeText(entry.id);
  const idSpaced = id.replaceAll('_', ' ');
  const name = normalizeText(entry.name);
  const score = Math.max(
    directScore(id, query, true),
    directScore(idSpaced, query, false),
    directScore(name, query, false),
  );
  if (score) return score;
  const tokens = query.split(' ').filter(Boolean);
  if (tokens.length > 1) {
    const combined = `${idSpaced} ${name}`;
    if (tokens.every(token => directScore(combined, token, false) > 0)) return 300 + tokens.length;
  }
  return 0;
}

function commandFind(args, flags) {
  if (!args.length) throw new CliError('Usage: node tools/inspect_data.js find <text> [--kind <kind>] [--json]', 2);
  const data = loadData();
  const query = args.join(' ');
  const kind = flags.kind || '';
  if (kind) {
    const kinds = new Set(Object.values(data.entries).map(entry => entry.kind));
    if (!kinds.has(kind)) throw new CliError(`Unknown kind: ${kind}.\nKnown kinds: ${[...kinds].sort().join(', ')}`, 2);
  }
  const matches = [];
  for (const entry of Object.values(data.entries)) {
    if (kind && entry.kind !== kind) continue;
    const score = entryScore(entry, query);
    if (!score) continue;
    matches.push({ id: entry.id, kind: entry.kind, name: entry.name, score });
  }
  matches.sort((a, b) => b.score - a.score || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
  const top = matches.slice(0, 20);
  if (flags.json) return { stdout: jsonLine(top) };
  if (!top.length) return { stdout: `No entries match "${query}"${kind ? ` in kind ${kind}` : ''}.\n` };
  const kindWidth = Math.max(...top.map(match => match.kind.length));
  const idWidth = Math.max(...top.map(match => match.id.length));
  const lines = top.map(match => `${match.kind.padEnd(kindWidth)}  ${match.id.padEnd(idWidth)}  ${match.name}`);
  return { stdout: `${lines.join('\n')}\n` };
}

function commandKinds(args, flags) {
  if (args.length) throw new CliError('Usage: node tools/inspect_data.js kinds [--json]', 2);
  const data = loadData();
  const counts = new Map();
  for (const entry of Object.values(data.entries)) {
    counts.set(entry.kind, (counts.get(entry.kind) || 0) + 1);
  }
  const kinds = [...counts.keys()].sort();
  const result = {};
  for (const kind of kinds) result[kind] = counts.get(kind);
  if (flags.json) return { stdout: jsonLine(result) };
  const width = Math.max(...kinds.map(kind => kind.length));
  const lines = kinds.map(kind => `${kind.padEnd(width)}  ${counts.get(kind)}`);
  lines.push(`${'total'.padEnd(width)}  ${Object.values(data.entries).length}`);
  return { stdout: `${lines.join('\n')}\n` };
}

function normalizeBuild(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) throw new CliError('A build must be a JSON object.');
  const build = { ...structuredClone(DEFAULT_BUILD) };
  for (const key of Object.keys(DEFAULT_BUILD)) {
    if (raw[key] !== undefined && raw[key] !== null) build[key] = raw[key];
  }
  for (const key of ['ethics', 'civics', 'technologies', 'traditions', 'disabled']) {
    if (!Array.isArray(build[key])) throw new CliError(`Build field "${key}" must be an array.`);
    build[key] = [...build[key]];
  }
  for (const key of ['jobs', 'buildings']) {
    if (typeof build[key] !== 'object' || Array.isArray(build[key])) throw new CliError(`Build field "${key}" must be an object.`);
    build[key] = { ...build[key] };
  }
  for (const key of ['name', 'species', 'authority', 'origin']) {
    if (typeof build[key] !== 'string') throw new CliError(`Build field "${key}" must be a string.`);
  }
  return build;
}

function resolveBuild(spec, options = {}) {
  if (spec && Object.hasOwn(PRESETS, spec)) {
    return { build: normalizeBuild(structuredClone(PRESETS[spec])), label: spec, source: 'preset' };
  }
  if (!spec) throw new CliError('--build needs a preset or a JSON file.');
  const file = path.resolve(options.cwd || process.cwd(), spec);
  if (!fs.existsSync(file)) {
    throw new CliError(`Unknown build "${spec}". Use a preset (${Object.keys(PRESETS).join(', ')}) or a JSON file.`);
  }
  let text;
  try {
    text = fs.readFileSync(file, 'utf8');
  } catch (error) {
    throw new CliError(`Cannot read build file ${file}: ${error.message}`);
  }
  text = text.replace(/^\uFEFF/, '');
  let parsed;
  try {
    parsed = JSON.parse(text);
  } catch (error) {
    throw new CliError(`Build file ${file} is not valid JSON: ${error.message}`);
  }
  const raw = parsed && typeof parsed === 'object' && !Array.isArray(parsed) && parsed.build && typeof parsed.build === 'object'
    ? parsed.build
    : parsed;
  return { build: normalizeBuild(raw), label: spec, source: file };
}

function cleanResourceLines(lines) {
  return (lines || []).map(line => {
    const { trigger, ...rest } = line;
    return rest;
  });
}

function cleanStats(stats) {
  return (stats || []).map(stat => ({
    key: stat.key,
    total: stat.total,
    lines: (stat.lines || []).map(line => ({
      status: line.status,
      condition: line.condition || '',
      sourceId: line.sourceId || '',
      value: line.value,
    })),
  }));
}

function cleanSide(side) {
  return {
    resources: (side.resources || []).map(group => ({
      resource: group.resource,
      total: group.total,
      rows: (group.rows || []).map(row => ({
        resource: row.resource,
        side: row.side,
        net: row.net,
        lines: cleanResourceLines(row.lines),
      })),
    })),
    stats: cleanStats(side.stats),
  };
}

function formatResourceLine(line) {
  const sign = typeof line.delta === 'number' && line.delta >= 0 ? '+' : '';
  const label = line.name && line.name !== line.kind ? ` ${line.name}` : '';
  const id = line.id && line.id !== line.name ? ` [${line.id}]` : '';
  const rate = line.rate === undefined ? '' : ` rate ${numberText(line.rate)}`;
  return `${sign}${numberText(line.delta)} ${line.kind || 'line'}${label}${id}${rate}`;
}

function formatStatLine(line) {
  const mark = line.status === true ? '+' : line.status === false ? '-' : '?';
  const condition = line.condition ? ` ${line.condition}` : '';
  const source = line.sourceId ? ` [${line.sourceId}]` : '';
  return `${mark} ${numberText(line.value)}${condition}${source}`;
}

function formatSide(title, side) {
  const resources = side.resources || [];
  const stats = side.stats || [];
  if (!resources.length && !stats.length) return [`${title}: (none)`];
  const lines = [`${title}:`];
  if (resources.length) {
    lines.push('  resources:');
    for (const group of resources) {
      lines.push(`    ${group.resource}: ${numberText(group.total)}`);
      for (const row of group.rows || []) {
        for (const line of row.lines || []) lines.push(`      ${formatResourceLine(line)}`);
      }
    }
  }
  if (stats.length) {
    lines.push('  stats:');
    for (const stat of stats) {
      lines.push(`    ${stat.key}: ${numberText(stat.total)}`);
      for (const line of stat.lines || []) lines.push(`      ${formatStatLine(line)}`);
    }
  }
  return lines;
}

function formatStats(title, stats) {
  if (!stats.length) return [`${title}: (none)`];
  const lines = [`${title}:`];
  for (const stat of stats) {
    lines.push(`  ${stat.key}: ${numberText(stat.total)}`);
    for (const line of stat.lines || []) lines.push(`    ${formatStatLine(line)}`);
  }
  return lines;
}

function commandJob(args, flags, options) {
  if (args.length !== 1) throw new CliError('Usage: node tools/inspect_data.js job <id> --build <preset|file.json> [--json]', 2);
  if (!flags.build) throw new CliError('job needs --build <preset|file.json>.', 2);
  const data = loadData();
  const economy = loadEconomy();
  const { build, label, source } = resolveBuild(flags.build, options);
  const requested = args[0];
  const entry = data.entries[requested];
  if (!entry) throw new CliError(`Unknown job: ${requested}.`);
  let jobKey = requested;
  if (entry.kind === 'variant' && entry.base) jobKey = entry.base;
  else if (entry.kind !== 'job') throw new CliError(`Not a job: ${requested} is a ${entry.kind}.`);
  let effective = build;
  let defaulted = false;
  let result = economy.calculate(effective);
  let row = economy.rowFor(result, requested) || economy.rowFor(result, jobKey);
  if (!row) {
    const count = Number(data.limits?.popUnit) || 100;
    effective = { ...build, jobs: { ...build.jobs, [jobKey]: count } };
    result = economy.calculate(effective);
    row = economy.rowFor(result, requested) || economy.rowFor(result, jobKey);
    defaulted = true;
  }
  if (!row) throw new CliError(`No job row for "${requested}" in the ${label} build.`);
  const ledger = economy.ledger(row, effective);
  const resultJson = {
    build: label,
    buildSource: source,
    defaultPops: defaulted,
    job: {
      id: row.id,
      variant: row.variant || '',
      variantReason: row.variantReason || '',
      pops: row.pops,
      aliases: row.aliases || {},
      resolvedFrom: row.resolvedFrom || [],
      net: row.net || {},
      local: row.local || [],
      conditional: row.conditional || [],
      notes: row.notes || [],
    },
    ledger: {
      hasOutput: ledger.hasOutput,
      produces: cleanSide(ledger.produces),
      upkeep: cleanSide(ledger.upkeep),
      planet: cleanStats(ledger.planet),
    },
  };
  if (flags.json) return { stdout: jsonLine(resultJson) };
  const lines = [
    `build: ${label}`,
    `job: ${row.id}${row.variant ? ` (variant ${row.variant})` : ''}`,
    `pops: ${numberText(row.pops)}${defaulted ? ' (defaulted to one pop unit)' : ''}`,
  ];
  if (row.variantReason) lines.push(`variant reason: ${row.variantReason}`);
  lines.push('net:');
  const netEntries = Object.entries(row.net || {});
  if (netEntries.length) {
    for (const [resource, value] of netEntries) lines.push(`  ${resource}: ${numberText(value)}`);
  } else {
    lines.push('  (none)');
  }
  const aliases = Object.entries(row.aliases || {});
  if (aliases.length) lines.push(`aliases: ${aliases.map(([id, count]) => `${id}=${numberText(count)}`).join(', ')}`);
  if (row.resolvedFrom?.length) lines.push(`resolved from: ${row.resolvedFrom.join(', ')}`);
  lines.push(...formatSide('produces', ledger.produces));
  lines.push(...formatSide('upkeep', ledger.upkeep));
  lines.push(...formatStats('planet', ledger.planet));
  lines.push(`has output: ${ledger.hasOutput ? 'yes' : 'no'}`);
  if (row.notes?.length) {
    lines.push(`notes (${row.notes.length}):`);
    for (const note of row.notes) lines.push(`  - ${note}`);
  }
  return { stdout: `${lines.join('\n')}\n` };
}

function commandCheck(args, flags, options) {
  if (args.length) throw new CliError('Usage: node tools/inspect_data.js check --build <preset|file.json> [--json]', 2);
  if (!flags.build) throw new CliError('check needs --build <preset|file.json>.', 2);
  const data = loadData();
  const rules = loadRules();
  const { build, label, source } = resolveBuild(flags.build, options);
  const check = rules.check(build);
  const ethicsShortfall = check.ethicsNeeded > 0 || check.ethicsText;
  let civicsShortfall = '';
  if (check.slotsFull) {
    civicsShortfall = check.errors.find(text => text.startsWith('Civics cost ')) ||
      `Civics cost ${check.civicPoints} points. The limit is ${check.civicLimit}.`;
  }
  const shortfalls = [];
  if (ethicsShortfall) {
    shortfalls.push({
      kind: 'ethics',
      needed: check.ethicsNeeded,
      points: check.points,
      minimum: data.limits.minEthics ?? 0,
      limit: data.limits.ethics ?? null,
      text: check.ethicsText,
    });
  }
  if (civicsShortfall) {
    shortfalls.push({
      kind: 'civics',
      points: check.civicPoints,
      limit: check.civicLimit,
      text: civicsShortfall,
    });
  }
  const conflicts = check.errors.filter(text => text !== check.ethicsText && text !== civicsShortfall);
  const unknown = [...check.unknown];
  const result = {
    build: label,
    buildSource: source,
    conflicts,
    shortfalls,
    unknowns: unknown,
    errors: [...check.errors],
    blocking: [...check.blocking],
    points: check.points,
    ethicsLimit: data.limits.ethics ?? null,
    minimumEthics: data.limits.minEthics ?? 0,
    ethicsNeeded: check.ethicsNeeded,
    ethicsText: check.ethicsText,
    civicPoints: check.civicPoints,
    civicLimit: check.civicLimit,
    slotsFull: check.slotsFull,
  };
  if (flags.json) return { stdout: jsonLine(result) };
  const lines = [
    `build: ${label}`,
    `ethics points: ${numberText(check.points)} (minimum ${numberText(data.limits.minEthics ?? 0)}, maximum ${numberText(data.limits.ethics ?? 0)})`,
    `civic points: ${numberText(check.civicPoints)}/${numberText(check.civicLimit)}`,
  ];
  ofLines(lines, 'conflicts', conflicts, text => `  - ${text}`);
  ofLines(lines, 'shortfalls', shortfalls.map(item => `${item.kind}: ${item.text}`), text => `  - ${text}`);
  ofLines(lines, 'unknowns', unknown, text => `  - ${text}`);
  return { stdout: `${lines.join('\n')}\n` };
}

function ofLines(lines, title, items, format) {
  if (!items.length) {
    lines.push(`${title} (0): none`);
    return;
  }
  lines.push(`${title} (${items.length}):`);
  for (const item of items) lines.push(format(item));
}

function formatScriptRows(rows, indent = '') {
  const lines = [];
  for (const row of Array.isArray(rows) ? rows : []) {
    if (!Array.isArray(row) || row.length < 3) {
      lines.push(`${indent}${JSON.stringify(row)}`);
      continue;
    }
    const [key, op, value] = row;
    if (Array.isArray(value)) {
      if (!value.length) {
        lines.push(`${indent}${key} ${op} {}`);
      } else {
        lines.push(`${indent}${key} ${op} {`);
        lines.push(...formatScriptRows(value, `${indent}  `));
        lines.push(`${indent}}`);
      }
    } else {
      lines.push(`${indent}${key} ${op} ${value === null ? 'null' : value}`);
    }
  }
  return lines;
}

function commandScript(args, flags) {
  if (args.length !== 1) throw new CliError('Usage: node tools/inspect_data.js script <id> [--json]', 2);
  const data = loadData();
  const scripts = loadScripts();
  const id = args[0];
  if (!data.entries[id]) throw new CliError(`Unknown entry: ${id}.`);
  const script = scripts[id];
  if (script === undefined) throw new CliError(`No script for ${id}.`);
  if (flags.json) return { stdout: jsonLine(script) };
  const lines = formatScriptRows(script);
  return { stdout: `${lines.join('\n')}\n` };
}

function gameRoot() {
  const configured = process.env.STELLARIS_GAME_ROOT;
  const candidates = [
    configured,
    'C:/Program Files (x86)/Steam/steamapps/common/Stellaris',
    'C:/Program Files/Steam/steamapps/common/Stellaris',
  ].filter(Boolean);
  for (const candidate of candidates) {
    const resolved = path.resolve(candidate);
    if (fs.existsSync(path.join(resolved, 'common', 'pop_jobs'))) return resolved;
  }
  throw new CliError('Stellaris game folder not found. Set STELLARIS_GAME_ROOT.');
}

function readPlayset() {
  const helper = [
    'import json, sys',
    'sys.path.insert(0, sys.argv[1])',
    'from eac_wiki.playset import read_playset',
    'print(json.dumps([{"name": m.name, "path": str(m.path)} for m in read_playset()]))',
  ].join('\n');
  let lastError = null;
  for (const python of ['python', 'python3']) {
    const result = spawnSync(python, ['-X', 'utf8', '-c', helper, path.join(ROOT, 'tools', 'wiki_generator')], {
      encoding: 'utf8',
      maxBuffer: 4 * 1024 * 1024,
    });
    if (result.error) {
      lastError = result.error;
      continue;
    }
    if (result.status !== 0) {
      throw new CliError(`Cannot read the playset: ${(result.stderr || '').trim() || `python exited with ${result.status}`}`);
    }
    try {
      return JSON.parse(result.stdout.trim());
    } catch (error) {
      throw new CliError(`Cannot parse the playset list: ${error.message}`);
    }
  }
  throw new CliError(`Cannot run Python to read the playset: ${lastError ? lastError.message : 'python not found'}`);
}

function normalizeRelative(file) {
  return file.split(/[\\/]+/).join('/');
}

function commandGame(args, flags) {
  if (args.length !== 2) throw new CliError('Usage: node tools/inspect_data.js game <glob> <regex> [--json]', 2);
  const [globPattern, pattern] = args;
  let regex;
  try {
    regex = new RegExp(pattern);
  } catch (error) {
    throw new CliError(`Invalid regex: ${error.message}`, 2);
  }
  const layers = [{ label: 'vanilla', root: gameRoot() }];
  for (const mod of readPlayset()) layers.push({ label: mod.name, root: mod.path });
  const matches = [];
  const warnings = [];
  for (const layer of layers) {
    if (!layer.root || !fs.existsSync(layer.root)) {
      warnings.push(`Skipping missing folder for ${layer.label}: ${layer.root}`);
      continue;
    }
    let paths;
    try {
      paths = fs.globSync(normalizeRelative(globPattern), { cwd: layer.root });
    } catch (error) {
      throw new CliError(`Invalid glob: ${error.message}`, 2);
    }
    const files = paths
      .map(found => {
        const full = path.resolve(layer.root, found);
        return { full, relative: normalizeRelative(path.relative(layer.root, full)) };
      })
      .filter(file => {
        try {
          return fs.statSync(file.full).isFile();
        } catch {
          return false;
        }
      })
      .sort((a, b) => (a.relative < b.relative ? -1 : a.relative > b.relative ? 1 : 0));
    for (const file of files) {
      let text;
      try {
        text = fs.readFileSync(file.full, 'utf8');
      } catch (error) {
        warnings.push(`Cannot read ${layer.label}:${file.relative}: ${error.message}`);
        continue;
      }
      const lines = text.split(/\r?\n/);
      if (lines.length && lines[lines.length - 1] === '') lines.pop();
      for (let index = 0; index < lines.length; index++) {
        if (regex.test(lines[index])) {
          matches.push({ mod: layer.label, path: file.relative, line: index + 1, text: lines[index] });
        }
      }
    }
  }
  const stderr = warnings.length ? `${warnings.join('\n')}\n` : '';
  if (flags.json) return { stdout: jsonLine(matches), stderr };
  const lines = matches.map(match => `${match.mod}:${match.path}:${match.line}:${match.text}`);
  return { stdout: lines.length ? `${lines.join('\n')}\n` : '', stderr };
}

const handlers = {
  entry: commandEntry,
  find: commandFind,
  kinds: commandKinds,
  job: commandJob,
  check: commandCheck,
  script: commandScript,
  game: commandGame,
};

function run(argv, options = {}) {
  let parsed;
  try {
    parsed = parseArgs(argv);
  } catch (error) {
    if (error instanceof CliError) return { code: error.code, stdout: '', stderr: `${error.message}\n` };
    throw error;
  }
  if (parsed.flags.help || parsed.command === 'help') return { code: 0, stdout: `${USAGE}\n`, stderr: '' };
  if (!parsed.command) return { code: 2, stdout: '', stderr: `Missing command.\n${USAGE}\n` };
  if (!COMMANDS.has(parsed.command)) {
    return { code: 2, stdout: '', stderr: `Unknown command: ${parsed.command}.\n${USAGE}\n` };
  }
  try {
    const result = handlers[parsed.command](parsed.args, parsed.flags, options);
    return { code: 0, stdout: result.stdout || '', stderr: result.stderr || '' };
  } catch (error) {
    if (error instanceof CliError) return { code: error.code, stdout: '', stderr: `${error.message}\n` };
    return { code: 1, stdout: '', stderr: `${error.stack || error}\n` };
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const result = run(process.argv.slice(2));
  if (result.stdout) process.stdout.write(result.stdout);
  if (result.stderr) process.stderr.write(result.stderr);
  process.exitCode = result.code;
}

export { parseArgs, run };
