import { Connections } from './connections.js';
import { Economy } from './economy.js';
import { Rules } from './rules.js';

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
    cache = {entries, links: connections.links, targets: connections.targets, civicRelations, baseJob};
    return cache;
  }

  function eligible(key, build, entries) {
    const e = entries[key];
    if (e?.kind !== 'job') return true;
    const category = e.script.find(([k]) => k === 'category')?.[2];
    if (['simple_drone','complex_drone'].includes(category) && Rules.test([['is_gestalt','=','yes']], build) === false) return false;
    return e.script.every(([k,,rule]) => k !== 'possible' || Rules.test(rule, build) !== false);
  }

  const barred = (entry, build) => (entry.script || []).some(([key,,rule]) =>
    accessFields(entry.kind).includes(key) && Array.isArray(rule) && Rules.test(rule, build) === false);

  const withoutPicks = (build, picks) => ({
    ...build,
    civics: (build.civics || []).filter(id => !picks.includes(id)),
    ethics: (build.ethics || []).filter(id => !picks.includes(id)),
    origin: picks.includes(build.origin) ? '' : build.origin,
    authority: picks.includes(build.authority) ? '' : build.authority,
  });

  // The picks an entry depends on: the build can have it, and is barred from it without them.
  function unlockedBy(entry, build, picks, linked) {
    if (barred(entry, build)) return [];
    const needed = picks.filter(pick => barred(entry, withoutPicks(build, [pick])));
    if (needed.length) return needed;
    return barred(entry, withoutPicks(build, linked)) ? linked : [];
  }

  function pickList(build, entries) {
    const picks = [build.origin, build.authority, ...(build.ethics || []), ...(build.civics || [])];
    return picks.filter(id => id && entries[id]);
  }

  // One entry per base job: the variant the empire works, and every other unlocked variant
  // with its status. Items are sorted by display name; bases by base job name.
  function variantBases(group, build, entries, baseJob) {
    const bases = new Map();
    for (const [id, from] of group) {
      const base = baseJob(id);
      if (!bases.has(base)) bases.set(base, new Map());
      bases.get(base).set(id, from);
    }
    return [...bases].sort(([a], [b]) => (entries[a]?.name || a).localeCompare(entries[b]?.name || b)).map(([base, variants]) => {
      const entry = entries[base];
      const resolved = entry ? Economy.resolveVariant(entry, build) : {active: '', matching: [], uncertain: []};
      const active = resolved.active && entries[resolved.active] ? resolved.active : '';
      const matching = new Set(resolved.matching.map(option => option.id));
      const uncertain = new Set(resolved.uncertain.map(option => option.id));
      const items = [...variants].sort((a, b) => (entries[a[0]]?.name || a[0]).localeCompare(entries[b[0]]?.name || b[0])).map(([id, from]) => ({
        id,
        from: [...from],
        status: !active ? 'inactive'
          : id === active ? 'active'
          : matching.has(id) ? 'eligible'
          : uncertain.has(id) ? 'uncertain' : 'inactive',
      }));
      return {
        base,
        active,
        activeFrom: active && variants.has(active) ? [...variants.get(active)] : null,
        items,
      };
    });
  }

  // Unlocks contributed by the build's picks, grouped by kind in display order.
  function unlocks(build) {
    const {entries, links, civicRelations, baseJob} = index();
    const picks = pickList(build, entries);
    const byKind = new Map(unlockKinds.map(k => [k, new Map()]));
    const add = (kind, id, pick) => {
      const group = byKind.get(kind);
      if (!group) return;
      if (!group.has(id)) group.set(id, new Set());
      group.get(id).add(pick);
    };
    for (const pick of picks) {
      for (const id of links.get(pick) || []) {
        const kind = entries[id]?.kind;
        if (!kind || kind === 'job' || picks.includes(id)) continue;
        add(kind, id, pick);
      }
      for (const r of civicRelations.get(pick) || []) {
        if (r.relation !== 'adds' || entries[r.job]?.kind !== 'job' || picks.includes(r.job)) continue;
        if (eligible(r.job, withoutPicks(build, [pick]), entries)) continue;
        add('job', r.job, pick);
      }
    }
    for (const [k, group] of byKind) {
      if (k === 'job') continue;
      for (const [id, linked] of group) {
        if (k === 'variant') {
          if (Rules.requirements(entries[id], build).some(s => !s.granted && s.ok === false)) group.delete(id);
          continue;
        }
        const from = unlockedBy(entries[id], build, picks, [...linked]);
        if (from.length) group.set(id, new Set(from));
        else group.delete(id);
      }
    }
    const groups = [];
    const variantGroup = byKind.get('variant');
    if (variantGroup.size) groups.push({kind: 'variant', bases: variantBases(variantGroup, build, entries, baseJob)});
    for (const kind of unlockKinds) {
      if (kind === 'variant') continue;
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

  // The effects a relation adds to a shared job, as plain parts.
  function relationEffectParts(relation) {
    const parts = [];
    for (const [kind, key, value] of relation.effects || []) {
      const v = Number(value);
      if (kind === 'produces' && Number.isFinite(v)) parts.push({kind: 'produces', key, value: v});
      else if (kind === 'upkeep' && Number.isFinite(v)) parts.push({kind: 'upkeep', key, value: v});
      else if ((kind === 'planet' || kind === 'empire') && Number.isFinite(v)) parts.push({kind: 'stat', scope: kind, key, value: v});
      else if (kind === 'job_modifier' && key === 'per_pop' && Number.isFinite(v)) parts.push({kind: 'per_pop', value: v});
      else if ((kind === 'priority' || kind === 'factor') || !relation.detail) continue;
      else parts.push({kind: 'detail', detail: relation.detail, civic: relation.civic});
    }
    return parts;
  }

  // Jobs and modifiers that two or more of the build's civics both change, with each job's
  // triggered effects. Pairs keep target insertion order; effect sources keep civics order.
  function sharedEffects(build) {
    const {entries, targets, civicRelations} = index();
    const civics = build.civics || [];
    if (!civics.length) return {pairs: []};
    const overlaps = new Map();
    for (const id of civics) {
      for (const t of targets.get(id) || []) {
        if (!overlaps.has(t)) overlaps.set(t, []);
        overlaps.get(t).push(id);
      }
    }
    const pairs = [];
    for (const [key, ids] of overlaps) {
      if (ids.length <= 1 || !eligible(key, build, entries)) continue;
      const effects = [];
      if (entries[key]?.kind === 'job') {
        for (const id of ids) {
          const parts = [];
          for (const r of civicRelations.get(id) || []) {
            if (r.job !== key || !['adds', 'modifies-output'].includes(r.relation) || !r.effects?.length) continue;
            const trigger = r.triggers?.length > 1
              ? [['OR', '=', r.triggers.map(block => ['AND', '=', block])]]
              : r.triggers?.[0];
            if (trigger && Rules.test(trigger, build) !== true) continue;
            parts.push(...relationEffectParts(r));
          }
          if (parts.length) effects.push({civic: id, parts});
        }
      }
      pairs.push({key, kind: entries[key]?.kind || '', civics: ids, effects});
    }
    return {pairs};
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
  function speciesConflicts(notes) {
    const causes = new Set(notes.map(note => note.replace(/, which conflicts with .*\.$/, '.')));
    return {unavailable: notes.length, causes: [...causes]};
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

  export const Views = {unlocks, sharedEffects, tally, ethicsSeen, speciesConflicts, deferEthics, ethicsTone, compareRows};
