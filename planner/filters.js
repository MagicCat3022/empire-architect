// The filters of the Civics and Origin screens: the jobs, resources and topics a player can ask
// for, what each verb on them means, and which entries and values the typed text finds.
import { WikiSearch } from './wiki-search.js';

export const CATEGORIES = [['jobs', 'Jobs'], ['resources', 'Resources'], ['topics', 'Topics']];
export const VERBS = {
  jobs: ['affects', 'adds', 'boosts', 'changes', 'lowers'],
  resources: ['affects', 'raises', 'lowers'],
  topics: ['affects', 'raises', 'lowers'],
};
// The resources players ask for most lead their menu.
const FIRST = ['unity', 'physics_research', 'society_research', 'engineering_research', 'energy', 'minerals',
  'food', 'alloys', 'consumer_goods', 'trade'];
// Cheaper upkeep or cost of a resource gives no more of it.
const gives = f => f.side !== 'upkeep' && !/upkeep|cost|fee|trade_attractiveness/.test(f.stat || '');
// The modifiers that move a topic's own number up or down. Other topics have no such number:
// an upkeep, a usage or a cost says nothing about "more Slaves" or "more Districts".
const NUMBER = {
  stability: /stability_(?:add|mult)$/, amenities: /amenities(?:_no_happiness)?_(?:add|mult)$/,
  housing: /housing_(?:add|mult)$/, growth: /pop_growth|pop_assembly_(?:add|mult)|growth_speed/,
  crime: /planet_crime/, naval: /naval_cap(?:acity)?(?!_usage)/, empire_size: /^empire_size_/,
};
const WEIGHT = {jobs: 3, boost: 2, via: 2, change: 1, penalty: 1};
const ALL = () => true;
const RULES = {
  jobs: {affects: ALL, adds: f => f.effect === 'jobs', boosts: f => f.effect === 'boost',
    changes: f => f.effect === 'change', lowers: f => f.effect === 'penalty'},
  resources: {affects: ALL, raises: f => (f.effect === 'boost' || f.effect === 'via') && gives(f),
    lowers: f => f.effect === 'penalty' && gives(f)},
};
const topicRules = id => {
  const moves = sign => f => !!f.stat && !!NUMBER[id]?.test(f.stat) && Math.sign(Number(f.value)) === sign;
  return {affects: ALL, raises: moves(1), lowers: moves(-1)};
};
// Words that stay singular or take "jobs": "Livestock jobs", "Influential jobs".
const COUNTABLE = /(?:er|or|ist|an)$/i;

const baseEthic = id => id.replace(/^ethic_(?:fanatic_|absolute_)/, 'ethic_');

// The ethics a requirement tree asks for, leaving out the ones it forbids.
export function positiveEthics(sections) {
  const found = new Set();
  const walk = (node, negated) => {
    if (node.type === 'leaf') {
      if (node.key === 'ethics' && !node.invert && !negated) found.add(baseEthic(node.value));
    } else if (node.op === 'if') node.branches.forEach(({then}) => { walk(then, negated); });
    else node.items.forEach(child => { walk(child, negated !== (node.op === 'nor' || node.op === 'nand')); });
  };
  for (const section of sections) if (!section.granted) walk(section.tree, false);
  return found;
}

// The job groups of the game's job file that have a filter: `researcher_jobs_bonus_workforce_mult`
// names Physicists, Biologists and Engineers with their drone and calculator forms.
function jobGroups(modifierGroups, modifierNames, canonical, jobNames) {
  const groups = new Map();
  for (const [key, rows] of Object.entries(modifierGroups)) {
    const id = key.match(/^(?:giga_)?(\w+?)_jobs_bonus_workforce_mult$/)?.[1];
    if (!id) continue;
    const jobs = rows.flatMap(([stat]) => {
      const job = stat.match(/^pop_(?!cat_)(\w+?)_bonus_workforce_mult$/)?.[1];
      return job ? [canonical(job)] : [];
    });
    if (!jobs.length) continue;
    const given = modifierNames[key]?.match(/^Job Efficiency for (.+?)(?: jobs)?$/i)?.[1];
    // A group the game does not name gets a tag only when it is named after one job.
    const named = given || id.replace(/^./, c => c.toUpperCase());
    if (!given && !jobNames.has(named)) continue;
    if (!groups.has(named)) groups.set(named, new Set());
    for (const job of jobs) groups.get(named).add(job);
  }
  return groups;
}

// A verb typed before a name, "lowers unity", with the menu verbs it stands for. The first one the
// named job, resource or topic has is taken.
const TYPED = {add: ['adds', 'raises'], boost: ['boosts', 'raises'], raise: ['raises', 'boosts'], change: ['changes'], lower: ['lowers']};

export const Filters = ({kind, options, entries, finder, modifierGroups, modifierNames, topicIcons, canonical, excluded, needs}) => {
  const ids = new Set(options.map(e => e.id));
  const ethicsOf = new Map(options.map(e => [e.id, needs(e.id)]));
  const values = new Map();

  // Each verb with the entries it matches and their facts on these subjects. Verbs that match
  // nothing are left out, and so is a value without any.
  function add(value, subjects, rules) {
    const verbs = {};
    for (const key of subjects) {
      for (const [id, facts] of finder.search([key], new Set(['jobs', 'boost', 'via', 'change', 'penalty']))) {
        if (!ids.has(id)) continue;
        for (const [verb, rule] of Object.entries(rules)) {
          const held = facts.filter(rule);
          if (!held.length) continue;
          verbs[verb] ||= new Map();
          const seen = verbs[verb].get(id) || [];
          verbs[verb].set(id, [...new Set([...seen, ...held])]);
        }
      }
    }
    if (verbs.affects) values.set(value.key, {...value, verbs});
  }

  // Jobs: a group of the game's job file under its own heading, then each job name once. Jobs
  // that share a name share a value, and jobs no empire in the planner can have get none.
  const names = new Map();
  for (const {id} of [...finder.subjects.values()].filter(s => s.kind === 'job' && entries[s.id] && !excluded(s.id))) {
    const name = entries[id].name;
    if (!names.has(name)) names.set(name, []);
    names.get(name).push(id);
  }
  const groups = [...jobGroups(modifierGroups, modifierNames, canonical, new Set(names.keys()))]
    .map(([singular, members]) => ({
      singular, members: new Set([...members].filter(id => names.get(entries[id]?.name)?.includes(id)).map(id => entries[id].name)),
    }))
    // A group inside another, such as Physicists inside Researchers, is listed there.
    .filter((group, i, all) => group.members.size > 1 && !all.some((other, j) => j !== i
      && [...group.members].every(name => other.members.has(name)) && (other.members.size > group.members.size || j < i)));
  const iconOf = (jobs, name) => jobs.find(id => entries[id].name === name && entries[id].icon) || jobs.find(id => entries[id].icon);
  const addJob = (key, label, jobs, extra, words) => add({key, category: 'jobs', name: label, icon: iconOf(jobs, label), words, ...extra},
    jobs.map(id => `job:${id}`), RULES.jobs);
  const listed = new Set();
  const byName = (name, group) => {
    if (listed.has(name)) return;
    listed.add(name);
    addJob(`job:${name}`, name, names.get(name), {group}, [name]);
  };
  for (const {singular, members} of groups) {
    const jobs = [...members].flatMap(name => names.get(name));
    const label = COUNTABLE.test(singular) ? `${singular}s` : `${singular} jobs`;
    addJob(`jobs:${singular}`, label, jobs, {group: label, heading: true}, [label, ...members]);
    for (const name of members) byName(name, label);
  }
  for (const name of [...names.keys()].sort((a, b) => a.localeCompare(b))) byName(name, groups.length ? 'Other jobs' : '');

  const resources = [...finder.subjects.values()].filter(s => s.kind === 'resource' && entries[s.key]?.name);
  const rank = id => FIRST.includes(id) ? FIRST.indexOf(id) : FIRST.length;
  resources.sort((a, b) => rank(a.id) - rank(b.id) || entries[a.key].name.localeCompare(entries[b.key].name));
  for (const {key, id} of resources) {
    const name = entries[key].name;
    add({key, category: 'resources', name, icon: `resource:${id}`, words: [name]}, [key], RULES.resources);
  }
  const topics = [...finder.subjects.values()].filter(s => s.kind === 'topic').sort((a, b) => a.label.localeCompare(b.label));
  for (const {key, id, label} of topics) {
    add({key, category: 'topics', name: label, art: topicIcons?.[id] || '', words: [label]}, [key], topicRules(id));
  }

  const startsWord = (text, word) => ` ${text.toLowerCase()}`.includes(` ${word}`);
  const wordsOf = query => WikiSearch.spellings(query).filter(Boolean).map(spelling => spelling.split(' '));

  // Entry ids the typed text finds, best first, and the words to mark.
  function text(query) {
    const spellings = wordsOf(query);
    const found = new Set((WikiSearch.matches(query, kind) || []).filter(id => ids.has(id)));
    const lower = query.trim().toLowerCase();
    // Entries without an Encyclopedia page still answer to their names, and an ethic in the
    // text finds what needs that ethic.
    for (const e of options) if (e.name.toLowerCase().includes(lower)) found.add(e.id);
    for (const e of options) {
      if ([...ethicsOf.get(e.id)].some(id => spellings.some(words => words.every(word => startsWord(entries[id].name, word))))) found.add(e.id);
    }
    return {ids: [...found], words: [...new Set(spellings.flat())].filter(word => word.length > 2)};
  }

  // Values whose names the typed text matches, forgiving typos: the name itself first, then names
  // that start with it. Without typed text they keep the menus' order, by group.
  function named(query, category) {
    const list = [...values.values()].filter(v => !category || v.category === category);
    const spellings = wordsOf(query);
    if (!spellings.length) return list;
    const rank = v => {
      const name = v.name.toLowerCase(), typed = spellings.map(words => words.join(' '));
      return typed.includes(name) ? 0 : typed.some(text => name.startsWith(text)) ? 1 : 2;
    };
    const found = list.filter(v => spellings.some(words => words.every(word => startsWord(v.name, word))));
    return found.sort((a, b) => rank(a) - rank(b) || b.verbs.affects.size - a.verbs.affects.size);
  }

  // The values that typed text such as "add bureaucrat jobs" names, each with its verb, best first.
  function asked(query) {
    const [, word, rest] = query.trim().toLowerCase().match(/^(add|boost|raise|change|lower)s?\s+(.+)$/) || [];
    if (!word) return [];
    const list = named(rest).length ? named(rest) : named(rest.replace(/\s+jobs?$/, ''));
    return list.flatMap(value => {
      const verb = TYPED[word].find(each => value.verbs[each]);
      return verb ? [{value, verb}] : [];
    });
  }

  // The entries that meet the picked filters, all of them or any, each with its score and the
  // facts that meet each filter. `applies` says whether a fact holds for the empire that takes
  // the entry.
  /**
   * @param {{key: string, verb: string}[]} chips
   * @param {boolean} [any]
   * @param {(id: string, fact: any) => boolean} [applies]
   */
  function meeting(chips, any = false, applies = ALL) {
    const picked = chips.flatMap(chip => {
      const has = values.get(chip.key)?.verbs[chip.verb];
      return has ? [{chip, has}] : [];
    });
    if (!picked.length) return null;
    const found = new Map();
    for (const id of ids) {
      if (!(any ? picked.some(f => f.has.has(id)) : picked.every(f => f.has.has(id)))) continue;
      const why = [];
      let score = 0;
      for (const {chip, has} of picked) {
        const facts = (has.get(id) || []).filter(fact => applies(id, fact));
        if (!facts.length) continue;
        why.push({chip, facts});
        score += facts.reduce((sum, fact) => sum + WEIGHT[fact.effect], 0);
      }
      if (any ? why.length : why.length === picked.length) found.set(id, {score, why});
    }
    return found;
  }

  return {
    get: key => values.get(key),
    text, named, asked, meeting,
  };
};
