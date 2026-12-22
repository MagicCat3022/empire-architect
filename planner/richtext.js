import { KeywordGuide } from './keywords.js';

  // Game text carries tokens where the game itself links or highlights a name (see generate.py):
  // ⟦id|label⟧ links to an entry, ⟦?label⟧ is a highlighted name the keyword index resolves.
  // Text outside the tokens stays plain, so lore and prose never gain links.
  const TOKEN = /⟦(\?)?([^|⟦⟧]*?)(?:\|([^⟦⟧]*))?⟧/g;
  export const escape = str => String(str ?? '').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
  const plain = text => String(text ?? '').replace(TOKEN, (_m, guess, a, b) => guess ? a : (b ?? a));

  // An entry the game has no picture for shows a line drawing of its kind.
  const GLYPHS = {
    job: '<circle cx="12" cy="8" r="3.5"/><path d="M5 20c0-4 3-6.5 7-6.5s7 2.5 7 6.5"/>',
    building: '<path d="M4 20V8l6-3v15"/><path d="M10 20v-9l10 3v6"/><path d="M3 20h18M13 16h3"/>',
    government: '<path d="M3 9l9-5 9 5z"/><path d="M5.5 9v9M9.5 9v9M14.5 9v9M18.5 9v9M3 20.5h18"/>',
    decision: '<path d="M6 3h9l4 4v14H6z"/><path d="M15 3v4h4M9 12h7M9 16h7"/>',
    tradition: '<path d="M6 21V4M6 5h12l-3 4 3 4H6"/>',
    technology: '<path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3M8 15h8"/>',
    civic: '<path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z"/>',
    ethic: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5l4.5 4.5-4.5 4.5L7.5 12z"/>',
    origin: '<circle cx="12" cy="12" r="5.5"/><ellipse cx="12" cy="12" rx="10" ry="3.8" transform="rotate(-25 12 12)"/>',
    other: '<circle cx="12" cy="12" r="5"/>'
  };
  const GLYPH_KIND = {variant: 'job', tradition_variant: 'tradition', authority: 'government', authority_variant: 'government', policy: 'decision', edict: 'decision'};

  const number = new Intl.NumberFormat('en', {maximumFractionDigits:4, signDisplay:'exceptZero'}).format;
  const lowerIsBetter = /\b(?:upkeep|(?<!selling )costs?|disapproval|conversion time|fail(?:ure)? probability|fees?|usage|crime|deviancy|empire size|war exhaustion|cooldown|penalty|damage taken|border friction|devastation|negative (?:leader )?traits|negative (?:cycle )?effects|test subjects (?:death|lost)|negative opinion|speed loss|trust required|purchases from|planet(?:ary)? (?:orbital )?bombardment damage|clear blocker time|mia time|windup|winddown|(?:starting|recruitment) age|difficulty|spends?|consumes?)\b/i;
  const colored = (label, benefit) => `<b class="${benefit > 0 ? 'good' : benefit < 0 ? 'bad' : ''}">${label}</b>`;
  function amount(n, inverse=false, suffix='') {
    const text = number(n);
    return colored(text + suffix, text === '0' ? 0 : inverse ? -n : n);
  }
  const percent = (rate, inverse) => amount(rate * 100, inverse, '%');
  function proseChange(before, after) {
    if (/^\s+(?:less|fewer)\b(?! likely)/i.test(after)) return -1;
    if (/^\s+(?:more|additional)\b/i.test(after)) return 1;
    if (/\b(?:reduc|decreas)\w*\b.*\bby\s*$/i.test(before)) return -1;
    if (/\bincreas\w*\b.*\bby\s*$/i.test(before)) return 1;
    if (/\b(?:produces?|provides?|gains?|consumes?|spends?|costs?|upkeep of)(?: an additional| additional| of| Influence| Unity)?\s*$/i.test(before)) return 1;
    return 0;
  }
  // Keeps a term and the punctuation after it on one line; the term itself can still wrap.
  function glueTerms(html) {
    return String(html).replace(/(?<!term-glue">)(<button\b[^>]*>(?:(?!<\/button>)[\s\S])*<\/button>)([.,;:!?])/g, '<span class="term-glue">$1$2</span>');
  }

  // A line ending in ":" followed by bullet lines is a heading with a nested list.
  // Plain lines sit at the outer level and stay plain.
  const effectBullet = /^(?:\\t|[ \t])*-[ \t]+/;
  const tightBullet = /^(?:\\t|[ \t])*-(?=[\p{L}⟦])/u;
  const isBullet = line => effectBullet.test(line) || tightBullet.test(line);
  const stripBullet = line => {
    let item = line;
    while (isBullet(item)) item = item.replace(effectBullet, '').replace(tightBullet, '');
    return item;
  };

  // Binds the renderer to the page's entry map (generated entries plus glossary terms), the
  // glossary aliases and the relation links. Every function below that reads names needs it.
  function init({entries, aliases = {}, links = new Map()}) {
    const keyword = KeywordGuide.index(entries, aliases, links, escape);
    const {link, exact} = keyword;
    const names = (text, context) => glueTerms(keyword.names(text, context));

    // An entry's game icon, or a line drawing of its kind when the game has none.
    function icon(id, eager=false) {
      const e = entries[id];
      if (e?.icon) return `<img ${eager?'':'loading="lazy" '}src="${escape(e.icon)}" alt="">`;
      return `<svg class="kind-glyph" viewBox="0 0 24 24" aria-hidden="true">${GLYPHS[GLYPH_KIND[e?.kind] || e?.kind] || GLYPHS.other}</svg>`;
    }
    // Flavor text stays plain except for the game's explicit concept references.
    function flavor(text, context) {
      let html = '', start = 0;
      for (const match of String(text).matchAll(TOKEN)) {
        const [all, guess, a, b] = match;
        html += escape(text.slice(start, match.index));
        start = match.index + all.length;
        if (!guess) html += entries[a] && a !== context ? link(a, b) : escape(b ?? a);
        else html += escape(a);
      }
      return glueTerms(html + escape(text.slice(start)));
    }
    // Links tokens and names without colouring numbers.
    function marked(text, context) {
      let html = '', start = 0;
      for (const match of String(text).matchAll(TOKEN)) {
        const [all, guess, a, b] = match;
        html += names(text.slice(start, match.index), context);
        start = match.index + all.length;
        if (!guess) { html += entries[a] && a !== context ? link(a, b) : escape(b ?? a); continue; }
        html += keyword.highlight(a, context, text.slice(0, match.index), text.slice(start));
      }
      return glueTerms(html + names(text.slice(start), context));
    }
    // One line of effect text: links, icons and signed numbers in good or bad colors.
    // Read the surrounding words before colouring numbers. Counts in "per 100 Pops" are not changes.
    function inline(text, context, render=marked) {
      // Tokens become one private-use character each, so number matching cannot split them.
      const tokens = [];
      text = String(text).replace(TOKEN, whole => String.fromCharCode(0xE000 + tokens.push(whole) - 1));
      const restore = part => part.replace(/[\uE000-\uF8FF]/g, c => tokens[c.charCodeAt(0) - 0xE000]);
      const numbers = /(?<![\w.+−/-])([+−-]?)(\d+(?:\.\d+)?)(?:\/\d+)?(?:%|[kK])?(?![\w+−-]|\/\d)/g;
      const calculation = /\b(output|upkeep|workforce): (?=[−\d])/i.exec(text);
      let html = '', start = 0;
      for (const {0:label, 1:sign, 2:value, index} of text.matchAll(numbers)) {
        if (!+value) continue;
        const end = index + label.length;
        const prefix = text.slice(start,index);
        let direction = sign === '-' || sign === '−' ? -1 : 1;
        if (calculation) {
          // Only the resource terms and the result have a sign, not the scale factors.
          if (!sign && !/(?:[:;+=] |\(limit )$/.test(prefix)) continue;
          if (calculation[1].toLowerCase() === 'upkeep') direction *= -1;
        } else {
          // The words a link shows count, not the link's placeholder. "Max:" shares the subject of its "Min:".
          const before = plain(restore(text.slice(0,index))).split(/[;.!?]|,(?! Max:)/).at(-1);
          const after = plain(restore(text.slice(end))).split(/[,;.!?]|\band\b/i,1)[0];
          if (!sign) direction = proseChange(before,after);
          if (!direction) continue;
          const sharedExpense = /\band\s*$/i.test(before) && /\b(?:spend|consume|cost)s? [^,;.!?]+$/i.test(plain(restore(text.slice(0,index))));
          if (sharedExpense || lowerIsBetter.test(before) || lowerIsBetter.test(after)) direction *= -1;
        }
        html += render(restore(prefix),context) + colored(label,direction);
        start = end;
      }
      return html + render(restore(text.slice(start)),context);
    }
    // Blank-line separated paragraphs; "- " lines become a list.
    function paragraphs(text,context,render=marked) {
      if (!text) return '';
      return text.trim().split(/\n\s*\n/).map(block => {
        const lines = block.split('\n');
        let html = '', bullets = false;
        for (const line of lines) {
          const item = line.startsWith('- ');
          if (item !== bullets) html += item ? '<ul class="effect-list">' : '</ul>';
          bullets = item;
          html += item ? `<li>${inline(line.slice(2),context,render)}</li>` : `<p>${inline(line,context,render)}</p>`;
        }
        return html + (bullets ? '</ul>' : '');
      }).join('');
    }
    // A block of effect text as the game lays it out: headings, nested lists and plain lines.
    function lines(text,context,render=marked) {
      if (!text) return '';
      const list = (items, nested) => `<ul class="effect-list${nested ? ' nested' : ''}">${items.map(({item,children}) =>
        `<li>${inline(item,context,render)}${children.length ? list(children,true) : ''}</li>`).join('')}</ul>`;
      const parse = (rows, start) => {
        const items = [];
        let i = start;
        while (i < rows.length && isBullet(rows[i])) {
          const item = stripBullet(rows[i]);
          i++;
          let children = [];
          if (item.endsWith(':') && i < rows.length && isBullet(rows[i])) {
            const nested = parse(rows, i);
            children = nested.items;
            i = nested.next;
          }
          items.push({item, children});
        }
        return {items, next: i};
      };
      return text.trim().split(/\n\s*\n/).map(block => {
        const rows = block.split('\n').map(raw => raw.trim()).filter(Boolean);
        let html = '', plainRows = [];
        const flush = () => {
          if (!plainRows.length) return;
          html += `<p>${plainRows.map(line => inline(line,context,render)).join('<br>')}</p>`;
          plainRows = [];
        };
        for (let i = 0; i < rows.length;) {
          const line = rows[i];
          if (isBullet(line)) {
            flush();
            const parsed = parse(rows, i);
            html += list(parsed.items);
            i = parsed.next;
            continue;
          }
          if (line.endsWith(':') && i + 1 < rows.length && isBullet(rows[i+1])) {
            flush();
            html += `<p class="effect-heading">${inline(line,context,render)}</p>`;
            const parsed = parse(rows, i+1);
            html += list(parsed.items, true);
            i = parsed.next;
            continue;
          }
          plainRows.push(line);
          i++;
        }
        flush();
        return html;
      }).join('');
    }
    return Object.assign(api, {link, exact, names, every: keyword.every, art: keyword.art, icon, flavor, marked, inline, paragraphs, lines});
  }

  const api = {init, plain, escape, signed: number, amount, percent, colored, lowerIsBetter, stripBullet};
  export const RichText = api;
