(() => {
  'use strict';

  const tauri = window.__TAURI__;
  const invoke = tauri?.core?.invoke;
  const menu = document.getElementById('app-menu');
  const button = document.getElementById('app-menu-btn');
  if (!menu || !button || typeof invoke !== 'function') {
    if (button) button.hidden = true;
    return;
  }
  const $ = selector => document.querySelector(selector);

  let toastTimer = 0;
  function toast(text) {
    let node = document.getElementById('app-toast');
    if (!node) {
      node = document.createElement('div');
      node.id = 'app-toast';
      node.className = 'app-toast';
      node.setAttribute('role', 'status');
      node.setAttribute('aria-live', 'polite');
      document.body.append(node);
    }
    node.textContent = text;
    node.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { node.hidden = true; }, 4500);
  }

  const items = () => [...menu.querySelectorAll('button[data-app-action]')];
  const isOpen = () => !menu.hidden;
  function close(refocus = false) {
    menu.hidden = true;
    button.setAttribute('aria-expanded', 'false');
    if (refocus) button.focus();
  }
  function open(last = false) {
    menu.hidden = false;
    button.setAttribute('aria-expanded', 'true');
    const list = items();
    (last ? list[list.length - 1] : list[0])?.focus();
  }

  button.addEventListener('click', () => { if (isOpen()) close(); else open(); });
  document.addEventListener('click', event => {
    if (isOpen() && !event.target.closest('.app-menu-wrap')) close();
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
    const list = items();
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

  // Update banner: the same flow as the planner's, for the pages before the planner opens.
  const update = (() => {
    const banner = document.createElement('aside');
    banner.id = 'app-update';
    banner.className = 'app-update';
    banner.setAttribute('role', 'status');
    banner.setAttribute('aria-live', 'polite');
    banner.hidden = true;
    banner.innerHTML = `
      <div class="app-update-head">
        <span class="app-update-mark" aria-hidden="true">↑</span>
        <div class="app-update-copy">
          <strong class="app-update-title"></strong>
          <span class="app-update-sub">A new version of Empire Architect is ready to install.</span>
        </div>
        <button class="app-update-close" type="button" aria-label="Dismiss update">×</button>
      </div>
      <div class="app-update-notes" hidden>
        <h3></h3>
        <p></p>
      </div>
      <div class="app-update-actions">
        <button class="app-update-what" type="button" aria-expanded="false">What's new</button>
        <button class="app-update-install" type="button">Update and restart</button>
      </div>
      <div class="app-update-progress" hidden>
        <div class="app-update-track"><div class="app-update-fill"></div></div>
        <span class="app-update-status" role="status" aria-live="polite"></span>
      </div>`;
    const page = document.getElementById('progress-wrap')?.closest('main');
    if (page) page.prepend(banner);
    else document.body.append(banner);
    const title = $('.app-update-title');
    const notes = $('.app-update-notes');
    const notesTitle = notes.querySelector('h3');
    const notesBody = notes.querySelector('p');
    const actions = $('.app-update-actions');
    const what = $('.app-update-what');
    const install = $('.app-update-install');
    const progress = $('.app-update-progress');
    const track = $('.app-update-track');
    const fill = $('.app-update-fill');
    const status = $('.app-update-status');
    let current = null;
    let installing = false;
    let listening = false;

    function listen() {
      if (listening || !tauri?.event?.listen) return;
      listening = true;
      tauri.event.listen('update-progress', event => {
        if (!installing) return;
        const { phase, downloaded, total } = event.payload || {};
        if (phase === 'installing') {
          track.classList.remove('busy');
          fill.style.width = '100%';
          status.textContent = 'Installing update… Empire Architect restarts when it is done.';
          return;
        }
        if (total) {
          const percent = Math.max(0, Math.min(100, Math.round((downloaded / total) * 100)));
          track.classList.remove('busy');
          fill.style.width = `${percent}%`;
          status.textContent = `Downloading update… ${percent}%`;
        } else {
          track.classList.add('busy');
          status.textContent = 'Downloading update…';
        }
      });
    }

    function show(info, openNotes = false) {
      if (installing) return;
      current = info;
      title.textContent = `Update ${info.version} available`;
      notesTitle.textContent = `What's new in ${info.version}`;
      notesBody.textContent = (info.notes || '').trim() || 'Bug fixes and improvements.';
      notes.hidden = !openNotes;
      what.setAttribute('aria-expanded', String(openNotes));
      actions.hidden = false;
      progress.hidden = true;
      track.classList.remove('busy');
      fill.style.width = '0';
      install.disabled = false;
      install.textContent = 'Update and restart';
      banner.hidden = false;
    }

    $('.app-update-close').addEventListener('click', () => { banner.hidden = true; });
    what.addEventListener('click', () => {
      const openNotes = notes.hidden;
      notes.hidden = !openNotes;
      what.setAttribute('aria-expanded', String(openNotes));
    });
    install.addEventListener('click', async () => {
      if (!current || installing) return;
      installing = true;
      listen();
      install.disabled = true;
      what.disabled = true;
      actions.hidden = true;
      progress.hidden = false;
      track.classList.add('busy');
      fill.style.width = '0';
      status.textContent = 'Starting the download…';
      try {
        await invoke('install_update');
        status.textContent = 'The update is installed. Restart Empire Architect to use it.';
      } catch (error) {
        installing = false;
        progress.hidden = true;
        actions.hidden = false;
        install.disabled = false;
        what.disabled = false;
        install.textContent = 'Try again';
        toast(`The update could not be installed: ${error?.message || error}`);
      }
    });
    return { show };
  })();

  async function checkUpdates() {
    try {
      const info = await invoke('check_update');
      if (info?.available) {
        update.show(info, true);
        return;
      }
      toast(`Empire Architect is up to date${info?.currentVersion ? ` (v${info.currentVersion})` : ''}.`);
    } catch {
      toast('Could not check for updates. Check your connection and try again.');
    }
  }

  menu.addEventListener('click', event => {
    const item = event.target.closest('[data-app-action]');
    if (!item) return;
    close();
    button.focus();
    const action = item.dataset.appAction;
    if (action === 'check-updates') {
      checkUpdates();
      return;
    }
    const calls = {
      'rebuild': () => invoke(menu.dataset.rebuild || 'rebuild_data'),
      'choose-game': () => invoke('choose', { kind: 'game' }),
      'choose-user': () => invoke('choose', { kind: 'user' }),
      'open-data': () => invoke('open_data_folder'),
      'about': () => invoke('show_about'),
      'reload': () => invoke('reload_planner'),
      'full-screen': () => invoke('full_screen'),
      'exit': () => invoke('exit_app'),
    };
    Promise.resolve(calls[action]?.()).catch(error => toast(String(error?.message || error)));
  });
})();
