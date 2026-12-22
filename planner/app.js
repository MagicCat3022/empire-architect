const $ = id => document.getElementById(id);
if (!globalThis.DATA) {
  for (const selector of ['#nav', '#build', '#inspector', '.menu-wrap', '.mobile-bar']) {
    const el = /** @type {HTMLElement} */ (document.querySelector(selector));
    if (el) el.style.display = 'none';
  }
  $('workspace').style.gridTemplateColumns = 'minmax(0, 1fr)';
  $('stage-body').innerHTML = `<div class="empty-state" style="width:100%;max-width:36rem;padding:1.5rem 1rem">
    <h2>The game data has not been built yet</h2>
    <p>Open Empire Architect from the Start menu, or ask whoever runs this page to rebuild the game data.</p>
    <button onclick="location.reload()">Try again</button>
  </div>`;
} else {
  import('./app/main.js');
}
