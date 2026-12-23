  const prefix = '#build=';
  const blank = () => ({name:'New Empire', species:'', ethics:[], authority:'', origin:'', civics:[], traits:[], jobs:{}, buildings:{}, technologies:[], traditions:[], months:12, climate:'wet', planet:'', resort:false, disabled:[], design:''});
  const climates = ['wet', 'dry', 'cold'];
  const makeId = used => {
    let id;
    do id = Date.now().toString(36) + Math.random().toString(36).slice(2, 8); while (used.has(id));
    return id;
  };
  const idsOf = list => new Set(list.map(b => b.savedId));

  // A saved id starts with the time it was made, as eight base 36 digits of milliseconds.
  const savedAt = build => parseInt(build.savedId.slice(0, 8), 36);

  // A saved build without an id receives one on load.
  function ensureIds(list) {
    const used = idsOf(list);
    for (const b of list) {
      if (b.savedId) continue;
      b.savedId = makeId(used);
      used.add(b.savedId);
    }
  }

  // A copy that shares a name with an entry already in the list gets the next number.
  function uniqueName(list, name) {
    if (!list.some(b => b.name === name)) return name;
    let n = 2;
    while (list.some(b => b.name === `${name} (${n})`)) n++;
    return `${name} (${n})`;
  }

  const withoutId = ({savedId, ...rest}) => rest;
  const canonical = value => JSON.stringify(value, (_key, val) =>
    val && typeof val === 'object' && !Array.isArray(val)
      ? Object.fromEntries(Object.keys(val).sort().map(k => [k, val[k]]))
      : val);

  // A build without a saved id still matches the saved empire it was copied from by name and
  // contents.
  function matches(build, saved) {
    return canonical(withoutId(build)) === canonical(withoutId(saved));
  }

  // Updates the saved entry the draft came from, or adds the draft. The draft always ends up
  // linked to the entry it was saved to.
  function save(list, build, asCopy = false) {
    if (!asCopy) {
      let index = build.savedId ? list.findIndex(b => b.savedId === build.savedId) : -1;
      if (index < 0) index = list.findIndex(b => matches(build, b));
      if (index >= 0) {
        build.savedId = list[index].savedId;
        list[index] = structuredClone(build);
        return {outcome: 'updated', index};
      }
    }
    const fromSaved = asCopy && list.some(b => b.savedId === build.savedId);
    build.name = uniqueName(list, build.name);
    build.savedId = makeId(idsOf(list));
    list.unshift(structuredClone(build));
    return {outcome: fromSaved ? 'copied' : 'added', index: 0};
  }

  function duplicate(list, index) {
    const entry = structuredClone(list[index]);
    entry.name = uniqueName(list, entry.name);
    entry.savedId = makeId(idsOf(list));
    list.unshift(entry);
  }

  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const pad = n => String(n).padStart(2, '0');
  const dated = when => `${when.getDate()} ${months[when.getMonth()]} ${when.getFullYear()}, ${pad(when.getHours())}:${pad(when.getMinutes())}`;

  // A draft kept aside while another build opens is labelled as an earlier draft with its date.
  function keepDraft(list, build, when = new Date()) {
    return save(list, {...structuredClone(build), name: `${build.name} (earlier draft, ${dated(when)})`, savedId: ''});
  }

  const kind = value => Array.isArray(value) ? 'array' : value === null ? 'null' : typeof value;
  const counts = value => kind(value) === 'object' && Object.values(value).every(n => Number.isSafeInteger(n) && n > 0);

  // Returns a clean build with the template's fields, or null when the data does not fit.
  function shape(data, template) {
    if (kind(data) !== 'object') return null;
    const out = {};
    for (const key of Object.keys(template)) {
      const value = Object.hasOwn(data, key) ? data[key] : template[key];
      if (kind(value) !== kind(template[key])) return null;
      if (kind(value) === 'array' && !value.every(x => typeof x === 'string')) return null;
      if ((key === 'jobs' || key === 'buildings') && !counts(value)) return null;
      out[key] = kind(value) === 'object' ? Object.fromEntries(Object.entries(value)) : value;
    }
    if (!Number.isSafeInteger(out.months) || out.months < 1) return null;
    if (!climates.includes(out.climate)) return null;
    out.name = out.name.trim().slice(0, 80) || template.name;
    return out;
  }

  const isLink = hash => hash.startsWith(prefix);

  // A share link leaves out the game design a build came from, which would make it several
  // kilobytes long. A build file keeps it.
  function encode(build) {
    const {savedId, design, ...rest} = build;
    let binary = '';
    for (const byte of new TextEncoder().encode(JSON.stringify(rest))) binary += String.fromCharCode(byte);
    return prefix + btoa(binary).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '');
  }

  function decode(hash, template) {
    if (!isLink(hash)) return null;
    try {
      const binary = atob(hash.slice(prefix.length).replaceAll('-', '+').replaceAll('_', '/'));
      const text = new TextDecoder('utf-8', {fatal: true}).decode(Uint8Array.from(binary, c => c.charCodeAt(0)));
      return shape(JSON.parse(text), template);
    } catch { return null; }
  }

  const fileVersion = 1;

  // A build file leaves out the saved id: an old file opened later must not overwrite the
  // newer saved empire it came from.
  function toFile(build) {
    return JSON.stringify({version: fileVersion, build: withoutId(build)}, null, 2);
  }

  // Returns a clean build from the text of a build file, or null when the file does not hold one.
  function fromFile(text, template) {
    try {
      const data = JSON.parse(text);
      if (kind(data) !== 'object' || data.version !== fileVersion) return null;
      return shape(data.build, template);
    } catch { return null; }
  }

  // A file name every desktop system accepts.
  const fileName = build => `${build.name.replace(/[<>:"/\\|?*\u0000-\u001f]/g, '').trim() || 'Empire'}.json`;

  // Splits a build read from a game design into the picks the playset has and those it lacks.
  // known(kind, id) answers for the kinds species, origin, authority, ethic, civic and trait.
  function prune(build, known) {
    const dropped = [];
    const has = (kind, id) => {
    if (known(kind, id)) return true;
    dropped.push({kind, id});
    return false;
  };
    const one = (kind, id) => id && has(kind, id) ? id : '';
    const kept = {
      ...build,
      species: one('species', build.species), origin: one('origin', build.origin), authority: one('authority', build.authority),
      ethics: build.ethics.filter(id => has('ethic', id)), civics: build.civics.filter(id => has('civic', id)),
      traits: build.traits.filter(id => has('trait', id)),
    };
    return {build: kept, dropped};
  }

  function summary(build, nameOf) {
    const names = ids => ids.map(nameOf).join(', ');
    const lines = [build.name];
    if (build.origin) lines.push(`Origin: ${nameOf(build.origin)}`);
    if (build.authority) lines.push(`Authority: ${nameOf(build.authority)}`);
    if (build.ethics.length) lines.push(`Ethics: ${names(build.ethics)}`);
    if (build.civics.length) lines.push(`Civics: ${names(build.civics)}`);
    if (build.traits.length) lines.push(`Traits: ${names(build.traits)}`);
    const jobs = Object.entries(build.jobs);
    if (jobs.length) lines.push(`Planet jobs: ${jobs.map(([id, pops]) => `${nameOf(id)} × ${pops}`).join(', ')}`);
    return lines.join('\n');
  }

  export const Saves = {blank, ensureIds, save, duplicate, keepDraft, savedAt, shape, isLink, encode, decode, toFile, fromFile, fileName, prune, summary};
