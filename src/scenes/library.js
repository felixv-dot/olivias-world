// Spell Library (Magic Academy) — isometric library with tall bookshelves, a rolling ladder, a reading nook and a big
// round window. Tap a bookshelf and a book flies out with a fun spell; play "Find the book" at the card drawers;
// Snoozle the sleepy owl wakes up when tapped; a star hides under the pile of books by the ladder.
import { room, roomShell, isoItem, at, shades, proj, isoDef, wallDef } from '../iso.js';
import { INK, svg, text, starPath } from './common.js';
import { PRESETS } from '../avatar.js';
import { academyBackdrop } from './potions.js';

const R = room({ cols: 9, rows: 8, ox: 768, oy: 330, wallH: 300 });
R.charScale = 0.6;

const WOOD = '#A57B55', WOOD_L = '#D9B48A', WOOD_D = '#7A5640', CREAM = '#FBF7EF', LILAC = '#B79CF0', TEAL = '#7FCFC4', TEAL_D = '#3CC7B8', SKY = '#9CC8EE', SUN = '#F5DE7A', NIGHT = '#2F3266';
const line = 'stroke="#3E3252" stroke-opacity=".5" stroke-width="1.4"';
const pp = (arr) => arr.map((p) => p.map((n) => n.toFixed(1)).join(',')).join(' ');
const P = (u, v, z, fn, w = 0.1, d = 0.1) => ({ svg: fn(...at(u, v, z)), u, v, z, w, d });
const sprite = (fw, fd, h, fn) => (it) => isoItem(fw, fd, h, [P(fw / 2, fd / 2, 0, (x, y) => fn(x, y, it), fw, fd)]);
const shadow = (cx, cy, rx, ry = 10, op = 0.14) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${INK}" opacity="${op}"/>`;
const bump = (it, cls) => { it.el.classList.remove(cls); void it.el.offsetWidth; it.el.classList.add(cls); };
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const shuffle = (a) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const n1 = (v) => v.toFixed(1);
const BOOKC = ['#B79CF0', '#7FCFC4', '#9CC8EE', '#F5DE7A', '#3CC7B8', '#C9B8F2', '#E2C29C', '#AFD6F7', '#7A64B0', '#4D5C9A'];

// ---------- background: night backdrop + library shell (wood panels + starry wallpaper) ----------
const paper = (c, d, s) => `<rect width="80" height="300" fill="${c}"/><rect width="80" height="96" y="204" fill="${s}"/><path d="M0 204 H80" stroke="${d}" stroke-width="4"/><path d="M0.5 204 V300 M40 204 V300" stroke="${d}" stroke-opacity=".5" stroke-width="2"/>
  <path d="M20 40 l3 7 7 1 -5 5 1.5 7 -6.5 -3.5 -6.5 3.5 1.5 -7 -5 -5 7 -1 z" fill="#FFF6D2" opacity=".5"/><circle cx="60" cy="110" r="3" fill="#FFF6D2" opacity=".45"/><circle cx="58" cy="26" r="2" fill="#FFF6D2" opacity=".4"/>
  <path d="M60 150 l2 5 5 .7 -3.6 3.5 1 5 -4.4 -2.4 -4.4 2.4 1 -5 -3.6 -3.5 5 -.7 z" fill="#FFF6D2" opacity=".4"/>`;
const bg = ({ weather }) => {
  const aurora = weather === 'aurora';
  const [lx] = proj(R, 0, R.rows), [rx] = proj(R, R.cols, 0), [, fy] = proj(R, R.cols, R.rows);
  return svg(1600, 900, `
  ${academyBackdrop(weather, 'lb-bd')}
  <defs>
    <pattern id="lb-wl" width="80" height="300" patternUnits="userSpaceOnUse" patternTransform="matrix(1,-0.5,0,1,0,${(R.oy + R.ox / 2) % 300})">${paper('#6A6AA8', '#4E4C86', '#9C7452')}</pattern>
    <pattern id="lb-wr" width="80" height="300" patternUnits="userSpaceOnUse" patternTransform="matrix(1,0.5,0,1,0,${R.oy - R.ox / 2})">${paper('#5E5E9C', '#46447C', '#8E6848')}</pattern>
    <linearGradient id="lb-light" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${aurora ? '#BDF2EA' : '#DDEBFF'}" stop-opacity=".45"/><stop offset="1" stop-color="#DDEBFF" stop-opacity="0"/></linearGradient>
  </defs>
  <ellipse cx="${(lx + rx) / 2}" cy="${fy + 6}" rx="580" ry="46" fill="#000" opacity=".18"/>
  ${roomShell(R, { floor: '#C99A6C', floorLines: 'planks', wallL: '#6A6AA8', wallR: '#5E5E9C', wallPatternL: 'lb-wl', wallPatternR: 'lb-wr', base: WOOD_D })}
  <polygon points="${pp([proj(R, 3.6, 0.05), proj(R, 5.6, 0.05), proj(R, 6.8, 2.6), proj(R, 4.8, 2.6)])}" fill="url(#lb-light)"/>`);
};

// ---------- bookshelves ----------
function rnd(seed) { let s = seed * 9301 + 49297; return () => { s = (s * 9301 + 49297) % 233280; return s / 233280; }; }
function shelfFace(wpx, h, seed) {
  const r = rnd(seed);
  const rows = [66, 126, 186, 246].filter((y) => y < h);
  let s = `<rect x="5" y="8" width="${wpx - 10}" height="${h - 12}" fill="#5A4048"/>`;
  rows.forEach((y, ri) => {
    s += `<rect x="4" y="${y}" width="${wpx - 8}" height="7" fill="${WOOD_L}" ${line}/>`;
    let x = 8;
    while (x < wpx - 20) {
      const k = r();
      if (k < 0.08 && x < wpx - 40) { // a little star jar
        s += `<rect x="${n1(x)}" y="${y - 24}" width="16" height="24" rx="5" fill="#EAF6FA" fill-opacity=".8" ${line}/><circle cx="${n1(x + 8)}" cy="${y - 10}" r="4" fill="${SUN}"/><rect x="${n1(x + 3)}" y="${y - 28}" width="10" height="5" rx="1.5" fill="${WOOD_L}"/>`;
        x += 20; continue;
      }
      const bw = 8 + Math.floor(r() * 7), bh = 30 + Math.floor(r() * 22), c = BOOKC[Math.floor(r() * BOOKC.length)];
      if (k > 0.93 && x < wpx - 36) { // a leaning book
        s += `<rect x="${n1(x + 6)}" y="${y - bh}" width="${bw}" height="${bh}" fill="${c}" ${line} transform="rotate(-14 ${n1(x + 6)} ${y})"/>`;
        x += bw + 12; continue;
      }
      s += `<rect x="${n1(x)}" y="${y - bh}" width="${bw}" height="${bh}" fill="${c}" ${line}/><path d="M${n1(x + 1.5)} ${y - bh + 6} h${bw - 3} M${n1(x + 1.5)} ${y - 8} h${bw - 3}" stroke="#fff" stroke-opacity=".5" stroke-width="1.6"/>`;
      x += bw + 1;
    }
    if (ri === 0) s += `<rect x="${wpx / 2 - 12}" y="${y + 9}" width="24" height="9" rx="2" fill="${SUN}" ${line}/>`;
  });
  return s;
}
const bookshelf = (fw, fd, face, seed) => () => {
  const wpx = (face === 'L' ? fw : fd) * 64;
  return isoItem(fw, fd, 262, [
    { u: 0, v: 0, w: fw, d: fd, h: 250, ...shades(WOOD), [face === 'L' ? 'leftDecor' : 'rightDecor']: shelfFace(wpx, 250, seed) },
    { u: -0.04, v: -0.04, w: fw + 0.08, d: fd + 0.08, z: 250, h: 10, ...shades(WOOD_D) },
  ]);
};

// ---------- other furniture ----------
const desk = () => {
  const top = shades(WOOD_L), body = shades('#B98A5E');
  return isoItem(2.4, 1, 80, [
    { u: 0.08, v: 0.08, w: 2.24, d: 0.84, h: 70, ...body,
      leftDecor: `<rect x="10" y="10" width="${2.24 * 64 - 20}" height="50" rx="4" fill="none" ${line}/>${starPath(2.24 * 32, 35, 12, SUN, line)}${starPath(2.24 * 32 - 44, 35, 7, LILAC)}${starPath(2.24 * 32 + 44, 35, 7, TEAL)}`,
      rightDecor: `<rect x="8" y="10" width="38" height="50" rx="4" fill="none" ${line}/>` },
    { u: 0, v: 0, w: 2.4, d: 1, z: 70, h: 10, ...top },
  ]);
};
const catalog = () => {
  const c = shades('#C99A6C');
  const drawers = (wpx, cols) => Array.from({ length: cols * 4 }, (_, i) => {
    const cw = (wpx - 12) / cols, x = 6 + (i % cols) * cw, y = 8 + Math.floor(i / cols) * 24;
    return `<rect x="${n1(x + 2)}" y="${y}" width="${n1(cw - 4)}" height="20" rx="2" fill="#D9B48A" ${line}/><rect x="${n1(x + cw / 2 - 7)}" y="${y + 4}" width="14" height="6" fill="${CREAM}" stroke="${INK}" stroke-opacity=".4" stroke-width=".8"/><circle cx="${n1(x + cw / 2)}" cy="${y + 15}" r="2.2" fill="${SUN}"/>`;
  }).join('');
  return isoItem(1.4, 0.9, 140, [
    { u: 0, v: 0, w: 1.4, d: 0.9, h: 104, ...c, leftDecor: drawers(1.4 * 64, 3), rightDecor: drawers(0.9 * 64, 2) },
    { u: -0.03, v: -0.03, w: 1.46, d: 0.96, z: 104, h: 6, ...shades(WOOD) },
    P(0.35, 0.3, 110, (x, y) => `<path d="M${x - 14} ${y} q14 -30 28 0 z" fill="${SUN}" ${line}/><circle cx="${x}" cy="${y - 30}" r="3" fill="${SUN}" ${line}/><rect x="${x - 16}" y="${y - 2}" width="32" height="5" rx="2" fill="${WOOD_D}"/>`, 0.3, 0.3),
    P(1.0, 0.5, 110, (x, y) => `<path d="M${x - 18} ${y - 4} L${x} ${y + 5} L${x + 18} ${y - 4} L${x} ${y - 13} Z" fill="${CREAM}" ${line}/><path d="M${x - 18} ${y - 8} L${x} ${y + 1} L${x + 18} ${y - 8} L${x} ${y - 17} Z" fill="#fff" ${line}/><path d="M${x - 6} ${y - 9} l10 -5" stroke="${LILAC}" stroke-width="1.6"/>`, 0.4, 0.4),
  ]);
};
const nook = () => {
  const base = shades(WOOD_L), seat = shades(TEAL);
  return isoItem(0.95, 2.0, 120, [
    { u: 0, v: 0, w: 0.95, d: 2.0, h: 38, ...base, rightDecor: `<rect x="8" y="8" width="54" height="22" rx="4" fill="none" ${line}/><rect x="70" y="8" width="54" height="22" rx="4" fill="none" ${line}/>` },
    { u: 0.03, v: 0.03, w: 0.9, d: 1.94, z: 38, h: 12, ...seat },
    ...[[0.5, LILAC], [1.0, SUN], [1.5, SKY]].map(([v, c]) => P(0.22, v, 50, (x, y) => `<path d="M${x - 24} ${y + 4} Q${x - 30} ${y - 40} ${x - 4} ${y - 52} Q${x + 24} ${y - 50} ${x + 26} ${y - 8} Q${x + 2} ${y + 10} ${x - 24} ${y + 4} Z" fill="${c}" ${line}/><circle cx="${x}" cy="${y - 22}" r="3" fill="#fff" opacity=".7"/>`, 0.3, 0.4)),
  ]);
};
const armchair = () => {
  const c = shades(TEAL_D), cu = shades(TEAL);
  return isoItem(1.1, 1.0, 110, [
    { u: 0.05, v: 0.05, w: 1.0, d: 0.9, h: 36, ...c },
    { u: 0.05, v: 0.05, w: 1.0, d: 0.22, z: 0, h: 104, ...c },
    { u: 0.05, v: 0.27, w: 0.2, d: 0.68, z: 0, h: 64, ...c },
    { u: 0.85, v: 0.27, w: 0.2, d: 0.68, z: 0, h: 64, ...c },
    { u: 0.25, v: 0.27, w: 0.6, d: 0.66, z: 36, h: 12, ...cu },
    P(0.55, 0.4, 48, (x, y) => `<rect x="${x - 16}" y="${y - 30}" width="32" height="26" rx="8" fill="${SUN}" ${line}/>${starPath(x, y - 17, 6, '#fff')}`, 0.3, 0.2),
  ]);
};
const floorLamp = (it) => isoItem(0.6, 0.6, 220, [
  { u: 0.1, v: 0.1, w: 0.4, d: 0.4, h: 8, ...shades(WOOD_D) },
  { u: 0.27, v: 0.27, w: 0.06, d: 0.06, z: 8, h: 170, ...shades(WOOD_D) },
  P(0.3, 0.3, 178, (cx, cy) => `${it?.data.on ? `<circle cx="${cx}" cy="${cy}" r="80" fill="#FFF3B0" opacity=".22"/>` : ''}<path d="M${cx - 32} ${cy + 8} L${cx - 20} ${cy - 30} H${cx + 20} L${cx + 32} ${cy + 8} Z" fill="${it?.data.on ? '#FFF0A0' : LILAC}" ${line}/><path d="M${cx - 30} ${cy + 4} H${cx + 30}" stroke="${TEAL_D}" stroke-width="3"/>`, 0.6, 0.6),
]);
const cushion = (c, c2) => sprite(0.8, 0.8, 50, (x, y) => `${shadow(x, y + 4, 44, 14)}
  <path d="M${x - 46} ${y - 4} Q${x - 50} ${y - 30} ${x} ${y - 32} Q${x + 50} ${y - 30} ${x + 46} ${y - 4} Q${x} ${y + 16} ${x - 46} ${y - 4} Z" fill="${c}" ${line}/>
  <path d="M${x - 30} ${y - 22} Q${x} ${y - 30} ${x + 30} ${y - 22}" stroke="#fff" stroke-opacity=".5" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="${x}" cy="${y - 10}" r="4" fill="${c2}" ${line}/>`);
const rug = () => isoItem(4.4, 3.2, 4, [
  { u: 0, v: 0, w: 4.4, d: 3.2, h: 0, round: true, top: '#5E6CB0',
    topDecor: `<ellipse cx="2.2" cy="1.6" rx="1.95" ry="1.38" fill="none" stroke="${SUN}" stroke-width=".05"/>
      <ellipse cx="2.2" cy="1.6" rx="1.6" ry="1.1" fill="#7A86C4"/>
      ${[[1.2, 1.1], [3.0, 1.0], [2.2, 2.2], [1.4, 2.0], [3.1, 2.1], [2.2, 0.8]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r=".05" fill="${SUN}"/>`).join('')}
      <path d="M1.2 1.1 L2.2 0.8 L3.0 1.0 M1.4 2.0 L2.2 2.2 L3.1 2.1" fill="none" stroke="${SUN}" stroke-width=".015" opacity=".7"/>` },
]);
const ladder = () => isoItem(0.9, 0.35, 280, [
  P(0.45, 0.17, 0, (x, y) => {
    const lx0 = x - 26, rx0 = x + 26, top = y - 262, dx = 30;
    const rungs = Array.from({ length: 9 }, (_, i) => { const t = (i + 1) / 10; return `<path d="M${n1(lx0 + dx * t)} ${n1(y - 262 * t)} H${n1(rx0 + dx * t)}" stroke="${WOOD}" stroke-width="5" stroke-linecap="round"/>`; }).join('');
    return `${shadow(x, y + 4, 34, 8)}
      <path d="M${lx0} ${y} L${lx0 + dx} ${top} M${rx0} ${y} L${rx0 + dx} ${top}" stroke="${INK}" stroke-opacity=".55" stroke-width="9" stroke-linecap="round"/>
      <path d="M${lx0} ${y} L${lx0 + dx} ${top} M${rx0} ${y} L${rx0 + dx} ${top}" stroke="${WOOD_L}" stroke-width="6" stroke-linecap="round"/>${rungs}
      <path d="M${lx0 + dx - 4} ${top - 2} q4 -10 10 -4 M${rx0 + dx - 4} ${top - 2} q4 -10 10 -4" stroke="${SUN}" stroke-width="3" fill="none" stroke-linecap="round"/>
      <circle cx="${lx0}" cy="${y}" r="6" fill="${NIGHT}" ${line}/><circle cx="${rx0}" cy="${y}" r="6" fill="${NIGHT}" ${line}/><circle cx="${lx0}" cy="${y}" r="2" fill="${SUN}"/><circle cx="${rx0}" cy="${y}" r="2" fill="${SUN}"/>`;
  }, 0.9, 0.35),
]);
const bookPile = () => {
  const book = (u, v, z, w, d, h, c) => ({ u, v, z, w, d, h, ...shades(c), leftDecor: `<rect x="3" y="${h / 2 - 2}" width="${w * 64 - 6}" height="4" fill="${CREAM}" opacity=".8"/>`, rightDecor: `<rect x="0" y="2" width="${d * 64 - 3}" height="${h - 4}" fill="${CREAM}"/><path d="M2 ${h / 2} H${d * 64 - 5}" stroke="#E2D6C6" stroke-width="1"/>` });
  return isoItem(0.9, 0.9, 120, [
    book(0.04, 0.04, 0, 0.82, 0.8, 18, '#7A64B0'),
    book(0.08, 0.1, 18, 0.74, 0.7, 16, TEAL_D),
    book(0.03, 0.08, 34, 0.78, 0.66, 18, SUN),
    book(0.12, 0.06, 52, 0.66, 0.64, 14, SKY),
    book(0.1, 0.12, 66, 0.62, 0.56, 16, LILAC),
    P(0.42, 0.4, 82, (x, y) => `<path d="M${x - 20} ${y} L${x} ${y + 8} L${x + 20} ${y} L${x + 20} ${y - 6} L${x} ${y + 2} L${x - 20} ${y - 6} Z" fill="${NIGHT}" ${line}/><path d="M${x - 18} ${y - 6} Q${x - 9} ${y - 13} ${x} ${y} Q${x + 9} ${y - 13} ${x + 18} ${y - 6} L${x} ${y + 2} Z" fill="${CREAM}" ${line}/>`, 0.4, 0.4),
  ]);
};
const globeArt = sprite(0.8, 0.8, 190, (x, y) => `${shadow(x, y + 4, 36, 11)}
  <path d="M${x - 30} ${y + 2} L${x} ${y - 60} L${x + 30} ${y + 2} M${x} ${y + 10} L${x} ${y - 60}" fill="none" stroke="${INK}" stroke-opacity=".5" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M${x - 30} ${y + 2} L${x} ${y - 60} L${x + 30} ${y + 2} M${x} ${y + 10} L${x} ${y - 60}" fill="none" stroke="${WOOD}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
  <circle cx="${x}" cy="${y - 120}" r="52" fill="${NIGHT}" stroke="${INK}" stroke-width="2"/>
  <path d="M${x - 50} ${y - 128} Q${x} ${y - 100} ${x + 50} ${y - 112}" stroke="${LILAC}" stroke-width="7" fill="none" opacity=".7"/>
  ${[[-26, -146], [-8, -156], [14, -140], [28, -150], [-20, -112], [6, -96], [30, -104], [-34, -90]].map(([dx, dy], i) => `<circle cx="${x + dx}" cy="${y + dy}" r="${1.8 + (i % 3)}" fill="#FFF6D2"/>`).join('')}
  <path d="M${x - 26} ${y - 146} L${x - 8} ${y - 156} L${x + 14} ${y - 140} L${x + 28} ${y - 150}" stroke="#FFF6D2" stroke-width="1.2" opacity=".6" fill="none"/>
  ${starPath(x + 10, y - 120, 7, SUN)}
  <path d="M${x - 32} ${y - 156} Q${x - 40} ${y - 136} ${x - 34} ${y - 118}" stroke="#fff" stroke-width="5" opacity=".25" fill="none" stroke-linecap="round"/>
  <path d="M${x - 56} ${y - 150} A60 60 0 0 0 ${x + 40} ${y - 70}" stroke="${SUN}" stroke-width="5" fill="none"/><circle cx="${x}" cy="${y - 60}" r="5" fill="${SUN}" ${line}/>`);
const owlArt = sprite(0.7, 0.7, 230, (x, y, it) => {
  const awake = it?.data.awake;
  const by = y - 168; // owl body centre
  return `${shadow(x, y + 3, 30, 9)}
    <path d="M${x - 26} ${y + 2} L${x} ${y - 10} L${x + 26} ${y + 2}" stroke="${WOOD_D}" stroke-width="6" fill="none" stroke-linecap="round"/>
    <path d="M${x} ${y - 6} V${by + 26}" stroke="${INK}" stroke-opacity=".5" stroke-width="9" stroke-linecap="round"/><path d="M${x} ${y - 6} V${by + 26}" stroke="${WOOD}" stroke-width="6" stroke-linecap="round"/>
    <path d="M${x - 34} ${by + 28} H${x + 34}" stroke="${INK}" stroke-opacity=".5" stroke-width="9" stroke-linecap="round"/><path d="M${x - 34} ${by + 28} H${x + 34}" stroke="${WOOD_L}" stroke-width="6" stroke-linecap="round"/>
    <path d="M${x - 24} ${by - 18} L${x - 28} ${by - 40} L${x - 10} ${by - 28} Z M${x + 24} ${by - 18} L${x + 28} ${by - 40} L${x + 10} ${by - 28} Z" fill="#8FB4E4" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>
    <ellipse cx="${x}" cy="${by}" rx="28" ry="30" fill="#AFC9F0" stroke="${INK}" stroke-width="1.8"/>
    <ellipse cx="${x}" cy="${by + 8}" rx="17" ry="18" fill="${CREAM}"/>
    <path d="M${x - 8} ${by + 6} q4 3 8 0 q4 3 8 0 M${x - 8} ${by + 14} q4 3 8 0 q4 3 8 0" stroke="#D8CFEA" stroke-width="1.4" fill="none"/>
    <path d="M${x - 27} ${by - 4} Q${x - 36} ${by + 16} ${x - 20} ${by + 26} Z M${x + 27} ${by - 4} Q${x + 36} ${by + 16} ${x + 20} ${by + 26} Z" fill="#8FB4E4" stroke="${INK}" stroke-width="1.4"/>
    ${awake ? `<circle cx="${x - 11}" cy="${by - 10}" r="9" fill="#fff" stroke="${INK}" stroke-width="1.4"/><circle cx="${x + 11}" cy="${by - 10}" r="9" fill="#fff" stroke="${INK}" stroke-width="1.4"/>
      <circle cx="${x - 10}" cy="${by - 9}" r="5" fill="${INK}"/><circle cx="${x + 12}" cy="${by - 9}" r="5" fill="${INK}"/><circle cx="${x - 8}" cy="${by - 11}" r="1.8" fill="#fff"/><circle cx="${x + 14}" cy="${by - 11}" r="1.8" fill="#fff"/>`
      : `<path d="M${x - 17} ${by - 10} Q${x - 11} ${by - 5} ${x - 5} ${by - 10} M${x + 5} ${by - 10} Q${x + 11} ${by - 5} ${x + 17} ${by - 10}" stroke="${INK}" stroke-width="2" fill="none" stroke-linecap="round"/>
      ${text(x + 34, by - 38, 'z', 16, '#FFF6D2')}${text(x + 46, by - 54, 'z', 12, '#FFF6D2')}`}
    <path d="M${x - 4} ${by - 2} L${x} ${by + 5} L${x + 4} ${by - 2} Z" fill="${SUN}" stroke="${INK}" stroke-width="1"/>
    <ellipse cx="${x - 19}" cy="${by + 2}" rx="4" ry="2.4" fill="#F0B39A" opacity=".5"/><ellipse cx="${x + 19}" cy="${by + 2}" rx="4" ry="2.4" fill="#F0B39A" opacity=".5"/>
    <path d="M${x - 10} ${by + 26} v5 M${x - 6} ${by + 26} v5 M${x + 6} ${by + 26} v5 M${x + 10} ${by + 26} v5" stroke="${SUN}" stroke-width="3" stroke-linecap="round"/>
    <path d="M${x - 22} ${by - 26} Q${x - 4} ${by - 64} ${x + 24} ${by - 24} Q${x} ${by - 32} ${x - 22} ${by - 26} Z" fill="${NIGHT}" stroke="${INK}" stroke-width="1.4"/><path d="M${x + 2} ${by - 54} Q${x + 30} ${by - 60} ${x + 34} ${by - 40}" stroke="${NIGHT}" stroke-width="6" fill="none" stroke-linecap="round"/>
    ${starPath(x + 34, by - 38, 6, SUN, `stroke="${INK}" stroke-width=".8"`)}`;
});
const spellbookArt = sprite(0.6, 0.45, 80, (x, y, it) => {
  const page = (it?.data.page || 0) % 3;
  const doodle = [starPath(x - 14, y - 22, 7, SUN), `<path d="M${x - 10} ${y - 30} a8 8 0 1 0 0 14 a6 6 0 1 1 0 -14 z" fill="${SUN}"/>`, `<path d="M${x - 22} ${y - 20} q4 -10 8 0 t8 0" stroke="${TEAL_D}" stroke-width="2.4" fill="none"/>`][page];
  return `<circle cx="${x}" cy="${y - 22}" r="44" fill="#FFF3B0" opacity=".28"/><circle cx="${x}" cy="${y - 22}" r="26" fill="#FFF8D2" opacity=".35"/>
    ${shadow(x, y + 2, 34, 7)}
    <path d="M${x - 38} ${y - 6} L${x} ${y + 8} L${x + 38} ${y - 6} L${x + 38} ${y - 14} L${x} ${y} L${x - 38} ${y - 14} Z" fill="#7A64B0" ${line}/>
    <path d="M${x - 36} ${y - 14} Q${x - 18} ${y - 26} ${x} ${y - 4} L${x} ${y} L${x - 36} ${y - 12} Z" fill="${CREAM}" ${line}/>
    <path d="M${x + 36} ${y - 14} Q${x + 18} ${y - 26} ${x} ${y - 4} L${x} ${y} L${x + 36} ${y - 12} Z" fill="#FFF8E6" ${line}/>
    ${doodle}<path d="M${x + 8} ${y - 12} l18 -6 M${x + 8} ${y - 7} l16 -5" stroke="#B6AACF" stroke-width="1.4"/>
    ${[[-6, -44], [16, -50], [26, -34], [-26, -40]].map(([dx, dy], i) => starPath(x + dx, y + dy, 3 + (i % 2) * 2, i % 2 ? '#fff' : SUN)).join('')}`;
});
const deskLamp = (it) => isoItem(0.35, 0.35, 90, [
  { u: 0.06, v: 0.06, w: 0.23, d: 0.23, h: 6, ...shades(WOOD_D) },
  P(0.17, 0.17, 6, (cx, cy) => `${it?.data.on ? `<circle cx="${cx}" cy="${cy - 40}" r="56" fill="#FFF3B0" opacity=".26"/>` : ''}
    <path d="M${cx} ${cy} V${cy - 44}" stroke="${SUN}" stroke-width="4"/>
    <path d="M${cx - 24} ${cy - 40} Q${cx} ${cy - 66} ${cx + 24} ${cy - 40} Z" fill="${it?.data.on ? '#FFF0A0' : TEAL_D}" ${line}/><path d="M${cx - 24} ${cy - 40} H${cx + 24}" stroke="${TEAL_D}" stroke-width="3"/>`, 0.35, 0.35),
]);

// ---------- wall things ----------
const roundWindow = (it, sp, api) => {
  const aurora = api?.state.academyWeather === 'aurora';
  const w = sp.len, r = w / 2 - 6, cx = w / 2, cy = r + 6;
  return `<defs><clipPath id="lb-winclip"><circle cx="${cx}" cy="${cy}" r="${r}"/></clipPath></defs>
    <circle cx="${cx}" cy="${cy}" r="${r + 8}" fill="${WOOD}" ${line}/>
    <g clip-path="url(#lb-winclip)">
      <rect x="0" y="0" width="${w}" height="${2 * r + 12}" fill="${aurora ? '#2E4C70' : '#2A2C64'}"/>
      ${aurora ? `<path d="M0 ${cy - 10} C${w * 0.3} ${cy - 50} ${w * 0.6} ${cy + 10} ${w} ${cy - 40} V${cy - 10} C${w * 0.6} ${cy + 40} ${w * 0.3} ${cy - 20} 0 ${cy + 20} Z" fill="${TEAL}" opacity=".55"/>
        <path d="M0 ${cy - 40} C${w * 0.35} ${cy - 70} ${w * 0.65} ${cy - 30} ${w} ${cy - 66} V${cy - 50} C${w * 0.6} ${cy - 14} ${w * 0.35} ${cy - 52} 0 ${cy - 24} Z" fill="${LILAC}" opacity=".5"/>`
        : `<circle cx="${cx + r * 0.4}" cy="${cy - r * 0.45}" r="16" fill="#FFF6D2" opacity=".2"/><path d="M${cx + r * 0.45} ${cy - r * 0.62} a13 13 0 1 0 0 24 a10 10 0 1 1 0 -24 z" fill="#FFF3C4"/>`}
      ${[[0.2, 0.35], [0.35, 0.2], [0.3, 0.6], [0.75, 0.6], [0.6, 0.38], [0.45, 0.72], [0.85, 0.4], [0.15, 0.55]].map(([a, b], i) => `<circle cx="${n1(w * a)}" cy="${n1((2 * r + 12) * b)}" r="${1.4 + (i % 2)}" fill="#FFF6D2"/>`).join('')}
      <path d="M0 ${cy + r * 0.55} Q${w * 0.2} ${cy + r * 0.3} ${w * 0.38} ${cy + r * 0.5} L${w * 0.5} ${cy + r * 0.2} L${w * 0.58} ${cy + r * 0.48} Q${w * 0.8} ${cy + r * 0.35} ${w} ${cy + r * 0.5} V${w} H0 Z" fill="#232552"/>
      <path d="M${w * 0.5} ${cy + r * 0.2} V${cy + r * 0.05} l5 3 -5 3" stroke="${SUN}" stroke-width="2" fill="${SUN}"/>
    </g>
    <circle cx="${cx}" cy="${cy}" r="${r * 0.42}" fill="none" stroke="${WOOD_L}" stroke-width="4"/>
    <path d="M${cx} ${cy - r} V${cy + r} M${cx - r} ${cy} H${cx + r}" stroke="${WOOD_L}" stroke-width="4"/>
    <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${WOOD_D}" stroke-width="3"/>
    <rect x="${cx - r * 0.7}" y="${cy + r + 4}" width="${r * 1.4}" height="10" rx="3" fill="${WOOD_L}" ${line}/>`;
};
const garland = (it, sp) => {
  const L = sp.len, n = Math.floor(L / 46);
  const cols = [SUN, '#C9B8F2', TEAL, SKY];
  return `<path d="M0 4 Q${L / 4} 22 ${L / 2} 6 Q${L * 0.75} 22 ${L} 4" fill="none" stroke="#FFF6D2" stroke-opacity=".6" stroke-width="1.4"/>
    ${Array.from({ length: n }, (_, i) => { const x = 20 + i * 46, y = 8 + Math.abs(Math.sin(((x / L) * 2) * Math.PI)) * 12; return `<path d="M${x} ${y - 4} V${y + 4}" stroke="#FFF6D2" stroke-opacity=".6"/>${starPath(x, y + 10, 7, cols[i % 4], line)}`; }).join('')}`;
};
const starMap = (it, sp) => {
  const w = sp.len, h = 110;
  const pts = [[0.15, 0.3], [0.3, 0.22], [0.42, 0.4], [0.6, 0.3], [0.78, 0.45], [0.25, 0.7], [0.45, 0.78], [0.65, 0.65], [0.85, 0.75]];
  return `<rect x="-5" y="-5" width="${w + 10}" height="${h + 10}" rx="4" fill="${WOOD_L}" ${line}/><rect width="${w}" height="${h}" fill="${NIGHT}"/>
    <path d="M${pts.slice(0, 5).map(([a, b]) => `${n1(w * a)} ${n1(h * b)}`).join(' L')} M${pts.slice(5).map(([a, b]) => `${n1(w * a)} ${n1(h * b)}`).join(' L')}" stroke="#FFF6D2" stroke-width="1.2" opacity=".55" fill="none"/>
    ${pts.map(([a, b], i) => `<circle cx="${n1(w * a)}" cy="${n1(h * b)}" r="${2 + (i % 3)}" fill="${i % 4 ? '#FFF6D2' : SUN}"/>`).join('')}
    <circle cx="${w * 0.88}" cy="${h * 0.18}" r="9" fill="${LILAC}" opacity=".8"/><ellipse cx="${w * 0.88}" cy="${h * 0.2}" rx="15" ry="3.5" fill="none" stroke="${TEAL}" stroke-width="1.6"/>`;
};

// ---------- fun stuff ----------
const SPELLS = [
  'Twinkle-toes! ✨ Your shoes sparkle',
  'Puddle-hop! 💧 Puddles turn into trampolines',
  'Bloom-a-boom! 🌼 Flowers pop up where you walk',
  'Cocoa-cloud! ☁️ A little cloud rains warm cocoa',
  'Gigglewind! 🍃 The breeze tells jokes',
  'Lace-o-matic! 👟 Your laces tie themselves',
  'Bubble-pockets! 🫧 Bubbles float out of your pockets',
  'Lantern-friends! 🏮 Tiny lights follow you home',
  'Sock-finder! 🧦 Lost socks come back',
  'Purr-a-tune! 🐱 Cats hum your favourite song',
  'Snack-a-snap! 🍪 One cookie becomes two',
  'Feather-step! 🪶 You walk as light as a feather',
];
const PAGES = ['This page shows the Starlight Spell ⭐', 'A moon-glow charm! Your nightlight hums 🌙', 'The Swirly-Wind Spell — hold onto your hat! 🌀'];
const STARS_TALK = ['That\'s the Teapot Stars ☕✨', 'The Sleepy Cat constellation 🐱', 'Look — the Little Lantern! 🏮', 'The Dancing Snail stars 🐌✨', 'The Giant Mitten! 🧤✨'];
const bookFx = (c) => `<svg width="56" height="48" viewBox="0 0 56 48"><path d="M4 10 Q16 2 28 10 Q40 2 52 10 V42 Q40 34 28 42 Q16 34 4 42 Z" fill="${c}" stroke="${INK}" stroke-width="2"/>
  <path d="M8 12 Q18 6 26 12 V38 Q18 32 8 38 Z M30 12 Q38 6 48 12 V38 Q38 32 30 38 Z" fill="${CREAM}"/><path d="M28 10 V42" stroke="${INK}" stroke-width="1.6"/>${starPath(39, 24, 5, SUN)}</svg>`;
function flyBook(it, api) {
  bump(it, 'shake'); api.sfx.pop();
  const x = it.x + it.w / 2, y = it.y + it.h * 0.35;
  api.effect(x, y, 'dolphin', bookFx(pick(BOOKC)), 1300);
  let s = pick(SPELLS);
  if (s === it.data.last) s = SPELLS[(SPELLS.indexOf(s) + 1) % SPELLS.length];
  it.data.last = s;
  api.later(() => { api.sfx.star(); api.sparkle(x, y - 80, ['✨', '📖', '💫']); api.bubble(x, y - 70, s); }, 650);
}

// ---------- "Find the book" mini-game ----------
const SYMS = ['⭐', '🌙', '☀️', '🍄', '🔮', '🪶', '💧', '🍃', '❄️', '🔑', '🎵', '🐚', '🌼', '☁️', '🦋', '🍀'];
function findGame(api, cat) {
  let round = 0, target = [], k = 0, books = [], won = false;
  api.modal((card) => {
    card.innerHTML += `<h2>Find the book 📚</h2><p class="m-status"></p>
      <div class="lb-target" style="display:flex;gap:8px;justify-content:center;align-items:center;margin:0 0 10px"></div>
      <div class="mem lb-grid"></div><button class="btn alt small lb-again" style="display:none">Play again 📚</button>`;
    const status = card.querySelector('.m-status'), tgt = card.querySelector('.lb-target'), grid = card.querySelector('.lb-grid'), again = card.querySelector('.lb-again');
    const draw = () => {
      tgt.innerHTML = '<span style="font-size:15px">Find:</span>' + target.map((s, i) => `<span style="display:inline-flex;width:44px;height:44px;align-items:center;justify-content:center;border-radius:12px;font-size:26px;background:${i < k ? '#DDF3EF' : '#F1ECFC'};border:3px solid ${i === k && !won ? '#3CC7B8' : 'transparent'}">${i < k ? '✅' : s}</span>`).join('<span style="opacity:.5">→</span>');
      grid.innerHTML = '';
      books.forEach((b) => {
        const btn = document.createElement('button');
        btn.className = 'card';
        btn.setAttribute('aria-label', 'Book ' + b.s);
        btn.style.cssText = `background:${b.c};color:#3E3252;border-radius:8px 8px 4px 4px;box-shadow:inset 0 9px 0 rgba(255,255,255,.35),inset 0 -9px 0 rgba(62,50,82,.15),inset 7px 0 0 rgba(62,50,82,.12);${b.done ? 'opacity:.35' : ''}`;
        btn.innerHTML = `<span style="display:inline-flex;width:70%;aspect-ratio:1;align-items:center;justify-content:center;border-radius:50%;background:rgba(255,255,255,.7)">${b.s}</span>`;
        btn.onclick = () => tap(b);
        grid.append(btn);
      });
    };
    const newRound = () => {
      const syms = shuffle(SYMS).slice(0, 12);
      books = syms.map((s, i) => ({ s, c: BOOKC[i % BOOKC.length], done: false }));
      target = shuffle(syms).slice(0, 3); k = 0;
      status.textContent = `Round ${round + 1} of 3 — tap the books in order!`;
      draw();
    };
    const tap = (b) => {
      if (won || k >= 3 || b.done) return;
      if (b.s !== target[k]) { api.sfx.boing(); status.textContent = `Not that one — look for ${target[k]}`; return; }
      b.done = true; k++; api.sfx.pick();
      if (k < 3) { status.textContent = `Yes! Now find ${target[k]}`; draw(); return; }
      round++;
      if (round < 3) { api.sfx.star(); status.textContent = 'Great! Next shelf… 📚'; draw(); api.later(newRound, 800); return; }
      won = true; draw();
      api.sfx.win(); status.textContent = 'You found every book! Thank you! 📚✨';
      api.earn(10);
      if (!api.starFound('library-spines')) api.addStar('library-spines', 0, 0, { spawned: true, gx: cat.gx + 0.85, gy: cat.gy + 0.25, gz: cat.def.surface });
      again.style.display = '';
    };
    again.onclick = () => { round = 0; won = false; again.style.display = 'none'; api.sfx.click(); newRound(); };
    newRound();
  });
}

const I = isoDef;
const W = (...a) => wallDef(R, ...a);
const shelfTap = { data: { last: '' }, drag: false, onTap: flyBook };

export const LIBRARY = {
  id: 'library', posKey: 'library-iso', title: 'Spell Library 📚', back: ['scene', { id: 'academy' }], backLabel: 'Map',
  weather: { key: 'academyWeather', options: [['stars', '✨', 'Starry'], ['aurora', '🌌', 'Magic lights']] },
  light: 'iso', avatar: [4.3, 4.7],
  frame: (w) => (w === 'aurora' ? '#263F5E' : '#2B2D5C'),
  iso: R,
  bg,
  onWeather: (api) => api.setArt(api.get('window')),
  stars: [{ id: 'library-ladder', gx: 5.65, gy: 1.2 }],
  characters: [
    { id: 'pagewell', gx: 3.6, gy: 0.95,
      look: { ...PRESETS.girl, hairStyle: 'bobBuns', hair: '#C9A57C', skin: '#C99772', eyes: '#7A64B0', hairAcc: 'none', glasses: 'round', top: 'sweater', topColor: SKY, collar: 'round', collarColor: SUN, neck: 'bow', neckColor: LILAC, badge: false, bottom: 'skirt', bottomColor: '#7A64B0', socks: 'ankle', socksColor: CREAM, shoes: 'boots', shoesColor: WOOD_D },
      say: ["Shh… welcome to the Spell Library! I'm Miss Pagewell 📚", 'Tap a bookshelf and a book will fly out to you ✨', 'Can you help me find books? Try the card drawers! 🗂️', 'Snoozle the owl naps all day. Tap gently! 🦉', 'Every book here has a tiny, friendly spell inside 💫'] },
    { id: 'bodhi', gx: 2.2, gy: 5.0,
      look: { ...PRESETS.boy, hair: '#2E2A3A', skin: '#9A6B4C', eyes: '#8B6450', top: 'sweater', topColor: SUN, collar: 'round', collarColor: LILAC, neck: 'none', bottom: 'widePants', bottomColor: TEAL, shoes: 'sneakers', shoesColor: '#FFFFFF' },
      say: ["Hi, I'm Bodhi! I'm reading about cloud spells ☁️", 'The star globe shows every star in the sky 🌌', 'Books always end up in a pile by the ladder… 📚', 'Have you tapped the glowing spellbook on the desk? ✨'] },
  ],
  items: [
    W('garR', 'R', 0.2, 298, 8.6, 30, garland),
    W('garL', 'L', 0.2, 298, 7.6, 30, garland),
    W('window', 'R', 3.5, 272, 2.2, 160, roundWindow),
    W('starmap', 'L', 3.7, 250, 1.6, 110, starMap, { onTap: (it, api) => { api.sfx.click(); api.bubble(it.x + it.w / 2, it.y + 30, pick(STARS_TALK)); } }),

    I('rug', 2.0, 3.0, 4.4, 3.2, rug, { floor: true }),
    I('shelfR1', 0.05, 0.05, 2.6, 0.7, bookshelf(2.6, 0.7, 'L', 3), shelfTap),
    I('shelfR2', 6.1, 0.05, 2.6, 0.7, bookshelf(2.6, 0.7, 'L', 7), shelfTap),
    I('shelfL1', 0.05, 0.8, 0.7, 2.3, bookshelf(0.7, 2.3, 'R', 11), shelfTap),
    I('shelfL2', 0.05, 5.7, 0.7, 2.2, bookshelf(0.7, 2.2, 'R', 17), shelfTap),
    I('owl', 8.1, 4.6, 0.7, 0.7, owlArt, { drag: false, data: { awake: false },
      onTap: (it, api) => {
        if (it.data.awake) { api.bubble(it.x + it.w / 2, it.y + 10, 'Hoo! I\'m awake, I\'m awake! 🦉'); return; }
        it.data.awake = true; api.setArt(it); bump(it, 'hop'); api.sfx.boing();
        api.bubble(it.x + it.w / 2, it.y + 10, pick(['Hoo-hoo? Is it story time? 🦉', 'Snoozle says: *yawn* Good evening! 🌙', 'Hoo! I was dreaming of books… 📚']));
        api.later(() => { it.data.awake = false; api.setArt(it); }, 3200);
      } }),
    I('nook', 0.05, 3.5, 0.95, 2.0, nook, { drag: false, surface: 50,
      onTap: (it, api) => { api.sfx.pop(); api.bubble(it.x + it.w / 2, it.y + 20, 'A cozy reading nook! 📖💜'); } }),
    I('desk', 2.6, 1.5, 2.4, 1, desk, { drag: false, surface: 80 }),
    I('catalog', 7.4, 1.9, 1.4, 0.9, catalog, { drag: false, surface: 110, onTap: (it, api) => findGame(api, it) }),
    I('ladder', 6.5, 0.75, 0.9, 0.35, ladder,
      { zBias: 30, onTap: (it, api) => { bump(it, 'boing'); api.sfx.boing(); api.bubble(it.x + it.w / 2, it.y + 40, 'Up to the very top shelf! 🪜'); } }),
    I('pile', 5.4, 0.95, 0.9, 0.9, bookPile,
      { onTap: (it, api) => { bump(it, 'shake'); api.sfx.drop(); api.bubble(it.x + it.w / 2, it.y, 'A wobbly pile of books! 📚'); } }),
    I('globe', 5.0, 3.1, 0.8, 0.8, globeArt,
      { onTap: (it, api) => { api.sfx.star(); api.sparkle(it.x + it.w / 2, it.y + 50, ['⭐', '✨', '🌙']); api.bubble(it.x + it.w / 2, it.y + 10, pick(STARS_TALK)); } }),
    I('armchair', 6.6, 6.2, 1.1, 1.0, armchair),
    I('flamp', 7.9, 6.4, 0.6, 0.6, floorLamp, { data: { on: true }, onTap: (it, api) => { it.data.on = !it.data.on; api.setArt(it); api.sfx.click(); } }),
    I('cush1', 1.3, 5.9, 0.8, 0.8, cushion(LILAC, SUN)),
    I('cush2', 2.4, 6.8, 0.8, 0.8, cushion(SUN, TEAL_D)),
    // small things on the desk
    I('spellbook', 3.4, 1.75, 0.6, 0.45, spellbookArt, { small: true, gz: 80, cls: 'wx-float', data: { page: 0 },
      onTap: (it, api) => { it.data.page++; api.setArt(it); api.sfx.star(); api.sparkle(it.x + it.w / 2, it.y + 20, ['✨', '💫', '⭐']); api.bubble(it.x + it.w / 2, it.y - 10, PAGES[it.data.page % PAGES.length]); } }),
    I('lamp', 4.5, 1.6, 0.35, 0.35, deskLamp, { small: true, gz: 80, data: { on: true }, onTap: (it, api) => { it.data.on = !it.data.on; api.setArt(it); api.sfx.click(); } }),
  ],
};
