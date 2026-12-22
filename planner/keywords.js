

/** @typedef {Map<string, any> & {ids?: Set<string>}} WordMap */

  // Indexes entry names and aliases word by word, for whole-name lookups.
  function index(entries, aliases, links, escape) {
    /** @type {WordMap} */
    const roots = new Map();
    const phrases = new Map();
    const escapeRegex = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const tokens = /[\p{L}\p{N}]+(?:[’'‑-][\p{L}\p{N}]+)*/gu;
    // Mod text mixes British and American spellings of one name, such as Labour Hero and Labor Hero.
    const normalize = s => s.toLowerCase().replaceAll('’', "'").replaceAll('‑', '-')
      .replace(/\b(lab|col|hon|fav|arm|harb|neighb|behavi|flav|val|vig|rig|endeav|hum|rum)our/g, '$1or');
    // Game highlights that name an entry under a wording other than its name or aliases.
    const synonyms = {
      'Alloy': 'resource:alloys',
      'Hive-Mind': 'auth_hive_mind',
      'Innovation and Progress': 'concept:trade_innovation',
      'Innovation & Progress': 'concept:trade_innovation',
      "'Assimilation'": 'concept:pop_cat_assimilation',
      "'Consume World'": 'decision_lithoid_swarm_consume_world',
      'Orbital Ring': 'tech_orbital_ring_tier_1',
      'Passenger': 'concept:pop_cat_cruise_passenger_display',
      'Terraform': 'concept:terraforming',
      'Gestalts': 'ethic_gestalt_consciousness',
      'Pop Growth': 'concept:founder_species_growth_mult',
      'Pop Growth Penalty': 'concept:founder_species_growth_mult',
      'Pop Assembly Penalty': 'concept:pop_assembly',
      'Pop Housing Usage': 'concept:housing',
      'Naval Cap': 'concept:naval_capacity',
      'Strategic Resource': 'concept:strategic_resources',
      'Progressives': 'concept:faction_progressive',
      'Progressive': 'concept:faction_progressive',
      'Labourites': 'concept:faction_socialists',
      'Divine Crusade': 'div_crusade',
      'Scientific Revolution': 'scientific_revolution',
      'Ocean Paradises': 'concept:ocean_paradise',
      'Commercial Megaplexes': 'building_commercial_megaplex',
      'Commercial Megaplex': 'building_commercial_megaplex',
      'Ascension Tier': 'concept:planetary_ascension',
      'Planetary Ascension': 'concept:planetary_ascension',
      'Market Nomination': 'decision_market_nomination',
      'Starbase Cap': 'concept:starbase_capacity',
      'Starbase Capacity': 'concept:starbase_capacity',
      'Rivalries': 'concept:rival',
      'Diplomatic Weight from Economy': 'concept:diplomatic_weight',
      'Cyborg': 'concept:cybernetic_traits',
      'Military Transportation': 'policy_transportation_logistics',
      'Council Position': 'concept:council',
      'Councilors': 'concept:council',
    };
    for (const e of Object.values(entries)) {
      if (e.glossaryOnly) continue;
      const labels = [e.name, ...(aliases[e.id] || [])];
      if (e.kind==='building') {
        const singular = e.name.replace(/ies$/,'y').replace(/(?<!s)s$/,'');
        if (`building_${normalize(singular).replaceAll(' ','_')}`===e.id) labels.push(singular);
      }
      for (const label of labels) {
        if (!label || label.length < 3 || /^(none|yes|no|all|any|other|unknown|default|normal|new|base|free)$/i.test(label)) continue;
        const parts = normalize(label).split(/\s+/);
        if (!parts.every(part => part.match(tokens)?.[0] === part)) continue;
        let node = roots;
        for (const word of parts) {
          if (!node.has(word)) node.set(word, new Map());
          node = node.get(word);
        }
        (node.ids ??= new Set()).add(e.id);
        if (parts.length > 1) {
          const list = phrases.get(parts[0]) || [];
          list.push(new RegExp(`^${escapeRegex(label.trim()).replace(/\s+/g, '\\s+')}(?![\\p{L}\\p{N}])`, 'iu'));
          phrases.set(parts[0], list);
        }
      }
    }
    for (const list of phrases.values()) list.sort((a, b) => b.source.length - a.source.length);
    function link(id, label) {
      const e = entries[id];
      if (!e) return escape(label);
      // A concept that stands for a civic or a group of civics ("Chosen") has the civic's art.
      const art = e.icon || e.kind === 'concept'
        && Object.values(entries).find(other => (other.kind === 'civic' || other.kind === 'origin') && other.name === e.name)?.icon;
      const icon = art ? `<img class="resource-icon" alt="" src="${escape(art)}">` : '';
      return `<button type="button" class="term term-${e.kind}" data-action="inspect" data-value="${escape(id)}">${icon}${escape(label || e.name)}</button>`;
    }
    // Other spellings of a plural label: ies -> y, dropped es/s, and the same per word
    // ("Sanctuaries of Repose" names Sanctuary of Repose).
    function singularForms(label) {
      const forms = new Set();
      if (/ies$/i.test(label)) forms.add(label.replace(/ies$/i, 'y'));
      if (/es$/i.test(label)) forms.add(label.replace(/es$/i, ''));
      if (/s$/i.test(label)) forms.add(label.slice(0, -1));
      let combos = [''];
      for (const word of label.split(/\s+/)) {
        const options = [];
        if (/ies$/i.test(word) && word.length > 3) options.push(`${word.slice(0, -3)}y`);
        if (/es$/i.test(word) && word.length > 2) options.push(word.slice(0, -2));
        if (/s$/i.test(word) && word.length > 2 && !/ss$/i.test(word)) options.push(word.slice(0, -1));
        if (!options.length) options.push(word);
        const next = [];
        for (const prefix of combos) for (const option of options) next.push(prefix ? `${prefix} ${option}` : option);
        combos = next;
      }
      for (const form of combos) forms.add(form);
      forms.delete(label);
      return forms;
    }
    // The one entry a whole label names, or undefined when the label names none, several, or
    // an unreferenced variant, an early-game job or a primitive-player civic. Plural spellings
    // resolve when no exact label or alias exists. When several entries share the name, the one
    // the context entry's script or relations reference wins; a referenced job variant wins over
    // a same-named job. Otherwise the context picks the entry its kind or canonical name matches.
    function exact(label, context) {
      const find = text => {
        let node = roots;
        for (const word of normalize(text).split(/\s+/)) if (!(node = node.get(word))) return null;
        return node.ids;
      };
      const ids = find(label);
      const forms = [...singularForms(label)];
      const candidates = new Set(ids || []);
      if (ids) {
        for (const form of forms) for (const id of find(form) || []) {
          if (entries[id].kind === 'variant' && id !== context) candidates.add(id);
        }
      } else {
        for (const form of forms) for (const id of find(form) || []) candidates.add(id);
      }
      if (!candidates.size) return undefined;
      // A name the open entry carries means that entry, even when another entry shares it.
      if (candidates.has(context)) return undefined;
      const linked = links.get(context);
      const ownKind = entries[context]?.kind;
      const referenced = id => linked?.has(id) || ownKind !== 'job' && ownKind !== 'variant'
        && entries[id].base && linked?.has(entries[id].base);
      const usable = [...candidates].filter(id => id !== context && !/^(?:low_tech_|primitive_|PrimPlayer_)/.test(id)
        && (entries[id].kind === 'variant' ? referenced(id) : !/variant$/.test(entries[id].kind)));
      const variants = usable.filter(id => entries[id].kind === 'variant');
      if (variants.length === 1) return variants[0];
      const publicIds = usable.filter(id => entries[id].kind !== 'variant');
      if (publicIds.length === 1) return publicIds[0];
      if (!publicIds.length) return undefined;
      const own = publicIds.filter(id => linked?.has(id));
      if (own.length === 1) return own[0];
      if (!context || !entries[context]) return undefined;
      let pool = own.length ? own : publicIds;
      const publicPool = pool.filter(id => !['government', 'authority_variant'].includes(entries[id].kind));
      if (publicPool.length) pool = publicPool;
      const concepts = pool.filter(id => entries[id].kind === 'concept');
      if (concepts.length) pool = concepts;
      const stems = new Set([...singularForms(label), label]
        .map(form => normalize(form).replace(/\s+/g, '_')));
      const prefix = /^(?:building|civic|origin|policy|edict|tradition|technology|decision|job|authority|ethic|government|district|resource|starbase_building|starbase_module)_/;
      const stem = id => (id.includes(':') ? id.slice(id.indexOf(':') + 1) : id).replace(prefix, '');
      const canonical = pool.filter(id => stems.has(stem(id)));
      if (canonical.length === 1) return canonical[0];
      if (canonical.length) pool = canonical;
      pool.sort((a, b) => a.length - b.length || a.localeCompare(b));
      return pool[0];
    }
    // The longest known name that ends a highlighted span: "Undead Defense Armies"
    // names Defense Armies, "Sanctuaries of Repose" its building. A heading or
    // lowercase prose emphasis inside a colour span does not link.
    function inside(label, context) {
      if (!label || /^\p{Ll}/u.test(label) || /:$/.test(label) || /^Unlocks\b/.test(label)) return null;
      const starts = [...label.matchAll(/[\p{L}\p{N}]+(?:[’'‑-][\p{L}\p{N}]+)*/gu)].map(match => match.index);
      for (const at of starts.slice(1)) {
        const id = exact(label.slice(at), context);
        if (id) return id;
      }
      return null;
    }
    function ascension(label, context) {
      const id = exact(`${label} Ascension`, context);
      return id && entries[id].kind === 'concept' ? id : undefined;
    }
    function pathWord(label, context, before, after, id) {
      if (/^\s+path\b/i.test(after)) return ascension(label, context);
      if (/^\s+on the [^.!?\n]*?\bpath\b/i.test(after) || /\b(?:chose|choose)[ ]+$/i.test(before)) {
        return ascension(label, context);
      }
      return id;
    }
    // A highlighted span links to its entry, a shared noun after it, or the longest
    // name inside it. The surrounding text stays plain.
    function highlight(label, context, before, after) {
      if (!label || /:$/.test(label) || /^Unlocks\b/.test(label)
          || (/^\p{Ll}/u.test(label) && /\s/.test(label))) return escape(label);
      const rest = String(after ?? '');
      const list = /^(?:(?:,\s*|\s+(?:and|or)\s+)⟦\?([^|⟦⟧]*)(?:\|[^⟦⟧]*)?⟧)*\s+(\p{L}+)/u.exec(rest);
      const noun = list?.[2];
      const shared = list?.[1]?.trim().split(/\s+/).at(-1);
      const kind = {policy:'policy', policies:'policy'}[noun?.toLowerCase()];
      const own = kind && [...(links.get(context) || [])].filter(id => entries[id]?.kind === kind
        && JSON.stringify(entries[id].script).includes(`"${context}"`));
      const mapped = synonyms[label];
      let id = (mapped && mapped !== context && entries[mapped] ? mapped : undefined)
        || exact(label, context)
        || (noun && exact(`${label} ${noun}`, context))
        || (shared && shared.toLowerCase() !== noun?.toLowerCase() && exact(`${label} ${shared}`, context))
        || (own?.length === 1 ? own[0] : undefined)
        || inside(label, context);
      id = pathWord(label, context, before, rest, id);
      return id ? link(id, label) : `<span class="term-highlight">${every(label, context)}</span>`;
    }
    // A run of capitalised words links when the whole run names one entry: "+200 Trader jobs".
    // The first word of a sentence may stand outside the name ("Replaces Science Directors").
    // Part of a run never links, so "Corporate Building" stays plain.
    function names(text, context) {
      let html = '', start = 0;
      for (const run of text.matchAll(/(?<![\p{L}'’-])\p{Lu}[\p{L}'’-]*(?:[ ]+\p{Lu}[\p{L}'’-]*)*/gu)) {
        const at = run.index;
        if (at < start) continue;
        let label = run[0], from = at, id = exact(label, context);
        const rest = /^\S+ +(.+)$/.exec(label);
        if (!id && rest && /(?:^|[.:!?]\s+|^- )$/.test(text.slice(0, from)) && (id = exact(rest[1], context))) {
          from += label.length - rest[1].length;
          label = rest[1];
          // The word before the name may name its own entry ("Pre-Sapient Pops").
          html += every(text.slice(start, from), context);
          start = from;
        }
        const phrase = (phrases.get(normalize(label).split(/\s+/)[0]) || [])
          .map(pattern => pattern.exec(text.slice(from))?.[0])
          .find(match => match && match.length > label.length);
        if (phrase) {
          id = exact(phrase, context);
          if (id) html += escape(text.slice(start, from)) + link(id, phrase);
          else html += escape(text.slice(start, from + phrase.length));
          start = from + phrase.length;
          continue;
        }
        id = pathWord(label, context, text.slice(0, from), text.slice(from + label.length), id);
        // A name the game shares between entries ("Pre-Sapient", "Entrepreneur Jobs") still has its art.
        if (!id && label !== 'None' && label !== 'Corporate') id = named(label, context);
        // A policy option's name holds its policy's ("Mutual Aid Trade Policy").
        if (!id && / Policy$/.test(label)) {
          html += escape(text.slice(start, from)) + every(label, context);
          start = from + label.length;
        }
        if (!id) continue;
        html += escape(text.slice(start, from)) + link(id, label);
        start = from + label.length;
      }
      return html + escape(text.slice(start));
    }
    // A modifier or requirement label is all capitals, so a name can start at any of its words
    // ("Edicts Unity Cost"). Each word takes the longest entry with a game icon that starts there.
    const KINDS = ['resource', 'job', 'building', 'civic', 'origin', 'ethic', 'authority', 'technology', 'tradition', 'policy', 'concept', 'variant', 'government', 'authority_variant'];
    let byName;
    // The entry a name stands for: the one exact() takes, else the first by kind among namesakes.
    function named(label, context) {
      const found = exact(label, context);
      if (found && entries[found]?.icon) return found;
      if (!byName) {
        byName = new Map();
        for (const e of Object.values(entries)) {
          if (!e.icon) continue;
          const held = byName.get(e.name);
          if (!held || KINDS.indexOf(e.kind) < KINDS.indexOf(entries[held].kind)) byName.set(e.name, e.id);
        }
      }
      const id = byName.get(label) || byName.get(label.replace(/s$/, ''));
      return id !== context && id;
    }
    // The picture of a game object that has one and no planner entry (a district specialization,
    // a trait).
    const pictured = label => {
      const icons = globalThis.DATA?.nameIcons || {};
      return icons[label] || icons[label.replace(/s$/, '')] || '';
    };
    // The game icon a name stands for, or ''.
    const art = label => entries[named(label)]?.icon || pictured(label);
    function every(text, context) {
      // "non-" is a word of its own, so the name in "non-Artificial Worlds" is found.
      const words = [...text.matchAll(/[Nn]on[‑-]|[\p{L}\p{N}]+(?:['’‑-][\p{L}\p{N}]+)*/gu)];
      let html = '', start = 0;
      for (let i = 0; i < words.length; i++) {
        if (words[i].index < start || !/^\p{Lu}/u.test(words[i][0])) continue;
        for (let j = Math.min(words.length, i + 5) - 1; j >= i; j--) {
          const label = text.slice(words[i].index, words[j].index + words[j][0].length);
          // "Corporate Building" is a kind of building, not the Corporate authority; "None" opens a
          // condition list and is no job.
          if (label === 'None' || label === 'Corporate' && /^\p{Lu}/u.test(words[i + 1]?.[0] || '')) continue;
          const id = named(label, context);
          const picture = !id && pictured(label);
          if (!id && !picture) continue;
          html += escape(text.slice(start, words[i].index))
            + (id ? link(id, label) : `<img class="resource-icon" alt="" src="${escape(picture)}">${escape(label)}`);
          start = words[i].index + label.length;
          break;
        }
      }
      return html + escape(text.slice(start));
    }
    return {link, exact, names, every, art, path: pathWord, highlight};
  }

  function install(preview) {
    const selector = '[data-action="inspect"], [data-action="focus"], [data-action="jump"], .ethic-node, .authority-tile, [data-job-focus], [data-trait]';
    const lockDelay = 600, crossingDelay = 320, intentDelay = 350;
    const stack = [];
    let pending, timer;
    // Where the last mouse click landed. The page redraws under a click, which makes the browser report the
    // pointer entering the new element; a tip stays away until the pointer actually moves.
    let clicked = null;

    function cancel() {
      clearTimeout(timer);
      pending = null;
    }
    function closeFrom(depth) {
      cancel();
      while (stack.length > depth) {
        const layer = stack.pop();
        clearTimeout(layer.lockTimer);
        layer.anchor.removeAttribute('aria-describedby');
        layer.tip.remove();
      }
    }
    function hide() { closeFrom(0); }
    function lock(layer) {
      if (layer.locked) return;
      clearTimeout(layer.lockTimer);
      layer.locked = true;
      layer.tip.classList.add('is-locked');
      if (layer.tip.querySelector(selector)) layer.tip.setAttribute('role', 'dialog');
      layer.tip.querySelector('.tip-lock title').textContent = 'Locked';
    }

    function place(layer, parent) {
      const {anchor, tip} = layer;
      tip.style.maxHeight = '';
      const r = anchor.getBoundingClientRect();
      const gap = 8;
      // Dense controls (wheel, civic list) keep their neighbours visible: the tip sits outside the whole group.
      const zone = !parent && anchor.closest('.wheel-canvas, .results-list')?.getBoundingClientRect() || r;
      // Reserve room for a job and its resources beside a catalog preview.
      if (!parent && anchor.matches('.item')) {
        const available = Math.max(zone.left, innerWidth - zone.right);
        tip.style.maxWidth = `${Math.max(300, (available - 4*gap) / 3)}px`;
      }
      const {width, height} = tip.getBoundingClientRect();
      const maxX = innerWidth - width - gap;
      function beside(box) {
        const left = box.left - width - gap, right = box.right + gap;
        const preferRight = parent?.right ?? (box.left + box.right < innerWidth);
        if (right <= maxX && (preferRight || left < gap)) return right;
        if (left >= gap) return left;
      }
      // Keep the parent readable, then protect just the link on narrow screens.
      let x = parent && beside(parent.tip.getBoundingClientRect());
      x ??= beside(zone);
      let y = r.top - gap, h = height;
      layer.right = x == null ? undefined : x >= zone.right;
      if (x == null) {
        x = (r.left + r.right - width) / 2;
        const above = r.top - 2*gap, below = innerHeight - r.bottom - 2*gap;
        const down = below >= height || below >= above;
        h = Math.min(height, Math.max(100, down ? below : above));
        if (h < height) tip.style.maxHeight = `${h}px`;
        y = down ? r.bottom + gap : r.top - h - gap;
      }
      // A wheel tip beside the wheel stays level with it and leaves the authority tiles below uncovered.
      const card = !parent && x != null && anchor.closest('.wheel-card')?.getBoundingClientRect();
      if (card && h <= card.height - 2*gap) y = Math.max(card.top + gap, Math.min(y, card.bottom - h - gap));
      tip.style.left = `${Math.max(gap, Math.min(x, maxX))}px`;
      tip.style.top = `${Math.max(gap, Math.min(y, innerHeight - h - gap))}px`;
    }
    function show(depth, anchor, locked) {
      closeFrom(depth);
      if (!anchor?.isConnected || !anchor.getClientRects().length) return;
      const html = preview(anchor.dataset.value || anchor.dataset.jobFocus, anchor);
      if (!html) return;
      const tip = document.createElement('aside');
      tip.id = depth ? `game-tip-${depth}` : 'game-tip';
      tip.className = 'game-tip';
      if (depth) tip.style.maxWidth = stack[depth-1].tip.style.maxWidth;
      tip.popover = 'manual';
      tip.tabIndex = -1;
      tip.style.setProperty('--lock-delay', `${lockDelay}ms`);
      tip.innerHTML = html;
      const title = tip.querySelector('.tip-title');
      title.id = `${tip.id}-title`;
      title.insertAdjacentHTML('beforeend', `<svg class="tip-lock" viewBox="0 0 24 24" aria-hidden="true">
        <title>Press Shift to lock</title>
        <rect x="4" y="11" width="16" height="11" rx="2"/>
        <path d="M7 11V7a5 5 0 0 1 10 0"/><path class="bolt" d="M17 7v4"/>
      </svg>`);
      tip.setAttribute('role', 'tooltip');
      tip.setAttribute('aria-labelledby', title.id);
      (anchor.closest('dialog') || document.body).append(tip);
      const layer = {anchor, tip};
      stack.push(layer);
      tip.addEventListener('toggle', event => {
        if (/** @type {HTMLElement} */ (event.target).matches('details') && tip.isConnected) place(layer, stack[depth-1]);
      }, true);
      anchor.setAttribute('aria-describedby', tip.id);
      tip.showPopover();
      place(layer, stack[depth-1]);
      if (locked) lock(layer);
      else layer.lockTimer = setTimeout(() => lock(layer), lockDelay);
    }

    function settle() { show(pending.depth, pending.anchor, pending.locked); }
    function enter(event) {
      if (event.pointerType === 'touch') return;
      const target = event.target, keyboard = event.type === 'focusin';
      if (keyboard && !target.matches(':focus-visible')) return;
      if (clicked && !keyboard) {
        if (Math.hypot(event.clientX - clicked.x, event.clientY - clicked.y) < 4) return;
        clicked = null;
      }
      const owner = target.closest('.game-tip');
      let depth = owner ? stack.findIndex(layer => layer.tip === owner) + 1 : 0;
      if (depth) lock(stack[depth-1]);
      let anchor = target.closest(selector);
      if (anchor?.hasAttribute('data-job-focus') && target.closest('button') && target.closest('button') !== anchor) anchor = null;
      if (anchor && stack[depth]?.anchor === anchor) {
        if (keyboard || event.shiftKey) lock(stack[depth]);
        depth++;
        anchor = null;
      }
      if (!keyboard && pending?.depth === depth && pending.anchor === anchor) return;
      cancel();
      if (!anchor && depth === stack.length) return;
      const crossing = stack[depth]?.locked;
      if (keyboard || (event.shiftKey && anchor && !crossing)) return show(depth, anchor, true);
      pending = {depth, anchor, locked:event.shiftKey};
      if (crossing) pending.destination = stack.at(-1).tip.getBoundingClientRect();
      timer = setTimeout(settle, crossing ? crossingDelay : anchor ? (depth ? 160 : intentDelay) : 100);
    }
    document.addEventListener('pointerover', enter);
    document.addEventListener('pointermove', event => {
      const box = pending?.destination;
      if (!box || event.pointerType === 'touch') return;
      // Give the pointer time to cross other links on the way to a locked child.
      const {clientX:x, clientY:y} = event;
      const distance = Math.max(0, box.left-x, x-box.right) + Math.max(0, box.top-y, y-box.bottom);
      if (distance < pending.distance) {
        clearTimeout(timer);
        timer = setTimeout(settle, crossingDelay);
      }
      pending.distance = distance;
    });
    document.documentElement.addEventListener('pointerleave', event => {
      if (event.pointerType !== 'touch') hide();
    });
    document.addEventListener('focusin', enter);
    document.addEventListener('keydown', event => {
      const top = stack.at(-1);
      if (event.key === 'Shift') {
        if (pending?.anchor) show(pending.depth, pending.anchor, true);
        else if (top) lock(top);
      } else if (event.key === 'ArrowRight' && top && event.target === top.anchor) {
        event.preventDefault();
        lock(top);
        (top.tip.querySelector(selector) || top.tip).focus();
      } else if (event.key === 'Escape' && (top || pending)) {
        event.preventDefault();
        if (top?.tip.contains(document.activeElement)) top.anchor.focus({preventScroll:true});
        closeFrom(Math.max(0, stack.length - 1));
      }
    });
    // The document's click handler opens the full entry from the original button.
    window.addEventListener('click', event => {
      clicked = event.detail ? {x: event.clientX, y: event.clientY} : null;
      const target = /** @type {HTMLElement} */ (event.target);
      if (!target.closest('.game-tip') || target.closest(selector)) hide();
    });
    document.addEventListener('scroll', event => {
      const depth = stack.findIndex(layer => layer.tip === event.target) + 1;
      if (pending && pending.depth >= depth) cancel();
      const layer = stack[depth];
      if (!layer) return;
      // Tab can scroll the focused link into view after focusin.
      if (layer.anchor.matches(':focus-visible')) {
        const box = layer.anchor.getBoundingClientRect();
        const view = event.target === document ? null : /** @type {HTMLElement} */ (event.target).getBoundingClientRect();
        if (box.bottom > (view?.top ?? 0) && box.top < (view?.bottom ?? innerHeight)) {
          place(layer, stack[depth-1]);
          return;
        }
      }
      closeFrom(depth);
    }, true);
    window.addEventListener('resize', hide);
    window.addEventListener('blur', hide);
  }
  export const KeywordGuide = {index, install};
