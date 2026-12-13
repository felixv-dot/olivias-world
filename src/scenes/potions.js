// Potions Class (Magic Academy) — isometric stone-and-wood classroom. Tap the brewing desk to brew a potion from a
// recipe card (ingredients in the right order!); finished potions can be given to friends for a funny effect.
// The big class cauldron bubbles when tapped, Bloop the toad hops, and a star hides under the ingredient crate.
import { room, roomShell, isoItem, at, shades, proj, isoDef, wallDef } from '../iso.js';
import { INK, svg, text, starPath } from './common.js';
import { PRESETS, darker, lighter, mixHex } from '../avatar.js';

const R = room({ cols: 9, rows: 8, ox: 768, oy: 318, wallH: 280 });
R.charScale = 0.6;

const WOOD = '#B98A5E', WOOD_L = '#D9B48A', WOOD_D = '#8B6450', CREAM = '#FBF7EF', LILAC = '#B79CF0', TEAL = '#7FCFC4', TEAL_D = '#3CC7B8', SKY = '#9CC8EE', SUN = '#F5DE7A', NIGHT = '#2F3266';
const IRON = '#3E4372';
const line = 'stroke="#3E3252" stroke-opacity=".5" stroke-width="1.4"';
const pp = (arr) => arr.map((p) => p.map((n) => n.toFixed(1)).join(',')).join(' ');
const P = (u, v, z, fn, w = 0.1, d = 0.1) => ({ svg: fn(...at(u, v, z)), u, v, z, w, d });
const sprite = (fw, fd, h, fn) => (it) => isoItem(fw, fd, h, [P(fw / 2, fd / 2, 0, (x, y) => fn(x, y, it), fw, fd)]);
const shadow = (cx, cy, rx, ry = 10, op = 0.14) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${INK}" opacity="${op}"/>`;
const bump = (it, cls) => { it.el.classList.remove(cls); void it.el.offsetWidth; it.el.classList.add(cls); };
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const n1 = (v) => v.toFixed(1);

// ---------- ingredients & recipes ----------
const ING = {
  mushroom: { e: '🍄', name: 'Glow-cap', color: '#3CC7B8' },
  stardust: { e: '✨', name: 'Star dust', color: '#F5DE7A' },
  moonwater: { e: '💧', name: 'Moon water', color: '#9CC8EE' },
  leaf: { e: '🍃', name: 'Scaly fern', color: '#6DBE9A' },
  feather: { e: '🪶', name: 'Cloud feather', color: '#F4F1FA' },
  berry: { e: '🫐', name: 'Bubbleberry', color: '#B79CF0' },
  honey: { e: '🍯', name: 'Sunbeam honey', color: '#F0C27A' },
};
const ING_KEYS = Object.keys(ING);
const RECIPES = [
  { name: 'Giggle Tonic', ings: ['berry', 'stardust', 'honey'], color: '#C9B8F2', effect: 'Hee hee hee! Everything tickles! 😆', glyphs: ['😆', '✨', '💜'] },
  { name: 'Float-a-Bit Brew', ings: ['feather', 'moonwater', 'stardust'], color: '#AFD6F7', effect: 'Whoa! I\'m floating… just a tiny bit! 🎈', glyphs: ['🎈', '☁️', '✨'] },
  { name: 'Sparkle Sneeze Syrup', ings: ['stardust', 'mushroom', 'berry', 'feather'], color: '#F5DE7A', effect: 'Ah… ah… ACHOO! Sparkles everywhere! ✨', glyphs: ['✨', '⭐', '💫'] },
  { name: 'Hop-Hop Potion', ings: ['leaf', 'berry', 'moonwater'], color: '#7FCFC4', effect: 'Boing boing! I can\'t stop hopping! 🐸', glyphs: ['🐸', '💚', '✨'] },
  { name: 'Sleepy Cloud Cocoa', ings: ['honey', 'feather', 'moonwater', 'mushroom'], color: '#E2C29C', effect: 'Mmm… so cozy… *yaaawn* 😴', glyphs: ['💤', '☁️', '🌙'] },
  { name: 'Brave Bean Broth', ings: ['leaf', 'mushroom', 'stardust'], color: '#9EDDB0', effect: 'I feel as brave as a lion! 🦁', glyphs: ['🦁', '⭐', '💪'] },
  { name: 'Twinkle-Voice Tea', ings: ['moonwater', 'honey', 'berry'], color: '#9CC8EE', effect: '♪ La-la-laaa! My voice twinkles! ♫', glyphs: ['🎵', '✨', '🎶'] },
];

// ---------- little 2D pieces ----------
// A glass jar standing on y = base. kind adds something cute inside.
function jar(x, base, w, h, liquid, kind = '') {
  const top = base - h, cx = x + w / 2;
  const inside = {
    mush: `<circle cx="${cx}" cy="${base - h * 0.35}" r="${w * 0.62}" fill="#9FF5E8" opacity=".35"/>
      <path d="M${cx - 6} ${base - 5} v-7 M${cx + 5} ${base - 5} v-10" stroke="${CREAM}" stroke-width="2.4"/>
      <path d="M${cx - 11} ${base - 11} q5 -9 10 0 z M${cx} ${base - 14} q5 -10 11 0 z" fill="${TEAL_D}" stroke="${INK}" stroke-width="1"/>`,
    star: `${[[0.3, 0.55], [0.62, 0.7], [0.45, 0.82], [0.7, 0.45]].map(([a, b]) => `<circle cx="${n1(x + w * a)}" cy="${n1(top + h * b)}" r="1.6" fill="#fff"/>`).join('')}${starPath(cx, base - h * 0.32, w * 0.2, '#fff')}`,
    moon: `<path d="M${cx + 2} ${base - h * 0.42} a${w * 0.18} ${w * 0.18} 0 1 0 0.1 ${w * 0.36} a${w * 0.13} ${w * 0.13} 0 1 1 -0.1 -${w * 0.36} z" fill="#FFF6C8"/>`,
    leaf: `<path d="M${cx - w * 0.28} ${base - 6} Q${cx - w * 0.3} ${base - h * 0.55} ${cx + w * 0.22} ${base - h * 0.6} Q${cx + w * 0.2} ${base - 10} ${cx - w * 0.28} ${base - 6} Z" fill="#4E9B7A" stroke="${INK}" stroke-width="1"/>
      <path d="M${cx - 6} ${base - 12} q3 -4 6 0 M${cx - 2} ${base - 20} q3 -4 6 0 M${cx + 2} ${base - 28} q3 -4 6 0" stroke="#BFF0D8" stroke-width="1.2" fill="none"/>`,
    berry: `${[[0.32, 0.78], [0.6, 0.72], [0.46, 0.6]].map(([a, b]) => `<circle cx="${n1(x + w * a)}" cy="${n1(top + h * b)}" r="${n1(w * 0.14)}" fill="#7A64B0" stroke="${INK}" stroke-width=".8"/>`).join('')}`,
  }[kind] || '';
  return `<rect x="${x}" y="${top + 6}" width="${w}" height="${h - 6}" rx="${n1(w * 0.28)}" fill="#EAF6FA" fill-opacity=".8" ${line}/>
    <rect x="${x + 2.5}" y="${n1(top + h * 0.38)}" width="${w - 5}" height="${n1(h * 0.62 - 3)}" rx="${n1(w * 0.24)}" fill="${liquid}" opacity=".9"/>
    ${inside}
    <rect x="${n1(x + w * 0.18)}" y="${top}" width="${n1(w * 0.64)}" height="8" rx="2" fill="${WOOD_L}" ${line}/>
    <path d="M${x + 4.5} ${top + 13} V${base - 8}" stroke="#fff" stroke-width="2.4" opacity=".65" stroke-linecap="round"/>`;
}
// A cauldron: (cx, cy) = bottom centre, r = radius.
function pot(cx, cy, r, liquid, { smoke = false, bubbles = true } = {}) {
  const rimY = cy - r * 1.12;
  return `<ellipse cx="${cx - r * 0.5}" cy="${cy + 2}" rx="${r * 0.16}" ry="${r * 0.1}" fill="${darker(IRON, 0.2)}"/><ellipse cx="${cx + r * 0.5}" cy="${cy + 2}" rx="${r * 0.16}" ry="${r * 0.1}" fill="${darker(IRON, 0.2)}"/>
    <path d="M${cx - r} ${rimY} Q${cx - r * 1.16} ${cy} ${cx} ${cy} Q${cx + r * 1.16} ${cy} ${cx + r} ${rimY} Z" fill="${IRON}" stroke="${INK}" stroke-width="2"/>
    <path d="M${cx - r * 0.72} ${rimY + r * 0.3} Q${cx - r * 0.78} ${cy - r * 0.3} ${cx - r * 0.3} ${cy - r * 0.12}" stroke="#fff" stroke-width="${r * 0.08}" opacity=".22" fill="none" stroke-linecap="round"/>
    <ellipse cx="${cx}" cy="${rimY}" rx="${r * 1.06}" ry="${r * 0.36}" fill="#585E96" stroke="${INK}" stroke-width="2"/>
    <ellipse cx="${cx}" cy="${rimY + 1}" rx="${r * 0.86}" ry="${r * 0.26}" fill="${liquid}"/>
    <ellipse cx="${cx - r * 0.2}" cy="${rimY - r * 0.04}" rx="${r * 0.4}" ry="${r * 0.08}" fill="#fff" opacity=".3"/>
    ${bubbles ? `<g fill="${lighter(liquid, 0.45)}" stroke="${darker(liquid, 0.2)}" stroke-width="1">
      <circle cx="${cx - r * 0.35}" cy="${rimY - r * 0.06}" r="${r * 0.11}"/><circle cx="${cx + r * 0.3}" cy="${rimY + r * 0.02}" r="${r * 0.08}"/><circle cx="${cx + r * 0.05}" cy="${rimY - r * 0.12}" r="${r * 0.06}"/></g>` : ''}
    ${smoke ? `<g fill="#B4B2C4" stroke="${INK}" stroke-opacity=".3" stroke-width="1.5"><circle cx="${cx - r * 0.4}" cy="${rimY - r * 0.55}" r="${r * 0.38}"/><circle cx="${cx + r * 0.25}" cy="${rimY - r * 0.75}" r="${r * 0.48}"/><circle cx="${cx - r * 0.05}" cy="${rimY - r * 1.25}" r="${r * 0.36}"/></g>` : ''}`;
}
const bottleSvg = (color) => `${shadow(22, 61, 15, 3, 0.15)}
  <path d="M17 7 H27 V20 Q40 26 40 42 Q40 60 22 60 Q4 60 4 42 Q4 26 17 20 Z" fill="#EAF6FA" fill-opacity=".85" stroke="${INK}" stroke-width="2"/>
  <path d="M7 40 Q22 33 37 40 Q37 57 22 57 Q7 57 7 40 Z" fill="${color}"/>
  <circle cx="15" cy="47" r="2.6" fill="#fff" opacity=".75"/><circle cx="27" cy="51" r="1.7" fill="#fff" opacity=".75"/><circle cx="22" cy="44" r="1.2" fill="#fff" opacity=".75"/>
  <path d="M9 33 Q11 26 17 24" stroke="#fff" stroke-width="2.4" opacity=".7" fill="none" stroke-linecap="round"/>
  <rect x="15" y="1" width="14" height="9" rx="2.5" fill="${WOOD_L}" stroke="${INK}" stroke-width="1.6"/>
  ${starPath(31, 29, 4.5, SUN, `stroke="${INK}" stroke-width=".8"`)}`;

// ---------- background: night backdrop + stone classroom shell ----------
const stones = (c, d) => `<rect width="96" height="56" fill="${c}"/><g fill="none" stroke="${d}" stroke-width="2">
  <rect x="2" y="2" width="44" height="24" rx="7"/><rect x="50" y="2" width="44" height="24" rx="7"/>
  <rect x="-22" y="30" width="44" height="24" rx="7"/><rect x="26" y="30" width="44" height="24" rx="7"/><rect x="74" y="30" width="44" height="24" rx="7"/></g>
  <circle cx="30" cy="12" r="2" fill="${d}" opacity=".5"/><circle cx="58" cy="42" r="2.5" fill="${d}" opacity=".4"/>`;
export function academyBackdrop(weather, id) {
  const aurora = weather === 'aurora';
  return `<defs><linearGradient id="${id}-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1E2050"/><stop offset="1" stop-color="${aurora ? '#2D4A6E' : '#3A3878'}"/></linearGradient>
      <linearGradient id="${id}-au" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#3CC7B8" stop-opacity="0"/><stop offset=".3" stop-color="#7FCFC4" stop-opacity=".55"/><stop offset=".7" stop-color="#B79CF0" stop-opacity=".5"/><stop offset="1" stop-color="#B79CF0" stop-opacity="0"/></linearGradient></defs>
    <rect width="1600" height="900" fill="url(#${id}-sky)"/>
    ${aurora ? `<path d="M-40 220 C240 80 460 260 760 150 S1280 40 1660 170 L1660 260 C1300 140 1020 320 760 250 S240 200 -40 320 Z" fill="url(#${id}-au)"/>
      <path d="M-40 120 C300 20 560 170 900 80 S1400 10 1660 90 L1660 140 C1380 70 1100 190 880 150 S300 90 -40 190 Z" fill="url(#${id}-au)" opacity=".7"/>` : ''}
    <g fill="#FFF6D2">${Array.from({ length: 70 }, (_, i) => `<circle cx="${(i * 97 + 31) % 1600}" cy="${(i * 53 + 17) % 880}" r="${1.2 + (i % 3) * 0.8}" opacity="${0.45 + (i % 4) * 0.15}"/>`).join('')}</g>
    ${[[120, 140], [1480, 220], [260, 760], [1390, 690], [1520, 80]].map(([x, y], i) => starPath(x, y, 7 + (i % 2) * 4, SUN, 'opacity=".9"')).join('')}
    <circle cx="1460" cy="110" r="46" fill="#FFF6D2" opacity=".18"/><path d="M1478 78 a36 36 0 1 0 0 64 a28 28 0 1 1 0 -64 z" fill="#FFF3C4"/>`;
}
const bg = ({ weather }) => {
  const aurora = weather === 'aurora';
  const [lx] = proj(R, 0, R.rows), [rx] = proj(R, R.cols, 0), [, fy] = proj(R, R.cols, R.rows);
  return svg(1600, 900, `
  ${academyBackdrop(weather, 'pt-bd')}
  <defs>
    <pattern id="pt-wl" width="96" height="56" patternUnits="userSpaceOnUse" patternTransform="matrix(1,-0.5,0,1,0,0)">${stones('#D3CAE6', '#B6AACF')}</pattern>
    <pattern id="pt-wr" width="96" height="56" patternUnits="userSpaceOnUse" patternTransform="matrix(1,0.5,0,1,0,0)">${stones('#C7BDDD', '#AB9FC6')}</pattern>
    <linearGradient id="pt-light" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${aurora ? '#BDF2EA' : '#DDEBFF'}" stop-opacity=".55"/><stop offset="1" stop-color="#DDEBFF" stop-opacity="0"/></linearGradient>
  </defs>
  <ellipse cx="${(lx + rx) / 2}" cy="${fy + 6}" rx="580" ry="46" fill="#000" opacity=".18"/>
  ${roomShell(R, { floor: '#D6C8B0', floorLines: 'tiles', wallL: '#D3CAE6', wallR: '#C7BDDD', wallPatternL: 'pt-wl', wallPatternR: 'pt-wr', base: WOOD })}
  <polygon points="${pp([proj(R, 3.9, 0.05), proj(R, 5.6, 0.05), proj(R, 6.9, 2.9), proj(R, 5.2, 2.9)])}" fill="url(#pt-light)"/>`);
};

// ---------- wall things ----------
const windowBody = (it, sp, api) => {
  const aurora = api?.state.academyWeather === 'aurora';
  const w = sp.len, h = 160, r = w / 2;
  const arch = `M0 ${h} V${r} A${r} ${r} 0 0 1 ${w} ${r} V${h} Z`;
  return `<path d="${arch}" fill="${NIGHT}" stroke="#A99CC6" stroke-width="12"/>
    <path d="${arch}" fill="${aurora ? '#2E4C70' : '#2A2C64'}"/>
    ${aurora ? `<path d="M0 ${h * 0.5} C${w * 0.3} ${h * 0.25} ${w * 0.6} ${h * 0.6} ${w} ${h * 0.32} V${h * 0.5} C${w * 0.6} ${h * 0.75} ${w * 0.3} ${h * 0.42} 0 ${h * 0.66} Z" fill="${TEAL}" opacity=".55"/>
      <path d="M0 ${h * 0.36} C${w * 0.35} ${h * 0.18} ${w * 0.65} ${h * 0.42} ${w} ${h * 0.2} V${h * 0.3} C${w * 0.6} ${h * 0.5} ${w * 0.35} ${h * 0.3} 0 ${h * 0.46} Z" fill="${LILAC}" opacity=".5"/>` : `<path d="M${w * 0.72} ${h * 0.2} a14 14 0 1 0 0 26 a10 10 0 1 1 0 -26 z" fill="#FFF3C4"/>`}
    ${[[0.2, 0.3], [0.4, 0.18], [0.3, 0.55], [0.8, 0.6], [0.6, 0.42], [0.15, 0.75], [0.55, 0.78]].map(([a, b], i) => `<circle cx="${n1(w * a)}" cy="${n1(h * b)}" r="${1.4 + (i % 2)}" fill="#FFF6D2"/>`).join('')}
    <path d="M0 ${h * 0.86} Q${w * 0.25} ${h * 0.74} ${w * 0.5} ${h * 0.82} T${w} ${h * 0.78} V${h} H0 Z" fill="#232552"/>
    <path d="M${w / 2} 6 V${h} M0 ${h * 0.55} H${w}" stroke="#A99CC6" stroke-width="5"/>
    <rect x="-10" y="${h - 4}" width="${w + 20}" height="12" rx="3" fill="#B6AACF" ${line}/>`;
};
const blackboard = (it, sp) => {
  const w = sp.len, h = 140;
  return `<rect x="-6" y="-6" width="${w + 12}" height="${h + 12}" rx="6" fill="${WOOD}" ${line}/>
    <rect width="${w}" height="${h}" rx="3" fill="#2F4A52"/>
    <path d="M8 ${h - 10} Q${w * 0.3} ${h - 16} ${w * 0.5} ${h - 9}" stroke="#fff" stroke-opacity=".08" stroke-width="10" fill="none"/>
    ${text(w / 2, 26, 'POTIONS 101', 17, CREAM)}
    <g fill="none" stroke="${CREAM}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" opacity=".9">
      <path d="M20 66 Q18 92 40 94 Q62 92 60 66 Z M16 66 H64"/><path d="M30 58 q4 -8 0 -14 M44 58 q4 -8 0 -14"/>
      <path d="M74 78 H96 M90 72 L96 78 L90 84"/><path d="M${w - 58} 78 H${w - 36} M${w - 42} 72 L${w - 36} 78 L${w - 42} 84"/>
      <path d="M${w * 0.5 - 14} 60 L${w * 0.5} 96 L${w * 0.5 + 14} 60"/>
      <path d="M22 116 H${w - 22}" stroke-dasharray="6 6" opacity=".6"/>
    </g>
    ${starPath(w * 0.5 + 0.5, 52, 8, SUN)}<circle cx="${w - 22}" cy="80" r="10" fill="none" stroke="${TEAL}" stroke-width="2.2"/><circle cx="${w - 22}" cy="80" r="4" fill="${TEAL}"/>
    ${text(w / 2, 134, 'stir 3 times ↻', 12, '#BDE6E0', 500)}
    <rect x="10" y="${h + 2}" width="${w - 20}" height="7" rx="2" fill="${WOOD_D}"/><rect x="24" y="${h}" width="14" height="5" rx="2" fill="#fff"/><rect x="46" y="${h}" width="10" height="5" rx="2" fill="${SUN}"/>`;
};
const jarShelf = (it, sp) => {
  const w = sp.len;
  return `<rect x="0" y="54" width="${w}" height="8" rx="2" fill="${WOOD}" ${line}/><rect x="0" y="118" width="${w}" height="8" rx="2" fill="${WOOD}" ${line}/>
    <path d="M10 62 l8 14 M${w - 10} 62 l-8 14 M10 126 l8 14 M${w - 10} 126 l-8 14" stroke="${WOOD_D}" stroke-width="4" stroke-linecap="round"/>
    ${jar(8, 54, 26, 40, '#7FCFC4', 'mush')}${jar(40, 54, 22, 32, '#F5DE7A', 'star')}${jar(68, 54, 28, 44, '#9CC8EE', 'moon')}${jar(102, 54, 22, 30, '#C9B8F2', 'berry')}${w > 140 ? jar(130, 54, 26, 40, '#A8DEC4', 'leaf') : ''}
    ${jar(10, 118, 24, 36, '#AFD6F7', 'moon')}${jar(40, 118, 28, 46, '#A8DEC4', 'leaf')}${jar(74, 118, 22, 30, '#7FCFC4', 'mush')}${jar(102, 118, 26, 40, '#F5DE7A', 'star')}${w > 140 ? jar(134, 118, 22, 32, '#C9B8F2', 'berry') : ''}`;
};
const herbs = (it, sp) => {
  const w = sp.len;
  const bundle = (x, c, c2) => `<path d="M${x} 10 V26" stroke="${WOOD_D}" stroke-width="2"/><path d="M${x - 5} 26 H${x + 5}" stroke="${LILAC}" stroke-width="4"/>
    <path d="M${x} 28 Q${x - 18} 52 ${x - 10} 78 Q${x - 2} 60 ${x} 30 Q${x + 4} 62 ${x + 12} 80 Q${x + 18} 52 ${x} 28 Z" fill="${c}" ${line}/>
    <path d="M${x} 30 Q${x - 2} 60 ${x - 4} 86" stroke="${c2}" stroke-width="2.2" fill="none"/><circle cx="${x - 6}" cy="${74}" r="3" fill="${c2}"/><circle cx="${x + 8}" cy="${72}" r="3" fill="${c2}"/>`;
  return `<rect x="0" y="4" width="${w}" height="7" rx="3.5" fill="${WOOD}" ${line}/><circle cx="6" cy="7.5" r="5" fill="${WOOD_D}"/><circle cx="${w - 6}" cy="7.5" r="5" fill="${WOOD_D}"/>
    ${bundle(w * 0.18, '#7DC89A', '#4E9B7A')}${bundle(w * 0.4, '#C9B8F2', '#8D6CC9')}${bundle(w * 0.62, '#9EDDD4', TEAL_D)}${bundle(w * 0.84, '#E9D38A', '#C9A040')}`;
};
const crest = (it, sp) => {
  const w = sp.len, h = 120;
  return `<path d="M0 0 H${w} V${h - 26} L${w / 2} ${h} L0 ${h - 26} Z" fill="${LILAC}" ${line}/>
    <path d="M6 6 H${w - 6} V${h - 30} L${w / 2} ${h - 8} L6 ${h - 30} Z" fill="none" stroke="${TEAL}" stroke-width="3"/>
    ${pot(w / 2, 82, 16, TEAL_D, { bubbles: false })}${starPath(w / 2, 32, 11, SUN, line)}
    <rect x="-6" y="-8" width="${w + 12}" height="8" rx="4" fill="${WOOD}" ${line}/>`;
};

// ---------- furniture ----------
const teacherDesk = () => {
  const top = shades(WOOD_L), body = shades('#C99A6C'), leg = shades(WOOD_D);
  return isoItem(2.4, 1, 80, [
    { u: 0.06, v: 0.08, w: 0.12, d: 0.12, h: 70, ...leg }, { u: 0.06, v: 0.8, w: 0.12, d: 0.12, h: 70, ...leg },
    { u: 1.4, v: 0.06, w: 0.94, d: 0.88, h: 70, ...body,
      leftDecor: `<rect x="8" y="10" width="44" height="22" rx="3" fill="none" ${line}/><circle cx="30" cy="21" r="3" fill="${SUN}"/><rect x="8" y="38" width="44" height="24" rx="3" fill="none" ${line}/><circle cx="30" cy="50" r="3" fill="${SUN}"/>`,
      rightDecor: starPath(28, 34, 10, LILAC) },
    { u: 0, v: 0, w: 2.4, d: 1, z: 70, h: 10, ...top },
  ]);
};
const brewDesk = (it) => {
  const top = shades(WOOD_L), leg = shades(WOOD_D), liquid = it?.data.color || TEAL;
  return isoItem(2, 1, 150, [
    ...[[0.06, 0.08], [0.06, 0.8], [1.82, 0.08], [1.82, 0.8]].map(([u, v]) => ({ u, v, w: 0.12, d: 0.12, h: 60, ...leg })),
    { u: 0.1, v: 0.1, w: 1.8, d: 0.8, z: 14, h: 6, ...shades(WOOD) },
    { u: 0, v: 0, w: 2, d: 1, z: 60, h: 10, ...top, leftDecor: `<path d="M6 5 H122" stroke="${TEAL}" stroke-width="3" opacity=".7"/>` },
    P(0.5, 0.5, 70, (x, y) => `${shadow(x, y + 2, 34, 9, 0.18)}${pot(x, y, 30, liquid)}`, 0.9, 0.9),
    P(0.95, 0.15, 70, (x, y) => `<path d="M${x} ${y} L${x + 26} ${y - 46}" stroke="${WOOD_D}" stroke-width="5" stroke-linecap="round"/><ellipse cx="${x + 1}" cy="${y - 1}" rx="6" ry="3" fill="${WOOD_D}"/>`, 0.2, 0.2),
  ]);
};
const bigCauldron = () => isoItem(1.2, 1.2, 160, [
  P(0.6, 0.6, 0, (x, y) => `${shadow(x, y + 6, 70, 18, 0.18)}
    <path d="M${x - 44} ${y + 4} L${x - 30} ${y - 70} M${x + 44} ${y + 4} L${x + 30} ${y - 70} M${x} ${y + 14} L${x} ${y - 50}" stroke="${INK}" stroke-width="7" stroke-linecap="round"/>
    <path d="M${x - 44} ${y + 4} L${x - 30} ${y - 70} M${x + 44} ${y + 4} L${x + 30} ${y - 70} M${x} ${y + 14} L${x} ${y - 50}" stroke="#585E96" stroke-width="3.5" stroke-linecap="round"/>
    <rect x="${x - 34}" y="${y - 10}" width="68" height="12" rx="6" fill="${WOOD}" ${line} transform="rotate(-8 ${x} ${y - 4})"/><rect x="${x - 30}" y="${y - 12}" width="60" height="12" rx="6" fill="${WOOD_L}" ${line} transform="rotate(10 ${x} ${y - 6})"/>
    <path d="M${x - 18} ${y - 12} Q${x - 22} ${y - 34} ${x - 8} ${y - 44} Q${x - 6} ${y - 30} ${x + 2} ${y - 26} Q${x + 6} ${y - 46} ${x + 16} ${y - 50} Q${x + 24} ${y - 30} ${x + 18} ${y - 12} Z" fill="#F7C46A" ${line}/>
    <path d="M${x - 8} ${y - 12} Q${x - 8} ${y - 26} ${x} ${y - 30} Q${x + 8} ${y - 24} ${x + 8} ${y - 12} Z" fill="#FFF0A8"/>
    ${pot(x, y - 34, 52, TEAL_D)}
    <g class="steam-big" fill="#EAF6FA" opacity=".85"><circle cx="${x - 20}" cy="${y - 118}" r="14"/><circle cx="${x + 8}" cy="${y - 132}" r="18"/><circle cx="${x + 26}" cy="${y - 112}" r="11"/><circle cx="${x - 4}" cy="${y - 156}" r="10"/></g>`, 1.2, 1.2),
]);
const cabinet = () => {
  const c = shades('#C99A6C');
  const W = 2.6 * 64;
  return isoItem(0.8, 2.6, 210, [
    { u: 0, v: 0, w: 0.8, d: 2.6, h: 210, ...c,
      rightDecor: `<rect x="5" y="8" width="${W - 10}" height="194" fill="#6E5146"/>
        ${[70, 136, 200].map((y) => `<rect x="4" y="${y}" width="${W - 8}" height="7" fill="${WOOD_L}" ${line}/>`).join('')}
        ${jar(12, 70, 26, 44, '#7FCFC4', 'mush')}${jar(44, 70, 22, 34, '#F5DE7A', 'star')}${jar(72, 70, 28, 48, '#9CC8EE', 'moon')}${jar(108, 70, 24, 36, '#A8DEC4', 'leaf')}${jar(138, 70, 18, 28, '#C9B8F2', 'berry')}
        ${jar(14, 136, 30, 50, '#A8DEC4', 'leaf')}${jar(52, 136, 22, 32, '#C9B8F2', 'berry')}${jar(80, 136, 26, 44, '#7FCFC4', 'mush')}${jar(114, 136, 30, 40, '#F5DE7A', 'star')}
        <path d="M14 200 v-30 h22 v30 M44 200 v-38 h18 v38 M70 200 v-26 h26 v26" fill="${LILAC}" ${line}/><path d="M104 200 Q118 176 134 200 Z" fill="#E2C29C" ${line}/><circle cx="148" cy="192" r="8" fill="${SKY}" ${line}/>` },
    { u: -0.04, v: -0.04, w: 0.88, d: 2.68, z: 210, h: 8, ...shades(WOOD) },
  ]);
};
const crate = () => {
  const c = shades(WOOD_L);
  const planks = (wpx) => `<path d="M0 22 H${wpx} M0 44 H${wpx}" stroke="${WOOD_D}" stroke-opacity=".5" stroke-width="2"/><path d="M6 4 L${wpx - 6} 62" stroke="${WOOD_D}" stroke-opacity=".35" stroke-width="5"/>`;
  return isoItem(1, 0.9, 120, [
    { u: 0, v: 0, w: 1, d: 0.9, h: 66, ...c, leftDecor: planks(64), rightDecor: planks(58) },
    P(0.5, 0.45, 66, (x, y) => `<ellipse cx="${x - 12}" cy="${y - 10}" rx="20" ry="16" fill="#E9DCC4" ${line}/><path d="M${x - 22} ${y - 24} q10 -8 20 0" stroke="${WOOD_D}" stroke-width="2" fill="none"/>
      <path d="M${x + 4} ${y - 4} v-14 M${x + 16} ${y - 2} v-20" stroke="${CREAM}" stroke-width="3.5"/>
      <path d="M${x - 6} ${y - 16} q10 -18 20 0 z M${x + 6} ${y - 20} q10 -20 22 0 z" fill="${TEAL_D}" ${line}/><circle cx="${x + 13}" cy="${y - 28}" r="2.2" fill="#fff"/><circle cx="${x + 2}" cy="${y - 22}" r="1.8" fill="#fff"/>
      <circle cx="${x + 6}" cy="${y - 10}" r="22" fill="#9FF5E8" opacity=".18"/>
      ${text(x - 12, y - 6, '✦', 12, LILAC)}`, 1, 0.9),
  ]);
};
const stool = () => isoItem(0.55, 0.55, 50, [
  ...[[0.08, 0.08], [0.38, 0.08], [0.08, 0.38], [0.38, 0.38]].map(([u, v]) => ({ u, v, w: 0.08, d: 0.08, h: 40, ...shades(WOOD_D) })),
  { u: 0, v: 0, w: 0.55, d: 0.55, z: 40, h: 8, round: true, ...shades(LILAC) },
]);
const rug = () => isoItem(4.4, 3.2, 4, [
  { u: 0, v: 0, w: 4.4, d: 3.2, h: 0, round: true, top: '#B9A6E6',
    topDecor: `<ellipse cx="2.2" cy="1.6" rx="1.95" ry="1.38" fill="none" stroke="${SUN}" stroke-width=".06" stroke-dasharray=".2 .14"/>
      <ellipse cx="2.2" cy="1.6" rx="1.4" ry="0.98" fill="${TEAL}"/><ellipse cx="2.2" cy="1.6" rx="0.8" ry="0.56" fill="#C9B8F2"/>` },
]);
const toad = (x, y, it) => {
  const hop = it?.data.hops % 2;
  return `${shadow(x, y + 2, 24, 6)}
  <ellipse cx="${x}" cy="${y - 4}" rx="26" ry="7" fill="#9EDDB0" ${line}/>
  <path d="M${x - 24} ${y - 8} Q${x - 26} ${y - 36} ${x} ${y - 38} Q${x + 26} ${y - 36} ${x + 24} ${y - 8} Q${x} ${y - 2} ${x - 24} ${y - 8} Z" fill="#7DC89A" stroke="${INK}" stroke-width="1.8"/>
  <ellipse cx="${x}" cy="${y - 14}" rx="14" ry="7" fill="#DDF3E2"/>
  <circle cx="${x - 12}" cy="${y - 38}" r="9" fill="#7DC89A" stroke="${INK}" stroke-width="1.8"/><circle cx="${x + 12}" cy="${y - 38}" r="9" fill="#7DC89A" stroke="${INK}" stroke-width="1.8"/>
  <circle cx="${x - 12}" cy="${y - 39}" r="5" fill="#fff"/><circle cx="${x + 12}" cy="${y - 39}" r="5" fill="#fff"/>
  <circle cx="${x - 11}" cy="${y - 38}" r="3" fill="${INK}"/><circle cx="${x + 13}" cy="${y - 38}" r="3" fill="${INK}"/><circle cx="${x - 10}" cy="${y - 39.5}" r="1" fill="#fff"/><circle cx="${x + 14}" cy="${y - 39.5}" r="1" fill="#fff"/>
  <path d="M${x - 8} ${y - 26} Q${x} ${y - 20} ${x + 8} ${y - 26}" stroke="${INK}" stroke-width="1.6" fill="none" stroke-linecap="round"/>
  <ellipse cx="${x - 17}" cy="${y - 25}" rx="4" ry="2.4" fill="#F0B39A" opacity=".55"/><ellipse cx="${x + 17}" cy="${y - 25}" rx="4" ry="2.4" fill="#F0B39A" opacity=".55"/>
  <path d="M${x - 6} ${y - 48} L${x} ${y - 44} L${x + 6} ${y - 48} L${x + 6} ${y - 40} L${x} ${y - 44} L${x - 6} ${y - 40} Z" fill="${hop ? SUN : LILAC}" stroke="${INK}" stroke-width="1"/>`;
};
const toadArt = sprite(0.5, 0.5, 60, toad);
const bookArt = sprite(0.5, 0.36, 40, (x, y) => `${shadow(x, y + 2, 26, 6)}
  <path d="M${x - 30} ${y - 6} L${x} ${y + 6} L${x + 30} ${y - 6} L${x + 30} ${y - 14} L${x} ${y - 2} L${x - 30} ${y - 14} Z" fill="${NIGHT}" ${line}/>
  <path d="M${x - 28} ${y - 14} Q${x - 14} ${y - 22} ${x} ${y - 4} L${x} ${y - 2} L${x - 28} ${y - 12} Z" fill="${CREAM}" ${line}/>
  <path d="M${x + 28} ${y - 14} Q${x + 14} ${y - 22} ${x} ${y - 4} L${x} ${y - 2} L${x + 28} ${y - 12} Z" fill="#F4EEDD" ${line}/>
  <path d="M${x - 20} ${y - 14} l10 3 M${x - 20} ${y - 10} l12 4 M${x + 8} ${y - 8} l12 -4" stroke="#B6AACF" stroke-width="1.4"/>${starPath(x + 14, y - 14, 3.5, SUN)}`);
const flasksArt = sprite(0.6, 0.3, 60, (x, y) => `${shadow(x, y + 2, 30, 6)}
  ${[[-18, LILAC, 34], [0, TEAL_D, 46], [18, SUN, 30]].map(([dx, c, h]) => `<path d="M${x + dx - 4} ${y - h} h8 v${h * 0.35} q8 6 8 ${h * 0.35} q0 ${h * 0.3 - 2} -12 ${h * 0.3 - 2} q-12 0 -12 -${h * 0.3 - 2} q0 -${h * 0.29} 8 -${h * 0.35} z" fill="#EAF6FA" fill-opacity=".85" stroke="${INK}" stroke-width="1.4"/>
    <path d="M${x + dx - 7} ${y - h * 0.18} q7 -3 14 0 q0 ${h * 0.14} -7 ${h * 0.14} q-7 0 -7 -${h * 0.14} z" fill="${c}"/><rect x="${x + dx - 5}" y="${y - h - 4}" width="10" height="6" rx="2" fill="${WOOD_L}" stroke="${INK}" stroke-width="1"/>`).join('')}`);
const hourglassArt = sprite(0.3, 0.3, 64, (x, y, it) => {
  const up = !(it?.data.flips % 2);
  return `${shadow(x, y + 2, 16, 5)}<rect x="${x - 14}" y="${y - 6}" width="28" height="6" rx="2" fill="${WOOD}" ${line}/><rect x="${x - 14}" y="${y - 58}" width="28" height="6" rx="2" fill="${WOOD}" ${line}/>
    <path d="M${x - 10} ${y - 52} Q${x - 10} ${y - 36} ${x} ${y - 30} Q${x - 10} ${y - 24} ${x - 10} ${y - 6} H${x + 10} Q${x + 10} ${y - 24} ${x} ${y - 30} Q${x + 10} ${y - 36} ${x + 10} ${y - 52} Z" fill="#EAF6FA" fill-opacity=".85" stroke="${INK}" stroke-width="1.4"/>
    ${up ? `<path d="M${x - 8} ${y - 48} H${x + 8} Q${x + 6} ${y - 38} ${x} ${y - 32} Q${x - 6} ${y - 38} ${x - 8} ${y - 48} Z" fill="${SUN}"/><path d="M${x - 6} ${y - 7} Q${x} ${y - 12} ${x + 6} ${y - 7} Z" fill="${SUN}"/>`
      : `<path d="M${x - 8} ${y - 7} Q${x - 8} ${y - 20} ${x} ${y - 24} Q${x + 8} ${y - 20} ${x + 8} ${y - 7} Z" fill="${SUN}"/>`}
    <path d="M${x} ${y - 30} V${y - 10}" stroke="${SUN}" stroke-width="1.4" opacity="${up ? 1 : 0}"/>`;
});

// ---------- the brewing mini-game ----------
function potionItem(api, recipe, spot) {
  const w = 40, h = 58;
  return api.add({
    id: api.uid('potion'), x: 0, y: 0, w, h, cls: 'food', small: true,
    gx: spot.gx, gy: spot.gy, gz: spot.gz || 0, fw: 0.3, fd: 0.3, ax: w / 2, ay: h - 3,
    art: () => svg(44, 64, bottleSvg(recipe.color)),
    onTap: (i, a) => { bump(i, 'boing'); a.bubble(i.x + i.w / 2, i.y - 6, `${recipe.name} 🧪 Give it to a friend!`); },
    onGive: (i, a, who) => { a.remove(i); a.sfx.win(); a.react(who, recipe.effect, recipe.glyphs); },
  }, { spawned: true });
}
function brewGame(api, desk) {
  const BASE = '#D7E9F0';
  let recipe = pick(RECIPES), step = 0, color = BASE, state = 'brew'; // brew | puff | done
  api.modal((card, close) => {
    card.innerHTML += `<h2>Brew a potion 🧪</h2>
      <div style="display:flex;gap:14px;align-items:center;justify-content:center;flex-wrap:wrap;margin-top:6px">
        <div class="pt-card" style="background:#FBF4DC;border:3px solid #E9C77E;border-radius:14px;padding:8px 14px;text-align:left;min-width:190px;font-size:15px;line-height:1.5"></div>
        <svg class="pt-pot" viewBox="0 0 160 150" style="width:min(30vh,160px);height:min(28vh,150px);display:block"></svg>
      </div>
      <p class="m-status"></p>
      <div class="opt-row pt-ings"></div>
      <button class="btn alt small pt-new" style="margin-top:6px">Another recipe 🔄</button>`;
    const box = card.querySelector('.pt-card'), potSvg = card.querySelector('.pt-pot'), status = card.querySelector('.m-status'), row = card.querySelector('.pt-ings');
    const draw = () => {
      box.innerHTML = `<b style="font-size:17px">📜 ${recipe.name}</b>` + recipe.ings.map((k, i) => `<div style="${i < step ? 'opacity:.5;text-decoration:line-through' : i === step && state === 'brew' ? 'font-weight:600' : ''}">${i + 1}. ${ING[k].e} ${ING[k].name}${i < step ? ' ✅' : i === step && state === 'brew' ? ' 👈' : ''}</div>`).join('');
      potSvg.innerHTML = `<ellipse cx="80" cy="142" rx="56" ry="7" fill="${INK}" opacity=".15"/>${pot(80, 140, 54, state === 'puff' ? '#A8A6B8' : color, { smoke: state === 'puff' })}
        ${state === 'done' ? [[36, 40], [124, 34], [80, 16], [24, 90], [136, 92]].map(([x, y], i) => starPath(x, y, 7 + (i % 2) * 3, SUN, `stroke="${INK}" stroke-width="1"`)).join('') : ''}`;
    };
    const say = (t) => { status.textContent = t; };
    const reset = (msg) => { step = 0; color = BASE; state = 'brew'; draw(); say(msg); };
    ING_KEYS.forEach((k) => {
      const b = document.createElement('button');
      b.className = 'chip';
      b.textContent = `${ING[k].e} ${ING[k].name}`;
      b.onclick = () => {
        if (state !== 'brew') return;
        if (k !== recipe.ings[step]) {
          state = 'puff'; api.sfx.boing(); draw();
          say('Poof! 💨 Grey smoke — wrong order. No harm done, let\'s start again!');
          api.later(() => { if (state === 'puff') reset(`Try again! Start with ${ING[recipe.ings[0]].e} ${ING[recipe.ings[0]].name}.`); }, 1400);
          return;
        }
        step++;
        color = step === 1 ? ING[k].color : mixHex(color, ING[k].color, 0.55);
        api.sfx.pour();
        if (step < recipe.ings.length) { draw(); say(`Plop! ${ING[k].e} In it goes… ${recipe.ings.length - step} more!`); return; }
        // finished!
        state = 'done'; color = recipe.color; draw();
        say(`✨ ${recipe.name} is ready! ✨`);
        api.sfx.win();
        desk.data.color = recipe.color; api.setArt(desk);
        const n = api.count('potion');
        const p = potionItem(api, recipe, { gx: desk.gx + 1.3 + (n % 2) * 0.34, gy: desk.gy + 0.12 + (Math.floor(n / 2) % 3) * 0.28, gz: desk.def.surface });
        api.earn(10);
        api.later(() => {
          close();
          api.sparkle(p.x + p.w / 2, p.y + 20, ['🧪', '✨', '💫']);
          api.bubble(p.x + p.w / 2, p.y - 10, `Your ${recipe.name}! Give it to a friend 🧪`);
          if (!api.starFound('potions-brew')) api.addStar('potions-brew', 0, 0, { spawned: true, gx: desk.gx + 0.95, gy: desk.gy + 0.55, gz: desk.def.surface });
        }, 1300);
      };
      row.append(b);
    });
    card.querySelector('.pt-new').onclick = () => {
      if (state === 'done') return;
      const others = RECIPES.filter((r) => r !== recipe);
      recipe = pick(others); api.sfx.click();
      reset('A new recipe! Tap the ingredients in order.');
    };
    reset('Tap the ingredients in the right order!');
  });
}

const I = isoDef;
const W = (...a) => wallDef(R, ...a);

const TIPS = ['Glow-caps glow brighter when you hum to them 🍄', 'Star dust is collected from very sleepy stars ✨', 'Moon water must be poured gently… shhh 💧', 'Scaly fern leaves feel like tiny dragon scales 🍃', 'Bubbleberries go *blup* when you squeeze them 🫐'];

export const POTIONS = {
  id: 'potions', posKey: 'potions-iso', title: 'Potions Class 🧪', back: ['scene', { id: 'academy' }], backLabel: 'Map',
  weather: { key: 'academyWeather', options: [['stars', '✨', 'Starry'], ['aurora', '🌌', 'Magic lights']] },
  light: 'iso', avatar: [4.4, 5.9],
  frame: (w) => (w === 'aurora' ? '#263F5E' : '#2B2D5C'),
  iso: R,
  bg,
  onWeather: (api) => api.setArt(api.get('window')),
  stars: [{ id: 'potions-shelf', gx: 1.3, gy: 6.65 }],
  characters: [
    { id: 'fennwick', gx: 2.0, gy: 0.4,
      look: { ...PRESETS.boy, hairStyle: 'fluffy', hair: '#E8E4F2', skin: '#F3D2B8', eyes: '#36A7B5', glasses: 'round', top: 'sweater', topColor: '#7A64B0', collar: 'round', collarColor: SUN, neck: 'tie', neckColor: SUN, bottom: 'widePants', bottomColor: NIGHT, shoes: 'boots', shoesColor: WOOD_D },
      say: ["Welcome to Potions Class! I'm Professor Fennwick 🧪", 'Tap the brewing desk to brew a potion ✨', 'Follow the recipe card — the order matters!', 'A wrong step only makes a puff of grey smoke. No harm done! 💨', 'Give a potion to a friend and see what happens 😄'] },
    { id: 'tamsin', gx: 2.4, gy: 4.0,
      look: { ...PRESETS.girl, hairStyle: 'pigtails', hair: '#8B6450', skin: '#E9C3A3', eyes: '#4E9B5A', hairAcc: 'star', top: 'hoodie', topColor: TEAL, collar: 'hood', neck: 'none', badge: false, bottom: 'skirt', bottomColor: NIGHT, socks: 'knee', socksColor: SUN, shoes: 'boots', shoesColor: '#7A64B0' },
      say: ["Hi! I'm Tamsin. My Giggle Tonic made Bloop the toad laugh! 🐸", 'Star dust goes in last. Or was it first? 🤔', 'Tap the big cauldron — it goes blub blub! 🫧', 'I think something shiny is hiding by the ingredient shelf… 👀'] },
  ],
  items: [
    W('board', 'R', 0.5, 252, 2.8, 140, blackboard, { onTap: (it, api) => { api.sfx.click(); api.bubble(it.x + it.w / 2, it.y + 40, 'Recipe cards are on the brewing desk 📜'); } }),
    W('window', 'R', 3.9, 258, 1.7, 160, windowBody),
    W('jars', 'R', 6.1, 238, 2.6, 140, jarShelf, { onTap: (it, api) => { api.sfx.click(); api.sparkle(it.x + it.w / 2, it.y + it.h / 2, ['✨', '🍄', '💧']); api.bubble(it.x + it.w / 2, it.y + 20, pick(TIPS)); } }),
    W('herbs', 'L', 0.6, 262, 2.2, 90, herbs),
    W('crest', 'L', 3.4, 250, 1.1, 120, crest),

    I('rug', 2.0, 3.0, 4.4, 3.2, rug, { floor: true }),
    I('cabinet', 0.05, 4.6, 0.8, 2.6, cabinet, { drag: false,
      onTap: (it, api) => { bump(it, 'shake'); api.sfx.click(); api.sparkle(it.x + it.w / 2, it.y + it.h * 0.4, ['✨', '🍄', '🫐', '🍃']); api.bubble(it.x + it.w / 2, it.y + 20, pick(TIPS)); } }),
    I('tdesk', 1.0, 0.9, 2.4, 1, teacherDesk, { drag: false, surface: 80 }),
    I('brewdesk', 3.0, 3.1, 2, 1, brewDesk, { drag: false, surface: 70, data: { color: TEAL },
      onTap: (it, api) => {
        if (api.count('potion') >= 6) { api.bubble(it.x + it.w / 2, it.y + 30, 'So many potions! Give some to friends first 🧪'); return; }
        brewGame(api, it);
      } }),
    I('cauldron', 6.2, 1.9, 1.2, 1.2, bigCauldron, { drag: false,
      onTap: (it, api) => {
        if (it.el.classList.contains('cooking')) return;
        it.el.classList.add('cooking'); api.sfx.pour();
        api.sparkle(it.x + it.w / 2, it.y + 30, ['🫧', '✨', '💫']);
        api.bubble(it.x + it.w / 2, it.y + 10, pick(['Blub blub blub! 🫧', 'Bubble, bubble, giggle and double! ✨', 'It smells like warm cookies! 🍪']));
        api.later(() => it.el.classList.remove('cooking'), 2400);
      } }),
    I('crate', 1.0, 6.4, 1, 0.9, crate,
      { onTap: (it, api) => { bump(it, 'shake'); api.sfx.drop(); api.bubble(it.x + it.w / 2, it.y, 'A crate of glow-caps! 🍄'); } }),
    I('stool', 3.5, 4.35, 0.55, 0.55, stool),
    I('desk2', 5.6, 4.6, 2, 1, brewDesk, { drag: false, surface: 70, data: { color: LILAC },
      onTap: (it, api) => { api.sfx.pop(); api.sparkle(it.x + it.w * 0.3, it.y + 40, ['🫧', '💜', '✨']); api.bubble(it.x + it.w / 2, it.y + 30, "Tamsin's potion is still cooling… 🫧"); } }),
    I('stool3', 6.1, 5.85, 0.55, 0.55, stool),
    I('stool2', 5.0, 2.1, 0.55, 0.55, stool),
    I('toad', 7.6, 3.6, 0.5, 0.5, toadArt, { small: true, data: { hops: 0 },
      onTap: (it, api) => { it.data.hops++; api.setArt(it); bump(it, 'hop'); api.sfx.boing(); api.bubble(it.x + it.w / 2, it.y - 10, pick(['Ribbit! 🐸', 'Bloop the toad says hi! 🐸', 'Hop hop! 💚', 'Croak-a-doodle! 🎶'])); } }),
    // small things on the teacher's desk
    I('tbook', 1.2, 1.2, 0.5, 0.36, bookArt, { small: true, gz: 80,
      onTap: (it, api) => { api.sfx.click(); api.sparkle(it.x + it.w / 2, it.y, ['📖', '✨']); api.bubble(it.x + it.w / 2, it.y - 10, pick(RECIPES).name + ' — page 7 📖'); } }),
    I('flasks', 2.0, 1.25, 0.6, 0.3, flasksArt, { small: true, gz: 80,
      onTap: (it, api) => { api.sfx.pop(); api.bubble(it.x + it.w / 2, it.y - 10, 'Lilac, turquoise and sunshine yellow! 🧪'); } }),
    I('hourglass', 2.95, 1.25, 0.3, 0.3, hourglassArt, { small: true, gz: 80, data: { flips: 0 },
      onTap: (it, api) => { it.data.flips++; api.setArt(it); api.sfx.click(); api.bubble(it.x + it.w / 2, it.y - 10, 'Brewing time: three giggles long ⏳'); } }),
  ],
};
