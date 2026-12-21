'use strict';

const { invoke } = window.__TAURI__.core;
const { listen } = window.__TAURI__.event;
const $ = id => document.getElementById(id);
const clock = seconds => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;
const STEPS = ['read', 'icons', 'write'];

function friendlyError(error) {
  if (/data folder/i.test(error)) {
    return 'Empire Architect cannot write to its data folder. Check the folder permissions, then click Retry.';
  }
  if (/does not start/i.test(error)) {
    return 'The planner core did not start. The details are in the log below.';
  }
  if (/stopped with|stopped without/i.test(error)) {
    return 'The planner core stopped before the data was finished. Open the log for the full output.';
  }
  if (/cannot find|user folder/i.test(error)) {
    return 'A folder that the build needs is missing or unreadable. Choose the folders below, then click Retry.';
  }
  return 'The planner core reported a problem while building the data. The last messages are shown below.';
}

function renderSteps(phase, building) {
  const active = STEPS.indexOf(phase);
  for (const item of $('steps').children) {
    const index = STEPS.indexOf(item.dataset.step);
    item.classList.toggle('active', building && index === active);
    item.classList.toggle('done', building && index < active);
    if (!building) item.classList.remove('active', 'done');
  }
}

function render(status) {
  const building = status.state === 'building';
  const failed = status.state === 'failed';
  const missing = status.state === 'missing';
  document.body.dataset.state = status.state;

  $('eyebrow').textContent = building ? 'Building data' : failed ? 'Build problem' : 'Folder needed';
  const missingTitle = status.gameRoot ? 'Stellaris user folder not found' : 'Stellaris was not found';
  $('title').textContent = building
    ? 'Building your planner data'
    : failed
      ? 'The planner data could not be built'
      : missingTitle;
  $('message').textContent = {
    building: 'Empire Architect is reading your game and active mods. The planner opens when the build is done.',
    failed: 'The planner data could not be built. You can retry, or open the log to see what happened.',
    missing: status.gameRoot
      ? 'Empire Architect cannot find the Stellaris user folder. Choose the folder that holds dlc_load.json.'
      : 'Empire Architect cannot find Stellaris. Choose the folder that holds stellaris.exe and the common folder.',
  }[status.state] ?? '';

  $('steps').hidden = !building;
  $('progress-wrap').hidden = !building;
  $('error-panel').hidden = !failed;
  $('missing-panel').hidden = !missing;
  $('folder-actions').hidden = building || missing;

  if (building) {
    const fraction = Math.max(0, Math.min(1, Number(status.fraction) || 0));
    const percent = Math.round(fraction * 100);
    $('bar').style.width = `${percent}%`;
    $('bar-track').setAttribute('aria-valuenow', String(percent));
    renderSteps(status.phase, true);
    const phase = {
      read: 'Step 1 of 3 · Reading the game and playset',
      icons: `Step 2 of 3 · Converting icons (${(status.icons ?? 0).toLocaleString()})`,
      write: 'Step 3 of 3 · Writing the planner data',
    }[status.phase] ?? 'Starting the build';
    $('phase').textContent = phase;
    const elapsed = Number(status.seconds) || 0;
    const estimate = Number(status.estimate?.seconds) || 0;
    const remaining = Math.max(0, estimate - elapsed);
    $('elapsed').textContent = estimate > 0
      ? `${clock(elapsed)} elapsed · about ${clock(remaining)} left`
      : `${clock(elapsed)} elapsed`;
  } else {
    renderSteps('', false);
  }

  if (failed) {
    const error = status.error ?? 'The build failed without a message.';
    $('error-message').textContent = friendlyError(error);
    $('error').textContent = error;
  }

  if (missing) {
    $('missing-title').textContent = missingTitle;
    $('missing-message').textContent = status.gameRoot
      ? `The app looked in ${status.expectedUserDir}. Choose the folder that holds dlc_load.json and the mod folder. The Stellaris launcher writes dlc_load.json when it starts the game.`
      : 'Choose the folder that holds stellaris.exe and the common folder.';
  }

  $('game').textContent = status.gameRoot ?? 'Not found';
  $('user').textContent = status.userDir ?? `Not found. The app looked in ${status.expectedUserDir}`;
  $('mods').textContent = status.mods
    ? (status.mods.length ? `${status.mods.length} mod${status.mods.length === 1 ? '' : 's'}: ${status.mods.join(', ')}` : 'No mods')
    : 'Waiting for the playset';
}

function setCopyStatus(text, bad = false) {
  const node = $('copy-status');
  node.textContent = text;
  node.classList.toggle('bad', bad);
}

$('retry').addEventListener('click', () => {
  setCopyStatus('');
  invoke('retry');
});
$('open-log').addEventListener('click', async () => {
  try {
    await invoke('open_log');
  } catch (error) {
    setCopyStatus(String(error), true);
  }
});
$('copy-log').addEventListener('click', async () => {
  try {
    await invoke('copy_log');
    setCopyStatus('Log copied.');
  } catch (error) {
    setCopyStatus(String(error), true);
  }
});
for (const id of ['choose-game', 'missing-game']) {
  $(id).addEventListener('click', () => invoke('choose', { kind: 'game' }));
}
for (const id of ['choose-user', 'missing-user']) {
  $(id).addEventListener('click', () => invoke('choose', { kind: 'user' }));
}

listen('status', event => render(event.payload));
invoke('status').then(render);
