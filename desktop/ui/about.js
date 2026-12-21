'use strict';

const { invoke } = window.__TAURI__.core;
const $ = id => document.getElementById(id);

function formatTime(value) {
  if (!value) return 'Not built yet';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString(undefined, {
    year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit',
  });
}

function render(info) {
  $('version').textContent = `Version ${info.version} · ${info.license} License`;
  const seconds = Number(info.buildSeconds);
  $('built').textContent = info.builtAt
    ? `${formatTime(info.builtAt)}${Number.isFinite(seconds) ? ` (${Math.round(seconds)} s)` : ''}`
    : 'Not built yet';
  $('game-version').textContent = info.gameVersion ?? 'Unknown';
  $('playset').textContent = info.mods?.length
    ? `${info.mods.length} mod${info.mods.length === 1 ? '' : 's'}: ${info.mods.join(', ')}`
    : 'No mods';
  $('game-root').textContent = info.gameRoot ?? 'Not found';
  $('user-dir').textContent = info.userDir ?? 'Not found';
  $('data-dir').textContent = info.dataDir ?? '';
}

function fit() {
  const height = Math.ceil(document.documentElement.scrollHeight);
  invoke('fit_about', { height }).catch(() => {});
}

$('close').addEventListener('click', () => invoke('close_about'));
window.addEventListener('keydown', event => {
  if (event.key === 'Escape') invoke('close_about');
});
invoke('about_info')
  .then(info => render(info))
  .catch(error => {
    $('built').textContent = `About information is unavailable: ${error}`;
  })
  .finally(() => {
    requestAnimationFrame(() => requestAnimationFrame(fit));
  });
