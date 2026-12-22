// Indexes what each civic and origin does, so a player can ask which of them add Politician
// jobs, boost Unity, or grant a job that helps slaves. A subject is a job, a stratum, a
// resource or a topic. A fact is one effect of a civic or origin on one or more subjects.
import { Economy } from './economy.js';
import { Rules } from './rules.js';

export const Finder = ({entries, relations}, {reach, modifiers, conditional, resourceKeys, GENERIC_REACH}) => {
  /** @type {[string, string, RegExp][]} */
  const TOPICS = [
    ['slaves', 'Slaves', /slave|enslav|chattel|thrall/],
    ['robots', 'Robots', /robot|mechanical|droid/],
    ['stability', 'Stability', /stability/],
    ['amenities', 'Amenities', /amenit/],
    ['housing', 'Housing', /housing/],
    ['growth', 'Pop growth', /pop_growth|assembly|growth_speed/],
    ['crime', 'Crime', /crime|criminal/],
    ['naval', 'Naval capacity', /naval_cap/],
    ['armies', 'Armies and defense', /army|armies|defense/],
    ['politics', 'Ethics and factions', /ethic_\w*attraction|political_power|faction/],
    ['diplomacy', 'Diplomacy', /diplo|envoy|opinion|trust/],
    ['leaders', 'Leaders', /leader|councilor|commander_cap|scientist_cap|official_cap|admiral|general_/],
    ['ships', 'Ships and starbases', /ship|starbase|fleet/],
    ['espionage', 'Espionage', /intel_|spy_|encryption|decryption/],
    ['empire_size', 'Empire size', /empire_size/],
    ['traditions', 'Traditions', /tradition/],
    ['districts', 'Districts and buildings', /district|building_slot|build_speed|build_cost/],
  ];
  const STRATA = {ruler: 'Rulers', specialist: 'Specialists', worker: 'Workers', civilian: 'Civilians',
    complex_drone: 'Complex drones', simple_drone: 'Menial drones', maintenance_drone: 'Maintenance drones'};
  const lowerIsBetter = /upkeep|cost|crime|empire_size|penalty|exhaustion|damage_taken|deviancy|bombardment/;
  // The picks of the empire designer that have effects to search.
  const PICKS = new Set(['civic', 'origin']);

  const alias = new Map([...Economy.aliases(entries)].map(([stub, {job}]) => [stub, job]));
  const canonical = id => alias.get(id) || id;
  const stratumOf = id => entries[id]?.script.find(([key]) => key === 'category')?.[2];
  const subjects = new Map(), facts = new Map();

  function subject(key, kind, id, label = '') {
    if (!subjects.has(key)) subjects.set(key, {key, kind, id, label, civics: new Set()});
    return key;
  }
  const topics = text => TOPICS.filter(([, , pattern]) => pattern.test(text)).map(([id, label]) => subject(`topic:${id}`, 'topic', id, label));
  // A job's own topic (Slave Overseer is about slaves) applies when the civic adds or changes
  // the job. A boost takes its topic from the stat: more Overseer Unity is not about slaves.
  function jobSubjects(job, withTopics = true) {
    const stratum = stratumOf(job);
    const keys = [subject(`job:${job}`, 'job', job), ...withTopics ? topics(`${job} ${stratum}`) : []];
    if (STRATA[stratum]) keys.push(subject(`stratum:${stratum}`, 'stratum', stratum, STRATA[stratum]));
    return keys;
  }
  function statSubjects(stat) {
    const keys = topics(stat);
    const stratum = stat.match(/pop_cat_([a-z]+(?:_drone)?)_/)?.[1];
    if (STRATA[stratum]) keys.push(subject(`stratum:${stratum}`, 'stratum', stratum, STRATA[stratum]));
    for (const resource of resourceKeys) {
      if (stat.includes(`_${resource}_`) || stat.startsWith(`${resource}_`)) keys.push(subject(`resource:${resource}`, 'resource', resource));
    }
    return keys;
  }
  const sign = (key, value) => {
    const n = Number(value);
    if (!Number.isFinite(n) || !n) return 0;
    return lowerIsBetter.test(key) ? -Math.sign(n) : Math.sign(n);
  };

  // `when` lists the conditions under which a fact holds, any one set of which is enough; null
  // for a fact that always does.
  const either = (a, b) => a && b ? [...a, ...b] : null;
  const asked = triggers => triggers?.length ? [triggers] : null;

  function record(civic, fact, keys, seen) {
    const id = [fact.effect, fact.job, fact.via, fact.variant, fact.stat, fact.resource, fact.side].join('|');
    if (!keys.length) return;
    if (seen.has(id)) {
      const known = seen.get(id);
      known.when = either(known.when, fact.when);
      return;
    }
    seen.set(id, fact);
    fact.subjects = new Set(keys);
    for (const key of fact.subjects) subjects.get(key).civics.add(civic);
    if (!facts.has(civic)) facts.set(civic, []);
    facts.get(civic).push(fact);
  }

  // What a job does on its own, without any civic: unconditional planet and empire modifiers,
  // and resources it produces outside a trigger.
  const jobEffects = new Map();
  function effectsOf(job) {
    if (jobEffects.has(job)) return jobEffects.get(job);
    const found = [];
    for (const [key, , block] of entries[job]?.script || []) {
      if (!Array.isArray(block)) continue;
      if (key === 'planet_modifier' || key === 'country_modifier') {
        for (const [stat, , value] of block) if (!Array.isArray(value) && sign(stat, value) > 0) found.push({stat, value});
      } else if (key === 'resources') {
        for (const [side, , amounts] of block) {
          if (side !== 'produces' || !Array.isArray(amounts) || amounts.some(([k]) => k === 'trigger')) continue;
          for (const [resource, , value] of amounts) {
            if (resourceKeys.has(resource) && !Array.isArray(value)) found.push({resource, side, value});
          }
        }
      }
    }
    jobEffects.set(job, found);
    return found;
  }

  const seenFor = new Map();
  const seenOf = civic => seenFor.get(civic) || seenFor.set(civic, new Map()).get(civic);
  const granted = new Map();
  function grant(civic, job, via, when) {
    if (!granted.has(civic)) granted.set(civic, new Map());
    const jobs = granted.get(civic);
    if (!jobs.has(job)) jobs.set(job, {via, when});
    else jobs.get(job).when = either(jobs.get(job).when, when);
  }

  for (const r of relations) {
    if (r.relation === 'mentions' || r.confidence === 'textual' || !entries[r.job] || !PICKS.has(entries[r.civic]?.kind)) continue;
    const job = canonical(r.job), base = {job, via: entries[r.via] ? r.via : '', conditional: !!r.condition, when: asked(r.triggers)};
    const seen = seenOf(r.civic), output = !['adds', 'provides-via', 'removes', 'converts', 'gates', 'changes-weight'].includes(r.relation);
    const keys = jobSubjects(job, !output);
    if (r.relation === 'adds' || r.relation === 'provides-via') {
      record(r.civic, {...base, effect: 'jobs'}, keys, seen);
      grant(r.civic, job, base.via, base.when);
    } else if (r.relation === 'removes') {
      record(r.civic, {...base, effect: 'penalty', removes: true}, keys, seen);
    } else if (r.relation === 'converts') {
      record(r.civic, {...base, effect: 'change', variant: entries[r.variant] ? r.variant : ''}, keys, seen);
    } else if (r.relation === 'gates' || r.relation === 'changes-weight') {
      record(r.civic, {...base, effect: 'change', relation: r.relation}, keys, seen);
    } else {
      for (const [kind, key, value] of r.effects) {
        if (kind === 'produces' || kind === 'upkeep') {
          const direction = kind === 'upkeep' ? -sign(key, value) : sign(key, value);
          if (!direction || !resourceKeys.has(key)) continue;
          record(r.civic, {...base, effect: direction > 0 ? 'boost' : 'penalty', resource: key, side: kind, value},
            [...keys, subject(`resource:${key}`, 'resource', key)], seen);
        } else if (kind !== 'priority') {
          const stat = kind === 'job_modifier' ? `pop_${job}_${key}` : key;
          const direction = sign(stat, value);
          if (!direction) continue;
          record(r.civic, {...base, effect: direction > 0 ? 'boost' : 'penalty', stat, value}, [...keys, ...statSubjects(stat)], seen);
        }
      }
    }
  }

  const jobCount = /^job_(\w+?)_(add|per_pop|per_\d+_pop|per_crime|per_nexus)$/;
  for (const [source, conditionalStat] of [[modifiers, false], [conditional, true]]) {
    for (const [civic, list] of source) {
      if (!PICKS.has(entries[civic]?.kind)) continue;
      const seen = seenOf(civic);
      for (const {stat, value, trigger} of list) {
        const when = trigger ? [[trigger]] : null;
        const count = stat.match(jobCount)?.[1];
        if (count && entries[count]?.kind === 'job') {
          const job = canonical(count);
          if (Number(value) > 0 || !Number.isFinite(Number(value))) {
            record(civic, {effect: 'jobs', job, stat, value, conditional: conditionalStat, when}, jobSubjects(job), seen);
            grant(civic, job, '', when);
          }
          continue;
        }
        const direction = sign(stat, value);
        if (!direction) continue;
        const keys = statSubjects(stat);
        const reached = reach(stat);
        if (reached.size && reached.size < GENERIC_REACH) {
          for (const job of reached) keys.push(subject(`job:${canonical(job)}`, 'job', canonical(job)));
        }
        record(civic, {effect: direction > 0 ? 'boost' : 'penalty', stat, value, conditional: conditionalStat, when}, keys, seen);
      }
    }
  }

  // A job the civic grants brings its own effects: Divine Order grants Slave Masters, and
  // Slave Masters raise slave output.
  for (const [civic, jobs] of granted) {
    const seen = seenOf(civic);
    for (const [job, {via, when}] of jobs) {
      for (const effect of effectsOf(job)) {
        const keys = effect.stat ? statSubjects(effect.stat) : [subject(`resource:${effect.resource}`, 'resource', effect.resource)];
        record(civic, {...effect, effect: 'via', job, via, when}, keys, seen);
      }
    }
  }

  // Whether pops of the build can work a job: gestalts employ drones, everyone else no drones.
  const DRONES = new Set(['simple_drone', 'complex_drone', 'maintenance_drone']);
  const CASTES = new Set(['ruler', 'specialist', 'worker']);
  const GESTALT = [['is_gestalt', '=', 'yes']];
  function works(job, build) {
    const stratum = stratumOf(job);
    if ((DRONES.has(stratum) || CASTES.has(stratum)) && DRONES.has(stratum) !== Rules.allows(GESTALT, build)) return false;
    return (entries[job]?.script || []).every(([key, , rule]) => key !== 'possible' || Rules.allows(rule, build));
  }
  // Whether a fact can hold for an empire with these picks.
  function applies(fact, build) {
    if (fact.job && entries[fact.job] && !works(fact.job, build)) return false;
    return !fact.when || fact.when.some(triggers => triggers.every(trigger => Rules.allows(trigger, build)));
  }

  // Civics whose facts meet every subject, each through a fact of an allowed effect.
  function search(keys, effects) {
    const found = new Map();
    for (const [civic, list] of facts) {
      const matched = list.filter(fact => effects.has(fact.effect) && keys.some(key => fact.subjects.has(key)));
      if (keys.every(key => matched.some(fact => fact.subjects.has(key)))) found.set(civic, matched);
    }
    return found;
  }

  return {subjects, facts, search, applies};
};
