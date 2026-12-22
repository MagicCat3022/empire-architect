// The filters of the Civics and Origin screens: what each tag means, which entries meet it, and
// which entries and tags the typed text finds.
import { WikiSearch } from './wiki-search.js';

// The "Raises" row, in the order shown, with the short names that fit one line.
const RAISES = [['unity', 'Unity'], ['physics_research', 'Physics'], ['society_research', 'Society'],
  ['engineering_research', 'Engineering'], ['energy', 'Energy'], ['minerals', 'Minerals'], ['food', 'Food'],
  ['alloys', 'Alloys'], ['consumer_goods', 'Goods'], ['trade', 'Trade']];
// The "Needs ethic" row, in the order shown.
const ETHICS = ['materialist', 'spiritualist', 'militarist', 'pacifist', 'xenophile', 'xenophobe', 'authoritarian',
  'egalitarian', 'capitalism', 'socialism', 'industrial', 'green', 'gestalt_consciousness'].map(id => `ethic_${id}`);
const WEIGHT = {jobs: 3, boost: 2, via: 2, change: 1};
// A civic "raises" a resource or a job when it adds the job or boosts it. A penalty never counts.
const RAISING = new Set(['jobs', 'boost', 'via']);
const ALL_GOOD = new Set(['jobs', 'boost', 'via', 'change']);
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

export const Filters = ({kind, options, entries, finder, modifierGroups, modifierNames, canonical, excluded, needs}) => {
  const ids = new Set(options.map(e => e.id));
  const ethicsOf = new Map(options.map(e => [e.id, needs(e.id)]));
  const filters = new Map();

  // The entries with a fact of an allowed effect on one of the subjects, with those facts.
  function met(keys, effects, counts = () => true) {
    const has = new Map();
    for (const key of keys) {
      for (const [id, facts] of finder.search([key], effects)) {
        const counted = facts.filter(counts);
        if (!ids.has(id) || !counted.length) continue;
        if (!has.has(id)) has.set(id, []);
        has.get(id).push(...counted);
      }
    }
    return has;
  }
  // Cheaper upkeep or cost of a resource gives no more of it.
  const gives = f => f.side !== 'upkeep' && !/upkeep|cost|trade_attractiveness/.test(f.stat || '');
  function add(filter) {
    if (filter.has.size) filters.set(filter.key, filter);
  }

  for (const [resource, short] of RAISES) {
    const name = entries[`resource:${resource}`]?.name || short;
    add({key: `resource:${resource}`, group: 'raises', short, label: `Raises ${name}`, words: [name],
      icon: `resource:${resource}`, has: met([`resource:${resource}`], RAISING, gives)});
  }
  for (const id of ETHICS) {
    const has = new Map([...ethicsOf].filter(([, needed]) => needed.has(id)).map(([option]) => [option, []]));
    const name = entries[id]?.name;
    const short = id === 'ethic_gestalt_consciousness' ? 'Gestalt' : name;
    if (name) add({key: `ethic:${id}`, group: 'ethic', short, label: `Needs ${name}`, words: [name], icon: id, has});
  }
  // Resources without a button in the row are still reachable by typing.
  for (const subject of finder.subjects.values()) {
    if (subject.kind !== 'resource' || filters.has(subject.key)) continue;
    const name = entries[`resource:${subject.id}`]?.name;
    if (name) add({key: subject.key, label: `Raises ${name}`, words: [name], icon: `resource:${subject.id}`, has: met([subject.key], RAISING, gives)});
  }

  // Job tags: a group of the game's job file, then each job name outside the groups. Jobs that
  // share a name share a tag, and jobs no empire in the planner can have get none.
  const usable = [...finder.subjects.values()].filter(s => s.kind === 'job' && entries[s.id] && !excluded(s.id));
  // A job gets a tag when some entry adds, changes or names it. A boost to its whole category
  // counts for the tag but does not make one.
  const targeted = new Set();
  for (const [id, facts] of finder.facts) {
    if (!ids.has(id)) continue;
    for (const f of facts) {
      if (f.effect === 'penalty') continue;
      if (f.job) targeted.add(f.job);
      for (const {id: job} of usable) if (f.stat?.includes(`_${job}_`)) targeted.add(job);
    }
  }
  const names = new Map();
  for (const {id} of usable) {
    const name = entries[id].name;
    if (!names.has(name)) names.set(name, new Set());
    names.get(name).add(id);
  }
  for (const [singular, members] of jobGroups(modifierGroups, modifierNames, canonical, new Set(names.keys()))) {
    const jobs = new Set([...members].filter(id => finder.subjects.has(`job:${id}`) && !excluded(id)));
    for (const id of names.get(singular) || []) jobs.add(id);
    names.delete(singular);
    if (![...jobs].some(id => targeted.has(id))) continue;
    const label = COUNTABLE.test(singular) ? `${singular}s` : `${singular} jobs`;
    const first = [...jobs].find(id => entries[id].name === singular && entries[id].icon) || [...jobs].find(id => entries[id].icon);
    add({key: `jobs:${singular}`, label: `Raises ${label}`, icon: first, jobs: [...jobs],
      words: [label, ...new Set([...jobs].map(id => entries[id].name))], has: met([...jobs].map(id => `job:${id}`), RAISING)});
  }
  for (const [name, jobs] of names) {
    if (![...jobs].some(id => targeted.has(id))) continue;
    add({key: `job:${name}`, label: `Raises ${name} jobs`, icon: [...jobs].find(id => entries[id].icon), jobs: [...jobs],
      words: [name], has: met([...jobs].map(id => `job:${id}`), RAISING)});
  }
  for (const subject of finder.subjects.values()) {
    if (subject.kind === 'topic') add({key: subject.key, label: subject.label, words: [subject.label], has: met([subject.key], ALL_GOOD)});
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

  // Filters whose names the typed text matches, without the ones already picked.
  function suggest(query, picked = []) {
    const spellings = wordsOf(query);
    if (!spellings.length) return [];
    const at = filter => spellings.some(words => startsWord(filter.label.replace(/^(?:Raises|Needs) /, ''), words.join(' '))) ? 0 : 1;
    return [...filters.values()]
      .filter(f => !picked.includes(f.key) && spellings.some(words => words.every(word => startsWord(f.label, word))))
      .sort((a, b) => at(a) - at(b) || b.has.size - a.has.size || a.label.localeCompare(b.label))
      .slice(0, 6);
  }

  // The entries that meet every picked filter, scored by how much they do for them. `applies`
  // says whether a fact holds for the empire that takes the entry.
  /** @param {string[]} keys @param {(id: string, fact: any) => boolean} [applies] */
  function meeting(keys, applies = () => true) {
    const picked = keys.map(key => filters.get(key)).filter(Boolean);
    if (!picked.length) return null;
    const found = new Map();
    for (const id of ids) {
      if (!picked.every(f => f.has.has(id))) continue;
      const scores = picked.map(f => {
        const facts = f.has.get(id), held = facts.filter(fact => applies(id, fact));
        // A filter without facts, such as a needed ethic, is met by the requirement itself.
        if (!facts.length) return 1;
        return held.reduce((sum, fact) => sum + WEIGHT[fact.effect], 0);
      });
      if (scores.every(Boolean)) found.set(id, scores.reduce((sum, score) => sum + score, 0));
    }
    return found;
  }

  return {
    get: key => filters.get(key),
    row: group => [...filters.values()].filter(f => f.group === group),
    text, suggest, meeting,
  };
};
