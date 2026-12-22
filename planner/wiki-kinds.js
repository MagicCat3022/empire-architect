// The column, facet and section config of each Encyclopedia category other than Civics.
// Nothing here reads the open build.
import { RichText } from './richtext.js';
import { Wiki } from './wiki.js';
import { WikiCatalog } from './wiki-catalog.js';

  const escape = text => RichText.escape(text);
  const plain = text => RichText.plain(text);
  const compare = new Intl.Collator('en', {numeric: true, sensitivity: 'base'}).compare;
  const format = new Intl.NumberFormat('en', {maximumFractionDigits: 3}).format;
  const DASH = '<span class="wiki-dim">—</span>';

  const wikiEntries = DATA.wiki?.entries || {};
  const ofKind = kind => Object.entries(wikiEntries).filter(([, e]) => e.kind === kind);
  const nameOf = id => DATA.entries[id]?.name || GLOSSARY.terms[id]?.name || id.replace(/^\w+:/, '').replaceAll('_', ' ');
  const scriptValue = (script, key) => script?.find(row => row[0] === key)?.[2];

  // ---------- Facts read from the game script ----------
  // The resources a script's `resources` block lists on one side. Blocks behind a trigger apply to
  // some empires only, so they count only when the script has no unconditional block.
  function amounts(script, side) {
    const blocks = (scriptValue(script, 'resources') || []).filter(([key, , block]) => key === side && Array.isArray(block));
    const plainBlocks = blocks.filter(([, , block]) => !block.some(([key]) => key === 'trigger'));
    const totals = new Map();
    for (const [, , block] of plainBlocks.length ? plainBlocks : blocks.slice(0, 1)) {
      for (const [resource, , value] of block) {
        if (resource === 'trigger' || resource === 'multiplier' || resource === 'mult') continue;
        const number = Number(value);
        if (Number.isFinite(number) && number) totals.set(resource, (totals.get(resource) || 0) + number);
      }
    }
    return [...totals];
  }

  // The ethics a policy's options are gated on, as [ethic id, allowed].
  function ethics(script) {
    const found = new Map();
    const walk = (rows, negated, gated) => {
      for (const [key, , value] of rows) {
        const not = key === 'NOT' || key === 'NOR' || key === 'NAND' ? !negated : negated;
        if (Array.isArray(value)) {
          walk(value, not, gated || key === 'potential' || key === 'valid');
          continue;
        }
        if (!gated) continue;
        const trait = /^is_((?:fanatic_)?(?:militarist|pacifist|xenophile|xenophobe|spiritualist|materialist|egalitarian|authoritarian|gestalt))$/.exec(key);
        const id = key === 'has_ethic' ? value : trait && (trait[1] === 'gestalt' ? 'ethic_gestalt_consciousness' : `ethic_${trait[1]}`);
        if (!id) continue;
        found.set(`${id}:${value === 'no' ? not : !not}`, [id, value === 'no' ? not : !not]);
      }
    };
    walk(script || [], false, false);
    return [...found.values()];
  }

  // Ids of the listed entries whose cost or upkeep takes a resource.
  let spenders;
  function usedFor(id) {
    if (!spenders) {
      spenders = new Map();
      const order = ['job', 'building', 'edict', 'decision'];
      const listed = Object.keys(wikiEntries).filter(key => order.includes(wikiEntries[key].kind) && DATA.entries[key])
        .sort((a, b) => order.indexOf(wikiEntries[a].kind) - order.indexOf(wikiEntries[b].kind) || compare(nameOf(a), nameOf(b)));
      for (const key of listed) {
        const script = DATA.entries[key].script;
        for (const [resource] of [...amounts(script, 'cost'), ...amounts(script, 'upkeep')]) {
          const list = spenders.get(resource) || spenders.set(resource, new Set()).get(resource);
          list.add(key);
        }
      }
    }
    return [...spenders.get(id.replace(/^resource:/, '')) || []];
  }

  // Concepts and resources a term's description names, in the order it names them.
  let mentionPattern, mentionIds;
  function related(id) {
    if (!mentionPattern) {
      mentionIds = new Map();
      for (const [key, e] of Object.entries(wikiEntries)) {
        if ((e.kind === 'concept' || e.kind === 'resource') && GLOSSARY.terms[key]) mentionIds.set(GLOSSARY.terms[key].name, key);
      }
      const names = [...mentionIds.keys()].sort((a, b) => b.length - a.length)
        .map(name => name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
      mentionPattern = new RegExp(`(?<![\\p{L}\\p{N}])(${names.join('|')})(?=s?(?![\\p{L}\\p{N}]))`, 'gu');
    }
    const found = new Set();
    for (const match of plain(GLOSSARY.terms[id]?.desc || '').matchAll(mentionPattern)) found.add(mentionIds.get(match[1]));
    found.delete(id);
    return [...found];
  }

  // ---------- Cells ----------
  // An entry's icon and name, linked to its page.
  function ref(id, prefix = '') {
    const kind = Wiki.categoryOf(id);
    const body = `${RichText.icon(id)}<span>${escape(nameOf(id))}</span>`;
    return `${prefix}${kind ? `<a class="wk-ref" href="${escape(Wiki.href({kind, id}))}">${body}</a>` : `<span class="wk-ref">${body}</span>`}`;
  }

  // Up to `max` lines, then "+N more" at the end of the last one.
  function list(row, lines, max = 2, names = []) {
    if (!lines.length) return DASH;
    const extra = lines.length - max;
    const more = extra > 0 ? ` <a class="wiki-more" href="${escape(Wiki.href({kind: row.kind, id: row.id}))}"${names.length ? ` title="${escape(names.join('\n'))}"` : ''}>+${format(extra)} more</a>` : '';
    return lines.slice(0, max).map((line, i, shown) => `<div>${line}${i === shown.length - 1 ? more : ''}</div>`).join('');
  }
  const refs = (row, ids, max) => list(row, ids.slice(0, max).map(id => ref(id)).concat(ids.slice(max).map(() => '')), max, ids.map(nameOf));

  const resourceName = key => GLOSSARY.terms[`resource:${key}`]?.name || key.replaceAll('_', ' ');
  const resource = (key, figure) => `<span class="wk-res" title="${escape(resourceName(key))}">${RichText.icon(`resource:${key}`)}${figure} <span class="wk-res-name">${escape(resourceName(key))}</span></span>`;
  const figures = (row, side, figure) => amounts(row.entry?.script, side).map(([key, value]) => resource(key, figure(value)));
  const COST = value => escape(format(value));
  const UPKEEP = value => RichText.amount(-value);
  const PRODUCES = value => RichText.amount(value);

  const summaryText = row => row.wiki.summary?.[0]?.text || '';

  /** @param {string} id @param {string} label @param {(row: any) => any} value @param {any} [options] */
  const text = (id, label, value, {width, className = 'wiki-secondary', sort = value, ...rest} = {}) =>
    ({id, label, width, className, sort, cell: row => value(row) ? escape(value(row)) : DASH, ...rest});
  /** @param {string} id @param {string} label @param {(row: any) => any} value @param {any} [options] */
  const number = (id, label, value, {show = format, width = 'var(--wk-num)', ...rest} = {}) =>
    ({id, label, width, num: true, sort: value, cell: row => value(row) === undefined ? DASH : escape(show(value(row))), ...rest});
  const costColumn = {
    id: 'cost', label: 'Cost', width: 'var(--wk-resource)', sort: row => row.wiki.cost, cell: row => list(row, figures(row, 'cost', COST), 3)
  };
  const upkeepColumn = {id: 'upkeep', label: 'Upkeep', width: 'var(--wk-resource)', cell: row => list(row, figures(row, 'upkeep', UPKEEP), 3)};
  const days = value => `${format(value)} ${value === 1 ? 'day' : 'days'}`;

  // ---------- Facets and sections ----------
  const facet = (id, label, value, options) => ({id, label, values: row => [value(row)].filter(v => v !== undefined && v !== ''), options});
  // Sections and facet options for a text field: the listed names first, the rest A to Z.
  function grouping(kind, value, first = []) {
    const found = [...new Set(ofKind(kind).map(([, wiki]) => value({wiki})))].filter(Boolean)
      .sort((a, b) => (first.indexOf(a) + 1 || first.length + 1) - (first.indexOf(b) + 1 || first.length + 1) || compare(a, b));
    const options = found.map(key => [key, key]);
    return {options, sections: {of: value, order: options}};
  }

  const TYPES = [['standard', 'Standard'], ['corporate', 'Corporate'], ['hive', 'Hive Mind'], ['machine', 'Machine Intelligence'], ['none', 'Not for players']];
  const typeSections = {of: row => row.wiki.types?.[0] || 'none', order: TYPES};

  // ---------- Categories ----------
  WikiCatalog.kind('origin', {sections: typeSections});
  WikiCatalog.kind('authority', {noun: ['authority', 'authorities'], sections: typeSections, facets: ['type']});

  const axis = row => (row.wiki.axis || '').replace('<->', '↔');
  const side = row => axis(row) === 'Gestalt Consciousness' ? 'gestalt' : 'civic';
  WikiCatalog.kind('ethic', {
    noun: ['ethic', 'ethics'],
    // No ethic lists a requirement, so there is no Requires column.
    columns: ['effects', text('axis', 'Axis', axis, {width: 'var(--wk-wide)'}),
      {id: 'opposite', label: 'Opposite', width: 'var(--wk-wide)', sort: row => row.wiki.opposite && nameOf(row.wiki.opposite), cell: row => row.wiki.opposite ? ref(row.wiki.opposite) : DASH},
      'source'],
    facets: [facet('axis', 'Axis', axis), facet('cost', 'Cost', row => row.wiki.cost === undefined ? '' : String(row.wiki.cost))],
    sections: {of: side, order: [['civic', 'Civic'], ['gestalt', 'Gestalt']]}
  });

  WikiCatalog.kind('government', {
    noun: ['government', 'governments'],
    columns: [
      {id: 'authority', label: 'Authority', width: 'var(--wk-wide)', sort: row => row.wiki.authority && nameOf(row.wiki.authority), cell: row => row.wiki.authority ? ref(row.wiki.authority) : DASH},
      {id: 'civics', label: 'Civics', width: 'minmax(0, 1fr)', cell: row => refs(row, row.wiki.civics || [], 3)},
      'effects', 'source'
    ],
    facets: ['type'],
    sections: typeSections
  });

  const trees = new Map((DATA.traditionCategories || []).map(tree => [tree.id, tree]));
  const treeName = row => trees.get(row.wiki.tree)?.name || '';
  const TIERS = ['Adoption', 'Tier 1', 'Tier 2', 'Tier 3', 'Finisher'];
  const tierRank = row => TIERS.indexOf(row.wiki.tierLabel);
  WikiCatalog.kind('tradition', {
    noun: ['tradition', 'traditions'],
    columns: [
      {id: 'tree', label: 'Tree', width: 'var(--wk-wide)', sort: treeName, cell: row => trees.get(row.wiki.tree) ? `<span class="wk-ref"><img loading="lazy" src="${escape(trees.get(row.wiki.tree).icon)}" alt=""><span>${escape(treeName(row))}</span></span>` : DASH},
      text('tier', 'Tier', row => row.wiki.tierLabel, {width: 'var(--wk-short)', sort: tierRank}),
      'effects', 'requires', 'source'
    ],
    facets: [
      facet('tree', 'Tree', row => row.wiki.tree, [...trees.values()].sort((a, b) => compare(a.name, b.name)).map(tree => [tree.id, tree.name])),
      facet('tier', 'Tier', row => row.wiki.tierLabel, TIERS.map(tier => [tier, tier]))
    ],
    sort: {key: 'tree', dir: 'asc'}
  });

  const STRATA = ['Ruler', 'Specialist', 'Worker', 'Civilian', 'Complex Drone', 'Simple Drone'];
  const stratum = row => row.wiki.stratum || 'Other';
  const strata = grouping('job', stratum, STRATA);
  WikiCatalog.kind('job', {
    noun: ['job', 'jobs'],
    columns: [
      text('stratum', 'Stratum', stratum, {width: 'var(--wk-wide)', bySection: true}),
      {id: 'produces', label: 'Produces', width: 'minmax(0, 1fr)', cell: row => list(row, figures(row, 'produces', PRODUCES), 3)},
      {id: 'upkeep', label: 'Upkeep', width: 'minmax(0, 1fr)', cell: upkeepColumn.cell},
      'requires', 'source'
    ],
    facets: [facet('stratum', 'Stratum', stratum, strata.options), 'source'],
    sections: strata.sections
  });

  // The data names some building groups twice.
  const BUILDING_GROUPS = {Amenities: 'Amenity', Resources: 'Resource', building: 'Other'};
  const buildingGroup = row => BUILDING_GROUPS[row.wiki.category] || row.wiki.category || 'Other';
  const groups = grouping('building', buildingGroup);
  WikiCatalog.kind('building', {
    noun: ['building', 'buildings'],
    columns: [
      text('category', 'Category', buildingGroup, {width: 'var(--wk-wide)', bySection: true}),
      costColumn,
      number('time', 'Time', row => row.wiki.time, {show: days}),
      upkeepColumn,
      {
        id: 'effects', label: 'Produces and effects', width: 'minmax(0, 1.6fr)', cell: row => {
          const produced = figures(row, 'produces', PRODUCES);
          const effects = row.wiki.summary?.length ? WikiCatalog.cells.effects(row) : '';
          return produced.length ? `<div>${produced.join(' ')}</div>${effects}` : effects || DASH;
        }
      },
      'requires', 'source'
    ],
    facets: [facet('category', 'Category', buildingGroup, groups.options), 'source'],
    sections: groups.sections
  });

  const AREAS = ['Physics', 'Society', 'Engineering'];
  const unlocked = row => {
    const ids = Object.values(row.wiki.unlocks || {}).flat();
    // Components and other unlocks without a page are names only.
    const named = (row.entry?.unlocks || []).filter(unlock => unlock.name).map(unlock => escape(plain(unlock.name)));
    return [...ids.map(id => ref(id)), ...new Set(named)];
  };
  WikiCatalog.kind('technology', {
    noun: ['technology', 'technologies'],
    columns: [
      text('area', 'Area', row => row.wiki.area, {width: 'var(--wk-short)', bySection: true}),
      number('tier', 'Tier', row => row.wiki.tier, {width: 'var(--wk-tiny)'}),
      number('research', 'Research', row => row.wiki.cost),
      {id: 'prerequisites', label: 'Prerequisites', width: 'minmax(0, 1fr)', cell: row => refs(row, row.wiki.prerequisites || [], 2)},
      {id: 'unlocks', label: 'Unlocks', width: 'minmax(0, 1.2fr)', cell: row => list(row, unlocked(row), 2)},
      number('weight', 'Weight', row => row.wiki.weight),
      'source'
    ],
    facets: [
      facet('area', 'Area', row => row.wiki.area, AREAS.map(area => [area, area])),
      facet('tier', 'Tier', row => row.wiki.tier === undefined ? '' : String(row.wiki.tier),
        [...new Set(ofKind('technology').map(([, wiki]) => wiki.tier))].filter(tier => tier !== undefined).sort((a, b) => a - b).map(tier => [String(tier), String(tier)])),
      'source'
    ],
    sections: {of: row => row.wiki.area, order: AREAS.map(area => [area, area])}
  });

  const group = row => row.wiki.group || 'Other';
  const policyGroups = grouping('policy', group);
  WikiCatalog.kind('policy', {
    noun: ['policy', 'policies'],
    columns: [
      text('group', 'Group', group, {width: 'var(--wk-short)', bySection: true}),
      {id: 'options', label: 'Options', width: 'minmax(0, 1fr)', cell: row => {
        const options = row.wiki.options || [];
        return list(row, options.slice(0, 4).map(escape).concat(options.slice(4).map(() => '')), 4, options);
      }},
      'effects',
      {id: 'ethics', label: 'Ethics', width: 'minmax(0, 1fr)', cell: row => list(row, ethics(row.entry?.script).map(([id, allowed]) => ref(id, allowed ? '' : 'Not ')), 3)},
      'source'
    ],
    facets: [facet('group', 'Group', group, policyGroups.options)],
    sections: policyGroups.sections
  });

  const decisionGroup = row => row.wiki.category || 'Decisions';
  const decisionGroups = grouping('decision', decisionGroup, ['Decisions']);
  WikiCatalog.kind('decision', {
    noun: ['decision', 'decisions'],
    columns: [
      text('category', 'Category', decisionGroup, {width: 'var(--wk-wide)', bySection: true}),
      costColumn,
      number('time', 'Time', row => row.wiki.time, {show: days}),
      'requires', 'effects', 'source'
    ],
    facets: [facet('category', 'Category', decisionGroup, decisionGroups.options), 'source'],
    sections: decisionGroups.sections
  });

  const edictGroups = grouping('edict', group, ['Edicts']);
  WikiCatalog.kind('edict', {
    noun: ['edict', 'edicts'],
    columns: [
      text('group', 'Group', group, {width: 'var(--wk-short)', bySection: true}),
      costColumn,
      // A length of -1 lasts until the player ends it; 0 has no duration.
      number('duration', 'Duration', row => row.wiki.time || undefined, {show: value => value < 0 ? 'Until cancelled' : days(value)}),
      'effects', 'requires', 'source'
    ],
    facets: [facet('group', 'Group', group, edictGroups.options), 'source'],
    sections: edictGroups.sections
  });

  const traitGroup = row => row.wiki.category && row.wiki.category !== 'trait' ? row.wiki.category : 'Other';
  const traitGroups = grouping('trait', traitGroup, ['Biological', 'Machine']);
  // "Other" closes the list.
  traitGroups.options.sort((a, b) => Number(a[0] === 'Other') - Number(b[0] === 'Other'));
  const points = row => row.wiki.points;
  WikiCatalog.kind('trait', {
    noun: ['species trait', 'species traits'],
    columns: [
      text('category', 'Category', traitGroup, {width: 'var(--wk-wide)', bySection: true}),
      number('points', 'Points', points, {show: RichText.signed}),
      'effects', 'source'
    ],
    facets: [
      facet('category', 'Category', traitGroup, traitGroups.options),
      facet('points', 'Points', row => points(row) > 0 ? 'cost' : points(row) < 0 ? 'gain' : '', [['cost', 'Cost'], ['gain', 'Gain']])
    ],
    sections: traitGroups.sections
  });

  const summaryColumn = {
    id: 'summary', label: 'Summary', width: 'minmax(0, 3fr)', cell: row => summaryText(row) ? RichText.marked(summaryText(row), row.id) : DASH
  };
  const resourceGroup = row => row.wiki.category || 'Other';
  const resourceGroups = grouping('resource', resourceGroup, ['Basic', 'Advanced', 'Strategic', 'Rare', 'Research', 'Unity', 'Influence']);
  resourceGroups.options.sort((a, b) => Number(a[0] === 'Other') - Number(b[0] === 'Other'));
  WikiCatalog.kind('resource', {
    noun: ['resource', 'resources'],
    columns: [
      text('category', 'Category', resourceGroup, {width: 'var(--wk-short)', bySection: true}),
      summaryColumn,
      {id: 'used', label: 'Used for', width: 'minmax(0, 2fr)', cell: row => refs(row, usedFor(row.id), 3)},
      'source'
    ],
    facets: [facet('category', 'Category', resourceGroup, resourceGroups.options)],
    sections: resourceGroups.sections
  });

  // The mechanical groups come first; the game's catch-all "Concepts" group closes the list.
  const conceptGroup = row => row.wiki.group === 'Concepts' || !row.wiki.group ? 'Other concepts' : row.wiki.group;
  const conceptGroups = grouping('concept', conceptGroup);
  conceptGroups.options.sort((a, b) => Number(a[0] === 'Other concepts') - Number(b[0] === 'Other concepts'));
  WikiCatalog.kind('concept', {
    noun: ['concept', 'concepts'],
    columns: [
      summaryColumn,
      {id: 'related', label: 'Related', width: 'minmax(0, 1.6fr)', cell: row => refs(row, related(row.id), 3)},
      'source'
    ],
    facets: [facet('group', 'Group', conceptGroup, conceptGroups.options)],
    sections: conceptGroups.sections
  });

  export const WikiKinds = {amounts, ethics, related, usedFor};
