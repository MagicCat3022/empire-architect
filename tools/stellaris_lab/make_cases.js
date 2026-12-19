'use strict';

// Generate per-case Stellaris effect files (lab_case_<id>.txt) from cases/*.json.
// Every pick is checked against planner DATA/Rules and every effect/trigger key used
// in the generated script is checked against the game's script_documentation and the
// lab mod definitions before a file is written.

const fs = require('node:fs');
const path = require('node:path');

const REPO = path.resolve(__dirname, '..', '..');
const LAB_ROOT = 'C:/Users/Magic/AppData/Local/eac-stellaris-lab/sandbox';
const DEFAULT_DOC_CANDIDATES = [
  path.join(LAB_ROOT, 'out', 'logs', 'script_documentation'),
  path.join(LAB_ROOT, 'logs', 'script_documentation'),
];

function loadPlanner() {
  const root = path.join(REPO, 'planner');
  for (const file of ['data.js', 'glossary.js', 'rules.js', 'economy.js', 'connections.js', 'views.js', 'governments.js']) {
    require(path.join(root, file));
  }
  return { DATA: globalThis.DATA, Rules: globalThis.Rules, Views: globalThis.Views, Economy: globalThis.Economy, Governments: globalThis.Governments };
}

function docNames(file) {
  const names = new Set();
  const text = fs.readFileSync(file, 'utf8');
  for (const line of text.split(/\r?\n/)) {
    const match = /^([a-z_][a-z0-9_]*)\s+(?:-|=)/.exec(line);
    if (match) names.add(match[1]);
  }
  return names;
}

function findScriptDocs(explicit) {
  const candidates = explicit ? [explicit] : [process.env.EAC_SCRIPT_DOCS, ...DEFAULT_DOC_CANDIDATES].filter(Boolean);
  if (!explicit) {
    const history = path.join(LAB_ROOT, 'history');
    if (fs.existsSync(history)) {
      const dirs = fs.readdirSync(history).sort().reverse();
      for (const name of dirs) candidates.push(path.join(history, name, 'out', 'logs', 'script_documentation'));
    }
  }
  for (const dir of candidates) {
    if (dir && fs.existsSync(path.join(dir, 'effects.log')) && fs.existsSync(path.join(dir, 'triggers.log'))) return dir;
  }
  return null;
}

function modEffectNames() {
  const names = new Set();
  const files = [
    path.join(__dirname, 'mod', 'common', 'scripted_effects', 'eac_lab_static.txt'),
    path.join(__dirname, 'mod', 'common', 'scripted_effects', 'eac_lab_planet_probes.txt'),
    path.join(__dirname, 'run_lab.py'),
  ];
  for (const file of files) {
    if (!fs.existsSync(file)) continue;
    const text = fs.readFileSync(file, 'utf8');
    for (const match of text.matchAll(/\b(eac_lab_[a-z0-9_]+)\s*=\s*(?:\{|")/g)) names.add(match[1]);
    for (const match of text.matchAll(/\b(eac_lab_[a-z0-9_]+)\b/g)) {
      // run_lab.py builds some names as string literals such as "eac_lab_log_dlc_checks = {"
      if (/^eac_lab_log_/.test(match[1])) names.add(match[1]);
    }
  }
  // Definitions produced by run_lab.py's generated_script.
  for (const name of ['eac_lab_log_swap_probes', 'eac_lab_log_dlc_checks', 'eac_lab_log_ascension_checks', 'eac_lab_log_planet_jobs', 'eac_lab_log_country_jobs']) {
    names.add(name);
  }
  return names;
}

function dlcGatesOfValue(value, DATA, found = new Map(), visited = new Set()) {
  if (Array.isArray(value)) {
    for (let i = 0; i < value.length; i++) {
      const token = value[i];
      if (typeof token === 'string' && (token === 'host_has_dlc' || token === 'has_dlc')) {
        const dlc = value[i + 2];
        if (typeof dlc === 'string' && dlc) found.set(`${token}:${dlc}`, { trigger: token, dlc });
      }
      if (typeof token === 'string' && DATA.triggers && Object.hasOwn(DATA.triggers, token) && !visited.has(token)) {
        visited.add(token);
        dlcGatesOfValue(DATA.triggers[token], DATA, found, visited);
      }
      dlcGatesOfValue(token, DATA, found, visited);
    }
    return found;
  }
  if (value && typeof value === 'object') {
    for (const item of Object.values(value)) dlcGatesOfValue(item, DATA, found, visited);
  }
  return found;
}

function collectDlcGates(entry, DATA) {
  const gates = new Map();
  if (!entry) return [];
  for (const row of entry.script || []) {
    const key = row?.[0];
    if (!['playable', 'potential', 'possible', 'allow', 'trigger'].includes(key)) continue;
    const value = row[2];
    const text = JSON.stringify(value);
    if (!text || !/dlc/i.test(text)) continue;
    dlcGatesOfValue(value, DATA, gates);
    // Also catch direct gate token names in case the trigger table does not expand them.
    for (const match of text.matchAll(/"([a-z0-9_]*dlc[a-z0-9_]*)"/g)) {
      const wrapper = match[1];
      if (wrapper === 'yes' || wrapper === 'no') continue;
      if (DATA.triggers && Object.hasOwn(DATA.triggers, wrapper)) {
        const expanded = dlcGatesOfValue([wrapper], DATA, new Map());
        for (const gate of expanded.values()) gates.set(`${gate.trigger}:${gate.dlc}`, gate);
      }
    }
  }
  return [...gates.values()];
}

function gateLabel(gate) {
  return `${gate.trigger}=${gate.dlc}`;
}

function buildFromCase(caseDef) {
  const b = caseDef.build || {};
  return {
    name: 'Syn',
    species: 'MACHINE',
    ethics: [...(b.ethics || [])],
    authority: b.authority || '',
    origin: b.origin || '',
    civics: [...(b.civics || [])],
    jobs: {},
    buildings: {},
    technologies: [],
    traditions: [],
    months: 12,
    climate: 'wet',
    resort: false,
    disabled: [],
  };
}

function validatePlanet(planet, DATA, id) {
  const errors = [];
  const warnings = [];
  if (planet === undefined || planet === null) return { errors, warnings };
  if (typeof planet !== 'object' || Array.isArray(planet)) {
    errors.push(`${id}: planet must be an object`);
    return { errors, warnings };
  }
  const positiveInt = value => Number.isInteger(value) && value > 0;
  const countMap = (value, field, kind) => {
    if (value === undefined) return;
    if (!value || typeof value !== 'object' || Array.isArray(value)) {
      errors.push(`${id}: planet.${field} must be an object of id -> count`);
      return;
    }
    for (const [key, count] of Object.entries(value)) {
      if (!positiveInt(count)) errors.push(`${id}: planet.${field}.${key} must be a positive integer`);
      if (kind && (!DATA.entries[key] || DATA.entries[key].kind !== kind)) {
        errors.push(`${id}: planet.${field}.${key} is not a planner ${kind} entry`);
      }
    }
  };
  if (planet.class !== undefined && (typeof planet.class !== 'string' || !planet.class)) errors.push(`${id}: planet.class must be a non-empty string`);
  if (planet.size !== undefined && !positiveInt(planet.size)) errors.push(`${id}: planet.size must be a positive integer`);
  if (planet.designation !== undefined && (typeof planet.designation !== 'string' || !planet.designation)) errors.push(`${id}: planet.designation must be a non-empty string`);
  for (const field of ['deposits', 'modifiers']) {
    if (planet[field] === undefined) continue;
    if (!Array.isArray(planet[field]) || planet[field].some(item => typeof item !== 'string' || !item)) {
      errors.push(`${id}: planet.${field} must be an array of non-empty strings`);
    }
  }
  countMap(planet.districts, 'districts', null);
  countMap(planet.buildings, 'buildings', 'building');
  countMap(planet.jobs, 'jobs', 'job');
  if (planet.popGroups !== undefined) {
    if (!Array.isArray(planet.popGroups)) errors.push(`${id}: planet.popGroups must be an array`);
    else {
      for (const item of planet.popGroups) {
        const size = typeof item === 'number' ? item : item && typeof item === 'object' ? (item.size ?? item.pops ?? item.count) : null;
        if (!positiveInt(size)) errors.push(`${id}: planet.popGroups entries must be positive numbers or objects with size`);
      }
    }
  }
  if (planet.pops !== undefined && !(typeof planet.pops === 'number' && Number.isFinite(planet.pops) && planet.pops >= 0)) {
    errors.push(`${id}: planet.pops must be a non-negative number`);
  }
  if (planet.popGroups !== undefined && planet.pops !== undefined) {
    warnings.push(`${id}: compare_planet adds planet.pops to the popGroups total; omit pops or popGroups when both describe the same pops`);
  }
  return { errors, warnings };
}

function validateCase(caseDef, planner, docs, modEffects) {
  const { DATA, Rules } = planner;
  const errors = [];
  const warnings = [];
  const id = caseDef?.id;
  if (!id || !/^[a-z0-9_]+$/.test(id)) errors.push(`invalid case id: ${id}`);
  const b = caseDef?.build || {};
  const kinds = { origin: 'origin', authority: 'authority', ethic: 'ethic', civic: 'civic' };
  const checkPick = (kind, value) => {
    if (!value) {
      errors.push(`${id}: missing ${kind}`);
      return null;
    }
    const entry = DATA.entries[value];
    if (!entry || entry.kind !== kinds[kind]) {
      errors.push(`${id}: ${value} is not a planner ${kind} entry`);
      return null;
    }
    return entry;
  };
  if (b.authority) checkPick('authority', b.authority);
  if (b.origin) checkPick('origin', b.origin);
  for (const value of b.ethics || []) checkPick('ethic', value);
  for (const value of b.civics || []) checkPick('civic', value);
  const build = buildFromCase(caseDef);
  const check = Rules.check(build);
  for (const message of check.errors) errors.push(`${id}: ${message}`);
  for (const message of check.unknown || []) {
    if (/DLC/i.test(message)) warnings.push(`${id}: ${message}`);
    else if (!/Machine species requires/.test(message)) errors.push(`${id}: unresolved rule: ${message}`);
  }

  const picks = [];
  const addPick = (kind, value) => {
    const entry = DATA.entries[value];
    const gates = entry ? collectDlcGates(entry, DATA) : [];
    const sections = entry ? Rules.requirements(entry, build) : [];
    for (const section of sections) {
      if (!['potential', 'possible', 'playable', 'allow'].includes(section.key)) continue;
      if (section.ok === false) errors.push(`${id}: ${value} ${section.key} is false for this build`);
    }
    picks.push({ kind, id: value, dlcGates: gates, sections: sections.filter(s => ['potential', 'possible', 'playable', 'allow'].includes(s.key)).map(s => ({ key: s.key, ok: s.ok })) });
  };
  addPick('origin', b.origin);
  addPick('authority', b.authority);
  for (const value of b.ethics || []) addPick('ethic', value);
  for (const value of b.civics || []) addPick('civic', value);

  const planetValidation = validatePlanet(caseDef.planet, DATA, id);
  errors.push(...planetValidation.errors);
  warnings.push(...planetValidation.warnings);

  // Validate every raw effect/trigger key that the generated script uses.
  const usedEffects = [
    'every_country', 'is_ai', 'eac_lab_reset_state', 'eac_lab_clear_civics', 'log', 'save_event_target_as',
    'set_origin', 'clear_ethos', 'country_add_ethic', 'change_government', 'has_origin', 'set_country_flag',
    'NOT', 'has_authority', 'has_ethic', 'has_civic',
    'every_owned_planet', 'every_owned_pop_group',
    'export_trigger_value_to_variable', 'eac_lab_log_dlc_checks', 'eac_lab_log_ascension_checks',
    'eac_lab_log_country_jobs', 'eac_lab_log_swap_probes', 'eac_lab_log_planet_jobs',
    'eac_lab_log_country_resources', 'if', 'limit',
    'eac_lab_planet_reset', 'eac_lab_planet_set_class', 'eac_lab_planet_set_size',
    'eac_lab_planet_set_designation', 'eac_lab_planet_add_deposit', 'eac_lab_planet_add_modifier',
    'eac_lab_planet_add_district', 'eac_lab_planet_add_building', 'eac_lab_planet_add_pop_group',
    'eac_lab_log_planet_probe',
  ];
  const triggerKeys = new Set(['is_ai', 'has_origin', 'has_authority', 'has_ethic', 'has_civic', 'NOT', 'if', 'limit']);
  for (const key of usedEffects) {
    if (modEffects.has(key)) continue;
    if (triggerKeys.has(key)) {
      if (!docs.triggers.has(key) && key !== 'if' && key !== 'limit' && key !== 'NOT') errors.push(`${id}: trigger ${key} missing from script_documentation`);
      continue;
    }
    if (!docs.effects.has(key)) errors.push(`${id}: effect ${key} missing from script_documentation or lab mod definitions`);
  }
  for (const key of ['is_ai', 'has_origin', 'has_authority', 'has_ethic', 'has_civic']) {
    if (!docs.triggers.has(key)) errors.push(`${id}: trigger ${key} missing from script_documentation`);
  }
  if (docs.effects.has('eac_lab_reset_state')) warnings.push(`${id}: eac_lab_reset_state found in script docs (unexpected custom effect)`);

  return { ok: errors.length === 0, errors, warnings, picks, build };
}

function escapeBracket(value) {
  return `\\\\[${value}]`;
}

function renderCaseEffect(caseDef) {
  const id = caseDef.id;
  const b = caseDef.build;
  const lines = [
    `# Generated by tools/stellaris_lab/make_cases.js for case ${id}. Do not edit by hand.`,
    `# Build: authority=${b.authority} ethics=${(b.ethics || []).join(',')} civics=${(b.civics || []).join(',')} origin=${b.origin}`,
    'every_country = {',
    '\tlimit = { is_ai = no }',
    '\teac_lab_reset_state = yes',
    `\tlog = "LAB_CASE_BEGIN|${id}"`,
    '\tsave_event_target_as = lab_country',
    '\tlog = "LAB_APPLY"',
    '\teac_lab_clear_civics = yes',
    '\tset_origin = origin_default',
    '\tclear_ethos = yes',
  ];
  for (const ethic of b.ethics || []) lines.push(`\tcountry_add_ethic = ${ethic}`);
  lines.push(
    '\tchange_government = {',
    `\t\tauthority = ${b.authority}`,
    '\t\tcooldown = no',
    '\t}',
    `\tset_origin = ${b.origin}`,
    '\tchange_government = {',
    `\t\tauthority = ${b.authority}`,
    '\t\tremove_invalid_civics = yes',
    '\t\tcooldown = no',
    '\t\tcivics = {',
  );
  for (const civic of b.civics || []) lines.push(`\t\t\tcivic = ${civic}`);
  lines.push('\t\t}', '\t}', `\tlog = "LAB_COUNTRY|${escapeBracket('This.GetName')}|${escapeBracket('This.GetSpeciesName')}|${escapeBracket('This.GetSpeciesClass')}|${escapeBracket('This.GetGovernmentName')}|${escapeBracket('This.GetOriginName')}"`, `\tif = { limit = { has_origin = ${b.origin} } log = "LAB_PICK|origin|${b.origin}|yes" }`);
  lines.push(`\tif = { limit = { NOT = { has_origin = ${b.origin} } } log = "LAB_PICK|origin|${b.origin}|no" }`);
  lines.push(`\tif = { limit = { has_authority = ${b.authority} } log = "LAB_PICK|authority|${b.authority}|yes" }`);
  lines.push(`\tif = { limit = { NOT = { has_authority = ${b.authority} } } log = "LAB_PICK|authority|${b.authority}|no" }`);
  for (const ethic of b.ethics || []) {
    lines.push(`\tif = { limit = { has_ethic = ${ethic} } log = "LAB_PICK|ethic|${ethic}|yes" }`);
    lines.push(`\tif = { limit = { NOT = { has_ethic = ${ethic} } } log = "LAB_PICK|ethic|${ethic}|no" }`);
  }
  for (const civic of b.civics || []) {
    lines.push(`\tif = { limit = { has_civic = ${civic} } log = "LAB_PICK|civic|${civic}|yes" }`);
    lines.push(`\tif = { limit = { NOT = { has_civic = ${civic} } } log = "LAB_PICK|civic|${civic}|no" }`);
  }
  lines.push('\tlog = "LAB_APPLIED"');
  if (caseDef.planet) {
    const planet = caseDef.planet;
    lines.push('\teac_lab_planet_reset = yes');
    if (planet.buildings && planet.buildings.building_artist_patron) lines.push('\tset_country_flag = artist_building_patron');
    if (planet.class) lines.push(`\teac_lab_planet_set_class = { CLASS = ${planet.class} }`);
    if (planet.size !== undefined) lines.push(`\teac_lab_planet_set_size = { SIZE = ${planet.size} }`);
    if (planet.designation) lines.push(`\teac_lab_planet_set_designation = { DESIGNATION = ${planet.designation} }`);
    for (const deposit of planet.deposits || []) lines.push(`\teac_lab_planet_add_deposit = { DEPOSIT = ${deposit} }`);
    for (const modifier of planet.modifiers || []) lines.push(`\teac_lab_planet_add_modifier = { MODIFIER = ${modifier} }`);
    for (const [district, count] of Object.entries(planet.districts || {})) {
      for (let i = 0; i < count; i++) lines.push(`\teac_lab_planet_add_district = { DISTRICT = ${district} }`);
    }
    for (const [building, count] of Object.entries(planet.buildings || {})) {
      for (let i = 0; i < count; i++) lines.push(`\teac_lab_planet_add_building = { BUILDING = ${building} }`);
    }
    const popEthic = (b.ethics || [])[0] || 'ethic_fanatic_spiritualist';
    for (const group of planet.popGroups || []) {
      const size = typeof group === 'number' ? group : (group.size ?? group.pops ?? group.count);
      lines.push(`\teac_lab_planet_add_pop_group = { SIZE = ${size} ETHIC = ${popEthic} }`);
    }
    lines.push('\teac_lab_log_planet_probe = yes');
  }
  lines.push(
    '\teac_lab_log_dlc_checks = yes',
    '\teac_lab_log_ascension_checks = yes',
    '\teac_lab_log_country_jobs = yes',
    '\tevery_owned_planet = {',
    '\t\tsave_event_target_as = lab_planet',
    `\t\tlog = "LAB_PLANET|${escapeBracket('This.GetName')}"`,
    '\t\teac_lab_log_swap_probes = yes',
    '\t\teac_lab_log_planet_jobs = yes',
    '\t\tevery_owned_pop_group = {',
    '\t\t\texport_trigger_value_to_variable = {',
    '\t\t\t\ttrigger = pop_group_size',
    '\t\t\t\tvariable = lab_group_pops',
    '\t\t\t\trounded = yes',
    '\t\t\t}',
    `\t\t\tlog = "LAB_POPGROUP|${escapeBracket('event_target:lab_planet.GetName')}|${escapeBracket('This.GetSpeciesName')}|${escapeBracket('This.lab_group_pops')}"`,
    '\t\t}',
    '\t}',
    '\teac_lab_log_country_resources = yes',
    `\tlog = "LAB_CASE_END|${id}"`,
    '}',
    '',
  );
  return lines.join('\n');
}

function loadCasesFile(file) {
  const data = JSON.parse(fs.readFileSync(file, 'utf8'));
  if (!data || typeof data.save !== 'string' || !data.save) throw new Error(`${file}: missing save key`);
  if (!Array.isArray(data.cases) || !data.cases.length) throw new Error(`${file}: cases array is empty`);
  const ids = new Set();
  for (const c of data.cases) {
    if (ids.has(c.id)) throw new Error(`${file}: duplicate case id ${c.id}`);
    ids.add(c.id);
  }
  return data;
}

function caseFiles(explicit) {
  if (explicit) return [path.resolve(explicit)];
  const dir = path.join(__dirname, 'cases');
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir).filter(name => name.endsWith('.json')).sort().map(name => path.join(dir, name));
}

function main(argv = process.argv.slice(2)) {
  let outDir = path.join(__dirname, 'out', 'cases');
  let casesPath = null;
  let docsDir = null;
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--out') outDir = path.resolve(argv[++i]);
    else if (arg === '--cases') casesPath = argv[++i];
    else if (arg === '--script-docs') docsDir = argv[++i];
    else if (arg === '--help') {
      console.log('Usage: node make_cases.js [--out <dir>] [--cases <file>] [--script-docs <dir>]');
      return 0;
    } else throw new Error(`unknown argument: ${arg}`);
  }
  const docsDirFound = findScriptDocs(docsDir);
  const planner = loadPlanner();
  const plannerData = planner.DATA;
  const docs = docsDirFound ? {
    dir: docsDirFound,
    effects: docNames(path.join(docsDirFound, 'effects.log')),
    triggers: docNames(path.join(docsDirFound, 'triggers.log')),
  } : null;
  const modEffects = modEffectNames();
  const errors = [];
  const warnings = [];
  const files = [];
  if (!docs) errors.push('script_documentation not found; pass --script-docs <dir>');
  const out = [];
  if (docs) {
    fs.mkdirSync(outDir, { recursive: true });
    for (const file of caseFiles(casesPath)) {
      let data;
      try { data = loadCasesFile(file); } catch (error) { errors.push(error.message); continue; }
      const fileInfo = { file: path.relative(REPO, file), save: data.save, cases: [] };
      for (const caseDef of data.cases) {
        const validation = validateCase(caseDef, { DATA: plannerData, Rules: planner.Rules }, docs, modEffects);
        for (const message of validation.errors) errors.push(message);
        for (const message of validation.warnings) warnings.push(message);
        const effect = renderCaseEffect(caseDef);
        const outFile = path.join(outDir, `lab_case_${caseDef.id}.txt`);
        if (validation.ok) fs.writeFileSync(outFile, effect, 'utf8');
        const dlcGates = [...new Map(validation.picks.flatMap(p => p.dlcGates.map(g => [gateLabel(g), g]))).values()];
        fileInfo.cases.push({
          id: caseDef.id,
          effect: validation.ok ? outFile : null,
          ok: validation.ok,
          picks: validation.picks.map(p => p.id),
          dlcGates: dlcGates.map(gateLabel),
        });
        out.push({ save: data.save, caseId: caseDef.id, effect: validation.ok ? outFile : null, picks: validation.picks, dlcGates: dlcGates.map(gateLabel) });
      }
      files.push(fileInfo);
    }
  }
  const summary = { ok: errors.length === 0, outDir, scriptDocs: docsDirFound, files, cases: out, warnings, errors };
  console.log(JSON.stringify(summary, null, 2));
  return summary.ok ? 0 : 1;
}

module.exports = {
  loadPlanner, docNames, findScriptDocs, modEffectNames, collectDlcGates, buildFromCase,
  validateCase, renderCaseEffect, loadCasesFile, caseFiles, main,
};

if (require.main === module) {
  try { process.exitCode = main(); } catch (error) { console.error(error.message); process.exitCode = 1; }
}
