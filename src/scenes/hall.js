// Great Hall — Magic Academy's dining hall as an isometric dollhouse: long feast tables with benches,
// a raised teachers' table, tall arched night windows, a sparkly fireplace, floating candles,
// a dessert table and the Welcome Crystal that gives every student a magic title.
import { room, roomShell, isoItem, at, shades, proj, isoDef, wallDef } from '../iso.js';
import { svg, text, starPath, food, wearable } from './common.js';
import { PRESETS } from '../avatar.js';

const R = room({ cols: 10, rows: 7, ox: 704, oy: 330, wallH: 280 });
R.charScale = 0.6;

const WOOD = '#C99A6C', WOOD_D = '#8B6450', CREAM = '#FBF7EF', LILAC = '#B79CF0', TEAL = '#7FCFC4', TEAL_D = '#3CC7B8', SKY = '#9CC8EE', SUN = '#F5DE7A', NIGHT = '#232A5C';
const line = 'stroke="#3E3252" stroke-opacity=".5" stroke-width="1.4"';
const LN = 'stroke="#3E3252" stroke-opacity=".55" stroke-width="1.6" stroke-linejoin="round"';
const pp = (arr) => arr.map((p) => p.map((n) => n.toFixed(1)).join(',')).join(' ');
const P = (u, v, z, fn, w = 0.1, d = 0.1) => ({ svg: fn(...at(u, v, z)), u, v, z, w, d });
const bump = (it, cls) => { it.el.classList.remove(cls); void it.el.offsetWidth; it.el.classList.add(cls); };
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const isAurora = (s) => s?.academyWeather === 'aurora';

// A box drawn in the exact order given (for items whose parts must not be depth-sorted).
function cube({ u = 0, v = 0, z = 0, w, d, h, top, left, right, leftDecor = '', rightDecor = '', topDecor = '' }) {
  const bx = (u - v) * 64, by = (u + v) * 32 - z;
  const B = [bx, by], Rr = [bx + w * 64, by + w * 32], F = [bx + (w - d) * 64, by + (w + d) * 32], L = [bx - d * 64, by + d * 32];
  const up = ([x, y]) => [x, y - h];
  let s = '';
  if (h > 0) {
    s += `<polygon points="${pp([L, F, up(F), up(L)])}" fill="${left}" ${LN}/>`;
    if (leftDecor) s += `<g transform="matrix(1,0.5,0,1,${L[0]},${L[1] - h})">${leftDecor}</g>`;
    s += `<polygon points="${pp([F, Rr, up(Rr), up(F)])}" fill="${right}" ${LN}/>`;
    if (rightDecor) s += `<g transform="matrix(1,-0.5,0,1,${F[0]},${F[1] - h})">${rightDecor}</g>`;
  }
  s += `<polygon points="${pp([up(B), up(Rr), up(F), up(L)])}" fill="${top}" ${LN}/>`;
  if (topDecor) s += `<g transform="matrix(64,32,-64,32,${B[0]},${B[1] - h})">${topDecor}</g>`;
  return s;
}
const ordered = (fw, fd, h, list, extra) => isoItem(fw, fd, h, [{ svg: list.join(''), u: 0, v: 0, w: fw, d: fd }], extra);

// rounded stones on a face (W×H px)
const stones = (W, H, col, edge, rowH = 24, bw = 36) => {
  let s = '';
  for (let r = 0; r * rowH < H - 4; r++) {
    for (let x = -(r % 2) * bw / 2; x < W; x += bw) {
      const x0 = Math.max(2, x + 2), x1 = Math.min(W - 2, x + bw - 2), y0 = r * rowH + 2, y1 = Math.min(H - 2, y0 + rowH - 4);
      if (x1 - x0 > 5 && y1 - y0 > 5) s += `<rect x="${x0.toFixed(1)}" y="${y0}" width="${(x1 - x0).toFixed(1)}" height="${y1 - y0}" rx="6" fill="${col}" stroke="${edge}" stroke-width="1.3"/>`;
    }
  }
  return s;
};
const dots = (n, w, h, seed, rMax = 2.4, col = '#FFF8D6') => Array.from({ length: n }, (_, i) =>
  `<circle cx="${((i * 97 + seed * 41) % w).toFixed(0)}" cy="${((i * 59 + seed * 23) % h).toFixed(0)}" r="${(1 + ((i + seed) % 3) * (rMax - 1) / 2).toFixed(1)}" fill="${col}" opacity="${0.5 + ((i * 7) % 5) / 10}"/>`).join('');

// ---------- background: night backdrop + stone hall shell ----------
const blocks = (c, e) => `<rect width="96" height="48" fill="${c}"/><path d="M0 1 H96 M0 24 H96 M48 1 V24 M24 24 V48 M72 24 V48" stroke="${e}" stroke-width="2" fill="none"/>`;
const bg = (w) => {
  const aur = w.weather === 'aurora';
  const [lx] = proj(R, 0, R.rows), [rx] = proj(R, R.cols, 0), [, fy] = proj(R, R.cols, R.rows);
  const [fcx, fcy] = proj(R, 1.6, 3.4);
  const runner = [[3.55, 1.7], [4.35, 1.7], [4.35, R.rows], [3.55, R.rows]].map(([a, b]) => proj(R, a, b));
  const border = [[3.62, 1.75], [4.28, 1.75], [4.28, R.rows - 0.05], [3.62, R.rows - 0.05]].map(([a, b]) => proj(R, a, b));
  const runStars = [2.4, 3.4, 4.4, 5.4, 6.4].map((g) => { const [x, y] = proj(R, 3.95, g); return starPath(x, y, 9, SUN, 'transform="matrix(1,0,0,.5,0,' + (y * 0.5).toFixed(1) + ')"'); }).join('');
  const moon = (wx0, wx1) => pp([proj(R, wx0, 0.05), proj(R, wx1, 0.05), proj(R, Math.min(R.cols, wx1 + 1.1), 2.3), proj(R, wx0 + 1.1, 2.3)]);
  return svg(1600, 900, `
  <defs>
    <radialGradient id="hl-bd" cx="50%" cy="45%" r="75%"><stop offset="0" stop-color="${aur ? '#34407E' : '#383C7A'}"/><stop offset="1" stop-color="${aur ? '#1A2550' : '#1E2250'}"/></radialGradient>
    <pattern id="hl-wl" width="96" height="48" patternUnits="userSpaceOnUse" patternTransform="matrix(1,-0.5,0,1,0,0)">${blocks('#E6DEF1', '#CFC4E3')}</pattern>
    <pattern id="hl-wr" width="96" height="48" patternUnits="userSpaceOnUse" patternTransform="matrix(1,0.5,0,1,0,0)">${blocks('#DAD0EA', '#C4B8DE')}</pattern>
    <radialGradient id="hl-fire"><stop offset="0" stop-color="#7FE3D6" stop-opacity=".45"/><stop offset="1" stop-color="#7FE3D6" stop-opacity="0"/></radialGradient>
    <linearGradient id="hl-aur" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#7FCFC4"/><stop offset=".5" stop-color="#9CC8EE"/><stop offset="1" stop-color="#B79CF0"/></linearGradient>
  </defs>
  <rect width="1600" height="900" fill="url(#hl-bd)"/>
  <g>${dots(60, 1600, 900, 5)}</g>
  ${aur
    ? `<g fill="none" stroke="url(#hl-aur)" stroke-linecap="round" opacity=".45"><path d="M-20 150 Q200 60 420 140 T820 90" stroke-width="40"/><path d="M1160 120 Q1340 40 1500 130 T1640 90" stroke-width="34"/><path d="M1100 820 Q1320 760 1620 830" stroke-width="30"/></g>`
    : `<circle cx="1470" cy="120" r="70" fill="#FFF3C4" opacity=".15"/><circle cx="1470" cy="120" r="40" fill="#FFF3C4"/><circle cx="1486" cy="108" r="34" fill="#383C7A"/>`}
  ${starPath(130, 120, 12, SUN)}${starPath(1520, 780, 10, SUN)}${starPath(90, 760, 8, '#C9B8F2')}
  <ellipse cx="${(lx + rx) / 2}" cy="${fy + 8}" rx="600" ry="46" fill="#0E1030" opacity=".25"/>
  ${roomShell(R, { floor: '#C99A6C', floorLines: 'planks', wallL: '#E6DEF1', wallR: '#DAD0EA', wallPatternL: 'hl-wl', wallPatternR: 'hl-wr', base: '#A88DCF' })}
  <polygon points="${moon(0.5, 1.9)}" fill="#CFE0FF" opacity="${aur ? 0.22 : 0.16}"/>
  <polygon points="${moon(8.1, 9.5)}" fill="#CFE0FF" opacity="${aur ? 0.22 : 0.16}"/>
  <polygon points="${pp(runner)}" fill="${TEAL_D}" ${LN}/>
  <polygon points="${pp(border)}" fill="none" stroke="${SUN}" stroke-width="3"/>
  ${runStars}
  <ellipse cx="${fcx}" cy="${fcy}" rx="240" ry="120" fill="url(#hl-fire)"/>`);
};

// ---------- tall arched windows (sky changes with the weather) ----------
const archWin = (id, moon) => (it, sp, api) => {
  const aur = isAurora(api?.state);
  const w = sp.len, h = 200, r = w / 2;
  const shape = `M0 ${h} V${r} A${r} ${r} 0 0 1 ${w} ${r} V${h} Z`;
  const sky = aur ? '#1C2858' : NIGHT;
  const stars = Array.from({ length: 14 }, (_, i) => `<circle cx="${(8 + (i * 37) % (w - 16)).toFixed(1)}" cy="${(10 + (i * 53) % (h - 50)).toFixed(1)}" r="${(1.3 + (i % 3) * 0.7).toFixed(1)}" fill="#FFF8D6"/>`).join('');
  return `<defs><clipPath id="hl-${id}-c"><path d="${shape}"/></clipPath></defs>
    <path d="M-12 ${h + 6} V${r} A${r + 12} ${r + 12} 0 0 1 ${w + 12} ${r} V${h + 6} Z" fill="#C9BFE0" ${line}/>
    <g clip-path="url(#hl-${id}-c)">
      <rect width="${w}" height="${h}" fill="${sky}"/>
      <rect y="${h * 0.55}" width="${w}" height="${h * 0.45}" fill="#3A3F86" opacity=".7"/>
      ${aur
        ? `<path d="M-10 ${h * 0.34} Q${w * 0.3} ${h * 0.12} ${w * 0.6} ${h * 0.3} T${w + 10} ${h * 0.22}" stroke="${TEAL}" stroke-width="20" opacity=".6" fill="none"/>
           <path d="M-10 ${h * 0.5} Q${w * 0.4} ${h * 0.32} ${w * 0.7} ${h * 0.46} T${w + 10} ${h * 0.4}" stroke="${LILAC}" stroke-width="14" opacity=".55" fill="none"/>`
        : moon ? `<circle cx="${w * 0.66}" cy="${h * 0.26}" r="15" fill="#FFF3C4"/><circle cx="${w * 0.66 + 7}" cy="${h * 0.26 - 5}" r="13" fill="${sky}"/>`
          : `<path d="M${w * 0.2} ${h * 0.2} L${w * 0.55} ${h * 0.36}" stroke="#FFF8D6" stroke-width="2" opacity=".7"/>${starPath(w * 0.58, h * 0.37, 6, '#FFF3C4')}`}
      ${stars}
      <path d="M0 ${h * 0.86} Q${w * 0.3} ${h * 0.76} ${w * 0.55} ${h * 0.84} T${w} ${h * 0.8} V${h} H0 Z" fill="#8C7FB8"/>
    </g>
    <path d="${shape}" fill="none" ${line}/>
    <path d="M${w / 2} 4 V${h} M0 ${h * 0.55} H${w}" stroke="${CREAM}" stroke-width="5"/>
    <rect x="-16" y="${h - 2}" width="${w + 32}" height="12" rx="4" fill="${CREAM}" ${line}/>`;
};

// ---------- the sparkly fireplace (turquoise magic flames; roars when tapped) ----------
const fireplace = () => {
  const stone = shades('#E6DDF2'), mantel = shades(WOOD_D), hearth = shades('#C9BFE0');
  const D = 2.0 * 64, H = 250, fb = H - 10;
  const face = `${stones(D, H, '#EFE8F8', '#C2B6DE')}
    <path d="M26 ${fb} V${fb - 54} Q26 ${fb - 96} 64 ${fb - 96} Q102 ${fb - 96} 102 ${fb - 54} V${fb} Z" fill="#2E2A58" ${line}/>
    <path d="M34 ${fb} V${fb - 52} Q34 ${fb - 86} 64 ${fb - 86} Q94 ${fb - 86} 94 ${fb - 52} V${fb} Z" fill="#3A3470"/>
    <path d="M42 ${fb - 6} H86" stroke="${WOOD_D}" stroke-width="9" stroke-linecap="round"/><path d="M46 ${fb - 14} L82 ${fb - 4} M82 ${fb - 14} L46 ${fb - 4}" stroke="#A87A5A" stroke-width="7" stroke-linecap="round"/>
    <g class="flame"><path d="M64 ${fb - 12} C46 ${fb - 20} 50 ${fb - 46} 59 ${fb - 58} C59 ${fb - 46} 66 ${fb - 48} 65 ${fb - 62} C78 ${fb - 50} 82 ${fb - 28} 64 ${fb - 12} Z" fill="${TEAL_D}"/>
      <path d="M64 ${fb - 12} C55 ${fb - 17} 56 ${fb - 30} 62 ${fb - 38} C63 ${fb - 30} 68 ${fb - 32} 67 ${fb - 38} C73 ${fb - 30} 73 ${fb - 18} 64 ${fb - 12} Z" fill="#C9F3EC"/>
      <path d="M50 ${fb - 12} C44 ${fb - 18} 46 ${fb - 30} 50 ${fb - 36} C52 ${fb - 28} 56 ${fb - 24} 50 ${fb - 12} Z" fill="${LILAC}"/></g>
    <g class="flame big-flame"><path d="M64 ${fb - 10} C34 ${fb - 22} 40 ${fb - 66} 57 ${fb - 82} C56 ${fb - 64} 68 ${fb - 68} 66 ${fb - 88} C90 ${fb - 64} 94 ${fb - 26} 64 ${fb - 10} Z" fill="${TEAL_D}" opacity=".7"/></g>
    <circle cx="64" cy="62" r="30" fill="${LILAC}" ${line}/><circle cx="64" cy="62" r="22" fill="#2E3266"/>
    ${starPath(64, 60, 13, SUN)}<path d="M44 74 Q64 86 84 74" stroke="${TEAL}" stroke-width="3" fill="none"/>`;
  return isoItem(1.15, 2.4, H, [
    { u: 0, v: 0.2, w: 0.85, d: 2.0, h: H, ...stone, rightDecor: face, leftDecor: stones(0.85 * 64, H, '#EFE8F8', '#C2B6DE') },
    { u: 0.85, v: 0, w: 0.3, d: 2.4, h: 8, ...hearth },
    { u: 0.7, v: 0.1, w: 0.4, d: 2.2, z: 134, h: 14, ...mantel, rightDecor: `<path d="M4 4 H${2.2 * 64 - 4}" stroke="#fff" stroke-opacity=".3" stroke-width="2"/>` },
  ], () => {
    const [ox, oy] = at(0.92, 0.55, 148), [bx, by] = at(0.92, 1.25, 148), [kx, ky] = at(0.92, 1.95, 148);
    return `<ellipse cx="${ox}" cy="${oy - 2}" rx="12" ry="4" fill="${WOOD_D}" ${line}/><circle cx="${ox}" cy="${oy - 18}" r="15" fill="${SKY}" ${line}/><circle cx="${ox - 5}" cy="${oy - 23}" r="4" fill="#fff" opacity=".8"/>
      <rect x="${bx - 22}" y="${by - 12}" width="40" height="11" rx="2" fill="${TEAL}" ${line}/><rect x="${bx - 18}" y="${by - 22}" width="36" height="10" rx="2" fill="${SUN}" ${line}/><rect x="${bx - 20}" y="${by - 31}" width="38" height="9" rx="2" fill="${LILAC}" ${line}/>
      <path d="M${kx - 8} ${ky} V${ky - 16} Q${kx - 8} ${ky - 26} ${kx} ${ky - 26} Q${kx + 8} ${ky - 26} ${kx + 8} ${ky - 16} V${ky} Z" fill="#C9F3EC" ${line}/><rect x="${kx - 3}" y="${ky - 34}" width="6" height="8" fill="${WOOD}" ${line}/><rect x="${kx - 8}" y="${ky - 12}" width="16" height="10" fill="${LILAC}" opacity=".8"/>`;
  });
};

// ---------- feast tables, benches, the teachers' dais ----------
const feastTable = () => {
  const top = shades('#D9B48A'), leg = shades(WOOD_D);
  return isoItem(0.9, 4.0, 72, [
    ...[[0.08, 0.1], [0.7, 0.1], [0.08, 3.78], [0.7, 3.78]].map(([u, v]) => ({ u, v, w: 0.12, d: 0.12, h: 58, ...leg })),
    { u: 0, v: 0, w: 0.9, d: 4.0, z: 58, h: 10, ...top,
      leftDecor: `<rect x="${0.25 * 64}" y="0" width="${0.4 * 64}" height="24" fill="${TEAL}" ${line}/><path d="M${0.25 * 64} 20 H${0.65 * 64}" stroke="${SUN}" stroke-width="3"/>`,
      topDecor: `<rect x=".25" y="0" width=".4" height="4" fill="${TEAL}"/><path d="M.27 0 V4 M.63 0 V4" stroke="${SUN}" stroke-width=".03"/>` },
  ]);
};
const bench = () => isoItem(0.4, 3.6, 42, [
  ...[[0.05, 0.12], [0.05, 3.36]].map(([u, v]) => ({ u, v, w: 0.3, d: 0.12, h: 30, ...shades(WOOD_D) })),
  { u: 0, v: 0, w: 0.4, d: 3.6, z: 30, h: 8, ...shades(WOOD), rightDecor: `<path d="M6 3 H${3.6 * 64 - 6}" stroke="#fff" stroke-opacity=".3" stroke-width="2"/>` },
]);
const dais = () => {
  const plat = shades('#8E78C8'), step = shades('#A893DA'), cloth = shades(LILAC), chair = shades('#7A64B0'), head = shades(TEAL_D);
  const trim = Array.from({ length: 12 }, (_, i) => starPath(14 + i * 26.5, 11, 5, SUN)).join('');
  const chairs = [[0.7, 0.75], [1.5, 0.75], [2.25, 1.15], [3.2, 0.75], [4.0, 0.75]].map(([u, s]) => {
    const c = s > 1 ? head : chair;
    return cube({ u, v: 0.1, z: 22, w: 0.5, d: 0.12, h: 76 * s, ...c, leftDecor: s > 1 ? starPath(16, 18, 9, SUN) : '' });
  });
  const clothFront = `<rect width="${4.2 * 64}" height="52" fill="${LILAC}"/><path d="M0 44 H${4.2 * 64}" stroke="${SUN}" stroke-width="5"/>
    ${[0.5, 1.5, 2.5, 3.5].map((t) => starPath(t * 64, 22, 8, '#fff', 'opacity=".7"')).join('')}`;
  const props = [[0.9, SUN], [1.8, '#9EDDD4'], [3.4, SUN], [4.0, '#9EDDD4']].map(([u, c]) => {
    const [x, y] = at(u, 0.85, 74);
    return `<path d="M${x - 6} ${y} h12 l-3 -4 v-8 q8 -2 7 -14 h-20 q-1 12 7 14 v8 z" fill="${c}" ${line}/>`;
  }).join('');
  const [cx, cy] = at(2.6, 0.85, 74);
  const candelabra = `<path d="M${cx} ${cy} V${cy - 34} M${cx - 18} ${cy - 22} Q${cx - 18} ${cy - 10} ${cx} ${cy - 10} Q${cx + 18} ${cy - 10} ${cx + 18} ${cy - 22}" stroke="${SUN}" stroke-width="4" fill="none" stroke-linecap="round"/>
    ${[[-18, -22], [0, -34], [18, -22]].map(([dx, dy]) => `<rect x="${cx + dx - 3}" y="${cy + dy - 16}" width="6" height="16" fill="${CREAM}" ${line}/><circle cx="${cx + dx}" cy="${cy + dy - 22}" r="8" fill="#FFF3B0" opacity=".5"/><path d="M${cx + dx} ${cy + dy - 28} q4 6 0 10 q-4 -4 0 -10 z" fill="#F7C35F"/>`).join('')}`;
  const [fx, fy] = at(1.15, 0.85, 74);
  const fruit = `<ellipse cx="${fx}" cy="${fy - 2}" rx="20" ry="7" fill="#fff" ${line}/><circle cx="${fx - 8}" cy="${fy - 8}" r="7" fill="#E58F6A" ${line}/><circle cx="${fx + 6}" cy="${fy - 9}" r="7" fill="${SUN}" ${line}/><circle cx="${fx - 1}" cy="${fy - 16}" r="6" fill="#B79CF0" ${line}/>`;
  return ordered(5.0, 1.75, 200, [
    cube({ u: 0, v: 0, w: 5.0, d: 1.4, h: 22, ...plat, leftDecor: trim }),
    cube({ u: 1.8, v: 1.4, w: 1.4, d: 0.35, h: 11, ...step }),
    ...chairs,
    cube({ u: 0.4, v: 0.55, z: 22, w: 4.2, d: 0.6, h: 52, ...cloth, top: '#E4DAFA', leftDecor: clothFront }),
    props, candelabra, fruit,
  ]);
};

// ---------- dessert table ----------
const dessertTable = () => {
  const c = shades(SUN, 0.8);
  const scallop = Array.from({ length: 7 }, (_, i) => `<path d="M${i * 16.5} 0 q8.2 14 16.5 0" fill="#fff" opacity=".85"/>`).join('');
  const [x, y] = at(1.5, 0.45, 70);
  const cake = `<ellipse cx="${x}" cy="${y}" rx="30" ry="10" fill="#fff" ${line}/><rect x="${x - 2}" y="${y - 12}" width="4" height="12" fill="${SUN}"/>
    <path d="M${x - 26} ${y - 12} V${y - 34} H${x + 26} V${y - 12} Q${x} ${y - 4} ${x - 26} ${y - 12} Z" fill="${CREAM}" ${line}/><ellipse cx="${x}" cy="${y - 34}" rx="26" ry="8" fill="#E9E2FA" ${line}/>
    <path d="M${x - 18} ${y - 36} V${y - 54} H${x + 18} V${y - 36} Q${x} ${y - 30} ${x - 18} ${y - 36} Z" fill="${LILAC}" ${line}/><ellipse cx="${x}" cy="${y - 54}" rx="18" ry="6" fill="#D9CCF7" ${line}/>
    <path d="M${x - 24} ${y - 26} q6 6 12 0 q6 6 12 0 q6 6 12 0 q6 6 12 0" stroke="#fff" stroke-width="3" fill="none"/>
    ${starPath(x, y - 66, 9, SUN, line)}`;
  return isoItem(1.8, 0.9, 150, [
    { u: 0, v: 0, w: 1.8, d: 0.9, h: 70, ...c, top: '#FFF6D6',
      leftDecor: `${scallop}<path d="M0 60 H${1.8 * 64}" stroke="${TEAL}" stroke-width="5"/>`,
      rightDecor: `<path d="M0 60 H${0.9 * 64}" stroke="${TEAL}" stroke-width="5"/>` },
    { svg: cake, u: 1.5, v: 0.45, w: 0.4, d: 0.4 },
  ]);
};

// ---------- the Welcome Crystal ----------
const GEMS = [LILAC, TEAL_D, SKY, SUN, '#9EDDD4'];
const crystal = (it) => {
  const col = GEMS[(it?.data.c || 0) % GEMS.length];
  const stone = shades('#E6DDF2');
  const [x, y] = at(0.5, 0.5, 72);
  const gem = `<circle cx="${x}" cy="${y - 62}" r="60" fill="${col}" opacity=".22"/>
    <path d="M${x} ${y - 6} L${x - 26} ${y - 40} L${x - 18} ${y - 96} L${x} ${y - 118} L${x + 18} ${y - 96} L${x + 26} ${y - 40} Z" fill="${col}" ${line}/>
    <path d="M${x} ${y - 6} L${x + 26} ${y - 40} L${x + 18} ${y - 96} L${x} ${y - 118} L${x + 6} ${y - 48} Z" fill="#fff" opacity=".28"/>
    <path d="M${x} ${y - 6} L${x - 8} ${y - 48} L${x} ${y - 118} M${x - 8} ${y - 48} L${x - 26} ${y - 40} M${x - 8} ${y - 48} L${x + 26} ${y - 40}" stroke="#fff" stroke-opacity=".7" stroke-width="2" fill="none"/>
    ${starPath(x - 40, y - 100, 7, '#FFF8D6')}${starPath(x + 38, y - 76, 5, '#FFF8D6')}${starPath(x + 30, y - 128, 6, '#FFF8D6')}`;
  return isoItem(1, 1, 200, [
    { u: 0.15, v: 0.15, w: 0.7, d: 0.7, h: 12, ...shades('#C9BFE0') },
    { u: 0.27, v: 0.27, z: 12, w: 0.46, d: 0.46, h: 50, ...stone, leftDecor: starPath(14.7, 26, 7, LILAC), rightDecor: starPath(14.7, 26, 7, TEAL) },
    { u: 0.2, v: 0.2, z: 62, w: 0.6, d: 0.6, h: 10, ...shades('#C9BFE0') },
    { svg: gem, u: 0.5, v: 0.5, z: 72, w: 0.5, d: 0.5 },
  ]);
};
const TITLES = ['Moonbeam Mender', 'Cloud Whisperer', 'Teacup Charmer', 'Starlight Sketcher', 'Breeze Weaver', 'Puddle Painter', 'Lantern Keeper',
  'Sparkle Gardener', 'Bubble Brewer', 'Snowflake Sculptor', 'Rainbow Tamer', 'Giggle Wizard', 'Comet Catcher', 'Dream Knitter', 'Pebble Singer', 'Feather Floater'];

// ---------- small things ----------
const bell = () => isoItem(0.3, 0.3, 56, [
  { u: 0.03, v: 0.03, w: 0.24, d: 0.24, h: 6, ...shades(WOOD_D) },
  P(0.15, 0.15, 6, (x, y) => `<path d="M${x - 15} ${y - 2} Q${x - 14} ${y - 30} ${x} ${y - 34} Q${x + 14} ${y - 30} ${x + 15} ${y - 2} Z" fill="${SUN}" ${line}/>
    <path d="M${x - 7} ${y - 24} Q${x - 6} ${y - 14} ${x - 9} ${y - 6}" stroke="#fff" stroke-opacity=".7" stroke-width="3" fill="none" stroke-linecap="round"/>
    <rect x="${x - 3}" y="${y - 50}" width="6" height="16" rx="3" fill="${LILAC}" ${line}/><circle cx="${x}" cy="${y - 52}" r="5" fill="${LILAC}" ${line}/>`, 0.3, 0.3),
]);
const pouf = () => isoItem(1.1, 1.1, 110, [
  P(0.55, 0.55, 0, (cx, cy) => `<ellipse cx="${cx}" cy="${cy + 6}" rx="72" ry="28" fill="#3E3252" opacity=".14"/>
    <path d="M${cx - 68} ${cy} C${cx - 72} ${cy - 46} ${cx - 30} ${cy - 58} ${cx} ${cy - 54} C${cx + 40} ${cy - 54} ${cx + 74} ${cy - 40} ${cx + 66} ${cy + 2} C${cx + 40} ${cy + 26} ${cx - 40} ${cy + 26} ${cx - 68} ${cy} Z" fill="${TEAL}" ${line}/>
    <path d="M${cx - 44} ${cy - 50} C${cx - 52} ${cy - 92} ${cx - 10} ${cy - 104} ${cx + 8} ${cy - 100} C${cx + 46} ${cy - 96} ${cx + 56} ${cy - 66} ${cx + 44} ${cy - 46} C${cx + 20} ${cy - 30} ${cx - 24} ${cy - 30} ${cx - 44} ${cy - 50} Z" fill="${LILAC}" ${line}/>
    ${starPath(cx + 2, cy - 70, 10, SUN, line)}
    <path d="M${cx - 50} ${cy - 18} Q${cx} ${cy - 2} ${cx + 50} ${cy - 18}" stroke="#fff" stroke-opacity=".55" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path d="M${cx + 60} ${cy - 10} l8 14 l-12 -2 z" fill="${SUN}" ${line}/>`, 1.1, 1.1),
]);
const trunk = (it) => {
  const open = it?.data.open, body = shades('#7A64B0'), lid = shades('#8E78C8');
  const strap = `<rect x="10" y="0" width="7" height="34" fill="${WOOD}"/><rect x="40" y="0" width="7" height="34" fill="${WOOD}"/>`;
  return isoItem(0.9, 0.6, 110, [
    { u: 0, v: 0, w: 0.9, d: 0.6, h: 34, ...body, top: open ? '#4A3E6E' : body.top, leftDecor: `${strap}${starPath(30, 18, 7, SUN)}`, rightDecor: starPath(19, 17, 6, TEAL) },
    ...(open
      ? [{ u: 0, v: -0.02, w: 0.9, d: 0.08, z: 34, h: 40, ...lid, leftDecor: starPath(29, 20, 8, SUN) },
         P(0.45, 0.3, 34, (x, y) => `<rect x="${x - 14}" y="${y - 10}" width="28" height="12" rx="2" fill="${SKY}" ${line}/><path d="M${x + 4} ${y - 10} l10 -16" stroke="${WOOD_D}" stroke-width="4" stroke-linecap="round"/><circle cx="${x + 15}" cy="${y - 27}" r="4" fill="${SUN}"/>`, 0.2, 0.2)]
      : [{ u: -0.02, v: -0.02, w: 0.94, d: 0.64, z: 34, h: 12, ...lid, leftDecor: `<rect x="27" y="2" width="8" height="10" rx="2" fill="${SUN}" ${line}/>` }]),
  ]);
};

// ---------- floating candles (screen-placed, above everything) ----------
const candle = (x, y, hh, flame = '#F7C35F', glow = '#FFE58A') => `<circle cx="${x}" cy="${y - hh - 10}" r="17" fill="${glow}" opacity=".35"/>
  <rect x="${x - 7}" y="${y - hh}" width="14" height="${hh}" rx="3" fill="${CREAM}" ${line}/><path d="M${x - 7} ${y - hh + 4} q3 8 6 0 q3 6 8 -1" stroke="#EDE4D3" stroke-width="3" fill="none"/>
  <path d="M${x} ${y - hh - 20} Q${x + 7} ${y - hh - 9} ${x} ${y - hh - 2} Q${x - 7} ${y - hh - 9} ${x} ${y - hh - 20} Z" fill="${flame}"/><path d="M${x} ${y - hh - 12} q3 5 0 9 q-3 -4 0 -9 z" fill="#fff" opacity=".8"/>`;
const candleCluster = () => svg(640, 160, [[30, 120, 46], [120, 92, 58], [210, 140, 40], [300, 100, 52], [400, 150, 44], [490, 96, 56], [590, 130, 48]]
  .map(([x, y, hh]) => candle(x, y, hh)).join(''));
const FLAMES = [['#F7C35F', '#FFF3B0', 'Warm and golden! ✨'], [TEAL_D, '#C9F3EC', 'Turquoise fire! 💎'], [LILAC, '#E9E2FA', 'Lilac glow! 💜'], [SKY, '#E3F0FB', 'Sky-blue flame! 🌙'], [SUN, '#FFF8D6', 'Sunny yellow! ⭐']];
const magicCandle = (it) => {
  const [f, g] = FLAMES[(it?.data.c || 0) % FLAMES.length];
  return `<svg viewBox="0 0 70 130" width="100%" height="100%" overflow="visible" style="animation-delay:-1.7s">
    <circle cx="35" cy="34" r="30" fill="${g}" opacity=".55"/>${candle(35, 124, 70, f, g)}
    ${starPath(8, 40, 5, g)}${starPath(62, 22, 4, g)}</svg>`;
};

const I = isoDef;
const W = (...a) => wallDef(R, ...a);

// ---------- food ----------
const FEAST = ['soup', 'sandwich', 'apple', 'juice', 'croissant', 'watermelon', 'milk'];
const DESSERT = ['cupcake', 'macaron', 'donut'];
const MAX_FOOD = 4;
const foods = (api) => [...api.items.values()].filter((i) => i.def.cls === 'food');
const freeSlot = (api, slots) => slots.find(([gx, gy]) => !foods(api).some((f) => Math.abs(f.gx - gx) < 0.3 && Math.abs(f.gy - gy) < 0.3));
const tableSlots = (api) => {
  const s = [];
  for (const [id, k] of [['tableA', 0], ['tableB', 1], ['tableA', 2], ['tableB', 3], ['tableA', 1], ['tableB', 0], ['tableA', 3], ['tableB', 2]]) {
    const t = api.get(id);
    if (t) s.push([t.gx + 0.3, t.gy + 0.35 + k * 0.85, t.def.surface]);
  }
  return s;
};

const LOOK = {
  lumi: { ...PRESETS.girl, hairStyle: 'long', hair: '#E8E4F2', skin: '#F3D2B8', eyes: '#8D6CC9', hairAcc: 'star', glasses: 'round', hat: 'none',
    top: 'sweater', topColor: '#7A64B0', collar: 'round', collarColor: SUN, neck: 'bow', neckColor: SUN, badge: false,
    bottom: 'skirt', bottomColor: '#4D5C9A', socks: 'none', shoes: 'boots', shoesColor: '#2E3266' },
  pip: { ...PRESETS.boy, hairStyle: 'fluffy', hair: '#E58F6A', skin: '#E9C3A3', eyes: '#36A7B5', hairAcc: 'none',
    top: 'hoodie', topColor: TEAL_D, collar: 'hood', collarColor: '#9EDDD4', neck: 'tie', neckColor: SUN, badge: true,
    bottom: 'shorts', bottomColor: '#4D5C9A', socks: 'knee', socksColor: CREAM, shoes: 'sneakers', shoesColor: '#FFFFFF' },
};

export const HALL = {
  id: 'hall', posKey: 'hall-iso', title: 'Great Hall ✨', back: ['scene', { id: 'academy' }], backLabel: 'Map', light: 'iso',
  weather: { key: 'academyWeather', options: [['stars', '✨', 'Starry'], ['aurora', '🌌', 'Magic lights']] },
  avatar: [3.75, 4.3],
  frame: (w) => (w === 'aurora' ? '#1A2550' : '#1E2250'),
  iso: R,
  bg,
  onWeather: (api) => ['win1', 'win2', 'winL'].forEach((id) => api.get(id) && api.setArt(api.get(id))),
  stars: [{ id: 'hall-bench', gx: 0.55, gy: 5.65 }],
  characters: [
    { id: 'lumi', look: LOOK.lumi, gx: 7.75, gy: 1.0, say: ["Welcome to Magic Academy! I'm Headmistress Lumi Starwhistle ✨", 'Ring the golden bell and the feast will appear! 🔔',
      'Every new student visits the Welcome Crystal 💎', 'Magic is mostly kindness… and a pinch of sparkle!', 'Has anyone seen a pair of reading glasses? 🤓'] },
    { id: 'pip', look: LOOK.pip, gx: 7.0, gy: 4.0, say: ["Hi! I'm Pip, first year! 🪄", 'I tried a cloud charm and it rained on my soup… ☁️🍲',
      'The candles float all by themselves! Tap the shiny one 🕯️', "I'm SO hungry… is it feast time yet? 🍽️", 'I lost my pencil under a big cushion once… 🤔'] },
  ],
  items: [
    W('win1', 'R', 0.5, 262, 1.4, 200, archWin('win1', false)),
    W('win2', 'R', 8.1, 262, 1.4, 200, archWin('win2', true)),
    W('winL', 'L', 0.5, 262, 1.3, 200, archWin('winL', false)),
    W('banner', 'R', 3.7, 274, 2.0, 170, (it, sp) => { const w = sp.len; return `<rect x="-10" y="-6" width="${w + 20}" height="10" rx="5" fill="${WOOD}" ${line}/>
      <path d="M6 4 H${w - 6} V150 L${w / 2} 128 L6 150 Z" fill="${LILAC}" ${line}/><path d="M14 4 V138 M${w - 14} 4 V138" stroke="${SUN}" stroke-width="4"/>
      <circle cx="${w / 2}" cy="62" r="34" fill="#2E3266" ${line}/>
      <path d="M${w / 2 - 22} 76 Q${w / 2 - 11} 70 ${w / 2} 78 Q${w / 2 + 11} 70 ${w / 2 + 22} 76 V84 Q${w / 2 + 11} 78 ${w / 2} 86 Q${w / 2 - 11} 78 ${w / 2 - 22} 84 Z" fill="${CREAM}" ${line}/>
      ${starPath(w / 2, 54, 16, SUN)}${text(w / 2, 120, 'Magic Academy', 13, '#fff')}`; },
      { onTap: (it, api) => { bump(it, 'shake'); api.bubble(it.x + it.w / 2, it.y + 40, 'Learn, laugh and sparkle! ✨'); } }),
    W('pen1', 'R', 2.7, 260, 0.7, 110, (it, sp) => `<path d="M2 0 H${sp.len - 2} V80 L${sp.len / 2} 104 L2 80 Z" fill="${TEAL}" ${line}/>${starPath(sp.len / 2, 40, 11, SUN)}`),
    W('pen2', 'R', 6.5, 260, 0.7, 110, (it, sp) => `<path d="M2 0 H${sp.len - 2} V80 L${sp.len / 2} 104 L2 80 Z" fill="${SKY}" ${line}/><circle cx="${sp.len / 2}" cy="40" r="12" fill="${SUN}"/><circle cx="${sp.len / 2 + 6}" cy="35" r="10" fill="${SKY}"/>`),
    W('board', 'L', 5.0, 240, 1.6, 112, (it, sp) => { const w = sp.len; return `<rect width="${w}" height="112" rx="6" fill="${CREAM}" stroke="${WOOD_D}" stroke-width="5"/>
      ${text(w / 2, 26, 'Today', 17, '#7A64B0')}${text(w / 2, 52, 'Cloud Charms', 13, '#3E9C94', 500)}${text(w / 2, 74, 'Potion Tea', 13, '#3E9C94', 500)}${text(w / 2, 96, 'Star Songs', 13, '#3E9C94', 500)}
      ${starPath(14, 14, 6, SUN)}${starPath(w - 14, 14, 6, SUN)}`; },
      { onTap: (it, api) => { api.sfx.click(); api.bubble(it.x + it.w / 2, it.y + 20, 'Today: Cloud Charms ☁️, Potion Tea 🫖 and Star Songs 🎶'); } }),

    I('fireplace', 0, 2.2, 1.15, 2.4, fireplace, { drag: false,
      onTap: (it, api) => { it.el.classList.add('roar'); api.sfx.boing(); api.sparkle(it.x + it.w / 2, it.y + it.h * 0.6, ['✨', '💎', '💜']); api.bubble(it.x + it.w / 2, it.y + 40, 'Whoosh! Sparkly magic fire! ✨'); api.later(() => it.el.classList.remove('roar'), 2500); } }),
    I('dais', 2.2, 0.02, 5.0, 1.75, dais, { drag: false,
      onTap: (it, api) => { api.sfx.click(); api.bubble(it.x + it.w / 2, it.y + 60, "The teachers' table ✨"); } }),
    I('tableA', 2.0, 2.0, 0.9, 4.0, feastTable, { drag: false, surface: 68 }),
    I('tableB', 4.95, 2.0, 0.9, 4.0, feastTable, { drag: false, surface: 68 }),
    I('benchA1', 1.45, 2.2, 0.4, 3.6, bench),
    I('benchA2', 3.05, 2.2, 0.4, 3.6, bench),
    I('benchB1', 4.45, 2.2, 0.4, 3.6, bench),
    I('benchB2', 6.0, 2.2, 0.4, 3.6, bench),
    I('desserts', 7.6, 2.3, 1.8, 0.9, dessertTable, { drag: false, surface: 70,
      onTap: (it, api) => {
        const bx = it.x + it.w / 2;
        if (foods(api).length >= MAX_FOOD) { api.bubble(bx, it.y + 40, 'Eat some treats first! 🍰'); return; }
        const slot = freeSlot(api, [0.15, 0.6, 1.05].map((u) => [it.gx + u, it.gy + 0.3]));
        if (!slot) { api.bubble(bx, it.y + 40, 'The table is full! 🧁'); return; }
        food(api, pick(DESSERT), 0, 0, { gx: slot[0], gy: slot[1], gz: it.def.surface });
        api.bubble(bx, it.y + 40, pick(['A magic treat! 🧁', 'Fresh from the oven! ✨', 'Sweet surprise! 💜']));
      } }),
    I('crystal', 8.4, 4.6, 1, 1, crystal, { drag: false, data: { c: 0, n: 0 },
      onTap: (it, api) => {
        it.data.c++; it.data.n++;
        api.setArt(it); bump(it, 'boing'); api.sfx.wear();
        api.sparkle(it.x + it.w / 2, it.y + 50, ['✨', '💎', '⭐', '💫']);
        api.bubble(it.x + it.w / 2, it.y + 10, `✨ You are a… <b>${pick(TITLES)}</b>!`);
        if (it.data.n >= 3 && !api.starFound('hall-crystal')) api.addStar('hall-crystal', 0, 0, { spawned: true, gx: it.gx + 0.3, gy: it.gy + 1.05 });
      } }),
    I('pouf', 0.2, 5.3, 1.1, 1.1, pouf, { onTap: (it, api) => { bump(it, 'boing'); api.sfx.boing(); api.bubble(it.x + it.w / 2, it.y, '*poof* So squishy! 💜'); } }),
    I('trunk', 7.6, 6.2, 0.9, 0.6, trunk, { data: { open: false },
      onTap: (it, api) => {
        it.data.open = !it.data.open; api.setArt(it); api.sfx.click();
        if (!it.data.open) return;
        if ([...api.items.values()].some((i) => i.def.wear)) { api.bubble(it.x + it.w / 2, it.y, 'Just spellbooks and a wand in here! 🪄'); return; }
        api.add(wearable('round', 0, 0, api.uid('glasses'), { gx: Math.min(R.cols - 0.45, it.gx + 0.2), gy: Math.max(0, it.gy - 0.55) }), { spawned: true });
        api.bubble(it.x + it.w / 2, it.y, 'Reading glasses! Put them on someone 🤓');
      } }),
    // small things: the bell lives on a feast table but can be carried around
    I('bell', 2.3, 5.6, 0.3, 0.3, bell, { small: true, gz: 68,
      onTap: (it, api) => {
        bump(it, 'shake'); api.sfx.click();
        const bx = it.x + it.w / 2;
        const space = MAX_FOOD - foods(api).length;
        if (space <= 0) { api.bubble(bx, it.y - 6, 'Eat some food first! 🍽️'); return; }
        api.bubble(bx, it.y - 6, 'Ding ding! Feast time! 🔔');
        for (let n = 0; n < Math.min(2, space); n++) {
          api.later(() => {
            if (foods(api).length >= MAX_FOOD) return;
            const s = freeSlot(api, tableSlots(api));
            if (s) food(api, pick(FEAST), 0, 0, { gx: s[0], gy: s[1], gz: s[2] });
          }, 250 + n * 300);
        }
      } }),
    // floating candles (screen-placed above the tables; they bob gently)
    { id: 'candles', x: 400, y: 190, w: 640, h: 160, z: 1500, drag: false, cls: 'wx-float', art: candleCluster,
      onTap: (it, api) => { api.sfx.click(); api.bubble(it.x + it.w / 2, it.y + 30, 'Floating candles! They never drip on your dinner ✨'); } },
    { id: 'magicCandle', x: 1150, y: 170, w: 70, h: 130, z: 1500, drag: false, cls: 'wx-float', data: { c: 0 }, art: magicCandle,
      onTap: (it, api) => {
        it.data.c++; api.setArt(it); api.sfx.pop();
        api.sparkle(it.x + 35, it.y + 30, ['✨', '💫', '⭐']);
        api.bubble(it.x + 35, it.y - 4, FLAMES[it.data.c % FLAMES.length][2]);
      } },
  ],
};
