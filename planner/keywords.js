(() => {
  'use strict';

  // Prefer the longest display name. A resource such as Food can also start a building name.
  function index(entries, aliases, links, escape) {
    const roots = new Map();
    const ranks = {resource: 6, job: 5, ethic: 4, variant: 2, concept: 1};
    const tokens = /[\p{L}\p{N}]+(?:[’'‑-][\p{L}\p{N}]+)*/gu;
    const normalize = s => s.toLowerCase().replaceAll('’', "'").replaceAll('‑', '-');
    for (const e of Object.values(entries)) {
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
      }
    }
    function link(id, label) {
      const e = entries[id];
      if (!e) return escape(label);
      return `<button type="button" class="term term-${e.kind}" data-action="inspect" data-value="${escape(id)}" aria-haspopup="dialog">${escape(label || e.name)}</button>`;
    }
    function rich(text, context) {
      if (!text) return '';
      const words = [...text.matchAll(tokens)];
      let html = '', start = 0;
      for (let i = 0; i < words.length; i++) {
        let node = roots, best, end;
        for (let j = i; j < words.length; j++) {
          if (j > i && !/^\s+$/.test(text.slice(words[j-1].index + words[j-1][0].length, words[j].index))) break;
          node = node.get(normalize(words[j][0]));
          if (!node) break;
          if (node.ids) { best = node.ids; end = j; }
        }
        if (!best) continue;
        const from = words[i].index, to = words[end].index + words[end][0].length;
        const label = text.slice(from,to);
        i = end;
        if (best.has(context)) continue;
        let id, score = -1;
        for (const key of best) {
          const entry = entries[key];
          if (entry.kind==='concept' && /[:_]trait_/.test(key) && label===label.toLowerCase()) continue;
          const canonical = key === normalize(entry.name).replaceAll(' ','_');
          const rank = (links.get(context)?.has(key) ? 10 : 0) + (ranks[entry.kind] ?? 3) + (canonical ? .5 : 0);
          if (rank > score) { id = key; score = rank; }
        }
        if (!id) continue;
        html += escape(text.slice(start,from)) + link(id,label);
        start = to;
      }
      return html + escape(text.slice(start));
    }
    return {link, rich};
  }

  function install(preview) {
    const tip = document.createElement('aside');
    tip.id = 'game-tip';
    tip.popover = 'manual';
    tip.setAttribute('role','tooltip');
    const selector = '[data-action="inspect"], [data-action="focus"], .ethic-node, .authority-tile, [data-job-focus]';
    let anchor, timer;
    function hide() {
      clearTimeout(timer);
      if (!anchor) return;
      anchor.removeAttribute('aria-describedby');
      anchor = null;
      if (tip.matches(':popover-open')) tip.hidePopover();
    }
    function show(el) {
      if (!el.isConnected || !el.getClientRects().length) return hide();
      const html = preview(el.dataset.value || el.dataset.jobFocus, el);
      if (!html) return hide();
      const host = el.closest('dialog') || document.body;
      if (tip.parentElement !== host) host.append(tip);
      tip.innerHTML = html;
      tip.showPopover();
      el.setAttribute('aria-describedby',tip.id);
      place(el);
    }
    function place(el) {
      const r = el.getBoundingClientRect();
      const {width,height} = tip.getBoundingClientRect();
      const gap = 9, maxX = innerWidth - width - gap, maxY = innerHeight - height - gap;
      let x = r.right + gap, y = r.top - 12;
      if (x > maxX || (r.left > innerWidth/2 && r.left > width + 2*gap)) {
        if (r.left > width + 2*gap) x = r.left - width - gap;
        else {
          x = (r.left+r.right-width)/2;
          y = r.bottom+gap <= maxY ? r.bottom+gap : r.top-height-gap;
        }
      }
      tip.style.left = `${Math.max(gap, Math.min(x,maxX))}px`;
      tip.style.top = `${Math.max(gap, Math.min(y,maxY))}px`;
    }
    function enter(event) {
      if (event.pointerType === 'touch' || tip.contains(event.target)) return;
      const el = event.target.closest(selector);
      if (!el || (el.hasAttribute('data-job-focus') && event.target.closest('button'))) return;
      if (el === anchor) {
        if (tip.matches(':popover-open')) clearTimeout(timer);
        return;
      }
      hide();
      anchor = el;
      timer = setTimeout(()=>show(el),event.type==='focusin' ? 0 : 200);
    }
    function leave(event) {
      if (!anchor || !anchor.contains(event.target) || anchor.contains(event.relatedTarget)) return;
      if (event.type==='pointerout' && anchor.matches(':focus-visible')) return;
      if (tip.matches(':popover-open') && event.type==='pointerout') timer = setTimeout(hide,200);
      else hide();
    }
    document.addEventListener('pointerover', enter);
    document.addEventListener('pointerout', leave);
    tip.addEventListener('pointerenter',()=>clearTimeout(timer));
    tip.addEventListener('pointerleave',hide);
    document.addEventListener('focusin', event => { if (event.target.matches(':focus-visible')) enter(event); });
    document.addEventListener('focusout',leave);
    document.addEventListener('keydown',event=>{
      if (event.key==='Escape' && tip.matches(':popover-open')) {
        event.preventDefault();
        hide();
      }
    });
    document.addEventListener('click',hide,true);
    document.addEventListener('scroll',event=>{
      if (!anchor || event.target===tip) return;
      // Tab can scroll a newly focused term into view after focusin fires.
      if (anchor.matches(':focus-visible')) {
        const box = anchor.getBoundingClientRect();
        const view = anchor.closest('.panel,.modal-body')?.getBoundingClientRect();
        if (box.bottom > (view?.top ?? 0) && box.top < (view?.bottom ?? innerHeight)) {
          if (tip.matches(':popover-open')) place(anchor);
          return;
        }
      }
      hide();
    },true);
    window.addEventListener('resize',hide);
    window.addEventListener('blur',hide);
  }
  globalThis.KeywordGuide = {index, install};
})();
