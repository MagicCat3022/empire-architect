'use strict';

const { invoke } = window.__TAURI__.core;
const { listen } = window.__TAURI__.event;
const $ = id => document.getElementById(id);
const clock = seconds => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;

function render(status) {
  const building = status.state === 'building';
  $('message').textContent = {
    building: 'Building the planner data from your game and playset. The planner opens when the build is done.',
    failed: 'The planner data could not be built.',
    missing: status.gameRoot
      ? 'The app cannot find the Stellaris user folder. Choose the folder that holds dlc_load.json.'
      : 'The app cannot find Stellaris. Choose the folder that holds stellaris.exe.',
  }[status.state];

  $('bar').hidden = status.state === 'failed' || status.state === 'missing';
  if (building) $('bar').value = status.fraction;
  else $('bar').removeAttribute('value');

  const phase = { read: 'Reading the game and mod files', icons: `Converting icons: ${status.icons?.toLocaleString()}`, write: 'Writing the planner data' }[status.phase];
  $('phase').textContent = building ? `${phase} · ${clock(status.seconds)} of about ${clock(status.estimate.seconds)}` : '';

  $('error').hidden = status.state !== 'failed';
  $('error').textContent = status.error ?? '';
  $('retry').hidden = status.state !== 'failed';
  $('choose-game').hidden = $('choose-user').hidden = building;

  $('game').textContent = status.gameRoot ?? 'Not found';
  $('user').textContent = status.userDir ?? `Not found. The app looked in ${status.expectedUserDir}`;
  $('mods').textContent = status.mods ? (status.mods.length ? `${status.mods.length} mods: ${status.mods.join(', ')}` : 'No mods') : '';
}

$('retry').addEventListener('click', () => invoke('retry'));
$('choose-game').addEventListener('click', () => invoke('choose', { kind: 'game' }));
$('choose-user').addEventListener('click', () => invoke('choose', { kind: 'user' }));
listen('status', event => render(event.payload));
invoke('status').then(render);
