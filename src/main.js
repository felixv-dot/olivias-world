// Olivia's World — screen navigation.
import { state } from './state.js';
import { resume } from './accounts.js';
import { welcomeScreen } from './welcome.js';
import { editorScreen } from './editor.js';
import { rosterScreen } from './roster.js';
import { galaxyScreen } from './galaxy.js';
import { sceneScreen } from './scene.js';
import { SCENES } from './scenes/index.js';
import { setupMobile } from './mobile.js';
import { shopScreen } from './shop.js';
import { albumScreen } from './album.js';
import { journalScreen } from './journal.js';

setupMobile();

const app = document.getElementById('app');
let current = null;

const SCREENS = {
  welcome: welcomeScreen,
  editor: editorScreen,
  roster: rosterScreen,
  galaxy: galaxyScreen,
  shop: shopScreen,
  album: albumScreen,
  journal: journalScreen,
  scene: (root, ctx) => sceneScreen(root, ctx, SCENES[ctx.params.id]),
};

let lastGo = { key: '', at: 0 };
function go(name, params = {}) {
  // the same screen twice in a row (a double tap) only opens once
  const key = name + JSON.stringify(params);
  const now = performance.now();
  if (key === lastGo.key && now - lastGo.at < 500) return;
  lastGo = { key, at: now };
  // Answer the tap right away (the screen dims), then build the next screen on the next frame.
  if (!app.firstElementChild) { open(name, params); return; }
  const first = !pending;
  pending = { name, params }; // if two arrive at once, the last one wins
  if (!first) return;
  app.classList.add('switching');
  let done = false;
  const run = () => { if (done) return; done = true; const p = pending; pending = null; app.classList.remove('switching'); open(p.name, p.params); };
  requestAnimationFrame(() => setTimeout(run, 0));
  setTimeout(run, 120); // frames can be paused (background tab): don't wait for them
}
let pending = null;
function open(name, params) {
  try { current?.destroy?.(); } catch (e) { console.error('leaving screen failed', e); }
  app.innerHTML = '';
  try {
    current = SCREENS[name](app, { go, params });
  } catch (e) {
    // never leave the player on an empty screen
    console.error('opening screen failed', name, params, e);
    app.innerHTML = '';
    current = name === 'galaxy' ? null : SCREENS.galaxy(app, { go, params: {} });
  }
}

// Resume the last player (account or guest); otherwise show the welcome screen.
app.innerHTML = '<div class="loading">✨ Loading…</div>';
resume().then((ok) => {
  if (!ok) go('welcome');
  else if (state.chars.length) go('galaxy');
  else go('editor', { newKind: 'kid', first: true });
}).catch(() => go('welcome'));

// Handy for testing from the browser console: __ow.go('scene', { id: 'park' })
window.__ow = { go };
