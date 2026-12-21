(() => {
  'use strict';
  // The desktop app injects window.__TAURI__. The plain web page has no desktop chrome.
  const tauri = window.__TAURI__;
  if (!tauri || !tauri.core || typeof tauri.core.invoke !== 'function') return;
  const { invoke } = tauri.core;

  const CHECK_KEY = 'empireArchitect.updateCheckedAt';
  const DAY = 24 * 60 * 60 * 1000;
  const STYLE = `
.desktop-menu-wrap { margin-left: calc(.35rem - var(--gutter, 1rem)); padding: 0 var(--gutter, 1rem) 0 0; }
.desktop-menu-btn { letter-spacing: .06em; }
.desktop-menu {
  position: absolute;
  top: calc(100% - .5rem);
  right: var(--gutter, 1rem);
  z-index: 30;
  display: grid;
  width: max-content;
  min-width: 14.5rem;
  padding: .3rem;
  background: var(--surface, #171d25);
  border: 1px solid var(--border-strong, #5f6e82);
  box-shadow: 0 1rem 2.5rem #0009;
}
.desktop-menu button {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1.2rem;
  padding: .55rem .8rem;
  border: none;
  border-radius: 0;
  background: none;
  box-shadow: none;
  color: var(--text, #efeadc);
  font: 500 .92rem/1.35 var(--font-body, 'Segoe UI', Tahoma, sans-serif);
  text-align: left;
  white-space: nowrap;
  cursor: pointer;
}
.desktop-menu button:hover { background: var(--surface-3, #2a3544); color: white; }
.desktop-menu button:focus-visible { outline-offset: -2px; }
.desktop-menu hr { width: 100%; margin: .3rem 0; border: 0; border-top: 1px solid var(--border, #384352); }
.desktop-menu-key { color: var(--muted, #98a3b1); font-size: .8rem; font-weight: 400; }
.desktop-update, .desktop-update * { box-sizing: border-box; }
.desktop-update {
  position: fixed;
  right: 1.15rem;
  bottom: 1.15rem;
  z-index: 55;
  width: min(23rem, calc(100vw - 2rem));
  padding: .8rem .9rem .85rem;
  border: 1px solid var(--border-strong, #5f6e82);
  border-top: 2px solid var(--gold, #d2b36c);
  border-radius: 3px;
  background: linear-gradient(#1a222cfa, #10161dfa);
  box-shadow: 0 .9rem 2.4rem #000b, inset 0 1px #d6e6ff12;
  color: var(--text, #efeadc);
  font: 14px/1.45 var(--font-body, 'Segoe UI', Tahoma, sans-serif);
  font-variant-numeric: tabular-nums;
}
.desktop-update-head { display: flex; align-items: flex-start; gap: .6rem; }
.desktop-update-mark {
  display: grid;
  place-items: center;
  flex: none;
  width: 1.55rem;
  height: 1.55rem;
  border: 1px solid #3c3423;
  border-radius: 50%;
  background: linear-gradient(#1d2530, #10141a);
  color: var(--gold, #d2b36c);
  font-size: .85rem;
  line-height: 1;
}
.desktop-update-copy { display: grid; flex: 1; min-width: 0; gap: .15rem; }
.desktop-update-title { font: 600 .95rem/1.3 var(--font-body); color: var(--gold-bright, #ead49a); }
.desktop-update-sub { color: var(--muted, #98a3b1); font-size: .82rem; }
.desktop-update-close {
  flex: none;
  padding: .1rem .35rem;
  border: 0;
  background: none;
  box-shadow: none;
  color: var(--muted, #98a3b1);
  font-size: 1.05rem;
  line-height: 1;
}
.desktop-update-close:hover { color: white; background: none; }
.desktop-update-notes { margin-top: .55rem; padding-top: .55rem; border-top: 1px solid var(--border, #384352); }
.desktop-update-notes h3 { margin: 0; font: 600 .82rem/1.3 var(--font-body); color: var(--text-soft, #cfcdc3); }
.desktop-update-notes p {
  margin: .3rem 0 0;
  max-height: 8.5rem;
  overflow: auto;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  color: var(--text-soft, #cfcdc3);
  font-size: .84rem;
  line-height: 1.45;
}
.desktop-update-actions { display: flex; justify-content: flex-end; gap: .45rem; margin-top: .65rem; }
.desktop-update-actions button {
  padding: .38rem .75rem;
  border: 1px solid var(--border, #384352);
  border-radius: 2px;
  background: var(--surface-2, #1f2732) linear-gradient(#b4d2f00e, #0006101a);
  box-shadow: inset 0 1px #d6e6ff12, inset 0 -1px #05080d80;
  color: var(--text, #efeadc);
  font: 500 .86rem/1.35 var(--font-body);
  cursor: pointer;
}
.desktop-update-actions button:hover { border-color: var(--border-strong, #5f6e82); background-color: var(--surface-3, #2a3544); color: white; }
.desktop-update-actions button:disabled { opacity: .6; cursor: default; }
.desktop-update-actions .desktop-update-install {
  border-color: #8f7644;
  background: linear-gradient(#4a3d25, #2c2517);
  color: var(--gold-bright, #ead49a);
}
.desktop-update-actions .desktop-update-install:hover { border-color: var(--gold, #d2b36c); background: linear-gradient(#5a4a2c, #342b1a); color: #fff5dc; }
.desktop-update-progress { display: grid; gap: .35rem; margin-top: .65rem; }
.desktop-update-track {
  height: .5rem;
  border: 1px solid #2f3a49;
  border-radius: 999px;
  background: var(--void, #0a0d11);
  overflow: hidden;
}
.desktop-update-fill {
  width: 0;
  height: 100%;
  border-radius: inherit;
  background: linear-gradient(90deg, var(--gold, #d2b36c) 0%, var(--gold-bright, #ead49a) 55%, var(--ice, #a8cfec) 100%);
  transition: width .18s linear;
}
.desktop-update-track.busy .desktop-update-fill { width: 100%; opacity: .45; }
.desktop-update-status { color: var(--muted, #98a3b1); font-size: .8rem; }
.desktop-update-status.is-bad { color: var(--danger, #f0867c); }
.desktop-toast {
  position: fixed;
  left: 50%;
  bottom: 1.15rem;
  z-index: 56;
  translate: -50% 0;
  max-width: min(30rem, calc(100vw - 2rem));
  padding: .5rem .85rem;
  border: 1px solid var(--border-strong, #5f6e82);
  border-radius: 3px;
  background: #151c24f5;
  box-shadow: 0 .6rem 1.8rem #000a;
  color: var(--text, #efeadc);
  font: 13px/1.4 var(--font-body, 'Segoe UI', Tahoma, sans-serif);
}
html.has-update-banner .stage-foot {
  padding-right: calc(var(--gutter, 1rem) + max(0px, 23rem + 1.15rem - var(--right, 0px) + .8rem));
}
@media (max-width: 960px) {
  html.has-update-banner .stage-foot { padding-right: calc(var(--gutter, 1rem) + 23rem + 1.15rem + .8rem); }
}
`;

  function styled(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }

  function injectStyle() {
    if (document.getElementById('desktop-chrome-style')) return;
    const style = document.createElement('style');
    style.id = 'desktop-chrome-style';
    style.textContent = STYLE;
    document.head.append(style);
  }

  let toastTimer = 0;
  function toast(text) {
    let node = document.getElementById('desktop-toast');
    if (!node) {
      node = styled('div', 'desktop-toast');
      node.id = 'desktop-toast';
      node.setAttribute('role', 'status');
      node.setAttribute('aria-live', 'polite');
      document.body.append(node);
    }
    node.textContent = text;
    node.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { node.hidden = true; }, 4500);
  }

  // The app menu beside the planner's Empire menu.
  const appMenu = (() => {
    const wrap = styled('div', 'menu-wrap desktop-menu-wrap');
    const button = styled('button', 'menu-btn desktop-menu-btn', '⋯');
    button.id = 'desktop-menu-btn';
    button.type = 'button';
    button.title = 'App menu';
    button.setAttribute('aria-label', 'App menu');
    button.setAttribute('aria-haspopup', 'menu');
    button.setAttribute('aria-expanded', 'false');
    button.setAttribute('aria-controls', 'desktop-menu');
    const menu = styled('div', 'desktop-menu');
    menu.id = 'desktop-menu';
    menu.setAttribute('role', 'menu');
    menu.setAttribute('aria-labelledby', 'desktop-menu-btn');
    menu.hidden = true;

    const items = [
      ['rebuild', 'Rebuild the data from the playset', ''],
      ['choose-game', 'Choose the Stellaris folder…', ''],
      ['choose-user', 'Choose the user folder…', ''],
      ['open-data', 'Open the data folder', ''],
      [null],
      ['check-updates', 'Check for updates', ''],
      ['about', 'About', 'F1'],
      [null],
      ['reload', 'Reload', ''],
      ['full-screen', 'Full screen', 'F11'],
      ['exit', 'Exit', ''],
    ];
    for (const [action, label, key] of items) {
      if (!action) {
        menu.append(styled('hr'));
        continue;
      }
      const item = styled('button', '', label);
      item.type = 'button';
      item.tabIndex = -1;
      item.dataset.desktopAction = action;
      if (key) {
        const hint = styled('span', 'desktop-menu-key', key);
        hint.setAttribute('aria-hidden', 'true');
        item.append(hint);
      }
      menu.append(item);
    }
    wrap.append(button, menu);

    const isOpen = () => !menu.hidden;
    const focusable = () => [...menu.querySelectorAll('button[role="menuitem"], button:not([disabled])')];
    function close(refocus = false) {
      menu.hidden = true;
      button.setAttribute('aria-expanded', 'false');
      if (refocus) button.focus();
    }
    function open(last = false) {
      closeEmpireMenu();
      menu.hidden = false;
      button.setAttribute('aria-expanded', 'true');
      const list = focusable();
      (last ? list[list.length - 1] : list[0])?.focus();
    }
    function closeEmpireMenu() {
      const empireMenu = document.getElementById('menu');
      const empireButton = document.getElementById('menu-btn');
      if (empireMenu && !empireMenu.hidden) {
        empireMenu.hidden = true;
        empireButton?.setAttribute('aria-expanded', 'false');
      }
    }

    button.addEventListener('click', () => { if (isOpen()) close(); else open(); });
    document.addEventListener('click', event => {
      if (isOpen() && !wrap.contains(event.target)) close();
    });
    document.addEventListener('keydown', event => {
      if (!isOpen()) return;
      if (event.key === 'Escape') {
        event.preventDefault();
        close(true);
        return;
      }
      if (event.key === 'Tab') {
        close();
        return;
      }
      const list = focusable();
      const at = list.indexOf(document.activeElement);
      let to = -1;
      if (event.key === 'ArrowDown') to = (at + 1) % list.length;
      else if (event.key === 'ArrowUp') to = (at - 1 + list.length) % list.length;
      else if (event.key === 'Home') to = 0;
      else if (event.key === 'End') to = list.length - 1;
      if (to < 0) return;
      event.preventDefault();
      list[to].focus();
    });
    menu.addEventListener('click', event => {
      const item = event.target.closest('[data-desktop-action]');
      if (!item) return;
      close();
      button.focus();
      runAction(item.dataset.desktopAction);
    });
    return { wrap, button };
  })();

  function runAction(action) {
    if (action === 'check-updates') {
      manualCheck();
      return;
    }
    const calls = {
      'rebuild': () => invoke('rebuild_data').then(() => toast('Rebuilding the data from the playset…')),
      'choose-game': () => invoke('choose', { kind: 'game' }),
      'choose-user': () => invoke('choose', { kind: 'user' }),
      'open-data': () => invoke('open_data_folder'),
      'about': () => invoke('show_about'),
      'reload': () => invoke('reload_planner'),
      'full-screen': () => invoke('full_screen'),
      'exit': () => invoke('exit_app'),
    };
    const call = calls[action];
    if (!call) return;
    Promise.resolve(call()).catch(error => toast(String(error?.message || error)));
  }

  // The update banner. The app checks for updates once a day on start, and on demand from the menu.
  const update = (() => {
    const banner = styled('aside', 'desktop-update');
    banner.id = 'desktop-update';
    banner.setAttribute('role', 'status');
    banner.setAttribute('aria-live', 'polite');
    banner.hidden = true;

    const head = styled('div', 'desktop-update-head');
    const mark = styled('span', 'desktop-update-mark', '↑');
    mark.setAttribute('aria-hidden', 'true');
    const copy = styled('div', 'desktop-update-copy');
    const title = styled('strong', 'desktop-update-title');
    const sub = styled('span', 'desktop-update-sub', 'A new version of Empire Architect is ready to install.');
    copy.append(title, sub);
    const closeButton = styled('button', 'desktop-update-close', '×');
    closeButton.type = 'button';
    closeButton.setAttribute('aria-label', 'Dismiss update');
    head.append(mark, copy, closeButton);

    const notes = styled('div', 'desktop-update-notes');
    notes.hidden = true;
    const notesTitle = styled('h3');
    const notesBody = styled('p');
    notes.append(notesTitle, notesBody);

    const actions = styled('div', 'desktop-update-actions');
    const whatButton = styled('button', '', "What's new");
    whatButton.type = 'button';
    whatButton.setAttribute('aria-expanded', 'false');
    const installButton = styled('button', 'desktop-update-install', 'Update and restart');
    installButton.type = 'button';
    actions.append(whatButton, installButton);

    const progress = styled('div', 'desktop-update-progress');
    progress.hidden = true;
    const track = styled('div', 'desktop-update-track');
    const fill = styled('div', 'desktop-update-fill');
    track.append(fill);
    const status = styled('span', 'desktop-update-status');
    status.setAttribute('role', 'status');
    status.setAttribute('aria-live', 'polite');
    progress.append(track, status);

    banner.append(head, notes, actions, progress);
    document.body.append(banner);

    let current = null;
    let installing = false;
    let listening = false;

    const formatSize = bytes => {
      const mb = bytes / (1024 * 1024);
      return mb >= 10 ? `${mb.toFixed(0)} MB` : `${mb.toFixed(1)} MB`;
    };

    function renderProgress(event) {
      if (!installing) return;
      const { phase, downloaded, total } = event.payload || {};
      if (phase === 'installing') {
        track.classList.remove('busy');
        fill.style.width = '100%';
        status.classList.remove('is-bad');
        status.textContent = 'Installing update… Empire Architect restarts when it is done.';
        return;
      }
      if (total) {
        const percent = Math.max(0, Math.min(100, Math.round((downloaded / total) * 100)));
        track.classList.remove('busy');
        fill.style.width = `${percent}%`;
        status.textContent = `Downloading update… ${percent}% of ${formatSize(total)}`;
      } else {
        track.classList.add('busy');
        status.textContent = `Downloading update… ${formatSize(downloaded || 0)}`;
      }
    }

    function listen() {
      if (listening || !tauri.event?.listen) return;
      listening = true;
      tauri.event.listen('update-progress', renderProgress);
    }

    function show(info, openNotes = false) {
      if (installing) return;
      current = info;
      title.textContent = `Update ${info.version} available`;
      notesTitle.textContent = `What's new in ${info.version}`;
      notesBody.textContent = (info.notes || '').trim() || 'Bug fixes and improvements.';
      notes.hidden = !openNotes;
      whatButton.setAttribute('aria-expanded', String(openNotes));
      actions.hidden = false;
      progress.hidden = true;
      track.classList.remove('busy');
      fill.style.width = '0';
      status.classList.remove('is-bad');
      installButton.disabled = false;
      installButton.textContent = 'Update and restart';
      banner.hidden = false;
      document.documentElement.classList.add('has-update-banner');
    }

    whatButton.addEventListener('click', () => {
      const open = notes.hidden;
      notes.hidden = !open;
      whatButton.setAttribute('aria-expanded', String(open));
    });
    closeButton.addEventListener('click', () => {
      banner.hidden = true;
      document.documentElement.classList.remove('has-update-banner');
    });
    installButton.addEventListener('click', async () => {
      if (!current || installing) return;
      installing = true;
      listen();
      installButton.disabled = true;
      whatButton.disabled = true;
      actions.hidden = true;
      progress.hidden = false;
      track.classList.add('busy');
      fill.style.width = '0';
      status.classList.remove('is-bad');
      status.textContent = 'Starting the download…';
      try {
        await invoke('install_update');
        status.textContent = 'The update is installed. Restart Empire Architect to use it.';
      } catch (error) {
        installing = false;
        progress.hidden = true;
        actions.hidden = false;
        installButton.disabled = false;
        whatButton.disabled = false;
        installButton.textContent = 'Try again';
        toast(`The update could not be installed: ${error?.message || error}`);
      }
    });
    return { show, isInstalling: () => installing };
  })();

  function markChecked() {
    try { localStorage.setItem(CHECK_KEY, String(Date.now())); } catch {}
  }

  function dueForCheck() {
    try {
      const at = Number(localStorage.getItem(CHECK_KEY) || 0);
      return !at || Date.now() - at >= DAY;
    } catch {
      return true;
    }
  }

  async function check() {
    return invoke('check_update');
  }

  async function autoCheck() {
    if (!dueForCheck()) return;
    markChecked();
    try {
      const info = await check();
      if (info?.available) update.show(info);
    } catch {
      // Offline or the update server is unreachable: stay quiet.
    }
  }

  async function manualCheck() {
    try {
      const info = await check();
      markChecked();
      if (info?.available) {
        update.show(info, true);
        return;
      }
      toast(`Empire Architect is up to date (v${info?.currentVersion || '1.0.0'}).`);
    } catch {
      toast('Could not check for updates. Check your connection and try again.');
    }
  }

  injectStyle();
  const anchor = document.querySelector('.topbar .menu-wrap');
  if (anchor) anchor.after(appMenu.wrap);
  autoCheck();
})();
