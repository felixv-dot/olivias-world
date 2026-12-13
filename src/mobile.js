// Phone helpers: no accidental zooming, full screen, and an "add to Home Screen" tip.
import { state, save } from './state.js';
import { el } from './ui.js';

const standalone = () => window.matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches || navigator.standalone === true;
const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const touch = window.matchMedia('(pointer: coarse)').matches;

export function setupMobile() {
  // iOS ignores user-scalable=no; stop pinch zoom (double-tap zoom is off via touch-action: manipulation).
  document.addEventListener('gesturestart', (e) => e.preventDefault());
  // No "save image / copy" menu on long-press.
  document.addEventListener('contextmenu', (e) => { if (touch) e.preventDefault(); });
  // Keep the page from scrolling under the game.
  // Lists that can scroll (shop, album, journal, decorate drawer, popups…) still scroll.
  // A finger that wiggles a few pixels is still a tap: don't cancel those moves, or iPhone Safari drops the button's click.
  document.addEventListener('touchmove', (e) => {
    if (!e.cancelable) return;
    const t = e.touches[0];
    if (tapStart && t && Math.hypot(t.clientX - tapStart.x, t.clientY - tapStart.y) < 14 && tapStart.button) return;
    if (e.target.closest?.('canvas, .scene-wrap') || !inScroller(e.target)) e.preventDefault();
  }, { passive: false });
  setupTapSafetyNet();
}

// ---------- every button answers a tap ----------
// If the phone forgets to send "click" after a clean tap on a button, send it ourselves (once).
const TAPPABLE = 'button, .planet, [role="button"], .dialog, .photo-card, .quest-card';
let tapStart = null;
function setupTapSafetyNet() {
  document.addEventListener('touchstart', (e) => {
    const t = e.touches[0];
    if (e.touches.length !== 1 || !t) { tapStart = null; return; }
    tapStart = { x: t.clientX, y: t.clientY, at: performance.now(), button: e.target.closest?.(TAPPABLE) || null, clicked: false };
  }, { passive: true, capture: true });
  document.addEventListener('click', () => { if (tapStart) tapStart.clicked = true; }, true);
  document.addEventListener('touchend', (e) => {
    const s = tapStart;
    const t = e.changedTouches[0];
    if (!s?.button || !t) return;
    if (Math.hypot(t.clientX - s.x, t.clientY - s.y) > 14 || performance.now() - s.at > 900) return;
    const btn = s.button;
    setTimeout(() => {
      if (s.clicked || !btn.isConnected || btn.disabled) return;
      s.clicked = true;
      btn.click();
    }, 380);
  }, { passive: true, capture: true });
}

// Is the touch inside something that can actually scroll (up/down or sideways)?
function inScroller(node) {
  for (let n = node instanceof Element ? node : node?.parentElement; n && n !== document.body; n = n.parentElement) {
    const cs = getComputedStyle(n);
    if ((/(auto|scroll)/.test(cs.overflowY) && n.scrollHeight > n.clientHeight + 1) || (/(auto|scroll)/.test(cs.overflowX) && n.scrollWidth > n.clientWidth + 1)) return true;
  }
  return false;
}

let deferredPrompt = null;
window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferredPrompt = e; });

async function goFullscreen() {
  try {
    await document.documentElement.requestFullscreen({ navigationUI: 'hide' });
    await screen.orientation?.lock?.('landscape');
  } catch { /* not supported */ }
}

// A small banner on the galaxy screen for phones that aren't playing full screen yet.
export function installTip() {
  if (!touch || standalone() || state.hideInstallTip) return null;
  const canFull = !!document.documentElement.requestFullscreen && !isIOS;
  const tip = el('div', 'install-tip');
  const text = isIOS
    ? 'Play full screen: tap <b>Share</b> <span class="ios-share">⬆︎</span> then <b>Add to Home Screen</b>'
    : 'Play full screen for the best fun!';
  tip.innerHTML = `<span>${text}</span>`;
  if (!isIOS) {
    const b = el('button', 'btn small', deferredPrompt ? '📲 Install' : '⛶ Full screen');
    b.onclick = async () => {
      if (deferredPrompt) { deferredPrompt.prompt(); deferredPrompt = null; }
      else if (canFull) await goFullscreen();
      tip.remove();
    };
    tip.append(b);
  }
  const x = el('button', 'tip-x', '✕');
  x.setAttribute('aria-label', 'Hide tip');
  x.onclick = () => { state.hideInstallTip = true; save(); tip.remove(); };
  tip.append(x);
  return tip;
}
