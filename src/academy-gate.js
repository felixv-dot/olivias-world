// The Magic Academy gate: after the Star Map is complete, solve 20 riddles in 5 minutes to open the new planet.
import { state, save } from './state.js';
import { el } from './ui.js';
import { earn } from './economy.js';
import { sfx } from './sfx.js';
import { RIDDLES } from './riddles.js';

export const GOAL = 20;
export const SECONDS = 5 * 60;

const story = () => (state.story ||= { q: {}, pieces: [], notes: [] });
export const mapComplete = () => story().q?.attic === 'done';
export const academyOpen = () => !!story().academy;
export const gateWaiting = () => mapComplete() && !academyOpen();

const shuffle = (a) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

// The invitation popup. onOpen() is called once the academy is unlocked.
export function gateInvite(root, { onOpen } = {}) {
  const ov = el('div', 'modal gate-modal');
  const card = el('div', 'modal-card gate-card');
  card.innerHTML = `<div class="gate-castle">🏰✨</div>
    <h2>Magic Academy is calling!</h2>
    <p>The Star Map shows a hidden planet. Its gates open only for clever explorers:</p>
    <p class="gate-goal">Solve <b>${GOAL} riddles</b> in <b>5 minutes</b>!</p>
    <p class="dim">A wrong answer just moves on to the next riddle. You can try as many times as you like.</p>`;
  const row = el('div', 'opt-row');
  const go = el('button', 'btn', 'Start the challenge! ⏱️');
  const later = el('button', 'btn alt', 'Later');
  row.append(go, later);
  card.append(row);
  ov.append(card);
  root.append(ov);
  later.onclick = () => ov.remove();
  go.onclick = () => { ov.remove(); riddleChallenge(root, { onOpen }); };
}

export function riddleChallenge(root, { onOpen } = {}) {
  const ov = el('div', 'modal gate-modal');
  const card = el('div', 'modal-card gate-card challenge');
  ov.append(card);
  root.append(ov);
  let deck = shuffle(RIDDLES), solved = 0, left = SECONDS, timer = null, over = false, lock = false;

  const head = el('div', 'ch-head');
  const clock = el('div', 'ch-clock');
  const count = el('div', 'ch-count');
  const bar = el('div', 'ch-bar', '<i></i>');
  head.append(count, clock);
  const q = el('div', 'ch-q');
  const opts = el('div', 'ch-opts');
  const note = el('div', 'ch-note');
  const x = el('button', 'modal-x', '✕');
  x.setAttribute('aria-label', 'Stop');
  card.append(head, bar, q, opts, note, x);
  x.onclick = () => { stop(); ov.remove(); };

  const fmt = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  function paint() {
    clock.textContent = `⏱️ ${fmt(left)}`;
    clock.classList.toggle('hurry', left <= 30);
    count.innerHTML = `🧩 <b>${solved}</b> / ${GOAL}`;
    bar.firstElementChild.style.width = (solved / GOAL) * 100 + '%';
  }
  function stop() { over = true; clearInterval(timer); }
  function next() {
    if (!deck.length) deck = shuffle(RIDDLES);
    const r = deck.pop();
    q.textContent = r.q;
    opts.innerHTML = '';
    lock = false;
    shuffle(r.a.map((t, i) => [t, i])).forEach(([t, i]) => {
      const b = el('button', 'btn alt ch-opt', t);
      b.onclick = () => answer(b, i === r.c, r);
      opts.append(b);
    });
  }
  function answer(b, right, r) {
    if (lock || over) return;
    lock = true;
    if (right) {
      solved++; sfx.pop?.(); b.classList.add('right');
      note.textContent = ['Correct! ✨', 'Yes! 🌟', 'Brilliant! 🎉', 'You got it! 💫'][solved % 4];
      paint();
      if (solved >= GOAL) { setTimeout(win, 450); return; }
    } else {
      sfx.drop?.(); b.classList.add('wrong');
      opts.querySelectorAll('.ch-opt').forEach((o) => { if (o.textContent === r.a[r.c]) o.classList.add('right'); });
      note.textContent = 'Not this time — here comes another one!';
    }
    setTimeout(() => { if (!over) next(); }, right ? 450 : 1100);
  }
  function timeUp() {
    stop();
    sfx.drop?.();
    card.innerHTML = `<div class="gate-castle">⏰</div><h2>Time's up!</h2>
      <p>You solved <b>${solved}</b> riddle${solved === 1 ? '' : 's'}. You need ${GOAL} to open the gates.</p>
      <p class="dim">Every try makes you faster — the riddles mix up each time!</p>`;
    const row = el('div', 'opt-row');
    const again = el('button', 'btn', 'Try again! 🔄');
    const close = el('button', 'btn alt', 'Later');
    again.onclick = () => { ov.remove(); riddleChallenge(root, { onOpen }); };
    close.onclick = () => ov.remove();
    row.append(again, close);
    card.append(row);
  }
  function win() {
    stop();
    story().academy = true;
    save();
    earn(100);
    sfx.win?.();
    card.innerHTML = `<div class="gate-castle big">🏰🌟</div><h2>The gates are open!</h2>
      <p>You solved ${GOAL} riddles with <b>${fmt(left)}</b> to spare. Welcome to <b>Magic Academy</b>!</p>
      <p>+100 🪙</p>`;
    const go = el('button', 'btn', 'Fly to Magic Academy! ✨');
    go.onclick = () => { ov.remove(); onOpen?.(); };
    card.append(go);
  }
  timer = setInterval(() => {
    if (over) return;
    left--;
    paint();
    if (left <= 0) timeUp();
  }, 1000);
  // stop the clock if this screen goes away
  const watch = setInterval(() => { if (!ov.isConnected) { stop(); clearInterval(watch); } }, 1000);
  paint();
  next();
}
