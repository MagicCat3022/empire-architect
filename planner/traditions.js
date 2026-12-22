import { Rules } from './rules.js';

  // Tradition trees as the traditions screen draws them: each category holds an adoption
  // tradition, five traditions placed on a grid, and a finishing tradition. A tradition can have
  // swaps, variants that replace it for some empires, such as the hive or machine versions.

  const categories = () => DATA.traditionCategories || [];
  const visible = () => categories().filter(category => !category.hidden);

  let treeOfId = null;
  function index() {
    if (treeOfId) return treeOfId;
    treeOfId = new Map();
    for (const category of categories()) {
      for (const id of [category.adopt, category.finish, ...category.members.map(m => m.id)]) {
        if (!treeOfId.has(id)) treeOfId.set(id, category);
      }
    }
    return treeOfId;
  }

  // true when the build meets the trigger, false when it does not, null when the planner cannot tell.
  function holds(trigger, build) {
    if (!Array.isArray(trigger) || !trigger.length) return true;
    return Rules.test(trigger, build);
  }

  const field = (script, name) => script.find(([key]) => key === name)?.[2];
  function weight(entry) {
    const value = field(entry.script, 'weight');
    const factor = Array.isArray(value) ? field(value, 'factor') : value;
    const number = Number(factor ?? 1);
    return Number.isFinite(number) ? number : 1;
  }

  // The swaps of a tradition: the one the game uses for the build, the others that fit it, and
  // those for other empires. The game uses the swap of highest weight among the swaps whose
  // trigger holds, and the first of them when weights tie.
  function variants(id, build) {
    const swaps = (DATA.entries[id]?.swaps || []).map(swap => ({id: swap, ok: holds(field(DATA.entries[swap].script, 'trigger'), build)}));
    let active = '';
    for (const swap of swaps) {
      if (swap.ok === true && (!active || weight(DATA.entries[swap.id]) > weight(DATA.entries[active]))) active = swap.id;
    }
    return {
      active,
      fits: swaps.filter(swap => swap.ok === true).map(swap => swap.id),
      others: swaps.filter(swap => swap.ok !== true).map(swap => swap.id),
      unknown: swaps.filter(swap => swap.ok === null).map(swap => swap.id),
    };
  }

  // The first description whose trigger the build meets.
  function description(category, build) {
    return category.descs.find(desc => holds(desc.trigger, build) === true)?.text || '';
  }

  // The tradition ids of a tree in screen order: adoption, the five traditions, finish.
  const ids = category => [category.adopt, ...category.members.map(m => m.id), category.finish];

  function links(category) {
    return category.members.flatMap(member => member.requires.map(from => ({from, to: member.id})));
  }

  function grid(category) {
    return {columns: 5, rows: 1 + Math.max(...category.members.map(m => m.row))};
  }

  // The connector lines of a tree board as SVG paths. The board is 6 columns wide, and a tradition
  // in column c is centred on c + 1. Rows are `tile` high and `gap` apart.
  function paths(category, tile, gap) {
    const pitch = tile + gap;
    const at = new Map(category.members.map(m => [m.id, m]));
    const all = links(category);
    return all.map(({from, to}) => {
      const a = at.get(from), b = at.get(to);
      if (a.row === b.row) {
        // Tiles hide the line except across the gap between them.
        return `M${a.column + 1} ${a.row * pitch + tile / 2}H${b.column + 1}`;
      }
      // Parents of one row bend at different heights, so a child with two parents reads as two lines.
      const siblings = [...new Set(all.filter(l => at.get(l.from).row === a.row).map(l => l.from))]
        .sort((x, y) => at.get(x).column - at.get(y).column);
      const top = a.row * pitch + tile, bottom = b.row * pitch;
      const bend = top + (bottom - top) * (siblings.indexOf(from) + 1) / (siblings.length + 1);
      return `M${a.column + 1} ${top}V${bend}H${b.column + 1}V${bottom}`;
    });
  }

  export const Traditions = {
    trees: visible,
    tree: id => categories().find(category => category.id === id),
    // The tree a tradition or one of its swaps belongs to.
    treeOf: id => index().get(DATA.entries[id]?.base || id),
    available: (category, build) => holds(category.potential, build),
    description, variants, ids, links, grid, paths,
  };
