(() => {
  'use strict';

  const prefix = '#build=';
  const climates = ['wet', 'dry', 'cold'];
  const makeId = used => {
    let id;
    do id = Date.now().toString(36) + Math.random().toString(36).slice(2, 8); while (used.has(id));
    return id;
  };
  const idsOf = list => new Set(list.map(b => b.savedId));

  // A saved id starts with the time it was made, as eight base 36 digits of milliseconds.
  const savedAt = build => parseInt(build.savedId.slice(0, 8), 36);

  // Builds saved before ids existed receive one on load.
  function ensureIds(list) {
    const used = idsOf(list);
    for (const b of list) {
      if (b.savedId) continue;
      b.savedId = makeId(used);
      used.add(b.savedId);
    }
  }

  // Updates the saved entry the draft came from, or adds the draft. The draft
  // always ends up linked to the entry it was saved to.
  function save(list, build, asCopy = false) {
    const index = asCopy || !build.savedId ? -1 : list.findIndex(b => b.savedId === build.savedId);
    if (index >= 0) {
      list[index] = structuredClone(build);
      return {outcome: 'updated', index};
    }
    const fromSaved = asCopy && list.some(b => b.savedId === build.savedId);
    if (fromSaved) build.name = `${build.name} copy`;
    build.savedId = makeId(idsOf(list));
    list.unshift(structuredClone(build));
    return {outcome: fromSaved ? 'copied' : 'added', index: 0};
  }

  function duplicate(list, index) {
    const entry = structuredClone(list[index]);
    entry.name = `${entry.name} copy`;
    entry.savedId = makeId(idsOf(list));
    list.unshift(entry);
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

  function toFile(build) {
    const {savedId, ...rest} = build;
    return JSON.stringify({version: fileVersion, build: rest}, null, 2);
  }

  // Returns a clean build from the text of a build file, or null when the file does not hold one.
  function fromFile(text, template) {
    try {
      const data = JSON.parse(text);
      return kind(data) === 'object' && data.version === fileVersion ? shape(data.build, template) : null;
    } catch { return null; }
  }

  // A file name every desktop system accepts.
  const fileName = build => `${build.name.replace(/[<>:"/\\|?*\u0000-\u001f]/g, '').trim() || 'Empire'}.json`;

  // Splits a build read from a game design into the picks the playset has and those it lacks.
  // known(kind, id) answers for the kinds species, origin, authority, ethic and civic.
  function prune(build, known) {
    const dropped = [];
    const has = (kind, id) => known(kind, id) || (dropped.push({kind, id}), false);
    const one = (kind, id) => id && has(kind, id) ? id : '';
    const kept = {
      ...build,
      species: one('species', build.species), origin: one('origin', build.origin), authority: one('authority', build.authority),
      ethics: build.ethics.filter(id => has('ethic', id)), civics: build.civics.filter(id => has('civic', id)),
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
    const jobs = Object.entries(build.jobs);
    if (jobs.length) lines.push(`Planet jobs: ${jobs.map(([id, pops]) => `${nameOf(id)} × ${pops}`).join(', ')}`);
    return lines.join('\n');
  }

  globalThis.Saves = {ensureIds, save, duplicate, savedAt, shape, isLink, encode, decode, toFile, fromFile, fileName, prune, summary};
})();
